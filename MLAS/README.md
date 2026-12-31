# My LinkBoard Analyst Studio (MLAS) — Cấu trúc mã nguồn tách module

Bộ mã nguồn này được tách chuẩn từ bản gốc `My_LinkBoard_Analyst_Studio__MLAS__1_1_38.html` (7.770 dòng) để giảm mạnh lượng token khi bảo trì/phát triển cùng AI, đồng thời vẫn chạy trực tiếp 100% khi mở file HTML từ ổ cứng (`file://`) mà không cần máy chủ web.

## Cấu trúc thư mục

```text
My_LinkBoard_Analyst_Studio_MLAS/
├── My_LinkBoard_Analyst_Studio.html   # Khung giao diện chính + thứ tự nạp script
├── README.md                          # Tài liệu hướng dẫn cấu trúc & bảo trì
├── lib/                               # Thư viện cục bộ (Tailwind build sẵn, SheetJS, jsPDF, font woff2)
├── css/
│   └── styles.css                     # Biến theme sáng/tối, kiểu dáng canvas, waypoint, print
├── data/                              # Dữ liệu tĩnh thuần túy (ít chỉnh sửa)
│   ├── palettes.js                    # Bảng màu ANB, Emoji presets, công cụ Thêm nhanh mặc định
│   ├── svg-registry.js                # Kho vector SVG offline (Quốc kỳ, MXH, Động vật hoang dã)
│   ├── symbols-catalog.js             # Danh mục biểu tượng tìm kiếm & thư viện hình dạng
│   ├── i18n-dict.js                   # Từ điển 10 ngôn ngữ & SVG cờ ngôn ngữ
│   ├── i18n-dict-ext.js               # Bản dịch bổ sung cho nhãn mới (nạp sau i18n-dict.js)
│   ├── i18n-dict-enh.js               # Bản dịch tính năng enhancements (67 khóa × 9 ngoại ngữ)
│   ├── i18n-dict-v2-v8.js             # Bản dịch gộp đợt 1–7 (gồm cựu v2..v8; gộp đợt 8 để giảm số request)
│   ├── i18n-dict-v9.js                # Bản dịch đợt 8 (autosave có mốc thời gian, khôi phục, dán định dạng cho nhóm)
│   ├── i18n-dict-v10.js               # Bản dịch đợt 9 (tìm thực thể Ctrl+F, minimap)
│   ├── i18n-dict-v11.js               # Bản dịch đợt 10 (ảnh chụp phiên bản trong Kho sơ đồ)
│   ├── i18n-dict-v12.js               # Bản dịch đợt 11 (đường góc vuông, né nhãn, minimap khi xuất)
│   ├── i18n-dict-v13.js               # Bản dịch đợt 11b (đặt lại nhãn về đường liên kết)
│   ├── i18n-dict-v14.js               # Bản dịch đợt 11c (hộp chữ gắn dây: căn nhãn, nhãn về đường)
│   └── templates.js                   # 5 mẫu sơ đồ phân tích & hàm nạp mẫu
└── js/                                # Mã nguồn nghiệp vụ tách theo trách nhiệm
    ├── state.js                       # State, IndexedDB/localStorage, migrate, validate, undo/redo, autosave
    ├── geometry.js                    # Chuyển đổi tọa độ, tính điểm biên, đường cong, waypoint
    ├── render.js                      # Engine dựng hình SVG & Quick Action Bar
    ├── tools.js                       # Pointer/Touch/Wheel/Keyboard & thao tác đối tượng
    ├── context-menu.js                # Menu ngữ cảnh chuột phải / double-click
    ├── format-modals.js               # Bố cục trang, font, Edit Modal & tải ảnh cục bộ
    ├── layers-mermaid.js              # Quản lý lớp (Layers), bảng màu & đồng bộ Mermaid.js
    ├── symbol-library.js              # Thư viện biểu tượng, Shape Picker & thanh Thêm nhanh
    ├── ui-workspace.js                # Kho sơ đồ trình duyệt, Zoom/Fit/Grid/Theme, Toast
    ├── io-excel.js                    # Nhập/Xuất Excel quan hệ & dự án Excel _LB_PROJECT
    ├── io-json-export.js              # Nhập/Xuất JSON & xuất ảnh SVG/PNG/JPG/PDF
    ├── evidence.js                    # Quản lý nguồn thông tin & chứng cứ
    ├── analysis-report.js             # Analytical Workbench, kiểm tra chất lượng & báo cáo HTML
    ├── enhancements.js                # Chọn nhóm, z-order, sao chép/dán, dock, back mobile
    ├── color-palette.js               # Bảng màu kiểu Office cho mọi ô màu
    ├── grid.js                        # Lưới trong khung trang, màu lưới, hút vào lưới
    ├── redaction.js                   # Che thông tin nhạy cảm đa ngôn ngữ lúc vẽ
    ├── selection-align.js             # Chọn hỗn hợp thực thể + hộp chữ, canh lề nhóm, bullet/numbered list
    ├── auto-layout.js                 # Dàn trang tự động (vùng chọn/toàn trang, 3 thuật toán + tự chọn)
    ├── custom-shapes.js               # Hình tự vẽ đóng kín + thư viện hình tùy chỉnh (localStorage)
    ├── app-settings-io.js             # Xuất/nhập cài đặt ứng dụng qua Excel (gồm thư viện hình)
    ├── entity-finder.js               # Tìm thực thể theo tên/bí danh/định danh (Ctrl+F), nhảy tới kết quả
    ├── minimap.js                     # Bản đồ tổng quan (minimap): khung nhìn, nhấp/kéo để di chuyển
    ├── i18n-engine.js                 # Engine dịch DOM động & nhập/xuất Excel ngôn ngữ
    └── app-init.js                    # Khởi chạy ứng dụng khi DOMContentLoaded
```

