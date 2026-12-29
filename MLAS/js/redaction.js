// ============================================================================
// js/redaction.js — Che / làm mờ thông tin nhạy cảm (Redaction / Sanitization)
//
// Nguyên tắc: CHỈ che lúc VẼ. Trước mỗi lần vẽ (thực thể, liên kết, ghi chú, khung trang), dữ liệu được thay bằng
// bản sao đã che; vẽ xong khôi phục dữ liệu gốc. Vì ảnh/PDF xuất ra lấy từ chính hình đang vẽ nên cũng là bản đã che,
// và KHÔNG có chữ gốc nào còn nằm trong SVG xuất ra (không dùng làm mờ bằng bộ lọc — làm mờ kiểu đó vẫn lộ chữ gốc trong file vector).
// Dữ liệu gốc, file dự án (.json / .xlsx), Mermaid… không bị thay đổi.
// ============================================================================
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.translateAppText ? window.translateAppText(s) : s);
  const toast = (m) => { try { showToast(tr(m)); } catch (_) { /* bỏ qua */ } };
  const curLang = () => { try { return localStorage.getItem('anb_lang') || 'vi'; } catch (_) { return 'vi'; } };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const stripDia = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  /* ---------------------------------------------------------------- cấu hình */
  const CATS = ['person', 'org', 'place', 'gps', 'phone', 'bank', 'social', 'image', 'creator'];
  const CAT_LABEL = {
    person: 'Tên người (và quốc tịch)', org: 'Tổ chức / doanh nghiệp', place: 'Địa danh / địa chỉ', gps: 'Tọa độ GPS',
    phone: 'Số điện thoại (SĐT)', bank: 'Tài khoản ngân hàng, số giấy tờ, biển số xe', social: 'Tài khoản mạng xã hội, email, đường dẫn',
    image: 'Hình ảnh (ảnh đối tượng, ảnh tải lên)', creator: 'Tên người tạo (chú giải góc dưới phải)'
  };
  const DEF = { on: false, style: 'block', cats: { person: true, org: true, place: true, gps: true, phone: true, bank: true, social: true, image: true, creator: true } };
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem('anb_redact_cfg') || 'null');
      const c = Object.assign({}, DEF, s || {}); c.cats = Object.assign({}, DEF.cats, (s && s.cats) || {});
      if (!['block', 'dots', 'label'].includes(c.style)) c.style = 'block';
      return c;
    } catch (_) { return JSON.parse(JSON.stringify(DEF)); }
  }
  let C = load();
  const save = () => { try { localStorage.setItem('anb_redact_cfg', JSON.stringify(C)); } catch (_) { /* bỏ qua */ } };

  // Tiền tố nhãn ẩn danh theo ngôn ngữ giao diện (không dùng từ điển chung để khỏi dịch nhầm chuỗi khác)
  const PFX = {
    vi: { person: 'Người', org: 'Tổ chức', place: 'Địa điểm', gps: 'Tọa độ', phone: 'SĐT', bank: 'Số TK/ID', social: 'TK MXH', image: 'Ảnh', creator: 'Người tạo' },
    en: { person: 'Person', org: 'Organization', place: 'Place', gps: 'Coordinates', phone: 'Phone', bank: 'Acct/ID no.', social: 'Social acct', image: 'Photo', creator: 'Creator' },
    lo: { person: 'ບຸກຄົນ', org: 'ອົງກອນ', place: 'ສະຖານທີ່', gps: 'ພິກັດ', phone: 'ເບີໂທ', bank: 'ເລກບັນຊີ/ID', social: 'ບັນຊີສັງຄົມ', image: 'ຮູບ', creator: 'ຜູ້ສ້າງ' },
    th: { person: 'บุคคล', org: 'องค์กร', place: 'สถานที่', gps: 'พิกัด', phone: 'เบอร์โทร', bank: 'เลขบัญชี/ID', social: 'บัญชีโซเชียล', image: 'รูปภาพ', creator: 'ผู้สร้าง' },
    km: { person: 'បុគ្គល', org: 'អង្គការ', place: 'ទីតាំង', gps: 'កូអរដោនេ', phone: 'លេខទូរស័ព្ទ', bank: 'លេខគណនី/ID', social: 'គណនីសង្គម', image: 'រូបភាព', creator: 'អ្នកបង្កើត' },
    zh: { person: '人员', org: '机构', place: '地点', gps: '坐标', phone: '电话', bank: '账号/证件号', social: '社交账号', image: '图片', creator: '创建者' },
    fr: { person: 'Personne', org: 'Organisation', place: 'Lieu', gps: 'Coordonnées', phone: 'Tél.', bank: 'N° compte/ID', social: 'Compte social', image: 'Photo', creator: 'Créateur' },
    de: { person: 'Person', org: 'Organisation', place: 'Ort', gps: 'Koordinaten', phone: 'Telefon', bank: 'Konto-/ID-Nr.', social: 'Social-Konto', image: 'Foto', creator: 'Ersteller' },
    pt: { person: 'Pessoa', org: 'Organização', place: 'Local', gps: 'Coordenadas', phone: 'Telefone', bank: 'Nº conta/ID', social: 'Conta social', image: 'Foto', creator: 'Criador' },
    es: { person: 'Persona', org: 'Organización', place: 'Lugar', gps: 'Coordenadas', phone: 'Teléfono', bank: 'N.º cuenta/ID', social: 'Cuenta social', image: 'Foto', creator: 'Creador' }
  };

  /* ------------------------------------------------------- nhận diện bằng mẫu */
  // Thứ tự quan trọng: mẫu cụ thể trước, mẫu chung (dãy số dài) sau.
  const PATTERNS = [
    ['gps', /-?\d{1,3}\.\d{3,}\s*[,;]\s*-?\d{1,3}\.\d{3,}|\d{1,3}°\s*\d{1,2}['′]\s*(?:\d{1,2}(?:\.\d+)?(?:"|″|'')?)?\s*[NSEW]/gi],
    ['social', /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g],
    ['social', /(?:https?:\/\/|www\.)[^\s<>"')]+|(?:facebook|fb|zalo|tiktok|instagram|twitter|telegram|youtube|linkedin)\.[a-z]{2,}\/?[^\s<>"')]*|(?:t|wa)\.me\/[^\s<>"')]*/gi],
    ['social', /(?<![\w@])@[A-Za-z0-9_.]{3,}/g],
    ['phone', /(?<![\w.])(?:\+?84|0)(?:[\s.-]?[\dxX*]){9,10}(?![\dxX*])|(?<![\w])\+\d{1,3}(?:[\s.-]?\d){7,12}(?!\d)/g],
    // Số điện thoại các nước (Mỹ/Brazil/Pháp/Đức/Trung Quốc/Thái/Lào/Campuchia…)
    ['phone', /(?<![\w.])(?:\(\d{2,4}\)|0\d{1,3})[\s-]?\d{3,4}[\s-]\d{3,4}(?:[\s-]\d{2,4})?(?!\d)/g],
    ['phone', /(?<![\w.])\(\d{2}\)\s?9?\d{4}[\s-]\d{4}(?!\d)/g],
    ['phone', /(?<![\w.])0\d(?:[\s.-]\d{2}){4}(?!\d)/g],
    ['phone', /(?<![\w.])0\d{2,4}[\s/-]\d{6,10}(?!\d)/g],
    ['phone', /(?<![\w.])1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g],
    ['phone', /(?<![\w.])[2-9]\d{2}-\d{3}-\d{4}(?!\d)/g],
    // Giấy tờ / tài khoản nước ngoài
    ['bank', /(?<!\d)\d{3}-\d{2}-\d{4}(?!\d)/g],                                              // SSN (Mỹ)
    ['bank', /(?<!\d)\d{17}[\dXx](?!\w)/g],                                                    // CCCD Trung Quốc (18)
    ['bank', /(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)|(?<!\d)\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}(?!\d)/g], // CPF/CNPJ (Brazil)
    ['bank', /(?<![\w])(?:\d{8}|[XYZ]\d{7})[A-Z](?![\w])/g],                                  // DNI/NIE (Tây Ban Nha)
    ['bank', /(?<![\w])[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?(?![\w])/g],   // IBAN
    ['bank', /(?<![\w])[A-Z]{1,2}\d{6,9}(?!\w)/g],                                             // hộ chiếu / giấy tờ dạng chữ+số
    ['bank', /(?<![\w])\d{2}[A-ZĐ]{1,2}[-\s]?\d{3,5}(?:[.-]?\d{2})?(?![\w])/g],            // biển số xe
    ['bank', /(?<![\w])\d{4,}[xX*]{2,}(?!\w)|(?<![\w])[xX*]{2,}\d{4,}(?!\w)/g],           // số đã che một phần (00108500xxxx)
    ['bank', /(?<![\d.])\d{9,19}(?!\d)/g],                                                    // số tài khoản / giấy tờ
    ['bank', /(?<!\d)(?:\d{3,5}[ -]){2,4}\d{3,5}(?!\d)/g]                                    // số nhóm 4-4-4
  ];
  // Nhãn "Tên trường: giá trị" trong phụ đề → loại thông tin (đa ngôn ngữ: vi, en, fr, de, es, pt, zh, th, lo, km)
  // Thứ tự ưu tiên khi một nhãn khớp nhiều nhóm: giấy tờ/tài khoản → điện thoại → MXH/email → GPS → địa chỉ → tổ chức → tên người.
  const LABEL_ORDER = ['bank', 'phone', 'social', 'gps', 'place', 'org', 'person'];
  const LABEL_VI = {   // đã bỏ dấu, chữ thường
    bank: /cccd|cmnd|cmt|can cuoc|ho chieu|passport|\bmst\b|ma so thue|bien so|\bbks\b|giay to|so giay|\bstk\b|so tai khoan|tai khoan|so the/,
    phone: /\bsdt\b|dien thoai|so may|hotline|zalo|viber/,
    social: /mang xa hoi|website|\bweb\b/,
    gps: /toa do|kinh do|vi do/,
    place: /dia chi|noi o|noi cu tru|que quan|thuong tru|tam tru|dia diem|dia danh|phuong|\bxa\b|quan\/huyen|tinh\/tp/,
    org: /cong ty|to chuc|doanh nghiep|don vi cong tac|co quan/,
    person: /ho ten|\bten\b|bi danh|biet danh|ngay sinh|nam sinh|\bsinh\b|quoc tich|nguoi dai dien|chu tai khoan|chu so huu|chu xe|nguoi lien he|dai dien/
  };
  // Từ khóa Latin (đã bỏ dấu; có ranh giới từ). Dấu '-' tùy chọn viết dưới dạng 'e-?mail'.
  const LABEL_LAT = {
    bank: ['id', 'id card', 'id no', 'id number', 'id num', 'national id', 'identity card', 'identity number', 'identification', 'passport', 'passport no', 'passport number', 'tax id', 'tax code', 'tax number', 'vat', 'tin', 'ssn', 'social security', 'nin',
      'driver licen[cs]e', 'driving licen[cs]e', 'licen[cs]e plate', 'number plate', 'plate number', 'plate', 'account', 'account number', 'account no', 'acct', 'bank account', 'iban', 'swift', 'bic', 'routing', 'sort code', 'card number', 'card no', 'credit card', 'debit card',
      'numero de passeport', 'passeport', 'carte d identite', 'carte nationale', 'cni', 'numero fiscal', 'numero de compte', 'compte', 'plaque', 'immatriculation',
      'reisepass', 'personalausweis', 'ausweis', 'steuer-?id', 'steuernummer', 'kontonummer', 'konto', 'kennzeichen', 'nummernschild',
      'passaporte', 'cpf', 'cnpj', 'rg', 'cnh', 'conta', 'placa', 'pasaporte', 'dni', 'nie', 'nif', 'cedula', 'documento', 'cuenta', 'matricula', 'tarjeta'],
    phone: ['phone', 'phone number', 'phone no', 'mobile', 'mobile number', 'cell', 'cell phone', 'cellphone', 'telephone', 'tel', 'fax', 'contact number', 'whatsapp', 'signal', 'telephone', 'telefon', 'handy', 'mobil', 'rufnummer', 'portable', 'numero de telephone', 'telefone', 'celular', 'movil', 'telefono'],
    social: ['e-?mail', 'mail', 'correo', 'courriel', 'facebook', 'fb', 'instagram', 'twitter', 'tiktok', 'linkedin', 'youtube', 'telegram', 'we-?chat', 'weixin', 'line id', 'qq', 'skype', 'snapchat', 'social', 'social media', 'username', 'user name', 'handle', 'link', 'url', 'website', 'web', 'site', 'profil', 'perfil', 'redes sociales', 'reseaux sociaux', 'soziale netzwerke'],
    gps: ['coordinates?', 'gps', 'latitude', 'longitude', 'lat', 'lng', 'lon', 'coordonnees', 'koordinaten', 'breitengrad', 'langengrad', 'coordenadas'],
    place: ['address', 'addr', 'residence', 'residential address', 'home address', 'hometown', 'birthplace', 'place of birth', 'place of residence', 'location', 'city', 'province', 'district', 'ward', 'street',
      'adresse', 'domicile', 'lieu de naissance', 'lieu', 'anschrift', 'wohnort', 'geburtsort', 'standort', 'ort', 'endereco', 'local de nascimento', 'naturalidade', 'residencia', 'direccion', 'lugar de nacimiento', 'lugar', 'ubicacion'],
    org: ['company', 'organi[sz]ation', 'employer', 'workplace', 'institution', 'agency', 'firm', 'business', 'entreprise', 'societe', 'organisme', 'employeur', 'unternehmen', 'firma', 'arbeitgeber', 'empresa', 'organizacao', 'organizacion', 'empleador', 'empregador'],
    person: ['name', 'full name', 'first name', 'last name', 'surname', 'family name', 'given name', 'nickname', 'alias', 'aka', 'date of birth', 'dob', 'birthday', 'birth date', 'born', 'nationality', 'citizenship', 'owner', 'account holder', 'holder', 'contact', 'contact person', 'representative', 'father', 'mother', 'spouse', 'wife', 'husband', 'parent', 'guardian',
      'nom', 'prenom', 'nom de famille', 'surnom', 'date de naissance', 'nationalite', 'proprietaire', 'titulaire', 'representant', 'pere', 'mere', 'conjoint',
      'vorname', 'nachname', 'familienname', 'spitzname', 'geburtsdatum', 'staatsangehorigkeit', 'inhaber', 'kontaktperson', 'vater', 'mutter', 'ehepartner',
      'nome', 'sobrenome', 'apelido', 'data de nascimento', 'nacionalidade', 'titular', 'responsavel', 'pai', 'mae', 'conjuge',
      'nombre', 'apellido', 'apodo', 'fecha de nacimiento', 'nacionalidad', 'propietario', 'representante', 'padre', 'madre', 'esposo', 'esposa']
  };
  // Từ khóa chữ Hán / Thái / Lào / Khmer (không có khoảng trắng giữa từ → so khớp theo chuỗi con)
  const LABEL_NON = {
    bank: ['身份证', '证件', '护照', '税号', '账号', '账户', '银行卡', '卡号', '车牌', '驾驶证', '社保号',
      'บัตรประชาชน', 'บัตรประชาชนไทย', 'เลขบัตรประชาชน', 'บัตร ปชช', 'เลขบัตร', 'หนังสือเดินทาง', 'พาสปอร์ต', 'เลขประจำตัว', 'เลขที่บัญชี', 'บัญชี', 'ทะเบียน', 'ใบขับขี่', 'เลขภาษี',
      'ບັດປະຈຳຕົວ', 'ບັດປະຈຳຕົວປະຊາຊົນ', 'ເລກບັດປະຈຳຕົວ', 'ເລກບັດ', 'ໜັງສືຜ່ານແດນ', 'ພາສປອດ', 'ເລກປະຈຳຕົວ', 'ປ້າຍທະບຽນ', 'ເລກບັນຊີ', 'ບັນຊີ', 'ໃບຂັບຂີ່', 'ເລກພາສີ', 'ເບີບັດ',
      'អត្តសញ្ញាណ', 'លិខិតឆ្លងដែន', 'ប៉ាស្ព័រ', 'ស្លាកលេខ', 'លេខគណនី', 'គណនី', 'ប័ណ្ណបើកបរ'],
    phone: ['电话', '手机', '联系方式', '联系电话', 'โทรศัพท์', 'โทร', 'มือถือ', 'เบอร์', 'ໂທລະສັບ', 'ໂທ', 'ມືຖື', 'ເບີ', 'ទូរស័ព្ទ', 'ទូរសព្ទ'],
    social: ['邮箱', '邮件', '电子邮件', '微信', '微博', '抖音', '网址', '链接', '网站', '社交', 'อีเมล', 'เฟซบุ๊ก', 'เฟสบุ๊ก', 'ไลน์', 'อินสตาแกรม', 'ทวิตเตอร์', 'ติ๊กต๊อก', 'ลิงก์', 'เว็บไซต์', 'โซเชียล',
      'ອີເມວ', 'ເຟສບຸກ', 'ລິ້ງ', 'ເວັບໄຊ', 'ວອດແອັບ', 'ສື່ສັງຄົມ', 'អ៊ីមែល', 'ហ្វេសប៊ុក', 'តំណ', 'គេហទំព័រ', 'បណ្តាញសង្គម', 'តេឡេក្រាម'],
    gps: ['坐标', '经度', '纬度', '定位', 'พิกัด', 'ละติจูด', 'ลองจิจูด', 'ພິກັດ', 'កូអរដោនេ', 'រយៈទទឹង', 'រយៈបណ្តោយ'],
    place: ['地址', '住址', '住所', '籍贯', '出生地', '居住地', '所在地', '位置', '地点', 'ที่อยู่', 'ภูมิลำเนา', 'ถิ่นที่อยู่', 'สถานที่', 'ที่ตั้ง', 'บ้านเกิด',
      'ທີ່ຢູ່', 'ບ້ານເກີດ', 'ສະຖານທີ່', 'ທີ່ຕັ້ງ', 'ຖິ່ນທີ່ຢູ່', 'អាសយដ្ឋាន', 'ទីលំនៅ', 'ស្រុកកំណើត', 'ទីតាំង', 'ទីកន្លែង'],
    org: ['公司', '单位', '机构', '雇主', '组织', '企业', 'บริษัท', 'องค์กร', 'หน่วยงาน', 'นายจ้าง', 'สถานที่ทำงาน', 'ບໍລິສັດ', 'ອົງກອນ', 'ຫົວໜ່ວຍ', 'ນາຍຈ້າງ', 'ក្រុមហ៊ុន', 'អង្គការ', 'ស្ថាប័ន', 'និយោជក'],
    person: ['姓名', '名字', '昵称', '别名', '绰号', '出生日期', '出生', '生日', '国籍', '户主', '联系人', '法人', '持有人', '账户名', '父亲', '母亲', '配偶',
      'ชื่อ', 'นามสกุล', 'ชื่อเล่น', 'ฉายา', 'วันเกิด', 'วันเดือนปีเกิด', 'สัญชาติ', 'เจ้าของ', 'ผู้ติดต่อ', 'ผู้แทน', 'บิดา', 'มารดา', 'คู่สมรส',
      'ຊື່', 'ນາມສະກຸນ', 'ຊື່ຫຼິ້ນ', 'ວັນເກີດ', 'ສັນຊາດ', 'ເຈົ້າຂອງ', 'ຜູ້ຕິດຕໍ່', 'ຜູ້ແທນ', 'ພໍ່', 'ແມ່', 'ຄູ່ສົມລົດ',
      'ឈ្មោះ', 'នាមត្រកូល', 'ឈ្មោះហៅក្រៅ', 'ថ្ងៃកំណើត', 'សញ្ជាតិ', 'ម្ចាស់', 'អ្នកទំនាក់ទំនង', 'តំណាង', 'ឪពុក', 'ម្តាយ', 'ប្តីប្រពន្ធ']
  };
  const LABEL_LAT_RX = {};
  LABEL_ORDER.forEach((k) => { LABEL_LAT_RX[k] = new RegExp('(?<![a-z0-9])(?:' + LABEL_LAT[k].map((w) => w.replace(/ /g, '\\s+')).join('|') + ')(?![a-z0-9])'); });
  const labelKind = (label) => {
    const s = stripDia(label), raw = String(label).toLowerCase();
    for (const k of LABEL_ORDER) {
      if (LABEL_VI[k].test(s) || LABEL_LAT_RX[k].test(s) || LABEL_NON[k].some((w) => raw.includes(w))) return k;
    }
    return null;
  };
  const TYPE_CAT = { person_male: 'person', person_female: 'person', person_anon: 'person', org: 'org', location: 'place', phone: 'phone', bank: 'bank', vehicle: 'bank' };

  const PLACEHOLDER_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#cbd5e1"/><circle cx="50" cy="38" r="17" fill="#94a3b8"/><path d="M16 92c2-24 17-34 34-34s32 10 34 34z" fill="#94a3b8"/><rect x="36" y="44" width="28" height="22" rx="4" fill="#475569"/><path d="M42 44v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#475569" stroke-width="4"/></svg>');

  /* ----------------------------------------------------- dựng bản sao đã che */
  function buildMasked() {
    const cats = C.cats, style = C.style, P = PFX[curLang()] || PFX.en;
    const seen = {};
    const letter = (n) => { let s = ''; n++; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
    const labelFor = (kind, key) => {
      const m = seen[kind] || (seen[kind] = new Map()); const k = String(key).toLowerCase().trim();
      if (!m.has(k)) m.set(k, m.size);
      const i = m.get(k); return `${P[kind]} ${kind === 'person' ? letter(i) : i + 1}`;
    };
    const fill = (kind, orig, key) => {
      if (style === 'label') return labelFor(kind, key !== undefined ? key : orig);
      const ch = style === 'dots' ? '•' : '█';
      return String(orig).slice(0, 24).replace(/[^\s]/g, ch);
    };
    const entCat = (e) => TYPE_CAT[e.type] || null;
    const entMasked = (e) => {
      if (e.redact === 'never') return false;
      if (e.redact === 'always') return true;
      const k = entCat(e); return !!(k && cats[k]);
    };
    // Danh sách tên cần che (tên + bí danh của các thực thể bị che) để che cả khi xuất hiện trong ghi chú, nhãn, tiêu đề…
    const terms = new Map();
    state.entities.forEach((e) => {
      if (!entMasked(e)) return;
      const kind = entCat(e) || 'person';
      [e.name, ...(Array.isArray(e.aliases) ? e.aliases : [])].forEach((t) => {
        t = String(t || '').trim();
        if (t.length >= 2) terms.set(t.toLowerCase(), { kind, key: e.id, term: t });
      });
    });
    // Tên gọi (từ cuối của họ tên) của người, khớp CHÍNH XÁC chữ hoa/thường ("Hùng", "Mai") để bắt cách gọi tắt trong ghi chú/nhãn
    const tokens = new Map();
    state.entities.forEach((e) => {
      if (!entMasked(e) || (entCat(e) || 'person') !== 'person') return;
      const words = String(e.name || '').trim().split(/\s+/).filter(Boolean);
      if (words.length < 2) return;
      const last = words[words.length - 1];
      if (last.length >= 3 && /^\p{L}+$/u.test(last) && !tokens.has(last)) tokens.set(last, { kind: 'person', key: e.id });
    });
    let tokenRe = null;
    if (tokens.size) {
      const alts = [...tokens.keys()].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      tokenRe = new RegExp('(?<![\\p{L}\\p{N}])(?:' + alts.join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
    }
    let termRe = null;
    if (terms.size) {
      // Chữ Thái/Lào/Khmer/Hán/Kana không có khoảng trắng giữa từ → không đặt ranh giới từ cho các tên này
      const UNSPACED = /[\u0E00-\u0EFF\u1780-\u17FF\u4E00-\u9FFF\u3040-\u30FF\u1000-\u109F]/;
      const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const all = [...terms.values()].map((x) => x.term).sort((a, b) => b.length - a.length);
      const spaced = all.filter((t) => !UNSPACED.test(t)).map(esc), unspaced = all.filter((t) => UNSPACED.test(t)).map(esc);
      const parts = [];
      if (spaced.length) parts.push('(?<![\\p{L}\\p{N}])(?:' + spaced.join('|') + ')(?![\\p{L}\\p{N}])');
      if (unspaced.length) parts.push('(?:' + unspaced.join('|') + ')');
      termRe = new RegExp(parts.join('|'), 'giu');
    }
    // Che phần giá trị sau nhãn trường ("บัตรประชาชน 123...", "ID card: ...", "Số CCCD ...")
    // ở BẤT KỲ vị trí nào trong dòng — áp cho mọi trường text (subtitle, shapeText, textbox, nhãn liên kết, tên),
    // không chỉ dòng phụ đề bắt đầu bằng "Nhãn:". Giá trị bị che tới hết đoạn / tới nhãn tiếp theo, không cắt 24 ký tự.
    const fillFull = (kind, orig, key) => {
      if (style === 'label') return labelFor(kind, key !== undefined ? key : orig);
      const ch = style === 'dots' ? '•' : '█';
      return String(orig).replace(/[^\s]/g, ch);
    };
    const findLabelAt = (line, from) => {
      const lower = line.toLowerCase();
      let best = null;
      const consider = (idx, end, kind, longest) => {
        if (idx < from || !kind) return;
        // Cùng vị trí: từ khóa chuỗi con (Thái/Lào...) lấy dài nhất cho đúng nhãn; cụm token lấy ngắn nhất
        // (tránh việc "nhãn + số" bị tính thành nhãn khiến phần giá trị cần che thành rỗng).
        if (!best || idx < best.idx || (idx === best.idx && (longest ? end > best.end : end < best.end))) best = { idx, end, kind };
      };
      // Từ khóa không dấu cách (Thái/Lào/Khmer/Hán): khớp chuỗi con
      LABEL_ORDER.forEach((k) => {
        if (!cats[k]) return;
        (LABEL_NON[k] || []).forEach((w) => {
          const i = lower.indexOf(w.toLowerCase(), from);
          if (i >= 0) consider(i, i + w.length, k, true);
        });
      });
      // Từ khóa có khoảng trắng (Việt đã bỏ dấu, Latin): thử cụm 1–4 token liên tiếp
      const toks = [...line.matchAll(/\S+/g)];
      for (const tk of toks) {
        if (tk.index < from) continue;
        if (best && tk.index > best.idx) break;
        const startTok = toks.indexOf(tk);
        for (let len = 1; len <= 4 && startTok + len <= toks.length; len++) {
          const cand = toks.slice(startTok, startTok + len).map((x) => x[0]).join(' ').replace(/[:：,;]+$/, '');
          const kind = labelKind(cand);
          if (kind && cats[kind]) { consider(tk.index, toks[startTok + len - 1].index + toks[startTok + len - 1][0].length, kind); break; }
        }
      }
      return best;
    };
    const maskLabelled = (text) => text.split('\n').map((line) => {
      const labels = [];
      let pos = 0, guard = 0;
      while (guard++ < 12) {
        const hit = findLabelAt(line, pos);
        if (!hit) break;
        const vStart = hit.end + (line.slice(hit.end).match(/^[\s:：\-–—]*/)?.[0].length || 0);
        labels.push({ ...hit, vStart });
        pos = Math.max(hit.end, vStart);
        if (pos >= line.length) break;
      }
      if (!labels.length) return line;
      let out = '', cur = 0;
      labels.forEach((lb, i) => {
        const vEnd = i + 1 < labels.length ? labels[i + 1].idx : line.length;
        const value = line.slice(lb.vStart, vEnd).replace(/[\s,;]+$/, '');
        out += line.slice(cur, lb.vStart);
        out += cats[lb.kind] ? fillFull(lb.kind, value) : value;
        out += line.slice(lb.vStart + value.length, vEnd);
        cur = vEnd;
      });
      return out + line.slice(cur);
    }).join('\n');
    const sanitize = (text) => {
      if (typeof text !== 'string' || !text) return text;
      let t = maskLabelled(text);
      if (termRe) t = t.replace(termRe, (m) => { const x = terms.get(m.toLowerCase()); return x ? fill(x.kind, m, x.key) : m; });
      if (tokenRe) t = t.replace(tokenRe, (m) => { const x = tokens.get(m); return x ? fill(x.kind, m, x.key) : m; });
      for (const [kind, rx] of PATTERNS) { if (cats[kind]) t = t.replace(rx, (m) => fill(kind, m)); }
      return t;
    };
    const sanitizeSubtitle = (e, sub, force) => {
      if (typeof sub !== 'string' || !sub) return sub;
      const isPlace = entCat(e) === 'place';
      return sub.split('\n').map((line) => {
        const m = line.match(/^([^:：]{1,40})[:：]\s*(.+)$/);
        if (m) {
          const kind = labelKind(m[1]);
          if (force) return m[1] + ': ' + fill(kind || entCat(e) || 'person', m[2]);
          if (kind && cats[kind]) return m[1] + ': ' + fill(kind, m[2]);
          return sanitize(line);
        }
        if (force || (isPlace && cats.place)) return fill(entCat(e) || 'place', line);
        return sanitize(line);
      }).join('\n');
    };

    const entities = state.entities.map((e) => {
      const c = Object.assign({}, e);
      const masked = entMasked(e), force = e.redact === 'always';
      if (masked) {
        const kind = entCat(e) || 'person';
        c.name = fill(kind, e.name, e.id);
        c.aliases = []; c.identifiers = []; c.attributes = {};
        if (kind === 'person') c.nationality = '';
      } else {
        c.name = sanitize(e.name);
      }
      c.subtitle = sanitizeSubtitle(e, e.subtitle, force);
      if (typeof e.shapeText === 'string' && e.shapeText) c.shapeText = force ? e.shapeText.replace(/[^\s]/g, '█') : sanitize(e.shapeText);
      if ((cats.image || force) && e.redact !== 'never' && (e.imageUrl || e.customSvg)) { c.imageUrl = PLACEHOLDER_IMG; c.customSvg = ''; }
      return c;
    });
    const links = state.links.map((l) => (l.label ? Object.assign({}, l, { label: sanitize(l.label) }) : l));
    const textboxes = state.textboxes.map((t) => (t.text ? Object.assign({}, t, { text: sanitize(t.text) }) : t));
    const d = state.diagram || {};
    const diagram = cats.creator && d.creator ? Object.assign({}, d, { creator: fill('creator', d.creator, 'creator') }) : d;
    return { entities, links, textboxes, title: sanitize(state.title), diagram };
  }

  let maskedNow = false;
  function withMasked(fn) {
    if (!C.on || maskedNow) return fn();
    const bak = { entities: state.entities, links: state.links, textboxes: state.textboxes, title: state.title, diagram: state.diagram };
    let m;
    try { m = buildMasked(); } catch (e) { console.warn('Che thông tin: lỗi dựng bản che — bỏ qua lần vẽ này để không lộ/không hỏng dữ liệu', e); return fn(); }
    maskedNow = true;
    Object.assign(state, m);
    try { return fn(); }
    finally { Object.assign(state, bak); maskedNow = false; }
  }
  ['renderEntities', 'renderLinks', 'renderTextboxes', 'renderDiagramFrame'].forEach((name) => {
    if (typeof window[name] !== 'function') return;
    const orig = window[name];
    window[name] = function () { const a = arguments, self = this; return withMasked(() => orig.apply(self, a)); };
  });
  window.anbBuildRedacted = () => buildMasked();   // dùng cho kiểm thử

  /* ------------------------------------------------------------------ giao diện */
  function updateButtons() {
    document.body.classList.toggle('anb-redacting', !!C.on);
    document.querySelectorAll('[data-anb-redact-btn]').forEach((b) => b.classList.toggle('on', !!C.on));
    const badge = $('anb-redact-badge'); if (badge) badge.style.display = C.on ? 'flex' : 'none';
  }
  function setOn(v, quiet) {
    C.on = !!v; save(); updateButtons(); renderAll();
    if (!quiet) toast(C.on ? 'Đã BẬT che thông tin — hình hiển thị và ảnh/PDF xuất ra đều đã che (dữ liệu gốc không đổi)' : 'Đã TẮT che thông tin — hiển thị và xuất đầy đủ thông tin gốc');
  }
  window.anbToggleRedaction = () => setOn(!C.on);

  function openDialog() {
    if ($('anb-redact-dlg')) return;
    const wrap = document.createElement('div');
    wrap.id = 'anb-redact-dlg'; wrap.className = 'anb-confirm no-print';
    const catRows = CATS.map((k) => `<label class="anb-rd-row"><input type="checkbox" data-cat="${k}"> <span>${CAT_LABEL[k]}</span></label>`).join('');
    wrap.innerHTML = `
      <div class="anb-confirm-card anb-rd-card" role="dialog" aria-modal="true">
        <div class="anb-confirm-title">🕶 Che thông tin nhạy cảm (Redaction)</div>
        <div class="anb-confirm-body">
          <p>Chỉ che trên hình hiển thị và file ảnh/PDF xuất ra. Dữ liệu gốc và file dự án (.json/.xlsx) không bị thay đổi.</p>
          <label class="anb-rd-row anb-rd-master"><input type="checkbox" id="anb-rd-on"> <span>Bật che thông tin</span></label>
          <div class="anb-rd-h">Che những loại thông tin nào</div>
          ${catRows}
          <div class="anb-rd-h">Kiểu che</div>
          <label class="anb-rd-row"><input type="radio" name="anb-rd-style" value="block"> <span>Bôi đen ████████</span></label>
          <label class="anb-rd-row"><input type="radio" name="anb-rd-style" value="dots"> <span>Chấm ••••••••</span></label>
          <label class="anb-rd-row"><input type="radio" name="anb-rd-style" value="label"> <span>Nhãn ẩn danh (Người A, Địa điểm 1…)</span></label>
        </div>
        <div class="anb-confirm-actions"><button type="button" class="anb-btn primary" data-close>Đóng</button></div>
      </div>`;
    document.body.appendChild(wrap);
    const sync = () => {
      wrap.querySelector('#anb-rd-on').checked = !!C.on;
      wrap.querySelectorAll('input[data-cat]').forEach((i) => { i.checked = !!C.cats[i.dataset.cat]; });
      wrap.querySelectorAll('input[name="anb-rd-style"]').forEach((i) => { i.checked = i.value === C.style; });
    };
    sync();
    wrap.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'anb-rd-on') { setOn(t.checked); return; }
      if (t.dataset && t.dataset.cat) C.cats[t.dataset.cat] = t.checked;
      else if (t.name === 'anb-rd-style') C.style = t.value;
      save(); if (C.on) renderAll();
    });
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) wrap.remove(); });
  }
  window.anbOpenRedactionSettings = openDialog;

  // Mục trong menu chuột phải của thực thể: tự động → luôn che → không che
  window.anbRedactCtxHtml = function (id) {
    const e = state.entities.find((x) => x.id === id); if (!e) return '';
    const label = e.redact === 'always' ? 'Che thông tin: luôn che đối tượng này' : (e.redact === 'never' ? 'Che thông tin: không che đối tượng này' : 'Che thông tin: tự động');
    return `<button onclick="anbRedactCycle('${id}')" class="ctx-item"><span>🕶 ${label}</span></button>`;
  };
  window.anbRedactCycle = function (id) {
    const e = state.entities.find((x) => x.id === id); if (!e) return;
    try { closeAllMenus(); } catch (_) { /* bỏ qua */ }
    pushHistory();
    if (!e.redact) e.redact = 'always'; else if (e.redact === 'always') e.redact = 'never'; else delete e.redact;
    renderAll(); scheduleAutosave();
    toast(e.redact === 'always' ? 'Che thông tin: luôn che đối tượng này' : (e.redact === 'never' ? 'Che thông tin: không che đối tượng này' : 'Che thông tin: tự động'));
  };

  // Nhắc: file dự án luôn đầy đủ dữ liệu gốc dù đang bật che
  ['exportJSON', 'exportExcelProject', 'anbSaveToCurrentFile'].forEach((fn) => {
    if (typeof window[fn] !== 'function') return;
    const o = window[fn];
    window[fn] = function () {
      const r = o.apply(this, arguments);
      if (C.on) setTimeout(() => toast('Lưu ý: file dự án luôn chứa đầy đủ dữ liệu gốc (không bị che)'), 1600);
      return r;
    };
  });

  function buildUi() {
    const cv = $('canvas-container');
    if (cv && !$('anb-redact-badge')) {
      const b = document.createElement('button');
      b.id = 'anb-redact-badge'; b.type = 'button'; b.className = 'no-print'; b.style.display = C.on ? 'flex' : 'none';
      b.title = 'Bấm để mở thiết lập che thông tin'; b.innerHTML = '<span>🕶</span><span>ĐANG CHE THÔNG TIN</span>';
      b.addEventListener('click', openDialog); cv.appendChild(b);
    }
    const dock = $('anb-dock');
    if (dock && !dock.querySelector('[data-anb-redact-btn]')) {
      const d = document.createElement('button');
      d.type = 'button'; d.setAttribute('data-anb-redact-btn', '1'); d.title = 'Che / làm mờ thông tin nhạy cảm để trình chiếu, xuất ảnh/PDF (bật/tắt)'; d.textContent = '🕶';
      d.addEventListener('click', (e) => { e.stopPropagation(); window.anbToggleRedaction(); });
      dock.insertBefore(d, dock.firstChild);
    }
    updateButtons();
  }
  window.addEventListener('DOMContentLoaded', () => {
    try { buildUi(); if (C.on) renderAll(); } catch (e) { console.warn('Che thông tin:', e); }
  });
})();
