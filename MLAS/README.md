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