## Lưu ý khi sử dụng & phát triển

1. **Chạy trực tiếp trên trình duyệt**: Giải nén toàn bộ thư mục và mở `My_LinkBoard_Analyst_Studio.html`. Giữ nguyên cấu trúc thư mục `css/`, `data/`, `js/` nằm cùng cấp với file HTML.
2. **Chạy offline hoàn toàn**: Tailwind CSS (đã build sẵn thành `lib/tailwind.css`), SheetJS 0.18.5 (`lib/xlsx.full.min.js`), jsPDF 2.5.1 (`lib/jspdf.umd.min.js`) và font Inter / JetBrains Mono / Noto Sans Lao Looped (chỉ bộ ký tự Lào, đã gắn vào Inter nên chữ Lào trên canvas tự dùng font này) (`lib/fonts.css` + `lib/fonts/*.woff2`) đều nằm trong thư mục `lib/`. Không cần internet. Nếu thêm class Tailwind mới vào HTML/JS, cần build lại `lib/tailwind.css` (tailwindcss 3.4.x, content quét `*.html`, `js/`, `data/`).
3. **Quy tắc bảo trì**:
   - Không đổi tên các khóa lưu trữ (`linkboard_anb_autosave_v2`, `linkboard_anb_library_v2`, IndexedDB `LinkBoardANBStudio`, `anb_lang`, `anb_lang_dict`, `anb_favorite_tools`) và `PROJECT_SCHEMA_VERSION = 4`.
   - Mọi thao tác làm thay đổi dữ liệu sơ đồ phải giữ đúng trình tự: `pushHistory()` → sửa `state` → `renderAll()` → `scheduleAutosave()`.


## Cải tiến bổ sung (js/enhancements.js)
- **Xóa dữ liệu cục bộ**: Thiết lập trang sơ đồ → nút "🗑️ Xóa dữ liệu cục bộ" (có hộp xác nhận). Xóa IndexedDB `LinkBoardANBStudio`, các khóa `anb_*` / `mlas_*` trong localStorage, Cache API, Service Worker rồi tải lại.
- **Ô Quốc gia**: danh sách thả xuống nhúng sẵn (không dùng datalist/fetch), có tìm kiếm và cờ; chạy được khi mở trực tiếp `file://`.
- **Chọn nhóm**: Shift/Ctrl/⌘ + click, kéo khung chọn (giữ Shift/Ctrl để cộng dồn), Ctrl+A, nút ☑ cho cảm ứng. Vùng chọn phát sáng màu hổ phách đến khi nhấn **ESC** (nút 🎨 trên thanh ngữ cảnh đổi sang chế độ "chỉ khi đang kéo").
- **Thứ tự lớp (Z-order)**: 4 nút trên thanh ngữ cảnh + menu chuột phải, cho đối tượng, hình dạng, đường liên kết và hộp văn bản. Node, Link và Hộp văn bản được xếp chung một lớp (`layer-scene`), thuộc tính `z` được lưu trong file dự án và giữ nguyên khi xuất SVG/PNG.
- **Khung nền**: khổ giấy A0–A5, B0–B5 (ngang/dọc), khóa tỷ lệ, kéo góc dưới-phải của khung để đổi kích thước, bật/tắt Khung, tiêu đề, chú giải góc dưới trái và thông tin góc dưới phải (dock ở góc trên-phải canvas).
- **Sao chép / Dán**: Ctrl+C / Ctrl+V và nút ⧉ / 📥; dữ liệu lưu ở localStorage (`anb_clipboard_v1`) và clipboard hệ thống nên dán được sang dự án/tab khác.
- **Di động**: thanh ngữ cảnh một dòng cuộn ngang, menu chuột phải thành tấm đáy có nút Đóng, hộp sửa nội dung thành tấm đáy (vẫn thấy canvas).
- **Nút Back trên di động**: chặn thoát ngay, hỏi "Ở lại / Thoát" (History API + beforeunload).

