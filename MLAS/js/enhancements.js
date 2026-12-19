// ============================================================================
// js/enhancements.js — Các cải tiến bổ sung (nạp trước app-init.js)
//  2. Xóa dữ liệu cục bộ (Clear Cache / Reset App Data)
//  3. Ô "Quốc gia" dạng danh sách thả xuống nhúng sẵn (chạy tốt trên file://)
//  4. Chọn nhóm + highlight tạm thời + phím ESC
//  5. Thứ tự lớp Z-order cho Nodes / Shapes / Links / Textboxes
//  6. Khung nền: khổ giấy chuẩn, khóa tỷ lệ, kéo giãn, bật/tắt khung & chú giải trái/phải
//  7. Sao chép / Dán (Ctrl+C / Ctrl+V) nội bộ và liên dự án
//  8. Pop-up gọn trên di động
//  9. Chống thoát nhầm khi bấm Back trên di động
// ============================================================================
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const tr = (s) => (window.translateAppText ? window.translateAppText(s) : s);
  const toast = (m) => { try { showToast(tr(m)); } catch (_) { /* bỏ qua */ } };
  // Dịch mẫu câu có {tham_số} rồi mới thay giá trị (khóa từ điển là cả câu, không bị cắt bởi số)
  const fmt = (tpl, vars) => tr(tpl).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined ? vars[k] : m));
  const curLang = () => { try { return localStorage.getItem('anb_lang') || 'vi'; } catch (_) { return 'vi'; } };
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;
  const isTyping = (t) => {
    const el = t || document.activeElement;
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    return ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || el.isContentEditable;
  };
  const anyModalOpen = () => ['diagram-settings-panel', 'edit-modal', 'library-modal', 'evidence-modal', 'analysis-modal', 'help-dialog']
    .some((id) => { const el = $(id); return el && !el.classList.contains('hidden') && getComputedStyle(el).display !== 'none'; });
  const diag = () => { if (!state.diagram) state.diagram = {}; return state.diagram; };
  const newId = (p) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ======================================================================
   * 2. XÓA DỮ LIỆU CỤC BỘ
   * ==================================================================== */
  window.__anbResetting = false;

  function confirmBox(opts) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'anb-confirm no-print';
      wrap.innerHTML = `
        <div class="anb-confirm-card" role="dialog" aria-modal="true">
          <div class="anb-confirm-title">${tr(opts.title)}</div>
          <div class="anb-confirm-body">${[].concat(opts.body).map((t, i) => `<p${opts.boldLast && i === [].concat(opts.body).length - 1 ? ' class="b"' : ''}>${tr(t)}</p>`).join('')}</div>
          <div class="anb-confirm-actions">
            <button type="button" data-v="0" class="anb-btn">${tr(opts.cancel || 'Hủy')}</button>
            <button type="button" data-v="1" class="anb-btn ${opts.danger ? 'danger' : 'primary'}">${tr(opts.ok || 'Đồng ý')}</button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      const done = (v) => { wrap.remove(); resolve(v); };
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-v]');
        if (b) done(b.dataset.v === '1');
        else if (e.target === wrap && opts.dismissOnBackdrop !== false) done(false);
      });
      const btn = wrap.querySelector(opts.danger ? 'button[data-v="0"]' : 'button[data-v="1"]');
      if (btn) btn.focus();
    });
  }

  async function wipeStorage() {
    window.__anbResetting = true;
    // 1) IndexedDB
    try {
      if (typeof storageDbPromise !== 'undefined' && storageDbPromise) {
        const db = await storageDbPromise.catch(() => null);
        if (db && db.close) db.close();
      }
    } catch (_) { /* bỏ qua */ }
    const names = new Set();
    try { if (typeof STORAGE_DB_NAME !== 'undefined') names.add(STORAGE_DB_NAME); } catch (_) { /* bỏ qua */ }
    try {
      if (indexedDB.databases) {
        const list = await indexedDB.databases();
        list.forEach((d) => { if (d && d.name && /linkboard|mlas|anb/i.test(d.name)) names.add(d.name); });
      }
    } catch (_) { /* bỏ qua */ }
    names.add('LinkBoardANBStudio');
    await Promise.all([...names].map((n) => new Promise((res) => {
      try {
        const req = indexedDB.deleteDatabase(n);
        req.onsuccess = req.onerror = req.onblocked = () => res();
        setTimeout(res, 2000);
      } catch (_) { res(); }
    })));
    // 2) localStorage / sessionStorage (chỉ các khóa của ứng dụng)
    try {
      Object.keys(localStorage).forEach((k) => {
        if (/^(anb_|mlas_|linkboard)/i.test(k)) localStorage.removeItem(k);
      });
    } catch (_) { /* bỏ qua */ }
    try {
      Object.keys(sessionStorage).forEach((k) => {
        if (/^(anb_|mlas_|linkboard)/i.test(k)) sessionStorage.removeItem(k);
      });
    } catch (_) { /* bỏ qua */ }
    // 3) Cache API + Service Worker (nếu có)
    try { if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); } } catch (_) { /* bỏ qua */ }
    try { if (navigator.serviceWorker) { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map((r) => r.unregister())); } } catch (_) { /* bỏ qua */ }
  }

  window.anbClearAppData = async function () {
    const ok = await confirmBox({
      title: '🗑️ Xóa dữ liệu cục bộ của ứng dụng?',
      body: ['Thao tác này sẽ xóa toàn bộ dữ liệu lưu trên trình duyệt: sơ đồ tự lưu (autosave), cài đặt, từ điển ngôn ngữ, màu gần đây, công cụ ghim và bộ nhớ đệm.',
        'Sơ đồ chưa xuất file sẽ bị mất và không thể khôi phục. Ứng dụng sẽ tải lại ở trạng thái ban đầu.'],
      boldLast: true,
      ok: 'Xóa sạch & tải lại', cancel: 'Hủy', danger: true
    });
    if (!ok) return;
    try { await wipeStorage(); } catch (_) { /* vẫn tải lại */ }
    window.__anbAllowExit = true;
    location.reload();
  };

  /* ======================================================================
   * 3. Ô QUỐC GIA — danh sách thả xuống nhúng sẵn
   * ==================================================================== */
  const COUNTRIES = [
    ["VN", "Việt Nam / Vietnam"],
    ["LA", "Lào / Laos"],
    ["TH", "Thái Lan / Thailand"],
    ["KH", "Campuchia / Cambodia"],
    ["MM", "Myanmar"],
    ["SG", "Singapore"],
    ["MY", "Malaysia"],
    ["ID", "Indonesia"],
    ["PH", "Philippines"],
    ["BN", "Brunei"],
    ["TL", "Đông Timor / Timor-Leste"],
    ["CN", "Trung Quốc / China"],
    ["TW", "Đài Loan / Taiwan"],
    ["HK", "Hồng Kông / Hong Kong"],
    ["JP", "Nhật Bản / Japan"],
    ["KR", "Hàn Quốc / South Korea"],
    ["IN", "Ấn Độ / India"],
    ["US", "Hoa Kỳ / United States"],
    ["CA", "Canada"],
    ["GB", "Vương quốc Anh / United Kingdom"],
    ["FR", "Pháp / France"],
    ["DE", "Đức / Germany"],
    ["RU", "Nga / Russia"],
    ["UA", "Ukraina / Ukraine"],
    ["AU", "Úc / Australia"],
    ["NL", "Hà Lan / Netherlands"],
    ["IT", "Ý / Italy"],
    ["ES", "Tây Ban Nha / Spain"],
    ["BD", "Bangladesh"],
    ["NP", "Nepal"],
    ["PK", "Pakistan"],
    ["TR", "Thổ Nhĩ Kỳ / Türkiye"],
    ["ZA", "Nam Phi / South Africa"],
    ["AO", "Angola"],
    ["MZ", "Mozambique"],
    ["TZ", "Tanzania"],
    ["UG", "Uganda"],
    ["ET", "Ethiopia"],
    ["EG", "Ai Cập / Egypt"],
    ["CI", "Bờ Biển Ngà / Côte d'Ivoire"],
    ["KE", "Kenya"],
    ["NG", "Nigeria"],
    ["CD", "CHDC Congo / DR Congo"],
    ["CM", "Cameroon"],
    ["GH", "Ghana"],
    ["GA", "Gabon"],
    ["ZW", "Zimbabwe"],
    ["ZM", "Zambia"],
    ["MG", "Madagascar"],
    ["NA", "Namibia"],
    ["BW", "Botswana"],
    ["PE", "Peru"],
    ["EC", "Ecuador"],
    ["BR", "Brazil"],
    ["MX", "Mexico"],
    ["CR", "Costa Rica"],
    ["BO", "Bolivia"],
    ["CO", "Colombia"],
    ["AR", "Argentina"],
    ["CL", "Chile"],
    ["PY", "Paraguay"],
    ["VE", "Venezuela"],
    ["UY", "Uruguay"],
    ["GY", "Guyana"],
    ["SR", "Suriname"],
    ["UN", "Liên Hợp Quốc / United Nations"],
    ["EU", "Liên minh Châu Âu / European Union"]
  ];
  const stripDia = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const flagEmoji = (code) => /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...[...code].map((c) => 0x1F1E6 + c.charCodeAt(0) - 65)) : '🏳️';

  (function patchNormalizeNationality() {
    if (typeof normalizeNationalityCode !== 'function') return;
    const orig = normalizeNationalityCode;
    normalizeNationalityCode = function (value) {
      const r = orig(value);
      if (r) return r;
      const raw = String(value || '').trim();
      if (!raw) return '';
      const key = stripDia(raw).replace(/[^a-z ]/g, '').trim();
      for (const [code, label] of COUNTRIES) {
        if (stripDia(label).split(' / ').some((p) => p.replace(/[^a-z ]/g, '').trim() === key)) return code;
      }
      return '';
    };
  })();

  function enhanceNationality() {
    const inp = $('ed-ent-nationality');
    if (!inp || inp.dataset.anbEnh) return;
    inp.dataset.anbEnh = '1';
    inp.removeAttribute('list');
    inp.setAttribute('autocomplete', 'off');
    const dl = $('nationality-options'); if (dl) dl.remove();
    const wrap = document.createElement('div');
    wrap.className = 'anb-combo';
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'anb-combo-btn'; btn.title = tr('Chọn quốc gia'); btn.textContent = '▾';
    wrap.appendChild(btn);
    const panel = document.createElement('div');
    panel.className = 'anb-combo-panel'; panel.style.display = 'none';
    document.body.appendChild(panel);
    let typed = false;

    const render = () => {
      const q = typed ? stripDia(inp.value) : '';
      const cur = String(inp.value || '').trim().toUpperCase();
      const rows = COUNTRIES.filter(([c, l]) => !q || c.toLowerCase().includes(q) || stripDia(l).includes(q));
      const lbl = (l) => (curLang() === 'vi' ? l : l.split(' / ').pop());
      panel.innerHTML = rows.length
        ? `<button type="button" class="anb-combo-item" data-code=""><span>—</span><span class="opacity-60">${tr('Không chọn quốc gia')}</span></button>` +
          rows.map(([c, l]) => `<button type="button" class="anb-combo-item${c === cur ? ' on' : ''}" data-code="${c}"><span>${flagEmoji(c)}</span><span><b>${c}</b> · ${lbl(l)}</span></button>`).join('')
        : `<div class="p-2 text-xs opacity-60">${tr('Không có kết quả — nhập mã 2 chữ cái (ví dụ: VN)')}</div>`;
    };
    const place = () => {
      const r = inp.getBoundingClientRect();
      const below = window.innerHeight - r.bottom;
      const h = Math.min(260, Math.max(140, below > 200 ? below - 12 : r.top - 12));
      panel.style.left = `${Math.max(6, r.left)}px`;
      panel.style.width = `${Math.min(r.width + 40, window.innerWidth - 12)}px`;
      panel.style.maxHeight = `${h}px`;
      if (below > 200) { panel.style.top = `${r.bottom + 2}px`; panel.style.bottom = 'auto'; }
      else { panel.style.bottom = `${window.innerHeight - r.top + 2}px`; panel.style.top = 'auto'; }
    };
    const open = () => { render(); place(); panel.style.display = 'block'; };
    const close = () => { panel.style.display = 'none'; };
    inp.addEventListener('focus', () => { typed = false; open(); });
    inp.addEventListener('click', () => { if (panel.style.display === 'none') { typed = false; open(); } });
    inp.addEventListener('input', () => { typed = true; open(); });
    btn.addEventListener('click', (e) => { e.preventDefault(); typed = false; panel.style.display === 'none' ? open() : close(); inp.focus(); });
    panel.addEventListener('pointerdown', (e) => e.preventDefault()); // giữ focus ở ô nhập
    panel.addEventListener('click', (e) => {
      const it = e.target.closest('.anb-combo-item'); if (!it) return;
      inp.value = it.dataset.code || '';
      inp.dispatchEvent(new Event('input', { bubbles: true })); typed = false;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      close();
    });
    const outside = (e) => { if (!panel.contains(e.target) && e.target !== inp && e.target !== btn) close(); };
    document.addEventListener('pointerdown', outside, true);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.style.display !== 'none') { e.stopPropagation(); close(); } });
    // dọn khi đóng modal
    const modal = $('edit-modal');
    const mo = new MutationObserver(() => {
      if (!document.body.contains(inp) || modal.classList.contains('hidden')) { panel.remove(); document.removeEventListener('pointerdown', outside, true); mo.disconnect(); }
    });
    mo.observe(modal, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
  }

  if (typeof openEditModal === 'function') {
    const _oem = openEditModal;
    openEditModal = function () {
      const r = _oem.apply(this, arguments);
      try { enhanceNationality(); } catch (e) { console.warn('Combo quốc gia:', e); }
      return r;
    };
  }

  /* ======================================================================
   * 4. CHỌN NHÓM + HIGHLIGHT + ESC
   * ==================================================================== */
  window.anbMultiMode = false;
  const hlMode = () => { try { return localStorage.getItem('anb_hl_mode') || 'sticky'; } catch (_) { return 'sticky'; } };
  const hlActive = () => hlMode() === 'sticky' || (interaction && interaction.mode && /^(drag|marquee|resize)/.test(String(interaction.mode)));
  function tagHl(containerId, attr) {
    const s = state.selection;
    if (!s || !s.ids || !s.ids.length || !['entity', 'multi', 'link', 'textbox'].includes(s.type) || !hlActive()) return;
    const ids = new Set(s.ids);
    const c = $(containerId); if (!c) return;
    c.querySelectorAll(':scope > g').forEach((g) => { const id = g.dataset[attr]; if (id && ids.has(id)) g.classList.add('sel-hl'); });
  }
  window.anbToggleMulti = function () {
    window.anbMultiMode = !window.anbMultiMode;
    refreshDock();
    toast(window.anbMultiMode ? 'Chế độ chọn nhiều: BẬT — chạm/click lần lượt các đối tượng, hoặc kéo khung chọn' : 'Chế độ chọn nhiều: TẮT');
  };
  window.anbToggleHlMode = function () {
    const next = hlMode() === 'sticky' ? 'drag' : 'sticky';
    try { localStorage.setItem('anb_hl_mode', next); } catch (_) { /* bỏ qua */ }
    renderAll();
    toast(next === 'sticky' ? 'Highlight: giữ cho đến khi nhấn ESC' : 'Highlight: chỉ khi đang kéo/di chuyển (tự trả về màu gốc khi thả)');
  };
  function clearSelection() {
    state.selection = { type: null, ids: [] };
    if (window.anbMultiMode) { window.anbMultiMode = false; refreshDock(); }
    renderAll();
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (anyModalOpen() || isTyping()) return;
      if (state.linkDraft || state.tool !== 'select' || state.activeFavoritePlacement) return; // để logic cũ xử lý trước
      const closeMenu = $('context-menu');
      if (closeMenu && closeMenu.style.display === 'block') { closeAllMenus(); return; }
      if (state.selection && state.selection.ids && state.selection.ids.length) clearSelection();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      if (anyModalOpen() || isTyping()) return;
      e.preventDefault();
      const ids = state.entities.filter((x) => isLayerVisible(x.layerId)).map((x) => x.id);
      if (ids.length) { state.selection = { type: ids.length > 1 ? 'multi' : 'entity', ids }; renderAll(); toast(fmt('Đã chọn {n} đối tượng — nhấn ESC để bỏ chọn', { n: ids.length })); }
    }
  }, true);

  /* ======================================================================
   * 5. Z-ORDER (Nodes / Shapes / Links / Textboxes)
   * ==================================================================== */
  const zEnt = (e, i) => (typeof e.z === 'number' ? e.z : 1e6 + i);
  const zLink = (l, i) => (typeof l.z === 'number' ? l.z : i);
  const zTb = (t, i) => (typeof t.z === 'number' ? t.z : 2e6 + i); // mặc định: trên cùng như trước đây
  function sceneList() {
    const L = [
      ...state.links.map((o, i) => ({ k: 'link', o, z: zLink(o, i) })),
      ...state.entities.map((o, i) => ({ k: 'entity', o, z: zEnt(o, i) })),
      ...state.textboxes.map((o, i) => ({ k: 'textbox', o, z: zTb(o, i) }))
    ];
    L.sort((a, b) => a.z - b.z);
    return L;
  }
  function bboxOf(it) {
    if (it.k === 'entity') {
      const e = it.o; const w = (e.width || 74) / 2 + 6, h = (e.height || 74) / 2 + 6;
      return { x0: e.x - w, x1: e.x + w, y0: e.y - h, y1: e.y + h + 70 };
    }
    if (it.k === 'textbox') {
      const t = it.o; const w = Number(t.width) || 180, h = Number(t.height) || 60;
      let x = t.x, y = t.y;
      if (t.attachedLinkId) {
        const l = state.links.find((q) => q.id === t.attachedLinkId);
        if (l) { try { const m = getPolylineMidpointAndAngle(getLinkFullPoints(l)); x = m.x + ((t.attachOffset && t.attachOffset.x) || 0); y = m.y + ((t.attachOffset && t.attachOffset.y) || -34); } catch (_) { /* bỏ qua */ } }
      }
      // x,y có thể là tâm hoặc góc trên-trái: lấy vùng phủ cả hai cách hiểu
      return { x0: x - w / 2 - 6, x1: x + w + 6, y0: y - h / 2 - 6, y1: y + h + 6 };
    }
    let pts = [];
    try { pts = getLinkFullPoints(it.o) || []; } catch (_) { pts = []; }
    if (!pts.length) return { x0: 0, y0: 0, x1: 0, y1: 0 };
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const pad = (Number(it.o.width) || 2.5) / 2 + 8;
    return { x0: Math.min(...xs) - pad, x1: Math.max(...xs) + pad, y0: Math.min(...ys) - pad, y1: Math.max(...ys) + pad };
  }
  const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

  function selectedObjects() {
    const s = state.selection || { ids: [] }; const ids = new Set(s.ids || []);
    if (s.type === 'link') return { kind: 'scene', objs: new Set(state.links.filter((l) => ids.has(l.id))) };
    if (s.type === 'entity' || s.type === 'multi') return { kind: 'scene', objs: new Set(state.entities.filter((e) => ids.has(e.id))) };
    if (s.type === 'textbox') return { kind: 'scene', objs: new Set(state.textboxes.filter((t) => ids.has(t.id))) };
    return null;
  }
  const OP_LABEL = { front: 'Đã đưa lên trên cùng', back: 'Đã đưa xuống dưới cùng', forward: 'Đã đưa lên một lớp', backward: 'Đã đưa xuống một lớp' };

  function moveInList(L, S, op, bb) {
    if (op === 'front') return [...L.filter((x) => !S(x)), ...L.filter(S)];
    if (op === 'back') return [...L.filter(S), ...L.filter((x) => !S(x))];
    const arr = L.slice();
    if (op === 'forward') {
      for (let i = arr.length - 2; i >= 0; i--) {
        if (!S(arr[i])) continue;
        const me = bb(arr[i]);
        let j = -1;
        for (let k = i + 1; k < arr.length; k++) if (!S(arr[k]) && (!me || overlap(me, bb(arr[k])))) { j = k; break; }
        if (j >= 0) { const [m] = arr.splice(i, 1); arr.splice(j, 0, m); }
      }
    } else if (op === 'backward') {
      for (let i = 1; i < arr.length; i++) {
        if (!S(arr[i])) continue;
        const me = bb(arr[i]);
        let j = -1;
        for (let k = i - 1; k >= 0; k--) if (!S(arr[k]) && (!me || overlap(me, bb(arr[k])))) { j = k; break; }
        if (j >= 0) { const [m] = arr.splice(i, 1); arr.splice(j, 0, m); }
      }
    }
    return arr;
  }

  window.anbZ = function (op) {
    const sel = selectedObjects();
    if (!sel || !sel.objs.size) return toast('Hãy chọn đối tượng, hình dạng hoặc đường liên kết trước');
    pushHistory();
    const S = (it) => sel.objs.has(it.o);
    const out = moveInList(sceneList(), S, op, bboxOf);
    out.forEach((it, i) => { it.o.z = (i + 1) * 10; });
    renderAll(); scheduleAutosave();
    toast(OP_LABEL[op] || 'Đã đổi thứ tự lớp');
  };
  window.anbZOne = function (op, type, id) {
    const s = state.selection;
    const inSel = s && s.ids && s.ids.includes(id) && ((type === 'entity' && ['entity', 'multi'].includes(s.type)) || s.type === type);
    if (!inSel) state.selection = { type, ids: [id] };
    closeAllMenus();
    window.anbZ(op);
  };
  window.anbZCtxHtml = function (type, id) {
    const b = (op, label) => `<button onclick="anbZOne('${op}','${type}','${id}')" class="ctx-item"><span>${label}</span></button>`;
    return `<div class="ctx-divider"></div><div class="px-2.5 py-0.5 text-[10px] font-bold opacity-50 uppercase">Thứ tự lớp</div>`
      + b('front', '⤒ Lên trên cùng (Bring to Front)') + b('forward', '▲ Đưa lên trên (Bring Forward)')
      + b('backward', '▼ Đưa xuống dưới (Send Backward)') + b('back', '⤓ Xuống dưới cùng (Send to Back)');
  };
  if (typeof bringToFront === 'function') {
    bringToFront = function (type, id) { window.anbZOne('front', type, id); };
  }

  // Hợp nhất liên kết + thực thể vào một lớp (layer-scene) theo z
  function sceneEl() { return $('layer-scene'); }
  function removeFromScene(attr) { const sc = sceneEl(); if (sc) sc.querySelectorAll(`:scope > [${attr}]`).forEach((n) => n.remove()); }
  function mergeScene() {
    const sc = sceneEl(); if (!sc) return;
    ['layer-links', 'layer-entities', 'layer-textboxes'].forEach((id) => { const c = $(id); while (c && c.firstChild) sc.appendChild(c.firstChild); });
    const zMap = new Map();
    state.links.forEach((l, i) => zMap.set('l:' + l.id, zLink(l, i)));
    state.entities.forEach((e, i) => zMap.set('e:' + e.id, zEnt(e, i)));
    state.textboxes.forEach((t, i) => zMap.set('t:' + t.id, zTb(t, i)));
    const kids = [...sc.children].map((n, o) => ({ n, o, z: n.dataset.linkId ? zMap.get('l:' + n.dataset.linkId) : (n.dataset.textboxId ? zMap.get('t:' + n.dataset.textboxId) : zMap.get('e:' + n.dataset.entityId)) }));
    kids.sort((a, b) => ((a.z ?? 0) - (b.z ?? 0)) || (a.o - b.o));
    kids.forEach((k) => sc.appendChild(k.n));
  }
  (function wrapScene() {
    const rL = renderLinks, rE = renderEntities, rT = renderTextboxes;
    renderLinks = function () { removeFromScene('data-link-id'); rL.apply(this, arguments); tagHl('layer-links', 'linkId'); mergeScene(); };
    renderEntities = function () { removeFromScene('data-entity-id'); rE.apply(this, arguments); tagHl('layer-entities', 'entityId'); mergeScene(); };
    renderTextboxes = function () { removeFromScene('data-textbox-id'); rT.apply(this, arguments); tagHl('layer-textboxes', 'textboxId'); mergeScene(); };
  })();

  // Thanh ngữ cảnh khi chọn: nhóm nút Z-order + sao chép + chế độ highlight
  (function wrapQuickBar() {
    if (typeof renderQuickActionBar !== 'function') return;
    const rQ = renderQuickActionBar;
    renderQuickActionBar = function () {
      const r = rQ.apply(this, arguments);
      try { addQuickExtras(); } catch (e) { console.warn(e); }
      return r;
    };
  })();
  function addQuickExtras() {
    const bar = $('quick-bar-content'); if (!bar) return;
    bar.querySelectorAll('.anb-qx').forEach((n) => n.remove());
    const s = state.selection;
    if (!s || !s.ids || !s.ids.length || !['entity', 'multi', 'link', 'textbox'].includes(s.type)) return;
    const sp = document.createElement('span');
    sp.className = 'anb-qx';
    const hl = hlMode() === 'sticky';
    sp.innerHTML = `
      <span class="anb-qx-sep"></span>
      <button type="button" onclick="anbZ('front')" title="Lên trên cùng (Bring to Front)">⤒<i> Trên cùng</i></button>
      <button type="button" onclick="anbZ('forward')" title="Đưa lên trên (Bring Forward)">▲<i> Lên lớp</i></button>
      <button type="button" onclick="anbZ('backward')" title="Đưa xuống dưới (Send Backward)">▼<i> Xuống lớp</i></button>
      <button type="button" onclick="anbZ('back')" title="Xuống dưới cùng (Send to Back)">⤓<i> Dưới cùng</i></button>
      <span class="anb-qx-sep"></span>
      <button type="button" onclick="anbCopySelection()" title="Sao chép (Ctrl+C)">⧉<i> Sao chép</i></button>
      <button type="button" onclick="anbToggleHlMode()" title="${hl ? 'Chế độ highlight vùng chọn: giữ đến khi nhấn ESC' : 'Chế độ highlight vùng chọn: chỉ khi đang kéo'}">🎨<i> ${hl ? 'Giữ highlight' : 'Highlight tạm'}</i></button>
      <button type="button" onclick="state.selection={type:null,ids:[]};renderAll()" title="Bỏ chọn (ESC)">✕<i> Bỏ chọn</i></button>`;
    bar.appendChild(sp);
  }

  /* ======================================================================
   * 6. KHUNG NỀN / KHỔ GIẤY / CHÚ GIẢI
   * ==================================================================== */
  const PAPER = { A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297], A5: [148, 210],
    B0: [1000, 1414], B1: [707, 1000], B2: [500, 707], B3: [353, 500], B4: [250, 353], B5: [176, 250] };
  const mm2px = (mm) => Math.round(mm * 96 / 25.4);
  let lockR = 16 / 9, wired = false;

  function applyPaper() {
    const k = $('ds-paper').value; if (!k) return;
    const [wmm, hmm] = PAPER[k]; const land = $('ds-orient').value !== 'P';
    const w = mm2px(land ? hmm : wmm), h = mm2px(land ? wmm : hmm);
    $('ds-ratio').value = 'custom';
    if (typeof syncDiagramRatioFields === 'function') syncDiagramRatioFields();
    $('ds-width').value = Math.min(10000, w); $('ds-height').value = Math.min(10000, h);
    lockR = w / h;
  }
  function wireSettings() {
    if (wired) return; wired = true;
    $('ds-paper').addEventListener('change', applyPaper);
    $('ds-orient').addEventListener('change', () => { if ($('ds-paper').value) applyPaper(); else { const w = $('ds-width'), h = $('ds-height'); const a = w.value; w.value = h.value; h.value = a; lockR = 1 / lockR; } });
    $('ds-ratio').addEventListener('change', () => setTimeout(() => { lockR = (Number($('ds-width').value) || 16) / (Number($('ds-height').value) || 9); $('ds-paper').value = ''; }, 0));
    $('ds-lock').addEventListener('change', () => { if ($('ds-lock').checked) lockR = (Number($('ds-width').value) || 16) / (Number($('ds-height').value) || 9); });
    $('ds-width').addEventListener('input', () => {
      if ($('ds-lock').checked && lockR > 0) $('ds-height').value = Math.max(1, Math.round((Number($('ds-width').value) || 0) / lockR));
      $('ds-paper').value = '';
    });
    $('ds-height').addEventListener('input', () => {
      if ($('ds-lock').checked && lockR > 0) $('ds-width').value = Math.max(1, Math.round((Number($('ds-height').value) || 0) * lockR));
      $('ds-paper').value = '';
    });
    $('ds-legend').addEventListener('change', () => {
      const v = $('ds-legend').checked;
      ['ds-show-title', 'ds-legend-left', 'ds-legend-right'].forEach((id) => { $(id).checked = v; });
    });
  }
  if (typeof openDiagramSettings === 'function') {
    const _ods = openDiagramSettings;
    openDiagramSettings = function () {
      const r = _ods.apply(this, arguments);
      try {
        wireSettings();
        const d = diag(); const base = d.showLegend !== false;
        $('ds-show-title').checked = d.showTitle !== undefined ? !!d.showTitle : base;
        $('ds-legend-left').checked = d.legendLeft !== undefined ? !!d.legendLeft : base;
        $('ds-legend-right').checked = d.legendRight !== undefined ? !!d.legendRight : base;
        $('ds-legend').checked = $('ds-show-title').checked || $('ds-legend-left').checked || $('ds-legend-right').checked;
        $('ds-lock').checked = d.lockRatio !== false;
        $('ds-paper').value = ''; $('ds-orient').value = (Number(d.width) || 1600) >= (Number(d.height) || 900) ? 'L' : 'P';
        lockR = (Number($('ds-width').value) || 1600) / (Number($('ds-height').value) || 900);
      } catch (e) { console.warn(e); }
      return r;
    };
  }
  if (typeof saveDiagramSettings === 'function') {
    const _sds = saveDiagramSettings;
    saveDiagramSettings = function () {
      const extra = {
        showTitle: $('ds-show-title').checked, legendLeft: $('ds-legend-left').checked,
        legendRight: $('ds-legend-right').checked, lockRatio: $('ds-lock').checked
      };
      const r = _sds.apply(this, arguments);
      Object.assign(diag(), extra, { showLegend: extra.showTitle || extra.legendLeft || extra.legendRight });
      renderAll(); scheduleAutosave(true);
      return r;
    };
  }

  // Tay nắm kéo giãn khung nền (giữ tỷ lệ nếu bật khóa; giữ Shift để đảo ngược)
  (function wrapOverlays() {
    const rO = renderOverlays;
    renderOverlays = function () { rO.apply(this, arguments); try { addFrameHandle(); } catch (_) { /* bỏ qua */ } };
  })();
  function addFrameHandle() {
    const d = state.diagram; const host = $('layer-overlays');
    if (!d || !d.frame || !host || state.tool !== 'select') return;
    const W = Math.max(400, Number(d.width) || 1600), H = Math.max(300, Number(d.height) || 900);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('data-frame-resize', '1'); g.setAttribute('class', 'anb-frame-handle');
    g.style.pointerEvents = 'all'; g.style.cursor = 'nwse-resize';
    const hit = document.createElementNS(NS, 'rect');
    hit.setAttribute('x', W - 26); hit.setAttribute('y', H - 26); hit.setAttribute('width', 52); hit.setAttribute('height', 52); hit.setAttribute('fill', 'transparent');
    const sq = document.createElementNS(NS, 'rect');
    sq.setAttribute('x', W - 11); sq.setAttribute('y', H - 11); sq.setAttribute('width', 22); sq.setAttribute('height', 22); sq.setAttribute('rx', 5);
    sq.setAttribute('fill', '#2563eb'); sq.setAttribute('stroke', '#fff'); sq.setAttribute('stroke-width', 2.5);
    const ar = document.createElementNS(NS, 'path');
    ar.setAttribute('d', `M${W - 5},${H + 5} L${W + 5},${H - 5} M${W + 5},${H - 1} L${W + 5},${H - 5} L${W + 1},${H - 5} M${W - 5},${H + 1} L${W - 5},${H + 5} L${W - 1},${H + 5}`);
    ar.setAttribute('stroke', '#fff'); ar.setAttribute('stroke-width', 1.8); ar.setAttribute('fill', 'none'); ar.setAttribute('stroke-linecap', 'round');
    const t = document.createElementNS(NS, 'title'); t.textContent = tr('Kéo để đổi kích thước khung nền (giữ Shift: đảo ngược khóa tỷ lệ)');
    g.append(t, hit, sq, ar); host.appendChild(g);
  }
  let fdrag = null;
  function bindFrameDrag() {
    const svg = $('diagram-svg'); if (!svg) return;
    svg.addEventListener('pointerdown', (e) => {
      const h = e.target.closest && e.target.closest('[data-frame-resize]'); if (!h) return;
      e.preventDefault(); e.stopPropagation();
      const d = diag();
      fdrag = { w: Math.max(400, Number(d.width) || 1600), h: Math.max(300, Number(d.height) || 900) };
      fdrag.r = fdrag.w / fdrag.h; pushHistory();
      try { svg.setPointerCapture(e.pointerId); } catch (_) { /* bỏ qua */ }
    }, true);
    window.addEventListener('pointermove', (e) => {
      if (!fdrag) return;
      const pt = clientToCanvas(e.clientX, e.clientY); const d = diag();
      const lock = (d.lockRatio !== false) !== !!e.shiftKey;
      let w = Math.max(400, Math.min(12000, Math.round(pt.x))), h;
      if (lock) h = Math.max(300, Math.round(w / fdrag.r));
      else h = Math.max(300, Math.min(12000, Math.round(pt.y)));
      if (lock && h === 300) w = Math.max(400, Math.round(300 * fdrag.r));
      d.width = w; d.height = h; d.ratio = 'custom';
      renderDiagramFrame(); renderOverlays();
    }, true);
    const end = () => { if (!fdrag) return; fdrag = null; renderAll(); scheduleAutosave(); toast(fmt('Khung nền: {w} × {h} px', { w: diag().width, h: diag().height })); };
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
  }

  /* ======================================================================
   * DOCK nút nhanh (chọn nhiều / khung / chú giải / chép / dán)
   * ==================================================================== */
  function buildDock() {
    const host = $('canvas-container'); if (!host || $('anb-dock')) return;
    const d = document.createElement('div');
    d.id = 'anb-dock'; d.className = 'no-print';
    d.innerHTML = `
      <button type="button" data-act="multi" title="Chọn nhiều đối tượng (chạm lần lượt hoặc kéo khung). Nhấn ESC để bỏ chọn">☑</button>
      <button type="button" data-act="frame" title="Bật/tắt Khung nền">▣</button>
      <button type="button" data-act="legL" title="Bật/tắt Chú giải (góc dưới trái)">◧</button>
      <button type="button" data-act="legR" title="Bật/tắt Thông tin sơ đồ (góc dưới phải)">◨</button>
      <button type="button" data-act="copy" title="Sao chép (Ctrl+C)">⧉</button>
      <button type="button" data-act="paste" title="Dán (Ctrl+V) — cả từ dự án khác">📥</button>`;
    host.appendChild(d);
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      const act = b.dataset.act;
      if (act === 'multi') return window.anbToggleMulti();
      if (act === 'copy') return window.anbCopySelection();
      if (act === 'paste') return window.anbPasteClipboard();
      pushHistory(); const dg = diag();
      const flag = (k) => (dg[k] !== undefined ? !!dg[k] : dg.showLegend !== false);
      if (act === 'frame') dg.frame = !dg.frame;
      if (act === 'legL') dg.legendLeft = !flag('legendLeft');
      if (act === 'legR') dg.legendRight = !flag('legendRight');
      dg.showLegend = !!(flag('showTitle') || flag('legendLeft') || flag('legendRight'));
      renderAll(); scheduleAutosave(true); refreshDock();
    });
    refreshDock();
  }
  function refreshDock() {
    const d = $('anb-dock'); if (!d) return;
    const dg = state.diagram || {}; const flag = (k) => (dg[k] !== undefined ? !!dg[k] : dg.showLegend !== false);
    const on = { multi: window.anbMultiMode, frame: !!dg.frame, legL: !!dg.frame && flag('legendLeft'), legR: !!dg.frame && flag('legendRight') };
    d.querySelectorAll('button[data-act]').forEach((b) => b.classList.toggle('on', !!on[b.dataset.act]));
  }
  (function wrapRenderAllForDock() {
    const rA = renderAll;
    renderAll = function () { const r = rA.apply(this, arguments); try { refreshDock(); } catch (_) { /* bỏ qua */ } return r; };
  })();

  /* ======================================================================
   * 7. SAO CHÉP / DÁN (nội bộ + liên dự án)
   * ==================================================================== */
  const CLIP_KEY = 'anb_clipboard_v1';
  let pasteSeq = { at: 0, n: 0 };

  function buildClip() {
    const s = state.selection; if (!s || !s.ids || !s.ids.length) return null;
    const entIds = new Set(), linkIds = new Set(), tbIds = new Set();
    if (s.type === 'entity' || s.type === 'multi') s.ids.forEach((id) => entIds.add(id));
    else if (s.type === 'link') {
      s.ids.forEach((id) => { linkIds.add(id); const l = state.links.find((x) => x.id === id); if (l) { entIds.add(l.source); entIds.add(l.target); } });
    } else if (s.type === 'textbox') s.ids.forEach((id) => tbIds.add(id));
    else return null;
    const ents = state.entities.filter((e) => entIds.has(e.id));
    state.links.forEach((l) => { if (entIds.has(l.source) && entIds.has(l.target) && (linkIds.has(l.id) || s.type !== 'link')) linkIds.add(l.id); });
    const links = state.links.filter((l) => linkIds.has(l.id));
    state.textboxes.forEach((t) => { if (t.attachedLinkId && linkIds.has(t.attachedLinkId)) tbIds.add(t.id); });
    const tbs = state.textboxes.filter((t) => tbIds.has(t.id));
    if (!ents.length && !tbs.length) return null;
    return { app: 'MLAS', kind: 'anb-clipboard', v: 1, at: Date.now(), from: state.title || '', entities: clone(ents), links: clone(links), textboxes: clone(tbs) };
  }
  let memClip = null; // dự phòng khi localStorage bị chặn
  function saveClip(p) { memClip = p; try { localStorage.setItem(CLIP_KEY, JSON.stringify(p)); } catch (e) { console.warn('Không lưu được clipboard vào localStorage (dùng bộ nhớ tạm):', e); } }
  function loadClip() {
    let p = null;
    try { p = JSON.parse(localStorage.getItem(CLIP_KEY) || 'null'); } catch (_) { p = null; }
    if (p && p.kind !== 'anb-clipboard') p = null;
    if (memClip && (!p || memClip.at >= p.at)) p = memClip;
    return p;
  }
  function parseClip(txt) { try { const p = JSON.parse(txt); return p && p.kind === 'anb-clipboard' && Array.isArray(p.entities) ? p : null; } catch (_) { return null; } }

  window.anbCopySelection = function () {
    const p = buildClip();
    if (!p) return toast('Hãy chọn đối tượng cần sao chép trước');
    saveClip(p);
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(JSON.stringify(p)).catch(() => {}); } catch (_) { /* bỏ qua */ }
    toast(fmt('Đã sao chép {n} đối tượng', { n: p.entities.length }) + (p.links.length ? fmt(', {n} liên kết', { n: p.links.length }) : '') + (p.textboxes.length ? fmt(', {n} ghi chú', { n: p.textboxes.length }) : ''));
    return p;
  };

  function pasteFrom(p) {
    if (!p || (!p.entities.length && !(p.textboxes || []).length)) return;
    pushHistory();
    if (pasteSeq.at === p.at) pasteSeq.n += 1; else pasteSeq = { at: p.at, n: 1 };
    const off = 32 * pasteSeq.n;
    const layerIds = new Set((state.layers || []).map((l) => l.id));
    const lay = (id) => (layerIds.has(id) ? id : (state.activeLayerId || (state.layers && state.layers[0] && state.layers[0].id) || 'layer_1'));
    const eMap = {}, lMap = {};
    const shift = (pt) => { if (pt && typeof pt.x === 'number') { pt.x += off; pt.y += off; } };
    const ents = p.entities.map((e) => {
      const c = clone(e); eMap[e.id] = c.id = newId('e'); c.x += off; c.y += off; c.layerId = lay(c.layerId); c.locked = false; delete c.z; return c;
    });
    const links = (p.links || []).map((l) => {
      const c = clone(l); lMap[l.id] = c.id = newId('l'); c.source = eMap[l.source]; c.target = eMap[l.target]; c.layerId = lay(c.layerId); delete c.z;
      (c.waypoints || []).forEach(shift); (c.bendPoints || []).forEach(shift); shift(c.controlPoint); return c;
    }).filter((l) => l.source && l.target);
    const tbs = (p.textboxes || []).map((t) => {
      const c = clone(t); c.id = newId('t'); c.layerId = lay(c.layerId); c.locked = false; delete c.z;
      if (c.attachedLinkId) { if (lMap[c.attachedLinkId]) c.attachedLinkId = lMap[c.attachedLinkId]; else { delete c.attachedLinkId; c.x = (c.x || 0) + off; c.y = (c.y || 0) + off; } }
      else { c.x += off; c.y += off; }
      return c;
    });
    state.entities.push(...ents); state.links.push(...links); state.textboxes.push(...tbs);
    const picked = ents.length ? ents.map((e) => e.id) : tbs.map((t) => t.id);
    state.selection = { type: ents.length ? (picked.length > 1 ? 'multi' : 'entity') : 'textbox', ids: picked };
    renderAll(); scheduleAutosave();
    try { syncCanvasToMermaid(); } catch (_) { /* bỏ qua */ }
    toast(fmt('Đã dán {n} đối tượng', { n: ents.length }) + (links.length ? fmt(', {n} liên kết', { n: links.length }) : '') + (tbs.length ? fmt(', {n} ghi chú', { n: tbs.length }) : '') + (p.from && p.from !== state.title ? fmt(' (từ dự án: {t})', { t: p.from }) : ''));
  }
  window.anbPasteClipboard = async function () {
    let p = null;
    try { if (navigator.clipboard && navigator.clipboard.readText) { p = parseClip(await navigator.clipboard.readText()); } } catch (_) { /* không có quyền → dùng bộ nhớ nội bộ */ }
    const local = loadClip();
    if (!p || (local && local.at > p.at)) p = local || p;
    if (!p) return toast('Chưa có gì để dán — hãy sao chép đối tượng trước (Ctrl+C)');
    pasteFrom(p);
  };
  document.addEventListener('copy', (e) => {
    if (isTyping(e.target) || anyModalOpen()) return;
    const sel = window.getSelection && String(window.getSelection() || '');
    if (sel) return; // đang bôi đen chữ thường
    const p = buildClip(); if (!p) return;
    saveClip(p);
    if (e.clipboardData) { e.clipboardData.setData('text/plain', JSON.stringify(p)); e.preventDefault(); }
    toast(fmt('Đã sao chép {n} đối tượng', { n: p.entities.length + p.textboxes.length }));
  });
  document.addEventListener('paste', (e) => {
    if (isTyping(e.target) || anyModalOpen()) return;
    let p = null;
    try { p = parseClip(e.clipboardData ? e.clipboardData.getData('text/plain') : ''); } catch (_) { /* bỏ qua */ }
    const local = loadClip();
    if (!p || (local && local.at > p.at)) p = local || p;
    if (!p) return;
    e.preventDefault(); pasteFrom(p);
  });

  /* ======================================================================
   * 8. POP-UP GỌN TRÊN DI ĐỘNG
   * ==================================================================== */
  function sheetify() {
    const m = $('context-menu'); if (!m || !isMobile() || m.style.display !== 'block') return;
    m.classList.add('anb-sheet');
    m.style.left = ''; m.style.top = '';
    if (!m.querySelector('.anb-sheet-head')) {
      const h = document.createElement('div'); h.className = 'anb-sheet-head';
      h.innerHTML = '<span>Tùy chọn</span><button type="button" onclick="closeAllMenus()">✕ Đóng</button>';
      m.insertBefore(h, m.firstChild);
    }
  }
  ['showContextMenu', 'showCanvasContextMenu'].forEach((fn) => {
    if (typeof window[fn] !== 'function') return;
    const o = window[fn];
    window[fn] = function () { const r = o.apply(this, arguments); try { sheetify(); } catch (_) { /* bỏ qua */ } return r; };
  });
  if (typeof closeAllMenus === 'function') {
    const _cam = closeAllMenus;
    closeAllMenus = function () { const m = $('context-menu'); if (m) m.classList.remove('anb-sheet'); return _cam.apply(this, arguments); };
  }

  /* ======================================================================
   * 9. CHỐNG THOÁT NHẦM (nút Back trên di động)
   * ==================================================================== */
  let guardDepth = 0, lastChange = 0, lastExport = 0, exitAsked = false;
  const guardActive = () => isMobile() || window.matchMedia('(pointer: coarse)').matches;
  function pushGuard() { try { history.pushState({ anbGuard: Date.now() }, '', location.href); guardDepth++; } catch (_) { /* bỏ qua */ } }
  async function askExit() {
    if (exitAsked) return; exitAsked = true;
    const leave = await confirmBox({
      title: '⚠️ Thoát ứng dụng?',
      body: ['Bạn có muốn thoát ứng dụng không? (Dữ liệu chưa lưu có thể bị mất)'],
      ok: 'Thoát', cancel: 'Ở lại', danger: true, dismissOnBackdrop: true
    });
    exitAsked = false;
    if (!leave) return;
    window.__anbAllowExit = true;
    try { history.go(-(guardDepth + 1)); } catch (_) { /* bỏ qua */ }
    setTimeout(() => { try { window.close(); } catch (_) { /* bỏ qua */ } }, 350);
  }
  function setupBackGuard() {
    pushGuard();
    const once = () => { if (guardDepth < 2) pushGuard(); }; // Chrome chỉ tính mục lịch sử tạo sau thao tác của người dùng
    window.addEventListener('pointerdown', once, { once: true, capture: true });
    window.addEventListener('popstate', () => {
      if (window.__anbAllowExit || !guardActive()) return;
      guardDepth = Math.max(0, guardDepth - 1);
      pushGuard();
      askExit();
    });
    window.addEventListener('beforeunload', (e) => {
      if (window.__anbAllowExit || window.__anbResetting) return;
      if (lastChange > lastExport) { e.preventDefault(); e.returnValue = ''; return ''; }
    });
    if (typeof scheduleAutosave === 'function') {
      const sa = scheduleAutosave;
      scheduleAutosave = function () { if (window.__anbResetting) return; lastChange = Date.now(); return sa.apply(this, arguments); };
    }
    if (typeof triggerDownload === 'function') {
      const td = triggerDownload;
      triggerDownload = function () { lastExport = Date.now(); return td.apply(this, arguments); };
    }
  }


  /* ======================================================================
   * 10. Ô MÀU THỐNG NHẤT — mọi <input type="color"> mở bảng màu kiểu Office
   * ==================================================================== */
  const TRANSPARENT_CB = {
    'ed-ent-stroke': 'ed-ent-stroke-transparent', 'ed-ent-fill': 'ed-ent-fill-transparent',
    'ed-ent-inner-fill': 'ed-ent-inner-transparent', 'ed-tb-bg': 'ed-tb-bg-transparent', 'ed-tb-border': 'ed-tb-border-transparent'
  };
  const NONE_LABEL = {
    'ed-ent-stroke': 'Không viền (trong suốt)', 'ed-ent-fill': 'Không tô màu (trong suốt)',
    'ed-ent-inner-fill': 'Trong suốt (không tô phần trong)', 'ed-tb-bg': 'Không tô màu (trong suốt)', 'ed-tb-border': 'Không viền (trong suốt)'
  };
  const valDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  function enhanceColorInput(inp) {
    if (inp.dataset.anbNative || inp.dataset.anbColor || typeof window.openColorPalette !== 'function') return;
    inp.dataset.anbColor = '1';
    const cbId = TRANSPARENT_CB[inp.id];
    const getCb = () => (cbId ? $(cbId) : null);
    const wide = /\bw-(full|1\/2)\b/.test(inp.className);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = inp.className.replace(/\bp-1\b/, '') + ' anb-colorbtn';
    btn.title = 'Chọn màu';
    btn.setAttribute('data-for', inp.id || '');
    if (wide) btn.innerHTML = '<span class="anb-caret">▾</span>';
    const paint = () => {
      const cb = getCb();
      const none = cb && cb.checked;
      const css = none ? window.colorSwatchCss('transparent') : `background:${valDesc.get.call(inp) || '#ffffff'};`;
      btn.style.cssText = css;
    };
    // .value được gán bằng mã (bảng màu nhanh, nạp dữ liệu…) thì ô màu tự cập nhật theo
    Object.defineProperty(inp, 'value', { configurable: true, get() { return valDesc.get.call(inp); }, set(v) { valDesc.set.call(inp, v); paint(); } });
    inp.addEventListener('input', paint); inp.addEventListener('change', paint);
    const cb0 = getCb(); if (cb0) cb0.addEventListener('change', paint);
    inp.style.display = 'none'; inp.tabIndex = -1;
    inp.insertAdjacentElement('afterend', btn);
    paint();
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const cb = getCb();
      window.openColorPalette(btn, {
        current: cb && cb.checked ? 'transparent' : inp.value,
        allowNone: !!cb, noneLabel: NONE_LABEL[inp.id],
        onPick: (col) => {
          if (col === 'transparent') {
            if (cb) { cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); }
          } else {
            inp.value = col;
            if (cb && cb.checked) { cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); }
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
          }
          paint();
        }
      });
    });
  }
  function enhanceColorInputs(root) {
    (root || document).querySelectorAll('input[type="color"]').forEach(enhanceColorInput);
  }
  window.anbEnhanceColorInputs = enhanceColorInputs;
  (function watchColorInputs() {
    let t = 0;
    new MutationObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(() => enhanceColorInputs()); })
      .observe(document.documentElement, { childList: true, subtree: true });
    // áp ngay (không chờ khung hình kế) cho các hộp thoại/thanh được dựng bằng mã
    ['openEditModal', 'openDiagramSettings'].forEach((fn) => {
      if (typeof window[fn] !== 'function') return;
      const o = window[fn];
      window[fn] = function () { const r = o.apply(this, arguments); try { enhanceColorInputs(); } catch (_) { /* bỏ qua */ } return r; };
    });
    if (typeof renderQuickActionBar === 'function') {
      const q = renderQuickActionBar;
      renderQuickActionBar = function () { const r = q.apply(this, arguments); try { enhanceColorInputs($('quick-bar-content')); } catch (_) { /* bỏ qua */ } return r; };
    }
  })();

  /* ======================================================================
   * KHỞI TẠO
   * ==================================================================== */
  window.addEventListener('DOMContentLoaded', () => {
    try { buildDock(); bindFrameDrag(); setupBackGuard(); enhanceColorInputs(); } catch (e) { console.warn('Enhancements init:', e); }
  });
})();
