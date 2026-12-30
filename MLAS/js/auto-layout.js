// ============================================================================
// js/auto-layout.js — Dàn trang tự động cho biểu đồ liên kết (Link Diagram)
// Phạm vi: vùng đang chọn (mặc định khi có chọn >=2 thực thể) hoặc toàn trang.
// Thuật toán: phân tầng trên-xuống, tâm điểm-vệ tinh (hub & spoke), vòng tròn đều,
// và chế độ Tự động chọn thuật toán theo cấu trúc đồ thị.
// Đối tượng khóa / lớp khóa / lớp ẩn là vật cản cố định; hộp văn bản tự do đang
// chọn đi theo thực thể chọn gần nhất; hộp gắn theo dây giữ attachOffset.
// ============================================================================

/* ===== MODULE: auto-layout ===== */
function toggleAutoLayoutMenu(event) {
  if (event) event.stopPropagation();
  const m = document.getElementById('auto-layout-menu');
  if (!m) return;
  const opening = m.classList.contains('hidden');
  m.classList.toggle('hidden', !opening);
  if (opening) {
    // Cập nhật số đối tượng trong vùng chọn + bật/tắt nhóm "Vùng đang chọn"
    const n = (typeof anbSelectedMovableEntities === 'function') ? anbSelectedMovableEntities().length : 0;
    m.querySelectorAll('[data-layout-sel-count]').forEach((el) => { el.textContent = n > 0 ? ` (${n})` : ''; });
    m.querySelectorAll('[data-layout-scope="selection"]').forEach((b) => {
      b.disabled = n < 2;
      b.style.opacity = n < 2 ? '.45' : '';
      b.style.pointerEvents = n < 2 ? 'none' : '';
    });
    if (event && event.currentTarget) {
      const r = event.currentTarget.getBoundingClientRect();
      m.style.top = (r.bottom + 6) + 'px';
      m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 280)) + 'px';
    }
  }
  if (typeof reapplyActiveLang === 'function') reapplyActiveLang();
}
function closeAutoLayoutMenu() {
  const m = document.getElementById('auto-layout-menu');
  if (m) m.classList.add('hidden');
}

function anbIsMovableEntity(e) {
  return e && !e.locked &&
    !(typeof isLayerLocked === 'function' && isLayerLocked(e.layerId)) &&
    !(typeof isLayerVisible === 'function' && !isLayerVisible(e.layerId));
}
function anbMovableEntities() {
  return state.entities.filter(anbIsMovableEntity);
}
function anbSelectedMovableEntities() {
  if (typeof anbSelectionItems !== 'function') return [];
  const ids = new Set(anbSelectionItems().filter((x) => x.kind === 'entity').map((x) => x.id));
  return state.entities.filter((e) => ids.has(e.id) && anbIsMovableEntity(e));
}
function anbRotatedSize(e) {
  const w0 = Math.max(10, Number(e.width) || 74), h0 = Math.max(10, Number(e.height) || 74);
  const rad = (Number(e.rotation) || 0) * Math.PI / 180;
  const c = Math.abs(Math.cos(rad)), s = Math.abs(Math.sin(rad));
  return { w: w0 * c + h0 * s, h: w0 * s + h0 * c };
}
function anbEntBox(e, x, y) {
  const { w, h } = anbRotatedSize(e);
  const cx = x === undefined ? e.x : x, cy = y === undefined ? e.y : y;
  return { id: e.id, cx, cy, w, h, x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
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
    const b = anbEntBox(e);
    x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1);
    y0 = Math.min(y0, b.y0); y1 = Math.max(y1, b.y1);
  });
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
}

// Chọn thuật toán theo cấu trúc: chuỗi/cây có hướng -> phân tầng; ngôi sao/nhiều thành phần -> hub; còn lại -> vòng tròn.
function anbPickLayoutKind(ents, und, dir) {
  const n = ents.length;
  if (n <= 2) return 'hierarchy';
  const comps = anbComponents(ents, und);
  if (comps.length > 1) return 'hub';
  const maxDeg = Math.max(...ents.map((e) => und.get(e.id).size));
  if (n >= 4 && maxDeg >= Math.max(2, Math.ceil(n * 0.5))) return 'hub';
  // Kiểm tra DAG theo chiều liên kết: mọi nút tới được từ các gốc (indegree 0) -> phân tầng
  const indeg = new Map(ents.map((e) => [e.id, 0]));
  ents.forEach((e) => (dir.get(e.id) || []).forEach((t) => indeg.set(t, (indeg.get(t) || 0) + 1)));
  const seen = new Set();
  const q = ents.filter((e) => !indeg.get(e.id)).map((e) => e.id);
  q.forEach((id) => seen.add(id));
  while (q.length) {
    const cur = q.shift();
    (dir.get(cur) || []).forEach((t) => { if (!seen.has(t)) { seen.add(t); q.push(t); } });
  }
  if (seen.size === n) return 'hierarchy';
  return 'circular';
}