## Bản dịch cho các tính năng mới
- `data/i18n-dict-enh.js` (nạp sau `i18n-dict-ext.js`): 67 khóa × 9 ngôn ngữ (en, lo, th, km, zh, fr, de, pt, es) cho nút, tooltip, menu, thông báo và hộp thoại của `js/enhancements.js`.
- Khóa là câu tiếng Việt trọn vẹn; thông báo có số dùng tham số `{n}`, `{w}`, `{h}`, `{t}` (engine dịch cả câu rồi mới thay giá trị).
- Ô Quốc gia: khi không dùng tiếng Việt, danh sách hiển thị tên tiếng Anh.
- Muốn sửa/bổ sung bản dịch: Trợ giúp (?) → tải Excel ngôn ngữ, sửa rồi nạp lại.

## Ô màu thống nhất
- Mọi `<input type="color">` (Thiết lập trang, hộp sửa thực thể / liên kết / hộp văn bản, thanh ngữ cảnh) được thay bằng ô màu mở **bảng màu kiểu Office** (Theme / Standard / Recent / More Colors) của `js/color-palette.js`.
- Ô gốc vẫn nằm trong DOM (ẩn) với cùng `id` và `.value`, nên code lưu cũ không đổi; gán `.value` bằng mã sẽ tự cập nhật màu hiển thị.
- Các ô có hộp "Trong suốt" (nền, viền, tô phần trong, nền/viền ghi chú) có thêm lựa chọn "Không tô màu (trong suốt)" trong bảng màu, đồng bộ với checkbox.

## Chữ trong hình có dòng tiêu đề riêng
Thực thể có `shapeText` (chữ trong hình) hỗ trợ thêm kiểu riêng cho các dòng đầu: `shapeHeadLines` (số dòng tiêu đề), `shapeHeadColor`, `shapeHeadScale` (hệ số cỡ chữ), `shapeHeadGap` (khoảng cách px dưới tiêu đề), `shapeHeadAlign` (`center`/`left`/`right`), `shapeHeadBold`. Mẫu SARA dùng tính năng này: mỗi giai đoạn là một khối chữ trong suốt (viền/nền `transparent`, `labelHidden`), các mũi tên bám vào cạnh khối.

## Điều chỉnh hình kiểu draw.io, mũi tên cong, di động, giao diện tối (v20)
- **Tay nắm hình thoi vàng** (chọn 1 thực thể): bo góc (chữ nhật/vuông), độ xiên (bình hành), độ thu hẹp (hình thang), độ dài đầu + độ dày thân (mũi tên khối), vị trí đỉnh (tam giác), độ nhọn (lục giác), đuôi (chú thích), và 4 tay nắm cho mũi tên cong (độ cong, độ rộng cung, độ dày thân, kích thước đầu). Tham số lưu ở `entity.adj` + `entity.adjShape` (chỉ áp dụng khi đúng hình đó); nút "↺ Đặt lại hình" trên thanh ngữ cảnh. Hoàn tác (Ctrl+Z) hoạt động.
- **Mũi tên cong giữa 2 thực thể**: chọn 2 thực thể (thực thể đầu → cuối) → nút "➰ Mũi tên cong" tạo hình mũi tên cong 1 đầu đã xoay và co giãn đúng giữa hai thực thể, rồi chỉnh tiếp bằng tay nắm/xoay.
- **Thanh gợi ý nối liên kết** (mobile): gọn, có nút ✕, tự thu nhỏ sau 4 giây (chỉ còn nút Hủy).
- **Chụm 2 ngón** để thu/phóng và kéo 2 ngón để di chuyển canvas (cảm ứng).
- **Toàn màn hình**: nút ⛶ (tự khóa xoay ngang khi bật, xoay dọc khi thoát; cần Android Chrome — iOS Safari không hỗ trợ) và ☰ ẩn/hiện thanh công cụ (tự ẩn khi toàn màn hình trên điện thoại).
- **Giao diện tối**: bổ sung nền/chữ/viền cho các lớp Tailwind sáng (indigo, sky, slate, blue-100, …) để thanh công cụ, menu, nút không còn chữ sáng trên nền sáng.

## v21: tay nắm bám theo hình, cung 1/4–nhiều vòng, thao tác cảm ứng, lưu vào file đang mở
- **Tay nắm đi theo hình** khi di chuyển, xoay, lật, đổi cỡ (vẽ lại cùng lúc với thực thể).
- **Mũi tên cong có góc đầu/cuối** (`entity.adj.ts`, `entity.adj.te`, độ; mặc định 180° → 0° = nửa vòng): kéo điểm bắt đầu/kết thúc để có cung 1/4, 3/4… Tay nắm giữa cung: phía trong = độ dày thân, phía ngoài = kích thước cung (to/nhỏ); tay nắm ở chân đầu mũi tên = kích thước đầu.
- **Cảm ứng**: vùng chạm tay nắm lớn hơn, chạm nhẹ/rung tay (< 8 px) không thay đổi và không ghi lịch sử, giá trị không "nhảy" khi bắt đầu kéo (bù lệch giữa ngón tay và tâm tay nắm).
- **Lưu vào file đang mở** (💾 trong dock, mục "Lưu vào file đang mở" trong menu File, Ctrl+S): dùng File System Access API (Chrome/Edge trên máy tính). File mở bằng "Mở file dự án (.json)" hoặc vừa "Lưu file dự án" được ghi trực tiếp; lần đầu hỏi xác nhận, các lần sau lưu thẳng. Trình duyệt không hỗ trợ (Android Chrome, iOS, Firefox) → tải về bản sao `.json`. Nạp mẫu/xóa sơ đồ/mở Excel sẽ bỏ gắn file để không ghi đè nhầm.

