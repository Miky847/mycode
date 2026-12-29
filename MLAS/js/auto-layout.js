// ============================================================================
// js/auto-layout.js — Dàn trang tự động cho biểu đồ liên kết (Link Diagram)
// 3 thuật toán: phân tầng trên-xuống (theo chiều liên kết có hướng),
// tâm điểm-vệ tinh (hub & spoke theo thành phần liên thông), vòng tròn đều.
// Đối tượng khóa / lớp khóa / lớp ẩn được giữ nguyên vị trí; điểm uốn của các
// liên kết nối hai đầu đều di chuyển được sẽ bị xóa để đường tự vẽ lại.
// ============================================================================

/* ===== MODULE: auto-layout ===== */
function toggleAutoLayoutMenu(event) {
  if (event) event.stopPropagation();
  const m = document.getElementById('auto-layout-menu');
  if (!m) return;
  const opening = m.classList.contains('hidden');
  m.classList.toggle('hidden', !opening);
  if (opening && event && event.currentTarget) {
    const r = event.currentTarget.getBoundingClientRect();
    m.style.top = (r.bottom + 6) + 'px';
    m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 270)) + 'px';
  }
  if (typeof reapplyActiveLang === 'function') reapplyActiveLang();
}
function closeAutoLayoutMenu() {
  const m = document.getElementById('auto-layout-menu');
  if (m) m.classList.add('hidden');
}

function anbMovableEntities() {
  return state.entities.filter((e) =>
    !e.locked &&
    !(typeof isLayerLocked === 'function' && isLayerLocked(e.layerId)) &&
    !(typeof isLayerVisible === 'function' && !isLayerVisible(e.layerId)));
}

function anbAdjacency(ents) {
  const ids = new Set(ents.map((e) => e.id));
  const und = new Map(ents.map((e) => [e.id, new Set()]));
  const dir = new Map(ents.map((e) => [e.id, []]));
  (state.links || []).forEach((l) => {
    if (!ids.has(l.source) || !ids.has(l.target) || l.source === l.target) return;
    und.get(l.source).add(l.target);
    und.get(l.target).add(l.source);
    dir.get(l.source).push(l.target);
  });
  return { und, dir };
}

function anbComponents(ents, und) {
  const seen = new Set(), comps = [];
  ents.forEach((e) => {
    if (seen.has(e.id)) return;
    const comp = [], q = [e.id];
    seen.add(e.id);
    while (q.length) {
      const cur = q.shift();
      comp.push(ents.find((x) => x.id === cur));
      und.get(cur).forEach((nb) => { if (!seen.has(nb)) { seen.add(nb); q.push(nb); } });
    }
    comps.push(comp);
  });
  return comps;
}

function anbLayoutCenter(ents) {
  if (!ents.length) {
    const d = state.diagram || {};
    return { x: (Number(d.width) || 1600) / 2, y: (Number(d.height) || 900) / 2 };
  }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  ents.forEach((e) => {
    x0 = Math.min(x0, e.x - (e.width || 74) / 2); x1 = Math.max(x1, e.x + (e.width || 74) / 2);
    y0 = Math.min(y0, e.y - (e.height || 74) / 2); y1 = Math.max(y1, e.y + (e.height || 74) / 2);
  });
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
}

