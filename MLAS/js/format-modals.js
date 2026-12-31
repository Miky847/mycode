// ============================================================================
// js/format-modals.js — Thiết lập bố cục, định dạng chữ, Edit Modal & tải ảnh cục bộ
// ============================================================================

    /*************************************************************************
     * ENTITY, LINK & TEXTBOX OPERATIONS
     *************************************************************************/
    /* ===== MODULE: format ===== */
    function openDiagramSettings() {
      const d = state.diagram || {};
      document.getElementById('ds-title').value = state.title || '';
      document.getElementById('ds-title-font').value = d.titleFont || 'Inter, Arial, sans-serif';
      document.getElementById('ds-title-size').value = d.titleFontSize || 20;
      document.getElementById('ds-legend-font').value = d.legendFont || 'Inter, Arial, sans-serif';
      document.getElementById('ds-legend-size').value = d.legendFontSize || 11;
      document.getElementById('ds-ratio').value = d.ratio || '16:9';
      document.getElementById('ds-frame').checked = d.frame !== false;
      document.getElementById('ds-width').value = d.width || 1600;
      document.getElementById('ds-height').value = d.height || 900;
      document.getElementById('ds-bg').value = /^#[0-9a-f]{6}$/i.test(d.background||'') ? d.background : '#ffffff';
      document.getElementById('ds-border').value = /^#[0-9a-f]{6}$/i.test(d.borderColor||'') ? d.borderColor : '#94a3b8';
      document.getElementById('ds-legend').checked = d.showLegend !== false;
      const _dsLinkLabels = document.getElementById('ds-link-labels'); if (_dsLinkLabels) _dsLinkLabels.checked = d.showLinkLabels !== false;
      const _dsSmart = document.getElementById('ds-smart-guides'); if (_dsSmart) _dsSmart.checked = d.smartGuides !== false;
      const _dsMmExp = document.getElementById('ds-minimap-export'); if (_dsMmExp) _dsMmExp.checked = d.showMinimapExport !== false;
      document.getElementById('ds-creator').value = d.creator || '';
      document.getElementById('ds-created').value = d.createdAt || '';
      document.getElementById('ds-modified').value = d.modifiedAt || '';
      syncDiagramRatioFields();
      document.getElementById('diagram-settings-panel').classList.remove('hidden');
    }
    function closeDiagramSettings(){document.getElementById('diagram-settings-panel').classList.add('hidden')}
    function syncDiagramRatioFields(){
      const ratio=document.getElementById('ds-ratio')?.value; const w=document.getElementById('ds-width'),h=document.getElementById('ds-height');
      if(!w||!h)return; const presets={'16:9':[1600,900],'4:3':[1200,900],'A4L':[1123,794],'A4P':[794,1123]};
      if(presets[ratio]){w.value=presets[ratio][0];h.value=presets[ratio][1];w.readOnly=true;h.readOnly=true;}else{w.readOnly=false;h.readOnly=false;}
    }
    function saveDiagramSettings(){
      const ratio=document.getElementById('ds-ratio').value;
      const width=Math.max(400,Math.min(10000,Number(document.getElementById('ds-width').value)||1600));
      const height=Math.max(300,Math.min(10000,Number(document.getElementById('ds-height').value)||900));
      pushHistory(); state.title=document.getElementById('ds-title').value.trim()||'Sơ đồ phân tích';
      state.diagram={frame:document.getElementById('ds-frame').checked,ratio,width,height,titleFont:document.getElementById('ds-title-font').value,titleFontSize:Math.max(10,Math.min(72,Number(document.getElementById('ds-title-size').value)||20)),legendFont:document.getElementById('ds-legend-font').value,legendFontSize:Math.max(7,Math.min(36,Number(document.getElementById('ds-legend-size').value)||11)),background:document.getElementById('ds-bg').value,borderColor:document.getElementById('ds-border').value,showLegend:document.getElementById('ds-legend').checked,showLinkLabels:document.getElementById('ds-link-labels')?.checked !== false,smartGuides:document.getElementById('ds-smart-guides')?.checked !== false,showMinimapExport:document.getElementById('ds-minimap-export')?.checked !== false,creator:document.getElementById('ds-creator').value.trim(),createdAt:document.getElementById('ds-created').value||'',modifiedAt:document.getElementById('ds-modified').value||new Date().toISOString().slice(0,10)};
      const titleInput=document.getElementById('project-title-input'); if(titleInput)titleInput.value=state.title;
      closeDiagramSettings();renderAll();scheduleAutosave(true);showToast('Đã cập nhật trang sơ đồ và chú giải.');
    }

    function applySelectedFont(){
      const family=document.getElementById('object-font-family')?.value||'Inter, Arial, sans-serif';
      const size=Math.max(7,Math.min(96,Number(document.getElementById('object-font-size')?.value)||12));
      const ids=state.selection?.ids||[]; if(!ids.length)return;
      pushHistory(); let changed=false;
      if(['entity','multi'].includes(state.selection.type)){ids.forEach(id=>{const e=state.entities.find(x=>x.id===id);if(e){e.fontFamily=family;e.fontSize=size;changed=true;}});}
      if(state.selection.type==='textbox'){ids.forEach(id=>{const t=state.textboxes.find(x=>x.id===id);if(t){t.fontFamily=family;t.fontSize=size;changed=true;}});}
      if(state.selection.type==='mixed' && typeof anbSelectionItems==='function'){anbSelectionItems().forEach(it=>{const o=it.kind==='entity'?state.entities.find(x=>x.id===it.id):it.kind==='textbox'?state.textboxes.find(x=>x.id===it.id):null;if(o){o.fontFamily=family;o.fontSize=size;changed=true;}});}
      if(changed){renderAll();scheduleAutosave();}
    }

    // Sao chép định dạng (chổi sơn): lấy kiểu từ một đối tượng, dán cho đối tượng khác/đang chọn.
    let _formatClipboard = null;
    function copyFormatFrom(kind, id) {
      if (kind === 'entity') {
        const e = state.entities.find(x => x.id === id); if (!e) return;
        _formatClipboard = { kind: 'entity', entity: { fillColor: e.fillColor, strokeColor: e.strokeColor, borderWidth: e.borderWidth, labelBorderColor: e.labelBorderColor, textColor: e.textColor, fontFamily: e.fontFamily, fontSize: e.fontSize, shapeFontFamily: e.shapeFontFamily, shapeTextColor: e.shapeTextColor, shapeBold: e.shapeBold } };
      } else {
        const t = state.textboxes.find(x => x.id === id); if (!t) return;
        _formatClipboard = { kind: 'textbox', textbox: { fontFamily: t.fontFamily, fontSize: t.fontSize, textColor: t.textColor, bold: t.fontWeight, italic: t.fontStyle, underline: t.textDecoration, bgColor: t.bgColor, borderColor: t.borderColor, borderWidth: t.borderWidth, lineHeight: t.lineHeight } };
      }
      showToast('Đã sao chép định dạng. Chọn đối tượng đích rồi bấm Dán định dạng (Ctrl+Alt+V).');
    }
    function pasteFormatTo(kind, id) {
      if (!_formatClipboard) return showToast('Chưa sao chép định dạng nào. Chọn đối tượng nguồn rồi bấm Sao chép định dạng.');
      pushHistory();
      if (kind === 'entity' && _formatClipboard.entity) {
        const e = state.entities.find(x => x.id === id); if (!e) return;
        Object.assign(e, _formatClipboard.entity);
      } else if (kind === 'textbox' && _formatClipboard.textbox) {
        const t = state.textboxes.find(x => x.id === id); if (!t) return;
        const f = _formatClipboard.textbox;
        t.fontFamily = f.fontFamily; t.fontSize = f.fontSize; t.textColor = f.textColor;
        t.fontWeight = f.bold; t.fontStyle = f.italic; t.textDecoration = f.underline;
        t.bold = f.bold === '700' || f.bold === 'bold'; t.italic = f.italic === 'italic'; t.underline = f.underline === 'underline';
        t.bgColor = f.bgColor; t.borderColor = f.borderColor; t.borderWidth = f.borderWidth; t.lineHeight = f.lineHeight;
      } else {
        showToast('Loại định dạng đã sao chép không khớp loại đối tượng đích.');
        return;
      }
      renderAll(); scheduleAutosave();
      showToast('Đã dán định dạng.');
    }
    function copySelectedFormat() {
      const s = state.selection;
      if (!s || !s.ids || !s.ids.length) return showToast('Hãy chọn đối tượng nguồn trước.');
      const items = (typeof anbSelectionItems === 'function') ? anbSelectionItems() : [];
      const first = items[0] || { kind: s.type === 'textbox' ? 'textbox' : 'entity', id: s.ids[0] };
      copyFormatFrom(first.kind, first.id);
    }
    function pasteSelectedFormat() {
      if (!_formatClipboard) return showToast('Chưa sao chép định dạng nào.');
      const s = state.selection;
      if (!s || !s.ids || !s.ids.length) return showToast('Hãy chọn đối tượng đích trước.');
      const items = (typeof anbSelectionItems === 'function') ? anbSelectionItems() : s.ids.map(id => ({ kind: s.type === 'textbox' ? 'textbox' : 'entity', id }));
      const targets = items.filter(it => it.kind === _formatClipboard.kind);
      if (!targets.length) return showToast('Loại định dạng đã sao chép không khớp loại đối tượng đích.');
      pushHistory();
      targets.forEach(it => {
        if (it.kind === 'entity') Object.assign(state.entities.find(x => x.id === it.id) || {}, _formatClipboard.entity);
        else {
          const t = state.textboxes.find(x => x.id === it.id); if (!t) return;
          const f = _formatClipboard.textbox;
          t.fontFamily = f.fontFamily; t.fontSize = f.fontSize; t.textColor = f.textColor;
          t.fontWeight = f.bold; t.fontStyle = f.italic; t.textDecoration = f.underline;
          t.bold = f.bold === '700' || f.bold === 'bold'; t.italic = f.italic === 'italic'; t.underline = f.underline === 'underline';
          t.bgColor = f.bgColor; t.borderColor = f.borderColor; t.borderWidth = f.borderWidth; t.lineHeight = f.lineHeight;
        }
      });
      renderAll(); scheduleAutosave();
      showToast(`Đã dán định dạng cho ${targets.length} đối tượng.`);
    }
    function copyEntityFormat(id) { copyFormatFrom('entity', id); }
    function pasteEntityFormat(id) { pasteFormatTo('entity', id); }
    function copyTextboxFormat(id) { copyFormatFrom('textbox', id); }
    function pasteTextboxFormat(id) { pasteFormatTo('textbox', id); }

    function syncToolbarFontControls(){
      const familyEl=document.getElementById('object-font-family');
      const sizeEl=document.getElementById('object-font-size');
      if(!familyEl||!sizeEl)return;
      const sel=state.selection||{};
      const ids=sel.ids||[];
      if(!ids.length)return;
      let item=null;
      let defaultSize=12;
      if(sel.type==='entity'||sel.type==='multi'){
        item=state.entities.find(x=>x.id===ids[0]);
        defaultSize=12.5;
      }else if(sel.type==='textbox'){
        item=state.textboxes.find(x=>x.id===ids[0]);
        defaultSize=14;
      }
      if(!item)return;
      const family=item.fontFamily||'Inter, Arial, sans-serif';
      if([...familyEl.options].some(o=>o.value===family))familyEl.value=family;
      sizeEl.value=String(Number(item.fontSize)||defaultSize);
    }

    /* ===== END MODULE: format ===== */

    /* ===== MODULE: format ===== */
    function openEditModal(type, id) {
      closeAllMenus();
      currentEditTarget = { type, id };
      const modal = document.getElementById('edit-modal');
      const titleEl = document.getElementById('edit-modal-title');
      const bodyEl = document.getElementById('edit-modal-body');

      if (type === 'entity') {
        const e = state.entities.find(x => x.id === id);
        if (!e) return;
        const isBlock = Boolean(e.diagramShape || e.type === 'diagram_shape');
        const _trM = s => (window.translateAppText ? window.translateAppText(s) : s);
        titleEl.textContent = `✏️ ${_trM(isBlock ? 'Chỉnh sửa Khối sơ đồ:' : 'Chỉnh sửa Thực thể:')} ${e.name || e.shapeText || e.id}`;

        const emojiGrid = EMOJI_PRESETS.map(em =>
          `<button type="button" onclick="selectModalVisual({icon:'${em}'})"
            class="w-8 h-8 rounded-lg border hover:bg-blue-50 text-base flex items-center justify-center">${em}</button>`
        ).join('');

        const svgQuickGrid = ['flag_vn','flag_la','flag_th','flag_kh','flag_cn','flag_us','flag_ru','flag_gb','flag_jp','flag_kr','social_facebook','social_zalo','social_telegram','social_youtube','social_line','social_whatsapp'].map(k =>
          `<button type="button" title="${escapeHTML(SVG_REGISTRY[k]?.label || k)}" onclick="selectModalVisual({customSvg:'${k}'})"
            class="w-9 h-8 rounded-lg border hover:bg-blue-50 flex items-center justify-center p-1">${renderCustomSvgInline(k, 24, 16)}</button>`
        ).join('');

        const PALETTE_SHORT_KEYS = {
          anb_classic: 'Màu ANB',
          crime_alert: 'Màu Cảnh báo',
          emerald_intel: 'Màu Tình báo',
          royal_org: 'Màu Pháp nhân',
          high_contrast: 'Màu In ấn'
        };
        const paletteSwatches = COLOR_PALETTES.map(p =>
          `<button type="button" title="${escapeHTML(_trM(p.name))}"
            onclick="applyPaletteToModalEntity('${p.entityStroke}', '${p.entityFill}', '${p.labelStroke}', '${p.textColor}')"
            class="px-2 py-1 rounded border text-[11px] flex items-center gap-1 hover:bg-slate-100">
            <span class="w-3 h-3 rounded-full inline-block" style="background:${p.entityStroke}"></span>${escapeHTML(_trM(PALETTE_SHORT_KEYS[p.id] || p.name.split(' ')[0]))}
          </button>`
        ).join('');

        const isFillTransparent = e.fillColor === 'transparent' || e.fillColor === 'none';

        bodyEl.innerHTML = `
          <div class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
            <label class="inline-flex items-center gap-2 cursor-pointer font-medium">
              <input id="ed-ent-diagram-shape" type="checkbox" ${isBlock ? 'checked' : ''} onchange="toggleModalDiagramShapeMode(this.checked)" class="rounded" />
              <span>Khối sơ đồ thuần túy (chữ nằm trong hình, không hiện icon/hộp nhãn dưới)</span>
            </label>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="font-semibold block mb-1">Tên chính / Định danh</label>
              <textarea id="ed-ent-name" rows="2" class="w-full p-2 rounded-lg border outline-none focus:border-blue-500" style="background:var(--bg-canvas); border-color:var(--panel-border);">${escapeHTML(e.name || '')}</textarea>
            </div>
            <div>
              <label class="font-semibold block mb-1">Thông tin phụ (CCCD, Vai trò, MST...)</label>
              <textarea id="ed-ent-sub" rows="2" class="w-full p-2 rounded-lg border outline-none focus:border-blue-500" style="background:var(--bg-canvas); border-color:var(--panel-border);">${escapeHTML(e.subtitle || '')}</textarea>
            </div>
            <div class="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label class="block">Quốc tịch (gõ tên nước hoặc mã quốc gia để tìm)
                <input id="ed-ent-nationality" list="nationality-options" value="${escapeHTML(e.nationality || '')}" placeholder="Tìm: Việt Nam / Vietnam / VN" class="w-full mt-1 p-2 rounded-lg border uppercase" style="background:var(--bg-canvas);border-color:var(--panel-border)" />
                <datalist id="nationality-options">
                  <option value="VN" label="Việt Nam / Vietnam"></option><option value="LA" label="Lào / Laos"></option><option value="TH" label="Thái Lan / Thailand"></option><option value="KH" label="Campuchia / Cambodia"></option><option value="MM" label="Myanmar"></option><option value="SG" label="Singapore"></option><option value="MY" label="Malaysia"></option><option value="ID" label="Indonesia"></option><option value="PH" label="Philippines"></option><option value="BN" label="Brunei"></option><option value="TL" label="Đông Timor / Timor-Leste"></option><option value="CN" label="Trung Quốc / China"></option><option value="TW" label="Đài Loan / Taiwan"></option><option value="HK" label="Hồng Kông / Hong Kong"></option><option value="JP" label="Nhật Bản / Japan"></option><option value="KR" label="Hàn Quốc / South Korea"></option><option value="IN" label="Ấn Độ / India"></option><option value="US" label="Hoa Kỳ / United States"></option><option value="CA" label="Canada"></option><option value="GB" label="Vương quốc Anh / United Kingdom"></option><option value="FR" label="Pháp / France"></option><option value="DE" label="Đức / Germany"></option><option value="RU" label="Nga / Russia"></option><option value="UA" label="Ukraina / Ukraine"></option><option value="AU" label="Úc / Australia"></option><option value="NL" label="Hà Lan / Netherlands"></option><option value="IT" label="Ý / Italy"></option><option value="ES" label="Tây Ban Nha / Spain"></option><option value="BD" label="Bangladesh"></option><option value="NP" label="Nepal"></option><option value="PK" label="Pakistan"></option><option value="TR" label="Thổ Nhĩ Kỳ / Türkiye"></option><option value="ZA" label="Nam Phi / South Africa"></option><option value="AO" label="Angola"></option><option value="MZ" label="Mozambique"></option><option value="TZ" label="Tanzania"></option><option value="UG" label="Uganda"></option><option value="ET" label="Ethiopia"></option><option value="EG" label="Ai Cập / Egypt"></option><option value="CI" label="Bờ Biển Ngà / Côte d'Ivoire"></option><option value="KE" label="Kenya"></option><option value="NG" label="Nigeria"></option><option value="CD" label="CHDC Congo / DR Congo"></option><option value="CM" label="Cameroon"></option><option value="GH" label="Ghana"></option><option value="GA" label="Gabon"></option><option value="ZW" label="Zimbabwe"></option><option value="ZM" label="Zambia"></option><option value="MG" label="Madagascar"></option><option value="NA" label="Namibia"></option><option value="BW" label="Botswana"></option><option value="PE" label="Peru"></option><option value="EC" label="Ecuador"></option><option value="BR" label="Brazil"></option><option value="MX" label="Mexico"></option><option value="CR" label="Costa Rica"></option><option value="BO" label="Bolivia"></option><option value="CO" label="Colombia"></option><option value="AR" label="Argentina"></option><option value="CL" label="Chile"></option><option value="PY" label="Paraguay"></option><option value="VE" label="Venezuela"></option><option value="UY" label="Uruguay"></option><option value="GY" label="Guyana"></option><option value="SR" label="Suriname"></option><option value="UN" label="Liên Hợp Quốc / United Nations"></option><option value="EU" label="Liên minh Châu Âu / European Union"></option>
                </datalist>
              </label>
              <label class="inline-flex items-center gap-2 mt-5 cursor-pointer"><input id="ed-ent-label-hidden" type="checkbox" ${e.labelHidden ? 'checked' : ''}/> Ẩn nhãn tên và thông tin phụ</label>
              <span class="text-[11px] opacity-65 self-center">Cờ quốc tịch sẽ hiển thị cạnh thông tin phụ nếu có biểu tượng cờ tương ứng.</span>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label class="block">Bí danh / tên khác (mỗi dòng một giá trị)
              <textarea id="ed-ent-aliases" rows="2" class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)">${escapeHTML((e.aliases || []).join('\n'))}</textarea>
            </label>
            <label class="block">Định danh (CCCD, MST, số hồ sơ...; mỗi dòng một giá trị)
              <textarea id="ed-ent-identifiers" rows="2" class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)">${escapeHTML((e.identifiers || []).join('\n'))}</textarea>
            </label>
          </div>

          <label class="block text-xs font-semibold mt-2">Chữ bên trong hình (hỗ trợ nhiều dòng)
            <textarea id="ed-ent-shape-text" rows="2" placeholder="Nhập nội dung hiển thị bên trong hình..." class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)">${escapeHTML(e.shapeText || '')}</textarea>
          </label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mt-1">
            <div><label class="font-semibold block mb-1">Font chữ trong hình</label>
              <select id="ed-ent-shape-font" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);"><option value="Inter, Arial, sans-serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Inter, Arial, sans-serif'?'selected':''}>Inter</option><option value="Arial, sans-serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Arial, sans-serif'?'selected':''}>Arial</option><option value="Georgia, serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Georgia, serif'?'selected':''}>Georgia</option><option value="Tahoma, sans-serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Tahoma, sans-serif'?'selected':''}>Tahoma</option><option value="Times New Roman, serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Times New Roman, serif'?'selected':''}>Times</option><option value="Verdana, sans-serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Verdana, sans-serif'?'selected':''}>Verdana</option><option value="Noto Sans Lao Looped, Arial, sans-serif" ${(e.shapeFontFamily||e.fontFamily||'Inter, Arial, sans-serif')==='Noto Sans Lao Looped, Arial, sans-serif'?'selected':''}>Noto Lao</option></select></div>
            <div><label class="font-semibold block mb-1">Cỡ chữ (trống = tự khớp)</label>
              <input id="ed-ent-shape-fsize" type="number" min="4" max="200" step="1" placeholder="Tự khớp" value="${e.shapeFontSize > 0 ? Math.round(e.shapeFontSize * (Math.min(e.width||74, e.height||74) / (e.shapeFontRef > 0 ? e.shapeFontRef : Math.min(e.width||74, e.height||74)))) : ''}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" /></div>
            <div><label class="font-semibold block mb-1">Màu chữ trong hình</label>
              <input id="ed-ent-shape-tcolor" type="color" value="${normalizeHexColor(e.shapeTextColor || e.textColor, '#0f172a')}" class="w-full h-9 rounded cursor-pointer" /></div>
            <div><label class="font-semibold block mb-1">Màu phần trong (đồng tâm/giao nhau)</label>
              <div class="flex items-center gap-1">
                <input id="ed-ent-inner-fill" type="color" value="${normalizeHexColor(e.innerFillColor && e.innerFillColor !== 'transparent' ? e.innerFillColor : '#fde68a')}" class="w-1/2 h-9 rounded cursor-pointer" />
                <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-ent-inner-transparent" type="checkbox" ${(!e.innerFillColor || e.innerFillColor === 'transparent') ? 'checked' : ''} /> Trong suốt</label>
              </div></div>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs mt-1">
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-ent-shape-bold" type="checkbox" ${e.shapeBold !== false ? 'checked' : ''} /> <b>B</b> In đậm</label>
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-ent-shape-italic" type="checkbox" ${e.shapeItalic ? 'checked' : ''} /> <i>I</i> In nghiêng</label>
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-ent-shape-underline" type="checkbox" ${e.shapeUnderline ? 'checked' : ''} /> <u>U</u> Gạch chân</label>
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-ent-shape-wrap" type="checkbox" ${e.shapeWrap ? 'checked' : ''} /> Tự xuống dòng</label>
            <label class="inline-flex items-center gap-1">Căn lề
              <select id="ed-ent-shape-align" class="p-1 rounded border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="left" ${e.shapeAlign === 'left' ? 'selected' : ''}>Căn trái</option>
                <option value="center" ${(!e.shapeAlign || e.shapeAlign === 'center') ? 'selected' : ''}>Căn giữa</option>
                <option value="right" ${e.shapeAlign === 'right' ? 'selected' : ''}>Căn phải</option>
              </select></label>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label class="font-semibold block mb-1">Hình dạng viền</label>
              <select id="ed-ent-shape" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="circle" ${e.shape === 'circle' ? 'selected' : ''}>Hình Tròn / Ovan</option>
                <option value="custom" ${e.shape === 'custom' ? 'selected' : ''}>Hình tự vẽ</option>
                <option value="square" ${e.shape === 'square' ? 'selected' : ''}>Hình Vuông</option>
                <option value="rect" ${e.shape === 'rect' ? 'selected' : ''}>Hình Chữ nhật</option>
                <option value="roundRect" ${e.shape === 'roundRect' ? 'selected' : ''}>Chữ nhật bo tròn</option>
                <option value="oval" ${e.shape === 'oval' ? 'selected' : ''}>Oval</option>
                <option value="triangle" ${e.shape === 'triangle' ? 'selected' : ''}>Hình Tam giác</option>
                <option value="diamond" ${e.shape === 'diamond' ? 'selected' : ''}>Hình Thoi (Diamond)</option>
                <option value="hexagon" ${e.shape === 'hexagon' ? 'selected' : ''}>Hình Lục giác</option>
                <option value="parallelogram" ${e.shape === 'parallelogram' ? 'selected' : ''}>Bình hành</option>
                <option value="trapezoid" ${e.shape === 'trapezoid' ? 'selected' : ''}>Hình thang</option>
                <option value="document" ${e.shape === 'document' ? 'selected' : ''}>Tài liệu</option>
                <option value="cylinder" ${e.shape === 'cylinder' ? 'selected' : ''}>Trụ / Cơ sở dữ liệu</option>
                <option value="cloud" ${e.shape === 'cloud' ? 'selected' : ''}>Đám mây</option>
                <option value="callout" ${e.shape === 'callout' ? 'selected' : ''}>Chú thích</option>
                <option value="process" ${e.shape === 'process' ? 'selected' : ''}>Quy trình</option>
                <option value="rightArrow" ${e.shape === 'rightArrow' ? 'selected' : ''}>Mũi tên phải</option>
                <option value="leftArrow" ${e.shape === 'leftArrow' ? 'selected' : ''}>Mũi tên trái</option>
                <option value="doubleArrow" ${e.shape === 'doubleArrow' ? 'selected' : ''}>Mũi tên hai chiều</option>
                <option value="manualInput" ${e.shape === 'manualInput' ? 'selected' : ''}>Nhập liệu</option>
                <option value="concentricCircles" ${e.shape === 'concentricCircles' ? 'selected' : ''}>Hai hình tròn đồng tâm</option>
                <option value="nestedCircles" ${e.shape === 'nestedCircles' ? 'selected' : ''}>Hai hình tròn giao nhau</option>
                <option value="concentricTriangles" ${e.shape === 'concentricTriangles' ? 'selected' : ''}>Hai tam giác đều đồng tâm</option>
                <option value="concentricSquares" ${e.shape === 'concentricSquares' ? 'selected' : ''}>Hai hình vuông đồng tâm</option>
                <option value="concentricRects" ${e.shape === 'concentricRects' ? 'selected' : ''}>Hai hình chữ nhật đồng tâm</option>
                <option value="arcArrow" ${e.shape === 'arcArrow' ? 'selected' : ''}>Mũi tên cong 2 đầu</option>
                <option value="semiArcArrow" ${e.shape === 'semiArcArrow' ? 'selected' : ''}>Mũi tên cong 1 đầu</option>
              </select>
            </div>
            <div>
              <label class="font-semibold block mb-1">Trạng thái xác minh</label>
              <select id="ed-ent-confirmed" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="unverified" ${(e.verificationStatus || (e.confirmed === false ? 'unverified' : 'confirmed')) === 'unverified' ? 'selected' : ''}>Chưa xác minh</option>
                <option value="suspected" ${e.verificationStatus === 'suspected' ? 'selected' : ''}>Nghi vấn</option>
                <option value="confirmed" ${(e.verificationStatus || (e.confirmed === false ? 'unverified' : 'confirmed')) === 'confirmed' ? 'selected' : ''}>Đã xác minh</option>
                <option value="disproved" ${e.verificationStatus === 'disproved' ? 'selected' : ''}>Đã bác bỏ</option>
              </select>
            </div>
            <div>
              <label class="font-semibold block mb-1">Rộng × Cao (px)</label>
              <div class="flex gap-1">
                <input id="ed-ent-w" type="number" value="${e.width || 74}" class="w-1/2 p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
                <input id="ed-ent-h" type="number" value="${e.height || 74}" class="w-1/2 p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
              </div>
            </div>
            <div>
              <label class="font-semibold block mb-1">Góc xoay (°) &amp; Độ dày viền (0–50px)</label>
              <div class="flex gap-1">
                <input id="ed-ent-rot" type="number" value="${e.rotation || 0}" title="Góc xoay (°)" class="w-1/2 p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
                <input id="ed-ent-border-width" type="number" min="0" max="50" step="0.5" value="${e.borderWidth ?? 3.5}" title="Độ dày viền (0–50 px; 0 = ẩn viền)" class="w-1/2 p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 px-2.5 py-2 rounded-lg border text-xs" style="background:var(--bg-canvas); border-color:var(--panel-border);">
            <span class="font-semibold">Lật hình dạng:</span>
            <input id="ed-ent-flipx" type="checkbox" class="hidden" ${e.flipX ? 'checked' : ''} />
            <input id="ed-ent-flipy" type="checkbox" class="hidden" ${e.flipY ? 'checked' : ''} />
            <button type="button" id="ed-ent-flipx-btn" onclick="toggleModalEntityFlip('x')"
              class="px-2.5 py-1 rounded-lg border hover:bg-slate-100 dark:hover:bg-slate-800 ${e.flipX ? 'bg-blue-100 border-blue-400 text-blue-700 font-semibold' : ''}"
              title="Lật ngang (trái ↔ phải)">⇋ Lật ngang</button>
            <button type="button" id="ed-ent-flipy-btn" onclick="toggleModalEntityFlip('y')"
              class="px-2.5 py-1 rounded-lg border hover:bg-slate-100 dark:hover:bg-slate-800 ${e.flipY ? 'bg-blue-100 border-blue-400 text-blue-700 font-semibold' : ''}"
              title="Lật dọc (trên ↔ dưới)">⥮ Lật dọc</button>
            <span class="text-[11px] opacity-65">(Chỉ lật phần hình dạng, giữ nguyên chiều chữ)</span>
          </div>

          <div class="grid grid-cols-4 gap-2">
            <div>
              <label class="font-semibold block mb-1">Màu viền</label>
              <input id="ed-ent-stroke" type="color" value="${normalizeHexColor(e.strokeColor, '#2563eb')}" class="w-full h-9 rounded cursor-pointer" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Màu nền</label>
              <div class="flex items-center gap-1">
                <input id="ed-ent-fill" type="color" value="${normalizeHexColor(e.fillColor, '#ffffff')}" oninput="document.getElementById('ed-ent-fill-transparent').checked=false" class="w-full h-9 rounded cursor-pointer" />
              </div>
              <label class="inline-flex items-center gap-1 mt-1 text-[11px] cursor-pointer">
                <input id="ed-ent-fill-transparent" type="checkbox" ${isFillTransparent ? 'checked' : ''} />
                <span>Trong suốt</span>
              </label>
              <label class="inline-flex items-center gap-1 mt-1 text-[11px] cursor-pointer">
                <input id="ed-ent-stroke-transparent" type="checkbox" ${e.strokeColor === 'transparent' || e.strokeColor === 'none' ? 'checked' : ''} />
                <span>Viền trong suốt</span>
              </label>
            </div>
            <div>
              <label class="font-semibold block mb-1">Viền nhãn</label>
              <input id="ed-ent-lborder" type="color" value="${normalizeHexColor(e.labelBorderColor, '#cbd5e1')}" class="w-full h-9 rounded cursor-pointer" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Màu chữ</label>
              <input id="ed-ent-text" type="color" value="${normalizeHexColor(e.textColor, '#0f172a')}" class="w-full h-9 rounded cursor-pointer" />
            </div>
          </div>

          <div>
            <label class="font-semibold block mb-1">Bảng màu nhanh:</label>
            <div class="flex flex-wrap gap-1.5">${paletteSwatches}</div>
          </div>

          <div id="ed-ent-visual-section" class="border-t pt-2.5 ${(isBlock && e.shape !== 'custom') ? 'hidden' : ''}" style="border-color:var(--panel-border);">
            <div class="flex items-center justify-between mb-1">
              <label class="font-semibold">Biểu tượng Emoji, Cờ/Logo SVG hoặc Ảnh thật</label>
              <button type="button" onclick="selectModalVisual({})" class="px-2 py-0.5 rounded border text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800">✕ Xóa biểu tượng</button>
            </div>
            <input id="ed-ent-custom-svg" type="hidden" value="${escapeHTML(e.customSvg || '')}" />
            <div id="ed-ent-svg-badge" class="${e.customSvg && SVG_REGISTRY[e.customSvg] ? 'flex' : 'hidden'} items-center justify-between px-2.5 py-1.5 mb-2 rounded-lg border bg-blue-50/70 dark:bg-blue-950/30" style="border-color:var(--panel-border);">
              <span class="inline-flex items-center gap-2 font-medium">${e.customSvg && SVG_REGISTRY[e.customSvg] ? renderCustomSvgInline(e.customSvg, 24, 16) + ' ' + escapeHTML(SVG_REGISTRY[e.customSvg].label) : ''}</span>
              <button type="button" onclick="selectModalVisual({})" class="text-xs text-rose-600 font-semibold">Bỏ SVG</button>
            </div>
            <div class="flex gap-2 mb-2">
              <input id="ed-ent-icon" type="text" placeholder="Trống" value="${escapeHTML(e.icon || '')}" oninput="if(this.value){document.getElementById('ed-ent-custom-svg').value='';document.getElementById('ed-ent-svg-badge').classList.add('hidden');document.getElementById('ed-ent-img').value='';}" class="w-16 p-2 rounded-lg border text-center text-lg" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
              <input id="ed-ent-img" type="text" placeholder="Dán URL ảnh hoặc chọn file từ máy..." value="${escapeHTML(e.imageUrl || '')}" oninput="if(this.value){document.getElementById('ed-ent-custom-svg').value='';document.getElementById('ed-ent-svg-badge').classList.add('hidden');document.getElementById('ed-ent-icon').value='';}" class="flex-1 p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
              <button type="button" onclick="triggerEntityImageUpload('${e.id}', true)" class="px-3 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 font-medium">📁 Chọn ảnh</button>
            </div>
            <div class="text-[11px] font-medium opacity-75 mb-1">Cờ quốc gia & Mạng xã hội SVG offline:</div>
            <div class="flex flex-wrap gap-1 mb-2">${svgQuickGrid}</div>
            <div class="text-[11px] font-medium opacity-75 mb-1">Emoji nhanh:</div>
            <div class="flex flex-wrap gap-1">${emojiGrid}</div>
          </div>
        `;
      } else if (type === 'link') {
        const l = state.links.find(x => x.id === id);
        if (!l) return;
        titleEl.textContent = '🔗 Chỉnh sửa Quan hệ / Liên kết';
        bodyEl.innerHTML = `
          <div>
            <label class="font-semibold block mb-1">Nội dung Nhãn liên kết</label>
            <input id="ed-lnk-label" type="text" value="${escapeHTML(l.label || '')}" class="w-full p-2.5 rounded-lg border outline-none focus:border-blue-500" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            <label class="flex items-center gap-2 mt-1.5 font-normal"><input id="ed-lnk-label-hidden" type="checkbox" ${l.labelHidden ? 'checked' : ''} /> Ẩn nhãn liên kết này trên sơ đồ</label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label class="block">Loại quan hệ<input id="ed-lnk-type" type="text" list="ed-lnk-type-list" value="${escapeHTML(l.relationType || 'unspecified')}" placeholder="Chọn nhóm quan hệ hoặc nhập tự do..." class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)" /><datalist id="ed-lnk-type-list">
              <option value="unspecified">Chưa xác định</option>
              <option value="person_incident">Người – Vụ việc</option>
              <option value="person_person">Người – Người</option>
              <option value="person_entity_asset_flow">Người/Pháp nhân – Tài sản &amp; Dòng tiền</option>
              <option value="incident_space_method">Vụ việc – Không gian &amp; Phương thức</option>
              <option value="person_place">Người – Địa điểm</option>
              <option value="person_org">Người – Pháp nhân / Tổ chức</option>
              <option value="org_org">Pháp nhân – Pháp nhân</option>
              <option value="org_asset_flow">Pháp nhân – Tài sản &amp; Dòng tiền</option>
              <option value="incident_incident">Vụ việc – Vụ việc</option>
            </datalist></label>
            <label class="block">Trạng thái xác minh<select id="ed-lnk-status" class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)">
              <option value="unverified" ${(l.verificationStatus || (l.confirmed === false ? 'unverified' : 'confirmed')) === 'unverified' ? 'selected' : ''}>Chưa xác minh</option>
              <option value="suspected" ${l.verificationStatus === 'suspected' ? 'selected' : ''}>Nghi vấn</option>
              <option value="confirmed" ${(l.verificationStatus || (l.confirmed === false ? 'unverified' : 'confirmed')) === 'confirmed' ? 'selected' : ''}>Đã xác minh</option>
              <option value="disproved" ${l.verificationStatus === 'disproved' ? 'selected' : ''}>Đã bác bỏ</option>
            </select></label>
            <label class="block">Mức tin cậy (0–100%)<input id="ed-lnk-confidence" type="number" min="0" max="100" value="${Math.round(Number(l.confidence ?? (l.confirmed === false ? 0.5 : 0.8))*100)}" class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)" /></label>
            <label class="block">Hiệu lực từ<input id="ed-lnk-from" type="date" value="${escapeHTML(l.validFrom || '')}" class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)" /></label>
            <label class="block">Hiệu lực đến<input id="ed-lnk-to" type="date" value="${escapeHTML(l.validTo || '')}" class="w-full mt-1 p-2 rounded-lg border" style="background:var(--bg-canvas);border-color:var(--panel-border)" /></label>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="font-semibold block mb-1">Chiều mũi tên</label>
              <select id="ed-lnk-arrow" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="right" ${l.arrowMode === 'right' ? 'selected' : ''}>Mũi tên phải (→)</option>
                <option value="left" ${l.arrowMode === 'left' ? 'selected' : ''}>Mũi tên trái (←)</option>
                <option value="both" ${l.arrowMode === 'both' ? 'selected' : ''}>Hai chiều (↔)</option>
                <option value="none" ${l.arrowMode === 'none' ? 'selected' : ''}>Không mũi tên (—)</option>
              </select>
            </div>
            <div>
              <label class="font-semibold block mb-1">Kiểu đường dây</label>
              <select id="ed-lnk-curved" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="curve" ${((typeof linkRouteOf === 'function' ? linkRouteOf(l) : (l.curved === false ? 'straight' : 'curve')) === 'curve') ? 'selected' : ''}>〰️ Uốn cong mềm mại</option>
                <option value="straight" ${((typeof linkRouteOf === 'function' ? linkRouteOf(l) : (l.curved === false ? 'straight' : 'curve')) === 'straight') ? 'selected' : ''}>📐 Đoạn thẳng gấp khúc</option>
                <option value="elbow" ${((typeof linkRouteOf === 'function' ? linkRouteOf(l) : (l.curved === false ? 'straight' : 'curve')) === 'elbow') ? 'selected' : ''}>⌐ Góc vuông (Elbow)</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="font-semibold block mb-1">Màu dây</label>
              <input id="ed-lnk-color" type="color" value="${l.color || '#1e293b'}" class="w-full h-9 rounded cursor-pointer" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Độ dày nét (0.5–100 px)</label>
              <input id="ed-lnk-width" type="number" step="0.5" min="0.5" max="100" value="${l.width || 2.5}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Góc xoay nhãn (°)</label>
              <input id="ed-lnk-angle" type="number" value="${l.labelAngle || 0}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
          </div>
        `;
      } else if (type === 'textbox') {
        const tb = state.textboxes.find(x => x.id === id);
        if (!tb) return;
        titleEl.textContent = '🏷️ Chỉnh sửa Hộp Văn bản';
        const linkOptions = [`<option value="">-- Độc lập trên màn hình --</option>`]
          .concat(state.links.map(l => `<option value="${escapeHTML(l.id)}" ${tb.attachedLinkId === l.id ? 'selected' : ''}>Gắn theo dây: ${escapeHTML(l.label || l.id)}</option>`))
          .join('');
        const tbFamily = tb.fontFamily || 'Inter, Arial, sans-serif';
        const tbSize = Math.max(7, Math.min(96, Number(tb.fontSize) || 14));
        const tbBold = Boolean(tb.bold || tb.fontWeight === 'bold' || Number(tb.fontWeight) >= 600);
        const tbItalic = Boolean(tb.italic || tb.fontStyle === 'italic');
        const tbUnder = Boolean(tb.underline || tb.textDecoration === 'underline');
        const tbWrap = tb.wrapText !== false && tb.wrap !== false;
        const tbAlign = ['left', 'center', 'right', 'justify'].includes(tb.textAlign || tb.align) ? (tb.textAlign || tb.align) : 'left';
        const tbVAlign = ['top', 'middle', 'bottom'].includes(tb.verticalAlign) ? tb.verticalAlign : 'top';
        const tbLineHeight = Number.isFinite(Number(tb.lineHeight)) ? Math.max(1, Math.min(3, Number(tb.lineHeight))) : 1.35;
        const tbBgTransparent = tb.bgColor === 'transparent' || tb.bgColor === 'none';
        const tbBorderTransparent = tb.borderColor === 'transparent' || tb.borderColor === 'none';

        bodyEl.innerHTML = `
          <div>
            <label class="font-semibold block mb-1">Nội dung văn bản</label>
            <textarea id="ed-tb-text" rows="4" class="w-full p-2.5 rounded-lg border outline-none focus:border-blue-500" style="background:var(--bg-canvas); border-color:var(--panel-border);">${escapeHTML(tb.text)}</textarea>
          </div>
          <div>
            <label class="font-semibold block mb-1">Gắn theo Đường liên kết (Tự di chuyển theo dây)</label>
            <select id="ed-tb-link" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
              ${linkOptions}
            </select>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div>
              <label class="font-semibold block mb-1">Font chữ</label>
              <select id="ed-tb-font" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="Inter, Arial, sans-serif" ${tbFamily==='Inter, Arial, sans-serif'?'selected':''}>Inter</option>
                <option value="Arial, sans-serif" ${tbFamily==='Arial, sans-serif'?'selected':''}>Arial</option>
                <option value="Georgia, serif" ${tbFamily==='Georgia, serif'?'selected':''}>Georgia</option>
                <option value="Tahoma, sans-serif" ${tbFamily==='Tahoma, sans-serif'?'selected':''}>Tahoma</option>
                <option value="Times New Roman, serif" ${tbFamily==='Times New Roman, serif'?'selected':''}>Times New Roman</option>
                <option value="Verdana, sans-serif" ${tbFamily==='Verdana, sans-serif'?'selected':''}>Verdana</option><option value="Noto Sans Lao Looped, Arial, sans-serif" ${tbFamily==='Noto Sans Lao Looped, Arial, sans-serif'?'selected':''}>Noto Lao</option>
              </select>
            </div>
            <div>
              <label class="font-semibold block mb-1">Cỡ chữ (7–96 px)</label>
              <input id="ed-tb-fsize" type="number" min="7" max="96" step="1" value="${tbSize}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Màu chữ</label>
              <input id="ed-tb-tcolor" type="color" value="${normalizeHexColor(tb.textColor, '#0f172a')}" class="w-full h-9 rounded cursor-pointer" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Giãn dòng (1–3)</label>
              <input id="ed-tb-lineheight" type="number" min="1" max="3" step="0.05" value="${tbLineHeight}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-tb-bold" type="checkbox" ${tbBold ? 'checked' : ''} /> <b>B</b> In đậm</label>
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-tb-italic" type="checkbox" ${tbItalic ? 'checked' : ''} /> <i>I</i> In nghiêng</label>
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-tb-underline" type="checkbox" ${tbUnder ? 'checked' : ''} /> <u>U</u> Gạch chân</label>
            <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-tb-wrap" type="checkbox" ${tbWrap ? 'checked' : ''} /> Tự xuống dòng</label>
            <label class="inline-flex items-center gap-1">Căn lề
              <select id="ed-tb-align" class="p-1 rounded border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="left" ${tbAlign === 'left' ? 'selected' : ''}>Căn trái</option>
                <option value="center" ${tbAlign === 'center' ? 'selected' : ''}>Căn giữa</option>
                <option value="right" ${tbAlign === 'right' ? 'selected' : ''}>Căn phải</option>
                <option value="justify" ${tbAlign === 'justify' ? 'selected' : ''}>Dàn đều hai biên</option>
              </select>
            </label>
            <label class="inline-flex items-center gap-1">Căn dọc
              <select id="ed-tb-valign" class="p-1 rounded border" style="background:var(--bg-canvas); border-color:var(--panel-border);">
                <option value="top" ${tbVAlign === 'top' ? 'selected' : ''}>Trên cùng</option>
                <option value="middle" ${tbVAlign === 'middle' ? 'selected' : ''}>Giữa</option>
                <option value="bottom" ${tbVAlign === 'bottom' ? 'selected' : ''}>Dưới cùng</option>
              </select>
            </label>
            <span class="inline-flex items-center gap-1">Danh sách
              <button type="button" class="px-1.5 py-1 rounded border" onclick="toggleTextboxList('${tb.id}','bullet')" title="Danh sách dấu đầu dòng (Bulleted list)">•≡</button>
              <button type="button" class="px-1.5 py-1 rounded border" onclick="toggleTextboxList('${tb.id}','numbered')" title="Danh sách số (Numbered list)">1.</button>
              <button type="button" class="px-1.5 py-1 rounded border" onclick="toggleTextboxList('${tb.id}','none')" title="Gỡ định dạng danh sách">⦸</button>
            </span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div>
              <label class="font-semibold block mb-1">Màu nền</label>
              <div class="flex items-center gap-1">
                <input id="ed-tb-bg" type="color" value="${normalizeHexColor(tbBgTransparent ? '#ffffff' : tb.bgColor, '#ffffff')}" oninput="document.getElementById('ed-tb-bg-transparent').checked=false" class="w-1/2 h-9 rounded cursor-pointer" />
                <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-tb-bg-transparent" type="checkbox" ${tbBgTransparent ? 'checked' : ''} /> Trong suốt</label>
              </div>
            </div>
            <div>
              <label class="font-semibold block mb-1">Màu viền</label>
              <div class="flex items-center gap-1">
                <input id="ed-tb-border" type="color" value="${normalizeHexColor(tbBorderTransparent ? '#3b82f6' : tb.borderColor, '#3b82f6')}" oninput="document.getElementById('ed-tb-border-transparent').checked=false" class="w-1/2 h-9 rounded cursor-pointer" />
                <label class="inline-flex items-center gap-1 cursor-pointer"><input id="ed-tb-border-transparent" type="checkbox" ${tbBorderTransparent ? 'checked' : ''} /> Ẩn</label>
              </div>
            </div>
            <div>
              <label class="font-semibold block mb-1">Viền (0–50px)</label>
              <input id="ed-tb-border-width" type="number" min="0" max="50" step="0.5" value="${tb.borderWidth ?? 1.4}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Góc xoay (°)</label>
              <input id="ed-tb-rot" type="number" value="${tb.rotation || 0}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label class="font-semibold block mb-1">Chiều rộng (px)</label>
              <input id="ed-tb-width" type="number" min="40" max="4000" step="1" value="${Math.round(Number(tb.width) || 165)}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
            <div>
              <label class="font-semibold block mb-1">Chiều cao (px)</label>
              <input id="ed-tb-height" type="number" min="28" max="4000" step="1" value="${Math.round(Number(tb.height) || 44)}" class="w-full p-2 rounded-lg border" style="background:var(--bg-canvas); border-color:var(--panel-border);" />
            </div>
          </div>
        `;
      }

      modal.classList.remove('hidden');
      if (window.reapplyActiveLang) window.reapplyActiveLang();
    }

    function applyPaletteToModalEntity(stroke, fill, lborder, text) {
      document.getElementById('ed-ent-stroke').value = stroke;
      document.getElementById('ed-ent-fill').value = fill;
      const tr = document.getElementById('ed-ent-fill-transparent');
      if (tr) tr.checked = false;
      document.getElementById('ed-ent-lborder').value = lborder;
      document.getElementById('ed-ent-text').value = text;
    }

    function toggleModalDiagramShapeMode(isBlock) {
      const sec = document.getElementById('ed-ent-visual-section');
      if (sec) sec.classList.toggle('hidden', Boolean(isBlock));
    }

    function toggleModalEntityFlip(axis) {
      const isY = axis === 'y';
      const cb = document.getElementById(isY ? 'ed-ent-flipy' : 'ed-ent-flipx');
      const btn = document.getElementById(isY ? 'ed-ent-flipy-btn' : 'ed-ent-flipx-btn');
      if (!cb) return;
      cb.checked = !cb.checked;
      if (btn) {
        btn.classList.toggle('bg-blue-100', cb.checked);
        btn.classList.toggle('border-blue-400', cb.checked);
        btn.classList.toggle('text-blue-700', cb.checked);
        btn.classList.toggle('font-semibold', cb.checked);
      }
      const rotEl = document.getElementById('ed-ent-rot');
      if (rotEl) {
        const curRot = parseInt(rotEl.value, 10) || 0;
        if (curRot !== 0) rotEl.value = String(normalizeAngle(-curRot));
      }
    }

    function selectModalVisual(opts) {
      const iconEl = document.getElementById('ed-ent-icon');
      const imgEl = document.getElementById('ed-ent-img');
      const svgEl = document.getElementById('ed-ent-custom-svg');
      const badgeEl = document.getElementById('ed-ent-svg-badge');
      if (!iconEl || !imgEl || !svgEl) return;
      iconEl.value = opts.icon || '';
      imgEl.value = opts.imageUrl || '';
      svgEl.value = opts.customSvg || '';
      if (badgeEl) {
        if (opts.customSvg && typeof SVG_REGISTRY !== 'undefined' && SVG_REGISTRY[opts.customSvg]) {
          badgeEl.classList.remove('hidden');
          badgeEl.classList.add('flex');
          const span = badgeEl.querySelector('span');
          if (span) span.innerHTML = `${renderCustomSvgInline(opts.customSvg, 24, 16)} ${escapeHTML(SVG_REGISTRY[opts.customSvg].label)}`;
        } else {
          badgeEl.classList.add('hidden');
          badgeEl.classList.remove('flex');
        }
      }
    }

    function saveEditModal() {
      if (!currentEditTarget) return;
      const { type, id } = currentEditTarget;

      if (type === 'link') {
        const confidencePct = Number(document.getElementById('ed-lnk-confidence').value);
        if (!Number.isFinite(confidencePct) || confidencePct < 0 || confidencePct > 100) {
          return showToast('Mức tin cậy quan hệ phải từ 0 đến 100%.');
        }
        const validFrom = document.getElementById('ed-lnk-from').value;
        const validTo = document.getElementById('ed-lnk-to').value;
        if (validFrom && validTo && validFrom > validTo) {
          return showToast('Ngày bắt đầu hiệu lực không thể sau ngày kết thúc.');
        }
      }

      pushHistory();

      if (type === 'entity') {
        const e = state.entities.find(x => x.id === id);
        if (e) {
          const isBlock = Boolean(document.getElementById('ed-ent-diagram-shape')?.checked);
          e.diagramShape = isBlock;
          if (isBlock) e.type = 'diagram_shape';
          else if (e.type === 'diagram_shape') e.type = 'person_anon';
          e.name = document.getElementById('ed-ent-name').value;
          e.subtitle = document.getElementById('ed-ent-sub').value;
          e.nationality = normalizeNationalityCode(document.getElementById('ed-ent-nationality')?.value || '');
          e.labelHidden = Boolean(document.getElementById('ed-ent-label-hidden')?.checked);
          e.shape = document.getElementById('ed-ent-shape').value;
          e.shapeText = document.getElementById('ed-ent-shape-text').value.trim();
          e.shapeFontFamily = document.getElementById('ed-ent-shape-font')?.value || '';
          e.shapeBold = Boolean(document.getElementById('ed-ent-shape-bold')?.checked);
          e.shapeItalic = Boolean(document.getElementById('ed-ent-shape-italic')?.checked);
          e.shapeUnderline = Boolean(document.getElementById('ed-ent-shape-underline')?.checked);
          e.shapeWrap = Boolean(document.getElementById('ed-ent-shape-wrap')?.checked);
          e.shapeAlign = document.getElementById('ed-ent-shape-align')?.value || 'center';
          const _fs = parseFloat(document.getElementById('ed-ent-shape-fsize')?.value);
          if (Number.isFinite(_fs) && _fs > 0) {
            e.shapeFontSize = Math.max(4, Math.min(200, _fs));
            e.shapeFontRef = Math.min(parseInt(document.getElementById('ed-ent-w').value, 10) || e.width || 74, parseInt(document.getElementById('ed-ent-h').value, 10) || e.height || 74);
          } else { e.shapeFontSize = 0; e.shapeFontRef = 0; }
          e.shapeTextColor = document.getElementById('ed-ent-shape-tcolor')?.value || '';
          e.innerFillColor = document.getElementById('ed-ent-inner-transparent')?.checked ? 'transparent' : (document.getElementById('ed-ent-inner-fill')?.value || 'transparent');
          e.verificationStatus = document.getElementById('ed-ent-confirmed').value;
          e.confirmed = e.verificationStatus === 'confirmed';
          e.aliases = document.getElementById('ed-ent-aliases').value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
          e.identifiers = document.getElementById('ed-ent-identifiers').value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
          e.width = Math.max(40, parseInt(document.getElementById('ed-ent-w').value, 10) || 74);
          e.height = Math.max(40, parseInt(document.getElementById('ed-ent-h').value, 10) || 74);
          e.rotation = normalizeAngle(parseInt(document.getElementById('ed-ent-rot').value, 10) || 0);
          e.flipX = Boolean(document.getElementById('ed-ent-flipx')?.checked);
          e.flipY = Boolean(document.getElementById('ed-ent-flipy')?.checked);
          const rawEntBw = parseFloat(document.getElementById('ed-ent-border-width')?.value);
          e.borderWidth = Number.isFinite(rawEntBw) ? Math.max(0, Math.min(50, rawEntBw)) : (e.borderWidth ?? 3.5);
          const strokeTransparent = Boolean(document.getElementById('ed-ent-stroke-transparent')?.checked);
          e.strokeColor = strokeTransparent ? 'transparent' : document.getElementById('ed-ent-stroke').value;
          const isTransparent = Boolean(document.getElementById('ed-ent-fill-transparent')?.checked);
          const nextFill = isTransparent ? 'transparent' : document.getElementById('ed-ent-fill').value;
          if (e.fillColor !== nextFill) e.customFill = true;
          e.fillColor = nextFill;
          e.labelBorderColor = document.getElementById('ed-ent-lborder').value;
          e.textColor = document.getElementById('ed-ent-text').value;
          if (isBlock && e.shape !== 'custom') {
            e.icon = '';
            e.customSvg = '';
            e.imageUrl = '';
          } else {
            const imgVal = document.getElementById('ed-ent-img').value.trim();
            const svgVal = (document.getElementById('ed-ent-custom-svg')?.value || '').trim();
            const iconVal = document.getElementById('ed-ent-icon').value.trim();
            e.imageUrl = imgVal;
            e.customSvg = imgVal ? '' : (SVG_REGISTRY[svgVal] ? svgVal : '');
            e.icon = (imgVal || e.customSvg) ? '' : iconVal;
          }
        }
      } else if (type === 'link') {
        const l = state.links.find(x => x.id === id);
        if (l) {
          const confidencePct = Number(document.getElementById('ed-lnk-confidence').value);
          l.label = document.getElementById('ed-lnk-label').value;
          l.verificationStatus = document.getElementById('ed-lnk-status').value;
          l.confirmed = l.verificationStatus === 'confirmed';
          l.relationType = document.getElementById('ed-lnk-type').value.trim() || 'unspecified';
          l.labelHidden = Boolean(document.getElementById('ed-lnk-label-hidden')?.checked);
          l.confidence = confidencePct / 100;
          l.validFrom = document.getElementById('ed-lnk-from').value;
          l.validTo = document.getElementById('ed-lnk-to').value;
          l.arrowMode = document.getElementById('ed-lnk-arrow').value;
          { const _rv = document.getElementById('ed-lnk-curved').value; l.route = (_rv === 'straight' || _rv === 'elbow') ? _rv : 'curve'; l.curved = _rv === 'curve' || _rv === 'true'; }
          l.color = document.getElementById('ed-lnk-color').value;
          const rawLnkW = parseFloat(document.getElementById('ed-lnk-width').value);
          l.width = Number.isFinite(rawLnkW) ? Math.max(0.5, Math.min(100, rawLnkW)) : 2.5;
          l.labelAngle = normalizeAngle(parseInt(document.getElementById('ed-lnk-angle').value, 10) || 0);
        }
      } else if (type === 'textbox') {
        const tb = state.textboxes.find(x => x.id === id);
        if (tb) {
          tb.text = document.getElementById('ed-tb-text').value;
          const linkVal = document.getElementById('ed-tb-link').value;
          tb.attachedLinkId = linkVal || null;
          tb.fontFamily = document.getElementById('ed-tb-font')?.value || 'Inter, Arial, sans-serif';
          const rawFs = parseFloat(document.getElementById('ed-tb-fsize')?.value);
          tb.fontSize = Number.isFinite(rawFs) ? Math.max(7, Math.min(96, rawFs)) : (Number(tb.fontSize) || 14);
          tb.textColor = document.getElementById('ed-tb-tcolor')?.value || '#0f172a';
          const isBold = Boolean(document.getElementById('ed-tb-bold')?.checked);
          const isItalic = Boolean(document.getElementById('ed-tb-italic')?.checked);
          const isUnderline = Boolean(document.getElementById('ed-tb-underline')?.checked);
          tb.bold = isBold;
          tb.fontWeight = isBold ? '700' : '400';
          tb.italic = isItalic;
          tb.fontStyle = isItalic ? 'italic' : 'normal';
          tb.underline = isUnderline;
          tb.textDecoration = isUnderline ? 'underline' : 'none';
          const isWrap = Boolean(document.getElementById('ed-tb-wrap')?.checked);
          tb.wrap = isWrap;
          tb.wrapText = isWrap;
          const alignVal = document.getElementById('ed-tb-align')?.value || 'left';
          tb.textAlign = ['left', 'center', 'right', 'justify'].includes(alignVal) ? alignVal : 'left';
          tb.align = tb.textAlign;
          const vAlignVal = document.getElementById('ed-tb-valign')?.value || 'top';
          tb.verticalAlign = ['top', 'middle', 'bottom'].includes(vAlignVal) ? vAlignVal : 'top';
          const rawLh = parseFloat(document.getElementById('ed-tb-lineheight')?.value);
          tb.lineHeight = Number.isFinite(rawLh) ? Math.max(1, Math.min(3, rawLh)) : 1.35;
          const bgTr = Boolean(document.getElementById('ed-tb-bg-transparent')?.checked);
          tb.bgColor = bgTr ? 'transparent' : (document.getElementById('ed-tb-bg')?.value || '#ffffff');
          const borderTr = Boolean(document.getElementById('ed-tb-border-transparent')?.checked);
          tb.borderColor = borderTr ? 'transparent' : (document.getElementById('ed-tb-border')?.value || '#3b82f6');
          const rawTbBw = parseFloat(document.getElementById('ed-tb-border-width')?.value);
          tb.borderWidth = Number.isFinite(rawTbBw) ? Math.max(0, Math.min(50, rawTbBw)) : (tb.borderWidth ?? 1.4);
          tb.rotation = normalizeAngle(parseInt(document.getElementById('ed-tb-rot').value, 10) || 0);
          const rawW = parseFloat(document.getElementById('ed-tb-width')?.value);
          if (Number.isFinite(rawW) && rawW >= 40) tb.width = Math.min(4000, Math.round(rawW));
          const rawH = parseFloat(document.getElementById('ed-tb-height')?.value);
          if (Number.isFinite(rawH) && rawH >= 28) tb.height = Math.min(4000, Math.round(rawH));
        }
      }

      closeEditModal();
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    function closeEditModal() {
      document.getElementById('edit-modal').classList.add('hidden');
      currentEditTarget = null;
    }

    // Local image upload to replace entity emoji
    /* ===== END MODULE: format ===== */
    function triggerEntityImageUpload(entityId, fromModal = false) {
      closeAllMenus();
      pendingImageUploadEntityId = { entityId, fromModal };
      document.getElementById('entity-image-input').click();
    }

    function handleEntityImageUpload(event) {
      const file = event.target.files[0];
      if (!file || !pendingImageUploadEntityId) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        const { entityId, fromModal } = pendingImageUploadEntityId;
        if (fromModal && document.getElementById('ed-ent-img')) {
          selectModalVisual({ imageUrl: dataUrl });
        } else {
          pushHistory();
          const ent = state.entities.find(x => x.id === entityId);
          if (ent) {
            ent.imageUrl = dataUrl;
            ent.customSvg = '';
            ent.icon = '';
            ent.diagramShape = false;
            if (ent.type === 'diagram_shape') ent.type = 'person_anon';
            renderAll();
            scheduleAutosave();
            showToast('Đã cập nhật ảnh đại diện thực thể');
          }
        }
        event.target.value = '';
      };
      reader.readAsDataURL(file);
    }

