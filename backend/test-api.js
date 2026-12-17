/**
 * Kiểm thử tự động các API chính (chạy khi backend đang chạy và đã seed dữ liệu):
 *   npm run seed  &&  npm run serve   (cửa sổ 1)
 *   npm test                          (cửa sổ 2)
 * Kết quả in ra bảng PASS/FAIL và ghi vào test-results.json.
 */
require('dotenv').config({ quiet: true });
const fs = require('fs');
const BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 8080}`;

const results = [];
async function call(method, path, body, token) {
    const res = await fetch(BASE + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
}
function check(id, group, name, ok, detail) {
    results.push({ id, group, name, ok: !!ok, detail });
    console.log(`${ok ? '✔ PASS' : '✘ FAIL'}  [${id}] ${name}${detail ? `  → ${detail}` : ''}`);
}
const login = async (u, p) => (await call('POST', '/api/auth/login', { identifier: u, password: p })).data.token;

async function main() {
    const stamp = Date.now().toString().slice(-6);
    // ===== 1. Xác thực =====
    let r = await call('POST', '/api/auth/register', { username: `test${stamp}`, email: `test${stamp}@mail.com`, password: 'Test@1234', full_name: 'Khách Kiểm Thử', phone: '0911222333' });
    check('TC01', 'Xác thực', 'Đăng ký tài khoản hợp lệ', r.status === 201, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/auth/register', { username: `test${stamp}`, email: `x${stamp}@mail.com`, password: 'Test@1234', full_name: 'A', phone: '0911222333' });
    check('TC02', 'Xác thực', 'Đăng ký trùng tên đăng nhập bị từ chối', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/auth/register', { username: `weak${stamp}`, email: `weak${stamp}@mail.com`, password: '123', full_name: 'A', phone: 'abc' });
    check('TC03', 'Xác thực', 'Đăng ký mật khẩu yếu / SĐT sai bị từ chối kèm lý do', r.status === 400 && r.data.errors?.password && r.data.errors?.phone, `${r.status} ${JSON.stringify(r.data.errors)}`);
    r = await call('POST', '/api/auth/login', { identifier: 'khach1', password: 'sai-mat-khau' });
    check('TC04', 'Xác thực', 'Đăng nhập sai mật khẩu', r.status === 401, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/auth/login', { identifier: `test${stamp}`, password: 'Test@1234' });
    const newTok = r.data.token;
    check('TC05', 'Xác thực', 'Đăng nhập đúng nhận token, vai trò mặc định là khách hàng', r.status === 200 && newTok && r.data.user.role === 'customer' && !r.data.user.password_hash, `${r.status} role=${r.data.user?.role}`);
    const [k1, k2, staff, admin] = [await login('khach1', 'Khach@123'), await login('khach2', 'Khach@123'), await login('staff', 'Staff@123'), await login('admin', 'Admin@123')];

    // ===== 2. Phân quyền =====
    r = await call('GET', '/api/reservations/my');
    check('TC06', 'Phân quyền', 'Gọi API cần đăng nhập khi chưa có token', r.status === 401, `${r.status} ${r.data.message}`);
    r = await call('GET', '/api/tables', null, k1);
    check('TC07', 'Phân quyền', 'Khách gọi API của nhân viên (danh sách bàn)', r.status === 403, `${r.status} ${r.data.message}`);
    r = await call('GET', '/api/users', null, staff);
    check('TC08', 'Phân quyền', 'Nhân viên gọi API quản trị tài khoản', r.status === 403, `${r.status} ${r.data.message}`);

    // ===== 3. Thực đơn =====
    r = await call('GET', '/api/dishes?min_price=100000&max_price=200000');
    check('TC09', 'Thực đơn', 'Tra cứu theo khoảng giá 100.000–200.000', r.status === 200 && r.data.length > 0 && r.data.every((d) => d.price >= 100000 && d.price <= 200000), `${r.data.length} món`);
    r = await call('GET', '/api/dishes?q=lẩu&category_id=3');
    check('TC10', 'Thực đơn', 'Tra cứu theo tên món + danh mục', r.status === 200 && r.data.length > 0 && r.data.every((d) => d.category_id === 3 && /lẩu/i.test(d.name)), `${r.data.length} món`);
    r = await call('GET', '/api/dishes?min_price=500000&max_price=100');
    check('TC11', 'Thực đơn', 'Khoảng giá không hợp lệ (min > max)', r.status === 400, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/dishes', { name: '', price: -5, category_id: 1 }, staff);
    check('TC12', 'Thực đơn', 'Thêm món thiếu tên, giá âm bị từ chối', r.status === 400 && r.data.errors?.name && r.data.errors?.price, `${r.status} ${JSON.stringify(r.data.errors)}`);
    r = await call('POST', '/api/dishes', { name: `Món thử ${stamp}`, price: 50000, category_id: 1, description: 'test' }, staff);
    const testDishId = r.data.id;
    check('TC13', 'Thực đơn', 'Nhân viên thêm món mới', r.status === 201, `${r.status} id=${testDishId}`);

    // ===== 4. Tìm bàn & đặt bàn =====
    const slots = (await call('GET', '/api/slots?from=' + new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10))).data;
    const slot = slots[0];
    r = await call('GET', `/api/availability?slot_id=${slot.id}&guests=5`);
    const tables5 = r.data.tables || [];
    check('TC14', 'Tìm bàn', 'Tìm bàn 5 người: chỉ trả bàn đủ sức chứa, đang hoạt động', r.status === 200 && tables5.length > 0 && tables5.every((t) => t.capacity >= 5), `${tables5.length} bàn: ${tables5.map((t) => t.code + '(' + t.capacity + ')').join(', ')}`);
    r = await call('GET', `/api/availability?slot_id=${slot.id}&guests=2&area_id=4`);
    check('TC15', 'Tìm bàn', 'Lọc theo khu vực "Tầng 2", không có bàn T04 đang tạm ngừng', r.status === 200 && r.data.tables.every((t) => t.area_id === 4 && t.code !== 'T04'), r.data.tables.map((t) => t.code).join(', '));
    r = await call('GET', `/api/availability?slot_id=${slot.id}&guests=0`);
    check('TC16', 'Tìm bàn', 'Số người không hợp lệ (0)', r.status === 400, `${r.status} ${r.data.message}`);

    const free = (await call('GET', `/api/availability?slot_id=${slot.id}&guests=2`)).data.tables;
    const table = free[0];
    const dishes = (await call('GET', '/api/dishes?status=available')).data;
    const [d1, d2] = dishes;
    const body = { slot_id: slot.id, table_id: table.id, guest_count: 2, contact_name: 'Nguyễn Văn An', contact_phone: '0912345678', note: 'Gần cửa sổ', items: [{ dish_id: d1.id, quantity: 2 }, { dish_id: d2.id, quantity: 1 }] };
    r = await call('POST', '/api/reservations', body, k1);
    const res1 = r.data.reservation;
    const expected = d1.price * 2 + d2.price;
    check('TC17', 'Đặt bàn', 'Đặt bàn kèm 2 món đặt trước, tính đúng tổng tiền', r.status === 201 && res1.total_amount === expected && res1.items.length === 2, `${r.status} mã=${res1?.code} tổng=${res1?.total_amount} (kỳ vọng ${expected})`);
    r = await call('POST', '/api/reservations', { ...body, items: [] }, k2);
    check('TC18', 'Đặt bàn', 'Khách khác đặt trùng bàn cùng khung giờ bị từ chối', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('GET', `/api/availability?slot_id=${slot.id}&guests=2`);
    check('TC19', 'Đặt bàn', 'Bàn vừa đặt không còn trong danh sách bàn trống', !r.data.tables.some((t) => t.id === table.id), `${table.code} đã ẩn`);
    const other = free[1];
    r = await call('POST', '/api/reservations', { ...body, table_id: other.id, guest_count: other.capacity + 1, items: [] }, k2);
    check('TC20', 'Đặt bàn', 'Số người vượt sức chứa của bàn', r.status === 409, `${r.status} ${r.data.message}`);
    const off = (await call('GET', '/api/dishes?status=unavailable')).data[0];
    r = await call('POST', '/api/reservations', { ...body, table_id: other.id, items: [{ dish_id: off.id, quantity: 1 }] }, k2);
    check('TC21', 'Đặt bàn', 'Đặt trước món đang tạm ngừng phục vụ', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/reservations', { ...body, table_id: other.id, contact_phone: '123', items: [] }, k2);
    check('TC22', 'Đặt bàn', 'Thông tin liên hệ sai định dạng', r.status === 400 && r.data.errors?.contact_phone, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/reservations', { ...body, items: [] }, staff);
    check('TC23', 'Đặt bàn', 'Nhân viên không dùng chức năng đặt bàn của khách', r.status === 403, `${r.status}`);

    // Đơn giá chốt tại thời điểm đặt + điều chỉnh món đặt trước
    await call('PUT', `/api/dishes/${d1.id}`, { ...d1, price: d1.price + 10000 }, staff);
    r = await call('GET', `/api/reservations/${res1.id}`, null, k1);
    check('TC24', 'Đặt bàn', 'Đổi giá món sau khi đặt không làm đổi tiền phiếu cũ', r.data.total_amount === expected && r.data.items.find((i) => i.dish_id === d1.id).unit_price === d1.price, `đơn giá phiếu=${r.data.items?.[0]?.unit_price}, giá mới=${d1.price + 10000}`);

    // Điều chỉnh số lượng món (d1: 2 -> 1, d2: 1 -> 0) ngay khi giá thực đơn của d1 đã đổi
    r = await call('PUT', `/api/reservations/${res1.id}/items`, { items: [{ dish_id: d1.id, quantity: 1 }, { dish_id: d2.id, quantity: 0 }] }, k1);
    check('TC24a', 'Đặt bàn', 'Điều chỉnh SL = 1 và bỏ món (SL = 0), tính lại tiền theo đơn giá lúc đặt', r.status === 200 && r.data.reservation?.total_amount === d1.price && r.data.reservation?.items?.length === 1 && r.data.reservation?.items?.[0]?.quantity === 1, `tổng=${r.data.reservation?.total_amount} (kỳ vọng ${d1.price})`);

    // Khách khác không được điều chỉnh món của phiếu này
    r = await call('PUT', `/api/reservations/${res1.id}/items`, { items: [] }, k2);
    check('TC24b', 'Đặt bàn', 'Khách khác điều chỉnh món phiếu người khác bị từ chối', r.status === 403, `${r.status} ${r.data.message}`);

    // Bỏ hết món vẫn giữ nguyên bàn, ngày và khung giờ đã đặt
    r = await call('PUT', `/api/reservations/${res1.id}/items`, { items: [{ dish_id: d1.id, quantity: 0 }] }, k1);
    const emptied = r.data.reservation;
    check('TC24c', 'Đặt bàn', 'Bỏ hết món: tổng tiền = 0, giữ nguyên bàn, ngày và khung giờ', r.status === 200 && emptied?.total_amount === 0 && emptied?.items?.length === 0 && emptied?.table_id === res1.table_id && emptied?.slot_id === res1.slot_id && emptied?.status === 'booked', `bàn=${emptied?.table_code}, slot=${emptied?.slot_id}, status=${emptied?.status}`);

    await call('PUT', `/api/dishes/${d1.id}`, { ...d1 }, staff);

    // ===== 5. Quản lý lượt phục vụ =====
    r = await call('GET', `/api/reservations/${res1.id}`, null, k2);
    check('TC25', 'Lượt phục vụ', 'Khách xem phiếu của người khác', r.status === 403, `${r.status} ${r.data.message}`);
    r = await call('PATCH', `/api/reservations/${res1.id}/status`, { status: 'arrived' }, staff);
    check('TC26', 'Lượt phục vụ', 'Ghi nhận "Đã đến" cho phiếu chưa tới ngày', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('PATCH', `/api/reservations/${res1.id}/cancel`, { reason: 'Đổi lịch' }, k1);
    check('TC27', 'Lượt phục vụ', 'Khách huỷ phiếu trước giờ hẹn', r.status === 200, `${r.status} ${r.data.message}`);
    r = await call('GET', `/api/availability?slot_id=${slot.id}&guests=2`);
    check('TC28', 'Lượt phục vụ', 'Sau khi huỷ, bàn được mở lại đúng ngày và khung giờ', r.data.tables.some((t) => t.id === table.id), `${table.code} xuất hiện lại`);
    r = await call('POST', '/api/reservations', { ...body, items: [] }, k2);
    check('TC29', 'Lượt phục vụ', 'Khách khác đặt lại được bàn vừa huỷ', r.status === 201, `${r.status} ${r.data.message}`);
    r = await call('PATCH', `/api/reservations/${res1.id}/cancel`, {}, k1);
    check('TC30', 'Lượt phục vụ', 'Huỷ lại phiếu đã huỷ', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('PUT', `/api/reservations/${res1.id}/items`, { items: [] }, k1);
    check('TC30a', 'Lượt phục vụ', 'Điều chỉnh món trên phiếu đã huỷ bị từ chối', r.status === 409, `${r.status} ${r.data.message}`);

    const today = (await call('GET', `/api/reservations?date=${new Date().toLocaleDateString('sv-SE')}&status=booked`, null, staff)).data;
    const t0 = today[0];
    r = await call('PATCH', `/api/reservations/${t0.id}/status`, { status: 'completed' }, staff);
    check('TC31', 'Lượt phục vụ', 'Chuyển thẳng "Đã đặt" → "Hoàn thành" (sai quy trình)', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('PATCH', `/api/reservations/${t0.id}/status`, { status: 'arrived' }, staff);
    const r2 = await call('PATCH', `/api/reservations/${t0.id}/status`, { status: 'completed' }, staff);
    check('TC32', 'Lượt phục vụ', 'Ghi nhận "Đã đến" rồi "Hoàn thành" cho phiếu hôm nay', r.status === 200 && r2.status === 200, `${r.data.message} / ${r2.data.message}`);
    r = await call('GET', `/api/reservations?code=${t0.code}`, null, staff);
    check('TC33', 'Lượt phục vụ', 'Nhân viên tra cứu phiếu theo mã', r.status === 200 && r.data.length === 1 && r.data[0].status === 'completed', `${t0.code} → ${r.data[0]?.status}`);

    // ===== 6. Bàn & khung phục vụ =====
    const suspendT = free[free.length - 1];
    await call('PATCH', `/api/tables/${suspendT.id}/status`, { status: 'suspended' }, staff);
    r = await call('GET', `/api/availability?slot_id=${slot.id}&guests=1`);
    check('TC34', 'Bàn & khung giờ', 'Bàn tạm ngừng bị loại khỏi danh sách có thể đặt', !r.data.tables.some((t) => t.id === suspendT.id), `${suspendT.code} bị ẩn`);
    await call('PATCH', `/api/tables/${suspendT.id}/status`, { status: 'active' }, staff);
    r = await call('POST', '/api/slots', { service_date: slot.service_date, start_time: '18:00', end_time: '20:00' }, staff);
    check('TC35', 'Bàn & khung giờ', 'Tạo khung giờ chồng lấn khung đã có', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/slots', { service_date: slot.service_date, start_time: '21:30', end_time: '21:00' }, staff);
    check('TC36', 'Bàn & khung giờ', 'Giờ kết thúc trước giờ bắt đầu', r.status === 400, `${r.status} ${r.data.message}`);
    const past = (await call('GET', `/api/slots?date=${new Date(Date.now() - 86400000).toLocaleDateString('sv-SE')}`, null, staff)).data[0];
    r = await call('POST', '/api/reservations', { ...body, slot_id: past.id, items: [] }, k1);
    check('TC37', 'Bàn & khung giờ', 'Đặt bàn vào khung giờ đã qua', r.status === 409, `${r.status} ${r.data.message}`);
    r = await call('POST', '/api/tables', { code: 'A01', area_id: 1, capacity: 4 }, staff);
    check('TC38', 'Bàn & khung giờ', 'Thêm bàn trùng mã', r.status === 409, `${r.status} ${r.data.message}`);

    // ===== 7. Thống kê =====
    const from = new Date(Date.now() - 10 * 86400000).toLocaleDateString('sv-SE');
    const to = new Date().toLocaleDateString('sv-SE');
    r = await call('GET', `/api/stats/overview?from=${from}&to=${to}&group_by=date`, null, staff);
    const sum = r.data.rows?.reduce((s, x) => s + x.total_bookings, 0);
    check('TC39', 'Thống kê', 'Thống kê theo ngày: tổng các dòng = tổng chung', r.status === 200 && sum === r.data.totals.total_bookings, `${r.data.rows?.length} ngày, ${sum} lượt, ${r.data.totals?.arrived_guests} khách đến, ${r.data.totals?.cancelled} huỷ`);
    r = await call('GET', `/api/stats/overview?from=${from}&to=${to}&group_by=slot`, null, staff);
    check('TC40', 'Thống kê', 'Thống kê theo khung giờ', r.status === 200 && r.data.rows.length >= 1, r.data.rows?.map((x) => `${x.group_key}:${x.total_bookings}`).join(', '));
    r = await call('GET', `/api/stats/top-dishes?from=${from}&to=${to}&limit=5`, null, staff);
    check('TC41', 'Thống kê', 'Top món đặt trước (phiếu hoàn thành), sắp giảm dần', r.status === 200 && r.data.every((x, i, a) => i === 0 || a[i - 1].total_quantity >= x.total_quantity), r.data.map((x) => `${x.name}(${x.total_quantity})`).join(', '));
    r = await call('GET', `/api/stats/overview?from=${to}&to=${from}`, null, staff);
    check('TC42', 'Thống kê', 'Khoảng ngày thống kê không hợp lệ', r.status === 400, `${r.status} ${r.data.message}`);

    // ===== 8. Đăng xuất, khoá tài khoản =====
    r = await call('POST', '/api/auth/logout', null, newTok);
    const after = await call('GET', '/api/auth/me', null, newTok);
    check('TC43', 'Xác thực', 'Sau đăng xuất, token cũ không dùng được nữa', r.status === 200 && after.status === 401, `logout=${r.status}, gọi lại=${after.status} ${after.data.message}`);
    const users = (await call('GET', `/api/users?q=test${stamp}`, null, admin)).data;
    await call('PATCH', `/api/users/${users[0].id}`, { status: 'locked' }, admin);
    r = await call('POST', '/api/auth/login', { identifier: `test${stamp}`, password: 'Test@1234' });
    check('TC44', 'Phân quyền', 'Tài khoản bị khoá không đăng nhập được', r.status === 403, `${r.status} ${r.data.message}`);

    // Dọn dẹp món thử
    if (testDishId) await call('DELETE', `/api/dishes/${testDishId}`, null, staff);

    const pass = results.filter((x) => x.ok).length;
    console.log(`\nKết quả: ${pass}/${results.length} ca kiểm thử đạt`);
    fs.writeFileSync(__dirname + '/test-results.json', JSON.stringify(results, null, 2));
    process.exit(pass === results.length ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
