# TableBook — Website quản lý nhà hàng và đặt bàn trực tuyến (Đề 11)

Ứng dụng web full-stack: **ReactJS (Vite)** + **Node.js/Express 5** + **MySQL 8**.

## Cấu trúc thư mục

```
Final/
├── index.html, vite.config.js, eslint.config.js, package.json   # Frontend (Vite + React 19)
├── .env                      # VITE_API_URL=http://localhost:8080
├── public/                   # favicon
├── src/
│   ├── main.jsx, App.jsx     # Điểm vào, điều hướng theo tab + vai trò
│   ├── App.css, index.css    # Giao diện (CSS thuần, responsive)
│   ├── context/AppContext.jsx    # Trạng thái đăng nhập, tab, toast
│   ├── services/api.js           # Gọi REST API (fetch + Bearer token)
│   ├── utils/formatters.js       # Định dạng tiền, ngày giờ, trạng thái
│   ├── components/
│   │   ├── layout/ (Sidebar, Topbar)
│   │   ├── ui/ (UI.jsx: Modal, Field, Badge, Toast...; DishImage.jsx)
│   │   └── modals/ReservationDetailModal.jsx
│   └── pages/
│       ├── AuthPage, MenuView, BookingView, MyReservationsView, ProfileView   # Khách hàng
│       └── staff/ ReservationsManager, MenuManager, TablesManager, SlotsManager, StatsView, UsersManager
├── backend/
│   ├── server.js             # Toàn bộ REST API
│   ├── seed.js               # Tạo bảng + dữ liệu mẫu (mật khẩu băm bcrypt)
│   ├── test-api.js           # 44 ca kiểm thử API tự động
│   ├── .env.example          # Cấu hình DB, JWT
│   └── uploads/              # Ảnh món ăn tải lên
└── Database dump/
    ├── restaurant_booking_schema.sql   # Lược đồ CSDL
    └── restaurant_booking_full.sql     # Bản dump đầy đủ có dữ liệu mẫu
```

## Cài đặt & chạy

Yêu cầu: Node.js ≥ 18, MySQL 8.

```powershell
# 1) Backend
cd backend
npm install
copy .env.example .env      # sửa DB_PASSWORD, JWT_SECRET
npm run seed                # tạo CSDL restaurant_booking + dữ liệu mẫu (XOÁ dữ liệu cũ)
npm start                   # http://localhost:8080  (nodemon)

# 2) Frontend (cửa sổ khác, tại thư mục gốc)
npm install
npm run dev                 # http://localhost:5173

# 3) Kiểm thử API (khi backend đang chạy, ngay sau khi seed)
cd backend
npm test
```

Có thể dùng dump thay cho seed: `mysql -uroot -p < "Database dump/restaurant_booking_full.sql"`.

## Tài khoản mẫu

| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Quản trị viên | `admin` | `Admin@123` |
| Nhân viên | `staff` | `Staff@123` |
| Khách hàng | `khach1`, `khach2`, `khach3` | `Khach@123` |

## Chức năng chính

- **Khách vãng lai**: xem/tra cứu thực đơn (danh mục, tên món, khoảng giá), đăng ký.
- **Khách hàng**: tìm bàn trống theo ngày – khung giờ – số người – khu vực; đặt bàn kèm món đặt trước
  (tính tiền theo đơn giá tại thời điểm đặt); xem lịch sử, huỷ phiếu trước giờ hẹn ≥ 60 phút; cập nhật hồ sơ, đổi mật khẩu.
- **Nhân viên**: tra cứu phiếu theo mã/ngày/khung giờ/trạng thái; ghi nhận *Đã đến → Hoàn thành* hoặc *Không đến*;
  quản lý danh mục, món ăn (ảnh, giá, trạng thái phục vụ); sơ đồ bàn theo khu vực (sức chứa, tạm ngừng);
  tạo khung phục vụ theo ngày (đơn lẻ hoặc hàng loạt); thống kê lượt đặt, khách đã đến, lượt huỷ theo ngày/khung giờ và top món đặt trước.
- **Quản trị viên**: mọi quyền của nhân viên + tạo tài khoản nhân viên, đổi vai trò, khoá/mở khoá tài khoản.
