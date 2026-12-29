// ============================================================================
// js/analysis-report.js — Analytical Workbench, kiểm tra chất lượng dữ liệu & xuất báo cáo
// ============================================================================

    /* ===== MODULE: analysis ===== */
    function analyzeNetworkStructure(entities, links) {
      const ids = (entities||[]).map(e=>e.id);
      const adj = new Map(ids.map(id=>[id,new Set()]));
      (links||[]).forEach(l=>{ if(adj.has(l.source)&&adj.has(l.target)&&l.source!==l.target){adj.get(l.source).add(l.target);adj.get(l.target).add(l.source);} });
      const visited = new Set(), components=[];
      for(const id of ids){ if(visited.has(id)) continue; const stack=[id], comp=[]; visited.add(id); while(stack.length){const u=stack.pop();comp.push(u);for(const v of adj.get(u)||[]){if(!visited.has(v)){visited.add(v);stack.push(v);}}} components.push(comp); }
      let time=0; const disc=new Map(), low=new Map(), parent=new Map(), bridges=new Set();
      function dfs(u){disc.set(u,++time);low.set(u,time);let children=0;for(const v of adj.get(u)||[]){if(!disc.has(v)){parent.set(v,u);children++;dfs(v);low.set(u,Math.min(low.get(u),low.get(v)));if(!parent.has(u)&&children>1)bridges.add(u);if(parent.has(u)&&low.get(v)>=disc.get(u))bridges.add(u);}else if(parent.get(u)!==v){low.set(u,Math.min(low.get(u),disc.get(v)));}}}
      ids.forEach(id=>{if(!disc.has(id))dfs(id);});
      const degree=ids.map(id=>({id,degree:adj.get(id)?.size||0})).sort((a,b)=>b.degree-a.degree);
      return {components, articulationIds:[...bridges], degree};
    }
    function renderNetworkStructure(){
      const box=document.getElementById('an-network-result'); if(!box)return;
      const result=analyzeNetworkStructure(state.entities,state.links);
      const names=new Map(state.entities.map(e=>[e.id,e.name||e.id]));
      const bridges=result.articulationIds.map(id=>`<li>${escapeHTML(names.get(id)||id)} <span class="opacity-60">(${(state.links||[]).filter(l=>l.source===id||l.target===id).length} quan hệ)</span></li>`).join('')||'<li>Không phát hiện thực thể cầu nối theo tiêu chí cấu trúc này.</li>';
      const comps=result.components.map((c,i)=>`<li><b>Cụm ${i+1}</b> · ${c.length} thực thể: ${c.map(id=>escapeHTML(names.get(id)||id)).join(', ')}</li>`).join('')||'<li>Chưa có thực thể.</li>';
      const top=result.degree.slice(0,5).filter(x=>x.degree>0).map(x=>`<li>${escapeHTML(names.get(x.id)||x.id)} · ${x.degree} kết nối</li>`).join('')||'<li>Chưa có kết nối.</li>';
      box.innerHTML=`<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3"><div class="p-2 rounded border"><b>${result.components.length}</b><div class="opacity-70">Cụm liên thông</div></div><div class="p-2 rounded border"><b>${result.articulationIds.length}</b><div class="opacity-70">Thực thể cầu nối</div></div><div class="p-2 rounded border"><b>${state.entities.length}</b><div class="opacity-70">Tổng thực thể</div></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><b>Thực thể cầu nối</b><ul class="list-disc pl-5 mt-1">${bridges}</ul></div><div><b>Thực thể có nhiều kết nối nhất</b><ul class="list-disc pl-5 mt-1">${top}</ul></div></div><div class="mt-3"><b>Các cụm liên thông</b><ul class="list-disc pl-5 mt-1">${comps}</ul></div>`;
    }

    // Analytical Workbench (0.4.0)
    let analysisEvidenceFilter = 'all';
    function openAnalysisStudio() {
      renderSessionAuditTrail();
      closeAllMenus();
      const linkSel=document.getElementById('an-link'), fromSel=document.getElementById('an-path-from'), toSel=document.getElementById('an-path-to');
      const selected=state.selection?.ids?.[0];
      linkSel.innerHTML=(state.links||[]).map(l=>{const a=state.entities.find(e=>e.id===l.source)?.name||l.source,b=state.entities.find(e=>e.id===l.target)?.name||l.target;return `<option value="${escapeHTML(l.id)}" ${selected===l.id?'selected':''}>${escapeHTML(a)} → ${escapeHTML(b)} · ${escapeHTML(l.label||l.relationType||'Quan hệ')}</option>`}).join('') || '<option value="">Chưa có quan hệ</option>';
      const opts=(state.entities||[]).map(e=>`<option value="${escapeHTML(e.id)}">${escapeHTML(e.name||e.id)}</option>`).join('');
      fromSel.innerHTML=opts; toSel.innerHTML=opts;
      if(state.entities.length>1 && fromSel.options.length>1) toSel.selectedIndex=1;
      analysisEvidenceFilter='all';
      document.getElementById('analysis-modal').classList.remove('hidden');
      renderLinkAssessment(); renderAnalysisTimeline(); renderHypotheses(); renderEvidenceMatrix();
    }
    function closeAnalysisStudio(){document.getElementById('analysis-modal').classList.add('hidden');}
    function getEvidenceForTarget(type,id){return (state.evidence||[]).filter(ev=>ev.targetType===type&&ev.targetId===id);}
    function evidenceWeight(ev){const src=(state.sources||[]).find(x=>x.id===ev.sourceId)||{};const gradeFactors={A:1,B:0.8,C:0.6,D:0.4,E:0.2,F:0};const g=(typeof getSourceAdmiraltyGrade==='function')?getSourceAdmiraltyGrade(src):'F';const reliability=gradeFactors[g]??0;const confidence=(ev.confidence===null||ev.confidence===undefined)?((typeof admiraltyConfidenceFromInfoGrade==='function')?(admiraltyConfidenceFromInfoGrade((typeof getEvidenceInfoGrade==='function')?getEvidenceInfoGrade(ev):6)??0):0):Math.max(0,Math.min(1,Number(ev.confidence)||0));return reliability*confidence;}
    function renderLinkAssessment(){
      const id=document.getElementById('an-link')?.value; const link=(state.links||[]).find(x=>x.id===id); const box=document.getElementById('an-assessment');
      if(!link){box.textContent='Chưa có quan hệ để phân tích.';document.getElementById('an-evidence-list').innerHTML='';return;}
      const evs=getEvidenceForTarget('link',id);let sup=0,ref=0,ctx=0,sw=0,rw=0;
      evs.forEach(ev=>{const w=evidenceWeight(ev);if(ev.stance==='supports'){sup++;sw+=w;}else if(ev.stance==='refutes'){ref++;rw+=w;}else ctx++;});
      const total=sw+rw, balance=total?Math.round(((sw-rw)/total)*100):null;
      const status=({unverified:'Chưa xác minh',suspected:'Nghi vấn',confirmed:'Đã xác minh',disproved:'Đã bác bỏ'})[link.verificationStatus]||'Chưa phân loại';
      box.innerHTML=`<div class="grid grid-cols-2 sm:grid-cols-4 gap-2"><div><div class="opacity-60">Trạng thái ghi nhận</div><b>${escapeHTML(status)}</b></div><div><div class="opacity-60">Ủng hộ</div><b>${sup} · trọng số ${sw.toFixed(2)}</b></div><div><div class="opacity-60">Phản bác</div><b>${ref} · trọng số ${rw.toFixed(2)}</b></div><div><div class="opacity-60">Bối cảnh</div><b>${ctx}</b></div></div><div class="mt-3 font-semibold">Chỉ số cân bằng chứng cứ: ${balance===null?'Chưa đủ dữ liệu':(balance>0?'+':'')+balance+'/100'}</div><p class="mt-1 opacity-70">Cách tính: (tổng trọng số ủng hộ − tổng trọng số phản bác) / tổng hai nhóm × 100. Trọng số từng chứng cứ = hệ số độ tin cậy nguồn Admiralty (A=1, B=0,8, C=0,6, D=0,4, E=0,2, F=0) × mức tin cậy chứng cứ. Không tính chứng cứ bối cảnh. Đây là chỉ số mô tả, không phải xác suất đúng/sai.</p><p class="mt-1 opacity-70">Mức tin cậy khai báo của quan hệ: ${Math.round(Math.max(0,Math.min(1,Number(link.confidence)||0))*100)}% · Hiệu lực: ${escapeHTML(link.validFrom||'Chưa rõ')} → ${escapeHTML(link.validTo||'Chưa rõ')}</p>`;
      renderAnalysisEvidence();
    }
    function filterAnalysisEvidence(filter){analysisEvidenceFilter=filter;renderAnalysisEvidence();}
    function renderAnalysisEvidence(){
      const id=document.getElementById('an-link')?.value, box=document.getElementById('an-evidence-list');if(!box)return;
      let evs=getEvidenceForTarget('link',id);if(analysisEvidenceFilter!=='all')evs=evs.filter(e=>e.stance===analysisEvidenceFilter);
      if(!evs.length){box.innerHTML='<div class="opacity-60 p-2">Không có chứng cứ thuộc bộ lọc này.</div>';return;}
      box.innerHTML=evs.map(ev=>{const src=(state.sources||[]).find(s=>s.id===ev.sourceId)||{};const label=ev.stance==='supports'?'Ủng hộ':ev.stance==='refutes'?'Phản bác':'Bối cảnh';return `<article class="border rounded-lg p-3" style="border-color:var(--panel-border)"><div class="flex justify-between gap-2"><b>${escapeHTML(src.title||'Nguồn không tên')}</b><span>${label} · ${typeof getAdmiraltyCode==='function'?getAdmiraltyCode(src,ev):''} · ${ev.confidence==null?'Không thể đánh giá':Math.round(Number(ev.confidence)*100)+'%'}</span></div><div class="opacity-65 mt-1">${escapeHTML(src.publisher||'Không rõ tác giả')} · nguồn ${typeof getSourceAdmiraltyGrade==='function'?getSourceAdmiraltyGrade(src):'F'} · trọng số ${evidenceWeight(ev).toFixed(2)}</div><p class="mt-2 whitespace-pre-wrap">${escapeHTML(ev.note||'')}</p>${src.publishedAt?`<div class="mt-1 opacity-60">Công bố: ${escapeHTML(src.publishedAt)}</div>`:''}</article>`}).join('');
    }
    function runPathAnalysis(){
      const start=document.getElementById('an-path-from').value,end=document.getElementById('an-path-to').value, directed=document.getElementById('an-path-directed').checked,box=document.getElementById('an-path-result');
      if(!start||!end||start===end){box.textContent='Hãy chọn hai thực thể khác nhau.';return;}
      const queue=[[start,[]]], visited=new Set([start]);let found=null;
      while(queue.length){const [node,path]=queue.shift();if(node===end){found=path;break;}for(const l of state.links||[]){let next=null;if(l.source===node && (directed ? (l.arrowMode||'right')!=='left' : true))next=l.target;else if(l.target===node && (!directed || l.arrowMode==='left'||l.arrowMode==='both'||l.arrowMode==='none'))next=l.source;if(next&&!visited.has(next)){visited.add(next);queue.push([next,[...path,l]]);}}}
      if(!found){box.innerHTML='<b>Không tìm thấy đường liên kết</b><p class="mt-1 opacity-70">Không có đường đi phù hợp với chế độ chiều mũi tên đang chọn.</p>';return;}
      const names=id=>state.entities.find(e=>e.id===id)?.name||id;let html=`<div class="font-semibold">Tìm thấy đường đi ngắn nhất · ${found.length} bước</div><ol class="list-decimal ml-5 mt-2 space-y-1">`;let current=start;found.forEach(l=>{const forward=l.source===current;const next=forward?l.target:l.source;html+=`<li><b>${escapeHTML(names(current))}</b> — <span class="text-violet-600">${escapeHTML(l.label||l.relationType||'liên kết')}</span> → <b>${escapeHTML(names(next))}</b><span class="opacity-60"> · ${escapeHTML(l.verificationStatus||'chưa phân loại')}</span></li>`;current=next;});box.innerHTML=html+'</ol><p class="mt-2 opacity-65">Thuật toán BFS tìm đường ít quan hệ nhất; không đánh giá chất lượng hoặc độ tin cậy của đường đi.</p>';
    }
    function renderAnalysisTimeline(){
      const box=document.getElementById('an-timeline');if(!box)return;const items=[];
      (state.links||[]).forEach(l=>{const a=state.entities.find(e=>e.id===l.source)?.name||l.source,b=state.entities.find(e=>e.id===l.target)?.name||l.target;const title=`Quan hệ: ${a} → ${b} (${l.label||l.relationType||'không nhãn'})`;if(l.validFrom)items.push({date:l.validFrom,title,detail:'Bắt đầu hiệu lực'});if(l.validTo)items.push({date:l.validTo,title,detail:'Kết thúc hiệu lực'});if(!l.validFrom&&!l.validTo)items.push({date:'',title,detail:'Chưa ghi nhận khoảng hiệu lực'});});
      (state.evidence||[]).forEach(ev=>{const src=(state.sources||[]).find(x=>x.id===ev.sourceId)||{};const target=ev.targetType==='entity'?state.entities.find(x=>x.id===ev.targetId):state.links.find(x=>x.id===ev.targetId);const name=ev.targetType==='entity'?(target?.name||ev.targetId):(target?.label||ev.targetId);const stance=ev.stance==='supports'?'Ủng hộ':ev.stance==='refutes'?'Phản bác':'Bối cảnh';items.push({date:src.publishedAt||'',title:`Chứng cứ ${stance}: ${src.title||'Nguồn không tên'}`,detail:`Đối tượng: ${name} · Ngày thu thập: ${(ev.collectedAt||'').slice(0,10)||'Chưa rõ'}`});});
      items.sort((a,b)=>a.date&&b.date?a.date.localeCompare(b.date):a.date?-1:b.date?1:0);
      if(!items.length){box.innerHTML='<div class="opacity-60">Chưa có dữ liệu thời gian.</div>';return;}
      box.innerHTML=items.map(it=>`<div class="flex gap-3 border-l-2 pl-3 py-1" style="border-color:var(--accent)"><div class="w-24 shrink-0 font-mono opacity-70">${escapeHTML(it.date||'Chưa rõ ngày')}</div><div><b>${escapeHTML(it.title)}</b><div class="opacity-65 mt-0.5">${escapeHTML(it.detail)}</div></div></div>`).join('');
    }

    // Hypothesis workspace (0.6.0): explicit evidence mapping, conflict flags, no truth scoring.
    function addHypothesis(){
      const title=document.getElementById('hyp-title').value.trim(); if(!title){showToast('Hãy nhập tên giả thuyết.');return;}
      if(_hypEditingId){commitHypothesisEdit(title);return;}
      pushHistory(); state.hypotheses=state.hypotheses||[];
      state.hypotheses.push({id:'hyp_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),title,description:document.getElementById('hyp-description').value.trim(),status:document.getElementById('hyp-status').value,evidenceLinks:[],createdAt:new Date().toISOString()});
      document.getElementById('hyp-title').value='';document.getElementById('hyp-description').value='';renderHypotheses();scheduleAutosave();showToast('Đã tạo giả thuyết.');
    }
    function deleteHypothesis(id){id=decodeURIComponent(id);if(_hypEditingId===id)cancelHypothesisEdit();pushHistory();state.hypotheses=(state.hypotheses||[]).filter(h=>h.id!==id);renderHypotheses();scheduleAutosave();}

    // Sửa giả thuyết (tên, mô tả, trạng thái); chứng cứ đã gắn được giữ nguyên
    let _hypEditingId = null;
    function updateHypothesisEditUI(){
      const save=document.getElementById('hyp-save-btn'),cancel=document.getElementById('hyp-cancel-btn');
      if(save)save.textContent=_hypEditingId?'💾 Cập nhật giả thuyết':'+ Tạo giả thuyết';
      if(cancel)cancel.classList.toggle('hidden',!_hypEditingId);
    }
    function startEditHypothesis(encodedId){
      const id=decodeURIComponent(encodedId),h=(state.hypotheses||[]).find(x=>x.id===id);if(!h)return;
      _hypEditingId=id;
      document.getElementById('hyp-title').value=h.title||'';document.getElementById('hyp-description').value=h.description||'';document.getElementById('hyp-status').value=h.status||'open';
      updateHypothesisEditUI();
      const t=document.getElementById('hyp-title');t.scrollIntoView({behavior:'smooth',block:'center'});t.focus();
      showToast('Đang sửa giả thuyết');
    }
    function cancelHypothesisEdit(){
      _hypEditingId=null;
      const t=document.getElementById('hyp-title'),d=document.getElementById('hyp-description'),s=document.getElementById('hyp-status');
      if(t)t.value='';if(d)d.value='';if(s)s.value='open';
      updateHypothesisEditUI();
    }
    function commitHypothesisEdit(title){
      const h=(state.hypotheses||[]).find(x=>x.id===_hypEditingId);
      if(!h){cancelHypothesisEdit();showToast('Giả thuyết không còn tồn tại.');return;}
      pushHistory();
      h.title=title;h.description=document.getElementById('hyp-description').value.trim();h.status=document.getElementById('hyp-status').value;h.updatedAt=new Date().toISOString();
      cancelHypothesisEdit();renderHypotheses();scheduleAutosave();showToast('Đã cập nhật giả thuyết.');
    }
    function linkEvidenceToHypothesis(){
      const hid=document.getElementById('hyp-select').value,eid=document.getElementById('hyp-evidence-select').value,stance=document.getElementById('hyp-evidence-role').value;
      const h=(state.hypotheses||[]).find(x=>x.id===hid),ev=(state.evidence||[]).find(x=>x.id===eid);if(!h||!ev){showToast('Cần chọn giả thuyết và chứng cứ hợp lệ.');return;}
      pushHistory();h.evidenceLinks=h.evidenceLinks||[];const old=h.evidenceLinks.find(x=>x.evidenceId===eid);if(old)old.stance=stance;else h.evidenceLinks.push({evidenceId:eid,stance});renderHypotheses();scheduleAutosave();showToast('Đã gắn chứng cứ vào giả thuyết.');
    }
    function unlinkHypothesisEvidence(hid,eid){pushHistory();const h=(state.hypotheses||[]).find(x=>x.id===hid);if(h)h.evidenceLinks=(h.evidenceLinks||[]).filter(x=>x.evidenceId!==eid);renderHypotheses();scheduleAutosave();}
    function renderHypotheses(){
      const list=document.getElementById('hypothesis-list'),hs=state.hypotheses||[];if(!list)return;
      const hsel=document.getElementById('hyp-select'),esel=document.getElementById('hyp-evidence-select');
      const prevH=hsel.value,prevE=esel.value;hsel.innerHTML=hs.map(h=>`<option value="${escapeHTML(h.id)}">${escapeHTML(h.title)}</option>`).join('')||'<option value="">Chưa có giả thuyết</option>';
      esel.innerHTML=(state.evidence||[]).map(e=>{const src=(state.sources||[]).find(s=>s.id===e.sourceId)||{};return `<option value="${escapeHTML(e.id)}">${escapeHTML(src.title||e.id)} · ${e.targetType==='entity'?'Thực thể':'Quan hệ'}</option>`}).join('')||'<option value="">Chưa có chứng cứ</option>';
      if(hs.some(h=>h.id===prevH))hsel.value=prevH;if((state.evidence||[]).some(e=>e.id===prevE))esel.value=prevE;
      list.innerHTML=hs.map(h=>{const links=h.evidenceLinks||[],supports=links.filter(x=>x.stance==='supports'),refutes=links.filter(x=>x.stance==='refutes'),ctx=links.filter(x=>x.stance==='context');const label={open:'Đang xem xét',supported:'Được hỗ trợ',challenged:'Bị thách thức',rejected:'Đã loại bỏ'}[h.status]||h.status;
        const evidenceHtml=links.map(x=>{const ev=(state.evidence||[]).find(e=>e.id===x.evidenceId),src=ev&&(state.sources||[]).find(s=>s.id===ev.sourceId)||{};return `<div class="flex justify-between gap-2 py-1 border-t" style="border-color:var(--panel-border)"><span>${escapeHTML(src.title||x.evidenceId)} · ${x.stance==='supports'?'Ủng hộ':x.stance==='refutes'?'Phản bác':'Bối cảnh'}</span><button onclick="unlinkHypothesisEvidence('${encodeURIComponent(h.id)}','${encodeURIComponent(x.evidenceId)}')" class="text-rose-600">Gỡ</button></div>`}).join('');
        return `<article class="border rounded-lg p-3" style="border-color:var(--panel-border)"><div class="flex justify-between gap-2"><b>${escapeHTML(h.title)}</b><span class="opacity-70">${label}</span></div><p class="my-1 opacity-70">${escapeHTML(h.description||'Chưa có mô tả')}</p><div class="text-xs">Ủng hộ: <b>${supports.length}</b> · Phản bác: <b>${refutes.length}</b> · Bối cảnh: <b>${ctx.length}</b></div><div class="mt-2">${evidenceHtml||'<span class="opacity-60">Chưa gắn chứng cứ.</span>'}</div><div class="flex justify-end gap-3 mt-2"><button onclick="startEditHypothesis('${encodeURIComponent(h.id)}')" class="text-blue-600">✏️ Sửa giả thuyết</button><button onclick="deleteHypothesis('${encodeURIComponent(h.id)}')" class="text-rose-600">Xóa giả thuyết</button></div></article>`}).join('')||'<div class="opacity-60">Chưa tạo giả thuyết nào.</div>';
      const h=hs.find(x=>x.id===hsel.value);const box=document.getElementById('hyp-analysis');if(!h){box.textContent='Chưa có giả thuyết.';return;}
      const links=h.evidenceLinks||[],s=links.filter(x=>x.stance==='supports'),r=links.filter(x=>x.stance==='refutes');
      const conflicts=[];for(const other of hs){if(other.id===h.id)continue;const shared=links.filter(x=>(other.evidenceLinks||[]).some(y=>y.evidenceId===x.evidenceId&&y.stance!==x.stance));if(shared.length)conflicts.push(`${other.title}: ${shared.length} chứng cứ được gán vai trò khác nhau`);}
      const sourceIds=links.map(x=>(state.evidence||[]).find(e=>e.id===x.evidenceId)?.sourceId).filter(Boolean);const duplicates=sourceIds.length-new Set(sourceIds).size;
      box.innerHTML=`<b>${escapeHTML(h.title)}</b><div class="mt-1">Chứng cứ ủng hộ: ${s.length} · phản bác: ${r.length} · bối cảnh: ${links.length-s.length-r.length}</div><div class="mt-2">${s.length&&r.length?'<span class="text-amber-700 font-semibold">Có chứng cứ theo hai hướng đối lập.</span>':'Chưa ghi nhận đồng thời hai nhóm ủng hộ và phản bác.'}</div><div class="mt-1">Nguồn lặp trong các liên kết chứng cứ: ${duplicates}. ${duplicates?'Cần xem xét tính độc lập của nguồn.':'Chưa phát hiện nguồn trùng trong danh sách này.'}</div><div class="mt-1">${conflicts.length?'Khác biệt phân loại chứng cứ giữa các giả thuyết: '+conflicts.map(escapeHTML).join('; '):'Chưa phát hiện chứng cứ dùng chung nhưng được gán vai trò trái ngược giữa các giả thuyết.'}</div><p class="mt-2 opacity-65">Đây là cảnh báo để người phân tích xem xét, không tự động chứng minh mâu thuẫn thực tế. Một nguồn có thể liên quan đến nhiều giả thuyết.</p>`;
    }

    // Evidence Matrix & Investigation Reporting (0.7.0)
    function getEvidenceMatrixModel(){
      const hypotheses=Array.isArray(state.hypotheses)?state.hypotheses:[];
      const evidence=Array.isArray(state.evidence)?state.evidence:[];
      const sources=Array.isArray(state.sources)?state.sources:[];
      const sourceById=new Map(sources.map(x=>[x.id,x]));
      const evidenceById=new Map(evidence.map(x=>[x.id,x]));
      const cells=new Map();
      const linkedEvidence=new Set();
      const conflicts=[];
      const stanceLabel={supports:'Ủng hộ',refutes:'Phản bác',context:'Bối cảnh'};
      hypotheses.forEach(h=>{
        (h.evidenceLinks||[]).forEach(link=>{
          if(!evidenceById.has(link.evidenceId))return;
          linkedEvidence.add(link.evidenceId);
          const key=h.id+'::'+link.evidenceId;
          cells.set(key,link.stance);
        });
      });
      evidence.forEach(ev=>{
        const assignments=[];
        hypotheses.forEach(h=>(h.evidenceLinks||[]).filter(x=>x.evidenceId===ev.id).forEach(x=>assignments.push({hypothesis:h,stance:x.stance})));
        const distinct=[...new Set(assignments.map(x=>x.stance))];
        if(distinct.length>1) conflicts.push({evidence:ev,assignments});
      });
      const sourceGroups=new Map();
      evidence.forEach(ev=>{if(!ev.sourceId)return;const arr=sourceGroups.get(ev.sourceId)||[];arr.push(ev);sourceGroups.set(ev.sourceId,arr);});
      const dependencies=[...sourceGroups.entries()].filter(([id,arr])=>arr.length>1).map(([id,arr])=>({source:sourceById.get(id)||{id,title:id},evidence:arr}));
      const gaps=hypotheses.map(h=>{const links=(h.evidenceLinks||[]).filter(x=>evidenceById.has(x.evidenceId));return {hypothesis:h,links,supports:links.filter(x=>x.stance==='supports').length,refutes:links.filter(x=>x.stance==='refutes').length,context:links.filter(x=>x.stance==='context').length};}).filter(x=>!x.supports||!x.refutes);
      return {hypotheses,evidence,sources,sourceById,evidenceById,cells,linkedEvidence,conflicts,dependencies,gaps,stanceLabel};
    }
    function renderEvidenceMatrix(){
      const root=document.getElementById('an-evidence-matrix');if(!root)return;
      const m=getEvidenceMatrixModel();
      if(!m.hypotheses.length||!m.evidence.length){root.innerHTML='<p class="opacity-70">Cần có ít nhất một giả thuyết và một chứng cứ để lập ma trận.</p>';}
      else{
        const heads=m.hypotheses.map(h=>`<th class="p-2 border text-left min-w-[150px]" style="border-color:var(--panel-border)">${escapeHTML(h.title)}</th>`).join('');
        const rows=m.evidence.map(ev=>{const src=m.sourceById.get(ev.sourceId)||{};const cells=m.hypotheses.map(h=>{const st=m.cells.get(h.id+'::'+ev.id);const cls=st==='supports'?'text-emerald-700':st==='refutes'?'text-rose-700':st==='context'?'text-amber-700':'opacity-30';return `<td class="p-2 border text-center font-semibold ${cls}" style="border-color:var(--panel-border)">${st?m.stanceLabel[st]||escapeHTML(st):'—'}</td>`}).join('');return `<tr><th class="p-2 border text-left" style="border-color:var(--panel-border)"><div>${escapeHTML(src.title||ev.id)}</div><div class="font-normal opacity-60">${escapeHTML(ev.id)} · ${escapeHTML(ev.targetType||'')} · ${escapeHTML(ev.targetId||'')}</div></th>${cells}</tr>`}).join('');
        root.innerHTML=`<table class="min-w-full text-xs border-collapse"><thead><tr><th class="p-2 border text-left" style="border-color:var(--panel-border)">Chứng cứ / nguồn</th>${heads}</tr></thead><tbody>${rows}</tbody></table><div class="mt-2 opacity-60">${m.evidence.length} chứng cứ · ${m.hypotheses.length} giả thuyết · ${m.linkedEvidence.size} chứng cứ đã được liên kết ít nhất một lần</div>`;
      }
      const gap=document.getElementById('an-evidence-gaps');
      if(gap)gap.innerHTML=m.gaps.length?m.gaps.map(x=>`<div class="py-1 border-b" style="border-color:var(--panel-border)"><b>${escapeHTML(x.hypothesis.title)}</b><div>${!x.links.length?'Chưa có chứng cứ được liên kết.':(!x.supports?'Chưa có chứng cứ được gắn nhãn ủng hộ. ':'')+(!x.refutes?'Chưa có chứng cứ được gắn nhãn phản bác. ':'')}</div><div class="opacity-60">Ủng hộ ${x.supports} · Phản bác ${x.refutes} · Bối cảnh ${x.context}</div></div>`).join(''):'Không phát hiện khoảng trống theo tiêu chí gắn nhãn hiện tại.';
      const dep=document.getElementById('an-source-dependency');
      if(dep){const a=m.dependencies.map(x=>`<div class="py-1 border-b" style="border-color:var(--panel-border)"><b>${escapeHTML(x.source.title||x.source.id)}</b>: ${x.evidence.length} bản ghi chứng cứ cùng trỏ tới một nguồn.</div>`).join('');const c=m.conflicts.map(x=>{const names=x.assignments.map(y=>`${escapeHTML(y.hypothesis.title)} (${m.stanceLabel[y.stance]||escapeHTML(y.stance)})`).join(' · ');return `<div class="py-1 border-b" style="border-color:var(--panel-border)"><b>${escapeHTML((m.sourceById.get(x.evidence.sourceId)||{}).title||x.evidence.id)}</b>: ${names}</div>`}).join('');dep.innerHTML=(a||c)?(a?'<b>Nhiều chứng cứ cùng nguồn</b>'+a:'')+(c?'<b class="block mt-2">Một chứng cứ có vai trò khác nhau giữa các giả thuyết</b>'+c:''):'Chưa phát hiện theo dữ liệu đã liên kết.';}
    }
    /* ===== END MODULE: analysis ===== */
    /* ===== MODULE: report ===== */
    function toggleReportBuilder(){const el=document.getElementById('an-report-builder');if(el)el.classList.toggle('hidden');}
    function exportInvestigationReport(){
      const m=getEvidenceMatrixModel();
      const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const checked=id=>!!document.getElementById(id)?.checked;
      const title=(document.getElementById('report-title')?.value||'Báo cáo phân tích điều tra').trim();
      const sections=[];
      const status={open:'Đang xem xét',supported:'Được hỗ trợ',challenged:'Bị thách thức',rejected:'Đã loại bỏ'};
      const entityById=new Map((state.entities||[]).map(x=>[x.id,x]));
      const entityLabel=id=>{const e=entityById.get(id);return e?(e.name||e.label||id):id||'—';};
      const table=(headers,rows)=>`<div class="table-wrap"><table><thead><tr>${headers.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${headers.length}">Không có dữ liệu</td></tr>`}</tbody></table></div>`;
      if(checked('report-sec-summary')) sections.push(`<section><h2>1. Tổng quan dự án</h2><p>${esc(state.title||'Không có tên dự án')}</p><ul><li>Thực thể: ${(state.entities||[]).length}</li><li>Quan hệ: ${(state.links||[]).length}</li><li>Nguồn: ${m.sources.length}</li><li>Chứng cứ: ${m.evidence.length}</li><li>Giả thuyết: ${m.hypotheses.length}</li></ul></section>`);
      if(checked('report-sec-entities')){const rows=(state.entities||[]).map(e=>`<tr><td>${esc(e.name||e.label||'')}</td><td><code>${esc(e.id)}</code></td><td>${esc(e.type||e.category||'')}</td><td>${esc((e.aliases||[]).join('; '))}</td><td>${esc(e.verificationStatus||e.status||'')}</td></tr>`);sections.push(`<section><h2>2. Danh mục thực thể</h2>${table(['Tên','ID tham chiếu','Loại','Tên khác','Trạng thái xác minh'],rows)}</section>`);}
      if(checked('report-sec-links')){const rows=(state.links||[]).map(l=>`<tr><td><code>${esc(l.id)}</code></td><td>${esc(entityLabel(l.source))}</td><td>${esc(l.label||l.name||l.relationType||'Quan hệ')}</td><td>${esc(entityLabel(l.target))}</td><td>${esc(l.verificationStatus||'')}</td><td>${esc(l.confidence==null?'':Math.round(Number(l.confidence)*100)+'%')}</td></tr>`);sections.push(`<section><h2>3. Danh mục quan hệ</h2>${table(['ID','Thực thể nguồn','Loại quan hệ','Thực thể đích','Trạng thái','Mức tin cậy'],rows)}</section>`);}
      if(checked('report-sec-evidence')){const rows=m.evidence.map(ev=>{const src=m.sourceById.get(ev.sourceId)||{};return `<tr><td><code>${esc(ev.id)}</code></td><td>${esc(src.title||ev.sourceId||'')}</td><td><code>${esc(src.id||ev.sourceId||'')}</code></td><td>${esc(ev.targetType||'')} · <code>${esc(ev.targetId||'')}</code></td><td>${esc(m.stanceLabel[ev.stance]||ev.stance||'')}</td><td>${esc(ev.note||'')}</td><td>${esc(src.url||'')}</td><td>${esc(src.publisher||'')}</td></tr>`});sections.push(`<section><h2>4. Sổ chứng cứ và nguồn</h2>${table(['ID chứng cứ','Tên nguồn','ID nguồn','Đối tượng đích','Vai trò','Nội dung','URL','Tác giả / đơn vị'],rows)}</section>`);}
      if(checked('report-sec-matrix')){const rows=m.evidence.map(ev=>{const src=m.sourceById.get(ev.sourceId)||{};return `<tr><td>${esc(src.title||ev.id)}<br><small>${esc(ev.id)}</small></td>${m.hypotheses.map(h=>{const st=m.cells.get(h.id+'::'+ev.id);return `<td>${esc(st?m.stanceLabel[st]||st:'Chưa liên kết')}</td>`}).join('')}</tr>`});sections.push(`<section><h2>5. Ma trận chứng cứ</h2>${table(['Chứng cứ / nguồn',...m.hypotheses.map(h=>h.title)],rows)}</section>`);}
      if(checked('report-sec-hypotheses')){const blocks=m.hypotheses.map(h=>{const links=(h.evidenceLinks||[]).map(x=>{const ev=m.evidenceById.get(x.evidenceId),src=ev&&m.sourceById.get(ev.sourceId)||{};return `<li><b>${esc(src.title||x.evidenceId)}</b> [${esc(x.evidenceId)}] — ${esc(m.stanceLabel[x.stance]||x.stance)}: ${esc(ev?.note||'')}</li>`}).join('');return `<article class="hyp"><h3>${esc(h.title)} <small>(${esc(h.id)})</small></h3><p>${esc(h.description||'Không có mô tả')} · Trạng thái: ${esc(status[h.status]||h.status||'')}</p><ul>${links||'<li>Chưa gắn chứng cứ</li>'}</ul></article>`}).join('');sections.push(`<section><h2>6. Phân tích giả thuyết</h2>${blocks||'<p>Chưa có giả thuyết.</p>'}</section>`);}
      if(checked('report-sec-gaps')){const alerts=[...m.gaps.map(x=>`${x.hypothesis.title}: ${!x.links.length?'chưa liên kết chứng cứ':(!x.supports?'chưa có chứng cứ ủng hộ; ':'')+(!x.refutes?'chưa có chứng cứ phản bác':'')}`),...m.dependencies.map(x=>`Nguồn ${x.source.title||x.source.id}: ${x.evidence.length} bản ghi chứng cứ cùng tham chiếu.`),...m.conflicts.map(x=>`Chứng cứ ${x.evidence.id} được gán vai trò khác nhau giữa các giả thuyết.`)];sections.push(`<section><h2>7. Khoảng trống và cảnh báo cần rà soát</h2><ul>${alerts.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>Không phát hiện cảnh báo theo tiêu chí hiện tại.</li>'}</ul></section>`);}
      if(checked('report-sec-timeline')){const events=[];(state.links||[]).forEach(l=>{if(l.validFrom)events.push({date:l.validFrom,label:`Quan hệ ${entityLabel(l.source)} → ${entityLabel(l.target)} bắt đầu có hiệu lực`,id:l.id});if(l.validTo)events.push({date:l.validTo,label:`Quan hệ ${entityLabel(l.source)} → ${entityLabel(l.target)} kết thúc hiệu lực`,id:l.id});});m.sources.forEach(src=>{if(src.publishedAt)events.push({date:src.publishedAt,label:`Nguồn được công bố: ${src.title||src.id}`,id:src.id});});m.evidence.forEach(ev=>{if(ev.collectedAt){const src=m.sourceById.get(ev.sourceId)||{};events.push({date:ev.collectedAt,label:`Thu thập chứng cứ: ${src.title||ev.id}`,id:ev.id});}});events.sort((a,b)=>String(a.date).localeCompare(String(b.date)));sections.push(`<section><h2>8. Dòng thời gian</h2><ol>${events.map(e=>`<li><b>${esc(e.date)}</b> — ${esc(e.label)} <small>[${esc(e.id)}]</small></li>`).join('')||'<li>Chưa có mốc thời gian có ngày hợp lệ.</li>'}</ol></section>`);}
      if(!sections.length){showToast('Hãy chọn ít nhất một phần nội dung cho báo cáo.');return;}
      const html=`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{font:14px/1.55 Arial,sans-serif;max-width:1200px;margin:30px auto;padding:0 22px;color:#172033}h1,h2{color:#18345c}h2{border-bottom:1px solid #cbd5e1;padding-bottom:6px;margin-top:28px}h3{margin-bottom:4px}.meta,.note{background:#f1f5f9;padding:12px;border-radius:7px}.table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:12px}td,th{border:1px solid #cbd5e1;padding:7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eaf0f7}small{color:#64748b}.hyp{page-break-inside:avoid;border-bottom:1px solid #ddd;padding:8px 0}code{font-size:11px;overflow-wrap:anywhere}li{margin:4px 0}@media print{body{margin:0;max-width:none}.table-wrap{overflow:visible}section{break-inside:auto}h2,h3{break-after:avoid}button{display:none}}</style></head><body><h1>${esc(title)}</h1><div class="meta"><b>Dự án:</b> ${esc(state.title||'Không có tên')}<br><b>Ngày xuất:</b> ${esc(new Date().toLocaleString('vi-VN'))}<br><b>Phiên bản dữ liệu:</b> ${esc(state.schemaVersion||'—')}</div><p class="note">Báo cáo phản ánh dữ liệu và phân loại do người phân tích cung cấp. Nhãn ủng hộ/phản bác, trạng thái xác minh và mức tin cậy không tự xác lập sự thật hay xác suất. ID trong ngoặc vuông là khóa tham chiếu để đối chiếu với dự án gốc.</p>${sections.join('')}<footer><hr><small>Được tạo bởi My LinkBoard Analyst Studio (MLAS) v1.1.24.</small></footer></body></html>`;
      const blob=new Blob([html],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(getSafeFileName()||'MLAS')+'_BaoCao_PhanTich.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);showToast('Đã tạo báo cáo HTML theo các phần đã chọn. Có thể mở và in thành PDF.');
    }


    // Session audit trail: records completed canvas operations without mutating
    // the analytical records. Persistent, per-record audit history is the next
    // extension; this first layer makes group geometry changes inspectable.
    const sessionAuditTrail = [];
    function addSessionAudit(action, details) {
      sessionAuditTrail.unshift({ at: new Date().toISOString(), action, details });
      if (sessionAuditTrail.length > 100) sessionAuditTrail.length = 100;
      renderSessionAuditTrail();
    }
    function renderSessionAuditTrail() {
      const el = document.getElementById('session-audit-list');
      if (!el) return;
      el.innerHTML = sessionAuditTrail.length ? sessionAuditTrail.map(x => `<div class="border-b pb-2 mb-2" style="border-color:var(--panel-border)"><b>${escapeHTML(x.action)}</b><div class="opacity-70">${escapeHTML(x.details)}</div><small>${escapeHTML(new Date(x.at).toLocaleString('vi-VN'))}</small></div>`).join('') : 'Chưa có thao tác được ghi nhận trong phiên này.';
    }
    function exportSessionAuditTrail() {
      const rows = sessionAuditTrail.map(x => `<tr><td>${escapeHTML(new Date(x.at).toLocaleString('vi-VN'))}</td><td>${escapeHTML(x.action)}</td><td>${escapeHTML(x.details)}</td></tr>`).join('');
      const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Session Audit Trail</title><style>body{font:14px Arial;margin:30px;color:#172033}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#eaf0f7}</style><h1>Session Audit Trail</h1><p>Dự án: ${escapeHTML(state.title || '')}</p><table><thead><tr><th>Thời điểm</th><th>Thao tác</th><th>Chi tiết</th></tr></thead><tbody>${rows || '<tr><td colspan="3">Chưa có thao tác được ghi nhận.</td></tr>'}</tbody></table></html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${getSafeFileName()}_Session_Audit_Trail.html`; a.click(); URL.revokeObjectURL(url);
    }

    // Data Quality & Consistency Control (1.1.5) — read-only audit
    let lastDataQualityFindings = [];
    let hasRunDataQualityAudit = false;
    function qualityNormalize(value) {
      return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
    }
    function runDataQualityAudit() {
      const findings=[];
      const add=(severity,category,recordId,message,recommendation)=>findings.push({severity,category,recordId:String(recordId||'—'),message,recommendation});
      const entities=state.entities||[], links=state.links||[], evidence=state.evidence||[], sources=state.sources||[], hypotheses=state.hypotheses||[];
      const entityIds=new Set(entities.map(x=>x.id)), linkIds=new Set(links.map(x=>x.id)), evidenceIds=new Set(evidence.map(x=>x.id)), sourceIds=new Set(sources.map(x=>x.id));
      const duplicateGroups=(items,keyFn)=>{const groups=new Map();items.forEach(item=>{const key=keyFn(item);if(!key)return;const arr=groups.get(key)||[];arr.push(item);groups.set(key,arr);});return [...groups.values()].filter(g=>g.length>1);};
      duplicateGroups(entities,e=>qualityNormalize(e.name)).forEach(g=>add('warning','Thực thể trùng tên',g.map(x=>x.id).join(', '),`Tên thực thể có khả năng trùng: “${g.map(x=>x.name||'(không tên)').join('” / “')}”.`,'Đối chiếu thuộc tính, định danh và nguồn trước khi quyết định có phải cùng một thực thể. Không tự động gộp.'));
      const identifiers=[];entities.forEach(e=>[...(e.identifiers||[]),...(e.aliases||[])].forEach(v=>{const value=typeof v==='string'?v:(v?.value||v?.id||'');if(qualityNormalize(value))identifiers.push({entity:e,value});}));
      duplicateGroups(identifiers,x=>qualityNormalize(x.value)).forEach(g=>add('warning','Định danh / bí danh trùng',g.map(x=>x.entity.id).join(', '),`Giá trị “${g[0].value}” xuất hiện ở nhiều thực thể: ${g.map(x=>x.entity.name||x.entity.id).join('; ')}.`,'Kiểm tra phạm vi định danh và nguồn gốc; cùng một bí danh chưa chắc là cùng một thực thể.'));
      links.forEach(l=>{if(!entityIds.has(l.source))add('error','Quan hệ thiếu thực thể nguồn',l.id,`Quan hệ tham chiếu thực thể nguồn không tồn tại (${l.source||'trống'}).`,'Chọn lại thực thể nguồn hoặc xác minh dữ liệu nhập.');if(!entityIds.has(l.target))add('error','Quan hệ thiếu thực thể đích',l.id,`Quan hệ tham chiếu thực thể đích không tồn tại (${l.target||'trống'}).`,'Chọn lại thực thể đích hoặc xác minh dữ liệu nhập.');});
      const targetMap=new Map();entities.forEach(x=>targetMap.set('entity:'+x.id,x));links.forEach(x=>targetMap.set('link:'+x.id,x));
      evidence.forEach(ev=>{if(!sourceIds.has(ev.sourceId))add('error','Chứng cứ thiếu nguồn',ev.id,`Chứng cứ không tham chiếu nguồn hợp lệ (${ev.sourceId||'trống'}).`,'Gắn chứng cứ với nguồn hiện có hoặc bổ sung nguồn sau khi xác minh.');const target=targetMap.get(`${ev.targetType}:${ev.targetId}`);if(!target)add('error','Chứng cứ sai loại / thiếu đối tượng đích',ev.id,`Cặp targetType + targetId không khớp một đối tượng hợp lệ (${ev.targetType||'trống'}:${ev.targetId||'trống'}).`,'Chọn đúng loại đối tượng và xác minh ID đích; không tự động chuyển chứng cứ.');else if(!(target.evidenceIds||[]).includes(ev.id))add('warning','Chỉ mục chứng cứ chưa đồng bộ',ev.id,`Chứng cứ có target hợp lệ nhưng ID chưa xuất hiện trong evidenceIds của đối tượng đích ${ev.targetId}.`,'Có thể tái dựng chỉ mục evidenceIds từ targetType/targetId sau khi sao lưu dự án.');});
      [...entities,...links].forEach(obj=>(obj.evidenceIds||[]).forEach(id=>{if(!evidenceIds.has(id))add('warning','Chỉ mục chứng cứ mồ côi',obj.id,`Đối tượng đang tham chiếu chứng cứ không tồn tại (${id}).`,'Kiểm tra dữ liệu nhập hoặc xóa tham chiếu mồ côi sau khi xác minh.');}));
      hypotheses.forEach(h=>{const seen=new Set();(h.evidenceLinks||[]).forEach(x=>{if(!evidenceIds.has(x.evidenceId))add('error','Giả thuyết tham chiếu chứng cứ thiếu',h.id,`Giả thuyết “${h.title||h.id}” tham chiếu chứng cứ không tồn tại (${x.evidenceId}).`,'Xác minh ID chứng cứ hoặc cập nhật liên kết giả thuyết.');if(seen.has(x.evidenceId))add('warning','Chứng cứ lặp trong giả thuyết',h.id,`Chứng cứ ${x.evidenceId} được gắn nhiều lần trong cùng giả thuyết.`,'Kiểm tra các vai trò phân loại bị lặp.');seen.add(x.evidenceId);});});
      duplicateGroups(sources,x=>qualityNormalize(x.url)).forEach(g=>add('warning','URL nguồn trùng',g.map(x=>x.id).join(', '),`Một URL xuất hiện ở nhiều nguồn: ${g[0].url}.`,'Kiểm tra xem đây là bản ghi trùng hay các lần trích dẫn khác nhau của cùng URL.'));
      duplicateGroups(sources,x=>{const a=qualityNormalize(x.title),b=qualityNormalize(x.publisher);return a&&b?a+'|'+b:'';}).forEach(g=>add('warning','Nguồn có tiêu đề và nhà xuất bản trùng',g.map(x=>x.id).join(', '),`Có nhiều nguồn cùng tiêu đề/nhà xuất bản: “${g[0].title||'Không tiêu đề'}” — ${g[0].publisher||'Không rõ nhà xuất bản'}.`,'Đối chiếu ngày, phiên bản và URL trước khi hợp nhất thủ công.'));
      sources.filter(x=>!x.publishedAt).forEach(x=>add('info','Nguồn thiếu ngày công bố',x.id,`Nguồn “${x.title||x.id}” chưa có ngày công bố.`,'Bổ sung ngày nếu có thể xác minh; không suy đoán ngày.'));
      evidence.filter(x=>!x.collectedAt).forEach(x=>add('info','Chứng cứ thiếu ngày thu thập',x.id,`Chứng cứ ${x.id} chưa có ngày thu thập.`,'Bổ sung ngày thu thập nếu có hồ sơ hỗ trợ.'));
      lastDataQualityFindings=findings;
      hasRunDataQualityAudit=true;
      renderDataQualityFindings();
      const counts={error:findings.filter(x=>x.severity==='error').length,warning:findings.filter(x=>x.severity==='warning').length,info:findings.filter(x=>x.severity==='info').length};
      const summary=document.getElementById('quality-summary');if(summary)summary.innerHTML=`<div class="font-semibold">Đã kiểm tra ${entities.length} thực thể · ${links.length} quan hệ · ${sources.length} nguồn · ${evidence.length} chứng cứ · ${hypotheses.length} giả thuyết</div><div class="mt-2 flex flex-wrap gap-3"><span class="text-rose-700">${counts.error} lỗi</span><span class="text-amber-700">${counts.warning} cảnh báo</span><span class="text-sky-700">${counts.info} thông tin</span></div><p class="mt-2 opacity-70">${findings.length?'Cần rà soát các phát hiện bên dưới.':'Không phát hiện vấn đề theo các quy tắc kiểm tra hiện tại.'} Dữ liệu gốc không bị thay đổi.</p>`;
      showToast(`Kiểm tra hoàn tất: ${findings.length} phát hiện.`);
      return findings;
    }
    function renderDataQualityFindings(){
      const root=document.getElementById('quality-findings');if(!root)return;
      const filter=document.getElementById('quality-filter')?.value||'all';const rows=lastDataQualityFindings.filter(x=>filter==='all'||x.severity===filter);
      const labels={error:'Lỗi',warning:'Cảnh báo',info:'Thông tin'},classes={error:'border-rose-300',warning:'border-amber-300',info:'border-sky-300'};
      root.innerHTML=rows.length?rows.map(x=>`<article class="rounded-lg border p-3 ${classes[x.severity]||''}" style="background:var(--bg-canvas)"><div class="flex flex-wrap justify-between gap-2"><b>${escapeHTML(x.category)}</b><span class="text-[10px] opacity-70">${labels[x.severity]} · ID: ${escapeHTML(x.recordId)}</span></div><p class="mt-1">${escapeHTML(x.message)}</p><p class="mt-1 opacity-70">Đề xuất: ${escapeHTML(x.recommendation)}</p></article>`).join(''):'<p class="opacity-65">Không có phát hiện ở bộ lọc này.</p>';
    }
    function exportDataQualityReport(){
      if(!hasRunDataQualityAudit){showToast('Hãy quét chất lượng dữ liệu trước khi xuất báo cáo.');return;}
      const esc=escapeHTML;const rows=lastDataQualityFindings.map(x=>`<tr><td>${esc(x.severity)}</td><td>${esc(x.category)}</td><td><code>${esc(x.recordId)}</code></td><td>${esc(x.message)}</td><td>${esc(x.recommendation)}</td></tr>`).join('');
      const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Data Quality Audit — ${esc(state.title||'My LinkBoard Analyst Studio (MLAS)')}</title><style>body{font:14px/1.5 Arial;max-width:1200px;margin:30px auto;padding:0 20px;color:#172033}table{border-collapse:collapse;width:100%;font-size:12px}td,th{border:1px solid #cbd5e1;padding:7px;text-align:left;vertical-align:top}th{background:#eaf0f7}code{overflow-wrap:anywhere}</style><h1>Data Quality & Consistency Report — 1.1.5</h1><p>Project: ${esc(state.title||'Không có tên')} · Exported: ${esc(new Date().toLocaleString('vi-VN'))}</p><p>Đây là báo cáo kiểm tra chỉ đọc. Các phát hiện cần được con người xác minh; không có dữ liệu nào được tự động sửa hoặc gộp.</p><table><thead><tr><th>Mức độ</th><th>Nhóm</th><th>ID</th><th>Phát hiện</th><th>Đề xuất</th></tr></thead><tbody>${rows||'<tr><td colspan="5">Không có phát hiện.</td></tr>'}</tbody></table></html>`;
      const blob=new Blob([html],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(getSafeFileName()||'MLAS')+'_Data_Quality_Audit.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);showToast('Đã xuất báo cáo kiểm tra chất lượng dữ liệu.');
    }

    // Saved Library Modal
    /* ===== END MODULE: report ===== */
