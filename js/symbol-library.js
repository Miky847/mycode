// ============================================================================
// js/symbol-library.js — Thư viện biểu tượng, Shape Picker & thanh Thêm nhanh (Favorites)
// ============================================================================

    function shapeLabel(x){
      let lang='vi'; try{ lang=localStorage.getItem('anb_lang')||'vi'; }catch(e){}
      const i=["en", "lo", "th", "km", "zh", "fr", "de", "pt", "es"].indexOf(lang), t=SHAPE_I18N[x[0]];
      return (i>=0 && t && t[i]) ? t[i] : x[1];
    }
    function customShapeChipHTML(tpl){
      const pv = (typeof customShapePreviewSVG === 'function') ? customShapePreviewSVG(tpl, 34, 24) : '<span class="text-xl">⬡</span>';
      return `<div class="shape-chip relative"><button type="button" class="w-full flex flex-col items-center" title="${escapeHTML(symbolLabelText(tpl.name || ''))}" onclick="spawnCustomShape('${tpl.id}')">${pv}<span class="truncate w-full text-center">${escapeHTML(symbolLabelText(tpl.name || ''))}</span></button><button type="button" title="Xóa khỏi thư viện" onclick="event.stopPropagation();deleteCustomShape('${tpl.id}')" class="absolute top-0 right-0.5 text-rose-500 text-[11px] leading-none px-0.5">×</button></div>`;
    }
    function shapeChipHTML(x){
      const pv = SHAPE_PREVIEW_SVG[x[0]];
      return `<button class="shape-chip" title="${escapeHTML(shapeLabel(x))}" onclick="applyLibraryShape('${x[0]}')">${pv || `<span class="text-xl">${x[2]}</span>`}<span class="truncate w-full text-center">${escapeHTML(shapeLabel(x))}</span></button>`;
    }
    let activeSymbolCategory = 'Người';
    function ensureSymbolLibraryMarkup(){
      const host=document.getElementById('symbol-library');
      if(!document.getElementById('symbol-categories') || !document.getElementById('symbol-library-content')) {
        host.innerHTML=`<div class="flex items-center justify-between gap-2 mb-2"><div class="font-bold text-sm">🧩 Thư viện hình dạng, cờ SVG & biểu tượng</div><button onclick="closeSymbolLibrary()" class="px-2 py-1 rounded border">✕</button></div><input id="symbol-search" type="search" placeholder="Tìm cờ (Việt Nam, Lào...), ĐVHD (tê tê, ngà voi, kiểm lâm...), Facebook, hình khối..." class="w-full p-2 rounded-lg border text-xs mb-2" style="background:var(--bg-canvas);border-color:var(--panel-border)" oninput="renderSymbolLibrary()" /><div class="flex flex-wrap gap-1 mb-2" id="symbol-categories"></div><div id="symbol-library-content" class="grid grid-cols-5 gap-1.5"></div><div class="text-[10px] opacity-65 mt-2">Hỗ trợ tìm tiếng Việt có/không dấu & tiếng Anh xuyên toàn bộ danh mục.</div>`;
      }
    }
    function openSymbolLibrary(){ ensureSymbolLibraryMarkup(); document.getElementById('symbol-library').classList.remove('hidden'); renderSymbolLibrary(); const inp=document.getElementById('symbol-search'); if(inp){inp.focus();} }
    function closeSymbolLibrary(){ document.getElementById('symbol-library').classList.add('hidden'); }
    function applyLibraryAction(action) {
      closeSymbolLibrary();
      if (action === 'textbox') quickSpawnTextbox();
    }
    function symbolLabelText(label) {
      return window.translateAppText ? window.translateAppText(String(label || '')) : String(label || '');
    }
    function renderSymbolChipButton(item) {
      const lbl = symbolLabelText(item.label);
      if (item.action) {
        return `<button class="shape-chip" title="${escapeHTML(lbl)}" onclick="applyLibraryAction('${item.action}')"><span class="text-xl leading-none">${item.val}</span><span class="truncate w-full text-center">${escapeHTML(lbl)}</span></button>`;
      }
      if (item.preset) {
        return `<button class="shape-chip" title="${escapeHTML(lbl)}" onclick="applyLibraryPreset('${item.preset}')"><span class="text-xl leading-none">${item.val}</span><span class="truncate w-full text-center">${escapeHTML(lbl)}</span></button>`;
      }
      if (item.svgKey && SVG_REGISTRY[item.svgKey]) {
        const isFlag = item.svgKey.startsWith('flag_');
        return `<button class="shape-chip" title="${escapeHTML(lbl)}" onclick="applyLibrarySvg('${item.svgKey}')">${renderCustomSvgInline(item.svgKey, isFlag ? 30 : 22, isFlag ? 20 : 22)}<span class="truncate w-full text-center">${escapeHTML(lbl)}</span></button>`;
      }
      return `<button class="shape-chip" title="${escapeHTML(lbl)}" onclick="applyLibraryEmoji('${item.val}')"><span class="text-xl leading-none">${item.val}</span><span class="truncate w-full text-center">${escapeHTML(lbl)}</span></button>`;
    }
    function applyLibraryPreset(presetType) {
      const id = state.selection.type === 'entity' ? state.selection.ids[0] : null;
      const cfg = getEntityPresetConfig(presetType);
      if (id) {
        pushHistory();
        const e = state.entities.find(x => x.id === id);
        if (e) {
          e.type = presetType;
          e.icon = cfg.icon;
          e.customSvg = '';
          e.imageUrl = '';
          e.diagramShape = false;
          renderAll();
          scheduleAutosave();
        }
      } else {
        const box = document.getElementById('canvas-container').getBoundingClientRect();
        const pt = clientToCanvas(box.left + box.width / 2, box.top + box.height / 2);
        spawnEntityAt(pt.x, pt.y, presetType);
      }
      closeSymbolLibrary();
    }
    function renderSymbolLibrary(){
      const cats=document.getElementById('symbol-categories'), body=document.getElementById('symbol-library-content'); if(!cats||!body)return;
      const rawQ = (document.getElementById('symbol-search')?.value || '').trim();
      const normQ = typeof qualityNormalize === 'function' ? qualityNormalize(rawQ) : rawQ.toLowerCase();
      cats.innerHTML=Object.keys(SYMBOL_CATALOG).map(c=>`<button onclick="activeSymbolCategory='${c}';renderSymbolLibrary()" class="px-2 py-1 rounded-full border text-[10px] ${!normQ && activeSymbolCategory===c?'bg-blue-600 text-white border-blue-600':''}">${escapeHTML(symbolLabelText(c))}</button>`).join('') + `<button onclick="activeSymbolCategory='Hình dạng';renderSymbolLibrary()" class="px-2 py-1 rounded-full border text-[10px] ${!normQ && activeSymbolCategory==='Hình dạng'?'bg-blue-600 text-white border-blue-600':''}">${escapeHTML(symbolLabelText('Hình dạng'))}</button>` + `<button onclick="activeSymbolCategory='Hình tùy chỉnh';renderSymbolLibrary()" class="px-2 py-1 rounded-full border text-[10px] ${!normQ && activeSymbolCategory==='Hình tùy chỉnh'?'bg-blue-600 text-white border-blue-600':''}">${escapeHTML(symbolLabelText('Hình tùy chỉnh'))}</button>`;

      if (normQ) {
        const matchedShapes = SHAPE_CATALOG.filter(x => {
          const hay = typeof qualityNormalize === 'function' ? qualityNormalize(`${x[1]} ${shapeLabel(x)} ${x[0]} ${x[3] || ''}`) : `${x[1]} ${x[0]}`.toLowerCase();
          return hay.includes(normQ);
        }).map(shapeChipHTML);

        const matchedSymbols = Object.entries(SYMBOL_CATALOG).flatMap(([cat, arr]) =>
          arr.filter(item => {
            const hay = typeof qualityNormalize === 'function'
              ? qualityNormalize(`${cat} ${item.label} ${symbolLabelText(item.label)} ${item.kw || ''} ${item.val || ''}`)
              : `${cat} ${item.label} ${item.kw || ''}`.toLowerCase();
            return hay.includes(normQ);
          }).map(renderSymbolChipButton)
        );

        const matchedCustom = (typeof getCustomShapes === 'function' ? getCustomShapes() : [])
          .filter(t => qualityNormalize(`${t.name || ''} ${symbolLabelText(t.name || '')}`).includes(normQ))
          .map(customShapeChipHTML);
        const combined = [...matchedSymbols, ...matchedShapes, ...matchedCustom];
        body.innerHTML = combined.length
          ? combined.join('')
          : `<div class="col-span-5 text-center text-xs opacity-60 py-4">Không tìm thấy biểu tượng phù hợp với "${escapeHTML(rawQ)}".</div>`;
        return;
      }

      if(activeSymbolCategory==='Hình tùy chỉnh') {
        const customs = (typeof getCustomShapes === 'function') ? getCustomShapes() : [];
        body.innerHTML = customs.length ? customs.map(customShapeChipHTML).join('')
          : `<div class="col-span-5 text-center text-xs opacity-60 py-4">Chưa có hình tự vẽ nào. Dùng công cụ <b>Hình tự do</b> để vẽ, rồi chọn <b>Lưu vào thư viện hình</b> ở thanh ngữ cảnh.</div>`;
      } else if(activeSymbolCategory==='Hình dạng') {
        body.innerHTML=SHAPE_CATALOG.map(shapeChipHTML).join('');
      } else {
        body.innerHTML=(SYMBOL_CATALOG[activeSymbolCategory]||[]).map(renderSymbolChipButton).join('');
      }
      if (window.reapplyActiveLang) window.reapplyActiveLang();
    }
    function applyLibrarySvg(svgKey){
      if (!SVG_REGISTRY[svgKey]) return;
      const id=state.selection.type==='entity'?state.selection.ids[0]:null;
      if(id){
        pushHistory();
        const e=state.entities.find(x=>x.id===id);
        if(e){
          e.customSvg=svgKey; e.icon=''; e.imageUrl=''; e.diagramShape=false;
          if (e.type === 'diagram_shape') e.type = 'person_anon';
          renderAll(); scheduleAutosave();
        }
      } else {
        const box=document.getElementById('canvas-container').getBoundingClientRect();
        const pt=clientToCanvas(box.left+box.width/2,box.top+box.height/2);
        spawnEntityAt(pt.x,pt.y,'person_anon');
        const e=state.entities.find(x=>x.id===state.selection.ids[0]);
        if(e){
          e.customSvg=svgKey; e.icon=''; e.imageUrl='';
          e.name=SVG_REGISTRY[svgKey].label; e.subtitle='';
          renderAll(); scheduleAutosave();
        }
      }
      closeSymbolLibrary();
    }
    function applyLibraryEmoji(emoji){
      const id=state.selection.type==='entity'?state.selection.ids[0]:null;
      if(id){
        pushHistory();
        const e=state.entities.find(x=>x.id===id);
        if(e){
          e.icon=emoji; e.customSvg=''; e.imageUrl=''; e.diagramShape=false;
          if (e.type === 'diagram_shape') e.type = 'person_anon';
          renderAll(); scheduleAutosave();
        }
      } else {
        const box=document.getElementById('canvas-container').getBoundingClientRect();
        const pt=clientToCanvas(box.left+box.width/2,box.top+box.height/2);
        spawnEntityAt(pt.x,pt.y,'person_anon');
        const e=state.entities.find(x=>x.id===state.selection.ids[0]);
        if(e){
          e.icon=emoji; e.customSvg=''; e.imageUrl=''; e.name='Thực thể mới'; e.subtitle='';
          renderAll(); scheduleAutosave();
        }
      }
      closeSymbolLibrary();
    }
    function applyLibraryShape(shape){
      const box=document.getElementById('canvas-container').getBoundingClientRect();
      const pt=clientToCanvas(box.left+box.width/2,box.top+box.height/2);
      spawnEntityAt(pt.x,pt.y,'person_anon');
      const e=state.entities.find(x=>x.id===state.selection.ids[0]);
      if(e){
        e.shape=shape;e.icon='';e.customSvg='';e.imageUrl='';e.diagramShape=true;e.type='diagram_shape';
        e.name='';e.subtitle='';e.shapeText='';const _sz=SHAPE_DEFAULT_SIZE[shape]||[130,76];e.width=_sz[0];e.height=_sz[1];
      }
      renderAll();scheduleAutosave();closeSymbolLibrary();
    }

    /* ===== Shape picker: menu thả "Hình dạng viền" có ô tìm kiếm ===== */
    let _shapePickerEntityId = null;
    function _spNorm(t){ return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d'); }
    function closeShapePicker(){
      const p=document.getElementById('shape-picker'); if(p) p.remove();
      document.removeEventListener('mousedown', _shapePickerOutside, true);
      _shapePickerEntityId=null;
    }
    function _shapePickerOutside(ev){ const p=document.getElementById('shape-picker'); if(p && !p.contains(ev.target)) closeShapePicker(); }
    function openShapePicker(entityId){
      const m=document.getElementById('context-menu').getBoundingClientRect();
      const ax=m.width ? m.left : Math.round(window.innerWidth/2-150), ay=m.width ? m.top : 80;
      closeAllMenus(); closeShapePicker();
      const ent=state.entities.find(e=>e.id===entityId); if(!ent) return;
      _shapePickerEntityId=entityId;
      const p=document.createElement('div'); p.id='shape-picker';
      p.style.cssText='position:fixed;z-index:70;width:300px;max-height:'+Math.min(430,window.innerHeight-16)+'px;display:flex;flex-direction:column;background:var(--panel-bg);color:inherit;border:1px solid var(--panel-border);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.25);padding:8px;left:'+Math.max(8,Math.min(ax,window.innerWidth-308))+'px;top:'+Math.max(8,Math.min(ay,window.innerHeight-Math.min(430,window.innerHeight-16)-8))+'px';
      p.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px"><b style="font-size:12px">⬡ Hình dạng viền</b><button type="button" onclick="closeShapePicker()" style="padding:1px 8px;border:1px solid var(--panel-border);border-radius:6px;font-size:12px">✕</button></div>'
        +'<input id="shape-picker-search" type="search" autocomplete="off" placeholder="Tìm hình dạng... (vd: tam giác, mũi tên)" style="width:100%;padding:8px;border:1px solid var(--panel-border);border-radius:8px;font-size:12px;margin-bottom:8px;background:var(--bg-canvas);color:inherit">'
        +'<div id="shape-picker-list" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;overflow-y:auto"></div>';
      document.body.appendChild(p);
      const inp=document.getElementById('shape-picker-search');
      inp.addEventListener('input', renderShapePickerList);
      inp.addEventListener('keydown', ev=>{
        ev.stopPropagation();
        if(ev.key==='Escape'){ closeShapePicker(); }
        else if(ev.key==='Enter'){ const first=document.querySelector('#shape-picker-list [data-shape]'); if(first) applyShapeToEntity(first.getAttribute('data-shape')); }
      });
      renderShapePickerList();
      document.addEventListener('mousedown', _shapePickerOutside, true);
      setTimeout(()=>inp.focus(),0);
    }
    function renderShapePickerList(){
      const list=document.getElementById('shape-picker-list'); if(!list) return;
      const q=_spNorm((document.getElementById('shape-picker-search')?.value||'').trim());
      const ent=state.entities.find(e=>e.id===_shapePickerEntityId);
      const cur=(ent&&ent.shape)||'circle';
      const items=SHAPE_CATALOG.filter(x=>!q||_spNorm(`${x[1]} ${shapeLabel(x)} ${x[0]} ${x[3]||''}`).includes(q));
      list.innerHTML=items.length ? items.map(x=>{
        const pv=SHAPE_PREVIEW_SVG[x[0]];
        const on=x[0]===cur ? 'border-color:#2563eb;background:rgba(37,99,235,.10);' : '';
        return `<button type="button" class="shape-chip" data-shape="${x[0]}" style="${on}" title="${escapeHTML(shapeLabel(x))}" onclick="applyShapeToEntity('${x[0]}')">${pv||`<span class="text-xl">${x[2]}</span>`}<span class="truncate w-full text-center">${escapeHTML(shapeLabel(x))}</span></button>`;
      }).join('') : '<div style="grid-column:1/-1;text-align:center;font-size:12px;opacity:.6;padding:16px 0">Không tìm thấy hình dạng phù hợp</div>';
      if (window.reapplyActiveLang) window.reapplyActiveLang();
    }
    function applyShapeToEntity(shape){
      const e=state.entities.find(x=>x.id===_shapePickerEntityId); if(!e){ closeShapePicker(); return; }
      pushHistory(); e.shape=shape; closeShapePicker(); renderAll(); scheduleAutosave();
    }

    function getFavoriteTools(){
      try{
        const raw = localStorage.getItem('anb_favorite_tools');
        if (raw === null) return DEFAULT_FAVORITE_TOOLS.map(x => ({ ...x }));
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : DEFAULT_FAVORITE_TOOLS.map(x => ({ ...x }));
      }catch(e){
        return DEFAULT_FAVORITE_TOOLS.map(x => ({ ...x }));
      }
    }
    function saveFavoriteTools(items){localStorage.setItem('anb_favorite_tools',JSON.stringify(items));renderFavoriteTools()}
    function renderFavoriteIconMarkup(item){
      if (item.kind === 'svg' && SVG_REGISTRY[item.value]) return renderCustomSvgInline(item.value, 22, 16);
      if (item.kind === 'customShape') { const tpl = item.template || (typeof getCustomShapes === 'function' ? getCustomShapes().find(t => t.id === item.value) : null); if (tpl && typeof customShapePreviewSVG === 'function') return customShapePreviewSVG(tpl, 22, 16); }
      return `<span class="text-lg">${escapeHTML(item.icon || '⭐')}</span>`;
    }
    
	function renderFavoriteTools(){
      const el=document.getElementById('favorite-tools');
      if(!el)return;
      el.innerHTML=getFavoriteTools().map((item,i)=>`<button onclick="spawnFavoriteTool(${i})" title="${escapeHTML(symbolLabelText(item.label))}" class="w-10 h-10 rounded-xl border flex flex-col items-center justify-center hover:border-blue-500 shrink-0" style="border-color:var(--panel-border)">${renderFavoriteIconMarkup(item)}<span class="text-[8px] truncate max-w-[36px]">${escapeHTML(symbolLabelText(item.label))}</span></button>`).join('');
      if(typeof applyQuickDockLayout==='function')try{applyQuickDockLayout();}catch(_){}
      if(window.reapplyActiveLang)window.reapplyActiveLang();
    }
	
    
	
	/* ===== Thanh Thêm nhanh thả nổi: kéo di chuyển, đổi kích thước, bố cục dọc/ngang/lưới/tự động ===== */
    let _qdCfg = null;
    function qdCfgGet() {
      if (!_qdCfg) {
        try { _qdCfg = JSON.parse(localStorage.getItem('anb_quickdock_cfg') || 'null'); } catch (e) { _qdCfg = null; }
        if (!_qdCfg || typeof _qdCfg !== 'object') _qdCfg = { mode: 'v', floating: false };
      }
      return _qdCfg;
    }
    function qdSave() { try { localStorage.setItem('anb_quickdock_cfg', JSON.stringify(_qdCfg)); } catch (e) {} }
    function qdWrapRect(aside) {
      const wrap = aside && aside.offsetParent;
      return wrap ? wrap.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    }
    function qdClamp() {
      const aside = document.getElementById('quick-dock'); if (!aside) return;
      const cfg = qdCfgGet(); const wr = qdWrapRect(aside);
      cfg.w = Math.max(52, Math.min(Number(cfg.w) || 64, Math.max(64, wr.width)));
      cfg.h = Math.max(80, Math.min(Number(cfg.h) || 320, Math.max(100, wr.height)));
      cfg.x = Math.max(-cfg.w + 56, Math.min(Number(cfg.x) || 8, wr.width - 48));
      cfg.y = Math.max(0, Math.min(Number(cfg.y) || 8, wr.height - 32));
    }
    function applyQuickDockLayout() {
      const aside = document.getElementById('quick-dock'), tools = document.getElementById('favorite-tools');
      if (!aside || !tools) return;
      const cfg = qdCfgGet();
      aside.classList.toggle('floating', !!cfg.floating);
      if (cfg.floating) {
        qdClamp();
        aside.style.left = cfg.x + 'px'; aside.style.top = cfg.y + 'px';
        aside.style.width = cfg.w + 'px'; aside.style.height = cfg.h + 'px';
        aside.style.overflow = 'hidden';
      } else {
        aside.style.left = aside.style.top = aside.style.width = aside.style.height = '';
        aside.style.overflow = '';
      }
      let mode = cfg.mode || 'v';
      if (mode === 'auto') {
        if (cfg.floating) {
          const w = aside.offsetWidth || cfg.w || 200, h = aside.offsetHeight || cfg.h || 300;
          mode = h > w * 1.6 ? 'v' : (w > h * 1.6 ? 'h' : 'grid');
        } else mode = 'v';
      }
      tools.style.flex = '1 1 auto'; tools.style.minHeight = '0'; tools.style.minWidth = '0'; tools.style.width = '100%';
      tools.style.justifyContent = 'flex-start';
      if (mode === 'h') {
        tools.style.display = 'flex'; tools.style.flexDirection = 'row'; tools.style.flexWrap = 'nowrap';
        tools.style.alignItems = 'flex-start'; tools.style.overflowX = 'auto'; tools.style.overflowY = 'hidden'; tools.style.gridTemplateColumns = '';
      } else if (mode === 'grid') {
        const cols = Math.max(1, Math.min(10, Math.floor(((aside.offsetWidth || cfg.w || 64) - 14) / 48) || 1));
        tools.style.display = 'grid'; tools.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(40px, 1fr))';
        tools.style.justifyItems = 'center'; tools.style.alignContent = 'flex-start';
        tools.style.overflowY = 'auto'; tools.style.overflowX = 'hidden'; tools.style.flexDirection = '';
      } else {
        tools.style.display = 'flex'; tools.style.flexDirection = 'column'; tools.style.flexWrap = 'nowrap';
        tools.style.alignItems = 'center'; tools.style.overflowY = 'auto'; tools.style.overflowX = 'hidden'; tools.style.gridTemplateColumns = '';
      }
      document.querySelectorAll('#quick-dock [data-qd-mode]').forEach(b => b.classList.toggle('qd-active', b.dataset.qdMode === (cfg.mode || 'v')));
    }
    function setQuickDockMode(m) {
      const cfg = qdCfgGet(); cfg.mode = m;
      const aside = document.getElementById('quick-dock');
      if (!cfg.floating && m !== 'v' && aside) {
        const wr = qdWrapRect(aside);
        cfg.floating = true; cfg.x = 8; cfg.y = 56;
        cfg.w = m === 'h' ? Math.min(470, Math.max(180, wr.width - 16)) : Math.min(300, Math.max(160, wr.width - 16));
        cfg.h = m === 'h' ? 124 : Math.min(360, Math.max(160, wr.height - 80));
      }
      qdSave(); applyQuickDockLayout();
    }
    function resetQuickDock() {
      const cfg = qdCfgGet();
      cfg.mode = 'v'; cfg.floating = false; delete cfg.x; delete cfg.y; delete cfg.w; delete cfg.h;
      qdSave(); applyQuickDockLayout();
      showToast('Đã đưa thanh Thêm nhanh về vị trí mặc định bên trái.');
    }
    function qdFloatify(aside) {
      const cfg = qdCfgGet();
      if (cfg.floating) return;
      const r = aside.getBoundingClientRect(), wr = qdWrapRect(aside);
      cfg.floating = true; cfg.x = Math.round(r.left - wr.left); cfg.y = Math.round(r.top - wr.top);
      cfg.w = Math.max(64, Math.round(r.width)); cfg.h = Math.max(140, Math.round(r.height));
      qdSave(); applyQuickDockLayout();
    }
    let _qdDrag = null, _qdInitDone = false;
    function initQuickDock() {
      if (_qdInitDone) return; _qdInitDone = true;
      const aside = document.getElementById('quick-dock'), bar = document.getElementById('quick-dock-bar'), handle = document.getElementById('quick-dock-resize');
      applyQuickDockLayout();
      if (!aside || !bar) return;
      bar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        qdFloatify(aside);
        const cfg = qdCfgGet();
        _qdDrag = { type: 'move', sx: e.clientX, sy: e.clientY, x: cfg.x, y: cfg.y };
        e.preventDefault();
      });
      if (handle) handle.addEventListener('pointerdown', (e) => {
        const cfg = qdCfgGet();
        _qdDrag = { type: 'resize', sx: e.clientX, sy: e.clientY, w: cfg.w, h: cfg.h };
        e.preventDefault(); e.stopPropagation();
      });
      window.addEventListener('pointermove', (e) => {
        if (!_qdDrag) return;
        const cfg = qdCfgGet();
        if (_qdDrag.type === 'move') {
          cfg.x = Math.round(_qdDrag.x + (e.clientX - _qdDrag.sx));
          cfg.y = Math.round(_qdDrag.y + (e.clientY - _qdDrag.sy));
          qdClamp();
          aside.style.left = cfg.x + 'px'; aside.style.top = cfg.y + 'px';
        } else {
          cfg.w = Math.round(_qdDrag.w + (e.clientX - _qdDrag.sx));
          cfg.h = Math.round(_qdDrag.h + (e.clientY - _qdDrag.sy));
          qdClamp();
          aside.style.width = cfg.w + 'px'; aside.style.height = cfg.h + 'px';
          applyQuickDockLayout();
        }
      });
      window.addEventListener('pointerup', () => {
        if (!_qdDrag) return;
        _qdDrag = null; qdSave(); applyQuickDockLayout();
      });
      window.addEventListener('resize', () => { if (qdCfgGet().floating) { qdClamp(); applyQuickDockLayout(); } });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initQuickDock);
    else initQuickDock();