## v22: lưu theo định dạng file đã mở (mặc định Excel) + ô nhập giao diện tối
- **Lưu dự án** (💾 / Ctrl+S / menu File → "Lưu vào file đang mở"): dự án mới → mặc định **Excel (.xlsx)**; mở file JSON → lưu **JSON**; mở file Excel (.xlsx) → lưu **Excel**. Định dạng lấy theo đuôi của file đang gắn; nạp mẫu/xóa sơ đồ → quay về mặc định Excel. File `.xls` cũ không bị ghi đè (sẽ hỏi chọn file `.xlsx` mới).
- Mở dự án Excel giờ dùng hộp chọn file hệ thống (Chrome/Edge máy tính) để lưu thẳng lại đúng file; các trình duyệt khác tải về bản sao cùng định dạng.
- `buildExcelProjectWorkbook()` (io-excel.js) tách riêng khỏi `exportExcelProject()` để dùng chung cho lưu trực tiếp.
- Giao diện tối: mọi ô nhập / hộp chọn / vùng soạn thảo có nền tối + chữ sáng (kể cả Font và cỡ chữ trên thanh công cụ).

## v23: lưới trong khung trang + Che thông tin nhạy cảm
- **Lưới (js/grid.js)**: lưới chỉ vẽ trong khung trang (lớp `layer-grid`, cùng pan/zoom với sơ đồ, không xuất ra ảnh/PDF); bỏ lưới nền phủ toàn bộ không gian. Nút "Bố cục trang" đổi thành **Thiết lập**; mục *Lưới* trong panel: bật/tắt, kích thước ô, kiểu (chấm / đường kẻ / chữ thập), màu (tự động theo sáng/tối hoặc chọn màu), độ đậm, **hút vào lưới** khi kéo thả (`state.diagram.gridSize/gridStyle/gridColor/gridAuto/gridOpacity/snapGrid`; bật tắt = `state.showGrid`). Snap móc vào đoạn kéo thực thể trong tools.js (`anbSnapDrag`).
- **Che thông tin (js/redaction.js)**: nút 🕶 *Che thông tin* (+ ⚙ thiết lập) trên thanh công cụ, nút 🕶 trong dock, huy hiệu "ĐANG CHE THÔNG TIN". Che **lúc vẽ**: trước mỗi lần vẽ, dữ liệu được thay bằng bản sao đã che rồi khôi phục — nên hình hiển thị VÀ ảnh/PDF/SVG xuất ra đều là bản đã che và không còn chữ gốc nào trong file; dữ liệu gốc và file dự án (.json/.xlsx) không đổi.
  - Loại thông tin: tên người (+quốc tịch), tổ chức, địa danh/địa chỉ, tọa độ GPS, số điện thoại, tài khoản ngân hàng/số giấy tờ/biển số xe, tài khoản mạng xã hội/email/đường dẫn, hình ảnh, tên người tạo. Nhận diện theo **loại thực thể** (người, tổ chức, địa điểm, SĐT, ngân hàng, xe), theo **nhãn dòng phụ đề** ("CCCD: …", "Địa chỉ: …"), theo **mẫu** (số, GPS, email, URL, @tài khoản, biển số) và **thay tên đã biết** trong mọi ghi chú/nhãn/tiêu đề (kể cả tên gọi tắt như "Hùng").
  - Kiểu che: bôi đen ████ / chấm •••• / nhãn ẩn danh (Người A, Địa điểm 1, SĐT 1…, theo ngôn ngữ giao diện). Cấu hình lưu ở localStorage (`anb_redact_cfg`).
  - Ghi đè từng đối tượng: menu chuột phải → *Che thông tin: tự động / luôn che / không che* (`entity.redact`).
  - Giới hạn: chỉ che trên canvas và file ảnh/PDF/SVG; các bảng bên (chứng cứ, phân tích, danh sách) và hộp sửa vẫn hiện dữ liệu gốc; tên người chưa có thực thể tương ứng thì không tự nhận ra được (dùng "luôn che").

