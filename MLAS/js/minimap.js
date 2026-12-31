// ============================================================================
// js/minimap.js — Bản đồ tổng quan (minimap) cho sơ đồ lớn: khung trang, thực thể,
// liên kết và khung nhìn hiện tại; nhấp/kéo trên minimap để di chuyển viewport.
// Bật/tắt bằng nút 🗺 ở cụm zoom hoặc phím tắt trong hộp ?; trạng thái lưu ở localStorage.
// ============================================================================

/* ===== MODULE: minimap ===== */
const MINIMAP_KEY = 'mlas_minimap_on';
let _minimapOn = null;
let _minimapDrag = false;

function minimapBounds() {
  const d = state.diagram || {};
  if (d.frame) return { x: 0, y: 0, w: Math.max(400, Number(d.width) || 1600), h: Math.max(300, Number(d.height) || 900) };
  if (!state.entities.length) return { x: 0, y: 0, w: 1600, h: 900 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const grow = (cx, cy, w, h) => { x0 = Math.min(x0, cx - w / 2); y0 = Math.min(y0, cy - h / 2); x1 = Math.max(x1, cx + w / 2); y1 = Math.max(y1, cy + h / 2); };
  state.entities.forEach((e) => {
    let w = e.width || 74, h = e.height || 74;
    if (typeof anbRotatedSize === 'function') { const s = anbRotatedSize(e); w = s.w; h = s.h; }
    grow(e.x, e.y, w, h);
  });
  state.textboxes.forEach((t) => grow(t.x || 0, t.y || 0, t.width || 160, t.height || 50));
  const pad = 80;
  return { x: x0 - pad, y: y0 - pad, w: Math.max(200, x1 - x0 + pad * 2), h: Math.max(200, y1 - y0 + pad * 2) };
}

function minimapIsOn() {
  if (_minimapOn === null) {
    try { _minimapOn = localStorage.getItem(MINIMAP_KEY) === '1'; } catch (_) { _minimapOn = false; }
  }
  return _minimapOn;
}
function toggleMinimap() {
  _minimapOn = !minimapIsOn();
  try { localStorage.setItem(MINIMAP_KEY, _minimapOn ? '1' : '0'); } catch (_) {}
  const panel = document.getElementById('minimap-panel');
  if (panel) panel.classList.toggle('hidden', !_minimapOn);
  if (_minimapOn) renderMinimap();
  showToast(_minimapOn ? 'Đã bật bản đồ tổng quan — nhấp/kéo trên bản đồ để di chuyển.' : 'Đã tắt bản đồ tổng quan.');
}
function minimapColor(c) {
  const v = String(c || '');
  return /^#[0-9a-f]{6}$/i.test(v) ? v : '#94a3b8';
}
function renderMinimap() {
  const panel = document.getElementById('minimap-panel');
  const svg = document.getElementById('minimap-svg');
  if (!panel || !svg) return;
  panel.classList.toggle('hidden', !minimapIsOn());
  if (!minimapIsOn()) return;
  const b = minimapBounds();
  svg.setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`);
  svg.dataset.vbx = b.x; svg.dataset.vby = b.y; svg.dataset.vbw = b.w; svg.dataset.vbh = b.h;
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '';
  const bg = document.createElementNS(NS, 'rect');
  bg.setAttribute('x', b.x); bg.setAttribute('y', b.y); bg.setAttribute('width', b.w); bg.setAttribute('height', b.h);
  bg.setAttribute('fill', (state.theme === 'dark' ? '#1e293b' : '#f8fafc'));
  svg.appendChild(bg);
  (state.links || []).forEach((l) => {
    const s = state.entities.find((e) => e.id === l.source), t = state.entities.find((e) => e.id === l.target);
    if (!s || !t) return;
    const ln = document.createElementNS(NS, 'line');
    ln.setAttribute('x1', s.x); ln.setAttribute('y1', s.y); ln.setAttribute('x2', t.x); ln.setAttribute('y2', t.y);
    ln.setAttribute('stroke', '#64748b'); ln.setAttribute('stroke-opacity', '0.55');
    ln.setAttribute('stroke-width', Math.max(2, b.w / 600));
    svg.appendChild(ln);
  });
  const addBox = (x, y, w, h, fill, stroke) => {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x - w / 2); r.setAttribute('y', y - h / 2);
    r.setAttribute('width', w); r.setAttribute('height', h);
    r.setAttribute('fill', fill); r.setAttribute('fill-opacity', '0.85');
    r.setAttribute('stroke', stroke || '#475569'); r.setAttribute('stroke-width', Math.max(1.5, b.w / 800));
    svg.appendChild(r);
  };
  state.entities.forEach((e) => {
    let w = e.width || 74, h = e.height || 74;
    if (typeof anbRotatedSize === 'function') { const s = anbRotatedSize(e); w = s.w; h = s.h; }
    addBox(e.x, e.y, w, h, minimapColor(e.fillColor), minimapColor(e.strokeColor));
  });
  (state.textboxes || []).forEach((t) => addBox(t.x || 0, t.y || 0, t.width || 160, t.height || 50, '#cbd5e1', '#64748b'));
  // Khung nhìn hiện tại
  const cont = document.getElementById('canvas-container');
  const scale = state.viewport.scale || 1;
  const vw = (cont ? cont.clientWidth : 800) / scale, vh = (cont ? cont.clientHeight : 600) / scale;
  const vx = -state.viewport.x / scale, vy = -state.viewport.y / scale;
  const vp = document.createElementNS(NS, 'rect');
  vp.setAttribute('x', vx); vp.setAttribute('y', vy); vp.setAttribute('width', vw); vp.setAttribute('height', vh);
  vp.setAttribute('fill', 'none'); vp.setAttribute('stroke', '#2563eb');
  vp.setAttribute('stroke-width', Math.max(2, b.w / 400));
  svg.appendChild(vp);
}
function minimapJumpFromClient(clientX, clientY) {
  const svg = document.getElementById('minimap-svg');
  if (!svg) return;
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const vb = { x: Number(svg.dataset.vbx || 0), y: Number(svg.dataset.vby || 0), w: Number(svg.dataset.vbw || 1600), h: Number(svg.dataset.vbh || 900) };
  const wx = vb.x + ((clientX - r.left) / r.width) * vb.w;
  const wy = vb.y + ((clientY - r.top) / r.height) * vb.h;
  const cont = document.getElementById('canvas-container');
  const cw = cont ? cont.clientWidth : 800, ch = cont ? cont.clientHeight : 600;
  state.viewport.x = cw / 2 - wx * state.viewport.scale;
  state.viewport.y = ch / 2 - wy * state.viewport.scale;
  if (typeof updateViewportTransform === 'function') updateViewportTransform();
  renderMinimap();
}
function initMinimap() {
  const svg = document.getElementById('minimap-svg');
  if (!svg || svg.dataset.mmInit) return;
  svg.dataset.mmInit = '1';
  svg.addEventListener('pointerdown', (e) => {
    _minimapDrag = true;
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    minimapJumpFromClient(e.clientX, e.clientY);
  });
  svg.addEventListener('pointermove', (e) => { if (_minimapDrag) minimapJumpFromClient(e.clientX, e.clientY); });
  const end = () => { if (_minimapDrag) { _minimapDrag = false; scheduleAutosave(); } };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  if (minimapIsOn()) renderMinimap();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMinimap);
else initMinimap();
/* ===== END MODULE: minimap ===== */