function spawnFavoriteTool(i){const item=getFavoriteTools()[i];if(!item)return;state.activeFavoritePlacement=item;state.tool='place-favorite';document.getElementById('favorite-placement-label').textContent=`📌 Đang đặt: ${symbolLabelText(item.label)} — nhấp nhiều vị trí để tạo bản sao` ;document.getElementById('favorite-placement-banner').classList.remove('hidden');document.getElementById('favorite-placement-banner').classList.add('flex');document.getElementById('diagram-svg').style.cursor='crosshair';document.querySelectorAll('.tool-btn').forEach(b=>b.classList.remove('active','bg-blue-600','text-white','shadow-sm'));showToast('Chế độ đặt mục đã ghim: nhấp lên sơ đồ để tạo bản sao; Esc để thoát.');}
    function cancelFavoritePlacement(){if(!state.activeFavoritePlacement && state.tool!=='place-favorite')return;state.activeFavoritePlacement=null;if(state.tool==='place-favorite')setTool('select');document.getElementById('diagram-svg').style.cursor='';document.getElementById('favorite-placement-banner')?.classList.add('hidden');document.getElementById('favorite-placement-banner')?.classList.remove('flex');} 
    function placeFavoriteAt(x,y,item){
      if(item.kind==='action'){ if(item.value==='textbox') spawnTextboxAt(x,y); return; }
      spawnEntityAt(x,y,item.kind==='preset'?item.value:'person_anon');
      const e=state.entities.find(v=>v.id===state.selection.ids[0]); if(!e)return;
      if(item.kind==='customShape'){ const tpl=item.template||(typeof getCustomShapes==='function'?getCustomShapes().find(t=>t.id===item.value):null); if(tpl&&typeof applyCustomShapeTemplate==='function')applyCustomShapeTemplate(e,tpl,false); }
      else if(item.kind==='shape'){e.shape=item.value;e.icon='';e.customSvg='';e.imageUrl='';e.diagramShape=true;e.type='diagram_shape';e.name='';e.subtitle='';e.shapeText='';const _sz=SHAPE_DEFAULT_SIZE[item.value]||[130,76];e.width=_sz[0];e.height=_sz[1];}
      else if(item.kind==='svg'){e.customSvg=item.value;e.icon='';e.imageUrl='';e.name=item.label;e.subtitle='';}
      else if(item.kind==='emoji'){e.icon=item.value;e.customSvg='';e.imageUrl='';e.name=item.label;e.subtitle='';}
      renderAll();scheduleAutosave();
    }
	
	function manageFavoriteTools(){
      const existing=getFavoriteTools();
      const presetChoices = [
        { kind: 'preset', value: 'person_anon', icon: '👤', label: 'Ẩn danh' },
        { kind: 'preset', value: 'person_male', icon: '👨', label: 'Nam' },
        { kind: 'preset', value: 'person_female', icon: '👩', label: 'Nữ' },
        { kind: 'preset', value: 'phone', icon: '📱', label: 'Điện thoại' },
        { kind: 'preset', value: 'vehicle', icon: '🚗', label: 'Phương tiện' },
        { kind: 'preset', value: 'location', icon: '📍', label: 'Địa điểm' },
        { kind: 'preset', value: 'org', icon: '🏢', label: 'Tổ chức' },
        { kind: 'preset', value: 'bank', icon: '💳', label: 'Tài khoản NH' }
      ];
      const choices=[
        ...presetChoices,
        ...SHAPE_CATALOG.map(x=>({kind:'shape',value:x[0],icon:x[2],label:x[1],_searchExtra:shapeLabel(x)+' '+(x[3]||'')})),
        ...Object.entries(SYMBOL_CATALOG).flatMap(([cat,arr])=>arr.filter(item=>!item.preset).map(item=>item.action
          ? ({kind:'action',value:item.action,icon:item.val,label:item.label})
          : item.svgKey
          ? ({kind:'svg',value:item.svgKey,icon:'',label:item.label})
          : ({kind:'emoji',value:item.val,icon:item.val,label:item.label})
        )),
        ...(typeof getCustomShapes==='function'?getCustomShapes().map(t=>({kind:'customShape',value:t.id,icon:'',label:t.name||'Hình tùy chỉnh',template:{points:t.points,width:t.width,height:t.height,fillColor:t.fillColor,strokeColor:t.strokeColor,borderWidth:t.borderWidth,shapeText:t.shapeText,textColor:t.textColor,smooth:t.smooth,imageUrl:t.imageUrl,icon:t.icon}})):[])
      ];
      const menu=choices.map((x,i)=>{
        const trLabel = window.translateAppText ? window.translateAppText(x.label) : x.label;
        const searchStr = `${x.label} ${trLabel} ${x._searchExtra || ''} ${x.value} ${x.icon}`.toLowerCase();
        return `<button data-fav-choice="1" data-fav-search="${escapeHTML(searchStr)}" class="ctx-item" onclick="toggleFavoriteTool(${i})"><span class="inline-flex items-center gap-1.5">${x.kind==='svg'?renderCustomSvgInline(x.value,20,14):x.kind==='customShape'&&typeof customShapePreviewSVG==='function'?customShapePreviewSVG(x.template||x,20,14):escapeHTML(x.icon)} ${escapeHTML(symbolLabelText(x.label))}</span><span>${existing.some(y=>y.kind===x.kind&&y.value===x.value)?'✓ Đã ghim':'＋ Ghim'}</span></button>`;
      }).join('');
      const pinned=existing.map((x,i)=>`<div class="flex items-center gap-1 border rounded-lg px-2 py-1" style="border-color:var(--panel-border)"><span class="flex-1 text-xs inline-flex items-center gap-1.5">${x.kind==='svg'?renderCustomSvgInline(x.value,20,14):x.kind==='customShape'&&typeof customShapePreviewSVG==='function'?customShapePreviewSVG(x.template||x,20,14):escapeHTML(x.icon)} ${escapeHTML(symbolLabelText(x.label))}</span><button class="px-2 py-1 border rounded" onclick="moveFavoriteTool(${i},-1)" title="Lên">↑</button><button class="px-2 py-1 border rounded" onclick="moveFavoriteTool(${i},1)" title="Xuống">↓</button><button class="px-2 py-1 border rounded text-rose-600" onclick="removeFavoriteTool(${i})">×</button></div>`).join('');
      const host=document.getElementById('symbol-library');host.classList.remove('hidden');host.innerHTML=`<div class="flex justify-between mb-2"><b>⚙️ Tùy chỉnh thanh công cụ nhanh</b><button onclick="closeSymbolLibrary()">✕</button></div><div class="text-xs opacity-70 mb-2">Tìm kiếm biểu tượng, chọn để ghim/bỏ ghim; sắp xếp các mục đã ghim bằng ↑ ↓. Tối đa 16 mục.</div><div class="space-y-1 mb-3">${pinned||'<div class="text-xs opacity-60">Chưa ghim mục nào.</div>'}</div><input id="favorite-search" type="search" placeholder="Tìm nhanh biểu tượng cần ghim..." oninput="filterFavoriteChoices(this.value)" class="w-full p-2 rounded-lg border text-xs mb-2" style="background:var(--bg-canvas);border-color:var(--panel-border)"/><div class="border-t pt-2 max-h-64 overflow-auto" style="border-color:var(--panel-border)">${menu}</div><div class="flex justify-between mt-2"><button class="px-3 py-1 border rounded text-xs" onclick="resetFavoriteTools()">↺ Khôi phục mặc định</button><button class="px-3 py-1 border rounded" onclick="closeSymbolLibrary()">Xong</button></div>`;
      window._anbFavoriteChoices=choices.map(({_searchExtra, ...rest}) => rest);
      if(window.reapplyActiveLang)window.reapplyActiveLang();
    }
	
	
	
    function filterFavoriteChoices(query){const q=String(query||'').toLocaleLowerCase();document.querySelectorAll('[data-fav-choice="1"]').forEach(el=>{el.style.display=el.dataset.favSearch.includes(q)?'flex':'none';});}
    function resetFavoriteTools(){try{localStorage.removeItem('anb_favorite_tools');}catch(e){}renderFavoriteTools();manageFavoriteTools();showToast('Đã khôi phục thanh Thêm nhanh về mặc định.');}
    function moveFavoriteTool(i,delta){const a=getFavoriteTools(),j=i+delta;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];saveFavoriteTools(a);manageFavoriteTools()}
    function removeFavoriteTool(i){const a=getFavoriteTools();a.splice(i,1);saveFavoriteTools(a);manageFavoriteTools()}
    function toggleFavoriteTool(i){const x=window._anbFavoriteChoices?.[i];if(!x)return;let a=getFavoriteTools();const at=a.findIndex(y=>y.kind===x.kind&&y.value===x.value);if(at>=0)a.splice(at,1);else if(a.length<16)a.push(x);else showToast('Thanh nhanh tối đa 16 mục.');saveFavoriteTools(a);manageFavoriteTools()}

