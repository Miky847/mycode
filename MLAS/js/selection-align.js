// ============================================================================
// js/selection-align.js — Chọn hỗn hợp (thực thể + hộp văn bản), canh lề nhóm,
// và định dạng danh sách (bullet/numbered) cho hộp văn bản.
// Mô hình chọn tương thích ngược: 'entity'/'multi' (chỉ thực thể), 'textbox'
// (1..n hộp chữ), thêm 'mixed' với items=[{kind,id}] khi trộn cả hai loại.
// ============================================================================

/* ===== MODULE: selection-align ===== */
function anbSelectionItems() {
  const s = state.selection || { type: null, ids: [] };
  let items = [];
  if (s.type === 'mixed' && Array.isArray(s.items)) {
    items = s.items.filter((it) => it && it.id && ['entity', 'textbox', 'link'].includes(it.kind));
  } else if (s.type === 'entity' || s.type === 'multi') {
    items = (s.ids || []).map((id) => ({ kind: 'entity', id }));
  } else if (s.type === 'textbox') {
    items = (s.ids || []).map((id) => ({ kind: 'textbox', id }));
  } else if (s.type === 'link') {
    items = (s.ids || []).map((id) => ({ kind: 'link', id }));
  }
  // Chỉ giữ mục còn tồn tại
  return items.filter((it) =>
    it.kind === 'entity' ? state.entities.some((e) => e.id === it.id)
    : it.kind === 'textbox' ? state.textboxes.some((t) => t.id === it.id)
    : state.links.some((l) => l.id === it.id));
}

function anbSetSelectionItems(items) {
  const seen = new Set();
  const clean = [];
  (items || []).forEach((it) => {
    if (!it || !it.id || !['entity', 'textbox', 'link'].includes(it.kind)) return;
    const k = it.kind + ':' + it.id;
    if (seen.has(k)) return;
    seen.add(k);
    clean.push({ kind: it.kind, id: it.id });
  });
  if (!clean.length) { state.selection = { type: null, ids: [] }; return state.selection; }
  if (clean.length === 1) {
    state.selection = { type: clean[0].kind, ids: [clean[0].id] };
    return state.selection;
  }
  const kinds = new Set(clean.map((x) => x.kind));
  if (kinds.size === 1 && clean[0].kind === 'entity') {
    state.selection = { type: 'multi', ids: clean.map((x) => x.id) };
  } else if (kinds.size === 1) {
    state.selection = { type: clean[0].kind, ids: clean.map((x) => x.id) };
  } else {
    state.selection = { type: 'mixed', ids: clean.map((x) => x.id), items: clean };
  }
  return state.selection;
}

function anbToggleSelectionItem(kind, id) {
  let items = anbSelectionItems();
  const at = items.findIndex((x) => x.kind === kind && x.id === id);
  if (at >= 0) items.splice(at, 1);
  else items.push({ kind, id });
  return anbSetSelectionItems(items);
}

function anbSelectionHas(kind, id) {
  return anbSelectionItems().some((x) => x.kind === kind && x.id === id);
}