## v24: Che thông tin đa ngôn ngữ
- **Nhãn dòng phụ đề** ("Tên trường: giá trị") nhận diện bằng từ khóa của 10 ngôn ngữ: vi, en, fr, de, es, pt, zh, th, lo, km — ví dụ ID / Passport / Phone / Address / Date of birth, Passeport / Téléphone / Adresse, Personalausweis / Handy / Anschrift, DNI / Teléfono / Dirección, CPF / Celular / Endereço, 身份证 / 护照 / 手机 / 地址, บัตรประชาชน / โทร / ที่อยู่, ເລກບັດ / ໂທລະສັບ / ທີ່ຢູ່, អត្តសញ្ញាណ / ទូរស័ព្ទ / អាសយដ្ឋាន… Từ khóa Latin so khớp theo ranh giới từ (đã bỏ dấu); chữ Hán/Thái/Lào/Khmer so khớp theo chuỗi con.
- **Mẫu số quốc tế**: điện thoại (Mỹ, Brazil, Pháp, Đức, Trung Quốc, Thái, Lào, Campuchia, quốc tế +…), SSN, CCCD Trung Quốc 18 số, CPF/CNPJ, DNI/NIE, IBAN, hộ chiếu dạng chữ+số.
- **Tên viết liền** (Thái, Lào, Khmer, Hán, Kana) được che không cần ranh giới từ.
- Nhãn ẩn danh (Người A, Địa điểm 1…) theo ngôn ngữ giao diện. Số tiền (100.000.000), ngày tháng, số đo không bị che nhầm.
- Ngôn ngữ chưa có từ khóa nhãn (Nga, Ả Rập, Nhật, Hàn…): số/GPS/email/URL vẫn che theo mẫu và tên đã biết vẫn che; chỉ riêng nhãn tự do cần dùng "luôn che".

## v25: Đợt 1 — che thông tin theo nhãn, menu File, quan hệ liên kết, căn lề hộp chữ
- **Che thông tin theo nhãn mọi trường text** (`js/redaction.js`): quy tắc "Nhãn: giá trị" (kể cả không dấu `:`) áp cho phụ đề, chữ trong hình, hộp văn bản, nhãn liên kết; bổ sung biến thể Lào/Thái (`ບັດປະຈຳຕົວປະຊາຊົນ`, `เลขบัตรประชาชน`, `บัตร ปชช`…).
- **Menu File cuộn được + gộp nhập Excel**: menu có `max-height` theo viewport và cuộn dọc; một mục "Nhập Excel / CSV" tự nhận diện dự án/bảng quan hệ/dữ liệu phẳng; "Tải file Excel mẫu" và "Xuất bảng dữ liệu quan hệ" chuyển xuống hộp ? → Tiện ích Excel.
- **Quan hệ liên kết**: ẩn/hiện nhãn từng liên kết (`link.labelHidden`) và toàn cục (`diagram.showLinkLabels`); Loại quan hệ thành ô nhập kèm danh sách gợi ý 10 nhóm chuẩn (vẫn nhập tự do); trạng thái xác minh phân biệt bằng kiểu nét + màu riêng (đã xác minh liền/xanh lá, chưa xác minh đứt dài/xám, nghi vấn đứt ngắn/hổ phách, đã bác bỏ gạch-phẩy đỏ mờ) dùng chung cho đường, nhãn, thực thể và chú giải.
- **Hộp văn bản**: thêm dàn đều hai biên (`justify` khi wrap) và căn dọc trên/giữa/dưới (`verticalAlign`); bản dịch ở `data/i18n-dict-v2.js` đủ 9 ngoại ngữ.

## v26: Đợt 2 — Admiralty 6×6, chọn hỗn hợp + canh lề nhóm, danh sách
- **Admiralty / NATO**: nguồn chọn A–F (`source.reliabilityGrade`), chứng cứ chọn độ chính xác 1–6 (`evidence.infoGrade`); giữ song song số cũ (`reliability` 1–5, `confidence` 0–1; F ↔ null, mức 6 ↔ confidence null) và migration tự suy ra khi mở file cũ. Mã gộp kiểu "B2" hiển thị ở danh sách chứng cứ/phân tích; trọng số = hệ số A=1 → F=0 nhân mức tin cậy.
- **Chọn hỗn hợp** (`js/selection-align.js`): kéo khung, Ctrl+A, Shift/Ctrl+click chọn cả thực thể lẫn hộp chữ (`type:'mixed'` tương thích ngược); kéo/di chuyển, xóa, khóa, sao chép, z-order nhận nhóm hỗn hợp.
- **Canh lề nhóm**: trái/phải/giữa-ngang, trên/giữa-dọc/dưới + dàn đều ngang/dọc trên thanh ngữ cảnh, một lần undo.
- **Danh sách hộp chữ**: bullet/numbered áp tiền tố vào nội dung (xuất được), thụt dòng treo khi wrap; bản dịch ở `data/i18n-dict-v3.js`.

