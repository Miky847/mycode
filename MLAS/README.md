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
