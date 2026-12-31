// ============================================================================
// js/app-settings-io.js — Xuất/nhập cài đặt ứng dụng qua Excel (kèm thư viện hình tự vẽ)
// File gồm sheet _APP_SETTINGS ẩn chứa toàn bộ JSON theo đoạn (nguồn nhập chuẩn),
// cộng các sheet đọc được Settings/CustomShapes để xem và sửa tay khi cần.
// Nhập: thư viện hình được hợp nhất theo ID; khóa cài đặt khác ghi đè sau khi xác nhận.
// ============================================================================

/* ===== MODULE: app-settings-io ===== */
const APP_SETTINGS_KEYS = [
  'anb_lang', 'anb_lang_dict', 'anb_favorite_tools', 'anb_quickdock_cfg',
  'anb_redact_cfg', 'anb_hl_mode', 'mlas_recent_colors', 'anb_custom_shapes_v1'
];
const APP_SETTINGS_MAX_FILE = 50 * 1024 * 1024;
const APP_SETTINGS_CHUNK = 30000;

function collectAppSettings() {
  const out = {};
  APP_SETTINGS_KEYS.forEach((k) => {
    try { const v = localStorage.getItem(k); if (v !== null && v !== undefined) out[k] = String(v); } catch (_) {}
  });
  return out;
}

function buildAppSettingsSheet(settingsObj) {
  const jsonStr = JSON.stringify(settingsObj || {});
  const chunks = [];
  let idx = 0;
  while (idx < jsonStr.length) {
    let end = Math.min(idx + APP_SETTINGS_CHUNK, jsonStr.length);
    if (end < jsonStr.length) {
      const code = jsonStr.charCodeAt(end - 1);
      if (code >= 0xD800 && code <= 0xDBFF) end--;
    }
    chunks.push(jsonStr.slice(idx, end));
    idx = end;
  }
  if (!chunks.length) chunks.push('{}');
  const aoa = [['MLAS_APP_SETTINGS_V1', chunks.length, jsonStr.length]];
  chunks.forEach((c) => aoa.push([c]));
  return XLSX.utils.aoa_to_sheet(aoa);
}

function extractAppSettingsFromWorkbook(wb) {
  const sheet = wb && wb.Sheets && wb.Sheets['_APP_SETTINGS'];
  if (!sheet) return null;
  const marker = String(sheet['A1']?.v ?? '').trim();
  if (marker !== 'MLAS_APP_SETTINGS_V1') throw new Error('Sheet _APP_SETTINGS không hợp lệ.');
  const expectedChunks = Number(sheet['B1']?.v || 0);
  const expectedLength = Number(sheet['C1']?.v || 0);
  const parts = [];
  const rows = expectedChunks > 0 ? expectedChunks : 0;
  for (let i = 0; i < rows; i++) {
    const cell = sheet['A' + (i + 2)];
    if (!cell || cell.v === undefined) throw new Error(`Thiếu đoạn dữ liệu cài đặt #${i + 1}/${expectedChunks}.`);
    parts.push(String(cell.v));
  }
  if (!rows) {
    for (let r = 2; sheet['A' + r] !== undefined; r++) parts.push(String(sheet['A' + r].v ?? ''));
  }
  const raw = parts.join('');
  if (expectedLength > 0 && raw.length !== expectedLength) throw new Error('Dữ liệu cài đặt trong file không trọn vẹn.');
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Dữ liệu cài đặt không hợp lệ.');
  return parsed;
}

function parseReadableCustomShapes(wb) {
  const ws = wb && wb.Sheets && wb.Sheets['CustomShapes'];
  if (!ws) return [];
  const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
  const out = [];
  rows.forEach((r) => {
    const norm = {};
    Object.keys(r || {}).forEach((k) => { norm[String(k).trim().toLowerCase()] = r[k]; });
    const points = String(norm.points || '').split(';').map((s) => {
      const [x, y] = s.split(',').map((v) => Number(String(v).trim()));
      return Number.isFinite(x) && Number.isFinite(y) ? { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) } : null;
    }).filter(Boolean);
    if (points.length < 3) return;
    out.push({
      id: String(norm.id || '').trim() || ('cs_imp_' + Date.now() + '_' + out.length),
      name: String(norm.name || '').trim(),
      points,
      width: Math.max(40, Number(norm.width) || 130), height: Math.max(40, Number(norm.height) || 90),
      fillColor: String(norm.fillcolor || '#ffffff'), strokeColor: String(norm.strokecolor || '#2563eb'),
      borderWidth: norm.borderwidth === '' || norm.borderwidth === undefined ? 3.5 : Number(norm.borderwidth),
      shapeText: String(norm.shapetext || ''), textColor: String(norm.textcolor || '#0f172a'),
      smooth: ['true', '1', 'yes'].includes(String(norm.smooth || '').trim().toLowerCase()),
      imageUrl: String(norm.imageurl || ''), icon: String(norm.icon || '')
    });
  });
  return out;
}

