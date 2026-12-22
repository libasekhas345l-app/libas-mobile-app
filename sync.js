// Offline IndexedDB storage + Supabase REST bi-directional sync + Local Wi-Fi sync
(function () {
  const DB_NAME = "libas_mobile_db";
  const DB_VERSION = 1;

  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("records")) {
          const st = db.createObjectStore("records", { keyPath: "client_uid" });
          st.createIndex("shop_code", "shop_code", { unique: false });
          st.createIndex("serial_no", "serial_no", { unique: false });
        }
        if (!db.objectStoreNames.contains("customers")) {
          const cst = db.createObjectStore("customers", { keyPath: "cust_key" });
          cst.createIndex("shop_code", "shop_code", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function putRecord(rec) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("records", "readwrite");
      tx.objectStore("records").put(rec);
      tx.oncomplete = () => resolve(rec);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getRecordsByShop(shopCode) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("records", "readonly");
      const idx = tx.objectStore("records").index("shop_code");
      const req = idx.getAll(shopCode);
      req.onsuccess = () => resolve((req.result || []).sort((a, b) => (b.updated_ms || 0) - (a.updated_ms || 0)));
      req.onerror = () => reject(req.error);
    });
  }

  async function upsertCustomerSnapshots(shopCode, list) {
    if (!Array.isArray(list) || !list.length) return;
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("customers", "readwrite");
      const st = tx.objectStore("customers");
      for (const c of list) {
        const key = `${shopCode}::${(c.serial_no || "").toUpperCase()}::${c.category_name || "سوٹ"}`;
        st.put({ ...c, shop_code: shopCode, cust_key: key });
      }
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function replaceCustomerSnapshots(shopCode, list) {
    const db = await openDb();
    const safeList = Array.isArray(list) ? list : [];
    return new Promise((resolve, reject) => {
      const tx = db.transaction("customers", "readwrite");
      const st = tx.objectStore("customers");
      const idx = st.index("shop_code");
      const curReq = idx.openCursor(IDBKeyRange.only(shopCode));
      curReq.onsuccess = (e) => {
        const cur = e.target.result;
        if (cur) {
          cur.delete();
          cur.continue();
        } else {
          for (const c of safeList) {
            const key = `${shopCode}::${(c.serial_no || "").toUpperCase()}::${c.category_name || "سوٹ"}`;
            st.put({ ...c, shop_code: shopCode, cust_key: key });
          }
        }
      };
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function pruneSyncedMobileRecords(shopCode, pendingDesktopUids, udhaarSyncedMs = 0) {
    const db = await openDb();
    const keepSet = pendingDesktopUids instanceof Set ? pendingDesktopUids : new Set();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("records", "readwrite");
      const st = tx.objectStore("records");
      const idx = st.index("shop_code");
      const curReq = idx.openCursor(IDBKeyRange.only(shopCode));
      curReq.onsuccess = (e) => {
        const cur = e.target.result;
        if (!cur) return;
        const rec = cur.value;
        if (rec && rec.sync_status === "synced") {
          if (rec.category_name === "__UDHAAR__") {
            if (udhaarSyncedMs > 0 && Number(rec.updated_ms || 0) <= udhaarSyncedMs) {
              cur.delete();
            }
          } else if (!keepSet.has(rec.client_uid)) {
            cur.delete();
          }
        }
        cur.continue();
      };
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getCustomersByShop(shopCode) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("customers", "readonly");
      const idx = tx.objectStore("customers").index("shop_code");
      const req = idx.getAll(shopCode);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function syncWithCloud(cfg) {
    const shopCode = (cfg.shopCode || "LIBAS_E_KHAS").trim();
    const pendingAll = (await getRecordsByShop(shopCode)).filter((r) => r.sync_status !== "synced");

    // 1. If hosted/served by local server.py (/api/sync), support zero-config local Wi-Fi test sync too
    const isLocalServer = window.location.protocol.startsWith("http") && !cfg.sbUrl;
    if (isLocalServer) {
      try {
        const res = await fetch("./api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ shop_code: shopCode, push_records: pendingAll })
        });
        if (res.ok) {
          const data = await res.json();
          for (const rec of pendingAll) {
            rec.sync_status = "synced";
            await putRecord(rec);
          }
          if (Array.isArray(data.customers)) {
            await replaceCustomerSnapshots(shopCode, data.customers);
          }
          return {
            ok: true,
            mode: "wifi",
            pushed: pendingAll.length,
            pulled: (data.customers || []).length,
            shopConfig: data.shop_config || null
          };
        }
      } catch (_) {}
    }

    // 2. Supabase Cloud Sync (Primary production mode — works when laptop is OFF!)
    if (!cfg.sbUrl || !cfg.sbKey) {
      return { ok: false, reason: "no_cloud_config", pending: pendingAll.length };
    }

    const baseUrl = cfg.sbUrl.replace(/\/+$/, "");
    const headers = {
      "apikey": cfg.sbKey,
      "Authorization": `Bearer ${cfg.sbKey}`,
      "Content-Type": "application/json",
      "Prefer": "resolution=merge-duplicates,return=minimal"
    };

    // Commercial License Verification check in `shops` table
    const licRes = await fetch(
      `${baseUrl}/rest/v1/shops?shop_code=eq.${encodeURIComponent(shopCode)}&select=shop_code,shop_name,is_active,access_token,expires_at,shop_config`,
      { headers: { "apikey": cfg.sbKey, "Authorization": `Bearer ${cfg.sbKey}` } }
    );
    if (!licRes.ok) {
      throw new Error("کلاؤڈ سے رابطہ نہیں ہو سکا (HTTP " + licRes.status + ")");
    }
    const shopRows = await licRes.json();
    if (!shopRows.length) {
      throw new Error("یہ Shop Code کلاؤڈ پر رجسٹرڈ نہیں ہے۔");
    }
    const shopMeta = shopRows[0];
    if (!shopMeta.is_active) {
      throw new Error("اس دکان کی موبائل سبسکرپشن معطل ہے۔ ڈویلپر سے رابطہ کریں۔");
    }
    if (shopMeta.access_token && cfg.accessToken && shopMeta.access_token !== cfg.accessToken) {
      throw new Error("کلائنٹ ایکٹیویشن کوڈ (Token) غلط ہے۔");
    }

    // Push pending mobile records -> mobile_measurements (batched)
    if (pendingAll.length > 0) {
      const payload = pendingAll.map((r) => ({
        client_uid: r.client_uid,
        shop_code: shopCode,
        serial_no: r.serial_no || "",
        cust_name: r.cust_name || "",
        phone: r.phone || "",
        category_name: r.category_name || "سوٹ",
        quantity: Number(r.quantity || 1),
        m_by: r.m_by || "ماسٹر",
        measurements: r.measurements || {},
        designs: r.designs || {},
        is_update: Boolean(r.is_update),
        visit_date: r.visit_date || "",
        imported_to_desktop: false
      }));
      for (let i = 0; i < payload.length; i += 100) {
        const chunk = payload.slice(i, i + 100);
        const pushRes = await fetch(`${baseUrl}/rest/v1/mobile_measurements?on_conflict=client_uid`, {
          method: "POST",
          headers,
          body: JSON.stringify(chunk)
        });
        if (!pushRes.ok) {
          throw new Error("ناپ اپ لوڈ ناکام رہا (HTTP " + pushRes.status + ")");
        }
      }
      for (const rec of pendingAll) {
        rec.sync_status = "synced";
        await putRecord(rec);
      }
    }

    async function fetchAllPagedJson(urlBase, reqHdrs, pageSize = 1000) {
      const all = [];
      let offset = 0;
      const sep = urlBase.includes("?") ? "&" : "?";
      while (true) {
        const res = await fetch(`${urlBase}${sep}limit=${pageSize}&offset=${offset}`, { headers: reqHdrs });
        if (!res.ok) return { ok: false, status: res.status, rows: all };
        const chunk = await res.json();
        if (!Array.isArray(chunk) || !chunk.length) break;
        for (const item of chunk) all.push(item);
        if (chunk.length < pageSize) break;
        offset += pageSize;
      }
      return { ok: true, status: 200, rows: all };
    }

    // Pull ALL customer measurement snapshots (unlimited via pagination)
    const sbReadHeaders = { "apikey": cfg.sbKey, "Authorization": `Bearer ${cfg.sbKey}` };
    const [pullPaged, pendingPaged] = await Promise.all([
      fetchAllPagedJson(
        `${baseUrl}/rest/v1/customers_snapshot?shop_code=eq.${encodeURIComponent(shopCode)}&order=updated_at.desc,id.desc`,
        sbReadHeaders,
        1000
      ),
      fetchAllPagedJson(
        `${baseUrl}/rest/v1/mobile_measurements?shop_code=eq.${encodeURIComponent(shopCode)}&imported_to_desktop=eq.false&select=client_uid&order=id.asc`,
        sbReadHeaders,
        1000
      ).catch(() => null)
    ]);
    let pulledCount = 0;
    let snapshotShopConfig = null;
    if (pullPaged.ok) {
      const rawSnaps = pullPaged.rows;
      const snaps = [];
      const orderSnapMeas = (mObj, cat) => {
        if (!mObj || typeof mObj !== "object") return {};
        const c = String(cat || "سوٹ").trim();
        const bc = (c.includes("بچگانہ") || c === "شلوار قمیض") ? "سوٹ" : c;
        const defs = window.TAILOR_CATEGORIES || {};
        const fields = ((defs[c] || defs[bc] || defs["سوٹ"]) || {}).fields || [];
        const out = {};
        for (const f of fields) {
          if (Object.prototype.hasOwnProperty.call(mObj, f)) out[f] = mObj[f];
        }
        for (const k of Object.keys(mObj)) {
          if (!Object.prototype.hasOwnProperty.call(out, k)) out[k] = mObj[k];
        }
        return out;
      };
      for (const s of rawSnaps) {
        if (s && s.serial_no === "__SHOP_CONFIG__") {
          if (s.designs && typeof s.designs === "object") snapshotShopConfig = s.designs;
        } else {
          if (s && s.measurements) s.measurements = orderSnapMeas(s.measurements, s.category_name);
          snaps.push(s);
        }
      }
      await replaceCustomerSnapshots(shopCode, snaps);
      pulledCount = snaps.length;
      if (pendingPaged && pendingPaged.ok) {
        try {
          const pendingRows = pendingPaged.rows;
          const pendingUids = new Set((pendingRows || []).map((r) => r && r.client_uid).filter(Boolean));
          const udhaarSyncedMs = Number(
            (snapshotShopConfig && snapshotShopConfig.udhaar_synced_ms) ||
            (cfg.billingConfig && cfg.billingConfig.udhaar_synced_ms) ||
            0
          );
          await pruneSyncedMobileRecords(shopCode, pendingUids, udhaarSyncedMs);
        } catch (_) {}
      }
    }

    const mergedShopConfig = (snapshotShopConfig && Object.keys(snapshotShopConfig).length)
      ? snapshotShopConfig
      : (shopMeta.shop_config || null);

    return {
      ok: true,
      mode: "supabase",
      pushed: pendingAll.length,
      pulled: pulledCount,
      shopName: shopMeta.shop_name,
      shopConfig: mergedShopConfig
    };
  }

  window.MobileStore = {
    putRecord,
    getRecordsByShop,
    upsertCustomerSnapshots,
    replaceCustomerSnapshots,
    getCustomersByShop,
    syncWithCloud
  };
})();
