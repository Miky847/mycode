// ============================================================================
// js/io-json-export.js — Nhập/Xuất JSON dự án & xuất ảnh SVG, PNG, JPG, PDF
// ============================================================================

    /* ===== MODULE: export-image ===== */
    function buildCleanExportSVGData() {
      // Compute tight bounding box around all entities, links, and textboxes
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      state.entities.forEach(e => {
        minX = Math.min(minX, e.x - 110);
        maxX = Math.max(maxX, e.x + 110);
        minY = Math.min(minY, e.y - 70);
        maxY = Math.max(maxY, e.y + 120);
      });
      state.textboxes.forEach(tb => {
        minX = Math.min(minX, tb.x - (tb.width || 160) / 2 - 20);
        maxX = Math.max(maxX, tb.x + (tb.width || 160) / 2 + 20);
        minY = Math.min(minY, tb.y - (tb.height || 50) / 2 - 20);
        maxY = Math.max(maxY, tb.y + (tb.height || 50) / 2 + 20);
      });
      if (!isFinite(minX)) {
        minX = 0; minY = 0; maxX = 1000; maxY = 700;
      }

      let width = Math.max(400, Math.round(maxX - minX + 80));
      let height = Math.max(300, Math.round(maxY - minY + 80));
      if (state.diagram?.frame) { minX=0; minY=0; width=Math.max(400,Number(state.diagram.width)||1600); height=Math.max(300,Number(state.diagram.height)||900); }
      const viewBox = `${Math.round(minX - (state.diagram?.frame?0:40))} ${Math.round(minY - (state.diagram?.frame?0:40))} ${width} ${height}`;

      // Temporarily clear selection & grid for a crisp export
      const prevSel = state.selection;
      state.selection = { type: null, ids: [] };
      renderAll();

      const defsHtml = document.getElementById('svg-defs').innerHTML;
      const frameHtml = document.getElementById('layer-frame').innerHTML;
      const _sceneEl = document.getElementById('layer-scene');
      const linksHtml = _sceneEl ? _sceneEl.innerHTML : document.getElementById('layer-links').innerHTML;
      const entitiesHtml = _sceneEl ? '' : document.getElementById('layer-entities').innerHTML;
      const textboxesHtml = _sceneEl ? '' : document.getElementById('layer-textboxes').innerHTML;

      state.selection = prevSel;
      renderAll();

      const svgString = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}" style="font-family: ${escapeHTML(state.diagram?.fontFamily || 'Inter, Arial, sans-serif')}; background: ${state.diagram?.background || '#ffffff'};">
  <defs>${defsHtml}</defs>
  <rect x="${Math.round(minX - (state.diagram?.frame?0:40))}" y="${Math.round(minY - (state.diagram?.frame?0:40))}" width="${width}" height="${height}" fill="${state.diagram?.background||'#ffffff'}" />
  <g>${frameHtml}</g>
  <g>${linksHtml}</g>
  <g>${entitiesHtml}</g>
  <g>${textboxesHtml}</g>
  ${(typeof minimapExportSVGString === 'function') ? minimapExportSVGString(Math.round(minX - (state.diagram?.frame ? 0 : 40)), Math.round(minY - (state.diagram?.frame ? 0 : 40)), width, height) : ''}