## v27: Đợt 3 — Thêm nhanh thả nổi, dàn trang tự động, Excel tiếng Anh
- **Thanh Thêm nhanh dockable** (`js/symbol-library.js`): kéo di chuyển, kéo góc đổi kích thước, bố cục dọc/ngang/lưới và chế độ ✦ tự thích ứng theo tỉ lệ panel; lưu cấu hình ở `anb_quickdock_cfg`, nút 📌 về mặc định; nhãn biểu tượng và mục thư viện dịch qua `symbolLabelText()` (đủ 265 nhãn × 9 ngoại ngữ).
- **Dàn trang tự động** (`js/auto-layout.js`): nút 🪄 Dàn trang với 3 thuật toán phân tầng trên–xuống, tâm điểm–vệ tinh, vòng tròn đều — phạm vi và cách tránh vật cản xem v28.
- **Excel tiếng Anh** (`js/io-excel.js`): sheet `Entities, Relationships, Sources, Evidence, Hypotheses, Layers, TextBoxes` và cột tiếng Anh cho Lưu dự án Excel, Xuất bảng quan hệ và file mẫu (`InputData`); bộ đọc nhận cả tên sheet/cột cũ lẫn mới nên đọc được file cũ lẫn file mới; sheet ẩn `_LB_PROJECT` không đổi. Bản dịch ở `data/i18n-dict-v4.js`.

## v28: Đợt 4 — màu lưới, khung xoay, dàn trang vùng chọn, hình tự vẽ, cài đặt Excel
- **Màu lưới chọn trực tiếp** (`js/grid.js`): ô màu không còn bị vô hiệu hóa khi "Màu tự động" bật — chạm vào màu là tự tắt tự động và xem trước trực tiếp trên lưới, Hủy thì hoàn nguyên.
- **Khung bao xoay theo đối tượng**: khung chọn + tay nắm của thực thể nằm trong nhóm đã xoay; kéo tay nắm đổi cỡ dùng tọa độ cục bộ; điểm nối liên kết (`getEntityPerimeterPoint`) bám biên đã xoay; hộp bao cho canh lề/dàn trang dùng kích thước bao đã xoay.
- **Dàn trang vùng chọn / toàn trang**: mặc định dàn vùng chọn khi đang chọn ≥2 thực thể; menu tách 2 nhóm phạm vi + thuật toán "✨ Tự động chọn" (chuỗi/cây → phân tầng, ngôi sao/nhiều thành phần → hub, còn lại → vòng tròn); dàn trong bbox cũ của vùng chọn, coi đối tượng ngoài phạm vi/khóa là vật cản và nới chồng lấn, hộp chữ tự do đi theo thực thể gần nhất, waypoint liên kết biên được tịnh tiến (nội bộ bị xóa sau xác nhận); nút 🪄 trên thanh ngữ cảnh chọn nhiều.
- **Hình tự vẽ → thư viện** (`js/custom-shapes.js`): công cụ "Hình tự do" (phím F) nhấp từng đỉnh, nhấp gần đỉnh đầu/Enter để đóng hình, Esc hủy; hình lưu dạng `customPath` chuẩn hóa 0–1 co giãn theo kích thước, sửa được màu/chữ/ảnh cắt theo đường path; "Lưu vào thư viện hình" (thanh ngữ cảnh/menu chuột phải) ghi vào `anb_custom_shapes_v1`, ảnh data URL quá lớn bị từ chối; mục "Hình tùy chỉnh" trong thư viện biểu tượng và Ghim vào Thêm nhanh dùng lại (mục đã ghim nhúng snapshot).
- **Cài đặt Excel** (`js/app-settings-io.js`, panel Thiết lập): xuất toàn bộ khóa cài đặt của app (ngôn ngữ, từ điển tự nạp, mục đã ghim, vị trí panel dock, cấu hình che thông tin, màu gần đây, thư viện hình) ra `MLAS_CaiDat.xlsx` gồm sheet `_APP_SETTINGS` ẩn chứa JSON chia đoạn 30.000 ký tự làm nguồn chuẩn, cộng sheet đọc được `Settings`/`CustomShapes`; nhập thì hợp nhất thư viện hình theo ID (trùng thì đổi ID + hậu tố tên), các khóa khác ghi đè sau xác nhận, khóa lạ bị bỏ qua. Bản dịch ở `data/i18n-dict-v5.js`.
- **Sửa đỉnh & làm mềm hình tự do**: khi chọn hình tự vẽ sẽ hiện tay nắm đỉnh (kéo để sửa, Alt+click/chuột phải để xóa, tối thiểu 3 đỉnh) và điểm giữa cạnh (nhấp để chèn đỉnh rồi kéo tiếp); nút 〰️ Làm mềm trên thanh ngữ cảnh/menu chuột phải chuyển đường bao cứng thành đường cong Catmull-Rom đóng kín (`entity.customSmooth`, đi kèm thư viện/ghim/cài đặt Excel); nút "Vẽ lại hình" mở lại chế độ vẽ với các đỉnh cũ và cập nhật đúng thực thể đó.
- **Sửa lỗi xoay làm thực thể biến mất**: khung chọn của thực thể từng dùng `rotate(góc, cx, cy)` với `cx/cy` không tồn tại trong phạm vi — đã chọn và đã xoay khác 0° thì `renderEntities()` ném lỗi giữa chừng khiến toàn bộ thực thể không được vẽ (hộp chữ không bị vì khung của nó nằm trong nhóm đã xoay sẵn); nay xoay quanh tâm cục bộ `rotate(góc)`.
- **Khởi tạo bền**: `js/app-init.js` chạy từng bước khởi tạo độc lập trong `try/catch` — một bước lỗi (file tải thất bại, dữ liệu cục bộ hỏng) không còn làm chết việc gắn chuột/bàn phím.

