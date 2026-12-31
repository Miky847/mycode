// ============================================================================
// data/symbols-catalog.js — Danh mục biểu tượng tìm kiếm & thư viện hình dạng
// ============================================================================

    // Smart searchable Symbol Library (Vietnamese with/without diacritics + English)
    const SYMBOL_CATALOG = {
      'Người': [
        { preset: 'person_anon', val: '👤', label: 'Nhân vật Ẩn danh', kw: 'nguoi an danh human person anonymous unknown doi tuong' },
        { preset: 'person_male', val: '👨', label: 'Đối tượng Nam', kw: 'nguoi nam dan ong human man male doi tuong' },
        { preset: 'person_female', val: '👩', label: 'Đối tượng Nữ', kw: 'nguoi nu phu nu human woman female doi tuong' },
        { val: '🕵️', label: 'Trinh sát / Điều tra', kw: 'trinh sat dieu tra human detective' },
        { val: '👨‍💼', label: 'Cán bộ / Doanh nhân Nam', kw: 'can bo doanh nhan lanh dao nam human businessman' },
        { val: '👩‍💼', label: 'Cán bộ / Doanh nhân Nữ', kw: 'can bo doanh nhan lanh dao nu human businesswoman' },
        { val: '🧑‍💻', label: 'Kỹ thuật / Tin tặc', kw: 'ky thuat it tin tac hacker human' },
        { val: '👮', label: 'Lực lượng chức năng', kw: 'canh sat cong an luc luong human police' },
        { val: '👷', label: 'Lao động / Vận chuyển', kw: 'lao dong van chuyen tai xe human worker' },
        { val: '👥', label: 'Nhóm người / Đồng phạm', kw: 'nhom nguoi dong pham tap the human group' },
        { val: '🧑‍🤝‍🧑', label: 'Cặp đối tượng / Mối quan hệ', kw: 'cap doi tuong moi quan he human couple' },
        { val: '🪤', label: 'Người đặt bẫy', kw: 'nguoi dat bay trapper poacher bay thu' },
        { val: '🧑‍⚖️', label: 'Viên chức tham nhũng', kw: 'vien chuc tham nhung corrupted officer hoi lo' }
      ],
      'Quốc gia': [
        { svgKey: 'flag_vn', label: 'Việt Nam', kw: 'viet nam vn co do sao vang ha noi hcm' },
        { svgKey: 'flag_la', label: 'Lào', kw: 'lao laos vientiane vien chan' },
        { svgKey: 'flag_th', label: 'Thái Lan', kw: 'thai lan thailand bangkok' },
        { svgKey: 'flag_kh', label: 'Campuchia', kw: 'campuchia cambodia phnom penh' },
        { svgKey: 'flag_mm', label: 'Myanmar', kw: 'myanmar burma mien dien' },
        { svgKey: 'flag_sg', label: 'Singapore', kw: 'singapore xin ga po' },
        { svgKey: 'flag_my', label: 'Malaysia', kw: 'malaysia ma lai xi a kuala lumpur' },
        { svgKey: 'flag_id', label: 'Indonesia', kw: 'indonesia in do ne xi a jakarta' },
        { svgKey: 'flag_ph', label: 'Philippines', kw: 'philippines phi lip pin manila' },
        { svgKey: 'flag_bn', label: 'Brunei', kw: 'brunei bru nay' },
        { svgKey: 'flag_tl', label: 'Đông Timor', kw: 'dong timor timor leste' },
        { svgKey: 'flag_cn', label: 'Trung Quốc', kw: 'trung quoc china bac kinh' },
        { svgKey: 'flag_tw', label: 'Đài Loan', kw: 'dai loan taiwan dai bac' },
        { svgKey: 'flag_hk', label: 'Hồng Kông', kw: 'hong kong' },
        { svgKey: 'flag_jp', label: 'Nhật Bản', kw: 'nhat ban japan tokyo' },
        { svgKey: 'flag_kr', label: 'Hàn Quốc', kw: 'han quoc korea seoul' },
        { svgKey: 'flag_in', label: 'Ấn Độ', kw: 'an do india new delhi' },
        { svgKey: 'flag_us', label: 'Hoa Kỳ (Mỹ)', kw: 'hoa ky my usa america united states' },
        { svgKey: 'flag_ca', label: 'Canada', kw: 'canada ca na da' },
        { svgKey: 'flag_gb', label: 'Vương quốc Anh', kw: 'anh uk united kingdom england london' },
        { svgKey: 'flag_fr', label: 'Pháp', kw: 'phap france paris' },
        { svgKey: 'flag_de', label: 'Đức', kw: 'duc germany berlin' },
        { svgKey: 'flag_ru', label: 'Nga', kw: 'nga russia moscow matxcova' },
        { svgKey: 'flag_ua', label: 'Ukraina', kw: 'ukraina ukraine kiev' },
        { svgKey: 'flag_au', label: 'Úc (Australia)', kw: 'uc australia sydney' },
        { svgKey: 'flag_un', label: 'Liên Hợp Quốc', kw: 'lien hop quoc un united nations' },
        { svgKey: 'flag_eu', label: 'Liên minh Châu Âu', kw: 'lien minh chau au eu europe' },
        ...AFRICA_FLAG_ITEMS,
        ...SOUTH_AMERICA_FLAG_ITEMS
      ],
      'Mạng xã hội': [
        { svgKey: 'social_facebook', label: 'Facebook', kw: 'facebook fb meta mang xa hoi social' },
        { svgKey: 'social_zalo', label: 'Zalo', kw: 'zalo nhan tin chat viet nam' },
        { svgKey: 'social_telegram', label: 'Telegram', kw: 'telegram tele nhom kin chat' },
        { svgKey: 'social_youtube', label: 'YouTube', kw: 'youtube yt video kenh' },
        { svgKey: 'social_tiktok', label: 'TikTok', kw: 'tiktok tik tok video' },
        { svgKey: 'social_x', label: 'X / Twitter', kw: 'x twitter tweet' },
        { svgKey: 'social_line', label: 'LINE', kw: 'line nhan tin chat nhat ban thai lan' },
        { svgKey: 'social_whatsapp', label: 'WhatsApp', kw: 'whatsapp whats app wa nhan tin chat goi dien' },
        { val: '💬', label: 'Tin nhắn / Chat', kw: 'tin nhan chat hoi thoai message' },
        { val: '✉️', label: 'Email / Thư điện tử', kw: 'email thu dien tu mail' },
        { val: '📸', label: 'Instagram / Ảnh', kw: 'instagram ig anh chup' },
        { val: '👥', label: 'Hội nhóm / Cộng đồng', kw: 'hoi nhom group cong dong' },
        { val: '📢', label: 'Kênh phát / Tuyên truyền', kw: 'kenh phat loa thong bao' },
        { val: '📕', label: 'Xiaohongshu / Tiểu Hồng Thư', kw: 'xiaohongshu xhs rednote tieu hong thu mang xa hoi' },
        { val: '🎵', label: 'Douyin', kw: 'douyin tiktok trung quoc video mang xa hoi' },
        { val: '🔴', label: 'Weibo', kw: 'weibo sina trung quoc mang xa hoi' }
      ],
      'Cảnh sát': [
        { val: '👮', label: 'Cảnh sát / Công an', kw: 'canh sat cong an police si quan' },
        { val: '🚓', label: 'Xe tuần tra', kw: 'xe tuan tra canh sat police car' },
        { val: '🚨', label: 'Đèn báo động', kw: 'den bao dong khan cap siren alert' },
        { val: '🕵️', label: 'Trinh sát / Điều tra viên', kw: 'trinh sat dieu tra vien mat vu detective' },
        { val: '🔍', label: 'Truy xét / Tìm kiếm', kw: 'truy xet tim kiem kinh lup search' },
        { val: '🔒', label: 'Khóa / Niêm phong', kw: 'khoa niem phong bao mat lock' },
        { val: '⛓️', label: 'Tạm giữ / Còng số 8', kw: 'tam giu cong bat giu' },
        { val: '⚖️', label: 'Pháp luật / Tòa án', kw: 'phap luat toa an xet xu law' },
        { val: '🚧', label: 'Chốt chặn / Phong tỏa', kw: 'chot chan phong toa rao chan' },
        { val: '🛑', label: 'Cấm / Ngăn chặn', kw: 'cam ngan chan stop' },
        { val: '📋', label: 'Biên bản / Hồ sơ', kw: 'bien ban ho so danh sach' },
        { val: '🚒', label: 'Cứu hỏa / PCCC', kw: 'cuu hoa pccc phong chay chua chay' }
      ],
      'Quân đội': [
        { val: '🪖', label: 'Quân nhân / Bộ đội', kw: 'quan nhan bo doi linh soldier military' },
        { val: '🎖️', label: 'Huân chương / Cấp bậc', kw: 'huan chuong cap bac medal' },
        { val: '🛡️', label: 'Phòng thủ / An ninh', kw: 'phong thu an ninh la chan shield' },
        { val: '🎯', label: 'Mục tiêu / Trọng điểm', kw: 'muc tieu trong diem target' },
        { val: '🚁', label: 'Trực thăng', kw: 'truc thang helicopter may bay' },
        { val: '✈️', label: 'Máy bay', kw: 'may bay phi co aircraft plane' },
        { val: '🚀', label: 'Tên lửa / Phóng', kw: 'ten lua rocket missile' },
        { val: '📡', label: 'Ra-đa / Trạm thu phát', kw: 'rada tram thu phat anten antenna' },
        { val: '📻', label: 'Bộ đàm / Vô tuyến', kw: 'bo dam vo tuyen radio' },
        { val: '🛰️', label: 'Vệ tinh', kw: 've tinh satellite' },
        { val: '⚓', label: 'Hải quân / Cảng biển', kw: 'hai quan cang bien neo anchor' },
        { val: '🚢', label: 'Tàu chiến / Tàu biển', kw: 'tau chien tau bien ship' }
      ],
      'Phương tiện': [
        { val: '🚗', label: 'Ô tô con', kw: 'o to xe hoi car bks bien so' },
        { val: '🚕', label: 'Xe taxi', kw: 'taxi xe dich vu' },
        { val: '🚙', label: 'Xe SUV / Bán tải', kw: 'suv ban tai xe dia hinh' },
        { val: '🚌', label: 'Xe khách / Xe buýt', kw: 'xe khach xe buyt bus' },
        { val: '🚚', label: 'Xe tải', kw: 'xe tai van chuyen truck' },
        { val: '🚛', label: 'Xe container / Đầu kéo', kw: 'container dau keo xe hang' },
        { val: '🏍️', label: 'Xe mô tô / Phân khối lớn', kw: 'mo to phan khoi lon moto' },
        { val: '🛵', label: 'Xe máy / Xe tay ga', kw: 'xe may tay ga scooter' },
        { val: '🚲', label: 'Xe đạp', kw: 'xe dap bicycle' },
        { val: '🚑', label: 'Xe cứu thương', kw: 'xe cuu thuong y te ambulance' },
        { val: '🚆', label: 'Tàu hỏa / Đường sắt', kw: 'tau hoa duong sat train' },
        { val: '⛵', label: 'Thuyền / Ca nô', kw: 'thuyen ca no ghe boat' },
        { val: '✈️', label: 'Máy bay', kw: 'may bay phi co hang khong aircraft airplane plane flight air cargo' },
        { val: '🛩️', label: 'Máy bay nhỏ', kw: 'may bay nho phi co canh quat small plane light aircraft' },
        { val: '🛫', label: 'Máy bay cất cánh', kw: 'may bay cat canh khoi hanh departure takeoff' },
        { val: '🛬', label: 'Máy bay hạ cánh', kw: 'may bay ha canh den arrival landing' }
      ],
      'Tài chính & Vật chứng': [
        { val: '💰', label: 'Tiền mặt / Quỹ đen', kw: 'tien mat quy den money cash' },
        { val: '💵', label: 'Ngoại tệ / Đô la', kw: 'ngoai te do la usd tien' },
        { val: '💳', label: 'Thẻ / Tài khoản ngân hàng', kw: 'the tai khoan ngan hang stk bank card' },
        { val: '🏦', label: 'Ngân hàng', kw: 'ngan hang bank giao dich' },
        { val: '📦', label: 'Kiện hàng / Bưu phẩm', kw: 'kien hang buu pham goi hang package' },
        { val: '🔑', label: 'Chìa khóa / Mã khóa', kw: 'chia khoa ma khoa key' },
        { val: '📄', label: 'Tài liệu / Hợp đồng', kw: 'tai lieu hop dong van ban document' },
        { val: '📁', label: 'Thư mục / Tập hồ sơ', kw: 'thu muc tap ho so folder' },
        { val: '🧾', label: 'Hóa đơn / Chứng từ', kw: 'hoa don chung tu bien lai invoice' },
        { val: '💎', label: 'Tài sản giá trị / Đá quý', kw: 'tai san gia tri da quy kim cuong' }
      ],
      'Nhà cửa': [
        { val: '🏠', label: 'Nhà riêng / Nơi ở', kw: 'nha rieng noi o cu tru house home' },
        { val: '🏢', label: 'Tòa nhà / Công ty', kw: 'toa nha cong ty van phong office company' },
        { val: '🏭', label: 'Nhà máy / Kho xưởng', kw: 'nha may kho xuong factory' },
        { val: '🏨', label: 'Khách sạn / Nhà nghỉ', kw: 'khach san nha nghi hotel' },
        { val: '🏥', label: 'Bệnh viện / Cơ sở y tế', kw: 'benh vien co so y te hospital' },
        { val: '🏫', label: 'Trường học', kw: 'truong hoc school' },
        { val: '🏛️', label: 'Cơ quan nhà nước / Trụ sở', kw: 'co quan nha nuoc tru so' },
        { val: '🏘️', label: 'Khu dân cư / Chung cư', kw: 'khu dan cu chung cu' },
        { val: '🏚️', label: 'Nhà hoang / Điểm ẩn náu', kw: 'nha hoang diem an nau' },
        { val: '⛪', label: 'Nhà thờ / Cơ sở tôn giáo', kw: 'nha tho ton giao' }
      ],
      'Máy tính & Viễn thông': [
        { val: '📱', label: 'Điện thoại di động', kw: 'dien thoai di dong sdt sim phone mobile' },
        { val: '☎️', label: 'Điện thoại cố định', kw: 'dien thoai co dinh may ban' },
        { val: '💻', label: 'Laptop / Máy tính xách tay', kw: 'laptop may tinh xach tay computer' },
        { val: '🖥️', label: 'Máy tính để bàn / Server', kw: 'may tinh de ban server may chu pc' },
        { val: '🗄️', label: 'Cơ sở dữ liệu / Tủ hồ sơ', kw: 'co so du lieu database server' },
        { val: '🌐', label: 'Website / Tên miền / IP', kw: 'website ten mien ip internet web' },
        { val: '🛜', label: 'Wi-Fi / Trạm phát sóng', kw: 'wifi tram phat song mang' },
        { val: '💾', label: 'USB / Thiết bị lưu trữ', kw: 'usb thiet bi luu tru o cung' },
        { val: '🧑‍💻', label: 'Tin tặc / Quản trị viên', kw: 'tin tac hacker quan tri vien it' }
      ],
      'Địa điểm': [
        { val: '📍', label: 'Tọa độ / Vị trí định vị', kw: 'toa do vi tri dinh vi dia diem pin location' },
        { val: '🏪', label: 'Cửa hàng tiện lợi', kw: 'cua hang tien loi shop' },
        { val: '🏬', label: 'Trung tâm thương mại', kw: 'trung tam thuong mai sieu thi mall' },
        { val: '🍽️', label: 'Nhà hàng / Quán ăn', kw: 'nha hang quan an restaurant' },
        { val: '☕', label: 'Quán cà phê / Điểm hẹn', kw: 'quan ca phe diem hen cafe' },
        { val: '⛽', label: 'Trạm xăng dầu', kw: 'tram xang dau cay xang' },
        { val: '🏧', label: 'Cây ATM', kw: 'cay atm rut tien' },
        { val: '🌳', label: 'Công viên / Khu vực cây xanh', kw: 'cong vien cay xanh park' },
        { val: '🏕️', label: 'Khu vực biên giới / Rừng núi', kw: 'bien gioi rung nui khu vuc' },
        { val: '🛫', label: 'Sân bay', kw: 'san bay airport cang hang khong' },
        { val: '🚉', label: 'Nhà ga', kw: 'nha ga train station ga tau' },
        { val: '🚧', label: 'Cửa khẩu', kw: 'cua khau border checkpoint bien gioi' },
        { val: '🛂', label: 'Trạm kiểm soát', kw: 'tram kiem soat check point checkpoint' }
      ],
      'Động vật': [
        { val: '🐕', label: 'Chó nghiệp vụ', kw: 'cho nghiep vu dog' },
        { val: '🐅', label: 'Hổ', kw: 'ho cop tiger' },
        { val: '🐘', label: 'Voi', kw: 'voi nga voi elephant' },
        { val: '🐍', label: 'Rắn', kw: 'ran snake' },
        { val: '🦅', label: 'Chim ưng / Đại bàng', kw: 'chim ung dai bang eagle' },
        { val: '🐊', label: 'Cá sấu', kw: 'ca sau crocodile' },
        { val: '🐢', label: 'Rùa', kw: 'rua turtle tortoise' },
        { val: '🦏', label: 'Tê giác', kw: 'te giac rhino rhinoceros' },
        { val: '🦔', label: 'Tê tê', kw: 'te te pangolin' },
        { val: '🐦', label: 'Chim', kw: 'chim bird' },
        { val: '🐒', label: 'Khỉ', kw: 'khi linh truong monkey primate' },
        { val: '🦌', label: 'Hươu / Nai', kw: 'huou nai deer stag' },
        { val: '🐟', label: 'Cá', kw: 'ca fish' },
        { val: '🐬', label: 'Cá heo', kw: 'ca heo dolphin' },
        { val: '🦈', label: 'Cá mập', kw: 'ca map shark' },
        { val: '🐳', label: 'Cá voi', kw: 'ca voi whale' },
        { val: '🦭', label: 'Hải cẩu', kw: 'hai cau seal' }
      ],
      'Biểu tượng khác': [
        { val: '⭐', label: 'Quan trọng / Nổi bật', kw: 'quan trong noi bat ngoi sao star' },
        { val: '⚠️', label: 'Cảnh báo / Rủi ro', kw: 'canh bao rui ro nguy hiem warning' },
        { val: '❗', label: 'Chú ý đặc biệt', kw: 'chu y dac biet cham than' },
        { val: '❓', label: 'Nghi vấn / Chưa rõ', kw: 'nghi van chua ro hoi cham' },
        { val: '✅', label: 'Đã xác minh / Đạt', kw: 'da xac minh dat check' },
        { val: '❌', label: 'Bác bỏ / Không hợp lệ', kw: 'bac bo khong hop le xoa' },
        { val: '🔗', label: 'Liên kết / Móc nối', kw: 'lien ket moc noi link' },
        { val: '📊', label: 'Thống kê / Báo cáo', kw: 'thong ke bao cao bieu do' },
        { val: '💡', label: 'Manh mối / Giả thuyết', kw: 'manh moi gia thuyet y tuong' },
        { action: 'textbox', val: '🏷️', label: 'Hộp văn bản / Ghi chú', kw: 'hop van ban ghi chu text textbox note nhan' }
      ]
    };
    const WILDLIFE_CAT_LABELS = {
      organization: 'Pháp nhân & Vỏ bọc',
      event: 'Vụ việc & Tang vật'
    };
    const WILDLIFE_MERGE_TARGET = {
      digital: 'Mạng xã hội',
      actor: 'Người',
      location: 'Địa điểm',
      species: 'Động vật'
    };
    WILDLIFE_ICONS.forEach(ic => {
      const targetCat = (ic.id === 'transport' || /phuong tien/i.test(ic.labelVi))
        ? 'Phương tiện'
        : (WILDLIFE_MERGE_TARGET[ic.category] || WILDLIFE_CAT_LABELS[ic.category]);
      if (!targetCat) return;
      if (!SYMBOL_CATALOG[targetCat]) SYMBOL_CATALOG[targetCat] = [];
      SYMBOL_CATALOG[targetCat].push({
        svgKey: 'wl_' + ic.id,
        label: ic.labelVi,
        kw: `${ic.labelVi} ${ic.labelEn} ${ic.kw || ''}`
      });
    });
    SYMBOL_CATALOG['Vụ việc & Tang vật'].push(
      { val: '🔥', label: 'Ngọn lửa / Đám cháy', kw: 'ngon lua dam chay fire' },
      { val: '💥', label: 'Vụ nổ súng', kw: 'vu no sung explosion gunshot' },
      { val: '🔫', label: 'Khẩu súng', kw: 'khau sung gun firearm' },
      { val: '🏹', label: 'Săn bắn', kw: 'san ban hunting bow' },
      { val: '🪤', label: 'Thú mắc bẫy', kw: 'thu mac bay trapped animal' },
      { val: '🦴', label: 'Xác thú vật', kw: 'xac thu vat xuong carcass bone' },
      { val: '🩸', label: 'Giọt máu', kw: 'giot mau blood' },
      { val: '🧪', label: 'Hóa chất / Chất độc', kw: 'hoa chat chat doc chemical poison' }
    );
    const SHAPE_CATALOG = [
      ['square','Hình vuông','□','hinh vuong square khoi'],
      ['rect','Chữ nhật','▭','chu nhat rectangle hop'],
      ['roundRect','Chữ nhật bo góc','▢','chu nhat bo goc rounded'],
      ['circle','Hình tròn','○','hinh tron circle'],
      ['oval','Hình oval','⬭','hinh oval elip ellipse'],
      ['diamond','Hình thoi','◇','hinh thoi diamond quyet dinh'],
      ['triangle','Tam giác','△','tam giac triangle'],
      ['hexagon','Lục giác','⬡','luc giac hexagon'],
      ['parallelogram','Bình hành','▱','binh hanh parallelogram'],
      ['trapezoid','Hình thang','⏢','hinh thang trapezoid'],
      ['cylinder','Hình trụ / CSDL','◉','hinh tru csdl cylinder database'],
      ['document','Tài liệu','▤','tai lieu document van ban'],
      ['cloud','Đám mây','☁','dam may cloud'],
      ['callout','Khung chú thích','▱','khung chu thich callout'],
      ['process','Quy trình','▭','quy trinh process'],
      ['manualInput','Nhập liệu','⏢','nhap lieu manual input'],
      ['rightArrow','Mũi tên phải','➡','mui ten phai right arrow'],
      ['leftArrow','Mũi tên trái','⬅','mui ten trai left arrow'],
      ['doubleArrow','Mũi tên hai chiều','↔','mui ten hai chieu double arrow'],
      ['concentricCircles','Hai hình tròn đồng tâm','◎','hai hinh tron dong tam concentric circles'],
      ['nestedCircles','Hai hình tròn giao nhau','⚭','hai hinh tron giao nhau long nhau venn nested circles overlap'],
      ['concentricTriangles','Hai tam giác đều đồng tâm','◬','hai tam giac deu dong tam concentric equilateral triangles'],
      ['concentricSquares','Hai hình vuông đồng tâm','⧈','hai hinh vuong dong tam concentric squares'],
      ['concentricRects','Hai hình chữ nhật đồng tâm','▣','hai hinh chu nhat dong tam concentric rectangles'],
      ['arcArrow','Mũi tên cong 2 đầu','↷','mui ten cong hai dau arc arrow curved arrow double'],
      ['semiArcArrow','Mũi tên cong 1 đầu','↷','mui ten cong mot dau semi arc arrow semi curved arrow curved arrow single one head']
    ];
    const SHAPE_PREVIEW_SVG = {"concentricCircles": "<svg viewBox=\"0 0 40 30\"><circle cx=\"20\" cy=\"15\" r=\"12\"/><circle cx=\"20\" cy=\"15\" r=\"6.5\"/></svg>", "nestedCircles": "<svg viewBox=\"0 0 40 30\"><circle cx=\"14\" cy=\"15\" r=\"11\"/><circle cx=\"26\" cy=\"15\" r=\"11\"/></svg>", "concentricTriangles": "<svg viewBox=\"0 0 40 30\"><polygon points=\"20,3 37,27 3,27\"/><polygon points=\"20,13 28.5,23 11.5,23\"/></svg>", "concentricSquares": "<svg viewBox=\"0 0 40 30\"><rect x=\"8\" y=\"2\" width=\"26\" height=\"26\"/><rect x=\"14.5\" y=\"8.5\" width=\"13\" height=\"13\"/></svg>", "concentricRects": "<svg viewBox=\"0 0 40 30\"><rect x=\"2\" y=\"4\" width=\"36\" height=\"22\"/><rect x=\"9\" y=\"9\" width=\"22\" height=\"12\"/></svg>", "arcArrow": "<svg viewBox=\"0 0 40 30\"><path d=\"M7 24 Q20 -5 33 24\"/><polyline points=\"2,19 7,26 13,21\"/><polyline points=\"27,21 33,26 38,19\"/></svg>"};
    const SHAPE_DEFAULT_SIZE = { concentricCircles:[96,96], nestedCircles:[150,86], concentricTriangles:[120,104], concentricSquares:[96,96], concentricRects:[140,84], arcArrow:[150,90], semiArcArrow:[150,90] };
    SHAPE_PREVIEW_SVG.semiArcArrow = '<svg viewBox="0 0 40 30"><path d="M6 26 Q19 -6 33 26"/><polyline points="27.5,19.5 33,26 38.5,19.5"/></svg>';
    const SHAPE_I18N = {"square": ["Square", "ສີ່ຫຼ່ຽມຈັດຕຸລັດ", "สี่เหลี่ยมจัตุรัส", "ការ៉េ", "正方形", "Carré", "Quadrat", "Quadrado", "Cuadrado"], "rect": ["Rectangle", "ສີ່ຫຼ່ຽມມຸມສາກ", "สี่เหลี่ยมผืนผ้า", "ចតុកោណកែង", "矩形", "Rectangle", "Rechteck", "Retângulo", "Rectángulo"], "roundRect": ["Rounded rectangle", "ສີ່ຫຼ່ຽມມຸມມົນ", "สี่เหลี่ยมมุมมน", "ចតុកោណកែងជ្រុងមូល", "圆角矩形", "Rectangle arrondi", "Abgerundetes Rechteck", "Retângulo arredondado", "Rectángulo redondeado"], "circle": ["Circle", "ວົງມົນ", "วงกลม", "រង្វង់", "圆形", "Cercle", "Kreis", "Círculo", "Círculo"], "oval": ["Oval", "ຮູບໄຂ່", "วงรี", "រាងអូវ៉ាល់", "椭圆", "Ovale", "Oval", "Oval", "Óvalo"], "diamond": ["Diamond", "ຮູບເພັດ", "สี่เหลี่ยมข้าวหลามตัด", "ពេជ្រ", "菱形", "Losange", "Raute", "Losango", "Rombo"], "triangle": ["Triangle", "ສາມຫຼ່ຽມ", "สามเหลี่ยม", "ត្រីកោណ", "三角形", "Triangle", "Dreieck", "Triângulo", "Triángulo"], "hexagon": ["Hexagon", "ຫົກຫຼ່ຽມ", "หกเหลี่ยม", "ឆកោណ", "六边形", "Hexagone", "Sechseck", "Hexágono", "Hexágono"], "parallelogram": ["Parallelogram", "ສີ່ຫຼ່ຽມຂະໜານ", "สี่เหลี่ยมด้านขนาน", "ប្រលេឡូក្រាម", "平行四边形", "Parallélogramme", "Parallelogramm", "Paralelogramo", "Paralelogramo"], "trapezoid": ["Trapezoid", "ສີ່ຫຼ່ຽມຄາງໝູ", "สี่เหลี่ยมคางหมู", "ត្រាពេស", "梯形", "Trapèze", "Trapez", "Trapézio", "Trapecio"], "cylinder": ["Cylinder / Database", "ຮູບກະບອກ / ຖານຂໍ້ມູນ", "ทรงกระบอก / ฐานข้อมูล", "ស៊ីឡាំង / មូលដ្ឋានទិន្នន័យ", "圆柱 / 数据库", "Cylindre / Base de données", "Zylinder / Datenbank", "Cilindro / Banco de dados", "Cilindro / Base de datos"], "document": ["Document", "ເອກະສານ", "เอกสาร", "ឯកសារ", "文档", "Document", "Dokument", "Documento", "Documento"], "cloud": ["Cloud", "ກ້ອນເມກ", "เมฆ", "ពពក", "云形", "Nuage", "Wolke", "Nuvem", "Nube"], "callout": ["Callout", "ກອບໝາຍເຫດ", "กรอบข้อความ", "ប្រអប់កំណត់សម្គាល់", "标注框", "Bulle", "Textblase", "Balão", "Globo de texto"], "process": ["Process", "ຂະບວນການ", "กระบวนการ", "ដំណើរការ", "流程", "Processus", "Prozess", "Processo", "Proceso"], "manualInput": ["Manual input", "ປ້ອນຂໍ້ມູນດ້ວຍມື", "ป้อนข้อมูลด้วยมือ", "បញ្ចូលដោយដៃ", "手动输入", "Saisie manuelle", "Manuelle Eingabe", "Entrada manual", "Entrada manual"], "rightArrow": ["Right arrow", "ລູກສອນຂວາ", "ลูกศรขวา", "ព្រួញស្តាំ", "右箭头", "Flèche droite", "Pfeil rechts", "Seta à direita", "Flecha derecha"], "leftArrow": ["Left arrow", "ລູກສອນຊ້າຍ", "ลูกศรซ้าย", "ព្រួញឆ្វេង", "左箭头", "Flèche gauche", "Pfeil links", "Seta à esquerda", "Flecha izquierda"], "doubleArrow": ["Double arrow", "ລູກສອນສອງທິດ", "ลูกศรสองทาง", "ព្រួញពីរទិស", "双向箭头", "Flèche double", "Doppelpfeil", "Seta dupla", "Flecha doble"], "concentricCircles": ["Concentric circles", "ວົງມົນຊ້ອນສູນກາງດຽວກັນ", "วงกลมซ้อนศูนย์กลางเดียวกัน", "រង្វង់មជ្ឈមណ្ឌលតែមួយ", "同心圆", "Cercles concentriques", "Konzentrische Kreise", "Círculos concêntricos", "Círculos concéntricos"], "nestedCircles": ["Overlapping circles", "ວົງມົນຊ້ອນກັນ", "วงกลมซ้อนทับ", "រង្វង់ត្រួតគ្នា", "相交圆", "Cercles sécants", "Überlappende Kreise", "Círculos sobrepostos", "Círculos superpuestos"], "concentricTriangles": ["Concentric triangles", "ສາມຫຼ່ຽມຊ້ອນສູນກາງດຽວກັນ", "สามเหลี่ยมซ้อนศูนย์กลางเดียวกัน", "ត្រីកោណមជ្ឈមណ្ឌលតែមួយ", "同心三角形", "Triangles concentriques", "Konzentrische Dreiecke", "Triângulos concêntricos", "Triángulos concéntricos"], "concentricSquares": ["Concentric squares", "ສີ່ຫຼ່ຽມຈັດຕຸລັດຊ້ອນກັນ", "สี่เหลี่ยมจัตุรัสซ้อนศูนย์กลาง", "ការ៉េមជ្ឈមណ្ឌលតែមួយ", "同心正方形", "Carrés concentriques", "Konzentrische Quadrate", "Quadrados concêntricos", "Cuadrados concéntricos"], "concentricRects": ["Concentric rectangles", "ສີ່ຫຼ່ຽມມຸມສາກຊ້ອນກັນ", "สี่เหลี่ยมผืนผ้าซ้อนศูนย์กลาง", "ចតុកោណកែងមជ្ឈមណ្ឌលតែមួយ", "同心矩形", "Rectangles concentriques", "Konzentrische Rechtecke", "Retângulos concêntricos", "Rectángulos concéntricos"], "arcArrow": ["Curved arrow (2 heads)", "ລູກສອນໂຄ້ງ 2 ຫົວ", "ลูกศรโค้ง 2 หัว", "ព្រួញកោង ២ ក្បាល", "双头弧形箭头", "Flèche courbe (2 pointes)", "Gebogener Pfeil (2 Spitzen)", "Seta curva (2 pontas)", "Flecha curva (2 puntas)"], "semiArcArrow": ["Curved arrow (1 head)", "ລູກສອນໂຄ້ງ 1 ຫົວ", "ลูกศรโค้ง 1 หัว", "ព្រួញកោង ១ ក្បាល", "单头弧形箭头", "Flèche courbe (1 pointe)", "Gebogener Pfeil (1 Spitze)", "Seta curva (1 ponta)", "Flecha curva (1 punta)"]};
