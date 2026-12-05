/* 員工聚餐 12/08 — 訂單資料存取層（支援單機 localStorage 與雲端 Google Apps Script 同步） */
(function () {
  'use strict';

  var KEY = 'dinnerOrders_1208';
  var ADMIN_PASSWORD = '1208';
  var memoryFallback = [];

  function getServiceRate() {
    if (window.MENU_DATA && typeof window.MENU_DATA.serviceRate === 'number') {
      return window.MENU_DATA.serviceRate;
    }
    return 0.10;
  }

  function getApiUrl() {
    if (!window.ORDER_CONFIG || typeof window.ORDER_CONFIG.apiUrl !== 'string') {
      return '';
    }
    return window.ORDER_CONFIG.apiUrl.trim();
  }

  function isCloudEnabled() {
    var url = getApiUrl();
    return /^https?:\/\/.+/i.test(url);
  }

  function readRaw() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return memoryFallback.slice();
    }
  }

  function writeRaw(list) {
    memoryFallback = list.slice();
    try {
      window.localStorage.setItem(KEY, JSON.stringify(list));
    } catch (e) {
      // Fallback already updated
    }
  }

  function normalizeItem(item) {
    if (!item || typeof item !== 'object') {
      return { id: '', name: '', price: 0 };
    }
    return {
      id: String(item.id || ''),
      name: String(item.name || ''),
      price: Number(item.price) || 0
    };
  }

  function normalizeAddons(addons) {
    if (!Array.isArray(addons)) return [];
    var out = [];
    for (var i = 0; i < addons.length; i++) {
      var a = addons[i];
      if (!a || typeof a !== 'object') continue;
      var qty = Math.floor(Number(a.qty) || 0);
      if (qty <= 0) continue;
      out.push({
        id: String(a.id || ''),
        name: String(a.name || ''),
        price: Number(a.price) || 0,
        qty: qty
      });
    }
    return out;
  }

  function calc(params) {
    var p = params || {};
    var soupPrice = p.soup ? (Number(p.soup.price) || 0) : 0;
    var mainPrice = p.main ? (Number(p.main.price) || 0) : 0;
    var addonsTotal = 0;
    if (Array.isArray(p.addons)) {
      for (var i = 0; i < p.addons.length; i++) {
        var a = p.addons[i];
        if (!a) continue;
        var qty = Math.floor(Number(a.qty) || 0);
        if (qty > 0) {
          addonsTotal += (Number(a.price) || 0) * qty;
        }
      }
    }
    var subtotal = soupPrice + mainPrice + addonsTotal;
    var serviceFee = Math.round(subtotal * getServiceRate());
    var total = subtotal + serviceFee;
    return {
      subtotal: subtotal,
      serviceFee: serviceFee,
      total: total
    };
  }

  function generateId() {
    var rand = Math.random().toString(36).slice(2, 8);
    return 'ord_' + Date.now() + '_' + rand;
  }

  function normalizeOrder(o, fallbackSeq) {
    var src = o || {};
    var soup = normalizeItem(src.soup);
    var main = normalizeItem(src.main);
    var addons = normalizeAddons(src.addons);
    var totals = calc({ soup: soup, main: main, addons: addons });
    var seqNum = Number(src.seq);
    if (!seqNum || seqNum < 1) {
      seqNum = fallbackSeq || 1;
    }
    return {
      id: src.id ? String(src.id) : generateId(),
      seq: seqNum,
      name: String(src.name || '').trim(),
      seat: String(src.seat || '').trim(),
      soup: soup,
      main: main,
      addons: addons,
      subtotal: totals.subtotal,
      serviceFee: totals.serviceFee,
      total: totals.total,
      createdAt: src.createdAt ? String(src.createdAt) : new Date().toISOString()
    };
  }

  function saveCache(orders) {
    var list = Array.isArray(orders) ? orders : [];
    var normalized = [];
    for (var i = 0; i < list.length; i++) {
      normalized.push(normalizeOrder(list[i], i + 1));
    }
    writeRaw(normalized);
    return normalized;
  }

  function upsertCacheOrder(order) {
    var norm = normalizeOrder(order, 1);
    var list = readRaw();
    var replaced = false;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === norm.id) {
        list[i] = norm;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      norm.seq = list.length + 1;
      list.push(norm);
    }
    writeRaw(list);
    return norm;
  }

  /* ====== Sync Local Methods (100% Backward Compatible) ====== */

  function getAll() {
    return readRaw();
  }

  function get(id) {
    if (id === undefined || id === null || id === '') return null;
    var target = String(id);
    var list = readRaw();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === target) {
        return list[i];
      }
    }
    return null;
  }

  function add(order) {
    var o = order || {};
    var list = readRaw();
    var soup = normalizeItem(o.soup);
    var main = normalizeItem(o.main);
    var addons = normalizeAddons(o.addons);
    var totals = calc({ soup: soup, main: main, addons: addons });

    var id = o.id ? String(o.id) : generateId();
    var exists = function (candidate) {
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === candidate) return true;
      }
      return false;
    };
    while (exists(id)) {
      id = generateId();
    }

    var saved = {
      id: id,
      seq: list.length + 1,
      name: String(o.name || '').trim(),
      seat: String(o.seat || '').trim(),
      soup: soup,
      main: main,
      addons: addons,
      subtotal: totals.subtotal,
      serviceFee: totals.serviceFee,
      total: totals.total,
      createdAt: o.createdAt ? String(o.createdAt) : new Date().toISOString()
    };

    list.push(saved);
    writeRaw(list);
    return saved;
  }

  function remove(id) {
    var target = String(id);
    var list = readRaw();
    var next = [];
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) !== target) {
        next.push(list[i]);
      }
    }
    for (var j = 0; j < next.length; j++) {
      next[j].seq = j + 1;
    }
    writeRaw(next);
    return next;
  }

  function clear() {
    writeRaw([]);
    return [];
  }

  function getBySeat(seatId) {
    var target = String(seatId || '').trim();
    if (!target) return null;
    var list = readRaw();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].seat) === target) {
        return list[i];
      }
    }
    return null;
  }

  /* ====== Cloud HTTP Helpers (No CORS Preflight) ====== */

  function buildQueryUrl(baseUrl, params) {
    var parts = [];
    for (var k in params) {
      if (Object.prototype.hasOwnProperty.call(params, k) && params[k] !== undefined && params[k] !== null) {
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k])));
      }
    }
    parts.push('t=' + Date.now());
    var sep = baseUrl.indexOf('?') === -1 ? '?' : '&';
    return baseUrl + sep + parts.join('&');
  }

  function parseJsonResponse(res) {
    if (!res.ok) {
      throw new Error('HTTP ' + res.status);
    }
    return res.text().then(function (txt) {
      try {
        return JSON.parse(txt);
      } catch (e) {
        throw new Error('Invalid JSON response from server');
      }
    });
  }

  function requestGet(params) {
    var url = buildQueryUrl(getApiUrl(), params);
    return fetch(url, {
      method: 'GET',
      cache: 'no-store',
      redirect: 'follow'
    }).then(parseJsonResponse);
  }

  function requestPost(payload) {
    // Use text/plain;charset=utf-8 to avoid CORS OPTIONS preflight on Google Apps Script
    return fetch(getApiUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload),
      redirect: 'follow'
    }).then(parseJsonResponse);
  }

  /* ====== Async Cloud-Aware Methods ====== */

  function fetchAll() {
    if (!isCloudEnabled()) {
      return Promise.resolve(getAll());
    }
    return requestGet({ action: 'list' }).then(function (data) {
      if (!data || !data.ok || !Array.isArray(data.orders)) {
        throw new Error((data && data.message) || 'Failed to load orders from cloud');
      }
      return saveCache(data.orders);
    });
  }

  function fetchById(id) {
    if (id === undefined || id === null || id === '') {
      return Promise.resolve(null);
    }
    var targetId = String(id);
    if (!isCloudEnabled()) {
      return Promise.resolve(get(targetId));
    }
    return requestGet({ action: 'get', id: targetId }).then(function (data) {
      if (data && data.ok && data.order) {
        return upsertCacheOrder(data.order);
      }
      if (data && data.code === 'NOT_FOUND') {
        return null;
      }
      throw new Error((data && data.message) || 'Failed to fetch order');
    }, function (err) {
      var cached = get(targetId);
      if (cached) {
        return cached;
      }
      throw err;
    });
  }

  function addAsync(order) {
    var o = order || {};
    var soup = normalizeItem(o.soup);
    var main = normalizeItem(o.main);
    var addons = normalizeAddons(o.addons);
    var totals = calc({ soup: soup, main: main, addons: addons });
    var seatStr = String(o.seat || '').trim();
    var nameStr = String(o.name || '').trim();

    if (!isCloudEnabled()) {
      var existing = getBySeat(seatStr);
      if (existing) {
        return Promise.resolve({
          ok: false,
          code: 'SEAT_TAKEN',
          seat: seatStr,
          occupiedBy: existing.name || '',
          orders: getAll(),
          message: '座位 ' + seatStr + ' 號已被預訂'
        });
      }
      var savedLocal = add(o);
      return Promise.resolve({
        ok: true,
        order: savedLocal,
        orders: getAll()
      });
    }

    var payloadOrder = {
      id: o.id ? String(o.id) : generateId(),
      name: nameStr,
      seat: seatStr,
      soup: soup,
      main: main,
      addons: addons,
      subtotal: totals.subtotal,
      serviceFee: totals.serviceFee,
      total: totals.total,
      createdAt: o.createdAt ? String(o.createdAt) : new Date().toISOString()
    };

    return requestPost({ action: 'add', order: payloadOrder }).then(function (data) {
      if (!data || typeof data !== 'object') {
        throw new Error('Unexpected response from server');
      }
      var updatedOrders;
      if (Array.isArray(data.orders)) {
        updatedOrders = saveCache(data.orders);
      }
      if (data.ok) {
        var savedOrder = data.order ? normalizeOrder(data.order, updatedOrders ? updatedOrders.length : 1) : normalizeOrder(payloadOrder, 1);
        if (!updatedOrders) {
          upsertCacheOrder(savedOrder);
          updatedOrders = getAll();
        }
        return {
          ok: true,
          order: savedOrder,
          orders: updatedOrders
        };
      }
      return {
        ok: false,
        code: data.code || 'ERROR',
        seat: data.seat ? String(data.seat) : seatStr,
        occupiedBy: data.occupiedBy || '',
        orders: updatedOrders,
        message: data.message || '送出點餐失敗'
      };
    });
  }

  function removeAsync(id, password) {
    var pwd = String(password === undefined || password === null ? '' : password).trim();
    var targetId = String(id || '');

    if (!isCloudEnabled()) {
      if (pwd !== ADMIN_PASSWORD) {
        return Promise.resolve({
          ok: false,
          code: 'BAD_PASSWORD',
          message: '密碼錯誤'
        });
      }
      var nextLocal = remove(targetId);
      return Promise.resolve({
        ok: true,
        orders: nextLocal
      });
    }

    return requestPost({
      action: 'remove',
      id: targetId,
      password: pwd
    }).then(function (data) {
      if (!data || typeof data !== 'object') {
        throw new Error('Unexpected response from server');
      }
      if (data.ok) {
        var nextOrders = Array.isArray(data.orders) ? saveCache(data.orders) : remove(targetId);
        return {
          ok: true,
          orders: nextOrders
        };
      }
      return {
        ok: false,
        code: data.code || 'ERROR',
        message: data.message || '刪除失敗'
      };
    });
  }

  function clearAsync(password) {
    var pwd = String(password === undefined || password === null ? '' : password).trim();

    if (!isCloudEnabled()) {
      if (pwd !== ADMIN_PASSWORD) {
        return Promise.resolve({
          ok: false,
          code: 'BAD_PASSWORD',
          message: '密碼錯誤'
        });
      }
      clear();
      return Promise.resolve({
        ok: true,
        orders: []
      });
    }

    return requestPost({
      action: 'clear',
      password: pwd
    }).then(function (data) {
      if (!data || typeof data !== 'object') {
        throw new Error('Unexpected response from server');
      }
      if (data.ok) {
        var nextOrders = saveCache(Array.isArray(data.orders) ? data.orders : []);
        return {
          ok: true,
          orders: nextOrders
        };
      }
      return {
        ok: false,
        code: data.code || 'ERROR',
        message: data.message || '清除失敗'
      };
    });
  }

  window.OrderStore = {
    KEY: KEY,
    isCloudEnabled: isCloudEnabled,
    getApiUrl: getApiUrl,
    getAll: getAll,
    get: get,
    add: add,
    remove: remove,
    clear: clear,
    calc: calc,
    getBySeat: getBySeat,
    fetchAll: fetchAll,
    fetchById: fetchById,
    addAsync: addAsync,
    removeAsync: removeAsync,
    clearAsync: clearAsync
  };
})();