## v29: Đợt 5 — Double-click nền trống chuyển Chọn ⇄ Kéo nền
- **Double-click nền trống** (chuột, trong 500ms và lệch ≤8px, chỉ khi đang ở công cụ Chọn hoặc Kéo nền và không giữ Shift/Ctrl): chuyển sang Kéo nền, double-click lần nữa quay về Chọn và hoàn lại vị trí viewport trước lần nhấp đầu; đang vẽ dở liên kết/hình tự do hoặc ở công cụ khác thì không chuyển; cảm ứng giữ nguyên (tránh xung đột chụm 2 ngón). Double-click lên đối tượng vẫn mở menu ngữ cảnh như cũ. Bản dịch ở `data/i18n-dict-v7.js`.

## v30: Đợt 7 — zoom vùng chọn, bảng phím tắt, chổi sơn định dạng, đường dẫn căn chỉnh
- **Zoom vừa vùng chọn**: nút ⊡ Vùng chọn cạnh "Vừa khung" + phím **Ctrl+0** (`fitToSelection()` trong `js/ui-workspace.js`) — vừa bbox các đối tượng đang chọn (thực thể + hộp chữ) với lề đệm, kẹp tỉ lệ hiện có.
- **Bảng phím tắt** trong hộp Hướng dẫn (?): liệt kê các công cụ V/H/E/T/L/W/F, Space kéo nền tạm, double-click nền chuyển Chọn/Kéo nền, Ctrl+Z/Y/S/A/D/0, Ctrl+Alt+C/V, Delete/Esc, Enter đóng hình tự do, Alt+click xóa đỉnh.
- **Sao chép định dạng (chổi sơn)** (`js/format-modals.js`): nút trên thanh ngữ cảnh thực thể/hộp chữ + Ctrl+Alt+C/V — sao chép màu nền/viền/độ dày/màu chữ/font/cỡ chữ (thực thể) hoặc font/cỡ/màu/đậm-nghiêng-gạch/nền/viền/giãn dòng (hộp chữ) rồi dán cho đối tượng đích hoặc cả vùng chọn cùng loại, một lần undo.
- **Đường dẫn căn chỉnh thông minh** (`anbSmartSnapAdjust()` trong `js/tools.js`, vẽ ở `renderOverlays`): khi kéo đối tượng/nhóm/hộp chữ, cạnh và tâm tự hút về cạnh/tâm đối tượng khác trong ngưỡng 8px màn hình và hiện đường dẫn hồng đứt đoạn; thắng hút-lưới khi cùng xung đột; bật/tắt ở Thiết lập (`diagram.smartGuides`, mặc định bật — tắt là trở lại hành vi cũ). Bản dịch ở `data/i18n-dict-v2-v8.js` (gộp từ v2..v8 ở đợt 8).

## v31: Đợt 8 — độ bền dữ liệu: autosave có mốc thời gian, dán định dạng cho nhóm, Excel hình tự do, gộp từ điển
- **Dán định dạng cho nhiều đối tượng**: thanh ngữ cảnh chọn nhóm/hỗn hợp có nút Sao chép/Dán định dạng — dán áp dụng cho mọi đối tượng cùng loại trong vùng chọn cùng lúc (một lần undo, toast báo số đối tượng đã dán); sao chép lấy từ đối tượng đầu tiên của vùng chọn.
- **Chỉ báo autosave rõ ràng**: dòng trạng thái dưới ô tiêu đề hiện "Đã lưu tự động • HH:mm" sau mỗi lần lưu thành công (đỏ khi không lưu được); khi khởi động khôi phục được dữ liệu đã lưu thì dòng trạng thái hiện "Đã khôi phục dữ liệu đã lưu • <ngày>", và nếu phải khôi phục từ bản sao localStorage (IndexedDB không khả dụng) thì hiện toast cảnh báo.
- **Excel hình tự do**: sheet `Entities` của Lưu dự án Excel có thêm cột `CustomPath` (JSON điểm chuẩn hóa) và `Smooth`; nhập từ bảng quan hệ cũng đọc lại hai cột này để dựng lại hình tự vẽ.
- **Gộp từ điển**: bảy file `i18n-dict-v2.js`…`i18n-dict-v8.js` gộp thành một `data/i18n-dict-v2-v8.js` (giảm 6 request khi tải trang, toàn bộ khóa giữ nguyên); bản dịch đợt 8 ở `data/i18n-dict-v9.js`.

