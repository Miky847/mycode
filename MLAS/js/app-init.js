// ============================================================================
// js/app-init.js — Điểm khởi chạy ứng dụng khi tải xong DOM
// ============================================================================

    /*************************************************************************
     * INITIALIZATION & SAMPLE TEMPLATES
     *************************************************************************/
    window.addEventListener('DOMContentLoaded', async () => {
      // Mỗi bước khởi tạo chạy độc lập: một bước lỗi (ví dụ file script tải
      // thất bại hoặc dữ liệu lưu cục bộ hỏng) không được làm chết các bước
      // còn lại — đặc biệt là gắn sự kiện chuột/bàn phím và vẽ sơ đồ.
      const step = async (name, fn) => { try { return await fn(); } catch (e) { console.warn('MLAS init [' + name + '] lỗi:', e); return undefined; } };

      const restoreSource = await step('restoreAutosave', async () => {
        if (typeof restoreAutosave !== 'function') throw new Error('restoreAutosave không sẵn sàng (state.js chưa tải?)');
        // Chặn vô hạn: nếu khôi phục treo (ví dụ IndexedDB bị khóa sau khi xóa dữ liệu),
        // bỏ qua sau 6 giây và khởi tạo từ mẫu/trạng thái mặc định để chuột/scroll hoạt động.
        return await Promise.race([
          restoreAutosave(),
          new Promise((resolve) => setTimeout(() => resolve('empty'), 6000))
        ]);
      });
      if (restoreSource === 'empty') await step('loadTemplate', () => loadTemplate('anb_default', true));
      await step('restoreNotice', () => {
        if (restoreSource !== 'indexeddb' && restoreSource !== 'localstorage') return;
        const st = document.getElementById('autosave-status');
        const when = (state.diagram && state.diagram.modifiedAt) || '';
        if (st) st.textContent = 'Đã khôi phục dữ liệu đã lưu' + (when ? ' • ' + when : '');
        if (restoreSource === 'localstorage') showToast('IndexedDB không khả dụng — đã khôi phục từ bản sao lưu cục bộ.');
      });

      await step('projectTitleInput', () => {
        const input = document.getElementById('project-title-input');
        if (!input) return;
        input.value = state.title || 'Sơ đồ Điều tra Liên kết #01';
        input.addEventListener('input', (e) => {
          state.title = e.target.value;
          if (state.diagram) state.diagram.modifiedAt = new Date().toISOString().slice(0, 10);
          scheduleAutosave();
        });
      });

      await step('renderPalettePresets', () => renderPalettePresets());
      await step('renderFavoriteTools', () => renderFavoriteTools());
      await step('setupPointerEvents', () => setupPointerEvents());
      await step('setupKeyboardEvents', () => setupKeyboardEvents());
      await step('renderAll', () => renderAll());
      await step('syncCanvasToMermaid', () => syncCanvasToMermaid());
    });
