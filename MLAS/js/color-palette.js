// ============================================================================
// js/color-palette.js — Bảng màu chọn nhanh kiểu Office (Theme / Standard / Recent / More)
// ============================================================================
(function () {
  const RECENT_KEY = 'mlas_recent_colors';
  const BASE = ['#FFFFFF', '#000000', '#EEECE1', '#1F497D', '#4F81BD', '#C0504D', '#9BBB59', '#8064A2', '#4BACC6', '#F79646'];
  const STANDARD = ['#C00000', '#FF0000', '#FFC000', '#FFFF00', '#92D050', '#00B050', '#00B0F0', '#0070C0', '#002060', '#7030A0'];

  const hex2rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const rgb2hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lighten = (h, t) => rgb2hex(hex2rgb(h).map(v => v + (255 - v) * t));
  const darken = (h, t) => rgb2hex(hex2rgb(h).map(v => v * (1 - t)));
  function shadesOf(base) {
    if (base === '#FFFFFF') return [0.05, 0.15, 0.25, 0.35, 0.5].map(t => darken(base, t));
    if (base === '#000000') return [0.5, 0.35, 0.25, 0.15, 0.05].map(t => lighten(base, t));
    return [lighten(base, 0.8), lighten(base, 0.6), lighten(base, 0.4), darken(base, 0.25), darken(base, 0.5)];
  }
  function isNone(c) { return !c || c === 'transparent' || c === 'none'; }
  function normHex(c) {
    c = String(c || '').trim();
    if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c.slice(1).split('').map(x => x + x).join('');
    return /^#[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : '';
  }
  function getRecent() { try { const a = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(a) ? a.filter(normHex).slice(0, 10) : []; } catch (e) { return []; } }
  function pushRecent(c) {
    c = normHex(c); if (!c) return;
    try { const a = [c, ...getRecent().filter(x => x !== c)].slice(0, 10); localStorage.setItem(RECENT_KEY, JSON.stringify(a)); } catch (e) {}
  }

  // CSS nền cho ô màu nhỏ (caro nếu trong suốt)
  window.colorSwatchCss = function (color) {
    if (isNone(color)) return 'background-color:#fff;background-image:linear-gradient(45deg,#cbd5e1 25%,transparent 25%,transparent 75%,#cbd5e1 75%),linear-gradient(45deg,#cbd5e1 25%,transparent 25%,transparent 75%,#cbd5e1 75%);background-size:8px 8px;background-position:0 0,4px 4px;';
    return 'background:' + (normHex(color) || color) + ';';
  };
  window.colorSwatchButton = function (color, onclick, title) {
    return `<button type="button" onclick="${onclick}" title="${title || ''}" class="inline-flex items-center gap-0.5 px-1 py-0.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-800"><span style="display:inline-block;width:16px;height:16px;border:1px solid #64748b;border-radius:3px;${window.colorSwatchCss(color)}"></span><span class="text-[9px] opacity-70">▾</span></button>`;
  };

  let pop = null, offHandler = null;
  function closePalette() {
    if (pop) { pop.remove(); pop = null; }
    if (offHandler) { document.removeEventListener('pointerdown', offHandler, true); document.removeEventListener('keydown', offHandler, true); offHandler = null; }
  }
  window.closeColorPalette = closePalette;

  // opts: { current, allowNone, noneLabel, onPick(color) }
  window.openColorPalette = function (anchor, opts) {
    closePalette();
    opts = opts || {};
    const cur = isNone(opts.current) ? 'transparent' : (normHex(opts.current) || String(opts.current).toUpperCase());
    const el = document.createElement('div');
    el.setAttribute('data-user-content', 'false');
    el.style.cssText = 'position:fixed;z-index:99999;width:252px;padding:8px;border-radius:10px;font-size:12px;box-shadow:0 10px 30px rgba(0,0,0,.28);background:var(--panel-bg);color:var(--text-primary);border:1px solid var(--panel-border);max-height:90vh;overflow:auto;';
    const pick = c => { if (!isNone(c)) pushRecent(c); closePalette(); if (typeof opts.onPick === 'function') opts.onPick(c); };
    const title = t => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'font-weight:700;margin:6px 0 4px;'; return d; };
    const sw = (c, size) => {
      const b = document.createElement('button');
      b.type = 'button'; b.title = c;
      const on = c.toUpperCase() === cur;
      b.style.cssText = `width:${size || 20}px;height:${size || 20}px;border:${on ? '2px solid #f97316' : '1px solid rgba(100,116,139,.55)'};border-radius:2px;padding:0;cursor:pointer;${window.colorSwatchCss(c)}`;
      b.addEventListener('click', () => pick(c));
      return b;
    };
    const row = (arr, gap) => { const d = document.createElement('div'); d.style.cssText = `display:grid;grid-template-columns:repeat(10,1fr);gap:${gap || 3}px;justify-items:center;`; arr.forEach(c => d.appendChild(sw(c))); return d; };

    if (opts.allowNone) {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = `display:flex;align-items:center;gap:8px;width:100%;padding:5px 6px;border-radius:6px;border:${cur === 'transparent' ? '2px solid #f97316' : '1px solid var(--panel-border)'};cursor:pointer;background:transparent;color:inherit;text-align:left;`;
      b.innerHTML = `<span style="display:inline-block;width:18px;height:18px;border:1px solid #64748b;${window.colorSwatchCss('transparent')}"></span><span></span>`;
      b.lastChild.textContent = opts.noneLabel || 'Trong suốt (không màu)';
      b.addEventListener('click', () => pick('transparent'));
      el.appendChild(b);
    }
    el.appendChild(title('Màu giao diện (Theme)'));
    el.appendChild(row(BASE));
    const shadeRows = BASE.map(shadesOf);
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(10,1fr);gap:0 3px;justify-items:center;margin-top:5px;';
    for (let r = 0; r < 5; r++) shadeRows.forEach(col => { const s = sw(col[r], 20); s.style.borderRadius = '0'; s.style.borderWidth = '1px'; grid.appendChild(s); });
    el.appendChild(grid);
    el.appendChild(title('Màu chuẩn (Standard)'));
    el.appendChild(row(STANDARD));
    const rec = getRecent();
    if (rec.length) { el.appendChild(title('Màu gần đây (Recent)')); el.appendChild(row(rec)); }

    const more = document.createElement('label');
    more.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:8px;padding:6px;border-top:1px solid var(--panel-border);cursor:pointer;';
    const inp = document.createElement('input');
    inp.type = 'color'; inp.value = normHex(cur) ? normHex(cur).toLowerCase() : '#2563eb';
    inp.dataset.anbNative = '1'; // ô chọn màu hệ thống bên trong bảng màu — giữ nguyên
    inp.style.cssText = 'width:22px;height:22px;border:0;padding:0;background:transparent;cursor:pointer;';
    inp.addEventListener('change', () => pick(inp.value));
    const mt = document.createElement('span'); mt.textContent = 'Thêm màu...';
    more.appendChild(inp); more.appendChild(mt);
    el.appendChild(more);

    document.body.appendChild(el);
    pop = el;
    const r = anchor.getBoundingClientRect(), pr = el.getBoundingClientRect();
    let left = Math.min(Math.max(8, r.left), window.innerWidth - pr.width - 8);
    let top = r.bottom + 6;
    if (top + pr.height > window.innerHeight - 8) top = Math.max(8, r.top - pr.height - 6);
    el.style.left = left + 'px'; el.style.top = top + 'px';
    if (window.reapplyActiveLang) window.reapplyActiveLang();
    setTimeout(() => {
      offHandler = ev => {
        if (ev.type === 'keydown') { if (ev.key === 'Escape') closePalette(); return; }
        if (pop && !pop.contains(ev.target) && !anchor.contains(ev.target)) closePalette();
      };
      document.addEventListener('pointerdown', offHandler, true);
      document.addEventListener('keydown', offHandler, true);
    }, 0);
  };

  // ----- Tiện ích gắn bảng màu cho thực thể đang chọn -----
  window.openEntityColorPalette = function (anchor, id, prop) {
    const e = state.entities.find(x => x.id === id);
    if (!e) return;
    const map = {
      fill:   { cur: e.fillColor, none: true, label: 'Không tô màu (trong suốt)', fn: c => commitEntityFillColor(id, c) },
      stroke: { cur: e.strokeColor, none: true, label: 'Không viền (trong suốt)', fn: c => setEntityStrokeColor(id, c) },
      inner:  { cur: e.innerFillColor, none: true, label: 'Trong suốt (không tô phần trong)', fn: c => commitEntityInnerFill(id, c) },
      text:   { cur: e.shapeTextColor || e.textColor || '#0f172a', none: false, label: '', fn: c => setEntityShapeText(id, 'color', c) }
    };
    const m = map[prop]; if (!m) return;
    window.openColorPalette(anchor, { current: m.cur, allowNone: m.none, noneLabel: m.label, onPick: m.fn });
  };
  window.openBatchColorPalette = function (anchor, prop) {
    const first = state.entities.find(x => x.id === (state.selection.ids || [])[0]);
    if (!first) return;
    if (prop === 'fill') window.openColorPalette(anchor, { current: first.fillColor, allowNone: true, noneLabel: 'Không tô màu (trong suốt)', onPick: c => commitBatchFillColor(c) });
    else window.openColorPalette(anchor, { current: first.strokeColor, allowNone: true, noneLabel: 'Không viền (trong suốt)', onPick: c => batchSetStrokeColor(c) });
  };
})();
