# -*- coding: utf-8 -*-
"""Nội dung báo cáo: Phần 1 (Đặt vấn đề) và Phần 2 (Chi tiết dự án)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))

# Đoạn trên trang bìa cần thay (chỉ số đoạn trong file mẫu -> nội dung mới)
COVER = {
    4: 'BÁO CÁO BÀI TẬP LỚN MÔN LẬP TRÌNH WEB',
    5: 'Đề 11: Xây dựng website quản lý nhà hàng và đặt bàn trực tuyến',
    7: 'Sinh viên: Vũ Mạnh Hiếu - B23DCPT133',
    8: '    Đỗ Ngọc Thiện - B23DCPT297',
    9: '    Nguyễn Hoàng Hải - B23DCPT109',
    10: 'Giảng viên giảng dạy: ..............................',
}

CONTENT = [
# =====================================================================
('h1', 'PHẦN 1: ĐẶT VẤN ĐỀ'),
# =====================================================================
('h2', 'I. Bối cảnh bài toán'),
('p', 'Ngành dịch vụ ăn uống tại Việt Nam phát triển mạnh mẽ, đặc biệt ở các đô thị lớn, nơi nhiều nhà hàng thường xuyên kín chỗ vào cuối tuần, ngày lễ và các khung giờ cao điểm buổi tối. Để đảm bảo có chỗ ngồi, khách hàng thường liên hệ qua điện thoại hoặc mạng xã hội, trong khi nhân viên lễ tân ghi nhận thông tin vào sổ tay hoặc bảng tính rồi tự đối chiếu sức chứa và tình trạng bàn trống để phản hồi.'),
('p', 'Cách vận hành thủ công chỉ phù hợp với quy mô nhỏ và lượng khách ít. Khi số lượng bàn, khu vực phục vụ và lượt đặt tăng lên, dữ liệu về thực đơn, giá món, sơ đồ bàn và lịch đặt bị phân tán ở nhiều nơi, dễ phát sinh sai sót và tốn thời gian đối chiếu giữa các bộ phận. Ở phía khách hàng, việc không thể chủ động tra cứu thực đơn mới nhất, kiểm tra bàn trống theo thời gian thực hay theo dõi trạng thái phiếu đặt làm giảm đáng kể trải nghiệm dịch vụ.'),
('p', 'Xuất phát từ thực tế đó, nhóm xây dựng hệ thống website quản lý nhà hàng và đặt bàn trực tuyến mang tên **TableBook**. Hệ thống cho phép khách hàng chủ động tra cứu thực đơn, tìm bàn phù hợp theo ngày, khung giờ, số lượng khách và khu vực, đồng thời đặt bàn kèm món đặt trước; phía nhà hàng có thể quản lý tập trung thực đơn, sơ đồ bàn, khung phục vụ, xử lý lượt phục vụ và theo dõi thống kê hoạt động.'),

('h2', 'II. Thực trạng và hạn chế của phương thức quản lý thủ công'),
('p', 'Quá trình quản lý đặt bàn và phục vụ theo cách truyền thống tồn tại nhiều hạn chế rõ rệt:'),
('li', '**Nguy cơ trùng bàn (overbooking):** Khi nhiều nhân viên cùng tiếp nhận yêu cầu mà không có hệ thống kiểm tra tập trung, hai nhóm khách có thể bị xếp vào cùng một bàn trong cùng khung giờ và sự cố chỉ được phát hiện khi khách đã đến nhà hàng.'),
('li', '**Khó kiểm soát tình trạng bàn trống:** Nhân viên phải tra cứu thủ công theo từng bàn, sức chứa và khu vực (sảnh chính, sân vườn, phòng VIP…), gây chậm trễ và dễ nhầm lẫn khi một bàn tiếp nhận nhiều lượt đặt ở các khung giờ khác nhau trong ngày.'),
('li', '**Thông tin thực đơn thiếu đồng bộ:** Giá món thay đổi hoặc món tạm ngừng phục vụ thường không được cập nhật kịp thời trên các kênh truyền thông, dễ gây hiểu nhầm khi khách đặt món trước và thanh toán.'),
('li', '**Khó quản lý hủy bàn và khách không đến:** Khi khách hủy đặt chỗ, nhân viên phải mở lại bàn thủ công đúng ngày và khung giờ; các lượt khách không đến (no-show) ít được ghi nhận bài bản nên nhà hàng khó đánh giá mức độ thất thoát công suất phục vụ.'),
('li', '**Thiếu dữ liệu thống kê và phân quyền:** Việc lưu trữ rời rạc khiến nhà hàng không nắm rõ khung giờ cao điểm, tỷ lệ khách thực tế đến, tỷ lệ hủy hay nhóm món được ưa chuộng; đồng thời dữ liệu liên hệ của khách hàng không được bảo vệ theo phân quyền truy cập.'),

('h2', 'III. Sự cần thiết của hệ thống quản lý nhà hàng và đặt bàn trực tuyến'),
('p', 'Việc số hóa quy trình đặt bàn trên nền tảng web giúp toàn bộ dữ liệu thực đơn, bàn, khung giờ và phiếu đặt được quản lý tập trung trong một cơ sở dữ liệu duy nhất. Khi máy chủ kiểm tra điều kiện bàn trống ngay tại thời điểm xác nhận, tình trạng đặt trùng bàn trong cùng khung giờ được loại bỏ hoàn toàn. Khách hàng có thể tra cứu thực đơn với đơn giá hiện hành, chọn bàn phù hợp, đặt món trước và nhận mã phiếu để đối chiếu nhanh khi đến nhà hàng.'),
('p', 'Bên cạnh đó, việc ghi nhận đầy đủ vòng đời của mỗi phiếu đặt (đã đặt, đã đến, hoàn thành, không đến, đã hủy) tạo nền tảng cho công tác thống kê chính xác theo ngày, theo khung giờ và theo nhóm món ăn. Cơ chế xác thực và phân quyền chặt chẽ cũng đảm bảo mỗi nhóm người dùng chỉ truy cập và thao tác trong đúng phạm vi trách nhiệm của mình.'),

('h2', 'IV. Phân tích yêu cầu nghiệp vụ'),
('p', 'Hệ thống TableBook được thiết kế xoay quanh bảy nhóm nghiệp vụ cốt lõi phục vụ cả khách hàng và bộ phận vận hành nhà hàng, được tổng hợp tại Bảng 1.'),
('table', 'Tổng hợp các nhóm chức năng chính của hệ thống TableBook', [26, 74],
 ['Nhóm chức năng', 'Mô tả giải pháp triển khai'],
 [['Tài khoản và hồ sơ', 'Hỗ trợ đăng ký, đăng nhập, duy trì phiên và đăng xuất an toàn. Khách hàng quản lý thông tin liên hệ, đổi mật khẩu và theo dõi lịch sử đặt bàn; nhân viên sử dụng khu vực quản trị riêng để điều phối vận hành.'],
  ['Quản lý thực đơn', 'Nhân viên thêm, sửa, xóa hoặc bật/tắt trạng thái phục vụ cho danh mục và món ăn, hỗ trợ tải ảnh trực tiếp lên máy chủ. Khách hàng tra cứu linh hoạt theo danh mục, từ khóa tên món và khoảng giá.'],
  ['Quản lý khu vực, bàn và khung phục vụ', 'Mỗi bàn có mã duy nhất, khu vực, sức chứa (1–50) và trạng thái khai thác (hoạt động / tạm ngừng). Nhân viên tạo khung giờ phục vụ theo ngày (đơn lẻ hoặc hàng loạt); bàn tạm ngừng tự động bị loại khỏi kết quả tìm kiếm.'],
  ['Tìm bàn phù hợp', 'Khách hàng chọn ngày, khung giờ, số lượng khách và khu vực mong muốn; hệ thống chỉ trả về các bàn đang hoạt động, đủ sức chứa và chưa có phiếu hiệu lực trong khung giờ đó. Một bàn có thể phục vụ nhiều lượt đặt ở các khung giờ khác nhau.'],
  ['Đặt bàn và chọn món trước', 'Khách chọn bàn, nhập thông tin liên hệ, ghi chú và tùy chọn món đặt trước. Khi xác nhận, máy chủ kiểm tra lại tình trạng bàn trong giao dịch có khóa dòng, lưu phiếu và chốt đơn giá món tại thời điểm đặt.'],
  ['Quản lý lượt phục vụ', 'Khách xem chi tiết hoặc hủy phiếu trước giờ hẹn ít nhất 60 phút. Nhân viên tra cứu theo mã phiếu, ngày, khung giờ và ghi nhận trạng thái Đã đến, Hoàn thành, Không đến hoặc Hủy; khi hủy hợp lệ, bàn tự động được mở lại đúng khung giờ.'],
  ['Thống kê hoạt động', 'Tổng hợp số lượt đặt, số khách đã đến và số lượt hủy theo ngày hoặc theo khung giờ; xếp hạng món đặt trước nhiều nhất dựa trên tổng số lượng món trong các phiếu đã hoàn thành.']], 10.5),

('h2', 'V. Đối tượng sử dụng'),
('p', 'Hệ thống phân tách rõ bốn nhóm người dùng, trong đó ba nhóm có tài khoản gắn với vai trò riêng biệt:'),
('li', '**Khách vãng lai:** Chưa đăng nhập; có thể xem, tra cứu thực đơn và đăng ký tài khoản mới. Để đặt bàn, người dùng cần đăng nhập vào hệ thống.'),
('li', '**Khách hàng (`customer`):** Vai trò mặc định của tài khoản tự đăng ký; có quyền tìm bàn, đặt bàn kèm món đặt trước, xem lịch sử, hủy phiếu của chính mình và cập nhật hồ sơ cá nhân.'),
('li', '**Nhân viên (`staff`):** Do quản trị viên cấp tài khoản; có quyền quản lý thực đơn, khu vực, bàn, khung phục vụ, tra cứu và cập nhật trạng thái phiếu đặt, đồng thời xem báo cáo thống kê.'),
('li', '**Quản trị viên (`admin`):** Sở hữu toàn bộ quyền của nhân viên và bổ sung quyền quản lý tài khoản hệ thống (tạo tài khoản nhân viên, thay đổi vai trò, khóa hoặc mở khóa tài khoản).'),

('h2', 'VI. Mục tiêu và phạm vi hệ thống'),
('p', '**Mục tiêu:**'),
('li', 'Xây dựng hoàn chỉnh quy trình nghiệp vụ quản lý nhà hàng và đặt bàn trực tuyến từ khâu tra cứu thực đơn, tìm bàn, đặt chỗ đến điều phối phục vụ và thống kê.'),
('li', 'Đảm bảo toàn vẹn dữ liệu ở mức cao: mỗi bàn trong một khung giờ chỉ tồn tại tối đa một phiếu hiệu lực ngay cả khi có nhiều yêu cầu đồng thời; giá món đặt trước được cố định theo thời điểm tạo phiếu.'),
('li', 'Đảm bảo an toàn thông tin: mật khẩu được băm trước khi lưu trữ, phiên đăng nhập được quản lý bằng token có khả năng thu hồi khi đăng xuất, mọi API đều kiểm tra quyền truy cập ở phía máy chủ.'),
('li', 'Thiết kế giao diện tiếng Việt trực quan, tương thích tốt trên cả máy tính và thiết bị di động; phản hồi rõ ràng nguyên nhân khi dữ liệu đầu vào không hợp lệ.'),
('p', '**Phạm vi:** Hệ thống phục vụ mô hình một nhà hàng (một chi nhánh) với nhiều khu vực bàn. Phiên bản hiện tại chưa tích hợp cổng thanh toán trực tuyến (tiền món đặt trước được thanh toán trực tiếp tại nhà hàng), chưa gửi thông báo tự động qua email/SMS và chưa hỗ trợ ghép nhiều bàn trong một phiếu (đoàn trên 30 khách được hướng dẫn liên hệ trực tiếp nhà hàng).'),

('h2', 'VII. Lựa chọn công nghệ'),
('p', 'Ứng dụng được phát triển theo kiến trúc web full-stack sử dụng hệ sinh thái JavaScript thống nhất giữa hai phía kết hợp cơ sở dữ liệu quan hệ:'),
('li', '**Front-end:** React 19 và Vite 8 với CSS thuần, hỗ trợ kiểm tra dữ liệu biểu mẫu tức thời và hiển thị thông báo lỗi cụ thể tại từng trường nhập.'),
('li', '**Back-end:** Node.js cùng Express 5 đảm nhiệm cung cấp REST API, xác thực phiên, phân quyền và thực thi toàn bộ quy tắc nghiệp vụ.'),
('li', '**Cơ sở dữ liệu:** MySQL 8 phù hợp với mô hình dữ liệu quan hệ chặt chẽ (tài khoản, bàn, khung giờ, phiếu đặt, chi tiết món) và hỗ trợ mạnh các ràng buộc toàn vẹn.'),
('li', '**Xác thực:** Kết hợp băm mật khẩu `bcryptjs` với token `JWT` và bảng phiên phía máy chủ để thu hồi phiên ngay lập tức khi đăng xuất hoặc khóa tài khoản.'),

('h2', 'VIII. Phân công công việc'),
('p', 'Các hạng mục phân tích, thiết kế, lập trình, kiểm thử và hoàn thiện tài liệu được phân bổ đồng đều giữa ba thành viên trong nhóm như trình bày tại Bảng 2.'),
('table', 'Phân công công việc và đánh giá mức độ đóng góp của các thành viên', [22, 14, 52, 12],
 ['Họ và tên', 'Mã sinh viên', 'Nhiệm vụ phụ trách', 'Đóng góp'],
 [['Vũ Mạnh Hiếu', 'B23DCPT133', 'Thiết kế kiến trúc tổng thể và CSDL MySQL (ERD, 9 bảng, ràng buộc toàn vẹn `active_lock`, `CHECK`, dữ liệu mẫu `seed.js`); xây dựng API xác thực, phân quyền (`JWT`, `bcrypt`, phiên đăng nhập), quản lý tài khoản, hồ sơ và thống kê; viết bộ kiểm thử API tự động (`test-api.js`).', '33,33%'],
  ['Đỗ Ngọc Thiện', 'B23DCPT297', 'Xây dựng nhóm API nghiệp vụ cốt lõi (quản lý thực đơn, tải ảnh `multer`, khu vực, bàn, khung phục vụ, tìm bàn trống, giao dịch đặt bàn khóa dòng và chuyển trạng thái phiếu); phát triển giao diện phân hệ nhân viên và quản trị viên (`ReservationsManager`, `MenuManager`, `TablesManager`, `SlotsManager`, `StatsView`, `UsersManager`).', '33,33%'],
  ['Nguyễn Hoàng Hải', 'B23DCPT109', 'Thiết kế giao diện tổng thể (CSS thuần, responsive di động) và tầng dùng chung (`App.jsx`, `AppContext`, `services/api.js`, bộ `components/ui`); phát triển giao diện phân hệ khách hàng (`AuthPage`, `MenuView`, `BookingView`, `MyReservationsView`, `ProfileView`); kiểm thử giao diện và tổng hợp báo cáo.', '33,33%'],
  ['**Tổng cộng**', '', 'Hoàn thành đồng bộ toàn bộ chức năng, kiểm thử và báo cáo hệ thống TableBook.', '**100%**']], 10.0),

# =====================================================================
('h1', 'PHẦN 2: CHI TIẾT DỰ ÁN'),
# =====================================================================
('h2', 'I. Công nghệ sử dụng'),
('table', 'Các công nghệ và thư viện sử dụng trong dự án', [20, 26, 54],
 ['Thành phần', 'Công nghệ / Phiên bản', 'Vai trò trong hệ thống'],
 [['Front-end', 'React 19, Vite 8', 'Xây dựng giao diện dạng ứng dụng một trang (SPA); Vite phục vụ phát triển nhanh và đóng gói bản build.'],
  ['', 'lucide-react, framer-motion', 'Cung cấp bộ biểu tượng SVG sắc nét và hiệu ứng chuyển trang mượt khi đổi phân hệ.'],
  ['', 'ESLint', 'Kiểm soát chất lượng mã nguồn React (quy tắc hooks, phát hiện biến thừa).'],
  ['Back-end', 'Node.js, Express 5', 'Xây dựng máy chủ REST API; Express 5 tự động chuyển lỗi từ hàm bất đồng bộ tới bộ xử lý lỗi tập trung.'],
  ['', 'mysql2/promise', 'Kết nối MySQL qua connection pool, hỗ trợ truy vấn tham số hóa (chống SQL Injection) và giao dịch.'],
  ['', 'bcryptjs, jsonwebtoken', 'Băm mật khẩu (cost = 10), so khớp đăng nhập và phát hành/xác minh token JWT (hạn 8 giờ).'],
  ['', 'multer', 'Xử lý tải ảnh món ăn lên máy chủ (giới hạn 2 MB, chỉ chấp nhận JPG/PNG/WEBP/GIF).'],
  ['', 'cors, dotenv, nodemon', 'Cấu hình truy cập chéo nguồn (CORS), nạp biến môi trường từ `.env` và tự khởi động lại khi phát triển.'],
  ['Cơ sở dữ liệu', 'MySQL 8.0', 'Lưu trữ dữ liệu quan hệ, thực thi khóa ngoại, CHECK, UNIQUE và cột sinh (generated column).'],
  ['Kiểm thử', 'Node.js fetch (`test-api.js`)', 'Kịch bản kiểm thử tự động gồm 44 ca phủ toàn bộ các nhóm API chính.']], 10.5),

('h2', 'II. Kiến trúc tổng thể và cấu trúc mã nguồn'),
('h3', '1. Kiến trúc client-server'),
('p', 'Hệ thống vận hành theo mô hình client-server ba lớp. Trình duyệt tải ứng dụng React một lần, sau đó mọi thao tác đọc/ghi dữ liệu đều giao tiếp qua REST API định dạng JSON. Chỉ máy chủ Express được phép truy cập cơ sở dữ liệu; toàn bộ quá trình xác thực, phân quyền, kiểm tra dữ liệu và quy tắc nghiệp vụ đều được thực thi tập trung tại máy chủ, trong khi front-end thực hiện kiểm tra sơ bộ nhằm phản hồi nhanh cho người dùng.'),
('img', 'kien_truc.png', 'Kiến trúc tổng thể ba lớp của hệ thống TableBook', 15.0),
('p', 'Với một luồng xử lý điển hình như xác nhận đặt bàn: (1) component `BookingView` gọi `api.createReservation()`; (2) tầng `services/api.js` đính kèm header `Authorization: Bearer <token>` và gửi `POST /api/reservations`; (3) middleware `auth` xác minh JWT cùng phiên trong CSDL và `allow(\'customer\')` kiểm tra vai trò; (4) bộ xử lý kiểm tra dữ liệu, mở giao dịch, kiểm tra lại bàn và khung giờ, tính tiền và lưu phiếu; (5) kết quả JSON trả về để giao diện hiển thị mã phiếu, hoặc trả mã lỗi HTTP kèm `{ message, errors }` nếu không hợp lệ.'),

('h3', '2. Cấu trúc mã nguồn'),
('p', 'Mã nguồn được tổ chức tách biệt theo trách nhiệm: ứng dụng front-end Vite nằm ở thư mục gốc (`src/`), máy chủ API nằm trong `backend/` và các tệp lược đồ/dữ liệu mẫu nằm trong `Database dump/`. Chi tiết các thành phần chính được trình bày tại Bảng 4.'),
('table', 'Cấu trúc các thành phần chính của mã nguồn', [34, 66],
 ['Thành phần', 'Vai trò'],
 [['`src/main.jsx`, `src/App.jsx`', 'Điểm khởi chạy ứng dụng; định nghĩa bảng `ROUTES` ánh xạ tab với trang và vai trò được phép truy cập.'],
  ['`src/context/AppContext.jsx`', 'Quản lý trạng thái dùng chung: người dùng hiện tại, tab đang mở, đăng nhập/đăng xuất, thông báo toast và khôi phục phiên.'],
  ['`src/services/api.js`', 'Tầng gọi API tập trung: đính kèm token, chuẩn hóa lỗi thành `ApiError`, tự động đăng xuất khi nhận mã 401.'],
  ['`src/utils/formatters.js`', 'Định dạng tiền tệ VNĐ, ngày giờ chuẩn Việt Nam, nhãn trạng thái phiếu và vai trò người dùng.'],
  ['`src/components/`', 'Gồm `layout/` (Sidebar, Topbar), `ui/` (Modal, ConfirmModal, Field, Badge, Toast, DishImage) và `modals/ReservationDetailModal`.'],
  ['`src/pages/` (khách hàng)', 'Các trang `AuthPage`, `MenuView`, `BookingView`, `MyReservationsView`, `ProfileView`.'],
  ['`src/pages/staff/` (nhân viên)', 'Các trang quản trị: `ReservationsManager`, `MenuManager`, `TablesManager`, `SlotsManager`, `StatsView`, `UsersManager`.'],
  ['`backend/server.js`', 'Cài đặt toàn bộ REST API: cấu hình, kiểm tra dữ liệu đầu vào, middleware xác thực/phân quyền, xử lý nghiệp vụ và lỗi tập trung.'],
  ['`backend/seed.js`, `test-api.js`', 'Khởi tạo dữ liệu mẫu (6 tài khoản, 22 món, 14 bàn, 25 ngày khung giờ, ~100 phiếu) và chạy bộ 44 ca kiểm thử API tự động.'],
  ['`Database dump/`', 'Chứa `restaurant_booking_schema.sql` (lược đồ CSDL) và `restaurant_booking_full.sql` (bản sao lưu kèm dữ liệu mẫu).']], 10.5),

('h2', 'III. Thiết kế cơ sở dữ liệu'),
('h3', '1. Sơ đồ quan hệ thực thể'),
('p', 'Cơ sở dữ liệu `restaurant_booking` gồm 9 bảng sử dụng bảng mã `utf8mb4` để lưu trữ đầy đủ tiếng Việt. Trung tâm của lược đồ là bảng `reservations` (phiếu đặt bàn), liên kết với khách hàng (`users`), bàn ăn (`dining_tables`) và khung phục vụ (`service_slots`); mỗi phiếu có thể kèm nhiều dòng món đặt trước (`reservation_items`) tham chiếu tới `dishes`.'),
('img', 'erd.png', 'Sơ đồ quan hệ thực thể (ERD) của cơ sở dữ liệu restaurant_booking', 15.0),

('h3', '2. Mô tả cấu trúc các bảng'),
('table', 'Nhóm bảng tài khoản và phiên đăng nhập (users, user_sessions)', [24, 28, 48],
 ['Bảng / Trường', 'Kiểu dữ liệu', 'Mô tả và ràng buộc'],
 [['`users.id`', 'INT, PK, AUTO_INCREMENT', 'Khóa chính tài khoản'],
  ['`users.username`, `email`', 'VARCHAR(50/120), UNIQUE', 'Tên đăng nhập (3–30 ký tự) và email chữ thường không trùng lặp'],
  ['`users.password_hash`', 'VARCHAR(255)', 'Chuỗi mật khẩu đã băm bằng bcrypt'],
  ['`users.full_name`, `phone`', 'VARCHAR', 'Thông tin liên hệ, tự động điền sẵn khi khách đặt bàn'],
  ['`users.role`, `status`', "ENUM('customer','staff','admin'); ENUM('active','locked')", 'Vai trò mặc định `customer`; tài khoản `locked` không thể đăng nhập'],
  ['`user_sessions.jti`', 'CHAR(36), PK', 'Mã định danh duy nhất (UUID) của token JWT'],
  ['`user_sessions.user_id`', 'INT, FK → users.id', 'Chủ sở hữu phiên; xóa tài khoản sẽ tự xóa phiên (CASCADE)'],
  ['`user_sessions.expires_at`', 'DATETIME', 'Thời điểm hết hạn phiên (8 giờ kể từ lúc đăng nhập)']], 10.5),

('table', 'Nhóm bảng thực đơn (categories, dishes)', [24, 28, 48],
 ['Bảng / Trường', 'Kiểu dữ liệu', 'Mô tả và ràng buộc'],
 [['`categories.id`, `name`', 'INT PK; VARCHAR(100) UNIQUE', 'Danh mục món ăn với tên duy nhất'],
  ['`categories.sort_order`', 'INT', 'Thứ tự sắp xếp hiển thị danh mục'],
  ['`dishes.id`, `category_id`', 'INT PK; INT FK → categories.id', 'Khóa chính món ăn và liên kết danh mục (không xóa danh mục còn món)'],
  ['`dishes.name`, `description`', 'VARCHAR(150), TEXT', 'Tên món ăn và mô tả chi tiết'],
  ['`dishes.price`', 'DECIMAL(12,0), CHECK ≥ 0', 'Đơn giá hiện hành (VNĐ)'],
  ['`dishes.image_url`', 'VARCHAR(500)', 'Đường dẫn ảnh minh họa (ảnh tải lên lưu tại `/uploads`)'],
  ['`dishes.status`', "ENUM('available','unavailable')", 'Trạng thái phục vụ; món tạm ngừng không được chọn đặt trước']], 10.5),

('table', 'Nhóm bảng bàn và khung phục vụ (areas, dining_tables, service_slots)', [24, 28, 48],
 ['Bảng / Trường', 'Kiểu dữ liệu', 'Mô tả và ràng buộc'],
 [['`areas.id`, `name`', 'INT PK; VARCHAR(100) UNIQUE', 'Khu vực nhà hàng (Sảnh chính, Sân vườn, Phòng VIP, Tầng 2…)'],
  ['`dining_tables.code`', 'VARCHAR(20), UNIQUE', 'Mã định danh bàn (A01, B02…)'],
  ['`dining_tables.area_id`', 'INT, FK → areas.id', 'Khu vực trực thuộc của bàn'],
  ['`dining_tables.capacity`', 'INT, CHECK 1–50', 'Sức chứa tối đa của bàn'],
  ['`dining_tables.status`', "ENUM('active','suspended')", 'Trạng thái khai thác; bàn `suspended` bị loại khỏi tìm kiếm'],
  ['`service_slots.service_date`', 'DATE', 'Ngày phục vụ'],
  ['`start_time`, `end_time`', 'TIME, CHECK end > start', 'Khung giờ phục vụ; ràng buộc `UNIQUE(service_date, start_time)`'],
  ['`label`, `is_active`', 'VARCHAR(50), TINYINT', 'Nhãn hiển thị (Trưa, Tối sớm…) và trạng thái mở/đóng nhận đặt']], 10.5),

('table', 'Nhóm bảng phiếu đặt và món đặt trước (reservations, reservation_items)', [25, 29, 46],
 ['Bảng / Trường', 'Kiểu dữ liệu', 'Mô tả và ràng buộc'],
 [['`reservations.code`', 'VARCHAR(20), UNIQUE', 'Mã phiếu định dạng `DByyMMdd` + 4 ký tự hex ngẫu nhiên'],
  ['`customer_id`, `table_id`, `slot_id`', 'INT, FK', 'Liên kết khách đặt, bàn và khung phục vụ'],
  ['`guest_count`, `total_amount`', 'INT CHECK ≥ 1; DECIMAL(14,0)', 'Số lượng khách và tổng tiền món đặt trước chốt lúc tạo phiếu'],
  ['`contact_name`, `phone`, `email`, `note`', 'VARCHAR', 'Thông tin liên hệ và ghi chú đi kèm phiếu đặt'],
  ['`status`', "ENUM('booked','arrived','completed','no_show','cancelled')", 'Vòng đời phiếu: Đã đặt, Đã đến, Hoàn thành, Không đến, Đã hủy'],
  ['`cancel_reason`, `cancelled_by`, `handled_by`', 'VARCHAR; INT FK', 'Lý do hủy, người hủy và nhân viên xử lý gần nhất'],
  ['`active_lock`', 'VARCHAR(30), STORED, UNIQUE', 'Cột sinh `"table_id-slot_id"` khi phiếu chưa hủy, `NULL` khi đã hủy'],
  ['`reservation_items.dish_id`', 'INT, FK → dishes.id', 'Tham chiếu món ăn được đặt trước'],
  ['`dish_name`, `unit_price`', 'VARCHAR(150), DECIMAL(12,0)', 'Bản chụp tên món và đơn giá tại thời điểm đặt'],
  ['`quantity`, `subtotal`', 'INT CHECK 1–99; DECIMAL', 'Số lượng món và thành tiền (`unit_price × quantity`)']], 10.5),

('h3', '3. Các ràng buộc toàn vẹn quan trọng'),
('p', '**Chống trùng bàn ở mức cơ sở dữ liệu.** Trong thực tế vận hành, một bàn có thể phục vụ nhiều lượt đặt ở các khung giờ khác nhau, nhưng trong cùng một khung giờ chỉ được tồn tại tối đa một phiếu hiệu lực; khi phiếu bị hủy, bàn phải tự động được mở lại. Hệ thống giải quyết triệt để bài toán này bằng cột sinh `active_lock` kết hợp chỉ mục `UNIQUE`:'),
('code', """`active_lock` VARCHAR(30) GENERATED ALWAYS AS (
    CASE WHEN `status` <> 'cancelled'
         THEN CONCAT(`table_id`, '-', `slot_id`) ELSE NULL END
) STORED,
UNIQUE KEY `uq_reservations_active_lock` (`active_lock`)"""),
('p', 'Do MySQL cho phép nhiều giá trị `NULL` trong chỉ mục `UNIQUE`, các phiếu đã hủy không gây xung đột với nhau, trong khi phiếu hiệu lực thứ hai cho cùng cặp `(table_id, slot_id)` bị từ chối ngay ở tầng CSDL với mã lỗi `ER_DUP_ENTRY`. Cơ chế này chặn hoàn toàn tình trạng tranh chấp đồng thời (race condition) khi nhiều khách xác nhận đặt cùng một bàn tại cùng thời điểm.'),
('p', '**Bản chụp đơn giá và bảo toàn lịch sử.** Bảng `reservation_items` lưu trực tiếp `dish_name` và `unit_price` tại thời điểm tạo phiếu, đảm bảo tiền món của các phiếu cũ không bị ảnh hưởng khi nhà hàng điều chỉnh giá thực đơn về sau. Các khóa ngoại từ phiếu đặt tới bàn, khung giờ và món ăn không sử dụng `ON DELETE CASCADE`; API chặn xóa các đối tượng đã phát sinh lịch sử và hướng dẫn chuyển sang trạng thái tạm ngừng, giúp dữ liệu thống kê luôn nhất quán. Các ràng buộc `CHECK` (giá ≥ 0, sức chứa 1–50, giờ kết thúc sau giờ bắt đầu, số lượng 1–99) củng cố thêm lớp bảo vệ dữ liệu độc lập với tầng ứng dụng.'),

('h2', 'IV. Xác thực và phân quyền'),
('h3', '1. Đăng ký tài khoản'),
('p', 'API `POST /api/auth/register` tiếp nhận họ tên, tên đăng nhập, email, số điện thoại và mật khẩu. Máy chủ kiểm tra hợp lệ từng trường và gom lỗi theo tên trường: tên đăng nhập dài 3–30 ký tự (chữ, số, dấu gạch dưới), email đúng định dạng, số điện thoại Việt Nam (bắt đầu bằng `0` hoặc `+84`, gồm 10–11 chữ số) và mật khẩu tối thiểu 8 ký tự chứa đồng thời chữ hoa, chữ thường và chữ số. Nếu tên đăng nhập hoặc email đã tồn tại, API trả mã 409 kèm trường bị trùng. Mật khẩu được băm bằng `bcrypt` (cost = 10) trước khi lưu và vai trò luôn được gán cố định là `customer`.'),

('h3', '2. Đăng nhập, quản lý phiên và đăng xuất'),
('p', 'Khi đăng nhập, máy chủ tìm tài khoản theo tên đăng nhập hoặc email, đối chiếu mật khẩu bằng `bcrypt.compare` và từ chối nếu tài khoản đang bị khóa. Thông báo lỗi sai thông tin được thống nhất là *"Tên đăng nhập hoặc mật khẩu không chính xác"* nhằm tránh lộ thông tin tài khoản tồn tại. Khi hợp lệ, hệ thống sinh mã `jti` (UUID), ghi phiên vào `user_sessions` với thời hạn 8 giờ và ký JWT chứa `sub`, `role`, `jti`. Front-end lưu token trong `localStorage` và gửi kèm qua header `Authorization` ở mọi yêu cầu tiếp theo.'),
('code', """async function readUserFromToken(req) {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const payload = jwt.verify(token, JWT_SECRET);
    const [rows] = await db.query(
        `SELECT u.* FROM user_sessions s JOIN users u ON u.id = s.user_id
         WHERE s.jti = ? AND s.expires_at > NOW()`, [payload.jti]);
    if (!rows.length) throw new HttpError(401, 'Phiên đăng nhập đã kết thúc...');
    if (rows[0].status === 'locked') throw new HttpError(403, 'Tài khoản đã bị khóa');
    return { ...publicUser(rows[0]), jti: payload.jti };
}"""),
('p', 'Khác với JWT không trạng thái thông thường, token trong TableBook chỉ có hiệu lực khi bản ghi phiên tương ứng còn tồn tại trong CSDL. Khi người dùng đăng xuất (`POST /api/auth/logout`), bản ghi phiên bị xóa nên token cũ lập tức vô hiệu và người dùng buộc phải đăng nhập lại. Tương tự, thao tác khóa tài khoản hoặc đổi vai trò của quản trị viên sẽ thu hồi ngay toàn bộ phiên đang hoạt động của tài khoản đó; thao tác đổi mật khẩu sẽ đăng xuất các phiên trên thiết bị khác. Ở phía client, mọi phản hồi 401 đều kích hoạt cơ chế tự động xóa token và điều hướng về trang đăng nhập kèm thông báo lý do.'),

('h3', '3. Phân quyền truy cập'),
('p', 'Quyền truy cập được kiểm soát chặt ở phía máy chủ thông qua hai middleware `auth` (yêu cầu đăng nhập) và `allow(...roles)` (giới hạn vai trò). Ngoài phân quyền theo vai trò, máy chủ còn kiểm tra quyền sở hữu dữ liệu: khách hàng chỉ xem và hủy được phiếu có `customer_id` trùng với tài khoản hiện tại; API lịch sử đặt bàn luôn lọc theo danh tính phiên đăng nhập; quản trị viên không thể tự khóa hoặc tự hạ vai trò của chính mình.'),
('table', 'Ma trận phân quyền theo vai trò người dùng', [46, 13, 13, 14, 14],
 ['Chức năng', 'Khách vãng lai', 'Khách hàng', 'Nhân viên', 'Quản trị'],
 [['Xem, tra cứu thực đơn; xem khung giờ đang mở', '✓', '✓', '✓', '✓'],
  ['Đăng ký tài khoản', '✓', '', '', ''],
  ['Cập nhật hồ sơ, đổi mật khẩu, đăng xuất', '', '✓', '✓', '✓'],
  ['Tìm bàn, đặt bàn kèm chọn món trước', '', '✓', '', ''],
  ['Xem lịch sử, hủy phiếu đặt của chính mình', '', '✓', '', ''],
  ['Quản lý danh mục, món ăn và hình ảnh món', '', '', '✓', '✓'],
  ['Quản lý khu vực, sơ đồ bàn, khung phục vụ', '', '', '✓', '✓'],
  ['Tra cứu mọi phiếu; cập nhật Đã đến / Hoàn thành / Không đến / Hủy', '', '', '✓', '✓'],
  ['Xem thống kê hoạt động nhà hàng', '', '', '✓', '✓'],
  ['Tạo tài khoản, đổi vai trò, khóa / mở khóa tài khoản', '', '', '', '✓']], 10.5),
('p', 'Ở phía front-end, bảng `ROUTES` trong `App.jsx` và thanh điều hướng `Sidebar` ẩn các phân hệ ngoài phạm vi vai trò nhằm tối ưu trải nghiệm, đồng thời máy chủ luôn xác minh lại quyền ở mọi điểm cuối API.'),

('h2', 'V. Thiết kế RESTful API'),
('p', 'Hệ thống API tuân thủ kiến trúc REST: đặt tên tài nguyên theo danh từ số nhiều (`/api/dishes`, `/api/tables`, `/api/reservations`), dùng đúng ngữ nghĩa phương thức HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) và trao đổi dữ liệu bằng JSON (riêng API tải ảnh sử dụng `multipart/form-data`). Danh sách các API chính được tổng hợp tại Bảng 10.'),
('table', 'Danh sách các nhóm RESTful API chính của hệ thống', [14, 38, 15, 33],
 ['Phương thức', 'Đường dẫn', 'Quyền truy cập', 'Chức năng chính'],
 [['POST', '/api/auth/register, /api/auth/login', 'Công khai', 'Đăng ký tài khoản khách hàng; đăng nhập nhận JWT'],
  ['POST / GET', '/api/auth/logout, /api/auth/me', 'Đã đăng nhập', 'Thu hồi phiên đăng nhập; lấy thông tin phiên hiện tại'],
  ['PUT', '/api/profile, /api/profile/password', 'Đã đăng nhập', 'Cập nhật thông tin liên hệ; đổi mật khẩu'],
  ['GET', '/api/categories, /api/dishes', 'Công khai', 'Tra cứu danh mục và món ăn (lọc theo danh mục, tên, khoảng giá)'],
  ['POST/PUT/DELETE', '/api/categories[/:id], /api/dishes[/:id]', 'NV, QT', 'Thêm, sửa, xóa danh mục và món ăn'],
  ['PATCH / POST', '/api/dishes/:id/status, /api/uploads/dish-image', 'NV, QT', 'Bật/tắt phục vụ món; tải ảnh món ăn (≤ 2 MB)'],
  ['GET/POST/PUT/DEL', '/api/areas[/:id], /api/tables[/:id]', 'Công khai*; NV, QT', 'Xem khu vực; quản lý khu vực và danh sách bàn'],
  ['PATCH', '/api/tables/:id/status', 'NV, QT', 'Chuyển trạng thái hoạt động / tạm ngừng bàn'],
  ['GET', '/api/slots?date | from&to', 'Công khai*', 'Xem khung phục vụ (khách chỉ thấy khung đang mở, chưa qua)'],
  ['POST/PUT/PATCH/DEL', '/api/slots[/:id], /api/slots/bulk', 'NV, QT', 'Tạo đơn lẻ / hàng loạt, sửa, đóng/mở, xóa khung giờ'],
  ['GET', '/api/availability?slot_id&guests&area_id', 'Công khai', 'Tìm danh sách bàn trống, đủ sức chứa theo khung giờ'],
  ['POST / GET', '/api/reservations, /api/reservations/my', 'Khách hàng', 'Đặt bàn kèm món trước; xem lịch sử đặt bàn cá nhân'],
  ['GET', '/api/reservations?code&date&slot_id&status&q', 'NV, QT', 'Tra cứu tổng hợp phiếu đặt bàn theo nhiều tiêu chí'],
  ['GET / PATCH', '/api/reservations/:id, /:id/cancel', 'Chủ phiếu, NV, QT', 'Xem chi tiết phiếu kèm món; hủy phiếu đặt bàn'],
  ['PATCH', '/api/reservations/:id/status', 'NV, QT', 'Ghi nhận Đã đến, Hoàn thành hoặc Không đến'],
  ['GET', '/api/stats/overview, /api/stats/top-dishes', 'NV, QT', 'Thống kê theo ngày/khung giờ; xếp hạng món đặt trước'],
  ['GET/POST/PATCH', '/api/users[/:id]', 'QT', 'Quản lý tài khoản, vai trò và trạng thái khóa']], 10.0),

('p', '**Kiểm tra dữ liệu đầu vào và chuẩn hóa phản hồi lỗi.** Mọi API sử dụng hàm `validate()` để kiểm tra đầu vào, gom lỗi theo từng trường vào đối tượng `errors` kèm thông báo tóm tắt `message` giúp giao diện hiển thị lỗi trực tiếp dưới từng ô nhập. Toàn bộ câu lệnh SQL dùng tham số `?` của `mysql2` để phòng tránh SQL Injection và hàm `publicUser()` loại bỏ `password_hash` trước khi trả dữ liệu. Quy ước mã trạng thái HTTP được thống nhất tại Bảng 11.'),
('table', 'Quy ước mã trạng thái HTTP trong phản hồi API', [13, 30, 57],
 ['Mã HTTP', 'Ý nghĩa', 'Ví dụ thông báo phản hồi'],
 [['200 / 201', 'Thành công / Tạo mới thành công', '"Đặt bàn thành công! Mã phiếu: DB261127A3F1"'],
  ['400', 'Dữ liệu đầu vào không hợp lệ', '"Mật khẩu phải có chữ thường, chữ hoa và chữ số"; "Giá tối thiểu không được lớn hơn giá tối đa"'],
  ['401', 'Chưa đăng nhập / Phiên hết hạn', '"Bạn cần đăng nhập để thực hiện chức năng này"'],
  ['403', 'Không đủ quyền / Tài khoản bị khóa', '"Bạn không có quyền xem phiếu đặt này"'],
  ['404', 'Không tìm thấy tài nguyên', '"Không tìm thấy phiếu đặt"'],
  ['409', 'Xung đột quy tắc nghiệp vụ', '"Bàn A01 vừa được người khác đặt trong khung giờ này"; "Chỉ được hủy trước giờ hẹn ít nhất 60 phút"'],
  ['500', 'Lỗi nội bộ máy chủ', '"Lỗi máy chủ, vui lòng thử lại sau" (chi tiết được ghi log phía máy chủ)']], 10.0),

('h2', 'VI. Các nghiệp vụ chính và quy tắc xử lý'),
('h3', '1. Quản lý và tra cứu thực đơn'),
('p', 'Nhân viên quản lý danh mục (tên duy nhất, thứ tự hiển thị) và món ăn (tên, danh mục, giá, mô tả, hình ảnh, trạng thái). Ảnh món có thể tải từ máy tính (lưu tại `backend/uploads` với tên ngẫu nhiên, tối đa 2 MB) hoặc nhập đường dẫn URL. Món đã gắn với phiếu đặt không thể xóa cứng mà chỉ chuyển sang trạng thái *Tạm ngừng*; danh mục đang chứa món cũng không được phép xóa.'),
('p', 'Khách hàng (bao gồm khách vãng lai) tra cứu thực đơn kết hợp đồng thời ba tiêu chí: danh mục, tên món (tìm gần đúng bằng `LIKE`) và khoảng giá (kiểm tra số không âm và giá tối thiểu không vượt giá tối đa). Danh sách kết quả được nhóm theo danh mục; món tạm ngừng vẫn hiển thị nhưng được làm mờ kèm nhãn cảnh báo.'),

('h3', '2. Quản lý khu vực, bàn và khung phục vụ'),
('p', 'Trang Sơ đồ bàn trực quan hóa toàn bộ bàn theo từng khu vực bằng màu sắc: xanh lá (trống), vàng (đã có phiếu kèm mã phiếu) và xám nét đứt (tạm ngừng) theo ngày và khung giờ được chọn. Mỗi bàn có mã duy nhất, khu vực, sức chứa 1–50 và trạng thái khai thác; khi chuyển sang *Tạm ngừng*, bàn lập tức bị loại khỏi danh sách tìm kiếm.'),
('p', 'Khung phục vụ được quản lý theo ngày với hai chế độ tạo đơn lẻ hoặc tạo hàng loạt tối đa 62 ngày theo bộ khung mẫu (Trưa 11:00–13:00, Tối sớm 17:00–19:00, Tối muộn 19:00–21:00). Máy chủ kiểm tra giờ kết thúc phải sau giờ bắt đầu và chặn chồng lấn thời gian trong cùng ngày (`start_time < end_mới AND end_time > start_mới`); khi tạo hàng loạt, các khung trùng sẽ tự động bỏ qua và thống kê số lượng. Khung đã có phiếu đặt không cho phép sửa thời gian mà chỉ được đổi nhãn hoặc đóng nhận đặt.'),

('h3', '3. Tìm bàn phù hợp'),
('p', 'Khách hàng chọn ngày (từ hiện tại đến tối đa 60 ngày tới), khung giờ còn mở của ngày đó, số lượng khách (1–30) và khu vực tùy chọn. Sau khi xác minh khung giờ hợp lệ và chưa bắt đầu, máy chủ thực thi truy vấn lọc bàn trống:'),
('code', """SELECT t.id, t.code, t.capacity, t.area_id, a.name AS area_name
FROM dining_tables t JOIN areas a ON a.id = t.area_id
WHERE t.status = 'active'              -- loại bàn tạm ngừng
  AND NOT EXISTS (                     -- chưa có phiếu hiệu lực trong khung giờ
        SELECT 1 FROM reservations r
        WHERE r.table_id = t.id AND r.slot_id = ? AND r.status <> 'cancelled')
  AND t.capacity >= ?                  -- đủ sức chứa
  AND t.area_id = ?                    -- đúng khu vực (nếu có chọn)
