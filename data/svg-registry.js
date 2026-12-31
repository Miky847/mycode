// ============================================================================
// data/svg-registry.js — Kho vector SVG offline (Quốc kỳ, MXH, Động vật hoang dã)
// ============================================================================

    // 100% Offline Vector SVG Registry (National Flags & Official Social Network Logos)
    const SVG_REGISTRY = {
      flag_vn: {
        label: 'Việt Nam',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" rx="3" fill="#da251d"/><polygon points="30,8 32.9,17 42.4,17 34.7,22.5 37.6,31.5 30,26 22.4,31.5 25.3,22.5 17.6,17 27.1,17" fill="#ffff00"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_la: {
        label: 'Lào',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" rx="3" fill="#ce1126"/><rect y="10" width="60" height="20" fill="#002868"/><circle cx="30" cy="20" r="8" fill="#ffffff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_th: {
        label: 'Thái Lan',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" rx="3" fill="#a51931"/><rect y="6.7" width="60" height="26.6" fill="#f4f5f8"/><rect y="13.3" width="60" height="13.4" fill="#2d2a4a"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_kh: {
        label: 'Campuchia',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" rx="3" fill="#032ea1"/><rect y="10" width="60" height="20" fill="#e00025"/><path d="M21,26 H39 V23 H37 V19 H35 V16 L34,15 L33,16 V19 H31 V14 L30,12.5 L29,14 V19 H27 V16 L26,15 L25,16 V19 H23 V23 H21 Z" fill="#ffffff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_mm: {
        label: 'Myanmar',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="13.4" fill="#fecb00"/><rect y="13.3" width="60" height="13.4" fill="#34b233"/><rect y="26.6" width="60" height="13.4" fill="#ea2839"/><polygon points="30,8 33.2,17.5 43,17.5 35,23.2 38,32.5 30,26.8 22,32.5 25,23.2 17,17.5 26.8,17.5" fill="#ffffff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_sg: {
        label: 'Singapore',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="20" fill="#ef3340"/><rect y="20" width="60" height="20" fill="#ffffff"/><circle cx="15" cy="10" r="6.2" fill="#ffffff"/><circle cx="17.2" cy="10" r="5.2" fill="#ef3340"/><g fill="#ffffff"><circle cx="21" cy="7.5" r="1"/><circle cx="23.5" cy="9.5" r="1"/><circle cx="22.5" cy="12.5" r="1"/><circle cx="19.5" cy="12.5" r="1"/><circle cx="18.5" cy="9.5" r="1"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_my: {
        label: 'Malaysia',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#ffffff"/><g fill="#cc0001"><rect y="0" width="60" height="2.85"/><rect y="5.7" width="60" height="2.85"/><rect y="11.4" width="60" height="2.85"/><rect y="17.1" width="60" height="2.85"/><rect y="22.8" width="60" height="2.85"/><rect y="28.5" width="60" height="2.85"/><rect y="34.2" width="60" height="2.85"/></g><rect width="30" height="22.8" fill="#010066"/><circle cx="12.5" cy="11.4" r="6.2" fill="#ffcc00"/><circle cx="14.2" cy="11.4" r="5.2" fill="#010066"/><polygon points="21,6.5 22.2,9.8 25.5,8.5 23.3,11.4 25.5,14.3 22.2,13 21,16.3 19.8,13 16.5,14.3 18.7,11.4 16.5,8.5 19.8,9.8" fill="#ffcc00"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_id: {
        label: 'Indonesia',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="20" fill="#ce1126"/><rect y="20" width="60" height="20" fill="#ffffff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_ph: {
        label: 'Philippines',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="20" fill="#0038a8"/><rect y="20" width="60" height="20" fill="#ce1126"/><polygon points="0,0 26,20 0,40" fill="#ffffff"/><circle cx="9.5" cy="20" r="4" fill="#fcd116"/><g fill="#fcd116"><circle cx="3" cy="5" r="1.2"/><circle cx="3" cy="35" r="1.2"/><circle cx="21" cy="20" r="1.2"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_bn: {
        label: 'Brunei',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#f7e017"/><polygon points="0,4 60,26 60,33 0,11" fill="#ffffff"/><polygon points="0,11 60,33 60,39 0,17" fill="#000000"/><circle cx="30" cy="20" r="6" fill="#cf1126"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_tl: {
        label: 'Đông Timor',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#dc241f"/><polygon points="0,0 28,20 0,40" fill="#ffc726"/><polygon points="0,0 19,20 0,40" fill="#000000"/><polygon points="7.5,15.5 8.8,18.7 12.2,18.9 9.5,21 10.4,24.3 7.5,22.4 4.6,24.3 5.5,21 2.8,18.9 6.2,18.7" fill="#ffffff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_cn: {
        label: 'Trung Quốc',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#de2910"/><polygon points="10,5 11.4,9.2 15.8,9.2 12.2,11.8 13.6,16 10,13.4 6.4,16 7.8,11.8 4.2,9.2 8.6,9.2" fill="#ffde00"/><g fill="#ffde00"><circle cx="19" cy="4.5" r="1.4"/><circle cx="22" cy="8.5" r="1.4"/><circle cx="22" cy="13.5" r="1.4"/><circle cx="19" cy="17.5" r="1.4"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_tw: {
        label: 'Đài Loan',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#fe0000"/><rect width="30" height="20" fill="#000095"/><circle cx="15" cy="10" r="5" fill="#ffffff"/><circle cx="15" cy="10" r="3.6" fill="#000095"/><circle cx="15" cy="10" r="2.8" fill="#ffffff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_hk: {
        label: 'Hồng Kông',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#de2910"/><g fill="#ffffff" transform="translate(30,20)"><ellipse cx="0" cy="-6.5" rx="2.6" ry="5"/><ellipse cx="6.2" cy="-2" rx="2.6" ry="5" transform="rotate(72)"/><ellipse cx="3.8" cy="5.2" rx="2.6" ry="5" transform="rotate(144)"/><ellipse cx="-3.8" cy="5.2" rx="2.6" ry="5" transform="rotate(216)"/><ellipse cx="-6.2" cy="-2" rx="2.6" ry="5" transform="rotate(288)"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_jp: {
        label: 'Nhật Bản',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#ffffff"/><circle cx="30" cy="20" r="11" fill="#bc002d"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_kr: {
        label: 'Hàn Quốc',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#ffffff"/><circle cx="30" cy="20" r="9.5" fill="#cd2e3a"/><path d="M20.5,20 A4.75,4.75 0 0,1 30,20 A4.75,4.75 0 0,0 39.5,20 A9.5,9.5 0 0,1 20.5,20 Z" fill="#0047a0"/><g stroke="#000000" stroke-width="1.6"><line x1="12" y1="9" x2="17" y2="5"/><line x1="13.8" y1="11" x2="18.8" y2="7"/><line x1="43" y1="5" x2="48" y2="9"/><line x1="41.2" y1="7" x2="46.2" y2="11"/><line x1="12" y1="31" x2="17" y2="35"/><line x1="13.8" y1="29" x2="18.8" y2="33"/><line x1="43" y1="35" x2="48" y2="31"/><line x1="41.2" y1="33" x2="46.2" y2="29"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_in: {
        label: 'Ấn Độ',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="13.4" fill="#ff9933"/><rect y="13.3" width="60" height="13.4" fill="#ffffff"/><rect y="26.6" width="60" height="13.4" fill="#138808"/><circle cx="30" cy="20" r="4.8" fill="none" stroke="#000080" stroke-width="1.2"/><circle cx="30" cy="20" r="1.2" fill="#000080"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_us: {
        label: 'Hoa Kỳ (Mỹ)',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#ffffff"/><g fill="#b22234"><rect y="0" width="60" height="3.1"/><rect y="6.2" width="60" height="3.1"/><rect y="12.3" width="60" height="3.1"/><rect y="18.5" width="60" height="3.1"/><rect y="24.6" width="60" height="3.1"/><rect y="30.8" width="60" height="3.1"/><rect y="36.9" width="60" height="3.1"/></g><rect width="26" height="21.6" fill="#3c3b6e"/><g fill="#ffffff"><circle cx="4.5" cy="4" r="1"/><circle cx="10.5" cy="4" r="1"/><circle cx="16.5" cy="4" r="1"/><circle cx="22" cy="4" r="1"/><circle cx="7.5" cy="7.5" r="1"/><circle cx="13.5" cy="7.5" r="1"/><circle cx="19.5" cy="7.5" r="1"/><circle cx="4.5" cy="11" r="1"/><circle cx="10.5" cy="11" r="1"/><circle cx="16.5" cy="11" r="1"/><circle cx="22" cy="11" r="1"/><circle cx="7.5" cy="14.5" r="1"/><circle cx="13.5" cy="14.5" r="1"/><circle cx="19.5" cy="14.5" r="1"/><circle cx="4.5" cy="18" r="1"/><circle cx="10.5" cy="18" r="1"/><circle cx="16.5" cy="18" r="1"/><circle cx="22" cy="18" r="1"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_ca: {
        label: 'Canada',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#d80621"/><rect x="15" width="30" height="40" fill="#ffffff"/><polygon points="30,8 32,14 36,13 34,18 38,19 31,24 31,31 29,31 29,24 22,19 26,18 24,13 28,14" fill="#d80621"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_gb: {
        label: 'Vương quốc Anh',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#012169"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#ffffff" stroke-width="6.5"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#c8102e" stroke-width="3.2"/><path d="M30,0 V40 M0,20 H60" stroke="#ffffff" stroke-width="10"/><path d="M30,0 V40 M0,20 H60" stroke="#c8102e" stroke-width="6"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_fr: {
        label: 'Pháp',
        viewBox: '0 0 60 40',
        body: '<rect width="20" height="40" fill="#002395"/><rect x="20" width="20" height="40" fill="#ffffff"/><rect x="40" width="20" height="40" fill="#ed2939"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_de: {
        label: 'Đức',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="13.4" fill="#000000"/><rect y="13.3" width="60" height="13.4" fill="#dd0000"/><rect y="26.6" width="60" height="13.4" fill="#ffce00"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_ru: {
        label: 'Nga',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="13.4" fill="#ffffff"/><rect y="13.3" width="60" height="13.4" fill="#0039a6"/><rect y="26.6" width="60" height="13.4" fill="#d52b1e"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_ua: {
        label: 'Ukraina',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="20" fill="#0057b7"/><rect y="20" width="60" height="20" fill="#ffd700"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_au: {
        label: 'Úc (Australia)',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#00008b"/><rect width="28" height="20" fill="#012169"/><path d="M0,0 L28,20 M28,0 L0,20" stroke="#ffffff" stroke-width="3.6"/><path d="M0,0 L28,20 M28,0 L0,20" stroke="#c8102e" stroke-width="1.8"/><path d="M14,0 V20 M0,10 H28" stroke="#ffffff" stroke-width="5.5"/><path d="M14,0 V20 M0,10 H28" stroke="#c8102e" stroke-width="3.2"/><g fill="#ffffff"><circle cx="14" cy="30" r="2.5"/><circle cx="45" cy="9" r="1.5"/><circle cx="39" cy="17" r="1.5"/><circle cx="51" cy="15" r="1.5"/><circle cx="45" cy="29" r="1.5"/><circle cx="48" cy="21" r="1"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_un: {
        label: 'Liên Hợp Quốc (UN)',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#4b92db"/><circle cx="30" cy="19" r="8" fill="none" stroke="#ffffff" stroke-width="1.4"/><circle cx="30" cy="19" r="4.5" fill="none" stroke="#ffffff" stroke-width="1"/><path d="M22,19 H38 M30,11 V27" stroke="#ffffff" stroke-width="1"/><path d="M19,25 C22,31 38,31 41,25" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      flag_eu: {
        label: 'Liên minh Châu Âu (EU)',
        viewBox: '0 0 60 40',
        body: '<rect width="60" height="40" fill="#003399"/><g fill="#ffcc00"><circle cx="30" cy="9" r="1.3"/><circle cx="35.5" cy="10.5" r="1.3"/><circle cx="39.5" cy="14.5" r="1.3"/><circle cx="41" cy="20" r="1.3"/><circle cx="39.5" cy="25.5" r="1.3"/><circle cx="35.5" cy="29.5" r="1.3"/><circle cx="30" cy="31" r="1.3"/><circle cx="24.5" cy="29.5" r="1.3"/><circle cx="20.5" cy="25.5" r="1.3"/><circle cx="19" cy="20" r="1.3"/><circle cx="20.5" cy="14.5" r="1.3"/><circle cx="24.5" cy="10.5" r="1.3"/></g><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>'
      },
      social_facebook: {
        label: 'Facebook',
        viewBox: '0 0 40 40',
        body: '<circle cx="20" cy="20" r="19" fill="#1877F2"/><path d="M26.5,25.5 L27.3,20.2 H22.2 V16.8 C22.2,15.3 22.9,13.9 25.2,13.9 H27.5 V9.4 C27.5,9.4 25.4,9 23.4,9 C19.2,9 16.5,11.5 16.5,16.1 V20.2 H11.8 V25.5 H16.5 V38.5 C17.6,38.7 18.8,38.8 20,38.8 C21.2,38.8 22.4,38.7 23.5,38.5 V25.5 H26.5 Z" fill="#ffffff"/>'
      },
      social_zalo: {
        label: 'Zalo',
        viewBox: '0 0 40 40',
        body: '<rect x="1" y="1" width="38" height="38" rx="10" fill="#0068FF"/><text x="20" y="25" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="13" fill="#ffffff">Zalo</text>'
      },
      social_telegram: {
        label: 'Telegram',
        viewBox: '0 0 40 40',
        body: '<circle cx="20" cy="20" r="19" fill="#26A5E4"/><path d="M29.2,11.8 L9.6,19.4 C8.3,19.9 8.3,20.7 9.4,21 L14.4,22.6 L26,15.3 C26.6,14.9 27.1,15.1 26.7,15.5 L17.3,24 L17,29.1 C17.5,29.1 17.7,28.9 18,28.6 L20.4,26.3 L25.4,30 C26.3,30.5 27,30.2 27.2,29.1 L30.5,13.4 C30.8,12.1 30,11.5 29.2,11.8 Z" fill="#ffffff"/>'
      },
      social_youtube: {
        label: 'YouTube',
        viewBox: '0 0 40 40',
        body: '<rect x="2" y="7" width="36" height="26" rx="7" fill="#FF0000"/><polygon points="16,14 27,20 16,26" fill="#ffffff"/>'
      },
      social_tiktok: {
        label: 'TikTok',
        viewBox: '0 0 40 40',
        body: '<circle cx="20" cy="20" r="19" fill="#0f172a"/><path d="M23,10 V24.5 A4.5,4.5 0 1,1 18.5,20 V22.5 A2,2 0 1,0 20.5,24.5 V10 H23 C23.4,13 25.5,15 28.5,15.3 V17.8 C26.2,17.7 24.3,16.8 23,15.5 Z" fill="#ffffff"/>'
      },
      social_x: {
        label: 'X / Twitter',
        viewBox: '0 0 40 40',
        body: '<circle cx="20" cy="20" r="19" fill="#0f172a"/><path d="M12,11 H16.2 L20.8,17.5 L26.4,11 H28.8 L22,18.9 L29.4,29 H25.2 L20.1,21.9 L14,29 H11.6 L18.9,20.5 Z" fill="#ffffff"/>'
      },
      social_line: {
        label: 'LINE',
        viewBox: '0 0 40 40',
        body: '<rect x="1" y="1" width="38" height="38" rx="10" fill="#06C755"/><path d="M20,8.5 C12.8,8.5 7,13.2 7,19.1 C7,24.3 11.6,28.7 17.8,29.5 C18.3,29.6 18.9,29.9 19.1,30.4 C19.2,30.8 19.2,31.5 19.1,32 C19.1,32 18.9,33.1 18.9,33.3 C18.8,33.7 18.6,34.7 20.1,34 C21.6,33.3 28.2,29.3 31.1,25.9 C33.1,23.7 33,21.5 33,19.1 C33,13.2 27.2,8.5 20,8.5 Z" fill="#ffffff"/><text x="20" y="22.4" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="9.5" fill="#06C755">LINE</text>'
      },
      social_whatsapp: {
        label: 'WhatsApp',
        viewBox: '0 0 40 40',
        body: '<circle cx="20" cy="20" r="19" fill="#25D366"/><path d="M20,8.8 C13.8,8.8 8.8,13.8 8.8,20 C8.8,22.1 9.4,24.1 10.5,25.8 L9,31.2 L14.6,29.7 C16.2,30.6 18.1,31.2 20,31.2 C26.2,31.2 31.2,26.2 31.2,20 C31.2,13.8 26.2,8.8 20,8.8 Z" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/><path d="M16.4,14.6 C16.1,14 15.8,14 15.5,14 C15.3,14 15,14 14.7,14.3 C14.4,14.6 13.7,15.3 13.7,16.6 C13.7,17.9 14.7,19.2 14.8,19.4 C15,19.6 16.7,22.4 19.5,23.5 C21.8,24.4 22.3,24.2 22.8,24.1 C23.3,24 24.4,23.4 24.7,22.7 C24.9,22 24.9,21.4 24.8,21.3 C24.7,21.1 24.5,21.1 24.1,20.9 C23.7,20.7 22.1,19.9 21.8,19.8 C21.5,19.7 21.3,19.6 21.1,19.9 C20.9,20.2 20.3,20.9 20.1,21.1 C19.9,21.3 19.7,21.3 19.4,21.2 C19,21 17.9,20.6 16.6,19.5 C15.6,18.6 14.9,17.5 14.7,17.1 C14.5,16.8 14.7,16.6 14.9,16.4 C15.1,16.2 15.3,16 15.4,15.8 C15.6,15.6 15.6,15.4 15.8,15.2 C15.9,15 15.8,14.8 15.7,14.6 Z" fill="#ffffff"/>'
      }
    };


    // Offline Vector Wildlife Investigation Icons (41 normalized monochrome SVGs)
    const WILDLIFE_ICONS = [
      // --- NỀN TẢNG SỐ & TÀI CHÍNH (4) ---
      {
        id: 'wechat',
        category: 'digital',
        labelVi: 'WeChat',
        labelEn: 'WeChat',
        kw: 'wechat we chat trung quoc nhan tin chat mxh',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4C5.36 4 2 6.69 2 10c0 1.89 1.09 3.57 2.8 4.67L4 17l2.65-1.32c.9.21 1.86.32 2.85.32"/><path d="M15.5 9c-3.59 0-6.5 2.24-6.5 5s2.91 5 6.5 5c.86 0 1.68-.13 2.43-.36L20 19.8l-.62-2.02C20.99 16.87 22 15.52 22 14c0-2.76-2.91-5-6.5-5z"/><circle cx="7" cy="9" r="0.8" fill="currentColor" stroke="none"/><circle cx="11.5" cy="9" r="0.8" fill="currentColor" stroke="none"/><circle cx="13.5" cy="13.5" r="0.7" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13.5" r="0.7" fill="currentColor" stroke="none"/></svg>`
      },
      {
        id: 'douyin',
        category: 'digital',
        labelVi: 'Douyin',
        labelEn: 'Douyin',
        kw: 'douyin tiktok trung quoc video livestream',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 4v11.5a3.5 3.5 0 1 1-3-3.46"/><path d="M13.5 4c.8 2.4 2.7 4 5 4.2"/></svg>`
      },
      {
        id: 'social_group',
        category: 'digital',
        labelVi: 'Nhóm kín MXH',
        labelEn: 'Closed Chat Group',
        kw: 'nhom kin mxh closed chat group hoi nhom rao ban',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.15L4 20l1.15-4.6A8 8 0 1 1 21 12z"/><circle cx="9.5" cy="11" r="1.2"/><circle cx="14.5" cy="11" r="1.2"/><path d="M7.5 15c.8-1.2 2-1.7 4.5-1.7s3.7.5 4.5 1.7"/></svg>`
      },
      {
        id: 'bank_flow',
        category: 'digital',
        labelVi: 'Tài khoản / Dòng tiền',
        labelEn: 'Bank / Money Flow',
        kw: 'tai khoan dong tien bank money flow stk chuyen khoan thanh toan',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M12 14v4m0 0-2-2m2 2 2-2"/></svg>`
      },

      // --- LỰC LƯỢNG & ĐỐI TƯỢNG (8) ---
      {
        id: 'soldier',
        category: 'actor',
        labelVi: 'Quân nhân',
        labelEn: 'Soldier',
        kw: 'quan nhan bo doi bien phong soldier military',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10a7 7 0 0 1 14 0v1H5v-1z"/><path d="M4 11h16"/><path d="M7 11v2a5 5 0 0 0 10 0v-2"/><path d="M5 21c1.2-2.6 3.8-4 7-4s5.8 1.4 7 4"/><circle cx="12" cy="7.2" r="1" fill="currentColor" stroke="none"/></svg>`
      },
      {
        id: 'ranger',
        category: 'actor',
        labelVi: 'Kiểm lâm',
        labelEn: 'Ranger',
        kw: 'kiem lam bao ve rung ranger forest guard',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18"/><path d="M6 10l2-5h8l2 5"/><path d="M8 10v2a4 4 0 0 0 8 0v-2"/><path d="M5 21c1.3-2.5 3.9-4 7-4s5.7 1.5 7 4"/><path d="M12 17v4"/></svg>`
      },
      {
        id: 'customs',
        category: 'actor',
        labelVi: 'Hải quan',
        labelEn: 'Customs',
        kw: 'hai quan cua khau customs kiem soat',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8l8-4 8 4-2 3H6L4 8z"/><path d="M6 11h12"/><path d="M8.5 11v2a3.5 3.5 0 0 0 7 0v-2"/><path d="M5.5 21c1.3-2.3 3.7-3.5 6.5-3.5s5.2 1.2 6.5 3.5"/></svg>`
      },
      {
        id: 'poacher',
        category: 'actor',
        labelVi: 'Thợ săn trộm',
        labelEn: 'Poacher',
        kw: 'tho san trom san ban poacher hunter',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="7" r="3"/><path d="M3.5 20c0-3 2.2-5 5-5s5 2 5 5"/><path d="M13 18l8-11"/><path d="M12.5 19l2.5-1.5-1-1.5"/><path d="M16.5 10.5l1.5 1.2"/></svg>`
      },
      {
        id: 'broker',
        category: 'actor',
        labelVi: 'Đầu nậu / Môi giới',
        labelEn: 'Broker / Middleman',
        kw: 'dau nau moi gioi trung gian broker middleman dealer',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3"/><path d="M7 19c0-2.8 2.2-5 5-5s5 2.2 5 5"/><path d="M2 12h4m0 0-1.5-1.5M6 12l-1.5 1.5"/><path d="M22 12h-4m0 0 1.5-1.5M18 12l1.5 1.5"/></svg>`
      },
      {
        id: 'group',
        category: 'actor',
        labelVi: 'Nhóm đối tượng',
        labelEn: 'Group',
        kw: 'nhom doi tuong to chuc group network',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="2.8"/><circle cx="6" cy="9" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M7 19c0-2.8 2.2-5 5-5s5 2.2 5 5"/><path d="M2 19c0-2 1.5-3.5 3.5-3.5"/><path d="M22 19c0-2-1.5-3.5-3.5-3.5"/></svg>`
      },
      {
        id: 'gangs',
        category: 'actor',
        labelVi: 'Băng nhóm',
        labelEn: 'Gangs',
        kw: 'bang nhom o nhom duong day gangs syndicate',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="8.5" r="2.4"/><circle cx="16.5" cy="8.5" r="2.4"/><circle cx="12" cy="6" r="2"/><path d="M2.5 19.5c0-2.5 2-4.5 5-4.5 1.8 0 3.3.8 4.5 2 1.2-1.2 2.7-2 4.5-2 3 0 5 2 5 4.5"/><path d="M5 7.5h5M14 7.5h5"/></svg>`
      },
      {
        id: 'armed_gang',
        category: 'actor',
        labelVi: 'Nhóm có vũ trang',
        labelEn: 'Armed Gang',
        kw: 'nhom co vu trang sung vu khi armed gang',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="7" r="2.5"/><path d="M2.5 18c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5"/><circle cx="17.5" cy="11.5" r="3.5"/><path d="M17.5 6.5v2M17.5 14.5v2M12.5 11.5h2M20.5 11.5h2"/><circle cx="17.5" cy="11.5" r="0.8" fill="currentColor" stroke="none"/></svg>`
      },

      // --- ĐỊA ĐIỂM, CƠ SỞ & TUYẾN VẬN CHUYỂN (13) ---
      {
        id: 'forest',
        category: 'location',
        labelVi: 'Rừng',
        labelEn: 'Forest',
        kw: 'rung lam nghiep forest woods',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4L3 12h4l-2 5h6l-2-5h4L8 4z"/><path d="M8 17v4"/><path d="M17 6l-4 6h3l-1.5 4h5L18 12h3l-4-6z"/><path d="M17 16v5"/></svg>`
      },
      {
        id: 'national_park',
        category: 'location',
        labelVi: 'Vườn quốc gia',
        labelEn: 'National Park',
        kw: 'vuon quoc gia khu bao ton national park reserve',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6-10 4 6 3-4 5 8H3z"/><circle cx="17" cy="6" r="2"/><path d="M2 21h20"/></svg>`
      },
      {
        id: 'zoo',
        category: 'location',
        labelVi: 'Vườn thú',
        labelEn: 'Zoo',
        kw: 'vuon thu safari chuong nuoi zoo',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a9 9 0 0 1 18 0"/><path d="M4 10v10M8 6.5V20M12 5v15M16 6.5V20M20 10v10"/><path d="M2 20h20"/></svg>`
      },
      {
        id: 'animal_farm',
        category: 'location',
        labelVi: 'Trang trại nuôi nhốt',
        labelEn: 'Animal Farm',
        kw: 'trang trai nuoi nhot trai nuoi animal farm captive breeding',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l8-5.5L20 10"/><path d="M6 9v11h12V9"/><path d="M9.5 20v-5.5h5V20"/><path d="M2 15v5M2 16.5h4M22 15v5M18 16.5h4"/></svg>`
      },
      {
        id: 'market',
        category: 'location',
        labelVi: 'Chợ',
        labelEn: 'Market',
        kw: 'cho cho den buon ban market',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 11v9h14v-9"/><path d="M10 20v-5h4v5"/></svg>`
      },
      {
        id: 'souvenir_shop',
        category: 'location',
        labelVi: 'Cửa hàng lưu niệm',
        labelEn: 'Souvenir Shop',
        kw: 'cua hang luu niem my nghe souvenir shop',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16v12H4z"/><path d="M3 8l2-4h14l2 4"/><path d="M8.5 16.5c2.5.3 5.5-1.5 7-6-.6 4.2-3.2 6.8-7 6.8v-.8z"/></svg>`
      },
      {
        id: 'gift_shop',
        category: 'location',
        labelVi: 'Cửa hàng quà tặng',
        labelEn: 'Gift Shop',
        kw: 'cua hang qua tang gift shop',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M4 13h16M12 9v11"/><path d="M12 9c-1.8 0-3.5-1.1-3.5-2.5S9.8 4 11 5.2L12 9zm0 0c1.8 0 3.5-1.1 3.5-2.5S14.2 4 13 5.2L12 9z"/></svg>`
      },
      {
        id: 'tcm_shop',
        category: 'location',
        labelVi: 'Tiệm Đông y / Nhà hàng',
        labelEn: 'TCM Shop / Restaurant',
        kw: 'tiem dong y thuoc bac nha hang dac san tcm shop restaurant',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 20h8"/><path d="M15 4l-3 7"/></svg>`
      },
      {
        id: 'warehouse',
        category: 'location',
        labelVi: 'Kho bãi / Điểm tập kết',
        labelEn: 'Warehouse',
        kw: 'kho bai diem tap ket cat giau warehouse storage',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-5 9 5v11H3V9z"/><rect x="8" y="13" width="8" height="7"/><path d="M8 16.5h8"/></svg>`
      },
      {
        id: 'border_gate',
        category: 'location',
        labelVi: 'Cửa khẩu / Trạm kiểm soát',
        labelEn: 'Border Gate / Checkpoint',
        kw: 'cua khau tram kiem soat bien gioi border gate checkpoint',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="4" height="9"/><path d="M7 13l13-5"/><path d="M11 11.5l1.5-2.5M15 10l1.5-2.5"/><path d="M2 20h20"/></svg>`
      },
      {
        id: 'port',
        category: 'location',
        labelVi: 'Cảng biển / Sân bay',
        labelEn: 'Port / Airport',
        kw: 'cang bien san bay hang hai port airport seaport',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v13"/><path d="M5 13c0 4 3.1 7 7 7s7-3 7-7"/><path d="M8 10h8"/></svg>`
      },
      {
        id: 'cargo_vehicle',
        category: 'location',
        labelVi: 'Phương tiện vận tải',
        labelEn: 'Cargo Vehicle',
        kw: 'phuong tien van tai xe tai cho hang cargo vehicle truck',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5.5" width="13" height="10" rx="1"/><path d="M15 9.5h4l3 3v3h-7v-6z"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="18.5" cy="17.5" r="2"/></svg>`
      },
      {
        id: 'map',
        category: 'location',
        labelVi: 'Bản đồ / Tuyến đường',
        labelEn: 'Map / Route',
        kw: 'ban do tuyen duong van chuyen map route corridor',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`
      },

      // --- PHÁP NHÂN & VỎ BỌC KINH DOANH (3) ---
      {
        id: 'company',
        category: 'organization',
        labelVi: 'Công ty',
        labelEn: 'Company',
        kw: 'cong ty doanh nghiep phap nhan company corp',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="10" height="18" rx="1"/><path d="M14 9h6v12h-6"/><path d="M7 7h1M10 7h1M7 11h1M10 11h1M7 15h1M10 15h1M17 13h1M17 17h1"/></svg>`
      },
      {
        id: 'business',
        category: 'organization',
        labelVi: 'Cơ sở kinh doanh',
        labelEn: 'Business',
        kw: 'co so kinh doanh ho kinh doanh business enterprise',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg>`
      },
      {
        id: 'shell_company',
        category: 'organization',
        labelVi: 'Công ty bình phong',
        labelEn: 'Shell Company',
        kw: 'cong ty binh phong vo boc ma shell company front company',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1" stroke-dasharray="3 2"/><path d="M9 9h6M9 13h6M10 21v-4h4v4"/></svg>`
      },

      // --- ĐỘNG VẬT, MẪU VẬT & SỰ KIỆN (13) ---
      {
        id: 'monkey',
        category: 'species',
        labelVi: 'Khỉ / Linh trưởng',
        labelEn: 'Monkey / Primate',
        kw: 'khi linh truong vuon vooc monkey primate',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="4.5" cy="11" r="2.2"/><circle cx="19.5" cy="11" r="2.2"/><circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="14" rx="3.5" ry="2.5"/><circle cx="10" cy="10" r="0.8" fill="currentColor" stroke="none"/><circle cx="14" cy="10" r="0.8" fill="currentColor" stroke="none"/></svg>`
      },
      {
        id: 'bear',
        category: 'species',
        labelVi: 'Gấu',
        labelEn: 'Bear',
        kw: 'gau mat gau bear',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><circle cx="12" cy="13" r="6.5"/><ellipse cx="12" cy="15" rx="2.8" ry="2"/><circle cx="9.8" cy="11" r="0.8" fill="currentColor" stroke="none"/><circle cx="14.2" cy="11" r="0.8" fill="currentColor" stroke="none"/></svg>`
      },
      {
        id: 'bird',
        category: 'species',
        labelVi: 'Chim',
        labelEn: 'Bird',
        kw: 'chim hoang da vet hong hoang bird',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="7" r="0.8" fill="currentColor" stroke="none"/><path d="M4.5 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 19.5l2.5-1.5z"/><path d="M20 7l2.2.6-2.2.6"/><path d="M10 18v3M14 17.5V21"/></svg>`
      },
      {
        id: 'reptile',
        category: 'species',
        labelVi: 'Bò sát',
        labelEn: 'Reptile',
        kw: 'bo sat ran tran ky da reptile snake',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6h2.5c1.4 0 2.5 1 2.5 2.2S18.9 10.5 17.5 10.5h-9C6.6 10.5 5 11.8 5 13.5S6.6 16.5 8.5 16.5h7c1.6 0 2.8 1 2.8 2.2S17.1 21 15.5 21H7"/><path d="M15 6c-.8 0-1.5.7-1.5 1.5S14.2 9 15 9"/><path d="M20 8.2l2-1M20 8.2l2 1"/></svg>`
      },
      {
        id: 'pangolin',
        category: 'species',
        labelVi: 'Tê tê',
        labelEn: 'Pangolin',
        kw: 'te te vay te te pangolin scales',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16c0-5 3.8-8.5 8.5-8.5 3.8 0 6.5 2.5 7.2 6.5l1.3 1.2-2.2.8H5z"/><path d="M5 16c-1.5 0-2.8-.6-3.2-1.8"/><path d="M9 8.5l1.2 4M13 7.8l.8 4.5M16.5 9.2l-.4 4"/><path d="M8 16v3M15.5 16v3"/></svg>`
      },
      {
        id: 'tiger',
        category: 'species',
        labelVi: 'Hổ / Mèo lớn',
        labelEn: 'Tiger / Big Cat',
        kw: 'ho cop bao meo lon cao ho tiger big cat',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 8.2L5 5.2l3.8 1"/><path d="M17.2 8.2L19 5.2l-3.8 1"/><path d="M12 5.2c4.4 0 7 2.8 7 7.2S16.2 19 12 19s-7-2.2-7-6.6S7.6 5.2 12 5.2z"/><path d="M12 7.2v2.3M9.5 8.5l.8 1.5M14.5 8.5l-.8 1.5"/><path d="M10.3 14.5h3.4L12 16.3l-1.7-1.8z"/></svg>`
      },
      {
        id: 'ivory',
        category: 'species',
        labelVi: 'Ngà voi',
        labelEn: 'Ivory',
        kw: 'nga voi voi ivory elephant tusk',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18.5c4.2.4 10-3 13.5-13.5-1.2 10-6.5 15-13.5 15v-1.5z"/><path d="M7.5 17.2c3-.2 6.5-2.5 8.8-7.5"/></svg>`
      },
      {
        id: 'rhino_horn',
        category: 'species',
        labelVi: 'Sừng tê giác',
        labelEn: 'Rhino Horn',
        kw: 'sung te giac te giac rhino horn',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19c1.2-5 2-10.5 2-14.5 2.4 4.5 4.8 8.8 8.5 11.2.8-1.6 1.5-3.4 2-5.2 1.2 2.4 2 5 2.5 8.5h-15z"/><path d="M7.5 16c1.5-.3 3-.8 4.2-1.5"/></svg>`
      },
      {
        id: 'turtle',
        category: 'species',
        labelVi: 'Rùa',
        labelEn: 'Turtle / Tortoise',
        kw: 'rua ba ba mai rua turtle tortoise',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="13" rx="6" ry="5"/><path d="M12 5v3M6 9l2 1.5M18 9l-2 1.5M6 17l2-1.5M18 17l-2-1.5"/><path d="M9 13h6M12 10v6"/></svg>`
      },
      {
        id: 'specimen',
        category: 'species',
        labelVi: 'Mẫu vật / Tiêu bản',
        labelEn: 'Specimen',
        kw: 'mau vat tieu ban bo phan specimen sample',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="6" width="10" height="14" rx="2"/><path d="M9 3h6v3H9z"/><path d="M10 12c1-1.5 3-1.5 4 0s-1 3.5-2 3.5-3-2-2-3.5z"/></svg>`
      },
      {
        id: 'trap',
        category: 'event',
        labelVi: 'Bẫy thú',
        labelEn: 'Trap',
        kw: 'bay thu bay kep snare trap',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15a8 8 0 0 1 16 0"/><path d="M3 15h18"/><path d="M7 15l1-3 2 3 2-3 2 3 2-3 1 3"/><path d="M12 15v5M9 20h6"/></svg>`
      },
      {
        id: 'incident',
        category: 'event',
        labelVi: 'Vụ việc / Vi phạm',
        labelEn: 'Incident',
        kw: 'vu viec vi pham canh bao incident violation',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none"/></svg>`
      },
      {
        id: 'seizure',
        category: 'event',
        labelVi: 'Tang vật thu giữ',
        labelEn: 'Seizure',
        kw: 'tang vat thu giu bat giu seizure evidence',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4v8l-9 4-9-4V8z"/><path d="M3 8l9 4 9-4"/><path d="M12 12v8"/><path d="M7.5 6l9 4"/></svg>`
      }
    ];

    WILDLIFE_ICONS.forEach(ic => {
      const innerMatch = ic.svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
      const innerBody = innerMatch ? innerMatch[1] : '';
      SVG_REGISTRY['wl_' + ic.id] = {
        label: ic.labelVi,
        labelEn: ic.labelEn,
        viewBox: '0 0 24 24',
        isStroke: true,
        body: `<g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${innerBody}</g>`
      };
    });

    function renderCustomSvgInline(svgKey, w = 28, h = 20) {
      const item = SVG_REGISTRY[svgKey];
      if (!item) return '';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${item.viewBox || '0 0 60 40'}" width="${w}" height="${h}" style="display:inline-block;vertical-align:middle;">${item.body}</svg>`;
    }

    // --- Cờ Châu Phi & Nam Mỹ (vector SVG offline, không phụ thuộc font emoji của hệ điều hành) ---
    Object.assign(SVG_REGISTRY, {
      flag_za: { label: 'Nam Phi', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="20" fill="#de3831"/><rect x="0" y="20" width="60" height="20" fill="#002395"/><path d="M-2,-2 L25,20 L-2,42 M25,20 H62" fill="none" stroke="#fff" stroke-width="13"/><path d="M-2,-2 L25,20 L-2,42 M25,20 H62" fill="none" stroke="#007a4d" stroke-width="7"/><polygon points="0,7 0,33 18,20" fill="#ffb612"/><polygon points="0,10.5 0,29.5 12.5,20" fill="#000"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ao: { label: 'Angola', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="20" fill="#cc092f"/><rect x="0" y="20" width="60" height="20" fill="#000"/><circle cx="30" cy="20" r="7" fill="none" stroke="#ffcb00" stroke-width="2.2"/><polygon points="30.0,15.8 30.9,18.7 34.0,18.7 31.5,20.5 32.5,23.4 30.0,21.6 27.5,23.4 28.5,20.5 26.0,18.7 29.1,18.7" fill="#ffcb00"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_mz: { label: 'Mozambique', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="12.5" fill="#007168"/><rect x="0" y="12.5" width="60" height="2" fill="#fff"/><rect x="0" y="14.5" width="60" height="11" fill="#000"/><rect x="0" y="25.5" width="60" height="2" fill="#fff"/><rect x="0" y="27.5" width="60" height="12.5" fill="#fce100"/><polygon points="0,0 0,40 30,20" fill="#d21034"/><polygon points="9.0,14.0 10.3,18.1 14.7,18.1 11.2,20.7 12.5,24.9 9.0,22.3 5.5,24.9 6.8,20.7 3.3,18.1 7.7,18.1" fill="#fce100"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_tz: { label: 'Tanzania', viewBox: '0 0 60 40', body: '<polygon points="0,0 60,0 0,40" fill="#1eb53a"/><polygon points="60,0 60,40 0,40" fill="#00a3dd"/><path d="M-4,44 L64,-4" fill="none" stroke="#fcd116" stroke-width="14"/><path d="M-4,44 L64,-4" fill="none" stroke="#000" stroke-width="9"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ug: { label: 'Uganda', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="6.72" fill="#000"/><rect x="0" y="6.67" width="60" height="6.72" fill="#fcdc04"/><rect x="0" y="13.33" width="60" height="6.72" fill="#d90000"/><rect x="0" y="20.0" width="60" height="6.72" fill="#000"/><rect x="0" y="26.67" width="60" height="6.72" fill="#fcdc04"/><rect x="0" y="33.33" width="60" height="6.72" fill="#d90000"/><circle cx="30" cy="20" r="7.5" fill="#fff"/><circle cx="30" cy="20" r="3.2" fill="#000"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_et: { label: 'Ethiopia', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#078930"/><rect x="0" y="13.33" width="60" height="13.38" fill="#fcdd09"/><rect x="0" y="26.67" width="60" height="13.38" fill="#da121a"/><circle cx="30" cy="20" r="8" fill="#0f47af"/><polygon points="30.0,14.0 31.3,18.1 35.7,18.1 32.2,20.7 33.5,24.9 30.0,22.3 26.5,24.9 27.8,20.7 24.3,18.1 28.7,18.1" fill="#fcdd09"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_eg: { label: 'Ai Cập', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#ce1126"/><rect x="0" y="13.33" width="60" height="13.38" fill="#fff"/><rect x="0" y="26.67" width="60" height="13.38" fill="#000"/><ellipse cx="30" cy="20" rx="3.6" ry="4.4" fill="#c09300"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ci: { label: 'Bờ Biển Ngà', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="20.05" height="40" fill="#f77f00"/><rect x="20.0" y="0" width="20.05" height="40" fill="#fff"/><rect x="40.0" y="0" width="20.05" height="40" fill="#009e60"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ke: { label: 'Kenya', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="11.05" fill="#000"/><rect x="0" y="11.0" width="60" height="2.05" fill="#fff"/><rect x="0" y="13.0" width="60" height="14.05" fill="#bb0000"/><rect x="0" y="27.0" width="60" height="2.05" fill="#fff"/><rect x="0" y="29.0" width="60" height="11.05" fill="#006600"/><ellipse cx="30" cy="20" rx="6" ry="10" fill="#000"/><ellipse cx="30" cy="20" rx="4.2" ry="8" fill="#bb0000"/><ellipse cx="30" cy="20" rx="1.6" ry="3" fill="#fff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ng: { label: 'Nigeria', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="20.05" height="40" fill="#008751"/><rect x="20.0" y="0" width="20.05" height="40" fill="#fff"/><rect x="40.0" y="0" width="20.05" height="40" fill="#008751"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_cd: { label: 'CHDC Congo', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="40" fill="#007fff"/><path d="M-4,44 L64,-4" fill="none" stroke="#f7d618" stroke-width="11"/><path d="M-4,44 L64,-4" fill="none" stroke="#ce1021" stroke-width="7"/><polygon points="10.0,3.5 11.5,8.0 16.2,8.0 12.4,10.8 13.8,15.3 10.0,12.5 6.2,15.3 7.6,10.8 3.8,8.0 8.5,8.0" fill="#f7d618"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_cm: { label: 'Cameroon', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="20.05" height="40" fill="#007a5e"/><rect x="20.0" y="0" width="20.05" height="40" fill="#ce1126"/><rect x="40.0" y="0" width="20.05" height="40" fill="#fcd116"/><polygon points="30.0,13.5 31.5,18.0 36.2,18.0 32.4,20.8 33.8,25.3 30.0,22.5 26.2,25.3 27.6,20.8 23.8,18.0 28.5,18.0" fill="#fcd116"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_gh: { label: 'Ghana', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#ce1126"/><rect x="0" y="13.33" width="60" height="13.38" fill="#fcd116"/><rect x="0" y="26.67" width="60" height="13.38" fill="#006b3f"/><polygon points="30.0,13.0 31.6,17.8 36.7,17.8 32.5,20.8 34.1,25.7 30.0,22.7 25.9,25.7 27.5,20.8 23.3,17.8 28.4,17.8" fill="#000"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ga: { label: 'Gabon', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#009e60"/><rect x="0" y="13.33" width="60" height="13.38" fill="#fcd116"/><rect x="0" y="26.67" width="60" height="13.38" fill="#3a75c4"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_zw: { label: 'Zimbabwe', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="5.76" fill="#006400"/><rect x="0" y="5.71" width="60" height="5.76" fill="#ffd200"/><rect x="0" y="11.43" width="60" height="5.76" fill="#d40000"/><rect x="0" y="17.14" width="60" height="5.76" fill="#000"/><rect x="0" y="22.86" width="60" height="5.76" fill="#d40000"/><rect x="0" y="28.57" width="60" height="5.76" fill="#ffd200"/><rect x="0" y="34.29" width="60" height="5.76" fill="#006400"/><polygon points="0,0 0,40 24,20" fill="#000"/><polygon points="0,2.5 0,37.5 21,20" fill="#fff"/><polygon points="7.5,14.5 8.7,18.3 12.7,18.3 9.5,20.6 10.7,24.4 7.5,22.1 4.3,24.4 5.5,20.6 2.3,18.3 6.3,18.3" fill="#d40000"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_zm: { label: 'Zambia', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="40" fill="#198a00"/><rect x="39" y="22" width="6" height="18" fill="#de2010"/><rect x="45" y="22" width="6" height="18" fill="#000"/><rect x="51" y="22" width="6" height="18" fill="#ef7d00"/><polygon points="41,6 46,10 55,6 51,13 46,14" fill="#ef7d00"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_mg: { label: 'Madagascar', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="20" height="40" fill="#fff"/><rect x="20" y="0" width="40" height="20" fill="#fc3d32"/><rect x="20" y="20" width="40" height="20" fill="#007e3a"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_na: { label: 'Namibia', viewBox: '0 0 60 40', body: '<polygon points="0,0 60,0 0,40" fill="#003580"/><polygon points="60,0 60,40 0,40" fill="#009543"/><path d="M-4,44 L64,-4" fill="none" stroke="#fff" stroke-width="13"/><path d="M-4,44 L64,-4" fill="none" stroke="#d21034" stroke-width="9"/><circle cx="11" cy="10" r="3.8" fill="#ffce00"/><circle cx="11" cy="10" r="6" fill="none" stroke="#ffce00" stroke-width="1.2" stroke-dasharray="1.6 1.6"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_bw: { label: 'Botswana', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="40" fill="#75aadb"/><rect x="0" y="15" width="60" height="10" fill="#fff"/><rect x="0" y="17" width="60" height="6" fill="#000"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_pe: { label: 'Peru', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="20.05" height="40" fill="#d91023"/><rect x="20.0" y="0" width="20.05" height="40" fill="#fff"/><rect x="40.0" y="0" width="20.05" height="40" fill="#d91023"/><circle cx="30" cy="20" r="3.4" fill="#c9a15a" stroke="#0a7d3b" stroke-width="1"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ec: { label: 'Ecuador', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="20" fill="#ffdd00"/><rect x="0" y="20" width="60" height="10" fill="#034ea2"/><rect x="0" y="30" width="60" height="10" fill="#ed1c24"/><ellipse cx="30" cy="20" rx="4" ry="5.2" fill="#8aa6c8" stroke="#c9a400" stroke-width="1"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_br: { label: 'Brazil', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="40" fill="#009b3a"/><polygon points="30,4 56,20 30,36 4,20" fill="#fedf00"/><circle cx="30" cy="20" r="9.5" fill="#002776"/><path d="M21,18.5 Q30,14.5 39,22" fill="none" stroke="#fff" stroke-width="1.8"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_mx: { label: 'Mexico', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="20.05" height="40" fill="#006847"/><rect x="20.0" y="0" width="20.05" height="40" fill="#fff"/><rect x="40.0" y="0" width="20.05" height="40" fill="#ce1126"/><circle cx="30" cy="20" r="4.6" fill="#8c6d3f"/><circle cx="30" cy="20" r="5.8" fill="none" stroke="#006847" stroke-width="1"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_cr: { label: 'Costa Rica', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="6.72" fill="#002b7f"/><rect x="0" y="6.67" width="60" height="6.72" fill="#fff"/><rect x="0" y="13.33" width="60" height="13.38" fill="#ce1126"/><rect x="0" y="26.67" width="60" height="6.72" fill="#fff"/><rect x="0" y="33.33" width="60" height="6.72" fill="#002b7f"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_bo: { label: 'Bolivia', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#d52b1e"/><rect x="0" y="13.33" width="60" height="13.38" fill="#f9e300"/><rect x="0" y="26.67" width="60" height="13.38" fill="#007a3d"/><circle cx="30" cy="20" r="3.2" fill="#8a6a2e"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_co: { label: 'Colombia', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="20" fill="#fcd116"/><rect x="0" y="20" width="60" height="10" fill="#003893"/><rect x="0" y="30" width="60" height="10" fill="#ce1126"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ar: { label: 'Argentina', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#74acdf"/><rect x="0" y="13.33" width="60" height="13.38" fill="#fff"/><rect x="0" y="26.67" width="60" height="13.38" fill="#74acdf"/><circle cx="30" cy="20" r="3.8" fill="#f6b40e" stroke="#85340a" stroke-width="0.5"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_cl: { label: 'Chile', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="20" fill="#fff"/><rect x="0" y="20" width="60" height="20" fill="#d52b1e"/><rect x="0" y="0" width="20" height="20" fill="#0039a6"/><polygon points="10.0,4.0 11.3,8.1 15.7,8.1 12.2,10.7 13.5,14.9 10.0,12.3 6.5,14.9 7.8,10.7 4.3,8.1 8.7,8.1" fill="#fff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_py: { label: 'Paraguay', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#d52b1e"/><rect x="0" y="13.33" width="60" height="13.38" fill="#fff"/><rect x="0" y="26.67" width="60" height="13.38" fill="#0038a8"/><circle cx="30" cy="20" r="4.8" fill="none" stroke="#4a7c3a" stroke-width="1.2"/><circle cx="30" cy="20" r="1.6" fill="#f2c200"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_ve: { label: 'Venezuela', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="13.38" fill="#ffcc00"/><rect x="0" y="13.33" width="60" height="13.38" fill="#00247d"/><rect x="0" y="26.67" width="60" height="13.38" fill="#cf142b"/><polygon points="19.2,16.4 19.6,17.5 20.8,17.5 19.8,18.3 20.2,19.4 19.2,18.7 18.2,19.4 18.6,18.3 17.6,17.5 18.8,17.5" fill="#fff"/><polygon points="20.9,13.2 21.3,14.4 22.6,14.4 21.6,15.1 21.9,16.3 20.9,15.6 19.9,16.3 20.3,15.1 19.3,14.4 20.6,14.4" fill="#fff"/><polygon points="23.6,10.8 24.0,11.9 25.2,11.9 24.2,12.7 24.6,13.8 23.6,13.1 22.6,13.8 23.0,12.7 22.0,11.9 23.2,11.9" fill="#fff"/><polygon points="26.8,9.2 27.2,10.4 28.4,10.4 27.4,11.1 27.8,12.3 26.8,11.6 25.8,12.3 26.2,11.1 25.2,10.4 26.4,10.4" fill="#fff"/><polygon points="30.4,8.8 30.8,10.0 32.0,10.0 31.0,10.7 31.4,11.9 30.4,11.2 29.4,11.9 29.8,10.7 28.8,10.0 30.0,10.0" fill="#fff"/><polygon points="33.9,9.5 34.3,10.7 35.6,10.7 34.6,11.4 34.9,12.6 33.9,11.8 32.9,12.6 33.3,11.4 32.3,10.7 33.6,10.7" fill="#fff"/><polygon points="37.1,11.2 37.5,12.4 38.7,12.4 37.7,13.1 38.1,14.3 37.1,13.6 36.1,14.3 36.5,13.1 35.5,12.4 36.7,12.4" fill="#fff"/><polygon points="39.5,13.9 39.9,15.0 41.2,15.0 40.2,15.8 40.5,16.9 39.5,16.2 38.5,16.9 38.9,15.8 37.9,15.0 39.2,15.0" fill="#fff"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_uy: { label: 'Uruguay', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="4.49" fill="#fff"/><rect x="0" y="4.44" width="60" height="4.49" fill="#0038a8"/><rect x="0" y="8.89" width="60" height="4.49" fill="#fff"/><rect x="0" y="13.33" width="60" height="4.49" fill="#0038a8"/><rect x="0" y="17.78" width="60" height="4.49" fill="#fff"/><rect x="0" y="22.22" width="60" height="4.49" fill="#0038a8"/><rect x="0" y="26.67" width="60" height="4.49" fill="#fff"/><rect x="0" y="31.11" width="60" height="4.49" fill="#0038a8"/><rect x="0" y="35.56" width="60" height="4.49" fill="#fff"/><rect x="0" y="0" width="22.2" height="17.8" fill="#fff"/><circle cx="11" cy="9" r="3.6" fill="#fcd116"/><circle cx="11" cy="9" r="5.6" fill="none" stroke="#fcd116" stroke-width="1.1" stroke-dasharray="1.5 1.5"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_gy: { label: 'Guyana', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="40" fill="#009e49"/><polygon points="0,0 0,40 60,20" fill="#fff"/><polygon points="0,3 0,37 54,20" fill="#fcd116"/><polygon points="0,0 0,40 24,20" fill="#000"/><polygon points="0,3 0,37 20.5,20" fill="#ce1126"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' },
      flag_sr: { label: 'Suriname', viewBox: '0 0 60 40', body: '<rect x="0" y="0" width="60" height="8.05" fill="#377e3f"/><rect x="0" y="8.0" width="60" height="4.05" fill="#fff"/><rect x="0" y="12.0" width="60" height="16.05" fill="#b40a2d"/><rect x="0" y="28.0" width="60" height="4.05" fill="#fff"/><rect x="0" y="32.0" width="60" height="8.05" fill="#377e3f"/><polygon points="30.0,12.5 31.7,17.7 37.1,17.7 32.7,20.9 34.4,26.1 30.0,22.9 25.6,26.1 27.3,20.9 22.9,17.7 28.3,17.7" fill="#ecc81d"/><rect x="0.5" y="0.5" width="59" height="39" rx="2.5" fill="none" stroke="#94a3b8" stroke-width="0.8"/>' }
    });
    const AFRICA_FLAG_ITEMS = [
        { svgKey: 'flag_za', label: 'Nam Phi', kw: 'nam phi south africa pretoria cape town johannesburg chau phi africa' },
        { svgKey: 'flag_ao', label: 'Angola', kw: 'angola luanda chau phi africa' },
        { svgKey: 'flag_mz', label: 'Mozambique', kw: 'mozambique maputo chau phi africa' },
        { svgKey: 'flag_tz', label: 'Tanzania', kw: 'tanzania dar es salaam chau phi africa' },
        { svgKey: 'flag_ug', label: 'Uganda', kw: 'uganda kampala chau phi africa' },
        { svgKey: 'flag_et', label: 'Ethiopia', kw: 'ethiopia addis ababa chau phi africa' },
        { svgKey: 'flag_eg', label: 'Ai Cập', kw: 'ai cap egypt cairo chau phi africa' },
        { svgKey: 'flag_ci', label: 'Bờ Biển Ngà', kw: 'bo bien nga cote d ivoire ivory coast abidjan chau phi africa' },
        { svgKey: 'flag_ke', label: 'Kenya', kw: 'kenya nairobi mombasa chau phi africa' },
        { svgKey: 'flag_ng', label: 'Nigeria', kw: 'nigeria lagos abuja chau phi africa' },
        { svgKey: 'flag_cd', label: 'CHDC Congo', kw: 'chdc congo dr congo kinshasa cong hoa dan chu chau phi africa' },
        { svgKey: 'flag_cm', label: 'Cameroon', kw: 'cameroon yaounde douala chau phi africa' },
        { svgKey: 'flag_gh', label: 'Ghana', kw: 'ghana accra chau phi africa' },
        { svgKey: 'flag_ga', label: 'Gabon', kw: 'gabon libreville chau phi africa' },
        { svgKey: 'flag_zw', label: 'Zimbabwe', kw: 'zimbabwe harare chau phi africa' },
        { svgKey: 'flag_zm', label: 'Zambia', kw: 'zambia lusaka chau phi africa' },
        { svgKey: 'flag_mg', label: 'Madagascar', kw: 'madagascar antananarivo chau phi africa' },
        { svgKey: 'flag_na', label: 'Namibia', kw: 'namibia windhoek chau phi africa' },
        { svgKey: 'flag_bw', label: 'Botswana', kw: 'botswana gaborone chau phi africa' }
    ];
    const SOUTH_AMERICA_FLAG_ITEMS = [
        { svgKey: 'flag_pe', label: 'Peru', kw: 'peru lima amazon nam my south america' },
        { svgKey: 'flag_ec', label: 'Ecuador', kw: 'ecuador quito guayaquil amazon nam my south america' },
        { svgKey: 'flag_br', label: 'Brazil', kw: 'brazil bra xin brasilia sao paulo amazon nam my south america' },
        { svgKey: 'flag_mx', label: 'Mexico', kw: 'mexico mexico city my tay co trung my latin america' },
        { svgKey: 'flag_cr', label: 'Costa Rica', kw: 'costa rica san jose trung my latin america' },
        { svgKey: 'flag_bo', label: 'Bolivia', kw: 'bolivia la paz amazon nam my south america' },
        { svgKey: 'flag_co', label: 'Colombia', kw: 'colombia bogota amazon nam my south america' },
        { svgKey: 'flag_ar', label: 'Argentina', kw: 'argentina buenos aires nam my south america' },
        { svgKey: 'flag_cl', label: 'Chile', kw: 'chile santiago nam my south america' },
        { svgKey: 'flag_py', label: 'Paraguay', kw: 'paraguay asuncion nam my south america' },
        { svgKey: 'flag_ve', label: 'Venezuela', kw: 'venezuela caracas amazon nam my south america' },
        { svgKey: 'flag_uy', label: 'Uruguay', kw: 'uruguay montevideo nam my south america' },
        { svgKey: 'flag_gy', label: 'Guyana', kw: 'guyana georgetown amazon nam my south america' },
        { svgKey: 'flag_sr', label: 'Suriname', kw: 'suriname paramaribo amazon nam my south america' }
    ];

