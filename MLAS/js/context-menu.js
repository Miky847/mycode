// ============================================================================
// js/context-menu.js — Menu ngữ cảnh chuột phải / double-click
// ============================================================================

    function showContextMenu(clientX, clientY, targetType, id) {
      const menu = document.getElementById('context-menu');
      let html = '';

      if (targetType === 'entity') {
        const ent = state.entities.find(e => e.id === id);
        if (!ent) return;
        const ctxTitle = escapeHTML((ent.name || ent.shapeText || (ent.diagramShape ? 'Khối sơ đồ' : 'Thực thể')).replace(/\n/g, ' '));
        html = `
          <div class="px-2.5 py-1 text-[11px] font-bold opacity-60 truncate">${escapeHTML(ent.icon || '')} ${ctxTitle}</div>
          <button onclick="openEditModal('entity', '${id}')" class="ctx-item"><span>✏️ Chỉnh sửa Nội dung, Viền, Màu & Hình</span></button>
          <button onclick="startLinkFromEntity('${id}')" class="ctx-item"><span>🔗 Vẽ Liên kết từ đối tượng này</span></button>
          <div class="ctx-divider"></div>
          <button onclick="toggleConfirm('entity', '${id}')" class="ctx-item">
            <span>${ent.confirmed ? '⋯ Chuyển sang Chưa xác nhận (Dashed)' : '✓ Chuyển sang Đã xác nhận (Solid)'}</span>
          </button>
          <button onclick="openShapePicker('${id}')" class="ctx-item"><span>⬡ Đổi hình dạng bao (Tròn/Chữ nhật/Tam giác/Thoi...)</span></button>
          ${ent.shape === 'custom' ? `<button onclick="toggleCustomSmooth('${id}')" class="ctx-item"><span>〰️ Làm mềm đường bao hình: ${ent.customSmooth ? 'Đang bật' : 'Đang tắt'}</span></button><button onclick="startFreeformEdit('${id}')" class="ctx-item"><span>✏️ Vẽ lại hình tự do</span></button><button onclick="saveEntityToCustomLibrary('${id}')" class="ctx-item"><span>💾 Lưu hình tự vẽ vào thư viện</span></button>` : ''}
          <button onclick="triggerEntityImageUpload('${id}')" class="ctx-item"><span>🖼️ Tải ảnh chân dung / vật chứng thay thế</span></button>
          <div class="ctx-divider"></div>
          <button onclick="duplicateEntity('${id}')" class="ctx-item"><span>📋 Nhân bản thực thể</span></button>
          ${window.anbZCtxHtml ? window.anbZCtxHtml('entity', id) : ''}
          <button onclick="anbCopySelection()" class="ctx-item"><span>⧉ Sao chép (Ctrl+C)</span></button>
          ${window.anbRedactCtxHtml ? window.anbRedactCtxHtml(id) : ''}
          <button onclick="toggleLock('entity', '${id}')" class="ctx-item"><span>${ent.locked ? '🔓 Mở khóa vị trí' : '🔒 Khóa cố định đối tượng'}</span></button>
          <div class="ctx-divider"></div>
          <button onclick="deleteSelected()" class="ctx-item danger"><span>🗑️ Xóa thực thể</span></button>
        `;
      } else if (targetType === 'link') {
        const lnk = state.links.find(l => l.id === id);
        if (!lnk) return;
        html = `
          <div class="px-2.5 py-1 text-[11px] font-bold opacity-60">🔗 Tùy chọn Đường Liên kết</div>
          <button onclick="openEditModal('link', '${id}')" class="ctx-item"><span>✏️ Sửa Nhãn, Góc xoay & Màu dây</span></button>
          <button onclick="toggleConfirm('link', '${id}')" class="ctx-item">
            <span>${lnk.confirmed ? '⋯ Đặt Unconfirm (Nét gạch đứt)' : '✓ Đặt Confirm (Nét liền Solid)'}</span>
          </button>
          <div class="ctx-divider"></div>
          <button onclick="setLinkArrow('${id}', 'right')" class="ctx-item"><span>➡️ Mũi tên phải (→)</span></button>
          <button onclick="setLinkArrow('${id}', 'left')" class="ctx-item"><span>⬅️ Mũi tên trái (←)</span></button>
          <button onclick="setLinkArrow('${id}', 'both')" class="ctx-item"><span>↔️ Mũi tên hai chiều (↔)</span></button>
          <button onclick="setLinkArrow('${id}', 'none')" class="ctx-item"><span>➖ Xóa mũi tên (Không mũi tên)</span></button>
          <button onclick="reverseLinkDirection('${id}')" class="ctx-item"><span>⇄ Đảo chiều liên kết (Nguồn ↔ Đích)</span></button>
          <div class="ctx-divider"></div>
          <button onclick="toggleLinkCurved('${id}')" class="ctx-item"><span>〰️📐⌐ Đổi kiểu đường liên kết (hiện tại: ${(typeof linkRouteOf === 'function' && linkRouteOf(lnk) === 'elbow') ? 'Góc vuông' : (lnk.curved !== false ? 'Uốn mềm' : 'Gấp khúc')})</span></button>
          <button onclick="alignLinkLabel('${id}')" class="ctx-item"><span>🧭 Xoay nhãn song song đường dây</span></button>
          <button onclick="attachTextboxToLink('${id}')" class="ctx-item"><span>📎 Gắn thêm Hộp văn bản đi theo dây</span></button>
          <button onclick="addLinkWaypointAtMidpoint('${id}')" class="ctx-item"><span>↪️ Thêm điểm uốn tại trung điểm</span></button>
          <button onclick="clearLinkWaypoints('${id}')" class="ctx-item"><span>🧹 Xóa các điểm uốn trên dây</span></button>
          ${window.anbZCtxHtml ? window.anbZCtxHtml('link', id) : ''}
          <div class="ctx-divider"></div>
          <button onclick="deleteSelected()" class="ctx-item danger"><span>🗑️ Xóa liên kết</span></button>
        `;
      } else if (targetType === 'textbox') {
        const tb = state.textboxes.find(t => t.id === id);
        if (!tb) return;
        html = `
          <div class="px-2.5 py-1 text-[11px] font-bold opacity-60">🏷️ Hộp Văn bản / Ghi chú</div>
          <button onclick="openEditModal('textbox', '${id}')" class="ctx-item"><span>✏️ Sửa nội dung, màu sắc & liên kết dây</span></button>
          ${tb.attachedLinkId ? `<button onclick="alignAttachedTextboxLabel('${id}')" class="ctx-item"><span>🧭 Căn nhãn theo đường liên kết</span></button><button onclick="resetAttachedTextboxLabel('${id}')" class="ctx-item"><span>↺ Nhãn về đường liên kết</span></button>` : ''}
          <button onclick="toggleConfirm('textbox', '${id}')" class="ctx-item"><span>${tb.confirmed ? '⋯ Đặt viền gạch đứt' : '✓ Đặt viền liền'}</span></button>
          <button onclick="toggleLock('textbox', '${id}')" class="ctx-item"><span>${tb.locked ? '🔓 Mở khóa' : '🔒 Khóa vị trí'}</span></button>
          ${window.anbZCtxHtml ? window.anbZCtxHtml('textbox', id) : ''}
          <div class="ctx-divider"></div>
          <button onclick="deleteSelected()" class="ctx-item danger"><span>🗑️ Xóa hộp văn bản</span></button>
        `;
      }

      menu.innerHTML = html;
      menu.style.display = 'block';

      const rect = menu.getBoundingClientRect();
      const left = Math.min(clientX, window.innerWidth - rect.width - 12);
      const top = Math.min(clientY, window.innerHeight - rect.height - 12);
      menu.style.left = `${Math.max(8, left)}px`;
      menu.style.top = `${Math.max(8, top)}px`;
      if (window.reapplyActiveLang) window.reapplyActiveLang();
    }

    function showCanvasContextMenu(clientX, clientY, canvasPt) {
      const menu = document.getElementById('context-menu');
      const x = Math.round(canvasPt.x);
      const y = Math.round(canvasPt.y);
      menu.innerHTML = `
        <div class="px-2.5 py-1 text-[11px] font-bold opacity-60">➕ Thêm nhanh tại vị trí này</div>
        <button onclick="spawnEntityAt(${x}, ${y}, 'person_male')" class="ctx-item"><span>👨 Thêm Đối tượng Nam</span></button>
        <button onclick="spawnEntityAt(${x}, ${y}, 'person_female')" class="ctx-item"><span>👩 Thêm Đối tượng Nữ</span></button>
        <button onclick="spawnEntityAt(${x}, ${y}, 'person_anon')" class="ctx-item"><span>👤 Thêm Nhân vật Ẩn danh</span></button>
        <button onclick="spawnEntityAt(${x}, ${y}, 'phone')" class="ctx-item"><span>📱 Thêm Số điện thoại</span></button>
        <button onclick="spawnEntityAt(${x}, ${y}, 'vehicle')" class="ctx-item"><span>🚗 Thêm Phương tiện</span></button>
        <button onclick="spawnEntityAt(${x}, ${y}, 'location')" class="ctx-item"><span>📍 Thêm Địa điểm</span></button>
        <button onclick="spawnEntityAt(${x}, ${y}, 'org')" class="ctx-item"><span>🏢 Thêm Tổ chức / Công ty</span></button>
        <button onclick="spawnTextboxAt(${x}, ${y})" class="ctx-item"><span>🏷️ Thêm Hộp văn bản / Ghi chú</span></button>
        <div class="ctx-divider"></div>
        <button onclick="fitToScreen()" class="ctx-item"><span>⊡ Căn giữa toàn bộ sơ đồ</span></button>
      `;
      menu.style.display = 'block';
      const rect = menu.getBoundingClientRect();
      menu.style.left = `${Math.max(8, Math.min(clientX, window.innerWidth - rect.width - 12))}px`;
      menu.style.top = `${Math.max(8, Math.min(clientY, window.innerHeight - rect.height - 12))}px`;
      if (window.reapplyActiveLang) window.reapplyActiveLang();
    }

    function closeAllMenus() {
      document.getElementById('context-menu').style.display = 'none';
      ['templates-menu', 'export-menu', 'lang-menu'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
    }

