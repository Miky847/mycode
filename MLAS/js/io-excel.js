// ============================================================================
// js/io-excel.js — Nhập/Xuất Excel quan hệ & gói dự án Excel _LB_PROJECT
// ============================================================================

    /*************************************************************************
     * EXCEL / CSV IMPORT & RELATIONAL ANB EXPORT (SheetJS)
     *************************************************************************/
    /* ===== MODULE: io-excel ===== */
    const EXCEL_MAX_CELL_CHARS = 32000; // Dưới ngưỡng cứng 32767 ký tự/ô của chuẩn Excel (.xlsx)
    const EXCEL_JSON_CHUNK_SIZE = 30000;

    function clampExcelCell(val, maxLen = EXCEL_MAX_CELL_CHARS) {
      if (val === null || val === undefined) return '';
      if (typeof val === 'number' || typeof val === 'boolean') return val;
      // Loại bỏ ký tự điều khiển XML không hợp lệ
      const str = String(val).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
      if (str.length <= maxLen) return str;
      let cut = maxLen - 3;
      const code = str.charCodeAt(cut - 1);
      if (code >= 0xD800 && code <= 0xDBFF) cut--;
      return str.slice(0, cut) + '...';
    }

    function sanitizeRowsForExcel(rows) {
      return (rows || []).map(row => {
        const out = {};
        Object.keys(row || {}).forEach(k => { out[k] = clampExcelCell(row[k]); });
        return out;
      });
    }

    function readWorkbookFromArrayBuffer(arrayBuffer, fileName = '') {
      if (typeof XLSX === 'undefined') {
        throw new Error('Thư viện Excel (SheetJS) chưa tải xong hoặc đang mất kết nối mạng.');
      }
      const lower = String(fileName || '').toLowerCase();
      if (lower.endsWith('.csv')) {
        const text = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer));
        return XLSX.read(text, { type: 'string' });
      }
      return XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' });
    }

    function buildCanonicalProjectSheet(snapshot) {
      const jsonStr = JSON.stringify(snapshot);
      const chunks = [];
      let idx = 0;
      while (idx < jsonStr.length) {
        let end = Math.min(idx + EXCEL_JSON_CHUNK_SIZE, jsonStr.length);
        if (end < jsonStr.length) {
          const code = jsonStr.charCodeAt(end - 1);
          // Tránh cắt đôi cặp UTF-16 surrogate (emoji/ký tự mở rộng)
          if (code >= 0xD800 && code <= 0xDBFF) end--;
        }
        chunks.push(jsonStr.slice(idx, end));
        idx = end;
      }
      if (chunks.length === 0) chunks.push('{}');

      const aoa = [['LINKBOARD_ANB_PROJECT_JSON_V2', chunks.length, jsonStr.length]];
      for (let i = 0; i < chunks.length; i++) {
        aoa.push([chunks[i]]);
      }
      return XLSX.utils.aoa_to_sheet(aoa);
    }

    function extractCanonicalProjectJson(wb) {
      const sheet = wb?.Sheets?.['_LB_PROJECT'];
      if (!sheet) return null;
      const marker = String(sheet['A1']?.v ?? '').trim();

      if (marker === 'LINKBOARD_ANB_PROJECT_JSON_V1') {
        const parts = [];
        for (let r = 2; sheet['A' + r] !== undefined; r++) {
          parts.push(String(sheet['A' + r].v ?? ''));
        }
        if (parts.length === 0) throw new Error('Dữ liệu dự án Excel (V1) trống hoặc bị hỏng.');
        return parts.join('');
      }

      if (marker === 'LINKBOARD_ANB_PROJECT_JSON_V2') {
        const expectedChunks = Number(sheet['B1']?.v || 0);
        const expectedLength = Number(sheet['C1']?.v || 0);
        const parts = [];
        if (expectedChunks > 0) {
          for (let i = 0; i < expectedChunks; i++) {
            const cell = sheet['A' + (i + 2)];
            if (!cell || cell.v === undefined) {
              throw new Error(`Thiếu đoạn dữ liệu dự án #${i + 1}/${expectedChunks} trong sheet _LB_PROJECT.`);
            }
            parts.push(String(cell.v));
          }
        } else {
          for (let r = 2; sheet['A' + r] !== undefined; r++) {
            parts.push(String(sheet['A' + r].v ?? ''));
          }
        }
        const raw = parts.join('');
        if (expectedLength > 0 && raw.length !== expectedLength) {
          throw new Error('Dữ liệu dự án Excel không trọn vẹn (có thể đã bị chỉnh sửa hoặc cắt ngắn ngoài ứng dụng).');
        }
        return raw;
      }

      throw new Error('Cấu trúc dữ liệu dự án Excel trong sheet _LB_PROJECT không hợp lệ.');
    }

    function importRelationalOrExportedSheets(wb) {
      const entSheet = wb.Sheets['Thuc_The_Entities'] || wb.Sheets['Thuc_The'];
      const linkSheet = wb.Sheets['Quan_He_Links'] || wb.Sheets['Quan_He'];
      if (!entSheet && !linkSheet) return false;

      const entRows = entSheet ? XLSX.utils.sheet_to_json(entSheet, { defval: '' }) : [];
      const linkRows = linkSheet ? XLSX.utils.sheet_to_json(linkSheet, { defval: '' }) : [];
      if (entRows.length === 0 && linkRows.length === 0) return false;

      const svgByLabel = new Map();
      if (typeof SVG_REGISTRY !== 'undefined' && SVG_REGISTRY) {
        Object.keys(SVG_REGISTRY).forEach(key => {
          const lbl = SVG_REGISTRY[key]?.label;
          if (lbl) svgByLabel.set(String(lbl).trim().toLowerCase(), key);
        });
      }

      const entities = [];
      const byId = new Map();
      const byName = new Map();
      let hasCoords = false;

      entRows.forEach((row, idx) => {
        const id = String(row.ID || row.id || `e_xl_${idx}_${Date.now()}`).trim();
        const name = String(row.Ten_Thuc_The ?? row.Ten ?? row.name ?? '').trim();
        if (!name && !id) return;

        const xNum = Number(row.X);
        const yNum = Number(row.Y);
        const validXY = row.X !== '' && row.Y !== '' && Number.isFinite(xNum) && Number.isFinite(yNum);
        if (validXY) hasCoords = true;

        const entType = String(row.Loai || 'person_anon').trim() || 'person_anon';
        const isDiagramShape = entType === 'diagram_shape';
        const rawSymbol = String(row.Bieu_Tuong || '').trim();
        const matchedSvg = rawSymbol ? (svgByLabel.get(rawSymbol.toLowerCase()) || '') : '';
        const iconVal = isDiagramShape ? '' : (matchedSvg ? '' : (rawSymbol || '👤'));

        const statusRaw = String(row.Trang_Thai ?? row.Trang_thai ?? 'confirmed').toLowerCase();
        const confirmed = !['unconfirmed', 'unverified', 'suspected', 'false', '0', 'nghi vấn'].some(k => statusRaw.includes(k));
        const ent = {
          id,
          name: name || id,
          subtitle: String(row.Thong_Tin_Phu ?? row.Tieu_de_phu ?? '').trim(),
          type: entType,
          diagramShape: isDiagramShape,
          shape: String(row.Hinh_Dang || 'circle').trim() || 'circle',
          customSvg: matchedSvg,
          icon: iconVal,
          shapeText: isDiagramShape ? (name || '') : '',
          imageUrl: '',
          x: validXY ? xNum : 200,
          y: validXY ? yNum : 160,
          width: 74,
          height: 74,
          rotation: 0,
          strokeColor: '#2563eb',
          fillColor: '#ffffff',
          labelBorderColor: '#cbd5e1',
          textColor: '#0f172a',
          confirmed,
          verificationStatus: confirmed ? 'confirmed' : 'unverified',
          aliases: String(row.Bi_danh || '').split('|').map(s => s.trim()).filter(Boolean),
          identifiers: String(row.Dinh_danh || '').split('|').map(s => s.trim()).filter(Boolean),
          attributes: {},
          evidenceIds: [],
          locked: false,
          layerId: state.activeLayerId
        };
        entities.push(ent);
        byId.set(ent.id, ent);
        if (ent.name) byName.set(ent.name.toLowerCase(), ent);
      });

      const resolveEntityId = (ref) => {
        const key = String(ref || '').trim();
        if (!key) return null;
        if (byId.has(key)) return byId.get(key).id;
        if (byName.has(key.toLowerCase())) return byName.get(key.toLowerCase()).id;
        const created = {
          id: `e_xl_auto_${entities.length}_${Date.now()}`,
          name: key,
          subtitle: '',
          type: 'person_anon',
          diagramShape: false,
          shape: 'circle',
          customSvg: '',
          icon: '👤',
          shapeText: '',
          imageUrl: '',
          x: 200,
          y: 160,
          width: 74,
          height: 74,
          rotation: 0,
          strokeColor: '#d97706',
          fillColor: '#ffffff',
          labelBorderColor: '#cbd5e1',
          textColor: '#0f172a',
          confirmed: true,
          verificationStatus: 'confirmed',
          aliases: [],
          identifiers: [],
          attributes: {},
          evidenceIds: [],
          locked: false,
          layerId: state.activeLayerId
        };
        entities.push(created);
        byId.set(created.id, created);
        byName.set(key.toLowerCase(), created);
        return created.id;
      };

      const links = [];
      linkRows.forEach((row, idx) => {
        const srcId = resolveEntityId(row.ID_nguon ?? row.Doi_Tuong_Nguon ?? row.source);
        const tgtId = resolveEntityId(row.ID_dich ?? row.Doi_Tuong_Dich ?? row.target);
        if (!srcId || !tgtId) return;
        const statusRaw = String(row.Do_Tin_Cay ?? row.Trang_thai ?? 'confirmed').toLowerCase();
        const confirmed = !['unconfirmed', 'unverified', 'nghi vấn', 'false', '0'].some(k => statusRaw.includes(k));
        const confVal = Number(row.Tin_cay);
        links.push({
          id: String(row.ID || `xl_link_${idx}_${Date.now()}`).trim(),
          source: srcId,
          target: tgtId,
          label: String(row.Nhan ?? row.Quan_He ?? '').trim(),
          relationType: String(row.Loai_quan_he || 'unspecified').trim() || 'unspecified',
          arrowMode: String(row.Chieu ?? row.Chieu_Mui_Ten ?? 'right').trim() || 'right',
          confirmed,
          verificationStatus: confirmed ? 'confirmed' : 'unverified',
          confidence: Number.isFinite(confVal) ? Math.min(1, Math.max(0, confVal)) : (confirmed ? 0.8 : 0.5),
          validFrom: String(row.Hieu_luc_tu || '').trim(),
          validTo: String(row.Hieu_luc_den || '').trim(),
          evidenceIds: [],
          curved: true,
          color: confirmed ? '#1e293b' : '#d97706',
          width: 2.2,
          waypoints: [],
          labelOffset: { x: 0, y: 0 },
          labelAngle: 0,
          layerId: state.activeLayerId
        });
      });

      if (entities.length === 0) return false;

      if (!hasCoords) {
        const cols = Math.max(3, Math.ceil(Math.sqrt(entities.length)));
        entities.forEach((ent, i) => {
          ent.x = 200 + (i % cols) * 240;
          ent.y = 160 + Math.floor(i / cols) * 210;
        });
      }

      pushHistory();
      state.entities = entities;
      state.links = links;
      state.selection = { type: null, ids: [] };
      renderAll();
      fitToScreen();
      syncCanvasToMermaid();
      scheduleAutosave();
      showToast(`Đã nhập sơ đồ từ file Excel: ${entities.length} thực thể, ${links.length} quan hệ.`);
      return true;
    }

    function triggerExcelImport() {
      closeAllMenus();
      document.getElementById('excel-file-input').click();
    }

    function handleExcelFileUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const workbook = readWorkbookFromArrayBuffer(e.target.result, file.name);
          // 1. Nếu file chứa dữ liệu dự án chuẩn (_LB_PROJECT), mở trọn vẹn dự án
          if (workbook.Sheets['_LB_PROJECT']) {
            const raw = extractCanonicalProjectJson(workbook);
            const parsed = migrateProjectData(JSON.parse(raw));
            const validationError = validateProjectData(parsed);
            if (validationError) throw new Error(validationError);
            applyImportedProjectObject(parsed);
            return;
          }
          // 2. Nếu là file xuất bảng quan hệ (2 sheet Thuc_The_Entities / Quan_He_Links hoặc Thuc_The / Quan_He)
          if (importRelationalOrExportedSheets(workbook)) return;
          // 3. Mặc định: đọc bảng dữ liệu phẳng ở sheet đầu tiên
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
          buildAnbDiagramFromRows(rows);
        } catch (err) {
          console.error(err);
          showToast('Lỗi đọc file Excel: ' + (err.message || err));
        } finally {
          event.target.value = '';
        }
      };
      reader.onerror = () => {
        showToast('Không thể đọc file Excel từ thiết bị.');
        event.target.value = '';
      };
      reader.readAsArrayBuffer(file);
    }

    function buildAnbDiagramFromRows(rows) {
      if (!rows || rows.length === 0) return showToast('File Excel trống');

      const entityMap = new Map();
      const newLinks = [];

      const getOrCreateEntity = (key, props) => {
        const norm = String(key).trim();
        if (!norm) return null;
        if (!entityMap.has(norm)) {
          entityMap.set(norm, {
            id: 'e_xl_' + entityMap.size + '_' + Date.now(),
            name: norm,
            subtitle: props.subtitle || '',
            type: props.type || 'person_anon',
            shape: 'circle',
            icon: props.icon || '👤',
            imageUrl: '',
            x: 250,
            y: 250,
            width: 74,
            height: 74,
            rotation: 0,
            strokeColor: props.strokeColor || '#2563eb',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: props.confirmed !== false,
            locked: false,
            layerId: state.activeLayerId
          });
        }
        return entityMap.get(norm).id;
      };

      rows.forEach((row, idx) => {
        // Normalize column headers case-insensitively
        const normRow = {};
        Object.keys(row).forEach(k => {
          normRow[k.toLowerCase().trim()] = String(row[k]).trim();
        });

        const name = normRow.name || normRow.ten || normRow['tên'] || normRow['họ tên'] || normRow.subject || normRow.ten_thuc_the || normRow['tên thực thể'] || normRow.source || normRow['nguồn'] || normRow.doi_tuong_nguon || '';
        const tel = normRow.tel || normRow.phone || normRow.sdt || normRow['số điện thoại'] || '';
        const address = normRow.address || normRow.diachi || normRow['địa chỉ'] || '';
        const car = normRow.car || normRow.vehicle || normRow.xe || normRow['biển số'] || '';
        const org = normRow.company || normRow.org || normRow['công ty'] || normRow['tổ chức'] || '';
        const gender = (normRow.gender || normRow.gioitinh || normRow['giới tính'] || '').toLowerCase();
        const role = normRow.role || normRow.vaitro || normRow['vai trò'] || normRow.note || normRow['ghi chú'] || normRow.thong_tin_phu || '';
        const target = normRow.target || normRow.lienhe || normRow['đối tượng liên hệ'] || normRow['đích'] || normRow.doi_tuong_dich || '';
        const relation = normRow.relation || normRow.quanhe || normRow['quan hệ'] || normRow.quan_he || 'Liên hệ';
        const confirmedStr = (normRow.confirmed || normRow.xacnhan || 'true').toLowerCase();
        const isConfirmed = !['false', '0', 'no', 'unconfirm', 'unconfirmed', 'nghi vấn', 'chưa xác nhận'].includes(confirmedStr);

        if (!name) return;

        // Use a neutral person symbol when gender is not specified; do not add a gender-status label.
        let personIcon = '👤';
        let personColor = '#d97706';
        if (['nam', 'male', 'm', 'trai'].includes(gender)) {
          personIcon = '👨';
          personColor = '#2563eb';
        } else if (['nữ', 'nu', 'female', 'f', 'gái'].includes(gender)) {
          personIcon = '👩';
          personColor = '#2563eb';
        }

        const personId = getOrCreateEntity(name, {
          subtitle: role || '',
          icon: personIcon,
          strokeColor: personColor,
          confirmed: isConfirmed
        });

        if (tel) {
          const telId = getOrCreateEntity(tel, { subtitle: 'Số điện thoại', icon: '📱', strokeColor: '#059669', confirmed: true });
          newLinks.push({ id: `xl_tel_${idx}`, source: personId, target: telId, label: 'Sử dụng SĐT', confirmed: true, arrowMode: 'right', curved: true, color: '#1e293b', width: 2.2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: state.activeLayerId });
        }
        if (car) {
          const carId = getOrCreateEntity(car, { subtitle: 'Phương tiện', icon: '🚗', strokeColor: '#d97706', confirmed: true });
          newLinks.push({ id: `xl_car_${idx}`, source: personId, target: carId, label: 'Sở hữu xe', confirmed: true, arrowMode: 'right', curved: true, color: '#1e293b', width: 2.2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: state.activeLayerId });
        }
        if (address) {
          const addrId = getOrCreateEntity(address, { subtitle: 'Địa chỉ', icon: '📍', strokeColor: '#dc2626', confirmed: true });
          newLinks.push({ id: `xl_addr_${idx}`, source: personId, target: addrId, label: 'Cư trú / Lui tới', confirmed: true, arrowMode: 'right', curved: true, color: '#1e293b', width: 2.2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: state.activeLayerId });
        }
        if (org) {
          const orgId = getOrCreateEntity(org, { subtitle: 'Tổ chức / Pháp nhân', icon: '🏢', strokeColor: '#7c3aed', confirmed: true });
          newLinks.push({ id: `xl_org_${idx}`, source: personId, target: orgId, label: 'Liên quan tổ chức', confirmed: true, arrowMode: 'right', curved: true, color: '#1e293b', width: 2.2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: state.activeLayerId });
        }
        if (target) {
          const tgtId = getOrCreateEntity(target, { subtitle: 'Đối tượng liên quan', icon: '👤', strokeColor: '#d97706', confirmed: isConfirmed });
          newLinks.push({ id: `xl_rel_${idx}`, source: personId, target: tgtId, label: relation, confirmed: isConfirmed, arrowMode: 'right', curved: true, color: isConfirmed ? '#1e293b' : '#d97706', width: 2.2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: state.activeLayerId });
        }
      });

      const entList = Array.from(entityMap.values());
      if (entList.length === 0) {
        return showToast('Không tìm thấy cột dữ liệu hợp lệ (cần ít nhất cột name / Họ tên / Ten_Thuc_The). Hãy tải file Excel mẫu để xem cấu trúc.');
      }

      pushHistory();
      // Arrange entities nicely in concentric / grid coordinates
      const cols = Math.max(3, Math.ceil(Math.sqrt(entList.length)));
      entList.forEach((ent, i) => {
        ent.x = 200 + (i % cols) * 240;
        ent.y = 160 + Math.floor(i / cols) * 210;
      });

      state.entities = entList;
      state.links = newLinks;
      state.selection = { type: null, ids: [] };
      renderAll();
      fitToScreen();
      syncCanvasToMermaid();
      scheduleAutosave();
      showToast(`Đã tự dựng sơ đồ ANB: ${entList.length} thực thể, ${newLinks.length} quan hệ`);
    }

    function downloadSampleExcel() {
      closeAllMenus();
      if (typeof XLSX === 'undefined') return showToast('Đang tải thư viện Excel...');
      const sampleRows = [
        { name: 'Nguyễn Văn Hùng', gender: 'Nam', role: 'Đối tượng chính', tel: '0912.345.678', car: '30H-886.68', address: '120 Cầu Giấy, HN', company: '', target: 'Trần Thị Mai', relation: 'Chuyển khoản 450tr', confirmed: 'false' },
        { name: 'Trần Thị Mai', gender: 'Nữ', role: 'Kế toán', tel: '', car: '', address: '', company: 'Công ty Hoàng Kim', target: 'Nhân vật Ẩn danh #3', relation: 'Nghi vấn gặp mặt', confirmed: 'false' },
        { name: 'Nhân vật Ẩn danh #3', gender: '', role: '', tel: '', car: '', address: '', company: '', target: '', relation: '', confirmed: 'true' }
      ];
      const ws = XLSX.utils.json_to_sheet(sampleRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'DuLieu_ANB');
      XLSX.writeFile(wb, 'Mau_Nhap_Lieu_ANB.xlsx');
    }

    function exportRelationalExcel() {
      closeAllMenus();
      if (typeof XLSX === 'undefined') return showToast('Đang tải thư viện Excel...');
      try {
        const idToName = {};
        state.entities.forEach(e => { idToName[e.id] = String(e.name || '').replace(/\n/g, ' '); });

        const entitySheetRows = sanitizeRowsForExcel(state.entities.map((e, idx) => ({
          STT: idx + 1,
          ID: e.id,
          Ten_Thuc_The: (e.name || e.shapeText || '').replace(/\n/g, ' '),
          Thong_Tin_Phu: (e.subtitle || '').replace(/\n/g, ' | '),
          Bieu_Tuong: (e.customSvg && typeof SVG_REGISTRY !== 'undefined' && SVG_REGISTRY[e.customSvg]) ? SVG_REGISTRY[e.customSvg].label : (e.icon || ''),
          Hinh_Dang: e.shape,
          Trang_Thai: e.confirmed ? 'Confirmed' : 'Unconfirmed'
        })));

        const linkSheetRows = sanitizeRowsForExcel(state.links.map((l, idx) => ({
          STT: idx + 1,
          Doi_Tuong_Nguon: idToName[l.source] || l.source,
          Quan_He: l.label || '',
          Doi_Tuong_Dich: idToName[l.target] || l.target,
          Chieu_Mui_Ten: l.arrowMode,
          Do_Tin_Cay: l.confirmed ? 'Confirmed (Xác nhận)' : 'Unconfirmed (Nghi vấn)'
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(entitySheetRows), 'Thuc_The_Entities');
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(linkSheetRows), 'Quan_He_Links');
        const safeName = (state.title || 'So_do_ANB').replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, '_');
        XLSX.writeFile(wb, `${safeName}_QuanHe_ANB.xlsx`, { compression: true });
        showToast('Đã xuất file Excel quan hệ thành công');
      } catch (err) {
        console.error(err);
        showToast('Không thể xuất file Excel quan hệ: ' + (err.message || err));
      }
    }

    /*************************************************************************
     * FULL PROJECT EXCEL WORKBOOK (round-trip container + readable sheets)
     * Chunked JSON in hidden _LB_PROJECT sheet avoids Excel's 32,767-char cell limit.
     *************************************************************************/
    function buildExcelProjectWorkbook() {
      if (typeof XLSX === 'undefined') throw new Error('Thư viện Excel chưa sẵn sàng.');
      {
        const snapshot = getProjectSnapshot();
        const wb = XLSX.utils.book_new();
        const add = (name, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sanitizeRowsForExcel(rows)), name);
        add('Thuc_The', (snapshot.entities || []).map(e => ({ ID: e.id, Ten: e.name, Loai: e.type, Tieu_de_phu: e.subtitle || '', Bi_danh: (e.aliases || []).join(' | '), Dinh_danh: (e.identifiers || []).join(' | '), Trang_thai: e.verificationStatus || '', X: e.x, Y: e.y })));
        add('Quan_He', (snapshot.links || []).map(l => ({ ID: l.id, ID_nguon: l.source, ID_dich: l.target, Nhan: l.label || '', Loai_quan_he: l.relationType || '', Chieu: l.arrowMode || '', Trang_thai: l.verificationStatus || '', Tin_cay: l.confidence, Hieu_luc_tu: l.validFrom || '', Hieu_luc_den: l.validTo || '', ID_chung_cu: (l.evidenceIds || []).join(' | ') })));
        add('Nguon', (snapshot.sources || []).map(x => ({ ID: x.id, Tieu_de: x.title || '', Tac_gia_co_quan: x.publisher || '', URL: x.url || '', Ngay_cong_bo: x.publishedAt || '', Do_tin_cay: x.reliability })));
        add('Chung_Cu', (snapshot.evidence || []).map(x => ({ ID: x.id, ID_nguon: x.sourceId, Loai_doi_tuong: x.targetType, ID_doi_tuong: x.targetId, Vai_tro: x.stance, Tin_cay: x.confidence, Noi_dung: x.note || '', Ngay_thu_thap: x.collectedAt || '' })));
        add('Gia_Thuyet', (snapshot.hypotheses || []).map(h => ({ ID: h.id, Tieu_de: h.title, Mo_ta: h.description || '', Trang_thai: h.status || 'open', Chung_cu: (h.evidenceLinks || []).map(x => `${x.evidenceId}:${x.stance}`).join(' | ') })));
        add('Lop', (snapshot.layers || []).map(x => ({ ID: x.id, Ten: x.name || '', Hien: x.visible !== false, Khoa: !!x.locked })));
        add('Van_Ban', (snapshot.textboxes || []).map(x => ({
          ID: x.id,
          Noi_dung: x.text || x.content || '',
          X: x.x,
          Y: x.y,
          Rong: x.width ?? '',
          Cao: x.height ?? '',
          Font: x.fontFamily || 'Inter, Arial, sans-serif',
          Co_chu: Number(x.fontSize) || 14,
          Mau_chu: x.textColor || '#0f172a',
          Dam: Boolean(x.bold || x.fontWeight === 'bold' || Number(x.fontWeight) >= 600),
          Nghieng: Boolean(x.italic || x.fontStyle === 'italic'),
          Gach_chan: Boolean(x.underline || x.textDecoration === 'underline'),
          Xuong_dong: x.wrapText !== false && x.wrap !== false,
          Can_le: x.textAlign || x.align || 'left',
          Gian_dong: Number.isFinite(Number(x.lineHeight)) ? Number(x.lineHeight) : 1.35,
          Mau_nen: x.bgColor || '#ffffff',
          Mau_vien: x.borderColor || '#3b82f6',
          Do_day_vien: x.borderWidth ?? 1.4,
          Goc_xoay: x.rotation || 0,
          Lop: x.layerId || ''
        })));

        // Lưu toàn bộ JSON theo từng đoạn 30.000 ký tự để không bao giờ vượt giới hạn 32.767 ký tự/ô
        const canonical = buildCanonicalProjectSheet(snapshot);
        XLSX.utils.book_append_sheet(wb, canonical, '_LB_PROJECT');
        wb.Workbook = wb.Workbook || {};
        wb.Workbook.Sheets = wb.SheetNames.map(name => ({
          name,
          Hidden: name === '_LB_PROJECT' ? 2 : 0
        }));

        const filename = `${getSafeFileName()}_DuAn_ANB.xlsx`;
        return { wb, filename };
      }
    }
    function exportExcelProject() {
      closeAllMenus();
      if (typeof XLSX === 'undefined') return showToast('Thư viện Excel chưa sẵn sàng.');
      try {
        const { wb, filename } = buildExcelProjectWorkbook();
        XLSX.writeFile(wb, filename, { compression: true });
        if (window.anbMarkSaved) window.anbMarkSaved();
        showToast('Đã lưu toàn bộ dự án Excel (.xlsx), gồm thực thể, quan hệ, nguồn và chứng cứ.');
      } catch (err) {
        console.error(err);
        showToast('Không thể tạo file dự án Excel: ' + (err.message || err));
      }
    }

    function triggerExcelProjectImport() {
      closeAllMenus();
      document.getElementById('excel-project-file-input').click();
    }

    function handleExcelProjectFileUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      if (file.size > 50 * 1024 * 1024) {
        showToast('File dự án Excel vượt quá giới hạn 50 MB.');
        event.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const wb = readWorkbookFromArrayBuffer(e.target.result, file.name);
          if (wb.Sheets['_LB_PROJECT']) {
            const raw = extractCanonicalProjectJson(wb);
            const parsed = migrateProjectData(JSON.parse(raw));
            const validationError = validateProjectData(parsed);
            if (validationError) throw new Error(validationError);
            applyImportedProjectObject(parsed);
            return;
          }
          // Fallback: nếu người dùng mở file xuất bảng quan hệ hoặc file bị mất sheet _LB_PROJECT
          if (importRelationalOrExportedSheets(wb)) return;
          throw new Error('Không tìm thấy dữ liệu dự án trong file Excel này. Hãy dùng chức năng “Lưu dự án Excel” hoặc “Nhập dữ liệu Excel / CSV”.');
        } catch (err) {
          console.error(err);
          showToast('Không mở được dự án Excel: ' + (err.message || err));
        } finally {
          event.target.value = '';
        }
      };
      reader.onerror = () => {
        showToast('Không đọc được file Excel.');
        event.target.value = '';
      };
      reader.readAsArrayBuffer(file);
    }

    /*************************************************************************
     * CLEAN EXPORT (SVG, PNG, JPG, PDF, JSON) & SAVED LIBRARY
     *************************************************************************/
    /* ===== END MODULE: io-excel ===== */
