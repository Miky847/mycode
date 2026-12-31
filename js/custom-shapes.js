// ============================================================================
// js/custom-shapes.js — Hình dạng tự vẽ (đóng kín từ các đỉnh nhấp trên canvas),
// thư viện hình tùy chỉnh lưu localStorage, và gửi vào thanh Thêm nhanh (Ghim).
// Điểm được lưu chuẩn hóa 0..1 theo bbox nên co giãn theo width/height của thực thể.
// ============================================================================

/* ===== MODULE: custom-shapes ===== */
const CUSTOM_SHAPES_KEY = 'anb_custom_shapes_v1';
const CUSTOM_SHAPE_MAX_IMAGE_CHARS = 1500000;

function getCustomShapes() {
  try {
    const a = JSON.parse(localStorage.getItem(CUSTOM_SHAPES_KEY) || '[]');
    return Array.isArray(a) ? a.filter((x) => x && x.id && Array.isArray(x.points) && x.points.length >= 3) : [];
  } catch (_) { return []; }
}
function saveCustomShapes(list) {
  try { localStorage.setItem(CUSTOM_SHAPES_KEY, JSON.stringify(list || [])); return true; }
  catch (_) { showToast('Không lưu được thư viện hình: bộ nhớ cục bộ đã đầy. Hãy dùng ảnh dạng URL thay cho ảnh tải lên lớn.'); return false; }
}
function makeCustomShapeId() { return 'cs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7); }

// Chuẩn hóa các đỉnh canvas thành điểm 0..1 + kích thước bbox; null nếu không vẽ được hình kín hợp lệ.
function normalizeCustomPoints(pts) {
  const clean = [];
  (pts || []).forEach((p) => {
    const last = clean[clean.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 2) clean.push({ x: Number(p.x) || 0, y: Number(p.y) || 0 });
  });
  if (clean.length > 1) {
    const f = clean[0], l = clean[clean.length - 1];
    if (Math.hypot(f.x - l.x, f.y - l.y) < 2) clean.pop();
  }
  // Loại đỉnh thẳng hàng ở giữa (giữ hình gọn, ít đỉnh thừa)
  const simp = clean.filter((p, i, arr) => {
    const prev = arr[i - 1], next = arr[(i + 1) % arr.length];
    if (!prev || !next || prev === next) return true;
    const cross = (p.x - prev.x) * (next.y - p.y) - (p.y - prev.y) * (next.x - p.x);
    return Math.abs(cross) > 0.01;
  });
  if (simp.length < 3) return null;
  const xs = simp.map((p) => p.x), ys = simp.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = maxX - minX, h = maxY - minY;
  if (w < 10 || h < 10) return null;
  const r4 = (v) => Math.round(v * 10000) / 10000;
  return {
    points: simp.map((p) => ({ x: r4((p.x - minX) / w), y: r4((p.y - minY) / h) })),
    width: Math.max(40, Math.round(w)), height: Math.max(40, Math.round(h)),
    cx: (minX + maxX) / 2, cy: (minY + maxY) / 2
  };
}

function customPathD(points, w, h, smooth) {
  const pts = (points || []).filter((p) => Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y)));
  if (pts.length < 3) return '';
  const P = pts.map((p) => ({ x: -w / 2 + Number(p.x) * w, y: -h / 2 + Number(p.y) * h }));
  if (!smooth) return 'M ' + P.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ') + ' Z';
  // Đóng kín mềm: Catmull-Rom -> Bezier (điểm điều khiển vẫn là các đỉnh người dùng đặt/kéo)
  let d = `M ${P[0].x.toFixed(1)} ${P[0].y.toFixed(1)}`;
  for (let i = 0; i < P.length; i++) {
    const p0 = P[(i - 1 + P.length) % P.length], p1 = P[i];
    const p2 = P[(i + 1) % P.length], p3 = P[(i + 2) % P.length];
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d + ' Z';
}
function toggleCustomSmooth(entityId) {
  const e = state.entities.find((x) => x.id === entityId);
  if (!e || e.shape !== 'custom') return;
  pushHistory();
  e.customSmooth = !e.customSmooth;
  renderAll();
  scheduleAutosave();
  showToast(e.customSmooth ? 'Đã làm mềm đường bao hình.' : 'Đã tắt làm mềm hình.');
}
function startFreeformEdit(entityId) {
  const e = state.entities.find((x) => x.id === entityId);
  if (!e || e.shape !== 'custom' || !Array.isArray(e.customPath)) return;
  const w = e.width || 130, h = e.height || 90;
  const rad = (Number(e.rotation) || 0) * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  const pts = e.customPath.map((p) => {
    let lx = -w / 2 + Number(p.x) * w, ly = -h / 2 + Number(p.y) * h;
    if (e.flipX) lx = -lx;
    if (e.flipY) ly = -ly;
    return { x: Math.round(e.x + lx * c - ly * s), y: Math.round(e.y + lx * s + ly * c) };
  });
  setTool('freeform');
  interaction.freeformDraft = { points: pts, cursor: pts[0], canClose: false, editId: e.id };
  renderOverlays();
  showToast('Đang vẽ lại hình: nhấp đỉnh đầu/Enter để đóng, Esc để hủy.');
}
function customShapePreviewSVG(tpl, pw, ph) {
  const w = pw || 34, h = ph || 24;
  const pts = (tpl && tpl.points) || [];
  if (pts.length < 3) return '<span>⬡</span>';
  const d = 'M ' + pts.map((p) => `${(Number(p.x) * 100).toFixed(1)} ${(Number(p.y) * 100).toFixed(1)}`).join(' L ') + ' Z';
  const fill = (tpl.fillColor && tpl.fillColor !== 'transparent') ? tpl.fillColor : '#dbeafe';
  const stroke = tpl.strokeColor || '#2563eb';
  const dd = customPathD(pts, 100, 100, !!tpl.smooth);
  return `<svg width="${w}" height="${h}" viewBox="-50 -50 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${dd || d}" fill="${fill}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/></svg>`;
}

