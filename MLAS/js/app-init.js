// ============================================================================
// js/app-init.js — Điểm khởi chạy ứng dụng khi tải xong DOM
// ============================================================================

    /*************************************************************************
     * INITIALIZATION & SAMPLE TEMPLATES
     *************************************************************************/
    window.addEventListener('DOMContentLoaded', async () => {
      const restoreSource = await restoreAutosave();
      if (restoreSource === 'empty') loadTemplate('anb_default', true);

      document.getElementById('project-title-input').value = state.title || 'Sơ đồ Điều tra Liên kết #01';
      document.getElementById('project-title-input').addEventListener('input', (e) => {
        state.title = e.target.value;
        if(state.diagram) state.diagram.modifiedAt=new Date().toISOString().slice(0,10);
        scheduleAutosave();
      });

      renderPalettePresets();
      renderFavoriteTools();
      setupPointerEvents();
      setupKeyboardEvents();
      renderAll();
      syncCanvasToMermaid();
    });