function exportAppSettingsExcel() {
  if (typeof XLSX === 'undefined') return showToast('Thư viện Excel chưa sẵn sàng.');
  try {
    const settings = collectAppSettings();
    let shapes = [];
    try { shapes = JSON.parse(settings['anb_custom_shapes_v1'] || '[]'); } catch (_) { shapes = []; }
    if (!Array.isArray(shapes)) shapes = [];
    const wb = XLSX.utils.book_new();
    const readme = XLSX.utils.aoa_to_sheet([
      ['My LinkBoard Analyst Studio (MLAS) — File cài đặt ứng dụng'],
      ['Sheet _APP_SETTINGS (ẩn) chứa toàn bộ cài đặt ở dạng JSON; đây là nguồn nhập chuẩn.'],
      ['Sheet Settings / CustomShapes chỉ để xem và sửa tay khi cần; nếu sửa ở đó, hãy xóa sheet _APP_SETTINGS trước khi nhập.'],
      ['Khi nhập: thư viện hình tùy chỉnh được hợp nhất (trùng ID thì đổi tên), các cài đặt khác ghi đè sau khi xác nhận.'],
      ['Khóa được lưu: ' + APP_SETTINGS_KEYS.join(', ')]
    ]);
    XLSX.utils.book_append_sheet(wb, readme, 'README');
    const settingRows = APP_SETTINGS_KEYS.map((k) => ({
      Key: k,
      Value: settings[k] === undefined ? '' : (String(settings[k]).length > 30000 ? String(settings[k]).slice(0, 30000) + '…' : settings[k]),
      Present: settings[k] !== undefined
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(settingRows), 'Settings');
    const shapeRows = shapes.map((s) => ({
      ID: s.id, Name: s.name || '', Width: s.width ?? '', Height: s.height ?? '',
      FillColor: s.fillColor || '', StrokeColor: s.strokeColor || '', BorderWidth: s.borderWidth ?? '',
      ShapeText: s.shapeText || '', TextColor: s.textColor || '', Smooth: !!s.smooth, ImageUrl: s.imageUrl || '', Icon: s.icon || '',
      Points: (s.points || []).map((p) => `${Math.round((Number(p.x) || 0) * 10000) / 10000},${Math.round((Number(p.y) || 0) * 10000) / 10000}`).join(';')
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(shapeRows), 'CustomShapes');
    XLSX.utils.book_append_sheet(wb, buildAppSettingsSheet(settings), '_APP_SETTINGS');
    wb.Workbook = wb.Workbook || {};
    wb.Workbook.Sheets = wb.SheetNames.map((name) => ({ name, Hidden: name === '_APP_SETTINGS' ? 2 : 0 }));
    XLSX.writeFile(wb, 'MLAS_CaiDat.xlsx', { compression: true });
    showToast(`Đã xuất ${Object.keys(settings).length} khóa cài đặt và ${shapes.length} hình tùy chỉnh.`);
  } catch (err) {
    console.error(err);
    showToast('Không xuất được file cài đặt: ' + (err.message || err));
  }
}

function triggerAppSettingsImport() {
  document.getElementById('app-settings-file-input')?.click();
}

function mergeImportedCustomShapes(incomingRaw) {
  let existing = [];
  try { existing = JSON.parse(localStorage.getItem('anb_custom_shapes_v1') || '[]'); } catch (_) { existing = []; }
  if (!Array.isArray(existing)) existing = [];
  let incoming = [];
  if (Array.isArray(incomingRaw)) incoming = incomingRaw;
  else if (typeof incomingRaw === 'string') { try { incoming = JSON.parse(incomingRaw); } catch (_) { incoming = []; } }
  if (!Array.isArray(incoming)) incoming = [];
  const usedIds = new Set(existing.map((x) => x && x.id).filter(Boolean));
  const usedNames = new Set(existing.map((x) => String((x && x.name) || '').trim()));
  let added = 0;
  incoming.forEach((raw) => {
    if (!raw || !Array.isArray(raw.points) || raw.points.length < 3) return;
    const pts = raw.points.map((p) => ({ x: Math.max(0, Math.min(1, Number(p.x) || 0)), y: Math.max(0, Math.min(1, Number(p.y) || 0)) })).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    if (pts.length < 3 || pts.length > 500) return;
    const tpl = {
      id: String(raw.id || '').trim(), name: String(raw.name || '').trim(), points: pts,
      width: Math.max(40, Number(raw.width) || 130), height: Math.max(40, Number(raw.height) || 90),
      fillColor: raw.fillColor || '#ffffff', strokeColor: raw.strokeColor || '#2563eb',
      borderWidth: raw.borderWidth !== undefined ? Number(raw.borderWidth) : 3.5,
      shapeText: raw.shapeText || '', textColor: raw.textColor || '#0f172a', smooth: !!raw.smooth,
      imageUrl: typeof validateCustomImageUrl === 'function' && !validateCustomImageUrl(raw.imageUrl || '') ? '' : (raw.imageUrl || ''),
      icon: raw.icon || ''
    };
    if (!tpl.id || usedIds.has(tpl.id)) {
      tpl.id = (typeof makeCustomShapeId === 'function') ? makeCustomShapeId() : ('cs_imp_' + Date.now() + '_' + added);
      if (tpl.name) tpl.name = tpl.name + ' (nhập)';
    }
    if (tpl.name && usedNames.has(tpl.name) && !String(raw.id || '').trim()) tpl.name = tpl.name + ' (nhập)';
    usedIds.add(tpl.id);
    existing.push(tpl);
    added++;
  });
  return { list: existing, added };
}

function handleAppSettingsFileUpload(event) {
  const file = event.target && event.target.files && event.target.files[0];
  if (!file) return;
  event.target.value = '';
  if (file.size > APP_SETTINGS_MAX_FILE) return showToast('File cài đặt vượt quá giới hạn 50 MB.');
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const wb = (typeof readWorkbookFromArrayBuffer === 'function')
        ? readWorkbookFromArrayBuffer(e.target.result, file.name)
        : XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      let settings = extractAppSettingsFromWorkbook(wb);
      if (!settings) {
        settings = {};
        const ws = wb.Sheets['Settings'];
        if (ws) {
          XLSX.utils.sheet_to_json(ws, { defval: '' }).forEach((r) => {
            const norm = {};
            Object.keys(r || {}).forEach((k) => { norm[String(k).trim().toLowerCase()] = r[k]; });
            const k = String(norm.key || '').trim();
            if (APP_SETTINGS_KEYS.includes(k) && norm.present !== 'FALSE' && norm.present !== false && String(norm.value || '') !== '') settings[k] = String(norm.value);
          });
        }
        const shapes = parseReadableCustomShapes(wb);
        if (shapes.length) settings['anb_custom_shapes_v1'] = JSON.stringify(shapes);
      }
      const keys = APP_SETTINGS_KEYS.filter((k) => settings[k] !== undefined);
      if (!keys.length) throw new Error('Không tìm thấy dữ liệu cài đặt trong file này.');
      let incomingShapes = [];
      try { incomingShapes = JSON.parse(settings['anb_custom_shapes_v1'] || '[]'); } catch (_) { incomingShapes = []; }
      if (!Array.isArray(incomingShapes)) incomingShapes = [];
      const { list: mergedShapes, added } = mergeImportedCustomShapes(incomingShapes);
      const shapeNote = settings['anb_custom_shapes_v1'] !== undefined ? `\nThư viện hình: thêm ${added} hình mới (hợp nhất, không ghi đè hình cũ).` : '';
      if (!window.confirm(`Nhập ${keys.length} khóa cài đặt từ file?${shapeNote}\nCác cài đặt khác sẽ ghi đè cấu hình hiện tại.`)) return;
      keys.forEach((k) => {
        if (k === 'anb_custom_shapes_v1') return;
        try { localStorage.setItem(k, String(settings[k])); } catch (_) {}
      });
      try { localStorage.setItem('anb_custom_shapes_v1', JSON.stringify(mergedShapes)); } catch (err) {
        showToast('Đã nhập cài đặt nhưng lưu thư viện hình thất bại: bộ nhớ cục bộ đã đầy.');
        return;
      }
      try { if (typeof renderFavoriteTools === 'function') renderFavoriteTools(); } catch (_) {}
      try { if (typeof applyQuickDockLayout === 'function') applyQuickDockLayout(); } catch (_) {}
      const lang = settings['anb_lang'];
      showToast(`Đã nhập ${keys.length} khóa cài đặt, thêm ${added} hình tùy chỉnh. Đang tải lại ứng dụng…`);
      setTimeout(() => {
        try { if (lang && typeof setAppLanguage === 'function') setAppLanguage(lang); } catch (_) {}
        if (typeof location !== 'undefined' && location.reload) location.reload();
      }, 650);
    } catch (err) {
      console.error(err);
      showToast('Không nhập được file cài đặt: ' + (err.message || err));
    }
  };
  reader.onerror = () => showToast('Không đọc được file cài đặt.');
  reader.readAsArrayBuffer(file);
}
/* ===== END MODULE: app-settings-io ===== */