function validateCustomImageUrl(url) {
  const u = String(url || '');
  if (u.startsWith('data:') && u.length > CUSTOM_SHAPE_MAX_IMAGE_CHARS) return false;
  return true;
}

function customShapeTemplateFromEntity(e) {
  return {
    id: makeCustomShapeId(),
    name: '',
    points: (e.customPath || []).map((p) => ({ x: Number(p.x) || 0, y: Number(p.y) || 0 })),
    width: Math.round(Number(e.width) || 130), height: Math.round(Number(e.height) || 90),
    fillColor: e.fillColor || '#ffffff', strokeColor: e.strokeColor || '#2563eb',
    borderWidth: e.borderWidth !== undefined ? e.borderWidth : 3.5,
    shapeText: e.shapeText || '', textColor: e.shapeTextColor || e.textColor || '#0f172a',
    smooth: !!e.customSmooth,
    imageUrl: e.imageUrl || '', icon: (e.shape === 'custom' && !e.shapeText) ? (e.icon || '') : ''
  };
}

function applyCustomShapeTemplate(e, tpl, keepSize) {
  if (!e || !tpl) return;
  e.shape = 'custom';
  e.diagramShape = true;
  e.type = 'diagram_shape';
  e.customPath = (tpl.points || []).map((p) => ({ x: Number(p.x) || 0, y: Number(p.y) || 0 }));
  e.customSmooth = !!tpl.smooth;
  if (!keepSize) { e.width = Math.max(40, Math.round(Number(tpl.width) || 130)); e.height = Math.max(40, Math.round(Number(tpl.height) || 90)); }
  e.fillColor = tpl.fillColor !== undefined ? tpl.fillColor : '#ffffff';
  e.strokeColor = tpl.strokeColor !== undefined ? tpl.strokeColor : '#2563eb';
  e.borderWidth = tpl.borderWidth !== undefined ? tpl.borderWidth : 3.5;
  if (tpl.shapeText !== undefined) e.shapeText = tpl.shapeText || '';
  if (tpl.textColor) e.shapeTextColor = tpl.textColor;
  if (tpl.imageUrl !== undefined) e.imageUrl = tpl.imageUrl || '';
  if (tpl.icon !== undefined) e.icon = tpl.icon || '';
  e.customSvg = '';
  e.name = '';
  if (!e.subtitle) e.subtitle = '';
}

function spawnCustomShape(id) {
  const tpl = getCustomShapes().find((x) => x.id === id);
  if (!tpl) return showToast('Hình tùy chỉnh không còn tồn tại trong thư viện.');
  const selId = state.selection && state.selection.type === 'entity' ? state.selection.ids[0] : null;
  const existing = selId ? state.entities.find((x) => x.id === selId) : null;
  if (existing) {
    pushHistory();
    applyCustomShapeTemplate(existing, tpl, true);
    existing.name = '';
  } else {
    const box = document.getElementById('canvas-container').getBoundingClientRect();
    const pt = clientToCanvas(box.left + box.width / 2, box.top + box.height / 2);
    spawnEntityAt(pt.x, pt.y, 'person_anon');
    const created = state.entities.find((x) => x.id === state.selection.ids[0]);
    if (created) applyCustomShapeTemplate(created, tpl, false);
  }
  if (typeof closeSymbolLibrary === 'function') closeSymbolLibrary();
  renderAll();
  scheduleAutosave();
}

function deleteCustomShape(id) {
  const tpl = getCustomShapes().find((x) => x.id === id);
  if (!tpl) return;
  if (!window.confirm(`Xóa hình "${tpl.name || id}" khỏi thư viện tùy chỉnh? Các hình đã đặt trên sơ đồ và đã ghim vào Thêm nhanh vẫn giữ nguyên.`)) return;
  saveCustomShapes(getCustomShapes().filter((x) => x.id !== id));
  renderSymbolLibrary();
  showToast('Đã xóa hình khỏi thư viện tùy chỉnh.');
}

