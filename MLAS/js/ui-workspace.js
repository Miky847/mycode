// ============================================================================
// js/ui-workspace.js — Kho sơ đồ trình duyệt, Zoom/Fit/Grid/Theme, Toast & đổi màu nền
// ============================================================================

    function openLibraryModal() {
      closeAllMenus();
      renderSavedDiagramsList();
      document.getElementById('library-modal').classList.remove('hidden');
    }

    function closeLibraryModal() {
      document.getElementById('library-modal').classList.add('hidden');
    }

    function getSavedLibrary() {
      try {
        return JSON.parse(safeLocalStorageGet(STORAGE_KEY_LIBRARY, '[]') || '[]');
      } catch (e) {
        return [];
      }
    }

    function libEntryTime(item) {
      const t = Date.parse(item.createdAt || '');
      if (Number.isFinite(t)) return t;
      const m = String(item.id || '').match(/(\d{10,})/);
      return m ? Number(m[1]) : 0;
    }
    function mergeLibraryCaps(list) {
      const diagrams = (list || []).filter(x => x.kind !== 'snapshot').slice(0, 25);
      const snaps = (list || []).filter(x => x.kind === 'snapshot').slice(0, 15);
      return [...diagrams, ...snaps].sort((a, b) => libEntryTime(b) - libEntryTime(a));
    }
    function persistLibrary(list) {
      return safeLocalStorageSet(STORAGE_KEY_LIBRARY, JSON.stringify(mergeLibraryCaps(list)));
    }

    function saveCurrentToLibrary() {
      const lib = getSavedLibrary();
      lib.unshift({
        id: 'lib_' + Date.now(),
        kind: 'diagram',
        title: state.title || 'Sơ đồ không tên',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toLocaleString('vi-VN'),
        entityCount: state.entities.length,
        linkCount: state.links.length,
        data: getProjectSnapshot()
      });
      if (!persistLibrary(lib)) { showToast('Không đủ bộ nhớ để lưu thư viện. Hãy xuất dự án JSON.'); return; }
      renderSavedDiagramsList();
      showToast('Đã lưu vào Kho sơ đồ trên trình duyệt');
    }

    function saveSnapshotToLibrary() {
      const nameInput = document.getElementById('snapshot-name');
      const rawName = nameInput ? String(nameInput.value || '').trim() : '';
      const now = new Date();
      const name = rawName || ('Phiên bản ' + now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      const lib = getSavedLibrary();
      lib.unshift({
        id: 'snap_' + Date.now(),
        kind: 'snapshot',
        name,
        title: state.title || 'Sơ đồ không tên',
        createdAt: now.toISOString(),
        updatedAt: now.toLocaleString('vi-VN'),
        entityCount: state.entities.length,
        linkCount: state.links.length,
        data: getProjectSnapshot()
      });
      if (!persistLibrary(lib)) { showToast('Không đủ bộ nhớ để chụp phiên bản. Hãy xuất dự án JSON.'); return; }
      if (nameInput) nameInput.value = '';
      renderSavedDiagramsList();
      showToast(`Đã chụp phiên bản "${name}".`);
    }

    function renameSnapshot(libId) {
      const lib = getSavedLibrary();
      const item = lib.find(x => x.id === libId);
      if (!item) return;
      const name = window.prompt('Tên phiên bản mới', item.name || item.title || '');
      if (name === null) return;
      const trimmed = String(name).trim();
      if (!trimmed) return;
      item.name = trimmed;
      item.kind = 'snapshot';
      if (!persistLibrary(lib)) { showToast('Không lưu được tên phiên bản (hết bộ nhớ cục bộ).'); return; }
      renderSavedDiagramsList();
      showToast('Tên phiên bản đã cập nhật.');
    }

    function renderSavedDiagramsList() {
      const container = document.getElementById('saved-diagrams-list');
      const lib = getSavedLibrary();
      if (lib.length === 0) {
        container.innerHTML = `<div class="text-center py-6 opacity-60">Chưa có sơ đồ nào được lưu trong kho.</div>`;
        return;
      }
      container.innerHTML = lib.map(item => `
        <div class="flex items-center justify-between p-2.5 rounded-xl border" style="border-color: var(--panel-border);">
          <div class="min-w-0 pr-2">
            <div class="font-bold truncate">${item.kind === 'snapshot' ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 mr-1">📸 Phiên bản</span>' : ''}${escapeHTML(item.kind === 'snapshot' ? (item.name || item.title) : item.title)}</div>
            <div class="text-[11px] opacity-65">${item.kind === 'snapshot' && item.name && item.title && item.name !== item.title ? escapeHTML(item.title) + ' • ' : ''}${escapeHTML(item.updatedAt)} • ${Number(item.entityCount)||0} thực thể, ${Number(item.linkCount)||0} liên kết</div>
          </div>
          <div class="flex gap-1.5 shrink-0">
            <button onclick="loadFromLibrary(decodeURIComponent('${encodeURIComponent(item.id)}'))" class="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">${item.kind === 'snapshot' ? 'Mở phiên bản' : 'Mở sửa'}</button>
            ${item.kind === 'snapshot' ? `<button onclick="renameSnapshot(decodeURIComponent('${encodeURIComponent(item.id)}'))" class="px-2 py-1.5 rounded-lg border hover:bg-slate-100 dark:hover:bg-slate-800" title="Đổi tên phiên bản">✏️</button>` : ''}
            <button onclick="deleteFromLibrary(decodeURIComponent('${encodeURIComponent(item.id)}'))" class="px-2 py-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200">🗑️</button>
          </div>
        </div>
      `).join('');
    }

    function loadFromLibrary(libId) {
      const item = getSavedLibrary().find(x => x.id === libId);
      if (!item) return;
      item.data = migrateProjectData(item.data);
      const validationError = validateProjectData(item.data);
      if (validationError) return showToast('Dữ liệu trong thư viện lỗi: ' + validationError);
      pushHistory();
      Object.assign(state, JSON.parse(JSON.stringify(item.data)));
      state.selection = { type: null, ids: [] };
      document.getElementById('project-title-input').value = state.title;
      closeLibraryModal();
      renderAll();
      fitToScreen();
      syncCanvasToMermaid();
      scheduleAutosave();
      showToast(`Đã tải sơ đồ: ${state.title}`);
    }

    function deleteFromLibrary(libId) {
      const lib = getSavedLibrary().filter(x => x.id !== libId);
      safeLocalStorageSet(STORAGE_KEY_LIBRARY, JSON.stringify(lib));
      renderSavedDiagramsList();
    }

    /*************************************************************************
     * ZOOM, PAN, FIT-TO-SCREEN & UI HELPERS
     *************************************************************************/
    function zoomBy(factor) {
      const container = document.getElementById('canvas-container');
      const rect = container.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const newScale = Math.max(0.2, Math.min(3.5, state.viewport.scale * factor));
      state.viewport.x = cx - (cx - state.viewport.x) * (newScale / state.viewport.scale);
      state.viewport.y = cy - (cy - state.viewport.y) * (newScale / state.viewport.scale);
      state.viewport.scale = newScale;
      updateViewportTransform();
      scheduleAutosave();
    }

    function resetZoom() {
      state.viewport = { x: 0, y: 0, scale: 1 };
      updateViewportTransform();
      scheduleAutosave();
    }

    function fitToScreen() {
      if (state.diagram?.frame) {
        const container=document.getElementById('canvas-container'); const rect=container.getBoundingClientRect();
        const w=Math.max(400,Number(state.diagram.width)||1600), h=Math.max(300,Number(state.diagram.height)||900);
        const scale=Math.max(0.15,Math.min(1.25,(rect.width-80)/w,(rect.height-80)/h));
        state.viewport.scale=scale; state.viewport.x=(rect.width-w*scale)/2; state.viewport.y=(rect.height-h*scale)/2;
        updateViewportTransform(); scheduleAutosave(); return;
      }
      if (state.entities.length === 0) return resetZoom();
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      state.entities.forEach(e => {
        minX = Math.min(minX, e.x - 100);
        maxX = Math.max(maxX, e.x + 100);
        minY = Math.min(minY, e.y - 70);
        maxY = Math.max(maxY, e.y + 115);
      });
      const container = document.getElementById('canvas-container');
      const rect = container.getBoundingClientRect();
      const contentW = Math.max(200, maxX - minX);
      const contentH = Math.max(200, maxY - minY);

      const scale = Math.max(0.25, Math.min(1.25, Math.min((rect.width - 80) / contentW, (rect.height - 80) / contentH)));
      state.viewport.scale = scale;
      state.viewport.x = (rect.width - contentW * scale) / 2 - minX * scale;
      state.viewport.y = (rect.height - contentH * scale) / 2 - minY * scale;
      updateViewportTransform();
      scheduleAutosave();
    }

    function fitToSelection() {
      let items = [];
      if (typeof anbSelectionItems === 'function') items = anbSelectionItems();
      else if (state.selection && state.selection.ids && state.selection.ids.length) {
        items = state.selection.ids.map((id) => ({ kind: state.selection.type === 'textbox' ? 'textbox' : 'entity', id }));
      }
      const boxes = [];
      items.forEach((it) => {
        if (typeof anbItemBBox === 'function') { const b = anbItemBBox(it); if (b) boxes.push(b); }
      });
      if (!boxes.length) return showToast('Hãy chọn đối tượng trước để vừa khung vùng chọn.');
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      boxes.forEach((b) => { minX = Math.min(minX, b.x0); maxX = Math.max(maxX, b.x1); minY = Math.min(minY, b.y0); maxY = Math.max(maxY, b.y1); });
      const container = document.getElementById('canvas-container');
      const rect = container.getBoundingClientRect();
      const contentW = Math.max(40, maxX - minX), contentH = Math.max(40, maxY - minY);
      const scale = Math.max(0.15, Math.min(3.5, Math.min((rect.width - 80) / contentW, (rect.height - 80) / contentH)));
      state.viewport.scale = scale;
      state.viewport.x = (rect.width - contentW * scale) / 2 - minX * scale;
      state.viewport.y = (rect.height - contentH * scale) / 2 - minY * scale;
      updateViewportTransform();
      scheduleAutosave();
    }

    function toggleGrid() {
      state.showGrid = !state.showGrid;
      applyThemeAndGrid();
      scheduleAutosave();
    }

    function toggleTheme() {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      renderAll();
      scheduleAutosave();
    }

    function toggleDropdown(id) {
      const target = document.getElementById(id);
      const wasHidden = target.classList.contains('hidden');
      closeAllMenus();
      if (wasHidden) target.classList.remove('hidden');
    }

    function togglePanel(id) {
      const el = document.getElementById(id);
      el.classList.toggle('hidden');
    }

    function toggleDrawer(id) {
      const el = document.getElementById(id);
      el.classList.toggle('hidden');
      if (!el.classList.contains('hidden')) {
        syncCanvasToMermaid();
      }
    }

    let toastTimer = null;
    function showToast(msg) {
      const box = document.getElementById('toast-box');
      box.textContent = window.translateAppText ? window.translateAppText(String(msg || '')) : msg;
      box.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        box.classList.add('hidden');
      }, 2600);
    }
  
    // Fill color helpers (Quickbar live preview + single undo commit)
    function normalizeHexColor(val, fallback = '#ffffff') {
      if (!val || val === 'transparent' || val === 'none') return fallback;
      const s = String(val).trim();
      if (/^#[0-9a-fA-F]{6}$/.test(s)) return s;
      if (/^#[0-9a-fA-F]{3}$/.test(s)) {
        return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
      }
      return fallback;
    }
    function previewEntityFillColor(entityId, color) {
      const e = state.entities.find(x => x.id === entityId);
      if (!e) return;
      e.fillColor = color;
      e.customFill = true;
      renderEntities();
    }
    function commitEntityFillColor(entityId, color) {
      const e = state.entities.find(x => x.id === entityId);
      if (!e) return;
      pushHistory();
      e.fillColor = color;
      e.customFill = true;
      renderAll();
      scheduleAutosave();
    }
    function previewBatchFillColor(color) {
      if (state.selection.type !== 'multi') return;
      state.selection.ids.forEach(id => {
        const e = state.entities.find(x => x.id === id);
        if (e) { e.fillColor = color; e.customFill = true; }
      });
      renderEntities();
    }
    function commitBatchFillColor(color) {
      if (state.selection.type !== 'multi') return;
      pushHistory();
      state.selection.ids.forEach(id => {
        const e = state.entities.find(x => x.id === id);
        if (e) { e.fillColor = color; e.customFill = true; }
      });
      renderAll();
      scheduleAutosave();
    }



    // ===== Màu phần bên trong (đồng tâm / giao nhau) =====
    function previewEntityInnerFill(entityId, color) {
      const e = state.entities.find(x => x.id === entityId);
      if (!e) return;
      e.innerFillColor = color;
      renderEntities();
    }
    function commitEntityInnerFill(entityId, color) {
      const e = state.entities.find(x => x.id === entityId);
      if (!e) return;
      pushHistory();
      e.innerFillColor = color;
      renderAll();
      scheduleAutosave();
    }

    // ===== Chữ bên trong hình: font / cỡ / màu =====
    function setEntityShapeText(entityId, prop, value) {
      const e = state.entities.find(x => x.id === entityId);
      if (!e) return;
      pushHistory();
      if (prop === 'family') e.shapeFontFamily = value;
      else if (prop === 'color') e.shapeTextColor = value;
      else if (prop === 'bold') e.shapeBold = (e.shapeBold === false);
      else if (prop === 'italic') e.shapeItalic = !e.shapeItalic;
      else if (prop === 'underline') e.shapeUnderline = !e.shapeUnderline;
      else if (prop === 'normal') { e.shapeBold = false; e.shapeItalic = false; e.shapeUnderline = false; }
      else if (prop === 'wrap') e.shapeWrap = !e.shapeWrap;
      else if (prop === 'align') e.shapeAlign = (value === 'left' || value === 'right') ? value : 'center';
      else if (prop === 'size') {
        const n = parseFloat(value);
        if (Number.isFinite(n) && n > 0) {
          e.shapeFontSize = Math.max(4, Math.min(200, n));
          e.shapeFontRef = Math.min(e.width || 74, e.height || 74); // cỡ chữ này ứng với kích thước hình hiện tại
        } else { e.shapeFontSize = 0; e.shapeFontRef = 0; } // trống = tự khớp
      }
      renderAll();
      scheduleAutosave();
    }

    // ===== Định dạng chữ hộp văn bản (textbox) =====
    function setTextboxFormat(tbId, prop, val) {
      const tb = state.textboxes.find(t => t.id === tbId);
      if (!tb) return;
      pushHistory();
      if (prop === 'family') tb.fontFamily = val || 'Inter, Arial, sans-serif';
      else if (prop === 'size') {
        const fs = parseFloat(val);
        if (Number.isFinite(fs)) tb.fontSize = Math.max(7, Math.min(96, fs));
      } else if (prop === 'color') {
        tb.textColor = val || '#0f172a';
      } else if (prop === 'bold') {
        tb.bold = !(tb.bold || tb.fontWeight === 'bold' || Number(tb.fontWeight) >= 600);
        tb.fontWeight = tb.bold ? '700' : '400';
      } else if (prop === 'italic') {
        tb.italic = !(tb.italic || tb.fontStyle === 'italic');
        tb.fontStyle = tb.italic ? 'italic' : 'normal';
      } else if (prop === 'underline') {
        tb.underline = !(tb.underline || tb.textDecoration === 'underline');
        tb.textDecoration = tb.underline ? 'underline' : 'none';
      } else if (prop === 'normal') {
        tb.bold = false; tb.italic = false; tb.underline = false;
        tb.fontWeight = '400'; tb.fontStyle = 'normal'; tb.textDecoration = 'none';
      } else if (prop === 'wrap') {
        const nextWrap = !(tb.wrapText !== false && tb.wrap !== false);
        tb.wrap = nextWrap;
        tb.wrapText = nextWrap;
      } else if (prop === 'align') {
        tb.textAlign = ['left', 'center', 'right', 'justify'].includes(val) ? val : 'left';
        tb.align = tb.textAlign;
      } else if (prop === 'vAlign') {
        tb.verticalAlign = ['top', 'middle', 'bottom'].includes(val) ? val : 'top';
      }
      renderAll();
      syncToolbarFontControls();
      scheduleAutosave();
    }

    // ===== Màu viền (cho phép trong suốt = bỏ viền) =====
    function setEntityStrokeColor(entityId, color) {
      const e = state.entities.find(x => x.id === entityId);
      if (!e) return;
      pushHistory();
      e.strokeColor = color;
      if (color !== 'transparent' && color !== 'none' && !(Number(e.borderWidth) > 0)) e.borderWidth = 3.5;
      renderAll();
      scheduleAutosave();
    }
    function batchSetStrokeColor(color) {
      if (state.selection.type !== 'multi') return;
      pushHistory();
      state.selection.ids.forEach(id => {
        const e = state.entities.find(x => x.id === id);
        if (e && !e.locked && !isLayerLocked(e.layerId)) {
          e.strokeColor = color;
          if (color !== 'transparent' && color !== 'none' && !(Number(e.borderWidth) > 0)) e.borderWidth = 3.5;
        }
      });
      renderAll();
      scheduleAutosave();
    }