function applyAutoLayout(kind) {
  closeAutoLayoutMenu();
  const ents = anbMovableEntities();
  if (!ents.length) return showToast('Không có thực thể nào để dàn trang (tất cả đang khóa/ẩn).');
  const skipped = state.entities.length - ents.length;
  const hasWaypoints = (state.links || []).some((l) =>
    l.waypoints && l.waypoints.length &&
    ents.some((e) => e.id === l.source) && ents.some((e) => e.id === l.target));
  if (hasWaypoints && !window.confirm('Dàn trang tự động sẽ xóa các điểm uốn trên liên kết giữa các thực thể được di chuyển. Tiếp tục?')) return;

  pushHistory();
  const { und, dir } = anbAdjacency(ents);
  const center = anbLayoutCenter(ents);
  const byId = new Map(ents.map((e) => [e.id, e]));
  const place = (e, x, y) => { e.x = Math.round(x); e.y = Math.round(y); };

  if (kind === 'hierarchy') {
    // Phân tầng: BFS theo chiều có hướng từ các gốc (không có cạnh vào); phần còn lại (chu trình) xếp tầng sau.
    const indeg = new Map(ents.map((e) => [e.id, 0]));
    ents.forEach((e) => (dir.get(e.id) || []).forEach((t) => indeg.set(t, (indeg.get(t) || 0) + 1)));
    const level = new Map();
    let frontier = ents.filter((e) => !indeg.get(e.id)).map((e) => e.id);
    let lv = 0;
    while (frontier.length) {
      frontier.forEach((id) => { if (!level.has(id)) level.set(id, lv); });
      const next = [];
      frontier.forEach((id) => (dir.get(id) || []).forEach((t) => { if (!level.has(t)) next.push(t); }));
      frontier = [...new Set(next)];
      lv++;
      if (lv > ents.length + 2) break;
    }
    ents.filter((e) => !level.has(e.id)).forEach((e) => level.set(e.id, lv++));
    const maxLv = Math.max(...level.values());
    const layers = [];
    for (let i = 0; i <= maxLv; i++) layers.push(ents.filter((e) => level.get(e.id) === i));
    const gapX = 70, gapY = 90;
    const totalH = layers.reduce((s, lay) => s + Math.max(10, ...lay.map((e) => e.height || 74)), 0) + gapY * (layers.length - 1);
    let y = center.y - totalH / 2;
    layers.forEach((lay) => {
      const sorted = lay.slice().sort((a, b2) => (und.get(b2.id).size - und.get(a.id).size));
      const rowW = sorted.reduce((s, e) => s + (e.width || 74), 0) + gapX * (sorted.length - 1);
      const rowH = Math.max(10, ...sorted.map((e) => e.height || 74));
      let x = center.x - rowW / 2;
      sorted.forEach((e) => { const w = e.width || 74; place(e, x + w / 2, y + rowH / 2); x += w + gapX; });
      y += rowH + gapY;
    });
  } else if (kind === 'hub') {
    // Tâm điểm-vệ tinh: mỗi thành phần liên thông một tâm (bậc cao nhất), vệ tinh vòng tròn đều quanh tâm; các thành phần xếp lưới.
    const comps = anbComponents(ents, und).sort((a, b) => b.length - a.length);
    const boxes = comps.map((comp) => {
      const hub = comp.slice().sort((a, b) => und.get(b.id).size - und.get(a.id).size)[0];
      const spokes = comp.filter((e) => e.id !== hub.id).sort((a, b) => und.get(b.id).size - und.get(a.id).size);
      const maxDim = Math.max(74, ...comp.map((e) => Math.max(e.width || 74, e.height || 74)));
      let radius = 0;
      if (spokes.length > 1) radius = Math.min(1300, Math.max(170, (maxDim + 80) / (2 * Math.sin(Math.PI / spokes.length))));
      else if (spokes.length === 1) radius = maxDim + 90;
      const size = radius * 2 + maxDim;
      return { comp, hub, spokes, radius, size };
    });
    const cols = Math.max(1, Math.ceil(Math.sqrt(comps.length)));
    const cellW = Math.max(...boxes.map((b) => b.size)) + 130;
    const cellH = Math.max(...boxes.map((b) => b.size)) + 130;
    const gridW = cols * cellW, gridH = Math.ceil(comps.length / cols) * cellH;
    boxes.forEach((box, i) => {
      const cx = center.x - gridW / 2 + (i % cols) * cellW + cellW / 2;
      const cy = center.y - gridH / 2 + Math.floor(i / cols) * cellH + cellH / 2;
      place(box.hub, cx, cy);
      box.spokes.forEach((sp, si) => {
        const a = -Math.PI / 2 + (si * 2 * Math.PI) / Math.max(1, box.spokes.length);
        place(sp, cx + box.radius * Math.cos(a), cy + box.radius * Math.sin(a));
      });
    });
  } else {
    // Vòng tròn đều: mọi thực thể trên một đường tròn quanh tâm hiện tại, bậc cao nhất đặt ở đỉnh.
    const sorted = ents.slice().sort((a, b) => und.get(b.id).size - und.get(a.id).size);
    const maxDim = Math.max(74, ...sorted.map((e) => Math.max(e.width || 74, e.height || 74)));
    let radius = 220;
    if (sorted.length > 2) radius = Math.min(1500, Math.max(220, (maxDim + 80) / (2 * Math.sin(Math.PI / sorted.length))));
    sorted.forEach((e, i) => {
      if (sorted.length === 1) { place(e, center.x, center.y); return; }
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / sorted.length;
      place(e, center.x + radius * Math.cos(a), center.y + radius * Math.sin(a));
    });
    void byId;
  }

  // Xóa điểm uốn của liên kết nối hai đầu đều đã di chuyển (đường sẽ tự vẽ lại)
  const moved = new Set(ents.map((e) => e.id));
  (state.links || []).forEach((l) => {
    if (moved.has(l.source) && moved.has(l.target) && Array.isArray(l.waypoints)) l.waypoints = [];
  });

  renderAll();
  try { if (typeof syncCanvasToMermaid === 'function') syncCanvasToMermaid(); } catch (_) {}
  try { if (typeof fitToScreen === 'function') fitToScreen(); } catch (_) {}
  scheduleAutosave();
  const names = { hierarchy: 'phân tầng trên–xuống', hub: 'tâm điểm–vệ tinh', circular: 'vòng tròn đều' };
  showToast(`Đã dàn trang tự động (${names[kind] || kind}) cho ${ents.length} thực thể.` + (skipped ? ` Giữ nguyên ${skipped} đối tượng đang khóa/ẩn.` : ''));
}
document.addEventListener('click', (e) => {
  const m = document.getElementById('auto-layout-menu');
  if (!m || m.classList.contains('hidden')) return;
  if (m.contains(e.target)) return;
  const btn = e.target.closest ? e.target.closest('button') : null;
  if (btn && (btn.getAttribute('onclick') || '').includes('toggleAutoLayoutMenu')) return;
  m.classList.add('hidden');
});
/* ===== END MODULE: auto-layout ===== */