function saveEntityToCustomLibrary(entityId) {
  const e = state.entities.find((x) => x.id === entityId);
  if (!e) return;
  if (e.shape !== 'custom' || !Array.isArray(e.customPath) || e.customPath.length < 3) {
    return showToast('Chỉ lưu được thực thể có hình tự vẽ vào thư viện.');
  }
  if (!validateCustomImageUrl(e.imageUrl)) {
    return showToast('Ảnh nền quá lớn để lưu vào thư viện cục bộ. Hãy dùng URL ảnh hoặc ảnh nhỏ hơn.');
  }
  closeAllMenus();
  // Hộp thoại nhỏ nhập tên (đặt tên mặc định theo chữ trong hình hoặc số thứ tự)
  const old = document.getElementById('custom-shape-save-dialog');
  if (old) old.remove();
  const list = getCustomShapes();
  const defName = String(e.shapeText || '').trim() || ('Hình tự vẽ ' + (list.length + 1));
  const wrap = document.createElement('div');
  wrap.id = 'custom-shape-save-dialog';
  wrap.className = 'no-print';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:12px';
  wrap.innerHTML = `<div class="rounded-2xl border shadow-2xl p-4 w-[min(420px,94vw)]" style="background:var(--panel-bg);border-color:var(--panel-border);color:var(--text-primary)">
    <div class="font-bold text-sm mb-2">💾 Lưu vào thư viện hình tùy chỉnh</div>
    <div class="flex justify-center mb-2">${customShapePreviewSVG(customShapeTemplateFromEntity(e), 72, 48)}</div>
    <label class="block text-xs font-semibold mb-1">Tên hình</label>
    <input id="cs-save-name" type="text" value="${escapeHTML(defName)}" class="w-full p-2 rounded-lg border text-sm" style="background:var(--bg-canvas);border-color:var(--panel-border)" />
    <div class="flex justify-end gap-2 mt-3">
      <button type="button" class="px-3 py-1.5 rounded-lg border text-xs" id="cs-save-cancel">Hủy</button>
      <button type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white" id="cs-save-ok">Lưu vào thư viện</button>
    </div></div>`;
  document.body.appendChild(wrap);
  const inp = wrap.querySelector('#cs-save-name');
  inp.focus(); inp.select();
  const finish = (save) => {
    if (save) {
      const tpl = customShapeTemplateFromEntity(e);
      tpl.name = (inp.value || '').trim() || defName;
      const all = getCustomShapes();
      all.push(tpl);
      if (saveCustomShapes(all)) {
        showToast(`Đã lưu "${tpl.name}" vào thư viện hình tùy chỉnh.`);
        if (typeof renderSymbolLibrary === 'function' && activeSymbolCategory === 'Hình tùy chỉnh' && !document.getElementById('symbol-library').classList.contains('hidden')) renderSymbolLibrary();
      }
    }
    wrap.remove();
  };
  wrap.querySelector('#cs-save-ok').addEventListener('click', () => finish(true));
  wrap.querySelector('#cs-save-cancel').addEventListener('click', () => finish(false));
  wrap.addEventListener('click', (ev) => { if (ev.target === wrap) finish(false); });
  inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') finish(true); if (ev.key === 'Escape') finish(false); ev.stopPropagation(); });
}

function finishFreeformShape(rawPts, existingId) {
  const norm = normalizeCustomPoints(rawPts);
  if (!norm) { showToast('Hình chưa khép kín hoặc quá nhỏ. Nhấp gần đỉnh đầu để đóng hình.'); return null; }
  if (existingId) {
    const e = state.entities.find((x) => x.id === existingId);
    if (e) {
      pushHistory();
      e.customPath = norm.points;
      e.width = norm.width; e.height = norm.height;
      e.x = Math.round(norm.cx); e.y = Math.round(norm.cy);
      state.selection = { type: 'entity', ids: [e.id] };
      renderAll();
      scheduleAutosave();
      showToast('Đã cập nhật hình tự vẽ.');
      return e;
    }
  }
  pushHistory();
  const e = {
    id: 'e_' + Date.now(), name: '', subtitle: '', type: 'diagram_shape', diagramShape: true,
    shape: 'custom', customPath: norm.points, icon: '', customSvg: '', imageUrl: '',
    shapeText: '', x: Math.round(norm.cx), y: Math.round(norm.cy),
    width: norm.width, height: norm.height, rotation: 0, flipX: false, flipY: false,
    strokeColor: '#2563eb', fillColor: '#dbeafe', labelBorderColor: '#cbd5e1', textColor: '#0f172a',
    borderWidth: 3.5, confirmed: true, verificationStatus: 'confirmed',
    aliases: [], identifiers: [], attributes: {}, evidenceIds: [], locked: false,
    layerId: state.activeLayerId
  };
  state.entities.push(e);
  state.selection = { type: 'entity', ids: [e.id] };
  renderAll();
  scheduleAutosave();
  showToast('Đã tạo hình tự vẽ. Chọn hình để sửa chữ/màu/ảnh, hoặc lưu vào thư viện từ thanh ngữ cảnh.');
  return e;
}
/* ===== END MODULE: custom-shapes ===== */
