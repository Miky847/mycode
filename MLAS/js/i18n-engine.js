// ============================================================================
// js/i18n-engine.js — Engine dịch giao diện động (TreeWalker & MutationObserver)
// ============================================================================

/* ===== MODULE: i18n (v1.1.24.01_v3_9_4: complete dynamic UI translation + safe workbook merge) ===== */
(function(){
  const LS_LANG='anb_lang', LS_DICT='anb_lang_dict';
  const LANGS=['vi','en','lo','th','km','zh','fr','de','pt','es'];
  let dict = Object.assign({}, window.MLAS_I18N_DICT || {});
  const originalText=new WeakMap();
  const originalAttrs=new WeakMap();
  const normLang=x=>LANGS.includes(String(x||'').toLowerCase())?String(x).toLowerCase():'vi';
  try{
    const saved=JSON.parse(localStorage.getItem(LS_DICT)||'null');
    if(saved&&typeof saved==='object'){
      Object.keys(saved).forEach(k=>{dict[k]={...(dict[k]||{}),...(saved[k]||{})};});
    }
  }catch(e){}
  const sortedKeysCache=new Map();
  function getSortedKeys(lang){
    if(!sortedKeysCache.has(lang)){
      sortedKeysCache.set(lang, Object.keys(dict).filter(k=>k&&dict[k]&&dict[k][lang]).sort((a,b)=>b.length-a.length));
    }
    return sortedKeysCache.get(lang);
  }
  const regexCache=new Map();
  function escapeRegExp(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
  function getLangRegex(lang){
    if(!regexCache.has(lang)){
      const keys=getSortedKeys(lang);
      if(!keys.length){regexCache.set(lang,null);return null;}
      regexCache.set(lang,new RegExp(keys.map(escapeRegExp).join('|'),'g'));
    }
    return regexCache.get(lang);
  }
  function translateString(source,lang){
    if(lang==='vi'||!source)return source;
    const rx=getLangRegex(lang);
    if(!rx)return source;
    return source.replace(rx,match=>{
      const entry=dict[match];
      return (entry&&entry[lang]!==undefined&&entry[lang]!=='')?String(entry[lang]):match;
    });
  }
  function isExcluded(node){
    const el=node&&node.parentElement;
    return !!(el&&el.closest('svg,script,style,textarea,input,[contenteditable="true"],#diagram-svg,#context-menu[data-user-content="true"],[data-user-content="true"]'));
  }
  function applyLanguage(lang){
    lang=normLang(lang);
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(isExcluded(node))continue;
      if(!originalText.has(node))originalText.set(node,node.nodeValue);
      const original=originalText.get(node);
      node.nodeValue=translateString(original,lang);
    }
    document.querySelectorAll('[title],[placeholder],[aria-label]').forEach(el=>{
      if(el.closest('svg,#diagram-svg,[data-user-content="true"]'))return;
      let saved=originalAttrs.get(el);
      if(!saved){saved={};['title','placeholder','aria-label'].forEach(a=>{if(el.hasAttribute(a))saved[a]=el.getAttribute(a);});originalAttrs.set(el,saved);}
      ['title','placeholder','aria-label'].forEach(a=>{
        if(saved[a]!==undefined)el.setAttribute(a,translateString(saved[a],lang));
      });
    });
    document.documentElement.lang=lang;
  }
  window.translateAppText=function(text){let l='vi';try{l=normLang(localStorage.getItem(LS_LANG)||'vi');}catch(e){}return translateString(String(text||''),l);};
  window.reapplyActiveLang=function(){let l='vi';try{l=normLang(localStorage.getItem(LS_LANG)||'vi');}catch(e){}if(l!=='vi')applyLanguage(l);};
  window.setAppLanguage=function(lang){
    lang=normLang(lang);
    try{localStorage.setItem(LS_LANG,lang);}catch(e){}
    updateLanguageFlagUI(lang);
    applyLanguage(lang);
    if(typeof renderAll==='function')try{renderAll();}catch(e){}
  };
  window.openHelpDialog=function(){const d=document.getElementById('help-dialog');d.classList.remove('hidden');d.classList.add('flex');if(window.reapplyActiveLang)window.reapplyActiveLang();};
  window.closeHelpDialog=function(){const d=document.getElementById('help-dialog');d.classList.add('hidden');d.classList.remove('flex');};
  window.downloadLanguageWorkbook=function(){
    if(typeof XLSX==='undefined')return showToast('Thư viện XLSX chưa tải (cần internet).');
    const headers=['key','vi',...LANGS.filter(x=>x!=='vi')];
    const rows=[headers].concat(Object.keys(dict).sort((a,b)=>a.localeCompare(b,'vi')).map(k=>[k,k,...LANGS.filter(x=>x!=='vi').map(l=>(dict[k]||{})[l]||'')]));
    const wb=XLSX.utils.book_new();
    const sheet=XLSX.utils.aoa_to_sheet(rows);
    sheet['!cols']=[{wch:52},{wch:52},...headers.slice(2).map(()=>({wch:34}))];
    XLSX.utils.book_append_sheet(wb,sheet,'Translations');
    const readme=XLSX.utils.aoa_to_sheet([
      ['My LinkBoard Analyst Studio (MLAS) – Language workbook'],
      ['Keep the key column unchanged. Edit vi/en/lo/th/km/zh as needed.'],
      ['The six primary languages are Vietnamese (vi), English (en), Lao (lo), Thai (th), Khmer (km), and Simplified Chinese (zh).'],
      ['Optional legacy columns fr/de/pt/es are retained for backward compatibility.'],
      ['Import via ? → Nạp Excel ngôn ngữ. New rows are merged; blank cells do not erase existing translations.']
    ]);
    XLSX.utils.book_append_sheet(wb,readme,'README');
    XLSX.writeFile(wb,'My_LinkBoard_Analyst_Studio_MLAS_Lang.xlsx');
  };
  window.importLanguageWorkbook=function(ev){
    const f=ev.target.files&&ev.target.files[0];if(!f)return;
    if(typeof XLSX==='undefined'){showToast('Thư viện XLSX chưa tải (cần internet).');ev.target.value='';return;}
    const r=new FileReader();
    r.onload=e=>{
      try{
        const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'});
        const ws=wb.Sheets['Translations']||wb.Sheets[wb.SheetNames[0]];
        if(!ws)throw new Error('Không tìm thấy sheet Translations.');
        const rows=XLSX.utils.sheet_to_json(ws,{defval:'',raw:false});
        if(!rows.length)throw new Error('Bảng dịch không có dữ liệu.');
        const headers=Object.keys(rows[0]).map(x=>x.trim().toLowerCase());
        if(!headers.includes('key')&&!headers.includes('vi'))throw new Error('Thiếu cột key hoặc vi.');
        let added=0,updated=0,skipped=0;
        rows.forEach(row=>{
          const normalized={};Object.keys(row).forEach(k=>normalized[String(k).trim().toLowerCase()]=row[k]);
          const key=String(normalized.key||normalized.vi||'').trim();
          if(!key){skipped++;return;}
          const existed=!!dict[key];dict[key]=dict[key]||{};
          LANGS.filter(x=>x!=='vi').forEach(lang=>{
            const value=normalized[lang];
            if(value!==undefined&&value!==null&&String(value).trim()!=='')dict[key][lang]=String(value).trim();
          });
          if(existed)updated++;else added++;
        });
        if(!added&&!updated)throw new Error('Không có dòng dịch hợp lệ.');
        try{localStorage.setItem(LS_DICT,JSON.stringify(dict));}catch(_){showToast('Đã nạp bản dịch nhưng không đủ dung lượng lưu lâu dài.');}
        sortedKeysCache.clear();regexCache.clear();
        let active='vi';try{active=normLang(localStorage.getItem(LS_LANG)||'vi');}catch(_){}
        applyLanguage(active);
        showToast(`Đã hợp nhất ${added} khóa mới, cập nhật ${updated} khóa; bỏ qua ${skipped} dòng trống.`);
      }catch(err){console.error(err);showToast('Không đọc được file Excel ngôn ngữ: '+(err.message||err));}
      ev.target.value='';
    };
    r.onerror=()=>{showToast('Không đọc được file Excel ngôn ngữ.');ev.target.value='';};
    r.readAsArrayBuffer(f);
  };
  const FLAG_SVGS = window.MLAS_FLAG_SVGS || {};
  function updateLanguageFlagUI(lang){const el=document.getElementById('language-flag-current');if(el)el.innerHTML=FLAG_SVGS[lang]||FLAG_SVGS.vi;}
  let timer=null;
  const observer=new MutationObserver(()=>{
    let lang='vi';try{lang=normLang(localStorage.getItem(LS_LANG)||'vi');}catch(e){}
    if(lang==='vi')return;
    if(timer)cancelAnimationFrame(timer);
    timer=requestAnimationFrame(()=>{
      observer.disconnect();
      applyLanguage(lang);
      observer.observe(document.body,{childList:true,subtree:true});
    });
  });
  window.addEventListener('DOMContentLoaded',()=>{
    let lang='vi';try{lang=normLang(localStorage.getItem(LS_LANG)||'vi');}catch(e){}
    updateLanguageFlagUI(lang);
    if(lang!=='vi'){applyLanguage(lang);if(typeof renderAll==='function')try{renderAll();}catch(e){}}
    observer.observe(document.body,{childList:true,subtree:true});
  });
})();
/* ===== END MODULE: i18n ===== */
