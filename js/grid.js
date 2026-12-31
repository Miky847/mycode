// ============================================================================
// js/grid.js — Lưới (Grid) nằm TRONG khung trang sơ đồ + tùy chỉnh + hút vào lưới
//  - Trước đây lưới là nền cố định phủ cả không gian làm việc; nay chỉ vẽ trong khung trang (pan/zoom cùng sơ đồ).
//  - Không được xuất ra ảnh/PDF (lớp riêng layer-grid không nằm trong dữ liệu xuất).
// Cấu hình lưu trong state.diagram: gridSize, gridStyle, gridColor, gridAuto, gridOpacity, snapGrid; bật/tắt = state.showGrid.
// ============================================================================
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  let _gridPreviewColor = null;
  function cfg() {
    const d = state.diagram || {};
    return {
      size: clamp(Number(d.gridSize) || 24, 4, 400),
      style: ['dots', 'lines', 'cross'].includes(d.gridStyle) ? d.gridStyle : 'dots',
      color: _gridPreviewColor || (d.gridAuto === false && d.gridColor ? d.gridColor : 'var(--grid-dot)'),
      opacity: clamp(Number(d.gridOpacity) || 100, 10, 100) / 100,
      snap: !!d.snapGrid
    };
  }

  function ensureLayer() {
    let g = $('layer-grid');
    if (!g) {
      const frame = $('layer-frame'); if (!frame) return null;
      g = document.createElementNS(NS, 'g'); g.id = 'layer-grid'; g.setAttribute('pointer-events', 'none');
      frame.insertAdjacentElement('afterend', g);
    }
    return g;
  }

  function renderGrid() {
    const bg = $('canvas-bg-rect'); if (bg) bg.setAttribute('fill', 'transparent'); // bỏ lưới nền phủ toàn bộ không gian
    const g = ensureLayer(); if (!g) return;
    g.innerHTML = '';
    if (!state.showGrid) return;
    const d = state.diagram || {};
    const W = Math.max(100, Number(d.width) || 1600), H = Math.max(100, Number(d.height) || 900);
    const c = cfg();
    const pat = document.createElementNS(NS, 'pattern');
    pat.setAttribute('id', 'anb-grid-pat'); pat.setAttribute('width', c.size); pat.setAttribute('height', c.size); pat.setAttribute('patternUnits', 'userSpaceOnUse');
    if (c.style === 'dots') {
      const k = document.createElementNS(NS, 'circle'); k.setAttribute('cx', 0); k.setAttribute('cy', 0); k.setAttribute('r', clamp(c.size / 16, 1, 2.2)); k.setAttribute('fill', c.color); pat.appendChild(k);
    } else if (c.style === 'lines') {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M0 0H${c.size}M0 0V${c.size}`); p.setAttribute('stroke', c.color); p.setAttribute('stroke-width', 0.8); p.setAttribute('fill', 'none'); pat.appendChild(p);
    } else {
      const a = clamp(c.size / 8, 2, 5);
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${-a} 0H${a}M0 ${-a}V${a}`); p.setAttribute('stroke', c.color); p.setAttribute('stroke-width', 1); p.setAttribute('fill', 'none'); pat.appendChild(p);
    }
    const defs = document.createElementNS(NS, 'defs'); defs.appendChild(pat); g.appendChild(defs); // mẫu lưới nằm trong lớp lưới → không lọt vào file xuất
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', 0); r.setAttribute('y', 0); r.setAttribute('width', W); r.setAttribute('height', H);
    r.setAttribute('fill', 'url(#anb-grid-pat)'); r.setAttribute('opacity', c.opacity);
    g.appendChild(r);
  }

  // vẽ lại lưới mỗi khi theme/lưới/khung thay đổi
  if (typeof applyThemeAndGrid === 'function') {
    const a0 = applyThemeAndGrid;
    applyThemeAndGrid = function () { const r = a0.apply(this, arguments); try { renderGrid(); } catch (e) { console.warn('Lưới:', e); } return r; };
  }
  if (typeof renderDiagramFrame === 'function') {
    const f0 = renderDiagramFrame;
    renderDiagramFrame = function () { const r = f0.apply(this, arguments); try { renderGrid(); } catch (e) { console.warn('Lưới:', e); } return r; };
  }

  // ---------- Thiết lập: ô nhập trong panel "Thiết lập" ----------
  function fillPanel() {
    const d = state.diagram || {}; const c = cfg();
    $('ds-grid-show').checked = !!state.showGrid;
    $('ds-grid-size').value = c.size;
    $('ds-grid-style').value = c.style;
    $('ds-grid-opacity').value = Math.round(c.opacity * 100);
    $('ds-grid-auto').checked = d.gridAuto !== false;
    $('ds-grid-color').value = d.gridColor || '#94a3b8';
    $('ds-grid-snap').checked = !!d.snapGrid;
    syncColorState();
  }
  function syncColorState() {
    // Ô màu KHÔNG bị vô hiệu hóa: người dùng bấm chọn màu là tự tắt "Màu tự động" (xem onGridColorPick).
    const btn = document.querySelector('.anb-colorbtn[data-for="ds-grid-color"]');
    if (btn) { btn.style.opacity = '1'; btn.style.pointerEvents = 'auto'; }
    $('ds-grid-color').disabled = false;
  }
  function onGridColorPick() {
    const v = $('ds-grid-color')?.value;
    if (!v) return;
    $('ds-grid-auto').checked = false;
    _gridPreviewColor = v;
    renderGrid();
  }
  let wired = false;
  if (typeof openDiagramSettings === 'function') {
    const o = openDiagramSettings;
    openDiagramSettings = function () {
      const r = o.apply(this, arguments);
      try {
        if (!wired) {
          wired = true;
          $('ds-grid-auto').addEventListener('change', syncColorState);
          $('ds-grid-color').addEventListener('input', onGridColorPick);
          $('ds-grid-color').addEventListener('change', onGridColorPick);
          $('ds-grid-color').addEventListener('pointerdown', () => { if ($('ds-grid-auto').checked) { $('ds-grid-auto').checked = false; syncColorState(); } });
        }
        fillPanel();
        if (window.anbEnhanceColorInputs) window.anbEnhanceColorInputs($('diagram-settings-panel'));
        syncColorState();
      } catch (e) { console.warn(e); }
      return r;
    };
  }
  if (typeof saveDiagramSettings === 'function') {
    const s0 = saveDiagramSettings;
    saveDiagramSettings = function () {
      const extra = {
        gridSize: clamp(Number($('ds-grid-size').value) || 24, 4, 400), gridStyle: $('ds-grid-style').value,
        gridColor: $('ds-grid-color').value, gridAuto: $('ds-grid-auto').checked,
        gridOpacity: clamp(Number($('ds-grid-opacity').value) || 100, 10, 100), snapGrid: $('ds-grid-snap').checked
      };
      const show = $('ds-grid-show').checked;
      const r = s0.apply(this, arguments);
      _gridPreviewColor = null;
      Object.assign(state.diagram, extra); state.showGrid = show;
      applyThemeAndGrid(); renderAll(); scheduleAutosave(true);
      return r;
    };
  }

  if (typeof closeDiagramSettings === 'function') {
    const _c0 = closeDiagramSettings;
    closeDiagramSettings = function () {
      const r = _c0.apply(this, arguments);
      _gridPreviewColor = null;
      renderGrid();
      return r;
    };
  }

  // ---------- Hút vào lưới (Snap) khi kéo thả ----------
  // tools.js gọi hàm này sau khi tính vị trí mới: làm tròn thực thể "chủ" (đầu tiên) về nút lưới rồi dời cả nhóm cùng khoảng đó.
  window.anbSnapDrag = function (ids) {
    const d = state.diagram;
    if (!d || !d.snapGrid || !state.showGrid) return { x: 0, y: 0 };
    const ents = (ids || []).map((id) => state.entities.find((e) => e.id === id)).filter(Boolean);
    if (!ents.length) return { x: 0, y: 0 };
    const s = cfg().size, lead = ents[0];
    const dx = Math.round(lead.x / s) * s - lead.x, dy = Math.round(lead.y / s) * s - lead.y;
    ents.forEach((e) => { e.x += dx; e.y += dy; });
    return { x: dx, y: dy };
  };
  window.anbSnapToGrid = (v) => { const s = cfg().size; return Math.round(v / s) * s; };
  window.anbRenderGrid = renderGrid;
  window.addEventListener('DOMContentLoaded', () => { try { renderGrid(); } catch (_) { /* bỏ qua */ } });
})();