</svg>`;

      return { svgString, width, height };
    }

    function exportSVG() {
      closeAllMenus();
      const { svgString } = buildCleanExportSVGData();
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, `${getSafeFileName()}.svg`);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('Đã xuất file vector SVG');
    }

    function exportRaster(format = 'png', callback = null) {
      closeAllMenus();
      const { svgString, width, height } = buildCleanExportSVGData();
      const scaleFactor = 2; // Crisp 2x Retina resolution
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width * scaleFactor;
        canvas.height = height * scaleFactor;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);

        const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
        const dataUrl = canvas.toDataURL(mime, 0.95);
        if (callback) {
          callback(dataUrl, width, height);
        } else {
          triggerDownload(dataUrl, `${getSafeFileName()}.${format === 'jpeg' ? 'jpg' : 'png'}`);
          showToast(`Đã xuất ảnh ${format.toUpperCase()} chất lượng cao`);
        }
      };
      img.src = url;
    }

    function exportPDF() {
      closeAllMenus();
      exportRaster('png', (pngDataUrl, w, h) => {
        if (window.jspdf && window.jspdf.jsPDF) {
          const orientation = w >= h ? 'landscape' : 'portrait';
          const pdf = new window.jspdf.jsPDF({ orientation, unit: 'px', format: [w, h] });
          pdf.addImage(pngDataUrl, 'PNG', 0, 0, w, h);
          pdf.save(`${getSafeFileName()}.pdf`);
          showToast('Đã xuất tài liệu PDF');
        } else {
          window.print();
        }
      });
    }

    /* ===== END MODULE: export-image ===== */
    /* ===== MODULE: io-json ===== */
    async function exportJSON() {
      closeAllMenus();
      const payload = JSON.stringify(getProjectSnapshot(), null, 2);
      const filename = `${getSafeFileName()}.json`;
      // Use native Save File dialog where supported; otherwise download normally.
      if (window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: filename,
            types: [{ description: 'My LinkBoard Analyst Studio (MLAS) project', accept: { 'application/json': ['.json'] } }]
          });
          const writable = await handle.createWritable();
          await writable.write(new Blob([payload], { type: 'application/json' }));
          await writable.close();
          window.anbCurrentFileHandle = handle; window.anbFileNeedsConfirm = false; window.anbFileFormat = 'json'; // file này do người dùng tự chọn nên không cần hỏi lại
          if (window.anbMarkSaved) window.anbMarkSaved();
          showToast('Đã lưu dự án vào file');
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
          console.warn('Native save picker unavailable; using download.', err);
        }
      }
      const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
      triggerDownload(url, filename);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('Đã xuất file dự án JSON');
    }

    async function triggerJSONImport() {
      closeAllMenus();
      if (window.showOpenFilePicker) {
        try {
          const [handle] = await window.showOpenFilePicker({
            multiple: false,
            types: [{ description: 'My LinkBoard Analyst Studio (MLAS) project', accept: { 'application/json': ['.json'] } }]
          });
          if (!handle) return;
          const file = await handle.getFile();
          handleJSONFileObject(file);
          window.anbCurrentFileHandle = handle; window.anbFileNeedsConfirm = true; // cho phép "Lưu vào file đang mở" (hỏi xác nhận lần đầu)
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
          console.warn('Native open picker unavailable; using file input.', err);
        }
      }
      document.getElementById('json-file-input').click();
    }
    function handleJSONFileObject(file) {
      if (!file) return;
      window.anbFileFormat = 'json'; // mở file JSON → lần lưu sau cũng là JSON
      window.anbCurrentFileHandle = null; // mở bằng đường khác (ô chọn file thường) → chưa có file để ghi đè trực tiếp
      if (file.size > 50 * 1024 * 1024) return showToast('File vượt quá giới hạn 50 MB.');
      const reader = new FileReader();
      reader.onload = (e) => applyImportedProjectText(e.target.result);
      reader.onerror = () => showToast('Không đọc được file dự án.');
      reader.readAsText(file);
    }
    function applyImportedProjectText(rawText) {
      try {
        const parsed = migrateProjectData(JSON.parse(rawText));
        const validationError = validateProjectData(parsed);
        if (validationError) return showToast(validationError);
        applyImportedProjectObject(parsed);
      } catch (_) { showToast('File JSON không hợp lệ'); }
    }

    function applyImportedProjectObject(parsed) {
      // Rebuild reverse evidence indexes from the canonical evidence target pair.
      // This is a deliberate, typed reconstruction; no evidence target is guessed.
      parsed.entities = (parsed.entities || []).map(x => ({...x, evidenceIds:[]}));
      parsed.links = (parsed.links || []).map(x => ({...x, evidenceIds:[]}));
      const importTargets = new Map();
      parsed.entities.forEach(x => importTargets.set('entity:' + x.id, x));
      parsed.links.forEach(x => importTargets.set('link:' + x.id, x));
      (parsed.evidence || []).forEach(ev => {
        const target = importTargets.get(String(ev.targetType || '') + ':' + String(ev.targetId || ''));
        if (target && ev.id && !target.evidenceIds.includes(ev.id)) target.evidenceIds.push(ev.id);
      });
      pushHistory();
      state.title = String(parsed.title || 'Sơ đồ đã nhập').slice(0, 200);
      state.diagram = Object.assign(state.diagram || {}, parsed.diagram || {});
      state.layers = parsed.layers || state.layers;
      state.entities = parsed.entities || [];
      state.links = parsed.links || [];
      state.textboxes = parsed.textboxes || [];
      state.sources = parsed.sources || []; state.evidence = parsed.evidence || [];
      // Restore hypotheses from canonical JSON for both JSON and Excel project imports.
      // The visible Hypotheses sheet is a readable projection; _LB_PROJECT is canonical.
      state.hypotheses = Array.isArray(parsed.hypotheses) ? parsed.hypotheses : [];
      state.activeLayerId = state.layers.some(layer => layer.id === parsed.activeLayerId) ? parsed.activeLayerId : (state.layers[0]?.id || null);
      state.theme = parsed.theme || state.theme;
      state.showGrid = parsed.showGrid !== undefined ? parsed.showGrid : state.showGrid;
      state.viewport = parsed.viewport || state.viewport;
      state.selection = { type: null, ids: [] };
      document.getElementById('project-title-input').value = state.title;
      renderAll();
      // Refresh the hypothesis UI immediately if the Analytical Workbench is already open.
      if (typeof renderHypotheses === 'function') renderHypotheses();
      fitToScreen(); syncCanvasToMermaid(); scheduleAutosave();
      const hypothesisCount = state.hypotheses.length;
      showToast(`Đã mở dự án thành công: ${hypothesisCount} giả thuyết, ${state.evidence.length} chứng cứ. ID và liên kết được giữ nguyên.`);
    }

    function handleJSONFileUpload(event) {
      const file = event.target.files?.[0];
      handleJSONFileObject(file);
      event.target.value = '';
    }

    /* ===== END MODULE: io-json ===== */
    function getSafeFileName() {
      return (state.title || 'So_do_ANB').replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, '_');
    }

    function triggerDownload(url, filename) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

