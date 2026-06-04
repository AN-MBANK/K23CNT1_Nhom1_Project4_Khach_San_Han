# HAN HOTEL - Hướng dẫn chạy dự án
## Kiến trúc 3 lớp (3-tier Architecture)

**Lớp:** K23CNT1-MBA

---

## 👥 Phân công công việc

| Ký hiệu | Thành viên | MSSV | Phần phụ trách |
|---------|-----------|------|---------------|
| **Mba_** | **Mai Binh An** | 2310900001 | Backend (API Server) |
| **Tqt_** | **Trịnh Quang Trường** | - | Data (Database + SQL) |
| **Ntd_** | **Nguyễn Trọng Đạt** | - | Frontend - Trang Khách hàng |
| **Blqh_** | **Bùi Lê Quốc Hùng** | - | Frontend - Trang Quản trị |

> **Quy ước tên file:** Mỗi file code đều có tiền tố tên người thực hiện (Ví dụ: `Mba_server.js` = Mai Binh An làm file server)

---

## 📁 Cấu trúc thư mục

```
K23CNT1-MBA-2310900001-pj04/
├── han-hotel-backend/              ← BACKEND (Mai Binh An)
│   ├── Mba_server.js               ← File chạy server (port 3000)
│   ├── package.json                ← Dependencies
│   ├── .env                        ← Cấu hình DB + JWT
│   ├── config/
│   │   └── Mba_db.js               ← Kết nối SQL Server
│   ├── middleware/
│   │   └── Mba_auth.js             ← JWT authentication
│   └── routes/
│       ├── Mba_auth.js             ← Đăng nhập / Đăng ký
│       ├── Mba_phong.js            ← Quản lý phòng
│       ├── Mba_loai-phong.js       ← Quản lý loại phòng
│       ├── Mba_dat-phong.js        ← Quản lý đặt phòng
│       ├── Mba_khach-hang.js       ← Quản lý khách hàng
│       ├── Mba_nhan-vien.js        ← Quản lý nhân viên
│       ├── Mba_dich-vu.js          ← Quản lý dịch vụ
│       ├── Mba_khuyen-mai.js       ← Quản lý khuyến mãi
│       ├── Mba_hoa-don.js          ← Quản lý hóa đơn
│       ├── Mba_danh-gia.js         ← Quản lý đánh giá
│       └── Mba_dashboard.js        ← Thống kê dashboard
│
├── han-hotel-frontend/             ← FRONTEND
│   ├── js/
│   │   ├── api.js                  ← Cấu hình API + Auth (shared)
│   │   ├── khach-hang/             ← JS trang khách hàng (Nguyễn Trọng Đạt)
│   │   │   ├── Ntd_header.js       ← Header + Auth state
│   │   │   ├── Ntd_footer.js       ← Footer
│   │   │   ├── Ntd_trang-chu.js    ← Trang chủ
│   │   │   ├── Ntd_phong.js        ← Danh sách phòng
│   │   │   ├── Ntd_chi-tiet-phong.js ← Chi tiết phòng
│   │   │   ├── Ntd_dat-phong.js    ← Đặt phòng
│   │   │   ├── Ntd_dich-vu.js      ← Dịch vụ
│   │   │   ├── Ntd_lien-he.js      ← Liên hệ
│   │   │   ├── Ntd_tai-khoan.js    ← Tài khoản
│   │   │   ├── Ntd_dang-nhap.js    ← Đăng nhập / Đăng ký
│   │   │   ├── Ntd_lich-su.js      ← Lịch sử đặt phòng
│   │   │   ├── Ntd_danh-gia.js     ← Đánh giá
│   │   │   └── Ntd_theo-doi.js     ← Theo dõi đặt phòng
│   │   └── quan-tri/               ← JS trang quản trị (Bùi Lê Quốc Hùng)
│   │       ├── Blqh_sidebar.js     ← Sidebar menu
│   │       ├── Blqh_dashboard.js   ← Dashboard thống kê
│   │       ├── Blqh_phong.js       ← Quản lý phòng
│   │       ├── Blqh_dat-phong.js   ← Quản lý đặt phòng
│   │       ├── Blqh_khach-hang.js  ← Quản lý khách hàng
│   │       ├── Blqh_nhan-vien.js   ← Quản lý nhân viên
│   │       ├── Blqh_dich-vu.js     ← Quản lý dịch vụ
│   │       ├── Blqh_khuyen-mai.js  ← Quản lý khuyến mãi
│   │       ├── Blqh_hoa-don.js     ← Quản lý hóa đơn
│   │       └── Blqh_danh-gia.js    ← Quản lý đánh giá
│   ├── css/                        ← Stylesheets
│   │   ├── reset.css               ← CSS reset (shared)
│   │   ├── Ntd_header.css          ← Header (Khách hàng)
│   │   ├── Ntd_footer.css          ← Footer (Khách hàng)
│   │   ├── Ntd_trang-chu.css       ← Trang chủ
│   │   ├── Ntd_phong.css           ← Phòng
│   │   ├── Ntd_chi-tiet-phong.css  ← Chi tiết phòng
│   │   ├── Ntd_dat-phong.css       ← Đặt phòng
│   │   ├── Ntd_dich-vu.css         ← Dịch vụ
│   │   ├── Ntd_lien-he.css         ← Liên hệ
│   │   ├── Ntd_tai-khoan.css       ← Tài khoản
│   │   ├── Ntd_dang-nhap.css       ← Đăng nhập (shared)
│   │   ├── Blqh_dashboard.css      ← Dashboard
│   │   ├── Blqh_sidebar.css        ← Sidebar
│   │   ├── Blqh_quan-tri.css       ← Quản trị chung
│   │   └── Blqh_bieu-do.css        ← Biểu đồ
│   ├── images/                     ← Hình ảnh (shared)
│   ├── khach-hang/                 ← 12 trang HTML (Nguyễn Trọng Đạt)
│   │   ├── Ntd_index.html
│   │   ├── Ntd_phong.html
│   │   ├── Ntd_chi-tiet-phong.html
│   │   ├── Ntd_dat-phong.html
│   │   ├── Ntd_dich-vu.html
│   │   ├── Ntd_lien-he.html
│   │   ├── Ntd_dang-nhap.html
│   │   ├── Ntd_dang-ky.html
│   │   ├── Ntd_tai-khoan.html
│   │   ├── Ntd_lich-su.html
│   │   ├── Ntd_danh-gia.html
│   │   └── Ntd_theo-doi.html
│   ├── quan-tri/                   ← 11 trang HTML (Bùi Lê Quốc Hùng)
│   │   ├── Blqh_index.html         ← Dashboard
│   │   ├── Blqh_phong.html
│   │   ├── Blqh_dat-phong.html
│   │   ├── Blqh_khach-hang.html
│   │   ├── Blqh_nhan-vien.html
│   │   ├── Blqh_dich-vu.html
│   │   ├── Blqh_khuyen-mai.html
│   │   ├── Blqh_hoa-don.html
│   │   ├── Blqh_danh-gia.html
│   │   ├── Blqh_loai-phong.html
│   │   └── Blqh_dang-nhap.html
│
├── Tqt_han_hotel.sql                ← Script tạo database (Trịnh Quang Trường)
├── Tqt_seed_data.sql                ← Dữ liệu mẫu (Trịnh Quang Trường)
└── HUONG_DAN.md                    ← File này
```

