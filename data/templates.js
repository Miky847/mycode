// ============================================================================
// data/templates.js — Dữ liệu mẫu sơ đồ phân tích & hàm nạp mẫu
// ============================================================================

    function createAnbDefaultData() {
      return {
        title: 'Sơ đồ Điều tra Liên kết #01',
        layers: [
          { id: 'layer_1', name: 'Đối tượng & Quan hệ chính', visible: true, locked: false },
          { id: 'layer_2', name: 'Nghi vấn & Tài sản liên quan', visible: true, locked: false }
        ],
        activeLayerId: 'layer_1',
        entities: [
          {
            id: 'e_phone',
            name: '0912.345.678',
            subtitle: 'Nhà mạng: Vinaphone',
            type: 'phone',
            shape: 'circle',
            icon: '📱',
            imageUrl: '',
            x: 170,
            y: 120,
            width: 72,
            height: 72,
            rotation: 0,
            strokeColor: '#059669',
            fillColor: '#ffffff',
            labelBorderColor: '#3b82f6',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_1'
          },
          {
            id: 'e_hung',
            name: 'Nguyễn Văn Hùng',
            subtitle: 'CCCD: 00108500xxxx\nVai trò: Đối tượng chính',
            type: 'person_male',
            shape: 'circle',
            icon: '👨',
            imageUrl: '',
            x: 490,
            y: 265,
            width: 76,
            height: 76,
            rotation: 0,
            strokeColor: '#2563eb',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_1'
          },
          {
            id: 'e_mai',
            name: 'Trần Thị Mai',
            subtitle: 'Vai trò: Kế toán',
            type: 'person_female',
            shape: 'circle',
            icon: '👩',
            imageUrl: '',
            x: 645,
            y: 265,
            width: 76,
            height: 76,
            rotation: 0,
            strokeColor: '#2563eb',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_1'
          },
          {
            id: 'e_anon',
            name: 'Nhân vật Ẩn danh #3',
            subtitle: '',
            type: 'person_anon',
            shape: 'circle',
            icon: '👤',
            imageUrl: '',
            x: 890,
            y: 265,
            width: 76,
            height: 76,
            rotation: 0,
            strokeColor: '#d97706',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_2'
          },
          {
            id: 'e_car',
            name: '30H-886.68',
            subtitle: 'Hiệu xe: Toyota Camry',
            type: 'vehicle',
            shape: 'circle',
            icon: '🚗',
            imageUrl: '',
            x: 645,
            y: 470,
            width: 74,
            height: 74,
            rotation: 0,
            strokeColor: '#d97706',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_2'
          },
          {
            id: 'e_addr',
            name: '120 Cầu Giấy, HN',
            subtitle: 'Loại: Văn phòng',
            type: 'location',
            shape: 'circle',
            icon: '📍',
            imageUrl: '',
            x: 890,
            y: 470,
            width: 74,
            height: 74,
            rotation: 0,
            strokeColor: '#dc2626',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_1'
          },
          {
            id: 'e_company',
            name: 'Công ty Hoàng Kim',
            subtitle: 'MST: 0109876543',
            type: 'org',
            shape: 'circle',
            icon: '🏢',
            imageUrl: '',
            x: 410,
            y: 660,
            width: 76,
            height: 76,
            rotation: 0,
            strokeColor: '#7c3aed',
            fillColor: '#ffffff',
            labelBorderColor: '#cbd5e1',
            textColor: '#0f172a',
            confirmed: true,
            locked: false,
            layerId: 'layer_1'
          }
        ],
        links: [
          {
            id: 'l_1',
            source: 'e_hung',
            target: 'e_phone',
            label: 'Sử dụng SĐT',
            confirmed: true,
            arrowMode: 'right',
            curved: true,
            color: '#1e293b',
            width: 2.5,
            waypoints: [],
            labelOffset: { x: 0, y: 0 },
            labelAngle: 0,
            layerId: 'layer_1'
          },
          {
            id: 'l_2',
            source: 'e_hung',
            target: 'e_mai',
            label: 'Chuyển khoản 450tr',
            confirmed: false,
            arrowMode: 'right',
            curved: true,
            color: '#d97706',
            width: 2.5,
            waypoints: [{ x: 568, y: 215 }],
            labelOffset: { x: 0, y: -12 },
            labelAngle: 0,
            layerId: 'layer_2'
          },
          {
            id: 'l_3',
            source: 'e_mai',
            target: 'e_anon',
            label: 'Nghi vấn gặp mặt',
            confirmed: false,
            arrowMode: 'right',
            curved: true,
            color: '#d97706',
            width: 2.5,
            waypoints: [],
            labelOffset: { x: 0, y: 0 },
            labelAngle: 0,
            layerId: 'layer_2'
          },
          {
            id: 'l_4',
            source: 'e_hung',
            target: 'e_car',
            label: 'Sở hữu xe',
            confirmed: true,
            arrowMode: 'right',
            curved: true,
            color: '#1e293b',
            width: 2.5,
            waypoints: [],
            labelOffset: { x: -16, y: 5 },
            labelAngle: 0,
            layerId: 'layer_2'
          },
          {
            id: 'l_5',
            source: 'e_hung',
            target: 'e_addr',
            label: 'Thường xuyên lui tới',
            confirmed: true,
            arrowMode: 'right',
            curved: true,
            color: '#1e293b',
            width: 2.5,
            waypoints: [],
            labelOffset: { x: 10, y: -6 },
            labelAngle: 0,
            layerId: 'layer_1'
          },
          {
            id: 'l_6',
            source: 'e_mai',
            target: 'e_company',
            label: 'Điều hành',
            confirmed: true,
            arrowMode: 'right',
            curved: true,
            color: '#1e293b',
            width: 2.5,
            waypoints: [],
            labelOffset: { x: -18, y: 12 },
            labelAngle: 0,
            layerId: 'layer_1'
          }
        ],
        textboxes: []
      };
    }

    function createCrimeTriangleTemplate() {
      return {
        title: 'Tam giác Phân tích Tội phạm (Crime Triangle)',
        layers: [{ id: 'layer_1', name: 'Tam giác Tội phạm & Kiểm soát', visible: true, locked: false }],
        activeLayerId: 'layer_1',
        entities: [
          // Core Triangle (Inner)
          { id: 'ct_offender', name: 'ĐỐI TƯỢNG GÂY ÁN\n(Motivated Offender)', subtitle: 'Động cơ, tiền án, công cụ', type: 'person_male', shape: 'triangle', icon: '🕵️', imageUrl: '', x: 520, y: 220, width: 84, height: 84, rotation: 0, strokeColor: '#dc2626', fillColor: '#fef2f2', labelBorderColor: '#fca5a5', textColor: '#7f1d1d', confirmed: true, locked: false, layerId: 'layer_1' },
          { id: 'ct_target', name: 'NẠN NHÂN / MỤC TIÊU\n(Suitable Target)', subtitle: 'Tài sản giá trị, sơ hở bảo vệ', type: 'person_female', shape: 'circle', icon: '🎯', imageUrl: '', x: 360, y: 460, width: 84, height: 84, rotation: 0, strokeColor: '#2563eb', fillColor: '#eff6ff', labelBorderColor: '#93c5fd', textColor: '#1e3a8a', confirmed: true, locked: false, layerId: 'layer_1' },
          { id: 'ct_place', name: 'ĐỊA ĐIỂM / KHÔNG GIAN\n(Crime Place / Hotspot)', subtitle: 'Điểm nóng, thiếu chiếu sáng', type: 'location', shape: 'diamond', icon: '📍', imageUrl: '', x: 680, y: 460, width: 86, height: 86, rotation: 0, strokeColor: '#d97706', fillColor: '#fffbeb', labelBorderColor: '#fcd34d', textColor: '#78350f', confirmed: true, locked: false, layerId: 'layer_1' },
          // Outer Guardians/Controllers
          { id: 'ct_handler', name: 'NGƯỜI KIỂM SOÁT\n(Handler)', subtitle: 'Gia đình, giám sát giáo dục', type: 'person_anon', shape: 'hexagon', icon: '👁️', imageUrl: '', x: 520, y: 65, width: 76, height: 76, rotation: 0, strokeColor: '#475569', fillColor: '#f8fafc', labelBorderColor: '#cbd5e1', textColor: '#0f172a', confirmed: false, locked: false, layerId: 'layer_1' },
          { id: 'ct_guardian', name: 'NGƯỜI BẢO VỆ\n(Capable Guardian)', subtitle: 'Cảnh sát khu vực, người dân, camera', type: 'org', shape: 'hexagon', icon: '🛡️', imageUrl: '', x: 160, y: 540, width: 76, height: 76, rotation: 0, strokeColor: '#059669', fillColor: '#ecfdf5', labelBorderColor: '#6ee7b7', textColor: '#064e3b', confirmed: false, locked: false, layerId: 'layer_1' },
          { id: 'ct_manager', name: 'NGƯỜI QUẢN LÝ ĐỊA BÀN\n(Place Manager)', subtitle: 'Chủ cơ sở, bảo vệ tòa nhà', type: 'org', shape: 'hexagon', icon: '🏢', imageUrl: '', x: 880, y: 540, width: 76, height: 76, rotation: 0, strokeColor: '#7c3aed', fillColor: '#f5f3ff', labelBorderColor: '#c4b5fd', textColor: '#2e1065', confirmed: false, locked: false, layerId: 'layer_1' }
        ],
        links: [
          { id: 'ctl_1', source: 'ct_offender', target: 'ct_target', label: 'Xâm hại / Tác động', confirmed: true, arrowMode: 'both', curved: false, color: '#dc2626', width: 3, waypoints: [], labelOffset: { x: -25, y: 0 }, labelAngle: 0, layerId: 'layer_1' },
          { id: 'ctl_2', source: 'ct_target', target: 'ct_place', label: 'Hiện diện tại', confirmed: true, arrowMode: 'both', curved: false, color: '#2563eb', width: 3, waypoints: [], labelOffset: { x: 0, y: 12 }, labelAngle: 0, layerId: 'layer_1' },
          { id: 'ctl_3', source: 'ct_place', target: 'ct_offender', label: 'Lợi dụng địa bàn', confirmed: true, arrowMode: 'both', curved: false, color: '#d97706', width: 3, waypoints: [], labelOffset: { x: 25, y: 0 }, labelAngle: 0, layerId: 'layer_1' },
          { id: 'ctl_4', source: 'ct_handler', target: 'ct_offender', label: 'Thiếu kiểm soát', confirmed: false, arrowMode: 'right', curved: true, color: '#64748b', width: 2, waypoints: [], labelOffset: { x: 45, y: 0 }, labelAngle: 0, layerId: 'layer_1' },
          { id: 'ctl_5', source: 'ct_guardian', target: 'ct_target', label: 'Thiếu bảo vệ', confirmed: false, arrowMode: 'right', curved: true, color: '#059669', width: 2, waypoints: [], labelOffset: { x: 0, y: -14 }, labelAngle: 0, layerId: 'layer_1' },
          { id: 'ctl_6', source: 'ct_manager', target: 'ct_place', label: 'Buông lỏng quản lý', confirmed: false, arrowMode: 'right', curved: true, color: '#7c3aed', width: 2, waypoints: [], labelOffset: { x: 0, y: -14 }, labelAngle: 0, layerId: 'layer_1' }
        ],
        textboxes: [
          { id: 'tb_ct_title', text: 'MÔ HÌNH TAM GIÁC TỘI PHẠM (PROBLEM ANALYSIS TRIANGLE)\nTội phạm xảy ra khi 3 yếu tố hội tụ và thiếu vắng 3 lớp kiểm soát vòng ngoài', x: 520, y: 660, width: 460, height: 54, rotation: 0, bgColor: '#eff6ff', borderColor: '#3b82f6', textColor: '#1e3a8a', confirmed: true, attachedLinkId: null, locked: false, layerId: 'layer_1' }
        ]
      };
    }

    function createCrimeScriptTemplate() {
      const stages = [
        { id: 'cs_1', name: '1. Chuẩn bị\n(Preparation)', subtitle: 'Cấu kết đồng bọn, lên kế hoạch', icon: '📋', color: '#475569', x: 110, y: 200 },
        { id: 'cs_2', name: '2. Tiếp cận\n(Entry)', subtitle: 'Di chuyển tới hiện trường/mục tiêu', icon: '🚗', color: '#2563eb', x: 270, y: 200 },
        { id: 'cs_3', name: '3. Tiền điều kiện\n(Pre-condition)', subtitle: 'Trinh sát, vô hiệu hóa cảnh giới', icon: '👁️', color: '#0284c7', x: 430, y: 200 },
        { id: 'cs_4', name: '4. Công cụ hỗ trợ\n(Instrumental)', subtitle: 'Sử dụng SIM rác, tài khoản ảo', icon: '📱', color: '#7c3aed', x: 590, y: 200 },
        { id: 'cs_5', name: '5. Khởi phát\n(Initiation)', subtitle: 'Tiếp xúc nạn nhân / Đột nhập', icon: '⚡', color: '#d97706', x: 750, y: 200 },
        { id: 'cs_6', name: '6. Thực hiện\n(Execution)', subtitle: 'Chiếm đoạt tài sản / Gây án', icon: '🚨', color: '#dc2626', x: 910, y: 200 },
        { id: 'cs_7', name: '7. Rút lui & Tiêu thụ\n(Exit & Post)', subtitle: 'Tẩu tán tang vật, rửa tiền', icon: '💰', color: '#059669', x: 1070, y: 200 }
      ];

      const entities = stages.map(s => ({
        id: s.id,
        name: s.name,
        subtitle: s.subtitle,
        type: 'stage',
        shape: 'rect',
        icon: s.icon,
        imageUrl: '',
        x: s.x,
        y: s.y,
        width: 96,
        height: 68,
        rotation: 0,
        strokeColor: s.color,
        fillColor: '#ffffff',
        labelBorderColor: '#cbd5e1',
        textColor: '#0f172a',
        confirmed: true,
        locked: false,
        layerId: 'layer_1'
      }));

      // Add Intervention Points row below
      entities.push(
        { id: 'cs_int_1', name: 'Điểm chặn 1:\nKiểm soát nguồn', subtitle: 'Quản lý đối tượng hình sự', type: 'shield', shape: 'hexagon', icon: '🛡️', imageUrl: '', x: 270, y: 410, width: 74, height: 74, rotation: 0, strokeColor: '#059669', fillColor: '#ecfdf5', labelBorderColor: '#6ee7b7', textColor: '#064e3b', confirmed: false, locked: false, layerId: 'layer_1' },
        { id: 'cs_int_2', name: 'Điểm chặn 2:\nPhong tỏa SIM/TK', subtitle: 'Chặn giao dịch đáng ngờ', type: 'shield', shape: 'hexagon', icon: '🔒', imageUrl: '', x: 590, y: 410, width: 74, height: 74, rotation: 0, strokeColor: '#059669', fillColor: '#ecfdf5', labelBorderColor: '#6ee7b7', textColor: '#064e3b', confirmed: false, locked: false, layerId: 'layer_1' },
        { id: 'cs_int_3', name: 'Điểm chặn 3:\nTruy vết dòng tiền', subtitle: 'Đóng băng & thu hồi tang vật', type: 'shield', shape: 'hexagon', icon: '🔍', imageUrl: '', x: 910, y: 410, width: 74, height: 74, rotation: 0, strokeColor: '#059669', fillColor: '#ecfdf5', labelBorderColor: '#6ee7b7', textColor: '#064e3b', confirmed: false, locked: false, layerId: 'layer_1' }
      );

      const links = [];
      for (let i = 0; i < stages.length - 1; i++) {
        links.push({
          id: `csl_${i + 1}`,
          source: stages[i].id,
          target: stages[i + 1].id,
          label: `Bước ${i + 1}→${i + 2}`,
          confirmed: true,
          arrowMode: 'right',
          curved: false,
          color: '#1e293b',
          width: 2.5,
          waypoints: [],
          labelOffset: { x: 0, y: -14 },
          labelAngle: 0,
          layerId: 'layer_1'
        });
      }
      links.push(
        { id: 'csl_i1', source: 'cs_int_1', target: 'cs_2', label: 'Can thiệp sớm', confirmed: false, arrowMode: 'right', curved: true, color: '#059669', width: 2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: 'layer_1' },
        { id: 'csl_i2', source: 'cs_int_2', target: 'cs_4', label: 'Ngắt kết nối', confirmed: false, arrowMode: 'right', curved: true, color: '#059669', width: 2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: 'layer_1' },
        { id: 'csl_i3', source: 'cs_int_3', target: 'cs_6', label: 'Bắt quả tang / Thu hồi', confirmed: false, arrowMode: 'right', curved: true, color: '#059669', width: 2, waypoints: [], labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: 'layer_1' }
      );

      return {
        title: 'Kịch bản Tội phạm (Crime Script Analysis)',
        layers: [{ id: 'layer_1', name: 'Chuỗi Hành vi & Điểm Can thiệp', visible: true, locked: false }],
        activeLayerId: 'layer_1',
        entities,
        links,
        textboxes: []
      };
    }

    function createSaraTemplate() {
      // Bố cục chu trình SARA giống sơ đồ gốc: 4 khối chữ ở 4 góc, mũi tên xanh đậm (dòng chính) ở ngoài,
      // mũi tên xanh nhạt (phản hồi / lặp lại) ở trong. Mỗi giai đoạn là một thực thể trong suốt, chữ nằm trong hình.
      const DARK = '#14532d';
      const LIGHT = '#7ab648';
      const stage = (id, name, shapeText, x, y) => ({
        id, name, subtitle: '', type: 'stage', shape: 'rect', icon: '', imageUrl: '', x, y, width: 250, height: 100, rotation: 0,
        strokeColor: 'transparent', fillColor: 'transparent', labelBorderColor: LIGHT, textColor: '#0f172a', labelHidden: true,
        shapeText, shapeTextColor: '#0f172a', shapeBold: false, shapeWrap: false, shapeAlign: 'left', shapeFontSize: 13, shapeFontRef: 100,
        shapeHeadLines: 1, shapeHeadColor: LIGHT, shapeHeadScale: 1.25, shapeHeadGap: 4, shapeHeadAlign: 'center',
        confirmed: true, locked: false, layerId: 'layer_1'
      });
      const link = (id, source, target, color, width, curved, waypoints) => ({
        id, source, target, label: '', confirmed: true, arrowMode: 'right', curved, color, width,
        waypoints, labelOffset: { x: 0, y: 0 }, labelAngle: 0, layerId: 'layer_1'
      });
      return {
        title: 'Mô hình Phân tích Vấn đề SARA',
        layers: [{ id: 'layer_1', name: 'Chu trình SARA', visible: true, locked: false }],
        activeLayerId: 'layer_1',
        entities: [
          stage('s_1', '1. SCANNING (Rà soát & Nhận diện)', 'SCANNING\nXác định và ưu tiên các vấn đề.\nChọn một vấn đề cụ thể\nđể phân tích.', 380, 250),
          stage('s_2', '2. ANALYSIS (Phân tích Nguyên nhân)', 'ANALYSIS\nThu thập, phân tích thông tin để\nxác định điều gì thúc đẩy và\ntạo điều kiện cho vấn đề.', 1000, 250),
          stage('s_3', '3. RESPONSE (Triển khai Giải pháp)', 'RESPONSE\nTriển khai giải pháp nhằm giảm các\nnguyên nhân và yếu tố thuận lợi.\nPhối hợp đối tác để đa dạng\nhóa các phương án ứng phó.', 1000, 560),
          stage('s_4', '4. ASSESSMENT (Đánh giá Hiệu quả)', 'ASSESSMENT\nĐánh giá tác động của giải pháp\nvà chia sẻ bài học kinh nghiệm.', 380, 560)
        ],
        links: [
          link('sl_1', 's_1', 's_2', DARK, 9, true, [{ x: 520, y: 120 }, { x: 690, y: 72 }, { x: 860, y: 120 }]),
          link('sl_2', 's_2', 's_3', DARK, 9, true, [{ x: 1090, y: 405 }]),
          link('sl_3', 's_3', 's_4', DARK, 9, true, [{ x: 880, y: 695 }, { x: 690, y: 742 }, { x: 500, y: 695 }]),
          link('sl_4', 's_4', 's_1', DARK, 9, true, [{ x: 290, y: 405 }]),
          link('sl_5', 's_2', 's_1', LIGHT, 3.5, true, [{ x: 860, y: 190 }, { x: 690, y: 150 }, { x: 520, y: 190 }]),
          link('sl_6', 's_3', 's_2', LIGHT, 3.5, true, [{ x: 915, y: 405 }]),
          link('sl_7', 's_4', 's_3', LIGHT, 3.5, true, [{ x: 520, y: 645 }, { x: 690, y: 668 }, { x: 860, y: 645 }]),
          link('sl_8', 's_4', 's_2', LIGHT, 3.5, false, [])
        ],
        textboxes: []
      };
    }

    function createBlankTemplateData() {
      return {
        title: 'Trang trắng',
        layers: [{ id: 'layer_1', name: 'Lớp Chính (Đối tượng & Quan hệ)', visible: true, locked: false }],
        activeLayerId: 'layer_1',
        entities: [],
        links: [],
        textboxes: []
      };
    }

    function centerDiagramInPage() {
      const entities = state.entities || [];
      const textboxes = state.textboxes || [];
      if (entities.length === 0 && textboxes.length === 0) return;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      entities.forEach(e => {
        const x = Number(e.x) || 0, y = Number(e.y) || 0;
        minX = Math.min(minX, x - 60);
        maxX = Math.max(maxX, x + 60);
        minY = Math.min(minY, y - 50);
        maxY = Math.max(maxY, y + 70);
      });
      textboxes.forEach(t => {
        const x = Number(t.x) || 0, y = Number(t.y) || 0;
        const w = Number(t.w) || 160, h = Number(t.h) || 50;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x + w);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y + h);
      });
      if (!isFinite(minX) || !isFinite(minY)) return;
      const pageW = Math.max(400, Number(state.diagram?.width) || 1600);
      const pageH = Math.max(300, Number(state.diagram?.height) || 900);
      const contentCX = (minX + maxX) / 2;
      const contentCY = (minY + maxY) / 2;
      const targetCX = pageW / 2;
      const targetCY = (pageH + 10) / 2;
      const dx = Math.round(targetCX - contentCX);
      const dy = Math.round(targetCY - contentCY);
      if (dx === 0 && dy === 0) return;
      entities.forEach(e => { e.x = (Number(e.x) || 0) + dx; e.y = (Number(e.y) || 0) + dy; });
      textboxes.forEach(t => { t.x = (Number(t.x) || 0) + dx; t.y = (Number(t.y) || 0) + dy; });
      (state.links || []).forEach(l => {
        if (l.controlPoint) {
          l.controlPoint.x = (Number(l.controlPoint.x) || 0) + dx;
          l.controlPoint.y = (Number(l.controlPoint.y) || 0) + dy;
        }
        if (Array.isArray(l.bendPoints)) {
          l.bendPoints.forEach(bp => { bp.x = (Number(bp.x) || 0) + dx; bp.y = (Number(bp.y) || 0) + dy; });
        }
        if (Array.isArray(l.waypoints)) {
          l.waypoints.forEach(wp => { wp.x = (Number(wp.x) || 0) + dx; wp.y = (Number(wp.y) || 0) + dy; });
        }
      });
    }

    function loadTemplate(templateName, skipHistory = false) {
      closeAllMenus();
      if (!skipHistory) pushHistory();

      let tpl;
      if (templateName === 'blank') tpl = createBlankTemplateData();
      else if (templateName === 'crime_triangle') tpl = createCrimeTriangleTemplate();
      else if (templateName === 'crime_script') tpl = createCrimeScriptTemplate();
      else if (templateName === 'sara_model') tpl = createSaraTemplate();
      else tpl = createAnbDefaultData();

      state.title = tpl.title;
      state.layers = tpl.layers;
      state.activeLayerId = tpl.activeLayerId;
      state.entities = tpl.entities;
      state.links = tpl.links;
      state.textboxes = tpl.textboxes || [];
      state.sources = []; state.evidence = []; state.hypotheses = [];
      state.selection = { type: null, ids: [] };
      state.linkDraft = null;

      centerDiagramInPage();

      document.getElementById('project-title-input').value = state.title;
      renderAll();
      fitToScreen();
      syncCanvasToMermaid();
      scheduleAutosave();
      if (!skipHistory) showToast(`Đã nạp mẫu: ${tpl.title}`);
    }

    function clearDiagramConfirm() {
      closeAllMenus();
      pushHistory();
      state.entities = [];
      state.links = [];
      state.textboxes = [];
      state.sources = []; state.evidence = []; state.hypotheses = [];
      state.selection = { type: null, ids: [] };
      state.linkDraft = null;
      renderAll();
      syncCanvasToMermaid();
      scheduleAutosave();
      showToast('Đã tạo bảng vẽ trống mới');
    }