ORDER BY t.capacity, a.id, t.code      -- ưu tiên bàn vừa vặn lên đầu"""),
('p', 'Mệnh đề `NOT EXISTS` chỉ kiểm tra phiếu trong đúng khung giờ đang xét nên một bàn đã đặt vào buổi tối vẫn khả dụng ở khung giờ trưa. Kết quả sắp xếp theo sức chứa tăng dần để ưu tiên gợi ý bàn vừa vặn nhất, dành các bàn lớn cho đoàn đông.'),

('h3', '4. Đặt bàn và chọn món trước'),
('p', 'Sau khi chọn bàn, thông tin liên hệ được điền sẵn từ hồ sơ cá nhân; khách có thể bổ sung ghi chú và chọn món đặt trước với bảng tạm tính cập nhật tức thời. Khi bấm *Xác nhận đặt bàn*, máy chủ thực hiện bốn bước trong cùng một giao dịch MySQL:'),
('li', '**Bước 1 – Kiểm tra đầu vào:** Xác thực khung giờ, mã bàn, số người nguyên dương (≤ 30), tên và số điện thoại liên hệ, định dạng email, ghi chú (≤ 500 ký tự) và danh sách món (không trùng món, số lượng 1–99).'),
('li', '**Bước 2 – Kiểm tra lại và khóa dòng bàn:** Xác nhận khung giờ còn mở và chưa bắt đầu; khóa dòng bàn bằng `SELECT ... FOR UPDATE`, kiểm tra lại trạng thái hoạt động, sức chứa và tình trạng trống để tránh xung đột nếu bàn vừa bị đặt hoặc tạm ngừng.'),
('li', '**Bước 3 – Chốt đơn giá hiện hành:** Truy vấn trực tiếp giá và trạng thái các món từ CSDL (không tin cậy giá gửi từ client), từ chối nếu có món tạm ngừng và tính thành tiền từng dòng cùng tổng tiền phiếu.'),
('li', '**Bước 4 – Lưu phiếu và xác nhận giao dịch:** Sinh mã phiếu `DB` + ngày + 4 ký tự hex ngẫu nhiên, ghi dữ liệu vào `reservations` và `reservation_items` rồi `COMMIT`. Nếu chỉ mục `UNIQUE active_lock` phát hiện trùng lặp, giao dịch được hoàn tác (`ROLLBACK`) và trả mã 409 kèm thông báo rõ ràng.'),
('p', 'Trên giao diện, nếu gặp lỗi 409 do bàn hoặc khung giờ vừa thay đổi, hệ thống tự động đưa khách về bước tìm bàn và làm mới danh sách bàn trống; nếu lỗi do món tạm ngừng, khách giữ nguyên bước chọn món để điều chỉnh nhanh.'),

('h3', '5. Quản lý lượt phục vụ'),
('p', 'Hệ thống quản lý vòng đời phiếu theo sơ đồ trạng thái ở Hình 3 và các quy tắc tại Bảng 12. Máy chủ chỉ cho phép chuyển trạng thái hợp lệ (chẳng hạn không chuyển thẳng từ *Đã đặt* sang *Hoàn thành*, không ghi nhận *Đã đến* trước ngày phục vụ). Câu lệnh `UPDATE` luôn kèm điều kiện trạng thái hiện tại (`WHERE id = ? AND status = ?`) để tránh ghi đè khi nhiều nhân viên cùng thao tác trên một phiếu.'),
('img', 'trang_thai_phieu.png', 'Sơ đồ chuyển trạng thái của phiếu đặt bàn', 14.5),
('table', 'Quy tắc chuyển trạng thái phiếu đặt bàn', [21, 21, 20, 38],
 ['Trạng thái hiện tại', 'Trạng thái mới', 'Người thực hiện', 'Điều kiện áp dụng'],
 [['Đã đặt (`booked`)', 'Đã đến (`arrived`)', 'Nhân viên', 'Đã đến ngày phục vụ của phiếu'],
  ['Đã đặt', 'Không đến (`no_show`)', 'Nhân viên', 'Đã đến ngày phục vụ của phiếu'],
  ['Đã đến', 'Hoàn thành (`completed`)', 'Nhân viên', 'Khách đã kết thúc bữa ăn'],
  ['Đã đặt', 'Đã hủy (`cancelled`)', 'Khách hàng (chủ phiếu)', 'Trước giờ bắt đầu khung ít nhất 60 phút (`CANCEL_BEFORE_MINUTES`)'],
  ['Đã đặt', 'Đã hủy', 'Nhân viên', 'Mọi thời điểm (khi khách liên hệ hủy); có ghi nhận lý do']], 10.5),
('p', 'Khi phiếu chuyển sang *Đã hủy*, cột sinh `active_lock` tự động chuyển về `NULL`, giải phóng bàn ngay lập tức cho đúng ngày và khung giờ đó để khách khác có thể đặt lại. Nhân viên có thể tra cứu phiếu theo mã (trên mọi ngày), ngày phục vụ, khung giờ, trạng thái hoặc tên/SĐT khách; mặc định màn hình hiển thị danh sách phiếu trong ngày hiện tại kèm thống kê nhanh theo trạng thái.'),

('h3', '6. Thống kê hoạt động'),
('p', 'Phân hệ Thống kê cho phép chọn khoảng ngày (có nút chọn nhanh *Hôm nay*, *7 ngày*, *30 ngày*) và chế độ gom nhóm theo ngày hoặc theo khung giờ. Các chỉ số được tính trực tiếp từ cơ sở dữ liệu:'),
('li', '**Số lượt đặt:** Tổng số phiếu có ngày phục vụ thuộc khoảng thời gian đã chọn.'),
('li', '**Số khách đã đến:** Tổng `guest_count` của các phiếu ở trạng thái *Đã đến* hoặc *Hoàn thành*, hiển thị kèm số phiếu tương ứng.'),
('li', '**Chi tiết theo trạng thái:** Đếm số lượt *Hoàn thành*, *Đã hủy*, *Không đến*, *Chờ phục vụ* kèm tổng doanh thu món đặt trước của các phiếu hoàn thành.'),
('li', '**Món đặt trước nhiều nhất:** Tổng hợp `quantity` trong `reservation_items` thuộc các phiếu *Hoàn thành*, gom nhóm theo món và sắp xếp giảm dần.'),
('code', """SELECT DATE_FORMAT(s.service_date, '%Y-%m-%d') AS group_key, -- hoặc khung giờ
       COUNT(*) AS total_bookings,
       COALESCE(SUM(CASE WHEN r.status IN ('arrived','completed')
                         THEN r.guest_count END), 0) AS arrived_guests,
       SUM(r.status = 'cancelled') AS cancelled