---

## 🚀 Hướng dẫn chạy

### Bước 1: Chuẩn bị SQL Server
1. Mở **SQL Server Management Studio (SSMS)**
2. Kết nối: `localhost\SQLEXPRESS` (Windows Auth)
3. Mở file `Tqt_han_hotel.sql` và chạy script
4. Sau đó chạy file `Tqt_seed_data.sql` để chèn dữ liệu mẫu

### Bước 2: Chạy Backend (API Server)
```bash
cd han-hotel-backend
npm install
npm start
```
✅ Server chạy thành công → thấy: `HAN HOTEL - BACKEND SERVER`
✅ Truy cập: `http://localhost:3000/api/info` để xem danh sách API

### Bước 3: Chạy Frontend (Giao diện)
**VS Code Live Server (khuyên dùng):**
1. Mở thư mục `han-hotel-frontend/` bằng **VS Code**
2. Cài extension **Live Server**
3. Right-click file `khach-hang/Ntd_index.html` → **Open with Live Server**

### Bước 4: Sử dụng
- **Trang khách hàng:** Mở `khach-hang/Ntd_index.html`
- **Trang quản trị:** Mở `quan-tri/Blqh_dang-nhap.html`
- **Tài khoản Admin mặc định:** `admin` / `admin123`

---

