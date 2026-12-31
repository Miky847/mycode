// ============================================================================
// js/state.js — Trạng thái ứng dụng, lưu trữ IndexedDB/localStorage, migrate, undo/redo, autosave
// ============================================================================

    /* ===== MODULE: state ===== */
    /*************************************************************************
     * MY LINKBOARD ANALYST STUDIO (MLAS) — 1.1.24 GROUP MOVEMENT & AUDIT TRAIL
     *************************************************************************/

    const STORAGE_KEY_AUTOSAVE = 'linkboard_anb_autosave_v2';
    const STORAGE_KEY_LIBRARY = 'linkboard_anb_library_v2';

    // Security and persistence helpers (0.2.0)
    const PROJECT_SCHEMA_VERSION = 4;
    function escapeHTML(value) {
      return String(value ?? '').replace(/[&<>\"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;'
      })[ch]);
    }
    function safeLocalStorageGet(key, fallback = null) {
      try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; }
    }
    function safeLocalStorageSet(key, value) {
      try { localStorage.setItem(key, value); return true; } catch (_) { return false; }
    }

    // IndexedDB persistence: handles larger projects and embedded images better than localStorage.
    const STORAGE_DB_NAME = 'LinkBoardANBStudio';
    const STORAGE_DB_VERSION = 1;
    const STORAGE_STORE = 'workspace';
    let storageDbPromise = null;
    function openStorageDB() {
      if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB không được hỗ trợ'));
      if (!storageDbPromise) storageDbPromise = new Promise((resolve, reject) => {
        // Sau khi Xóa dữ liệu cục bộ, lệnh xóa DB của trang cũ có thể còn treo khiến
        // mở DB ở trang mới chờ vô hạn. Đặt hạn 3 giây: quá hạn thì hủy promise
        // (để lần gọi sau mở lại từ đầu) và báo lỗi để khôi phục rơi xuống localStorage/mẫu.
        let settled = false;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          storageDbPromise = null;
          reject(new Error('IndexedDB mở quá lâu (có thể đang bị khóa sau khi xóa dữ liệu)'));
        }, 3000);
        const done = (fn) => (v) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          fn(v);
        };
        const fail = (err) => { storageDbPromise = null; done(reject)(err); };
        const request = indexedDB.open(STORAGE_DB_NAME, STORAGE_DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORAGE_STORE)) db.createObjectStore(STORAGE_STORE);
        };
        request.onsuccess = () => done(resolve)(request.result);
        request.onerror = () => fail(request.error || new Error('Không mở được IndexedDB'));
        request.onblocked = () => fail(new Error('IndexedDB đang bị khóa bởi tab khác'));
      });
      return storageDbPromise;
    }
    async function idbGet(key) {
      const db = await openStorageDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORAGE_STORE, 'readonly');
        const req = tx.objectStore(STORAGE_STORE).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    }
    async function idbSet(key, value) {
      const db = await openStorageDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORAGE_STORE, 'readwrite');
        tx.objectStore(STORAGE_STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error || new Error('Không ghi được IndexedDB'));
        tx.onabort = () => reject(tx.error || new Error('Giao dịch IndexedDB bị hủy'));
      });
    }
    function getProjectSnapshot() {
      const snapshot = {
        app: 'My LinkBoard Analyst Studio (MLAS)', schemaVersion: PROJECT_SCHEMA_VERSION,
        savedAt: new Date().toISOString(), title: state.title, diagram: state.diagram || {}, theme: state.theme,
        showGrid: state.showGrid, viewport: state.viewport, layers: state.layers,
        activeLayerId: state.activeLayerId,
        entities: state.entities.map(e => ({...e, aliases:Array.isArray(e.aliases)?e.aliases:[], identifiers:Array.isArray(e.identifiers)?e.identifiers:[], attributes:e.attributes && typeof e.attributes==='object' ? e.attributes : {}, evidenceIds:[], verificationStatus:e.verificationStatus || (e.confirmed === false ? 'unverified' : 'confirmed')})),
        links: state.links.map(l => ({...l, evidenceIds:[], relationType:l.relationType || 'unspecified', verificationStatus:l.verificationStatus || (l.confirmed === false ? 'unverified' : 'confirmed'), confidence:l.confidence === undefined ? (l.confirmed === false ? 0.5 : 0.8) : Number(l.confidence), validFrom:l.validFrom || '', validTo:l.validTo || ''})), textboxes: state.textboxes,
        sources: state.sources || [], evidence: state.evidence || [], hypotheses: state.hypotheses || []
      };
      // Canonical evidence records own target assignment. Rebuild only the
      // snapshot's reverse index; never mutate live state while saving.
      const targetIndex = new Map();
      snapshot.entities.forEach(x => targetIndex.set('entity:' + x.id, x));
      snapshot.links.forEach(x => targetIndex.set('link:' + x.id, x));
      snapshot.evidence.forEach(ev => {
        const target = ev && targetIndex.get(String(ev.targetType || '') + ':' + String(ev.targetId || ''));
        if (target && ev.id && !target.evidenceIds.includes(ev.id)) target.evidenceIds.push(ev.id);
      });
      return snapshot;
    }
    // Admiralty / NATO 6x6: độ tin cậy nguồn A-F và độ chính xác thông tin 1-6.
    // Trường số cũ (reliability 1-5, confidence 0-1) vẫn giữ song song để tương thích file cũ;
    // F (chưa đánh giá) <-> reliability null, mức 6 (chưa kết luận) <-> confidence null.
    function admiraltyGradeFromReliability(n) {
      const v = Number(n);
      if (v === 5) return 'A'; if (v === 4) return 'B'; if (v === 3) return 'C'; if (v === 2) return 'D'; if (v === 1) return 'E';
      return 'F';
    }
    function admiraltyReliabilityFromGrade(g) {
      return { A: 5, B: 4, C: 3, D: 2, E: 1, F: null }[String(g || '').toUpperCase()] ?? null;
    }
    function admiraltyInfoGradeFromConfidence(c) {
      if (c === null || c === undefined || c === '') return 6;
      const v = Number(c);
      if (!Number.isFinite(v)) return 6;
      if (v >= 0.9) return 1; if (v >= 0.7) return 2; if (v >= 0.45) return 3; if (v >= 0.2) return 4;
      return 5;
    }
    function admiraltyConfidenceFromInfoGrade(g) {
      return { 1: 0.95, 2: 0.8, 3: 0.57, 4: 0.32, 5: 0.1, 6: null }[Number(g)] ?? null;
    }
    function getSourceAdmiraltyGrade(src) {
      const g = String((src && src.reliabilityGrade) || '').toUpperCase();
      return ['A', 'B', 'C', 'D', 'E', 'F'].includes(g) ? g : admiraltyGradeFromReliability(src && src.reliability);
    }
    function getEvidenceInfoGrade(ev) {
      const g = Number(ev && ev.infoGrade);
      return [1, 2, 3, 4, 5, 6].includes(g) ? g : admiraltyInfoGradeFromConfidence(ev && ev.confidence);
    }
    function migrateProjectData(data) {
      const migrated = JSON.parse(JSON.stringify(data || {}));
      migrated.schemaVersion = Number(migrated.schemaVersion || 1);
      migrated.sources = Array.isArray(migrated.sources) ? migrated.sources : [];
      migrated.evidence = Array.isArray(migrated.evidence) ? migrated.evidence : [];
      // Admiralty: suy ra trường mới từ số cũ khi mở file cũ, đồng bộ ngược về số cũ khi có trường mới.
      migrated.sources.forEach(src => {
        if (!src || typeof src !== 'object') return;
        const g = String(src.reliabilityGrade || '').toUpperCase();
        if (['A', 'B', 'C', 'D', 'E', 'F'].includes(g)) {
          src.reliabilityGrade = g;
          src.reliability = admiraltyReliabilityFromGrade(g);
        } else {
          src.reliabilityGrade = admiraltyGradeFromReliability(src.reliability);
          src.reliability = admiraltyReliabilityFromGrade(src.reliabilityGrade);
        }
      });
      migrated.evidence.forEach(ev => {
        if (!ev || typeof ev !== 'object') return;
        const g = Number(ev.infoGrade);
        if ([1, 2, 3, 4, 5, 6].includes(g)) {
          ev.infoGrade = g;
          if (g === 6) ev.confidence = null;
          else if (ev.confidence === null || ev.confidence === undefined) ev.confidence = admiraltyConfidenceFromInfoGrade(g);
        } else {
          ev.infoGrade = admiraltyInfoGradeFromConfidence(ev.confidence);
          if (ev.infoGrade === 6) ev.confidence = null;
        }
      });
      migrated.hypotheses = Array.isArray(migrated.hypotheses) ? migrated.hypotheses : [];
      migrated.entities = Array.isArray(migrated.entities) ? migrated.entities : [];
      migrated.links = Array.isArray(migrated.links) ? migrated.links : [];
      migrated.textboxes = Array.isArray(migrated.textboxes) ? migrated.textboxes : [];
      migrated.entities.forEach(entity => {
        if (!Array.isArray(entity.aliases)) entity.aliases = [];
        if (!Array.isArray(entity.identifiers)) entity.identifiers = [];
        if (!Array.isArray(entity.evidenceIds)) entity.evidenceIds = [];
        if (!entity.verificationStatus) entity.verificationStatus = entity.confirmed === false ? 'unverified' : 'confirmed';
        if (!['unverified','suspected','confirmed','disproved'].includes(entity.verificationStatus)) entity.verificationStatus = 'unverified';
        if (!entity.attributes || typeof entity.attributes !== 'object' || Array.isArray(entity.attributes)) entity.attributes = {};
        if (typeof entity.customSvg !== 'string') entity.customSvg = '';
        if (typeof entity.icon !== 'string') entity.icon = '';
        if (typeof entity.shapeText !== 'string') entity.shapeText = '';
        entity.diagramShape = Boolean(entity.diagramShape || entity.type === 'diagram_shape');
        if (entity.customFill === undefined && entity.fillColor && entity.fillColor.toLowerCase() !== '#ffffff') {
          entity.customFill = true;
        }
        const rawEntBw = entity.borderWidth !== undefined ? entity.borderWidth : entity.strokeWidth;
        entity.borderWidth = (rawEntBw !== undefined && Number.isFinite(Number(rawEntBw)))
          ? Math.max(0, Math.min(50, Number(rawEntBw)))
          : 3.5;
        entity.rotation = Number.isFinite(Number(entity.rotation)) ? ((Math.round(Number(entity.rotation)) % 360) + 360) % 360 : 0;
        entity.flipX = Boolean(entity.flipX);
        entity.flipY = Boolean(entity.flipY);
        if (!entity.innerFillColor) entity.innerFillColor = 'transparent';
        if (entity.diagramShape) {
          entity.icon = '';
          entity.customSvg = '';
          entity.imageUrl = '';
        }
      });
      migrated.textboxes.forEach(tb => {
        if (!tb || typeof tb !== 'object') return;
        const rawTbBw = tb.borderWidth !== undefined ? tb.borderWidth : tb.strokeWidth;
        tb.borderWidth = (rawTbBw !== undefined && Number.isFinite(Number(rawTbBw)))
          ? Math.max(0, Math.min(50, Number(rawTbBw)))
          : 1.4;
        tb.rotation = Number.isFinite(Number(tb.rotation)) ? ((Math.round(Number(tb.rotation)) % 360) + 360) % 360 : 0;
        tb.fontFamily = tb.fontFamily || 'Inter, Arial, sans-serif';
        tb.fontSize = Math.max(7, Math.min(96, Number(tb.fontSize) || 14));
        tb.textColor = tb.textColor || '#0f172a';
        const isBold = Boolean(tb.bold || tb.fontWeight === 'bold' || Number(tb.fontWeight) >= 600);
        const isItalic = Boolean(tb.italic || tb.fontStyle === 'italic');
        const isUnderline = Boolean(tb.underline || tb.textDecoration === 'underline');
        tb.bold = isBold;
        tb.fontWeight = isBold ? '700' : '400';
        tb.italic = isItalic;
        tb.fontStyle = isItalic ? 'italic' : 'normal';
        tb.underline = isUnderline;
        tb.textDecoration = isUnderline ? 'underline' : 'none';
        const isWrap = tb.wrapText !== false && tb.wrap !== false;
        tb.wrap = isWrap;
        tb.wrapText = isWrap;
        const align = ['left', 'center', 'right', 'justify'].includes(tb.textAlign || tb.align) ? (tb.textAlign || tb.align) : 'left';
        tb.textAlign = align;
        tb.align = align;
        tb.verticalAlign = ['top', 'middle', 'bottom'].includes(tb.verticalAlign) ? tb.verticalAlign : 'top';
        tb.lineHeight = Number.isFinite(Number(tb.lineHeight)) ? Math.max(1, Math.min(3, Number(tb.lineHeight))) : 1.35;
        if (tb.width !== undefined && Number.isFinite(Number(tb.width))) tb.width = Math.max(40, Number(tb.width));
        if (tb.height !== undefined && Number.isFinite(Number(tb.height))) tb.height = Math.max(28, Number(tb.height));
      });
      migrated.links.forEach(link => {
        if (!Array.isArray(link.evidenceIds)) link.evidenceIds = [];
        if (!link.relationType) link.relationType = 'unspecified';
        link.labelHidden = !!link.labelHidden;
        if (!link.verificationStatus) link.verificationStatus = link.confirmed === false ? 'unverified' : 'confirmed';
        if (!['unverified','suspected','confirmed','disproved'].includes(link.verificationStatus)) link.verificationStatus = 'unverified';
        if (link.confidence === undefined || !Number.isFinite(Number(link.confidence))) link.confidence = link.confirmed === false ? 0.5 : 0.8;
        if (link.validFrom === undefined) link.validFrom = '';
        if (link.validTo === undefined) link.validTo = '';
        link.width = (link.width !== undefined && Number.isFinite(Number(link.width)))
          ? Math.max(0.5, Math.min(100, Number(link.width)))
          : 2.5;
        link.labelAngle = Number.isFinite(Number(link.labelAngle)) ? ((Math.round(Number(link.labelAngle)) % 360) + 360) % 360 : 0;
      });
      // Evidence records are the canonical source of truth. Rebuild the reverse
      // evidenceIds index so records cannot appear attached to another target.
      migrated.entities.forEach(entity => { entity.evidenceIds = []; });
      migrated.links.forEach(link => { link.evidenceIds = []; });
      migrated.evidence.forEach(ev => {
        if (!ev || typeof ev.id !== 'string') return;
        const target = ev.targetType === 'entity'
          ? migrated.entities.find(x => x.id === ev.targetId)
          : ev.targetType === 'link' ? migrated.links.find(x => x.id === ev.targetId) : null;
        if (target && !target.evidenceIds.includes(ev.id)) target.evidenceIds.push(ev.id);
      });
      migrated.diagram = Object.assign({frame:true,ratio:'16:9',width:1600,height:900,background:'#ffffff',borderColor:'#94a3b8',showLegend:true,creator:'',createdAt:new Date().toISOString().slice(0,10),modifiedAt:new Date().toISOString().slice(0,10)}, migrated.diagram || {});
      migrated.schemaVersion = PROJECT_SCHEMA_VERSION;
      return migrated;
    }

    async function restoreAutosave() {
      try {
        const dbSaved = await idbGet('autosave');
        if (dbSaved) {
          const migrated = migrateProjectData(dbSaved);
          if (validateProjectData(migrated)) throw new Error(validateProjectData(migrated));
          state = Object.assign(state, migrated);
          return 'indexeddb';
        }
      } catch (err) {
        console.warn('IndexedDB restore unavailable; using legacy storage.', err);
      }
      const legacy = safeLocalStorageGet(STORAGE_KEY_AUTOSAVE);
      if (legacy) {
        try {
          const parsed = migrateProjectData(JSON.parse(legacy));
          if (!validateProjectData(parsed)) {
            state = Object.assign(state, parsed);
            try { await idbSet('autosave', parsed); } catch (_) {}
            return 'localstorage';
          }
        } catch (_) {}
      }
      return 'empty';
    }
    function validateProjectData(data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Cấu trúc dự án không hợp lệ.';
      if (!Array.isArray(data.entities) || !Array.isArray(data.links)) return 'Dự án phải có danh sách thực thể và liên kết.';
      for (const key of ['layers','textboxes','sources','evidence','hypotheses']) if (data[key] !== undefined && !Array.isArray(data[key])) return `Danh sách ${key} không hợp lệ.`;
      const ids = new Set();
      for (const entity of data.entities) {
        if (!entity || typeof entity !== 'object' || typeof entity.id !== 'string' || !entity.id.trim()) return 'Có thực thể thiếu mã định danh.';
        if (ids.has(entity.id)) return 'Phát hiện mã thực thể bị trùng: ' + entity.id;
        ids.add(entity.id);
        if (![entity.x, entity.y].every(Number.isFinite)) return 'Tọa độ thực thể không hợp lệ: ' + entity.id;
      }
      const linkIds = new Set();
      for (const link of data.links) {
        if (!link || typeof link !== 'object' || typeof link.id !== 'string' || !link.id.trim()) return 'Có liên kết thiếu mã định danh.';
        if (linkIds.has(link.id)) return 'Phát hiện mã liên kết bị trùng: ' + link.id;
        linkIds.add(link.id);
        if (!ids.has(link.source) || !ids.has(link.target)) return 'Liên kết ' + link.id + ' đang trỏ tới thực thể không tồn tại.';
        if (link.waypoints !== undefined && (!Array.isArray(link.waypoints) || link.waypoints.some(w => !w || !Number.isFinite(w.x) || !Number.isFinite(w.y)))) return 'Điểm uốn của liên kết không hợp lệ: ' + link.id;
        if (link.confidence !== undefined && (!Number.isFinite(Number(link.confidence)) || Number(link.confidence) < 0 || Number(link.confidence) > 1)) return 'Độ tin cậy của liên kết phải nằm trong khoảng 0–1: ' + link.id;
        if (link.validFrom && link.validTo && link.validFrom > link.validTo) return 'Khoảng thời gian hiệu lực không hợp lệ: ' + link.id;
      }
      const sourceIds = new Set();
      for (const source of (data.sources || [])) {
        if (!source || typeof source.id !== 'string' || !source.id.trim() || sourceIds.has(source.id)) return 'Nguồn thông tin thiếu ID hoặc bị trùng.';
        sourceIds.add(source.id);
        if (source.url) { try { const parsedUrl = new URL(String(source.url)); if (!['http:','https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) return 'URL nguồn không hợp lệ: chỉ chấp nhận HTTP hoặc HTTPS.'; } catch (_) { return 'URL nguồn không hợp lệ: chỉ chấp nhận HTTP hoặc HTTPS.'; } }
        if (source.reliability !== undefined && source.reliability !== null && (!Number.isFinite(Number(source.reliability)) || Number(source.reliability) < 1 || Number(source.reliability) > 5)) return 'Độ tin cậy nguồn phải từ 1 đến 5 (hoặc để trống/null cho mức F).';
        if (source.reliabilityGrade !== undefined && !['A', 'B', 'C', 'D', 'E', 'F'].includes(String(source.reliabilityGrade).toUpperCase())) return 'Mã độ tin cậy nguồn Admiralty phải từ A đến F.';
      }
      const evidenceIds = new Set();
      const validEvidenceTargets = new Set([
        ...data.entities.map(x => 'entity:' + x.id),
        ...data.links.map(x => 'link:' + x.id)
      ]);
      for (const item of (data.evidence || [])) {
        if (!item || typeof item.id !== 'string' || !item.id.trim() || evidenceIds.has(item.id)) return 'Chứng cứ thiếu ID hoặc bị trùng.';
        evidenceIds.add(item.id);
        if (!sourceIds.has(item.sourceId)) return 'Chứng cứ ' + item.id + ' đang tham chiếu nguồn không tồn tại.';
        if (!['entity','link'].includes(item.targetType) || !validEvidenceTargets.has(item.targetType + ':' + item.targetId)) return 'Chứng cứ ' + item.id + ' đang tham chiếu sai loại hoặc đối tượng đích không tồn tại (' + item.targetType + ':' + item.targetId + ').';
        if (item.confidence !== undefined && item.confidence !== null && (!Number.isFinite(Number(item.confidence)) || Number(item.confidence) < 0 || Number(item.confidence) > 1)) return 'Mức tin cậy chứng cứ phải nằm trong khoảng 0–1 (hoặc null cho mức 6).';
        if (item.infoGrade !== undefined && ![1, 2, 3, 4, 5, 6].includes(Number(item.infoGrade))) return 'Mức độ chính xác thông tin Admiralty phải từ 1 đến 6.';
        if (!['supports','refutes','context'].includes(item.stance)) return 'Vai trò chứng cứ không hợp lệ.';
      }
      if (data.textboxes?.some(t => !t || typeof t.id !== 'string')) return 'Hộp văn bản không hợp lệ.';
      const hypothesisIds = new Set();
      for (const h of (data.hypotheses || [])) { if (!h || typeof h.id !== 'string' || !h.id.trim() || hypothesisIds.has(h.id)) return 'Giả thuyết thiếu ID hoặc bị trùng.'; hypothesisIds.add(h.id); if (!String(h.title||'').trim()) return 'Giả thuyết phải có tiêu đề.'; if (!Array.isArray(h.evidenceLinks)) return 'Danh sách chứng cứ của giả thuyết không hợp lệ.'; for (const x of h.evidenceLinks) if (!evidenceIds.has(x.evidenceId) || !['supports','refutes','context'].includes(x.stance)) return 'Giả thuyết đang tham chiếu chứng cứ không hợp lệ.'; }
      return null;
    }


    // Core Application State
    let state = {
      title: 'Sơ đồ Điều tra Liên kết #01',
      diagram: { frame: true, ratio: '16:9', width: 1600, height: 900, background: '#ffffff', borderColor: '#94a3b8', showLegend: true, creator: '', createdAt: new Date().toISOString().slice(0,10), modifiedAt: new Date().toISOString().slice(0,10) },
      tool: 'select', // 'select' | 'pan' | 'add-entity' | 'link' | 'add-text'
      theme: 'light',
      showGrid: true,
      viewport: { x: 0, y: 0, scale: 1 },
      layers: [
        { id: 'layer_1', name: 'Lớp Chính (Đối tượng & Quan hệ)', visible: true, locked: false }
      ],
      activeLayerId: 'layer_1',
      entities: [],
      links: [],
      textboxes: [],
      sources: [],
      evidence: [],
      hypotheses: [],
      selection: {
        type: null, // 'entity' | 'link' | 'textbox' | 'multi'
        ids: []
      },
      // Multi-segment interactive link creation state
      linkDraft: null // { sourceId, waypoints: [{x, y}], cursor: {x, y} }
    };

    let historyStack = [];
    let redoStack = [];
    let pendingImageUploadEntityId = null;
    let currentEditTarget = null;

    // Pointer / Interaction State
    let interaction = {
      mode: null, // 'pan' | 'drag-entities' | 'drag-waypoint' | 'drag-link-label' | 'drag-textbox' | 'resize' | 'rotate' | 'marquee'
      startScreen: { x: 0, y: 0 },
      startCanvas: { x: 0, y: 0 },
      initialPositions: {},
      targetId: null,
      waypointIndex: -1,
      marqueeRect: null,
      spacePressed: false
    };



    /*************************************************************************
     * HISTORY (UNDO / REDO) & AUTOSAVE
     *************************************************************************/
    function pushHistory() {
      const snapshot = JSON.stringify({
        title: state.title,
        diagram: state.diagram || {},
        layers: state.layers,
        activeLayerId: state.activeLayerId,
        entities: state.entities,
        links: state.links,
        textboxes: state.textboxes, sources: state.sources || [], evidence: state.evidence || [], hypotheses: state.hypotheses || []
      });
      historyStack.push(snapshot);
      if (historyStack.length > 40) historyStack.shift();
      redoStack = [];
    }

    function undo() {
      if (historyStack.length === 0) return showToast('Không có thao tác để hoàn tác');
      const current = JSON.stringify({
        title: state.title,
        diagram: state.diagram || {},
        layers: state.layers,
        activeLayerId: state.activeLayerId,
        entities: state.entities,
        links: state.links,
        textboxes: state.textboxes, sources: state.sources || [], evidence: state.evidence || [], hypotheses: state.hypotheses || []
      });
      redoStack.push(current);
      const prev = JSON.parse(historyStack.pop());
      Object.assign(state, prev);
      state.selection = { type: null, ids: [] };
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    function redo() {
      if (redoStack.length === 0) return showToast('Không có thao tác để làm lại');
      const current = JSON.stringify({
        title: state.title,
        diagram: state.diagram || {},
        layers: state.layers,
        activeLayerId: state.activeLayerId,
        entities: state.entities,
        links: state.links,
        textboxes: state.textboxes, sources: state.sources || [], evidence: state.evidence || [], hypotheses: state.hypotheses || []
      });
      historyStack.push(current);
      const next = JSON.parse(redoStack.pop());
      Object.assign(state, next);
      state.selection = { type: null, ids: [] };
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
    }

    let autosaveTimer = null;
    function scheduleAutosave(preserveModifiedDate = false) {
      if (state.diagram && !preserveModifiedDate) state.diagram.modifiedAt = new Date().toISOString().slice(0,10);
      const statusEl = document.getElementById('autosave-status');
      if (statusEl) statusEl.textContent = 'Đang lưu...';
      clearTimeout(autosaveTimer);
      autosaveTimer = setTimeout(async () => {
        const snapshot = getProjectSnapshot();
        let saved = false;
        try {
          await idbSet('autosave', snapshot);
          saved = true;
          // Keep a compact legacy copy for downgrade compatibility; IndexedDB is primary.
          safeLocalStorageSet(STORAGE_KEY_AUTOSAVE, JSON.stringify(snapshot));
        } catch (e) {
          console.warn('IndexedDB autosave failed; trying localStorage.', e);
          saved = safeLocalStorageSet(STORAGE_KEY_AUTOSAVE, JSON.stringify(snapshot));
        }
        if (statusEl) {
          if (saved) {
            const now = new Date();
            const hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0');
            statusEl.textContent = `Đã lưu tự động • ${hh}:${mm}`;
            statusEl.style.color = '';
          } else {
            statusEl.textContent = 'Không thể lưu — hãy xuất JSON';
            statusEl.style.color = '#dc2626';
          }
        }
      }, 350);
    }

    /*************************************************************************
     * COORDINATE TRANSFORMS & GEOMETRY UTILITIES
     *************************************************************************/
    /* ===== END MODULE: state ===== */