FROM reservations r JOIN service_slots s ON s.id = r.slot_id
WHERE s.service_date BETWEEN ? AND ?
GROUP BY group_key ORDER BY group_key"""),
('p', 'Dữ liệu thống kê được trực quan hóa bằng bốn thẻ tổng hợp, biểu đồ cột so sánh (lượt đặt, khách đã đến, lượt hủy) dựng bằng CSS thuần, bảng số liệu chi tiết có dòng tổng cộng và bảng xếp hạng món ăn kèm thanh tỷ lệ.'),

('h2', 'VII. Thiết kế giao diện và kết quả thực hiện'),
('h3', '1. Tổ chức giao diện người dùng'),
('p', 'Giao diện được xây dựng theo mô hình ứng dụng một trang (SPA): `App.jsx` điều hướng giữa các phân hệ dựa trên biến `tab` trong `AppContext` và vai trò người dùng, giúp mã nguồn gọn nhẹ và dễ bảo trì. Toàn bộ tương tác với máy chủ đi qua `services/api.js`. Mọi biểu mẫu đều kiểm tra hợp lệ ở phía client trước khi gửi và hiển thị lỗi màu đỏ dưới từng trường; các thao tác quan trọng (hủy phiếu, xóa món, khóa tài khoản) đều có hộp thoại xác nhận. Giao diện sử dụng tông màu cam đất kết hợp phông chữ *Be Vietnam Pro* hỗ trợ tốt tiếng Việt và đáp ứng linh hoạt từ màn hình máy tính tới điện thoại 375 px.'),

('h3', '2. Giao diện phía khách hàng'),
('img', '01_dang_nhap.jpg', 'Màn hình đăng nhập và đăng ký tài khoản', 13.5),
('p', 'Màn hình đăng nhập và đăng ký tích hợp trong cùng một bố cục hai thẻ chuyển đổi; sau khi đăng ký thành công, hệ thống tự chuyển sang thẻ đăng nhập và điền sẵn tên tài khoản. Khách vãng lai có thể truy cập trực tiếp mục *Xem thực đơn* mà không cần đăng nhập.'),
('img', '02_thuc_don.jpg', 'Giao diện tra cứu thực đơn theo danh mục, tên món và khoảng giá', 13.5),
('img', '03_tim_ban.jpg', 'Tìm bàn trống ngày 17/12, khung 17:00–19:00 cho 4 người', 13.5),
('p', 'Tại bước tìm bàn, danh sách khung giờ tự động cập nhật theo ngày được chọn và chỉ hiển thị khung đang mở, chưa bắt đầu. Kết quả chỉ liệt kê các bàn còn trống, đủ sức chứa và đang hoạt động; các bàn không đủ chỗ hoặc đang tạm ngừng đều tự động bị loại bỏ.'),
('img', '04_dat_ban_chon_mon.jpg', 'Nhập thông tin liên hệ, chọn món đặt trước và theo dõi tạm tính', 13.5),
('img', '05_dat_thanh_cong.jpg', 'Màn hình xác nhận đặt bàn thành công kèm mã phiếu', 13.5),
('img', '06_lich_su.jpg', 'Lịch sử đặt bàn của khách hàng với bộ lọc trạng thái và nút hủy hợp lệ', 13.5),

('h3', '3. Giao diện phía nhân viên'),
('img', '08_phieu_dat.jpg', 'Quản lý phiếu đặt bàn trong ngày với các thao tác theo đúng trạng thái', 13.5),
('p', 'Trên trang Quản lý phiếu đặt bàn, hệ thống chỉ hiển thị các nút chuyển trạng thái hợp lệ cho từng phiếu (ví dụ phiếu *Đã đặt* có nút Đã đến, Không đến, Hủy; phiếu *Đã đến* có nút Hoàn thành). Nhấn vào mã phiếu sẽ mở cửa sổ chi tiết món đặt trước và ghi chú.'),
('img', '09_so_do_ban.jpg', 'Sơ đồ bàn trực quan theo khu vực và tình trạng đặt trong khung 17:00–19:00', 13.5),
('img', '11_quan_ly_thuc_don.jpg', 'Trang quản lý danh mục và danh sách món ăn', 13.5),
('img', '12_khung_phuc_vu.jpg', 'Quản lý khung phục vụ theo ngày, số lượng phiếu và trạng thái nhận đặt', 13.5),
('img', '10_thong_ke.jpg', 'Trang thống kê lượt đặt, số khách đã đến và lượt hủy theo ngày', 13.5),

('h2', 'VIII. Kiểm thử hệ thống'),
('h3', '1. Phương pháp kiểm thử'),
('p', 'Hệ thống được kiểm thử theo hai hướng song song: (1) kiểm thử API tự động bằng tệp `backend/test-api.js` chạy trên dữ liệu mẫu vừa khởi tạo, sử dụng bốn tài khoản đại diện (hai khách hàng, một nhân viên, một quản trị viên) để kiểm chứng cả kịch bản hợp lệ lẫn các trường hợp phải bị từ chối; (2) kiểm thử giao diện thủ công trên trình duyệt ở kích thước màn hình máy tính và điện thoại (375 px).'),

('h3', '2. Kết quả kiểm thử API tự động'),
('p', 'Thực thi lệnh `npm test` trong thư mục `backend/` đạt kết quả **44/44 ca kiểm thử thành công (100%)**. Bảng 13 tổng hợp kết quả theo từng nhóm chức năng cùng các kịch bản kiểm chứng tiêu biểu.'),
('table', 'Tổng hợp kết quả kiểm thử tự động các nhóm API (44/44 ca đạt)', [15, 9, 50, 16, 10],
 ['Nhóm chức năng', 'Số ca', 'Các kịch bản kiểm thử tiêu biểu', 'Mã HTTP kiểm chứng', 'Kết quả'],
 [['Xác thực', '6', 'Đăng ký hợp lệ; từ chối trùng username, mật khẩu yếu, SĐT sai; đăng nhập sai mật khẩu; thu hồi token ngay sau khi đăng xuất.', '201, 200, 400, 401, 409', '6/6 Đạt'],
  ['Phân quyền', '4', 'Chặn truy cập khi thiếu token; chặn khách gọi API nhân viên; chặn nhân viên gọi API quản trị; chặn tài khoản bị khóa đăng nhập.', '401, 403', '4/4 Đạt'],
  ['Thực đơn', '5', 'Tra cứu kết hợp khoảng giá, tên món và danh mục; từ chối khoảng giá ngược (`min > max`), thiếu tên/giá âm; nhân viên thêm món mới.', '200, 201, 400', '5/5 Đạt'],
  ['Tìm bàn', '3', 'Lọc đúng bàn đủ sức chứa và đang hoạt động; lọc theo khu vực (loại bàn tạm ngừng); từ chối số người ≤ 0.', '200, 400', '3/3 Đạt'],
  ['Đặt bàn', '8', 'Đặt bàn kèm món tính đúng tổng tiền; chặn đặt trùng bàn cùng khung giờ; ẩn bàn vừa đặt; chặn quá sức chứa, món tạm ngừng, SĐT sai; cố định đơn giá phiếu cũ khi đổi giá món.', '201, 400, 403, 409', '8/8 Đạt'],
  ['Lượt phục vụ', '9', 'Chặn khách xem phiếu người khác; chặn Đã đến trước ngày hẹn; hủy phiếu tự mở lại bàn cho khách khác đặt lại; chặn hủy lặp hoặc chuyển sai quy trình; tra cứu theo mã phiếu.', '200, 201, 403, 409', '9/9 Đạt'],
  ['Bàn & khung giờ', '5', 'Ẩn bàn tạm ngừng; chặn tạo khung giờ chồng lấn hoặc giờ kết thúc trước giờ bắt đầu; chặn đặt vào khung đã qua; chặn trùng mã bàn.', '400, 409', '5/5 Đạt'],
  ['Thống kê', '4', 'Thống kê theo ngày khớp tổng chung; thống kê theo khung giờ; xếp hạng top món giảm dần theo phiếu hoàn thành; từ chối khoảng ngày ngược.', '200, 400', '4/4 Đạt']], 10.0),

('h3', '3. Kết quả kiểm thử giao diện'),
('table', 'Kết quả kiểm thử giao diện người dùng', [7, 41, 40, 12],
 ['STT', 'Kịch bản kiểm thử', 'Kết quả quan sát', 'Đánh giá'],
 [['1', 'Gửi biểu mẫu Đăng nhập khi để trống dữ liệu', 'Hiển thị thông báo lỗi màu đỏ dưới từng ô, không gửi yêu cầu lên máy chủ.', 'Đạt'],
  ['2', 'Khách tìm bàn, chọn bàn, thêm món và xác nhận đặt', 'Ẩn bàn đã đặt/tạm ngừng; tạm tính cập nhật chính xác; cấp mã phiếu và lưu vào lịch sử.', 'Đạt'],
  ['3', 'Nhấn nhanh liên tiếp nút tăng số lượng (`+`) món ăn', 'Đã khắc phục lỗi đọc state cũ sang cập nhật theo hàm callback; số lượng tăng chính xác.', 'Đạt (sau sửa)'],
  ['4', 'Đăng xuất và đăng nhập chuyển đổi vai trò nhân viên', 'Thanh menu tự động cập nhật đúng quyền; mở mặc định trang Phiếu đặt bàn hôm nay.', 'Đạt'],
  ['5', 'Thu hồi phiên ở máy chủ khi người dùng đang mở trang', 'Ứng dụng tự động đăng xuất, chuyển về màn hình đăng nhập kèm thông báo hết phiên.', 'Đạt'],
  ['6', 'Kiểm tra Sơ đồ bàn và Thống kê theo ngày / khung giờ', 'Màu sắc trạng thái bàn, biểu đồ cột, bảng chi tiết và top món khớp hoàn toàn dữ liệu API.', 'Đạt'],
  ['7', 'Hiển thị trên màn hình di động 375 px; kiểm tra ESLint & build', 'Bố cục không tràn ngang (sau khi chỉnh `min-width` bảng); không lỗi ESLint, build Vite thành công.', 'Đạt (sau sửa)']], 10.0),

('h2', 'IX. Hướng dẫn cài đặt và vận hành'),
('li', '**Môi trường yêu cầu:** Node.js phiên bản 18 trở lên và MySQL 8.0.'),
('li', '**Cài đặt Back-end:** Tại thư mục `backend/`, chạy `npm install`; sao chép `.env.example` thành `.env` và cấu hình `DB_PASSWORD`, `JWT_SECRET`; chạy `npm run seed` để khởi tạo CSDL cùng dữ liệu mẫu (hoặc nạp trực tiếp `Database dump/restaurant_booking_full.sql`); khởi động máy chủ bằng `npm start` tại `http://localhost:8080`.'),
('li', '**Cài đặt Front-end:** Tại thư mục gốc, chạy `npm install` và `npm run dev`, sau đó truy cập `http://localhost:5173`.'),
('li', '**Chạy kiểm thử tự động:** Khi máy chủ đang hoạt động trên dữ liệu mẫu mới seed, thực thi lệnh `npm test` trong thư mục `backend/`.'),
('li', '**Tài khoản mẫu:** `admin` / `Admin@123` (quản trị viên), `staff` / `Staff@123` (nhân viên), `khach1`, `khach2`, `khach3` / `Khach@123` (khách hàng).'),

('h2', 'X. Hạn chế và hướng phát triển'),
('li', '**Thanh toán trực tuyến và đặt cọc:** Hiện chưa tích hợp thanh toán online cho món đặt trước; hướng phát triển tiếp theo là kết nối cổng thanh toán (VNPay, MoMo) để hỗ trợ đặt cọc giữ bàn.'),
('li', '**Thông báo tự động:** Chưa tích hợp gửi email/SMS xác nhận mã phiếu và nhắc lịch trước giờ hẹn; có thể mở rộng bằng Nodemailer kết hợp hàng đợi tác vụ.'),
('li', '**Ghép bàn cho đoàn lớn:** Mỗi phiếu hiện gắn với một bàn duy nhất; cần bổ sung cơ chế ghép nhiều bàn liền kề trong cùng khung giờ cho các đoàn khách đông.'),
('li', '**Cập nhật thời gian thực:** Sơ đồ bàn hiện cập nhật khi tải lại dữ liệu; có thể tích hợp WebSocket để đồng bộ tức thời giữa nhiều nhân viên lễ tân.'),
('li', '**Tăng cường bảo mật và mở rộng nghiệp vụ:** Chuyển lưu trữ token sang cookie `HttpOnly`, bổ sung giới hạn tần suất đăng nhập sai và HTTPS khi triển khai thực tế; đồng thời mở rộng tính năng đánh giá món ăn, tích điểm thành viên và quản lý đa chi nhánh.'),
]