## 🔗 Kiến trúc 3 lớp

```
┌──────────────────────────────────────────┐
│  FRONTEND - Trang Khách hàng (Ntd_)      │
│  HTML + CSS + JS thuần                    │
│  Nguyễn Trọng Đạt                         │
├──────────────────────────────────────────┤
│  FRONTEND - Trang Quản trị (Blqh_)      │
│  HTML + CSS + JS thuần                    │
│  Bùi Lê Quốc Hùng                         │
└──────────────┬───────────────────────────┘
               │ fetch() → API_BASE_URL
               ▼
┌──────────────────────────────────────────┐
│  BACKEND - API Server (Mba_)             │
│  Node.js + Express (port 3000)           │
│  Mai Binh An                              │
└──────────────┬───────────────────────────┘
               │ mssql driver
               ▼
┌──────────────────────────────────────────┐
│  DATABASE - SQL Server (Tqt_)           │
│  QL_KhachSan_HAN                         │
│  Trịnh Quang Trường                       │
└──────────────────────────────────────────┘
```

---

## ⚙️ Cấu hình

### Đổi cổng Backend
Sửa file `han-hotel-frontend/js/api.js`:
```javascript
var API_BASE_URL = 'http://localhost:3000';  // Đổi port ở đây
```

### Đổi kết nối Database
Sửa file `han-hotel-backend/.env`:
```
DB_SERVER=localhost
DB_PORT=1433
DB_INSTANCE=SQLEXPRESS
DB_DATABASE=QL_KhachSan_HAN
DB_USER=hanhotel
DB_PASSWORD=123456
```

---

## 📋 Danh sách API

| Phương thức | Endpoint | Mô tả |
|-------------|----------|-------|
| POST | `/api/auth/dang-nhap` | Đăng nhập |
| POST | `/api/auth/dang-ky` | Đăng ký |
| GET | `/api/auth/me` | Thông tin tài khoản |
| GET | `/api/phong` | Danh sách phòng |
| GET | `/api/phong/:id` | Chi tiết phòng |
| POST | `/api/phong` | Thêm phòng |
| PUT | `/api/phong/:id` | Cập nhật phòng |
| DELETE | `/api/phong/:id` | Xóa phòng |
| GET | `/api/loai-phong` | Danh sách loại phòng |
| GET | `/api/dat-phong` | Danh sách đặt phòng |
| POST | `/api/dat-phong` | Đặt phòng mới |
| PUT | `/api/dat-phong/:id/trang-thai` | Cập nhật trạng thái |
| GET | `/api/khach-hang` | Danh sách khách hàng |
| GET | `/api/nhan-vien` | Danh sách nhân viên |
| GET | `/api/dich-vu` | Danh sách dịch vụ |
| GET | `/api/khuyen-mai` | Danh sách khuyến mãi |
| GET | `/api/khuyen-mai/kiem-tra/:code` | Kiểm tra mã KM |
| GET | `/api/hoa-don` | Danh sách hóa đơn |
| POST | `/api/hoa-don` | Lập hóa đơn |
| GET | `/api/danh-gia` | Danh sách đánh giá |
| POST | `/api/danh-gia` | Thêm đánh giá |
| GET | `/api/dashboard/stats` | Thống kê dashboard |

---

## 📄 Công nghệ sử dụng

**Backend:** Node.js + Express + mssql + jsonwebtoken + bcryptjs + dotenv + cors

**Frontend:** HTML5 + CSS3 + JavaScript thuần (Vanilla JS) + Google Fonts

**Database:** Microsoft SQL Server (SQLEXPRESS)