function anbItemBBox(item) {
  if (item.kind === 'entity') {
    const e = state.entities.find((x) => x.id === item.id);
    if (!e) return null;
    const w0 = Math.max(10, Number(e.width) || 74), h0 = Math.max(10, Number(e.height) || 74);
    const _rad = (Number(e.rotation) || 0) * Math.PI / 180;
    const _c = Math.abs(Math.cos(_rad)), _s = Math.abs(Math.sin(_rad));
    const w = w0 * _c + h0 * _s, h = w0 * _s + h0 * _c;
    return { cx: e.x || 0, cy: e.y || 0, w, h, x0: (e.x || 0) - w / 2, x1: (e.x || 0) + w / 2, y0: (e.y || 0) - h / 2, y1: (e.y || 0) + h / 2 };
  }
  if (item.kind === 'textbox') {
    const t = state.textboxes.find((x) => x.id === item.id);
    if (!t) return null;
    let cx = t.x || 0, cy = t.y || 0;
    if (t.attachedLinkId) {
      try {
        const link = state.links.find((l) => l.id === t.attachedLinkId);
        if (link) {
          const mid = getPolylineMidpointAndAngle(getLinkFullPoints(link));
          cx = mid.x + (t.attachOffset?.x || 0);
          cy = mid.y + (t.attachOffset?.y ?? -34);
        }
      } catch (_) { /* dùng vị trí lưu */ }
    }
    const w0 = Math.max(20, Number(t.width) || 180), h0 = Math.max(16, Number(t.height) || 60);
    const _rad = (Number(t.rotation) || 0) * Math.PI / 180;
    const _c = Math.abs(Math.cos(_rad)), _s = Math.abs(Math.sin(_rad));
    const w = w0 * _c + h0 * _s, h = w0 * _s + h0 * _c;
    return { cx, cy, w, h, x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
  }
  return null;
}

function anbMoveItem(item, dx, dy) {
  if (!dx && !dy) return;
  if (item.kind === 'entity') {
    const e = state.entities.find((x) => x.id === item.id);
    if (e) { e.x = Math.round((e.x || 0) + dx); e.y = Math.round((e.y || 0) + dy); }
  } else if (item.kind === 'textbox') {
    const t = state.textboxes.find((x) => x.id === item.id);
    if (!t) return;
    if (t.attachedLinkId) {
      t.attachOffset = {
        x: Math.round((t.attachOffset?.x || 0) + dx),
        y: Math.round((t.attachOffset?.y ?? -34) + dy)
      };
    } else {
      t.x = Math.round((t.x || 0) + dx);
      t.y = Math.round((t.y || 0) + dy);
    }
  }
}

function anbMovableItems() {
  return anbSelectionItems().filter((it) => {
    if (it.kind === 'entity') {
      const e = state.entities.find((x) => x.id === it.id);
      return e && !e.locked && !(typeof isLayerLocked === 'function' && isLayerLocked(e.layerId));
    }
    if (it.kind === 'textbox') {
      const t = state.textboxes.find((x) => x.id === it.id);
      return t && !t.locked && !(typeof isLayerLocked === 'function' && isLayerLocked(t.layerId));
    }
    return false;
  });
}

function alignSelection(mode) {
  const items = anbMovableItems();
  const boxes = items.map((it) => ({ it, b: anbItemBBox(it) })).filter((x) => x.b);
  if (boxes.length < 2) return showToast('Hãy chọn ít nhất 2 đối tượng để canh lề.');
  if ((mode === 'distH' || mode === 'distV') && boxes.length < 3) return showToast('Dàn đều cần ít nhất 3 đối tượng.');
  pushHistory();
  const minX = Math.min(...boxes.map((x) => x.b.x0)), maxX = Math.max(...boxes.map((x) => x.b.x1));
  const minY = Math.min(...boxes.map((x) => x.b.y0)), maxY = Math.max(...boxes.map((x) => x.b.y1));
  const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
  boxes.forEach(({ it, b }) => {
    let dx = 0, dy = 0;
    if (mode === 'left') dx = minX - b.x0;
    else if (mode === 'right') dx = maxX - b.x1;
    else if (mode === 'centerH') dx = midX - b.cx;
    else if (mode === 'top') dy = minY - b.y0;
    else if (mode === 'bottom') dy = maxY - b.y1;
    else if (mode === 'centerV') dy = midY - b.cy;
    anbMoveItem(it, Math.round(dx), Math.round(dy));
  });
  if (mode === 'distH' || mode === 'distV') {
    const key = mode === 'distH' ? 'cx' : 'cy';
    const sorted = boxes.slice().sort((a, b2) => a.b[key] - b2.b[key]);
    const first = sorted[0].b[key], last = sorted[sorted.length - 1].b[key];
    const step = (last - first) / (sorted.length - 1);
    sorted.forEach((x, i) => {
      const target = first + step * i;
      const d = Math.round(target - x.b[key]);
      if (mode === 'distH') anbMoveItem(x.it, d, 0);
      else anbMoveItem(x.it, 0, d);
    });
  }
  renderAll();
  try { if (typeof syncCanvasToMermaid === 'function') syncCanvasToMermaid(); } catch (_) {}
  scheduleAutosave();
  const labels = { left: 'Đã canh lề trái nhóm đối tượng.', right: 'Đã canh lề phải nhóm đối tượng.', centerH: 'Đã canh giữa nhóm theo chiều ngang.', top: 'Đã canh lề trên cùng nhóm đối tượng.', bottom: 'Đã canh lề dưới cùng nhóm đối tượng.', centerV: 'Đã canh giữa nhóm theo chiều dọc.', distH: 'Đã dàn đều nhóm theo chiều ngang.', distV: 'Đã dàn đều nhóm theo chiều dọc.' };
  showToast(labels[mode] || 'Đã canh lề nhóm đối tượng.');
}

function alignButtonsHTML() {
  const b = (mode, icon, title) => `<button onclick="alignSelection('${mode}')" class="px-1.5 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-800 select-none" title="${title}">${icon}</button>`;
  return `<span class="inline-flex items-center gap-0.5" title="Canh lề nhóm đối tượng">
    <span class="opacity-60 mr-0.5">Canh lề</span>
    ${b('left', '⇤', 'Canh trái')}${b('centerH', '⇔', 'Căn giữa ngang')}${b('right', '⇥', 'Canh phải')}
    ${b('top', '⤒', 'Canh trên cùng')}${b('centerV', '⇕', 'Căn giữa dọc')}${b('bottom', '⤓', 'Canh dưới cùng')}
    ${b('distH', '⋮⋮⋮', 'Dàn đều ngang')}${b('distV', '⋯', 'Dàn đều dọc')}
  </span>`;
}

/* ---------------- Danh sách cho hộp văn bản: thêm/gỡ tiền tố trên chính nội dung ---------------- */
function toggleTextboxList(tbId, kind) {
  const tb = state.textboxes.find((x) => x.id === tbId);
  if (!tb) return;
  const strip = (line) => line.replace(/^\s*(?:•|·|-|–|\d+[.)])\s+/, '');
  const lines = String(tb.text || '').split(/\r?\n/);
  const body = lines.map(strip);
  const isBullet = body.some((l) => l.trim()) && lines.every((l, i) => !body[i].trim() || l.trimStart().startsWith('•'));
  const isNumbered = body.some((l) => l.trim()) && lines.every((l, i) => !body[i].trim() || /^\s*\d+[.)]\s+/.test(l));
  pushHistory();
  if (kind === 'none' || (kind === 'bullet' && isBullet) || (kind === 'numbered' && isNumbered)) {
    tb.text = body.join('\n');
  } else if (kind === 'bullet') {
    tb.text = body.map((l) => (l.trim() ? '• ' + l.replace(/^\s+/, '') : l)).join('\n');
  } else if (kind === 'numbered') {
    let n = 0;
    tb.text = body.map((l) => (l.trim() ? `${++n}. ${l.replace(/^\s+/, '')}` : l)).join('\n');
  }
  renderAll();
  try { if (typeof syncCanvasToMermaid === 'function') syncCanvasToMermaid(); } catch (_) {}
  scheduleAutosave();
}
function anbToggleLockSelection() {
  const items = anbSelectionItems();
  if (!items.length) return;
  const first = items[0].kind === 'entity' ? state.entities.find((x) => x.id === items[0].id) : state.textboxes.find((x) => x.id === items[0].id);
  const target = !(first && first.locked);
  pushHistory();
  items.forEach((it) => {
    const o = it.kind === 'entity' ? state.entities.find((x) => x.id === it.id) : it.kind === 'textbox' ? state.textboxes.find((x) => x.id === it.id) : null;
    if (o) o.locked = target;
  });
  renderAll();
  scheduleAutosave();
  showToast(target ? 'Đã khóa nhóm đối tượng.' : 'Đã mở khóa nhóm đối tượng.');
}
/* ===== END MODULE: selection-align ===== */
