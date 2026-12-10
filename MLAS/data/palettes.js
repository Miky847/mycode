// ============================================================================
// data/palettes.js — Bảng màu ANB, bộ Emoji & công cụ Thêm nhanh mặc định
// ============================================================================

    const COLOR_PALETTES = [
      {
        id: 'anb_classic',
        name: 'ANB Điều tra Chuẩn (Mặc định)',
        entityStroke: '#2563eb',
        entityFill: '#ffffff',
        labelStroke: '#93c5fd',
        linkColor: '#1e293b',
        unconfirmedColor: '#d97706',
        textColor: '#0f172a'
      },
      {
        id: 'crime_alert',
        name: 'Cảnh báo Rủi ro / Trọng điểm',
        entityStroke: '#dc2626',
        entityFill: '#fef2f2',
        labelStroke: '#fca5a5',
        linkColor: '#991b1b',
        unconfirmedColor: '#ea580c',
        textColor: '#450a0a'
      },
      {
        id: 'emerald_intel',
        name: 'Tình báo Viễn thông / Tài chính',
        entityStroke: '#059669',
        entityFill: '#ecfdf5',
        labelStroke: '#6ee7b7',
        linkColor: '#065f46',
        unconfirmedColor: '#0284c7',
        textColor: '#064e3b'
      },
      {
        id: 'royal_org',
        name: 'Pháp nhân & Tổ chức Doanh nghiệp',
        entityStroke: '#7c3aed',
        entityFill: '#f5f3ff',
        labelStroke: '#c4b5fd',
        linkColor: '#4c1d95',
        unconfirmedColor: '#db2777',
        textColor: '#2e1065'
      },
      {
        id: 'high_contrast',
        name: 'In ấn Đen Trắng Tương phản cao',
        entityStroke: '#0f172a',
        entityFill: '#ffffff',
        labelStroke: '#475569',
        linkColor: '#0f172a',
        unconfirmedColor: '#475569',
        textColor: '#000000'
      }
    ];

    const EMOJI_PRESETS = [
      '👨', '👩', '👤', '🕵️', '👮', '👨‍💼', '👩‍💼', '🧔',
      '📱', '☎️', '💻', '🚗', '🏍️', '🚚', '📍', '🏠',
      '🏢', '🏭', '🏦', '💳', '💰', '📦', '📄', '⚠️',
      '🎯', '🛡️', '👁️', '🔑', '🔗', '⏱️', '🚨', '⚖️'
    ];


    const DEFAULT_FAVORITE_TOOLS = [
      { kind: 'preset', value: 'person_anon', icon: '👤', label: 'Ẩn danh' },
      { kind: 'preset', value: 'person_male', icon: '👨', label: 'Nam' },
      { kind: 'preset', value: 'person_female', icon: '👩', label: 'Nữ' }
    ];