## v32: Đợt 9 — tìm thực thể (Ctrl+F) + minimap
- **Tìm thực thể** (`js/entity-finder.js`, nút 🔍 Tìm trên thanh tiêu đề hoặc **Ctrl+F**): ô tìm nổi giữa trên canvas lọc theo tên, chữ trong hình, phụ đề, bí danh và định danh (có/không dấu); Enter/↓ đi tới kết quả tiếp, Shift+Enter/↑ quay lại, nhấp kết quả hoặc Enter để nhảy tới — thực thể được chọn và vừa khung (`fitToSelection()`), Esc đóng panel.
- **Minimap** (`js/minimap.js`, nút 🗺 ở cụm zoom): vẽ khung trang (hoặc bbox nội dung), liên kết, thực thể, hộp chữ và khung nhìn hiện tại ở góc dưới-trái; nhấp/kéo trên minimap để di chuyển viewport tới vị trí đó; trạng thái bật/tắt lưu ở `mlas_minimap_on`; tự vẽ lại sau mỗi lần dựng sơ đồ. Bản dịch ở `data/i18n-dict-v10.js`.

## v33: Đợt 10 — Ảnh chụp phiên bản trong Kho sơ đồ
- **Chụp phiên bản** (`js/ui-workspace.js`, modal Kho sơ đồ): ô nhập tên + nút 📸 Chụp phiên bản lưu snapshot có tên của sơ đồ hiện tại (để trống thì đặt theo giờ) bên cạnh các mục sơ đồ đã lưu; giới hạn lưu tách riêng — tối đa 25 sơ đồ và 15 phiên bản, sắp xếp mới nhất lên đầu theo `createdAt`.
- **Danh sách Kho**: phiên bản hiện nhãn 📸 Phiên bản kèm tên sơ đồ gốc, nút **Mở phiên bản** để khôi phục đúng trạng thái đã chụp (vẫn hoàn tác được bằng Ctrl+Z như mở sơ đồ từ kho), nút ✏️ đổi tên phiên bản; xóa như mục thường. Mục thư viện cũ (không có `kind`) vẫn đọc và mở bình thường. Bản dịch ở `data/i18n-dict-v11.js`.

## v34: Đợt 11 — đường góc vuông, né nhãn chồng lấn, minimap trong file xuất
- **Đường liên kết góc vuông (Elbow)**: kiểu đường thứ ba bên cạnh uốn mềm/gấp khúc — bấm nút kiểu đường trên thanh ngữ cảnh hoặc menu chuột phải để xoay vòng 3 kiểu (`link.route`, tương thích ngược qua `link.curved` cũ), hoặc chọn ở modal sửa liên kết; đường bậc thang H-V-H/V-H-V theo đoạn chi phối, có điểm uốn thì bậc từng đoạn; lưu ở sheet `Relationships` cột `Route`. Nhãn nằm trên đoạn giữa của bậc thang.
- **Tự né nhãn chồng lấn** (`anbResolveLabelOverlaps()` trong `js/geometry.js`, chạy trong `renderLinks()`): các nhãn liên kết tự dời khỏi nhau và khỏi hộp thực thể khi chồng lấn (ghi lại vào `labelOffset` khi dời đáng kể) — hai nhãn trùng điểm giữa không còn đè lên nhau.
- **Minimap trong ảnh/PDF xuất ra**: `buildCleanExportSVGData()` chèn mảnh minimap (khung trang/nội dung, liên kết, thực thể, hộp chữ, khung nhìn hiện tại) vào góc dưới-phải của SVG xuất — PNG/JPG/PDF đi qua cùng đường này nên đều có; bật/tắt ở Thiết lập (`diagram.showMinimapExport`, mặc định bật). Bản dịch ở `data/i18n-dict-v12.js`.
- **Sửa lỗi nhãn bị văng xa sau nhiều lần kéo đối tượng**: bộ né nhãn nay chỉ dời nhãn tạm thời khi vẽ, không còn ghi đè `labelOffset` (trước đây mỗi lần vẽ lại trong lúc kéo lại tích lũy đẩy nhãn xa dần khỏi đường liên kết), đồng thời giới hạn khoảng dời tối đa 70 đơn vị và bỏ qua né nhãn khi đang kéo đối tượng. Sơ đồ cũ đã bị văng nhãn: dùng nút **↺ Đặt lại nhãn liên kết** trong Thiết lập (hoặc ↺ Nhãn về đường trên thanh ngữ cảnh từng liên kết) để đưa nhãn về đúng điểm giữa đường dây. Bản dịch ở `data/i18n-dict-v13.js`.
- **Hộp chữ gắn dây có Căn nhãn & Nhãn về đường như nhãn thật**: thanh ngữ cảnh và menu chuột phải của hộp chữ đã gắn theo đường liên kết có nút **🧭 Căn nhãn** (xoay hộp chữ theo góc đoạn dây tại điểm giữa, kể cả đường elbow — `alignAttachedTextboxLabel()`) và **↺ Nhãn về đường** (`resetAttachedTextboxLabel()`, đặt `attachOffset` về mặc định trên điểm giữa); nút đặt lại toàn bộ trong Thiết lập cũng đặt lại cả các hộp chữ gắn dây. Bản dịch ở `data/i18n-dict-v14.js`.
