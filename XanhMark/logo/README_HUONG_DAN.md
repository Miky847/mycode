# Bộ Nhận Diện Thương Hiệu XanhMark (Brand Kit & Favicon Package)

Toàn bộ logo SVG đã được **vector hóa và chuyển toàn bộ chữ thành đường nét (outlined `<path>`)** — không phụ thuộc font chữ trên máy người mở, sẵn sàng gửi nhà in, thiết kế Figma/Illustrator/Canva hoặc nộp hồ sơ bảo hộ nhãn hiệu tại Cục Sở hữu trí tuệ.

## 1. Cấu trúc thư mục (59 tệp)

- **`01_Logo_Chinh/`** (13 tệp): Logo ngang có tagline, logo ngang gọn, logo nền tối (dùng cho header/footer tối màu), và logo dọc. Đầy đủ **SVG vector** và **PNG trong suốt (1200–2000 px)**.
- **`02_Logo_Don_Sac/`** (8 tệp): Biến thể đơn sắc xanh đậm `#0A4833` và trắng `#FFFFFF` cho in ấn 1 màu, đóng dấu và watermark.
- **`03_Icon_Brandmark/`** (12 tệp): Biểu tượng lá – dấu kiểm trong suốt (`128`–`1024 px`), icon badge xanh `#10B981` bo góc, badge trắng viền xanh, avatar tròn MXH.
- **`04_Favicon_Web_App/`** (21 tệp):
  - `favicon.ico` (biểu tượng trong suốt đa lớp: 16, 32, 48, 64, 128, 256 px)
  - `favicon-badge.ico` (nền xanh `#10B981` bo góc, biểu tượng trắng đa lớp)
  - `favicon.svg` (tự chuyển `#34D399` khi trình duyệt dùng Dark Mode)
  - `favicon-badge-green.svg`
  - `favicon-16x16.png` / `32x32` / `48x48` / `96x96` và bộ `favicon-badge-*`
  - **`apple-touch-icon.png` (180×180 px — nền xanh `#10B981` bo góc theo yêu cầu)**
  - `apple-touch-icon-ios-fullbleed-180x180.png` (bản vuông tràn nền `#10B981` dự phòng cho iPhone Safari tránh bị tô đen 4 góc trong suốt; iOS tự bo góc mượt)
  - `android-chrome-192x192.png`, `android-chrome-512x512.png`, `maskable-icon-512x512.png`, `mstile-150x150.png`
  - `site.webmanifest` và `head-tags.html`
- **`05_Social_SEO_Preview/`** (4 tệp): `xanhmark-og-image-1200x630.png`, `xanhmark-linkedin-banner-1584x396.png`, `xanhmark-facebook-cover-1640x624.png`, `xanhmark-brand-guidelines-sheet.png`.

## 2. Bảng mã màu chuẩn

| Tên màu | Mã HEX | RGB | Ứng dụng chính |
| :--- | :--- | :--- | :--- |
| **Rừng Xanh** | `#0A4833` | `10, 72, 51` | Chữ `Xanh`, tiêu đề, nền tối |
| **Xanh Ngọc** | `#10B981` | `16, 185, 129` | Biểu tượng, chữ `Mark`, nền icon/favicon |
| **Mầm Xanh** | `#34D399` | `52, 211, 153` | Điểm nhấn phụ, dark mode, biểu đồ |
| **Bền Vững** | `#1E293B` | `30, 41, 59` | Tagline, nội dung văn bản |

## 3. Triển khai nhanh lên `xanhmark.vn`

1. Chép tất cả file trong `04_Favicon_Web_App/` và `xanhmark-og-image-1200x630.png` vào thư mục gốc website (`/public/` hoặc `/`).
2. Dán nội dung `head-tags.html` vào trong thẻ `<head>`.
3. Nếu hiển thị icon màn hình chính trên iPhone Safari bị góc đen, đổi `href="/apple-touch-icon.png"` sang `href="/apple-touch-icon-ios-fullbleed-180x180.png"`.