// Đẩy các đối tượng được dàn ra khỏi nhau và khỏi vật cản cố định (chỉ dời phía được dàn)
function anbResolveOverlaps(ents, obstacles) {
  const boxes = new Map(ents.map((e) => [e.id, anbEntBox(e)]));
  const obs = obstacles.map((e) => anbEntBox(e));
  const overlapOf = (a, b) => {
    const ox = (a.w + b.w) / 2 - Math.abs(a.cx - b.cx);
    const oy = (a.h + b.h) / 2 - Math.abs(a.cy - b.cy);
    return ox > 0 && oy > 0 ? { ox, oy } : null;
  };
  for (let iter = 0; iter < 28; iter++) {
    let movedAny = false;
    const list = [...boxes.values()];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j], ov = overlapOf(a, b);
        if (!ov) continue;
        movedAny = true;
        if (ov.ox <= ov.oy) {
          const push = ov.ox / 2 + 1, sgn = a.cx <= b.cx ? -1 : 1;
          a.cx += sgn * push; a.x0 += sgn * push; a.x1 += sgn * push;
          b.cx -= sgn * push; b.x0 -= sgn * push; b.x1 -= sgn * push;
        } else {
          const push = ov.oy / 2 + 1, sgn = a.cy <= b.cy ? -1 : 1;
          a.cy += sgn * push; a.y0 += sgn * push; a.y1 += sgn * push;
          b.cy -= sgn * push; b.y0 -= sgn * push; b.y1 -= sgn * push;
        }
      }
    }
    list.forEach((a) => {
      obs.forEach((o) => {
        const ov = overlapOf(a, o);
        if (!ov) return;
        movedAny = true;
        if (ov.ox <= ov.oy) {
          const push = ov.ox + 2, sgn = a.cx >= o.cx ? 1 : -1;
          a.cx += sgn * push; a.x0 += sgn * push; a.x1 += sgn * push;
        } else {
          const push = ov.oy + 2, sgn = a.cy >= o.cy ? 1 : -1;
          a.cy += sgn * push; a.y0 += sgn * push; a.y1 += sgn * push;
        }
      });
    });
    if (!movedAny) break;
  }
  ents.forEach((e) => {
    const b = boxes.get(e.id);
    if (b) { e.x = Math.round(b.cx); e.y = Math.round(b.cy); }
  });
}

