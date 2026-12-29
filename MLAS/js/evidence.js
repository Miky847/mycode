// ============================================================================
// js/evidence.js — Quản lý nguồn thông tin & chứng cứ gắn theo thực thể/liên kết
// ============================================================================

    /* ===== MODULE: evidence ===== */
    // Evidence & source management (0.4.1 target-isolated evidence)
    // Mã Admiralty gộp (vd B2): chữ = độ tin cậy nguồn A-F, số = độ chính xác thông tin 1-6.
    function getAdmiraltyCode(src, ev) {
      const g = (typeof getSourceAdmiraltyGrade === 'function') ? getSourceAdmiraltyGrade(src || {}) : 'F';
      const n = (typeof getEvidenceInfoGrade === 'function') ? getEvidenceInfoGrade(ev || {}) : 6;
      return g + n;
    }
    function getEvidenceTarget(type, id) {
      if (type === 'entity') return state.entities.find(x => x.id === id) || null;
      if (type === 'link') return state.links.find(x => x.id === id) || null;
      return null;
    }
    function getEvidenceTargetLabel(type, target) {
      if (!target) return 'Đối tượng không còn tồn tại';
      if (type === 'entity') return target.name || target.id;
      const a = state.entities.find(e => e.id === target.source)?.name || target.source;
      const b = state.entities.find(e => e.id === target.target)?.name || target.target;
      return `${a} → ${b}${target.label ? ` (${target.label})` : ''}`;
    }
    function openEvidenceManager() {
      closeAllMenus();
      const target = document.getElementById('ev-target');
      const selectedType = state.selection?.type;
      const selectedId = state.selection?.ids?.length === 1 ? state.selection.ids[0] : null;
      const options = [];
      state.entities.forEach(e => options.push({value:`entity:${e.id}`, label:`Thực thể · ${e.name || e.id}`}));
      state.links.forEach(l => options.push({value:`link:${l.id}`, label:`Quan hệ · ${getEvidenceTargetLabel('link', l)}`}));
      const preferred = selectedId && ['entity','link'].includes(selectedType) ? `${selectedType}:${selectedId}` : '';
      target.innerHTML = `<option value="">— Chọn thực thể / quan hệ —</option>` + options.map(o => `<option value="${escapeHTML(o.value)}">${escapeHTML(o.label)}</option>`).join('');
      // Exact value assignment avoids accidental suffix matches and implicit
      // selection of the first entity when the current selection is unrelated.
      target.value = options.some(o => o.value === preferred) ? preferred : '';
      renderEvidenceList();
      document.getElementById('evidence-modal').classList.remove('hidden');
    }
    function closeEvidenceManager() { if (typeof cancelEvidenceEdit === 'function') cancelEvidenceEdit(); document.getElementById('evidence-modal').classList.add('hidden'); }
    function setEvidenceFormStatus(message, kind='info') {
      const el = document.getElementById('ev-form-status');
      if (!el) return;
      el.textContent = message;
      el.classList.remove('hidden','text-rose-700','text-emerald-700','text-sky-700','bg-rose-50','bg-emerald-50','bg-sky-50');
      const styles = kind === 'error' ? ['text-rose-700','bg-rose-50'] : kind === 'success' ? ['text-emerald-700','bg-emerald-50'] : ['text-sky-700','bg-sky-50'];
      el.classList.add(...styles);
    }
    function resetEvidenceDraft() {
      ['ev-source-title','ev-publisher','ev-url','ev-published','ev-note'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
      const stance=document.getElementById('ev-stance'); if(stance) stance.value='supports';
      const reliability=document.getElementById('ev-reliability'); if(reliability) reliability.value='C';
      const confidence=document.getElementById('ev-confidence'); if(confidence) confidence.value='3';
    }
    function handleEvidenceTargetChange() {
      // A draft is never evidence. Clear it when the target changes so users
      // cannot mistake an unsaved draft for a record attached to the new target.
      resetEvidenceDraft();
      const status=document.getElementById('ev-form-status');
      if(status) status.classList.add('hidden');
      renderEvidenceList();
    }
    function renderEvidenceList() {
      const box = document.getElementById('evidence-list');
      if (!box) return;
      const targetValue = document.getElementById('ev-target')?.value || '';
      if (!targetValue.includes(':')) {
        box.innerHTML = '<div class="p-4 text-center opacity-60 border rounded-lg">Hãy chọn một thực thể hoặc quan hệ ở phía trên để xem riêng chứng cứ đã gắn với đối tượng đó. Chứng cứ của đối tượng khác sẽ không hiển thị trong danh sách này.</div>';
        return;
      }
      const [targetType, targetId] = targetValue.split(/:(.*)/s).slice(0,2);
      const target = getEvidenceTarget(targetType, targetId);
      if (!target) {
        box.innerHTML = '<div class="p-3 border rounded-lg text-rose-600">Đối tượng đích không tồn tại. Chứng cứ không được tự động chuyển sang đối tượng khác.</div>';
        return;
      }
      const list = (state.evidence || []).filter(ev => ev.targetType === targetType && ev.targetId === targetId);
      if (!list.length) {
        box.innerHTML = `<div class="p-4 text-center opacity-60 border rounded-lg">Chưa có chứng cứ nào được gắn với <b>${escapeHTML(getEvidenceTargetLabel(targetType,target))}</b>.</div>`;
        return;
      }
      box.innerHTML = list.slice().reverse().map(ev => {
        const src = (state.sources || []).find(x => x.id === ev.sourceId) || {};
        const stance = ev.stance === 'supports' ? 'Hỗ trợ' : ev.stance === 'refutes' ? 'Phản bác' : 'Bối cảnh';
        return `<div class="border rounded-lg p-3" style="border-color:var(--panel-border)"><div class="flex flex-wrap justify-between gap-2"><div class="font-semibold">${escapeHTML(src.title || 'Nguồn không tên')}</div><span class="px-2 py-0.5 rounded-full bg-slate-100">${stance} · ${getAdmiraltyCode(src, ev)} · ${getEvidenceInfoGrade(ev) === 6 || ev.confidence == null ? 'Không thể đánh giá' : Math.round(Number(ev.confidence) * 100) + '%'}</span></div><div class="opacity-70 mt-1">${escapeHTML(src.publisher || 'Không rõ tác giả')} · Độ tin cậy nguồn ${getSourceAdmiraltyGrade(src)}${src.reliability ? ` (${src.reliability}/5)` : ''} · Độ chính xác thông tin ${getEvidenceInfoGrade(ev)}</div><div class="mt-1"><b>Đối tượng:</b> ${escapeHTML(getEvidenceTargetLabel(targetType,target))} <span class="opacity-60">(${targetType === 'entity' ? 'Thực thể' : 'Quan hệ'})</span></div><p class="mt-2 whitespace-pre-wrap">${escapeHTML(ev.note || '')}</p>${src.url ? `<a class="text-blue-600 underline break-all" href="${escapeHTML(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(src.url)}</a>` : ''}<div class="flex justify-end gap-2 mt-2"><button onclick="startEditEvidence('${encodeURIComponent(ev.id)}')" class="px-2 py-1 rounded border text-blue-600" style="border-color:var(--panel-border)">✏️ Sửa chứng cứ</button><button onclick="deleteEvidenceRecord('${encodeURIComponent(ev.id)}')" class="px-2 py-1 rounded border text-rose-600" style="border-color:var(--panel-border)">Xóa chứng cứ</button></div></div>`;
      }).join('');
    }
    function addEvidenceRecord() {
      const targetValue = document.getElementById('ev-target').value;
      if (!targetValue || !targetValue.includes(':')) return showToast('Hãy chọn rõ thực thể hoặc quan hệ cần gắn chứng cứ.');
      const [targetType, targetId] = targetValue.split(/:(.*)/s).slice(0,2);
      const target = getEvidenceTarget(targetType, targetId);
      if (!target) return showToast('Đối tượng đích không còn tồn tại. Chứng cứ chưa được lưu.');
      const sourceTitle = document.getElementById('ev-source-title').value.trim();
      const note = document.getElementById('ev-note').value.trim();
      if (!sourceTitle || !note) return showToast('Cần nhập tên nguồn và nội dung chứng cứ.');
      const rawUrl = document.getElementById('ev-url').value.trim();
      if (rawUrl && !/^https?:\/\//i.test(rawUrl)) { setEvidenceFormStatus('Chưa lưu: URL nguồn không hợp lệ. Hãy nhập địa chỉ bắt đầu bằng http:// hoặc https://, hoặc để trống nếu không có URL.', 'error'); showToast('Chưa lưu chứng cứ: URL nguồn không hợp lệ.'); return; }
      const infoGrade = Number(document.getElementById('ev-confidence').value);
      if (![1, 2, 3, 4, 5, 6].includes(infoGrade)) return showToast('Độ chính xác thông tin phải từ 1 đến 6.');
      const sourceGrade = String(document.getElementById('ev-reliability').value || 'F').toUpperCase();
      if (!['A', 'B', 'C', 'D', 'E', 'F'].includes(sourceGrade)) return showToast('Độ tin cậy nguồn phải từ A đến F.');
      if (_evEditingId) { commitEvidenceEdit(targetType, targetId, sourceTitle, note, rawUrl, infoGrade, sourceGrade); return; }
      pushHistory();
      const sourceId = 'src_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
      const evidenceId = 'ev_' + Date.now() + '_' + Math.random().toString(36).slice(2,7);
      state.sources = state.sources || []; state.evidence = state.evidence || [];
      state.sources.push({id:sourceId, title:sourceTitle, publisher:document.getElementById('ev-publisher').value.trim(), url:rawUrl, publishedAt:document.getElementById('ev-published').value, reliability:admiraltyReliabilityFromGrade(sourceGrade), reliabilityGrade:sourceGrade, createdAt:new Date().toISOString()});
      state.evidence.push({id:evidenceId, sourceId, targetType, targetId, stance:document.getElementById('ev-stance').value, confidence:admiraltyConfidenceFromInfoGrade(infoGrade), infoGrade, note, collectedAt:new Date().toISOString()});
      target.evidenceIds = Array.isArray(target.evidenceIds) ? target.evidenceIds : [];
      if (!target.evidenceIds.includes(evidenceId)) target.evidenceIds.push(evidenceId);
      resetEvidenceDraft();
      setEvidenceFormStatus('Đã lưu chứng cứ cho: ' + getEvidenceTargetLabel(targetType, target) + '. Bản ghi đã được gắn với ID của đúng đối tượng này.', 'success');
      renderEvidenceList(); scheduleAutosave(); showToast('Đã lưu chứng cứ riêng cho đối tượng đang chọn.');
    }
    function deleteEvidenceRecord(encodedId) {
      const id = decodeURIComponent(encodedId);
      const ev = (state.evidence || []).find(x=>x.id===id);
      if (!ev) return;
      if (_evEditingId === id) cancelEvidenceEdit();
      pushHistory();
      state.evidence = state.evidence.filter(x=>x.id!==id);
      (state.hypotheses||[]).forEach(h=>{h.evidenceLinks=(h.evidenceLinks||[]).filter(x=>x.evidenceId!==id);});
      const target = getEvidenceTarget(ev.targetType, ev.targetId);
      if (target) target.evidenceIds = (target.evidenceIds || []).filter(x=>x!==id);
      const stillUsed = state.evidence.some(x=>x.sourceId===ev.sourceId);
      if (!stillUsed) state.sources = (state.sources || []).filter(x=>x.id!==ev.sourceId);
      renderEvidenceList(); scheduleAutosave(); showToast('Đã xóa chứng cứ khỏi đúng đối tượng được gắn.');
    }


    // Sửa chứng cứ đã ghi nhận (giữ nguyên đối tượng được gắn)
    let _evEditingId = null;
    function updateEvidenceEditUI() {
      const save = document.getElementById('ev-save-btn'), cancel = document.getElementById('ev-cancel-btn'), target = document.getElementById('ev-target');
      if (save) save.textContent = _evEditingId ? '💾 Cập nhật chứng cứ' : '+ Lưu chứng cứ';
      if (cancel) cancel.classList.toggle('hidden', !_evEditingId);
      if (target) target.disabled = !!_evEditingId;
    }
    function startEditEvidence(encodedId) {
      const id = decodeURIComponent(encodedId);
      const ev = (state.evidence || []).find(x => x.id === id); if (!ev) return;
      const src = (state.sources || []).find(x => x.id === ev.sourceId) || {};
      _evEditingId = id;
      const set = (k, v) => { const el = document.getElementById(k); if (el) el.value = v; };
      set('ev-source-title', src.title || ''); set('ev-publisher', src.publisher || ''); set('ev-url', src.url || '');
      set('ev-published', src.publishedAt || ''); set('ev-reliability', getSourceAdmiraltyGrade(src));
      set('ev-stance', ev.stance || 'supports'); set('ev-confidence', String(getEvidenceInfoGrade(ev))); set('ev-note', ev.note || '');
      const st = document.getElementById('ev-form-status'); if (st) st.classList.add('hidden');
      updateEvidenceEditUI();
      const first = document.getElementById('ev-source-title');
      if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); first.focus(); }
      showToast('Đang sửa chứng cứ');
    }
    function cancelEvidenceEdit() {
      if (_evEditingId === null && !document.getElementById('ev-target')?.disabled) return;
      _evEditingId = null; resetEvidenceDraft(); updateEvidenceEditUI();
    }
    function commitEvidenceEdit(targetType, targetId, sourceTitle, note, rawUrl, infoGrade, sourceGrade) {
      const ev = (state.evidence || []).find(x => x.id === _evEditingId);
      if (!ev) { cancelEvidenceEdit(); return showToast('Chứng cứ không còn tồn tại.'); }
      if (ev.targetType !== targetType || ev.targetId !== targetId) return showToast('Không thể đổi đối tượng khi sửa chứng cứ.');
      pushHistory();
      let src = (state.sources || []).find(x => x.id === ev.sourceId);
      const shared = src && state.evidence.some(x => x.id !== ev.id && x.sourceId === ev.sourceId);
      if (!src || shared) { // nguồn dùng chung: tách bản riêng để không làm đổi chứng cứ khác
        src = { id: 'src_' + Date.now() + '_' + Math.random().toString(36).slice(2,7), createdAt: new Date().toISOString() };
        state.sources = state.sources || []; state.sources.push(src); ev.sourceId = src.id;
      }
      src.title = sourceTitle; src.publisher = document.getElementById('ev-publisher').value.trim(); src.url = rawUrl;
      src.publishedAt = document.getElementById('ev-published').value; src.reliabilityGrade = sourceGrade; src.reliability = admiraltyReliabilityFromGrade(sourceGrade);
      ev.stance = document.getElementById('ev-stance').value; ev.infoGrade = infoGrade; ev.confidence = admiraltyConfidenceFromInfoGrade(infoGrade); ev.note = note; ev.updatedAt = new Date().toISOString();
      _evEditingId = null; resetEvidenceDraft(); updateEvidenceEditUI();
      renderEvidenceList(); scheduleAutosave(); showToast('Đã cập nhật chứng cứ.');
    }

    // Network structure analysis (0.5.0): connected components + articulation points.
    /* ===== END MODULE: evidence ===== */
