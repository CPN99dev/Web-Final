/**
 * Khởi tạo CSDL restaurant_booking + dữ liệu mẫu.
 * Chạy: npm run seed   (XOÁ và tạo lại toàn bộ bảng!)
 *
 * Tài khoản mẫu:
 *   admin  / Admin@123   (quản trị)
 *   staff  / Staff@123   (nhân viên)
 *   khach1 / Khach@123   (khách hàng) — tương tự khach2, khach3
 */
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const DB_NAME = process.env.DB_NAME || 'restaurant_booking';

const pad = (n) => String(n).padStart(2, '0');
const dayStr = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true,
        decimalNumbers: true,
        dateStrings: true
    });

    let schema = fs.readFileSync(path.join(__dirname, '..', 'Database dump', 'restaurant_booking_schema.sql'), 'utf8');
    schema = schema.replace(/restaurant_booking/g, DB_NAME);
    await conn.query(schema);
    await conn.query(`USE \`${DB_NAME}\``);
    console.log('✔ Đã tạo bảng');

    // --- Người dùng ---
    const users = [
        ['admin', 'admin@tablebook.vn', 'Admin@123', 'Quản trị hệ thống', '0901000001', 'admin'],
        ['staff', 'staff@tablebook.vn', 'Staff@123', 'Trần Thu Hà', '0901000002', 'staff'],
        ['staff2', 'staff2@tablebook.vn', 'Staff@123', 'Lê Minh Quân', '0901000003', 'staff'],
        ['khach1', 'khach1@gmail.com', 'Khach@123', 'Nguyễn Văn An', '0912345678', 'customer'],
        ['khach2', 'khach2@gmail.com', 'Khach@123', 'Phạm Thị Bình', '0987654321', 'customer'],
        ['khach3', 'khach3@gmail.com', 'Khach@123', 'Hoàng Đức Cường', '0934567890', 'customer']
    ];
    for (const u of users) {
        await conn.query('INSERT INTO users (username, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            [u[0], u[1], await bcrypt.hash(u[2], 10), u[3], u[4], u[5]]);
    }

    // --- Danh mục & món ---
    const cats = [
        ['Khai vị', 'Món nhẹ mở đầu bữa ăn'],
        ['Món chính', 'Các món ăn chính đặc trưng'],
        ['Lẩu', 'Lẩu dùng cho nhóm 2–6 người'],
        ['Hải sản', 'Hải sản tươi chế biến theo yêu cầu'],
        ['Tráng miệng', 'Món ngọt sau bữa ăn'],
        ['Đồ uống', 'Nước ép, trà, cà phê']
    ];
    for (let i = 0; i < cats.length; i++) {
        await conn.query('INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)', [cats[i][0], cats[i][1], i + 1]);
    }
    const dishes = [
        [1, 'Gỏi cuốn tôm thịt', 'Bánh tráng cuốn tôm, thịt ba chỉ, bún, rau thơm, chấm tương đậu', 65000],
        [1, 'Chả giò hải sản', 'Chả giò giòn nhân tôm mực, ăn kèm rau sống', 85000],
        [1, 'Nộm ngó sen tôm thịt', 'Ngó sen giòn trộn chua ngọt, tôm, thịt, lạc rang', 95000],
        [1, 'Súp cua trứng bắc thảo', 'Súp sánh mịn với thịt cua và trứng bắc thảo', 75000],
        [2, 'Bò lúc lắc khoai tây', 'Thăn bò Úc xào lửa lớn, khoai tây chiên', 189000],
        [2, 'Gà nướng mật ong', 'Nửa con gà ta nướng mật ong lá chanh', 220000],
        [2, 'Sườn non rim mắm', 'Sườn non rim nước mắm tỏi ớt', 165000],
        [2, 'Cơm chiên Dương Châu', 'Cơm chiên trứng, lạp xưởng, tôm, rau củ', 95000],
        [2, 'Cá kho tộ', 'Cá basa kho tộ đất kiểu Nam Bộ', 145000],
        [3, 'Lẩu Thái hải sản', 'Nước lẩu chua cay, tôm, mực, nghêu, nấm', 450000],
        [3, 'Lẩu gà lá é', 'Gà ta nấu lá é Phú Yên, kèm bún', 390000],
        [3, 'Lẩu nấm chay', 'Nấm tổng hợp, đậu hũ, rau củ', 320000],
        [4, 'Tôm sú nướng muối ớt', 'Tôm sú loại 1 nướng than hoa (500g)', 350000],
        [4, 'Mực hấp gừng', 'Mực ống tươi hấp gừng hành', 210000],
        [4, 'Nghêu hấp sả', 'Nghêu Bến Tre hấp sả ớt', 120000],
        [5, 'Chè khúc bạch', 'Khúc bạch hạnh nhân, nhãn, vải', 45000],
        [5, 'Bánh flan caramel', 'Flan trứng sữa mềm mịn', 35000],
        [5, 'Kem dừa', 'Kem dừa trong trái dừa tươi', 55000],
        [6, 'Trà đào cam sả', 'Trà đào, cam vàng, sả tươi', 49000],
        [6, 'Nước ép dưa hấu', 'Ép tươi, không đường', 45000],
        [6, 'Cà phê sữa đá', 'Cà phê phin truyền thống', 35000],
        [6, 'Bia Hà Nội', 'Chai 450ml', 25000]
    ];
    for (const d of dishes) {
        await conn.query('INSERT INTO dishes (category_id, name, description, price, status) VALUES (?, ?, ?, ?, ?)',
            [d[0], d[1], d[2], d[3], 'available']);
    }
    await conn.query("UPDATE dishes SET status = 'unavailable' WHERE name = 'Lẩu gà lá é'");

    // --- Khu vực & bàn ---
    const areas = [
        ['Sảnh chính', 'Tầng 1, gần quầy bar'],
        ['Sân vườn', 'Ngoài trời, có mái che'],
        ['Phòng VIP', 'Phòng riêng, có điều hoà và karaoke'],
        ['Tầng 2', 'Không gian yên tĩnh, view phố']
    ];
    for (const a of areas) await conn.query('INSERT INTO areas (name, description) VALUES (?, ?)', a);
    const tables = [
        ['A01', 1, 2], ['A02', 1, 2], ['A03', 1, 4], ['A04', 1, 4], ['A05', 1, 6],
        ['B01', 2, 4], ['B02', 2, 4], ['B03', 2, 8],
        ['V01', 3, 10], ['V02', 3, 12],
        ['T01', 4, 2], ['T02', 4, 4], ['T03', 4, 6], ['T04', 4, 4]
    ];
    for (const t of tables) await conn.query('INSERT INTO dining_tables (code, area_id, capacity) VALUES (?, ?, ?)', t);
    await conn.query("UPDATE dining_tables SET status = 'suspended', note = 'Đang sửa ghế' WHERE code = 'T04'");

    // --- Khung phục vụ: 10 ngày trước đến 14 ngày sau ---
    const templates = [['11:00', '13:00', 'Trưa'], ['17:00', '19:00', 'Tối sớm'], ['19:00', '21:00', 'Tối muộn']];
    const slotIds = {}; // `${offset}-${idx}` -> id
    for (let off = -10; off <= 14; off++) {
        for (let i = 0; i < templates.length; i++) {
            const [st, en, label] = templates[i];
            const [r] = await conn.query('INSERT INTO service_slots (service_date, start_time, end_time, label) VALUES (?, ?, ?, ?)',
                [dayStr(off), st, en, label]);
            slotIds[`${off}-${i}`] = r.insertId;
        }
    }

    // --- Phiếu đặt mẫu ---
    const [dishRows] = await conn.query("SELECT id, name, price FROM dishes WHERE status = 'available'");
    const [tableRows] = await conn.query("SELECT id, capacity FROM dining_tables WHERE status = 'active'");
    const customers = [[4, 'Nguyễn Văn An', '0912345678'], [5, 'Phạm Thị Bình', '0987654321'], [6, 'Hoàng Đức Cường', '0934567890']];
    let seq = 0;
    const rnd = (n) => Math.floor(Math.random() * n);
    const used = new Set();
    async function addRes(off, slotIdx, status) {
        const slotId = slotIds[`${off}-${slotIdx}`];
        let table;
        for (let tries = 0; tries < 20; tries++) {
            const t = tableRows[rnd(tableRows.length)];
            if (!used.has(`${t.id}-${slotId}`)) { table = t; break; }
        }
        if (!table) return;
        used.add(`${table.id}-${slotId}`);
        const c = customers[rnd(customers.length)];
        const guests = Math.max(1, table.capacity - rnd(2));
        const picks = [...dishRows].sort(() => Math.random() - 0.5).slice(0, rnd(4));
        let total = 0;
        const lines = picks.map((d) => { const q = 1 + rnd(3); total += d.price * q; return [d.id, d.name, d.price, q, d.price * q]; });
        seq++;
        const d = new Date(); d.setDate(d.getDate() + off);
        const code = `DB${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}${String(seq).padStart(4, '0')}`;
        const [r] = await conn.query(
            `INSERT INTO reservations (code, customer_id, table_id, slot_id, guest_count, contact_name, contact_phone, note, status, total_amount,
                                       cancelled_at, cancel_reason, cancelled_by, handled_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [code, c[0], table.id, slotId, guests, c[1], c[2], rnd(3) === 0 ? 'Có trẻ nhỏ, cần ghế em bé' : null, status, total,
                status === 'cancelled' ? `${dayStr(off - 1)} 10:00:00` : null,
                status === 'cancelled' ? 'Thay đổi kế hoạch' : null,
                status === 'cancelled' ? c[0] : null,
                ['arrived', 'completed', 'no_show'].includes(status) ? 2 : null]);
        if (lines.length) {
            await conn.query('INSERT INTO reservation_items (reservation_id, dish_id, dish_name, unit_price, quantity, subtotal) VALUES ?',
                [lines.map((l) => [r.insertId, ...l])]);
        }
    }
    // Quá khứ: chủ yếu hoàn thành, một số huỷ / không đến
    for (let off = -10; off <= -1; off++) {
        for (let s = 0; s < 3; s++) {
            const n = 1 + rnd(4);
            for (let k = 0; k < n; k++) {
                const x = Math.random();
                await addRes(off, s, x < 0.68 ? 'completed' : x < 0.85 ? 'cancelled' : 'no_show');
            }
        }
    }
    // Tương lai: đã đặt, một ít đã huỷ
    for (let off = 1; off <= 7; off++) {
        for (let s = 0; s < 3; s++) {
            const n = rnd(3);
            for (let k = 0; k < n; k++) await addRes(off, s, Math.random() < 0.85 ? 'booked' : 'cancelled');
        }
    }
    // Hôm nay: các khung buổi tối còn "Đã đặt", để demo ghi nhận đến/không đến
    for (let k = 0; k < 3; k++) await addRes(0, 1, 'booked');
    for (let k = 0; k < 2; k++) await addRes(0, 2, 'booked');

    const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM reservations');
    console.log(`✔ Đã tạo dữ liệu mẫu: ${users.length} tài khoản, ${dishes.length} món, ${tables.length} bàn, ${n} phiếu đặt`);
    await conn.end();
}

main().catch((e) => {
    console.error('✘ Seed thất bại:', e.message);
    process.exit(1);
});