function applyAutoLayout(kind, scopeArg) {
  closeAutoLayoutMenu();
  const selectedEnts = anbSelectedMovableEntities();
  const scope = scopeArg || (selectedEnts.length >= 2 ? 'selection' : 'page');
  const ents = scope === 'selection' ? selectedEnts : anbMovableEntities();
  if (scope === 'selection' && ents.length < 2) return showToast('Vùng chọn cần ít nhất 2 thực thể di chuyển được để dàn trang.');
  if (!ents.length) return showToast('Không có thực thể nào để dàn trang (tất cả đang khóa/ẩn).');
  const entSet = new Set(ents.map((e) => e.id));
  const skipped = scope === 'selection'
    ? (typeof anbSelectionItems === 'function' ? anbSelectionItems().filter((x) => x.kind === 'entity').length - ents.length : 0)
    : state.entities.length - ents.length;
  const hasInternalWaypoints = (state.links || []).some((l) =>
    l.waypoints && l.waypoints.length && entSet.has(l.source) && entSet.has(l.target));
  if (hasInternalWaypoints && !window.confirm('Dàn trang tự động sẽ xóa các điểm uốn trên liên kết giữa các thực thể được di chuyển. Tiếp tục?')) return;

  const { und, dir } = anbAdjacency(ents);
  const realKind = (kind === 'auto' || !kind) ? anbPickLayoutKind(ents, und, dir) : kind;

  pushHistory();
  const startPos = new Map(ents.map((e) => [e.id, { x: e.x, y: e.y }]));
  const center = anbLayoutCenter(ents);
  const place = (e, x, y) => { e.x = Math.round(x); e.y = Math.round(y); };

  if (realKind === 'hierarchy') {
    // Phân tầng: BFS theo chiều có hướng từ các gốc; phần còn lại (chu trình) xếp tầng sau.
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
  } else if (realKind === 'hub') {
    // Tâm điểm-vệ tinh: mỗi thành phần liên thông một tâm (bậc cao nhất), vệ tinh vòng tròn đều; các thành phần xếp lưới.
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
    // Vòng tròn đều: mọi thực thể trên đường tròn quanh tâm vùng dàn, bậc cao nhất ở đỉnh.
    const sorted = ents.slice().sort((a, b) => und.get(b.id).size - und.get(a.id).size);
    const maxDim = Math.max(74, ...sorted.map((e) => Math.max(e.width || 74, e.height || 74)));
    let radius = 220;
    if (sorted.length > 2) radius = Math.min(1500, Math.max(220, (maxDim + 80) / (2 * Math.sin(Math.PI / sorted.length))));
    sorted.forEach((e, i) => {
      if (sorted.length === 1) { place(e, center.x, center.y); return; }
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / sorted.length;
      place(e, center.x + radius * Math.cos(a), center.y + radius * Math.sin(a));
    });
  }

  // Tránh chồng lấn: vật cản = mọi thực thể không thuộc phạm vi dàn (không chọn / đã khóa / ẩn)
  const obstacles = state.entities.filter((e) => !entSet.has(e.id));
  anbResolveOverlaps(ents, obstacles);

  // Hộp văn bản tự do đang chọn đi theo thực thể chọn gần nhất (theo vị trí trước khi dàn)
  let movedTxb = 0;
  if (typeof anbSelectionItems === 'function') {
    const deltaById = new Map(ents.map((e) => {
      const s = startPos.get(e.id) || { x: e.x, y: e.y };
      return [e.id, { dx: e.x - s.x, dy: e.y - s.y, sx: s.x, sy: s.y }];
    }));
    anbSelectionItems().filter((x) => x.kind === 'textbox').forEach((it) => {
      const tb = state.textboxes.find((t) => t.id === it.id);
      if (!tb || tb.attachedLinkId) return;
      let best = null, bestD = Infinity;
      deltaById.forEach((d, id) => {
        const dist = Math.hypot(tb.x - d.sx, tb.y - d.sy);
        if (dist < bestD) { bestD = dist; best = d; }
      });
      if (best && (best.dx || best.dy)) {
        tb.x = Math.round(tb.x + best.dx);
        tb.y = Math.round(tb.y + best.dy);
        movedTxb++;
      }
    });
  }

  // Điểm uốn: nội bộ -> xóa; biên (một đầu di chuyển) -> tịnh tiến theo đầu đó
  (state.links || []).forEach((l) => {
    if (!Array.isArray(l.waypoints) || !l.waypoints.length) return;
    const sMoved = entSet.has(l.source), tMoved = entSet.has(l.target);
    if (sMoved && tMoved) { l.waypoints = []; return; }
    const srcId = sMoved ? l.source : tMoved ? l.target : null;
    if (!srcId) return;
    const s0 = startPos.get(srcId);
    const cur = ents.find((e) => e.id === srcId);
    if (!s0 || !cur) return;
    const dx = cur.x - s0.x, dy = cur.y - s0.y;
    if (dx || dy) l.waypoints = l.waypoints.map((p) => ({ x: Math.round(p.x + dx), y: Math.round(p.y + dy) }));
  });

  renderAll();
  try { if (typeof syncCanvasToMermaid === 'function') syncCanvasToMermaid(); } catch (_) {}
  if (scope === 'page') { try { if (typeof fitToScreen === 'function') fitToScreen(); } catch (_) {} }
  scheduleAutosave();
  const names = { hierarchy: 'phân tầng trên–xuống', hub: 'tâm điểm–vệ tinh', circular: 'vòng tròn đều' };
  const scopeLabel = scope === 'selection' ? 'vùng chọn' : 'toàn trang';
  showToast(`Đã dàn trang tự động (${names[realKind] || realKind}) cho ${ents.length} thực thể (${scopeLabel}).` +
    (movedTxb ? ` ${movedTxb} hộp văn bản đi kèm.` : '') +
    (skipped > 0 ? ` Giữ nguyên ${skipped} đối tượng khóa/ẩn/không chọn.` : ''));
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
