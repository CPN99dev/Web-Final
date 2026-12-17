/**
 * TableBook — REST API cho website quản lý nhà hàng và đặt bàn trực tuyến
 * Công nghệ: Node.js + Express 5 + MySQL (mysql2/promise)
 * Xác thực: mật khẩu băm bcrypt, token JWT có jti lưu ở bảng user_sessions
 *           (đăng xuất = xoá phiên phía server, token cũ không dùng lại được).
 */
require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_only_secret_change_me';
const JWT_EXPIRES_HOURS = Number(process.env.JWT_EXPIRES_HOURS) || 8;
const CANCEL_BEFORE_MINUTES = Number(process.env.CANCEL_BEFORE_MINUTES ?? 60);
const MAX_GUESTS = 30;

app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '1mb' }));

// 1. Kết nối MySQL Pool
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'redtalk789',
    database: process.env.DB_NAME || 'restaurant_booking',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true, // DECIMAL trả về kiểu number
    dateStrings: true // DATE/DATETIME trả về dạng chuỗi, tránh lệch múi giờ
});

// 2. Thư mục upload ảnh món ăn
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadDir),
        filename: (req, file, cb) => {
            const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
            cb(null, 'dish-' + unique + path.extname(file.originalname).toLowerCase());
        }
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ok = /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype);
        cb(ok ? null : new HttpError(400, 'Chỉ chấp nhận ảnh JPG, PNG, WEBP hoặc GIF'), ok);
    }
});

/* ========================================================
   TIỆN ÍCH: lỗi HTTP, kiểm tra dữ liệu đầu vào
======================================================== */
class HttpError extends Error {
    constructor(status, message, errors) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

// Gom lỗi theo từng trường; ném 400 nếu có lỗi
function validate(rules) {
    const errors = {};
    for (const [field, check] of Object.entries(rules)) {
        const msg = check();
        if (msg) errors[field] = msg;
    }
    if (Object.keys(errors).length) {
        throw new HttpError(400, Object.values(errors)[0], errors);
    }
}

const str = (v) => (typeof v === 'string' ? v.trim() : v === undefined || v === null ? '' : String(v).trim());
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPhone = (v) => /^(0|\+84)\d{9,10}$/.test(v);
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00'));
const isTime = (v) => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(v);
const isPosInt = (v) => Number.isInteger(Number(v)) && Number(v) > 0;
const passwordProblem = (p) => {
    if (!p) return 'Vui lòng nhập mật khẩu';
    if (p.length < 8) return 'Mật khẩu tối thiểu 8 ký tự';
    if (!/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p)) return 'Mật khẩu phải có chữ thường, chữ hoa và chữ số';
    return null;
};
const toId = (v, label = 'ID') => {
    if (!isPosInt(v)) throw new HttpError(400, `${label} không hợp lệ`);
    return Number(v);
};

function publicUser(u) {
    return {
        id: u.id, username: u.username, email: u.email, full_name: u.full_name,
        phone: u.phone, role: u.role, status: u.status, created_at: u.created_at
    };
}

/* ========================================================
   MIDDLEWARE XÁC THỰC & PHÂN QUYỀN
======================================================== */
async function readUserFromToken(req) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return null;
    let payload;
    try {
        payload = jwt.verify(token, JWT_SECRET);
    } catch {
        throw new HttpError(401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn, vui lòng đăng nhập lại');
    }
    const [rows] = await db.query(
        `SELECT u.* FROM user_sessions s JOIN users u ON u.id = s.user_id
         WHERE s.jti = ? AND s.expires_at > NOW()`, [payload.jti]);
    if (!rows.length) throw new HttpError(401, 'Phiên đăng nhập đã kết thúc, vui lòng đăng nhập lại');
    if (rows[0].status === 'locked') throw new HttpError(403, 'Tài khoản đã bị khoá');
    return { ...publicUser(rows[0]), jti: payload.jti };
}

// Bắt buộc đăng nhập
const auth = async (req, res, next) => {
    const user = await readUserFromToken(req);
    if (!user) throw new HttpError(401, 'Bạn cần đăng nhập để thực hiện chức năng này');
    req.user = user;
    next();
};

// Đăng nhập không bắt buộc (khách vãng lai vẫn xem được thực đơn)
const optionalAuth = async (req, res, next) => {
    try { req.user = await readUserFromToken(req); } catch { req.user = null; }
    next();
};

// Chỉ cho phép một số vai trò
const allow = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        throw new HttpError(403, 'Bạn không có quyền thực hiện thao tác này');
    }
    next();
};
const STAFF = ['staff', 'admin'];
const isStaff = (u) => !!u && STAFF.includes(u.role);

async function createSession(user) {
    const jti = crypto.randomUUID();
    const expires = new Date(Date.now() + JWT_EXPIRES_HOURS * 3600 * 1000);
    await db.query('INSERT INTO user_sessions (jti, user_id, expires_at) VALUES (?, ?, ?)', [jti, user.id, expires]);
    // Dọn các phiên đã hết hạn
    db.query('DELETE FROM user_sessions WHERE expires_at < NOW()').catch(() => {});
    return jwt.sign({ sub: user.id, role: user.role, jti }, JWT_SECRET, { expiresIn: `${JWT_EXPIRES_HOURS}h` });
}

/* ========================================================
   AUTH APIS: đăng ký / đăng nhập / đăng xuất
======================================================== */
app.get('/api/health', async (req, res) => {
    await db.query('SELECT 1');
    res.json({ status: 'ok' });
});

app.post('/api/auth/register', async (req, res) => {
    const username = str(req.body.username);
    const email = str(req.body.email).toLowerCase();
    const full_name = str(req.body.full_name);
    const phone = str(req.body.phone);
    const password = req.body.password || '';

    validate({
        username: () => (!username ? 'Vui lòng nhập tên đăng nhập'
            : !/^[a-zA-Z0-9_]{3,30}$/.test(username) ? 'Tên đăng nhập 3–30 ký tự, chỉ gồm chữ, số và dấu _' : null),
        email: () => (!email ? 'Vui lòng nhập email' : !isEmail(email) ? 'Email không đúng định dạng' : null),
        full_name: () => (!full_name ? 'Vui lòng nhập họ tên' : full_name.length > 100 ? 'Họ tên quá dài' : null),
        phone: () => (!phone ? 'Vui lòng nhập số điện thoại' : !isPhone(phone) ? 'Số điện thoại không hợp lệ (VD: 0912345678)' : null),
        password: () => passwordProblem(password)
    });

    const [dup] = await db.query('SELECT username, email FROM users WHERE username = ? OR email = ?', [username, email]);
    if (dup.length) {
        const errors = {};
        if (dup.some((d) => d.username.toLowerCase() === username.toLowerCase())) errors.username = 'Tên đăng nhập đã được sử dụng';
        if (dup.some((d) => d.email === email)) errors.email = 'Email đã được sử dụng';
        throw new HttpError(409, Object.values(errors)[0], errors);
    }

    const hash = await bcrypt.hash(password, 10);
    // Tài khoản tự đăng ký luôn là khách hàng (role = customer)
    const [r] = await db.query(
        `INSERT INTO users (username, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, 'customer')`,
        [username, email, hash, full_name, phone]);
    res.status(201).json({ message: 'Đăng ký thành công! Vui lòng đăng nhập.', userId: r.insertId });
});

app.post('/api/auth/login', async (req, res) => {
    const identifier = str(req.body.identifier || req.body.username || req.body.email);
    const password = req.body.password || '';
    validate({
        identifier: () => (!identifier ? 'Vui lòng nhập tên đăng nhập hoặc email' : null),
        password: () => (!password ? 'Vui lòng nhập mật khẩu' : null)
    });
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? OR email = ?', [identifier, identifier.toLowerCase()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        throw new HttpError(401, 'Tên đăng nhập hoặc mật khẩu không chính xác');
    }
    if (user.status === 'locked') throw new HttpError(403, 'Tài khoản của bạn đã bị khoá, vui lòng liên hệ nhà hàng');
    const token = await createSession(user);
    res.json({ message: 'Đăng nhập thành công', token, user: publicUser(user) });
});

app.post('/api/auth/logout', auth, async (req, res) => {
    await db.query('DELETE FROM user_sessions WHERE jti = ?', [req.user.jti]);
    res.json({ message: 'Đã đăng xuất' });
});

app.get('/api/auth/me', auth, async (req, res) => {
    const { jti, ...user } = req.user;
    res.json({ user });
});

/* ========================================================
   HỒ SƠ CÁ NHÂN (mọi vai trò)
======================================================== */
app.put('/api/profile', auth, async (req, res) => {
    const full_name = str(req.body.full_name);
    const phone = str(req.body.phone);
    const email = str(req.body.email).toLowerCase();
    validate({
        full_name: () => (!full_name ? 'Vui lòng nhập họ tên' : null),
        phone: () => (!phone ? 'Vui lòng nhập số điện thoại' : !isPhone(phone) ? 'Số điện thoại không hợp lệ' : null),
        email: () => (!email ? 'Vui lòng nhập email' : !isEmail(email) ? 'Email không đúng định dạng' : null)
    });
    const [dup] = await db.query('SELECT id FROM users WHERE email = ? AND id <> ?', [email, req.user.id]);
    if (dup.length) throw new HttpError(409, 'Email đã được tài khoản khác sử dụng', { email: 'Email đã được sử dụng' });
    await db.query('UPDATE users SET full_name = ?, phone = ?, email = ? WHERE id = ?', [full_name, phone, email, req.user.id]);
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ message: 'Đã cập nhật thông tin liên hệ', user: publicUser(rows[0]) });
});

app.put('/api/profile/password', auth, async (req, res) => {
    const { current_password = '', new_password = '' } = req.body;
    validate({
        current_password: () => (!current_password ? 'Vui lòng nhập mật khẩu hiện tại' : null),
        new_password: () => passwordProblem(new_password) ||
            (new_password === current_password ? 'Mật khẩu mới phải khác mật khẩu hiện tại' : null)
    });
    const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!(await bcrypt.compare(current_password, rows[0].password_hash))) {
        throw new HttpError(400, 'Mật khẩu hiện tại không đúng', { current_password: 'Mật khẩu hiện tại không đúng' });
    }
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(new_password, 10), req.user.id]);
    // Đăng xuất mọi phiên khác
    await db.query('DELETE FROM user_sessions WHERE user_id = ? AND jti <> ?', [req.user.id, req.user.jti]);
    res.json({ message: 'Đổi mật khẩu thành công' });
});

/* ========================================================
   DANH MỤC MÓN
======================================================== */
app.get('/api/categories', async (req, res) => {
    const [rows] = await db.query(
        `SELECT c.*, COUNT(d.id) AS dish_count FROM categories c
         LEFT JOIN dishes d ON d.category_id = c.id
         GROUP BY c.id ORDER BY c.sort_order, c.name`);
    res.json(rows);
});

function readCategory(body) {
    const name = str(body.name);
    const description = str(body.description) || null;
    const sort_order = body.sort_order === undefined || body.sort_order === '' ? 0 : Number(body.sort_order);
    validate({
        name: () => (!name ? 'Vui lòng nhập tên danh mục' : name.length > 100 ? 'Tên danh mục tối đa 100 ký tự' : null),
        sort_order: () => (!Number.isInteger(sort_order) ? 'Thứ tự hiển thị phải là số nguyên' : null)
    });
    return { name, description, sort_order };
}

app.post('/api/categories', auth, allow(...STAFF), async (req, res) => {
    const c = readCategory(req.body);
    try {
        const [r] = await db.query('INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)', [c.name, c.description, c.sort_order]);
        res.status(201).json({ message: 'Đã thêm danh mục', id: r.insertId });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Tên danh mục đã tồn tại', { name: 'Tên danh mục đã tồn tại' });
        throw e;
    }
});

app.put('/api/categories/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const c = readCategory(req.body);
    try {
        const [r] = await db.query('UPDATE categories SET name = ?, description = ?, sort_order = ? WHERE id = ?', [c.name, c.description, c.sort_order, id]);
        if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy danh mục');
        res.json({ message: 'Đã cập nhật danh mục' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Tên danh mục đã tồn tại', { name: 'Tên danh mục đã tồn tại' });
        throw e;
    }
});

app.delete('/api/categories/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM dishes WHERE category_id = ?', [id]);
    if (n > 0) throw new HttpError(409, `Danh mục đang có ${n} món, hãy chuyển hoặc xoá các món trước`);
    const [r] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy danh mục');
    res.json({ message: 'Đã xoá danh mục' });
});

/* ========================================================
   MÓN ĂN — tra cứu theo danh mục, tên món, khoảng giá
======================================================== */
app.get('/api/dishes', async (req, res) => {
    const where = [];
    const params = [];
    const { category_id, q, min_price, max_price, status } = req.query;
    if (category_id) { where.push('d.category_id = ?'); params.push(toId(category_id, 'Danh mục')); }
    if (q && str(q)) { where.push('d.name LIKE ?'); params.push(`%${str(q)}%`); }
    const min = min_price === undefined || min_price === '' ? null : Number(min_price);
    const max = max_price === undefined || max_price === '' ? null : Number(max_price);
    if ((min !== null && (Number.isNaN(min) || min < 0)) || (max !== null && (Number.isNaN(max) || max < 0))) {
        throw new HttpError(400, 'Khoảng giá phải là số không âm');
    }
    if (min !== null && max !== null && min > max) throw new HttpError(400, 'Giá tối thiểu không được lớn hơn giá tối đa');
    if (min !== null) { where.push('d.price >= ?'); params.push(min); }
    if (max !== null) { where.push('d.price <= ?'); params.push(max); }
    if (status === 'available' || status === 'unavailable') { where.push('d.status = ?'); params.push(status); }

    const [rows] = await db.query(
        `SELECT d.*, c.name AS category_name FROM dishes d
         JOIN categories c ON c.id = d.category_id
         ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
         ORDER BY c.sort_order, c.name, d.name`, params);
    res.json(rows);
});

app.get('/api/dishes/:id', async (req, res) => {
    const [rows] = await db.query(
        `SELECT d.*, c.name AS category_name FROM dishes d JOIN categories c ON c.id = d.category_id WHERE d.id = ?`,
        [toId(req.params.id)]);
    if (!rows.length) throw new HttpError(404, 'Không tìm thấy món ăn');
    res.json(rows[0]);
});

async function readDish(body) {
    const name = str(body.name);
    const description = str(body.description) || null;
    const price = Number(body.price);
    const category_id = Number(body.category_id);
    const image_url = str(body.image_url) || null;
    const status = body.status || 'available';
    validate({
        name: () => (!name ? 'Vui lòng nhập tên món' : name.length > 150 ? 'Tên món tối đa 150 ký tự' : null),
        price: () => (body.price === undefined || body.price === '' ? 'Vui lòng nhập giá'
            : !Number.isFinite(price) || price < 0 ? 'Giá phải là số không âm'
            : price > 100000000 ? 'Giá quá lớn' : null),
        category_id: () => (!isPosInt(category_id) ? 'Vui lòng chọn danh mục' : null),
        status: () => (!['available', 'unavailable'].includes(status) ? 'Trạng thái phục vụ không hợp lệ' : null)
    });
    const [cat] = await db.query('SELECT id FROM categories WHERE id = ?', [category_id]);
    if (!cat.length) throw new HttpError(400, 'Danh mục không tồn tại', { category_id: 'Danh mục không tồn tại' });
    return { name, description, price: Math.round(price), category_id, image_url, status };
}

app.post('/api/dishes', auth, allow(...STAFF), async (req, res) => {
    const d = await readDish(req.body);
    const [r] = await db.query(
        'INSERT INTO dishes (category_id, name, description, price, image_url, status) VALUES (?, ?, ?, ?, ?, ?)',
        [d.category_id, d.name, d.description, d.price, d.image_url, d.status]);
    res.status(201).json({ message: 'Đã thêm món ăn', id: r.insertId });
});

app.put('/api/dishes/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const d = await readDish(req.body);
    const [r] = await db.query(
        'UPDATE dishes SET category_id = ?, name = ?, description = ?, price = ?, image_url = ?, status = ? WHERE id = ?',
        [d.category_id, d.name, d.description, d.price, d.image_url, d.status, id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy món ăn');
    res.json({ message: 'Đã cập nhật món ăn' });
});

app.patch('/api/dishes/:id/status', auth, allow(...STAFF), async (req, res) => {
    const { status } = req.body;
    if (!['available', 'unavailable'].includes(status)) throw new HttpError(400, 'Trạng thái phục vụ không hợp lệ');
    const [r] = await db.query('UPDATE dishes SET status = ? WHERE id = ?', [status, toId(req.params.id)]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy món ăn');
    res.json({ message: status === 'available' ? 'Món đã mở bán lại' : 'Món đã tạm ngừng phục vụ' });
});

app.delete('/api/dishes/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM reservation_items WHERE dish_id = ?', [id]);
    if (n > 0) throw new HttpError(409, 'Món đã có trong phiếu đặt nên không thể xoá; hãy chuyển sang "Tạm ngừng phục vụ"');
    const [r] = await db.query('DELETE FROM dishes WHERE id = ?', [id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy món ăn');
    res.json({ message: 'Đã xoá món ăn' });
});

app.post('/api/uploads/dish-image', auth, allow(...STAFF), upload.single('image'), (req, res) => {
    if (!req.file) throw new HttpError(400, 'Chưa chọn ảnh');
    res.status(201).json({ message: 'Tải ảnh thành công', url: `/uploads/${req.file.filename}` });
});

/* ========================================================
   KHU VỰC & BÀN
======================================================== */
app.get('/api/areas', async (req, res) => {
    const [rows] = await db.query(
        `SELECT a.*, COUNT(t.id) AS table_count FROM areas a
         LEFT JOIN dining_tables t ON t.area_id = a.id GROUP BY a.id ORDER BY a.id`);
    res.json(rows);
});

app.post('/api/areas', auth, allow(...STAFF), async (req, res) => {
    const name = str(req.body.name);
    validate({ name: () => (!name ? 'Vui lòng nhập tên khu vực' : null) });
    try {
        const [r] = await db.query('INSERT INTO areas (name, description) VALUES (?, ?)', [name, str(req.body.description) || null]);
        res.status(201).json({ message: 'Đã thêm khu vực', id: r.insertId });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Tên khu vực đã tồn tại', { name: 'Tên khu vực đã tồn tại' });
        throw e;
    }
});

app.put('/api/areas/:id', auth, allow(...STAFF), async (req, res) => {
    const name = str(req.body.name);
    validate({ name: () => (!name ? 'Vui lòng nhập tên khu vực' : null) });
    try {
        const [r] = await db.query('UPDATE areas SET name = ?, description = ? WHERE id = ?', [name, str(req.body.description) || null, toId(req.params.id)]);
        if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy khu vực');
        res.json({ message: 'Đã cập nhật khu vực' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Tên khu vực đã tồn tại', { name: 'Tên khu vực đã tồn tại' });
        throw e;
    }
});

app.delete('/api/areas/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM dining_tables WHERE area_id = ?', [id]);
    if (n > 0) throw new HttpError(409, `Khu vực đang có ${n} bàn, không thể xoá`);
    const [r] = await db.query('DELETE FROM areas WHERE id = ?', [id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy khu vực');
    res.json({ message: 'Đã xoá khu vực' });
});

app.get('/api/tables', auth, allow(...STAFF), async (req, res) => {
    const where = [];
    const params = [];
    if (req.query.area_id) { where.push('t.area_id = ?'); params.push(toId(req.query.area_id, 'Khu vực')); }
    if (['active', 'suspended'].includes(req.query.status)) { where.push('t.status = ?'); params.push(req.query.status); }
    const [rows] = await db.query(
        `SELECT t.*, a.name AS area_name,
                (SELECT COUNT(*) FROM reservations r JOIN service_slots s ON s.id = r.slot_id
                 WHERE r.table_id = t.id AND r.status = 'booked' AND s.service_date >= CURDATE()) AS upcoming_bookings
         FROM dining_tables t JOIN areas a ON a.id = t.area_id
         ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
         ORDER BY a.id, t.code`, params);
    res.json(rows);
});

async function readTable(body) {
    const code = str(body.code).toUpperCase();
    const area_id = Number(body.area_id);
    const capacity = Number(body.capacity);
    const status = body.status || 'active';
    validate({
        code: () => (!code ? 'Vui lòng nhập mã bàn' : !/^[A-Z0-9-]{1,20}$/.test(code) ? 'Mã bàn chỉ gồm chữ, số, dấu - (tối đa 20)' : null),
        area_id: () => (!isPosInt(area_id) ? 'Vui lòng chọn khu vực' : null),
        capacity: () => (!Number.isInteger(capacity) || capacity < 1 || capacity > 50 ? 'Sức chứa phải từ 1 đến 50 người' : null),
        status: () => (!['active', 'suspended'].includes(status) ? 'Trạng thái không hợp lệ' : null)
    });
    const [a] = await db.query('SELECT id FROM areas WHERE id = ?', [area_id]);
    if (!a.length) throw new HttpError(400, 'Khu vực không tồn tại', { area_id: 'Khu vực không tồn tại' });
    return { code, area_id, capacity, status, note: str(body.note) || null };
}

app.post('/api/tables', auth, allow(...STAFF), async (req, res) => {
    const t = await readTable(req.body);
    try {
        const [r] = await db.query('INSERT INTO dining_tables (code, area_id, capacity, status, note) VALUES (?, ?, ?, ?, ?)',
            [t.code, t.area_id, t.capacity, t.status, t.note]);
        res.status(201).json({ message: 'Đã thêm bàn', id: r.insertId });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Mã bàn đã tồn tại', { code: 'Mã bàn đã tồn tại' });
        throw e;
    }
});

app.put('/api/tables/:id', auth, allow(...STAFF), async (req, res) => {
    const t = await readTable(req.body);
    try {
        const [r] = await db.query('UPDATE dining_tables SET code = ?, area_id = ?, capacity = ?, status = ?, note = ? WHERE id = ?',
            [t.code, t.area_id, t.capacity, t.status, t.note, toId(req.params.id)]);
        if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy bàn');
        res.json({ message: 'Đã cập nhật bàn' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Mã bàn đã tồn tại', { code: 'Mã bàn đã tồn tại' });
        throw e;
    }
});

app.patch('/api/tables/:id/status', auth, allow(...STAFF), async (req, res) => {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) throw new HttpError(400, 'Trạng thái không hợp lệ');
    const [r] = await db.query('UPDATE dining_tables SET status = ? WHERE id = ?', [status, toId(req.params.id)]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy bàn');
    res.json({ message: status === 'active' ? 'Bàn đã hoạt động trở lại' : 'Bàn đã tạm ngừng phục vụ (không còn trong danh sách có thể đặt)' });
});

app.delete('/api/tables/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM reservations WHERE table_id = ?', [id]);
    if (n > 0) throw new HttpError(409, 'Bàn đã có lịch sử đặt nên không thể xoá; hãy chuyển sang "Tạm ngừng"');
    const [r] = await db.query('DELETE FROM dining_tables WHERE id = ?', [id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy bàn');
    res.json({ message: 'Đã xoá bàn' });
});

/* ========================================================
   KHUNG PHỤC VỤ THEO NGÀY
======================================================== */
app.get('/api/slots', optionalAuth, async (req, res) => {
    const staff = isStaff(req.user);
    const { date, from, to } = req.query;
    const where = [];
    const params = [];
    if (date) {
        if (!isDate(date)) throw new HttpError(400, 'Ngày không hợp lệ');
        where.push('s.service_date = ?'); params.push(date);
    } else {
        const f = from || new Date().toISOString().slice(0, 10);
        if (!isDate(f) || (to && !isDate(to))) throw new HttpError(400, 'Khoảng ngày không hợp lệ');
        where.push('s.service_date >= ?'); params.push(f);
        if (to) { where.push('s.service_date <= ?'); params.push(to); }
    }
    // Khách chỉ thấy khung đang mở và chưa bắt đầu
    if (!staff) where.push('s.is_active = 1 AND TIMESTAMP(s.service_date, s.start_time) > NOW()');
    const [rows] = await db.query(
        `SELECT s.*,
                (SELECT COUNT(*) FROM reservations r WHERE r.slot_id = s.id AND r.status <> 'cancelled') AS booked_count,
                TIMESTAMP(s.service_date, s.start_time) <= NOW() AS is_past
         FROM service_slots s WHERE ${where.join(' AND ')}
         ORDER BY s.service_date, s.start_time LIMIT 500`, params);
    res.json(rows);
});

function readSlot(body) {
    const service_date = str(body.service_date);
    const start_time = str(body.start_time);
    const end_time = str(body.end_time);
    validate({
        service_date: () => (!isDate(service_date) ? 'Ngày phục vụ không hợp lệ' : null),
        start_time: () => (!isTime(start_time) ? 'Giờ bắt đầu không hợp lệ' : null),
        end_time: () => (!isTime(end_time) ? 'Giờ kết thúc không hợp lệ'
            : isTime(start_time) && end_time <= start_time ? 'Giờ kết thúc phải sau giờ bắt đầu' : null)
    });
    return { service_date, start_time, end_time, label: str(body.label) || null, is_active: body.is_active === false || body.is_active === 0 ? 0 : 1 };
}

// Kiểm tra trùng/chồng khung giờ trong cùng ngày
async function assertNoOverlap(conn, s, excludeId = 0) {
    const [rows] = await conn.query(
        `SELECT id, start_time, end_time FROM service_slots
         WHERE service_date = ? AND id <> ? AND start_time < ? AND end_time > ?`,
        [s.service_date, excludeId, s.end_time, s.start_time]);
    if (rows.length) {
        throw new HttpError(409, `Khung giờ bị chồng lấn với khung ${rows[0].start_time.slice(0, 5)}–${rows[0].end_time.slice(0, 5)} cùng ngày`);
    }
}

app.post('/api/slots', auth, allow(...STAFF), async (req, res) => {
    const s = readSlot(req.body);
    await assertNoOverlap(db, s);
    const [r] = await db.query('INSERT INTO service_slots (service_date, start_time, end_time, label, is_active) VALUES (?, ?, ?, ?, ?)',
        [s.service_date, s.start_time, s.end_time, s.label, s.is_active]);
    res.status(201).json({ message: 'Đã tạo khung phục vụ', id: r.insertId });
});

// Tạo hàng loạt khung giờ cho nhiều ngày theo mẫu; bỏ qua khung bị trùng
app.post('/api/slots/bulk', auth, allow(...STAFF), async (req, res) => {
    const { from_date, to_date, templates } = req.body;
    validate({
        from_date: () => (!isDate(from_date) ? 'Ngày bắt đầu không hợp lệ' : null),
        to_date: () => (!isDate(to_date) ? 'Ngày kết thúc không hợp lệ' : isDate(from_date) && to_date < from_date ? 'Ngày kết thúc phải sau ngày bắt đầu' : null),
        templates: () => (!Array.isArray(templates) || !templates.length ? 'Cần ít nhất một khung giờ mẫu' : null)
    });
    const days = (Date.parse(to_date) - Date.parse(from_date)) / 86400000 + 1;
    if (days > 62) throw new HttpError(400, 'Chỉ tạo tối đa 62 ngày mỗi lần');
    let created = 0, skipped = 0;
    for (let i = 0; i < days; i++) {
        const d = new Date(Date.parse(from_date + 'T00:00:00Z') + i * 86400000).toISOString().slice(0, 10);
        for (const t of templates) {
            const s = readSlot({ service_date: d, start_time: t.start_time, end_time: t.end_time, label: t.label });
            try {
                await assertNoOverlap(db, s);
                await db.query('INSERT INTO service_slots (service_date, start_time, end_time, label) VALUES (?, ?, ?, ?)',
                    [s.service_date, s.start_time, s.end_time, s.label]);
                created++;
            } catch (e) {
                if (e.status === 409 || e.code === 'ER_DUP_ENTRY') skipped++; else throw e;
            }
        }
    }
    res.status(201).json({ message: `Đã tạo ${created} khung giờ${skipped ? `, bỏ qua ${skipped} khung trùng` : ''}`, created, skipped });
});

app.put('/api/slots/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const s = readSlot(req.body);
    const [[cur]] = await db.query(
        `SELECT s.*, (SELECT COUNT(*) FROM reservations r WHERE r.slot_id = s.id AND r.status <> 'cancelled') AS n
         FROM service_slots s WHERE s.id = ?`, [id]);
    if (!cur) throw new HttpError(404, 'Không tìm thấy khung phục vụ');
    if (cur.n > 0 && (cur.service_date !== s.service_date || cur.start_time.slice(0, 5) !== s.start_time.slice(0, 5) || cur.end_time.slice(0, 5) !== s.end_time.slice(0, 5))) {
        throw new HttpError(409, 'Khung đã có phiếu đặt nên không thể đổi ngày/giờ (chỉ được đổi nhãn hoặc tạm đóng)');
    }
    await assertNoOverlap(db, s, id);
    await db.query('UPDATE service_slots SET service_date = ?, start_time = ?, end_time = ?, label = ?, is_active = ? WHERE id = ?',
        [s.service_date, s.start_time, s.end_time, s.label, s.is_active, id]);
    res.json({ message: 'Đã cập nhật khung phục vụ' });
});

app.patch('/api/slots/:id/active', auth, allow(...STAFF), async (req, res) => {
    const active = req.body.is_active ? 1 : 0;
    const [r] = await db.query('UPDATE service_slots SET is_active = ? WHERE id = ?', [active, toId(req.params.id)]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy khung phục vụ');
    res.json({ message: active ? 'Đã mở nhận đặt cho khung giờ' : 'Đã đóng nhận đặt cho khung giờ' });
});

app.delete('/api/slots/:id', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM reservations WHERE slot_id = ?', [id]);
    if (n > 0) throw new HttpError(409, 'Khung giờ đã có phiếu đặt, không thể xoá (có thể tạm đóng)');
    const [r] = await db.query('DELETE FROM service_slots WHERE id = ?', [id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy khung phục vụ');
    res.json({ message: 'Đã xoá khung phục vụ' });
});

/* ========================================================
   TÌM BÀN PHÙ HỢP
   - bàn đang hoạt động, đủ sức chứa, đúng khu vực (nếu chọn)
   - chưa có phiếu hiệu lực trong khung giờ đó
======================================================== */
async function loadBookableSlot(conn, slotId, lock = false) {
    const [rows] = await conn.query(
        `SELECT s.*, TIMESTAMP(s.service_date, s.start_time) > NOW() AS is_future
         FROM service_slots s WHERE s.id = ? ${lock ? 'FOR UPDATE' : ''}`, [slotId]);
    const slot = rows[0];
    if (!slot) throw new HttpError(404, 'Khung giờ không tồn tại');
    if (!slot.is_active) throw new HttpError(409, 'Khung giờ này đã ngừng nhận đặt bàn');
    if (!slot.is_future) throw new HttpError(409, 'Khung giờ này đã bắt đầu hoặc đã qua, vui lòng chọn khung khác');
    return slot;
}

app.get('/api/availability', async (req, res) => {
    const { slot_id, guests, area_id } = req.query;
    validate({
        slot_id: () => (!isPosInt(slot_id) ? 'Vui lòng chọn khung giờ' : null),
        guests: () => (!isPosInt(guests) ? 'Số người phải là số nguyên dương'
            : Number(guests) > MAX_GUESTS ? `Đặt trực tuyến tối đa ${MAX_GUESTS} người, vui lòng gọi nhà hàng` : null),
        area_id: () => (area_id && !isPosInt(area_id) ? 'Khu vực không hợp lệ' : null)
    });
    const slot = await loadBookableSlot(db, Number(slot_id));
    const params = [Number(slot_id), Number(guests)];
    let areaSql = '';
    if (area_id) { areaSql = 'AND t.area_id = ?'; params.push(Number(area_id)); }
    const [rows] = await db.query(
        `SELECT t.id, t.code, t.capacity, t.note, t.area_id, a.name AS area_name
         FROM dining_tables t JOIN areas a ON a.id = t.area_id
         WHERE t.status = 'active'
           AND NOT EXISTS (SELECT 1 FROM reservations r WHERE r.table_id = t.id AND r.slot_id = ? AND r.status <> 'cancelled')
           AND t.capacity >= ? ${areaSql}
         ORDER BY t.capacity, a.id, t.code`, params);
    res.json({ slot, tables: rows });
});

/* ========================================================
   PHIẾU ĐẶT BÀN
======================================================== */
function genCode() {
    const d = new Date();
    const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
    return `DB${ymd}${rand}`;
}

const RES_SELECT = `
    SELECT r.*, s.service_date, s.start_time, s.end_time, s.label AS slot_label,
           t.code AS table_code, t.capacity AS table_capacity, a.name AS area_name,
           u.username AS customer_username, u.full_name AS customer_name,
           TIMESTAMP(s.service_date, s.start_time) AS starts_at
    FROM reservations r
    JOIN service_slots s ON s.id = r.slot_id
    JOIN dining_tables t ON t.id = r.table_id
    JOIN areas a ON a.id = t.area_id
    JOIN users u ON u.id = r.customer_id`;

async function attachItems(list) {
    if (!list.length) return list;
    const [items] = await db.query('SELECT * FROM reservation_items WHERE reservation_id IN (?) ORDER BY id', [list.map((r) => r.id)]);
    for (const r of list) r.items = items.filter((i) => i.reservation_id === r.id);
    return list;
}

// Khách tạo phiếu đặt (giao dịch + khoá dòng để tránh đặt trùng)
app.post('/api/reservations', auth, allow('customer'), async (req, res) => {
    const b = req.body;
    const slot_id = Number(b.slot_id);
    const table_id = Number(b.table_id);
    const guest_count = Number(b.guest_count);
    const contact_name = str(b.contact_name);
    const contact_phone = str(b.contact_phone);
    const contact_email = str(b.contact_email).toLowerCase() || null;
    const note = str(b.note) || null;
    const items = Array.isArray(b.items) ? b.items : [];

    validate({
        slot_id: () => (!isPosInt(slot_id) ? 'Vui lòng chọn khung giờ' : null),
        table_id: () => (!isPosInt(table_id) ? 'Vui lòng chọn bàn' : null),
        guest_count: () => (!Number.isInteger(guest_count) || guest_count < 1 ? 'Số người phải là số nguyên dương'
            : guest_count > MAX_GUESTS ? `Tối đa ${MAX_GUESTS} người` : null),
        contact_name: () => (!contact_name ? 'Vui lòng nhập tên người liên hệ' : null),
        contact_phone: () => (!contact_phone ? 'Vui lòng nhập số điện thoại' : !isPhone(contact_phone) ? 'Số điện thoại không hợp lệ' : null),
        contact_email: () => (contact_email && !isEmail(contact_email) ? 'Email không đúng định dạng' : null),
        note: () => (note && note.length > 500 ? 'Ghi chú tối đa 500 ký tự' : null),
        items: () => {
            if (items.length > 50) return 'Quá nhiều món';
            for (const it of items) {
                if (!isPosInt(it.dish_id)) return 'Món ăn không hợp lệ';
                if (!Number.isInteger(Number(it.quantity)) || Number(it.quantity) < 1 || Number(it.quantity) > 99) return 'Số lượng mỗi món từ 1 đến 99';
            }
            if (new Set(items.map((i) => Number(i.dish_id))).size !== items.length) return 'Mỗi món chỉ chọn một lần';
            return null;
        }
    });

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        // Kiểm tra lại khung giờ & bàn ngay lúc xác nhận (khoá dòng bàn)
        const slot = await loadBookableSlot(conn, slot_id);
        const [[table]] = await conn.query('SELECT * FROM dining_tables WHERE id = ? FOR UPDATE', [table_id]);
        if (!table) throw new HttpError(404, 'Bàn không tồn tại');
        if (table.status !== 'active') throw new HttpError(409, `Bàn ${table.code} đang tạm ngừng phục vụ`);
        if (table.capacity < guest_count) throw new HttpError(409, `Bàn ${table.code} chỉ chứa tối đa ${table.capacity} người`);
        const [taken] = await conn.query(
            `SELECT id FROM reservations WHERE table_id = ? AND slot_id = ? AND status <> 'cancelled'`, [table_id, slot_id]);
        if (taken.length) throw new HttpError(409, `Bàn ${table.code} vừa được người khác đặt trong khung giờ này, vui lòng chọn bàn khác`);

        // Tính tiền món theo đơn giá tại thời điểm đặt
        let total = 0;
        const lines = [];
        if (items.length) {
            const [dishes] = await conn.query('SELECT id, name, price, status FROM dishes WHERE id IN (?)', [items.map((i) => Number(i.dish_id))]);
            for (const it of items) {
                const d = dishes.find((x) => x.id === Number(it.dish_id));
                if (!d) throw new HttpError(400, 'Có món ăn không tồn tại');
                if (d.status !== 'available') throw new HttpError(409, `Món "${d.name}" đang tạm ngừng phục vụ`);
                const qty = Number(it.quantity);
                const subtotal = Number(d.price) * qty;
                total += subtotal;
                lines.push([d.id, d.name, d.price, qty, subtotal]);
            }
        }

        let code, resId;
        for (let attempt = 0; attempt < 5 && !resId; attempt++) {
            code = genCode();
            try {
                const [r] = await conn.query(
                    `INSERT INTO reservations (code, customer_id, table_id, slot_id, guest_count, contact_name, contact_phone, contact_email, note, total_amount)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [code, req.user.id, table_id, slot_id, guest_count, contact_name, contact_phone, contact_email, note, total]);
                resId = r.insertId;
            } catch (e) {
                if (e.code === 'ER_DUP_ENTRY' && /active_lock/.test(e.message)) {
                    throw new HttpError(409, `Bàn ${table.code} vừa được người khác đặt trong khung giờ này`);
                }
                if (e.code !== 'ER_DUP_ENTRY') throw e;
            }
        }
        if (lines.length) {
            await conn.query('INSERT INTO reservation_items (reservation_id, dish_id, dish_name, unit_price, quantity, subtotal) VALUES ?',
                [lines.map((l) => [resId, ...l])]);
        }
        await conn.commit();
        const [[created]] = await db.query(`${RES_SELECT} WHERE r.id = ?`, [resId]);
        await attachItems([created]);
        res.status(201).json({ message: `Đặt bàn thành công! Mã phiếu: ${code}`, reservation: created, slot });
    } catch (e) {
        await conn.rollback();
        throw e;
    } finally {
        conn.release();
    }
});

// Lịch sử đặt bàn của khách
app.get('/api/reservations/my', auth, allow('customer'), async (req, res) => {
    const [rows] = await db.query(`${RES_SELECT} WHERE r.customer_id = ? ORDER BY s.service_date DESC, s.start_time DESC`, [req.user.id]);
    await attachItems(rows);
    res.json(rows.map((r) => ({ ...r, can_cancel: canCustomerCancel(r), can_edit_items: canCustomerEditItems(r) })));
});

function canCustomerCancel(r) {
    if (r.status !== 'booked') return false;
    const start = new Date(r.starts_at.replace(' ', 'T'));
    return start.getTime() - Date.now() >= CANCEL_BEFORE_MINUTES * 60000;
}

function canCustomerEditItems(r) {
    if (r.status !== 'booked') return false;
    const start = new Date(r.starts_at.replace(' ', 'T'));
    return start.getTime() > Date.now();
}

// Nhân viên tra cứu phiếu: theo mã, ngày, khung giờ, trạng thái, tên/SĐT
app.get('/api/reservations', auth, allow(...STAFF), async (req, res) => {
    const { code, date, slot_id, status, q } = req.query;
    const where = [];
    const params = [];
    if (code && str(code)) { where.push('r.code LIKE ?'); params.push(`%${str(code).toUpperCase()}%`); }
    if (date) { if (!isDate(date)) throw new HttpError(400, 'Ngày không hợp lệ'); where.push('s.service_date = ?'); params.push(date); }
    if (slot_id) { where.push('r.slot_id = ?'); params.push(toId(slot_id, 'Khung giờ')); }
    if (status) {
        if (!['booked', 'arrived', 'completed', 'no_show', 'cancelled'].includes(status)) throw new HttpError(400, 'Trạng thái không hợp lệ');
        where.push('r.status = ?'); params.push(status);
    }
    if (q && str(q)) { where.push('(r.contact_name LIKE ? OR r.contact_phone LIKE ?)'); params.push(`%${str(q)}%`, `%${str(q)}%`); }
    const [rows] = await db.query(
        `${RES_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
         ORDER BY s.service_date DESC, s.start_time, t.code LIMIT 300`, params);
    await attachItems(rows);
    res.json(rows);
});

app.get('/api/reservations/:id', auth, async (req, res) => {
    const [[r]] = await db.query(`${RES_SELECT} WHERE r.id = ?`, [toId(req.params.id)]);
    if (!r) throw new HttpError(404, 'Không tìm thấy phiếu đặt');
    // Khách chỉ được xem phiếu của chính mình
    if (!isStaff(req.user) && r.customer_id !== req.user.id) throw new HttpError(403, 'Bạn không có quyền xem phiếu đặt này');
    await attachItems([r]);
    res.json({ ...r, can_cancel: canCustomerCancel(r), can_edit_items: canCustomerEditItems(r) });
});

// Khách điều chỉnh số lượng hoặc bỏ từng món đã đặt trước (chỉ trước giờ hẹn và phiếu còn hiệu lực)
app.put('/api/reservations/:id/items', auth, allow('customer'), async (req, res) => {
    const id = toId(req.params.id);
    const items = req.body.items;

    validate({
        items: () => {
            if (!Array.isArray(items)) return 'Danh sách món điều chỉnh không hợp lệ';
            if (items.length > 50) return 'Quá nhiều món';
            for (const it of items) {
                if (!it || !isPosInt(it.dish_id)) return 'Món ăn không hợp lệ';
                const qty = Number(it.quantity);
                if (!Number.isInteger(qty) || qty < 0 || qty > 99) return 'Số lượng mỗi món phải là số nguyên từ 0 đến 99';
            }
            if (new Set(items.map((i) => Number(i.dish_id))).size !== items.length) return 'Mỗi món chỉ được xuất hiện một lần';
            return null;
        }
    });

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const [[r]] = await conn.query(
            `SELECT r.*, TIMESTAMP(s.service_date, s.start_time) AS starts_at
             FROM reservations r
             JOIN service_slots s ON s.id = r.slot_id
             WHERE r.id = ? FOR UPDATE`, [id]);
        if (!r) throw new HttpError(404, 'Không tìm thấy phiếu đặt');
        if (r.customer_id !== req.user.id) throw new HttpError(403, 'Bạn không có quyền điều chỉnh phiếu đặt này');
        if (r.status !== 'booked') throw new HttpError(409, 'Chỉ điều chỉnh món được với phiếu đang có hiệu lực');
        if (!canCustomerEditItems(r)) throw new HttpError(409, 'Đã đến hoặc qua giờ hẹn, không thể điều chỉnh món đặt trước');

        const [existing] = await conn.query('SELECT * FROM reservation_items WHERE reservation_id = ? FOR UPDATE', [id]);
        const existingMap = new Map(existing.map((row) => [row.dish_id, row]));
        for (const it of items) {
            if (!existingMap.has(Number(it.dish_id))) {
                throw new HttpError(400, 'Chỉ được điều chỉnh hoặc bỏ các món đã đặt trước trên phiếu');
            }
        }

        const nextQtyMap = new Map(items.map((it) => [Number(it.dish_id), Number(it.quantity)]));
        let total = 0;

        for (const row of existing) {
            const nextQty = nextQtyMap.has(row.dish_id) ? nextQtyMap.get(row.dish_id) : 0;
            if (nextQty === 0) {
                await conn.query('DELETE FROM reservation_items WHERE id = ?', [row.id]);
            } else {
                // Tính lại thành tiền theo đơn giá đã ghi trên phiếu lúc đặt (unit_price)
                const subtotal = Number(row.unit_price) * nextQty;
                total += subtotal;
                await conn.query('UPDATE reservation_items SET quantity = ?, subtotal = ? WHERE id = ?', [nextQty, subtotal, row.id]);
            }
        }

        // Bỏ hết món vẫn giữ nguyên bàn, ngày và khung giờ đã đặt
        await conn.query('UPDATE reservations SET total_amount = ? WHERE id = ?', [total, id]);
        await conn.commit();

        const [[updated]] = await db.query(`${RES_SELECT} WHERE r.id = ?`, [id]);
        await attachItems([updated]);
        res.json({
            message: updated.items.length
                ? 'Đã cập nhật món đặt trước và tính lại tổng tiền.'
                : 'Đã bỏ toàn bộ món đặt trước. Bàn, ngày và khung giờ đã đặt vẫn được giữ nguyên.',
            reservation: { ...updated, can_cancel: canCustomerCancel(updated), can_edit_items: canCustomerEditItems(updated) }
        });
    } catch (e) {
        await conn.rollback();
        throw e;
    } finally {
        conn.release();
    }
});

// Huỷ phiếu: khách huỷ phiếu của mình trước giờ hẹn; nhân viên huỷ phiếu đang chờ
app.patch('/api/reservations/:id/cancel', auth, async (req, res) => {
    const id = toId(req.params.id);
    const reason = str(req.body.reason) || null;
    const [[r]] = await db.query(`${RES_SELECT} WHERE r.id = ?`, [id]);
    if (!r) throw new HttpError(404, 'Không tìm thấy phiếu đặt');
    const staff = isStaff(req.user);
    if (!staff && r.customer_id !== req.user.id) throw new HttpError(403, 'Bạn không có quyền huỷ phiếu đặt này');
    if (r.status !== 'booked') throw new HttpError(409, 'Chỉ huỷ được phiếu đang ở trạng thái "Đã đặt"');
    if (!staff && !canCustomerCancel(r)) {
        throw new HttpError(409, `Chỉ được huỷ trước giờ hẹn ít nhất ${CANCEL_BEFORE_MINUTES} phút, vui lòng liên hệ nhà hàng`);
    }
    const [u] = await db.query(
        `UPDATE reservations SET status = 'cancelled', cancel_reason = ?, cancelled_by = ?, cancelled_at = NOW()
         WHERE id = ? AND status = 'booked'`, [reason, req.user.id, id]);
    if (!u.affectedRows) throw new HttpError(409, 'Phiếu vừa được cập nhật bởi người khác, vui lòng tải lại');
    res.json({ message: `Đã huỷ phiếu ${r.code}. Bàn ${r.table_code} được mở lại cho khung giờ này.` });
});

// Nhân viên ghi nhận "Đã đến", "Hoàn thành", "Không đến"
const TRANSITIONS = { booked: ['arrived', 'no_show'], arrived: ['completed'] };
const STATUS_LABEL = { booked: 'Đã đặt', arrived: 'Đã đến', completed: 'Hoàn thành', no_show: 'Không đến', cancelled: 'Đã huỷ' };

app.patch('/api/reservations/:id/status', auth, allow(...STAFF), async (req, res) => {
    const id = toId(req.params.id);
    const { status } = req.body;
    if (!['arrived', 'completed', 'no_show'].includes(status)) throw new HttpError(400, 'Trạng thái cập nhật không hợp lệ');
    const [[r]] = await db.query(`${RES_SELECT} WHERE r.id = ?`, [id]);
    if (!r) throw new HttpError(404, 'Không tìm thấy phiếu đặt');
    if (!(TRANSITIONS[r.status] || []).includes(status)) {
        throw new HttpError(409, `Không thể chuyển phiếu từ "${STATUS_LABEL[r.status]}" sang "${STATUS_LABEL[status]}"`);
    }
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (r.service_date > todayStr) throw new HttpError(409, 'Chưa đến ngày phục vụ của phiếu này');
    const [u] = await db.query('UPDATE reservations SET status = ?, handled_by = ? WHERE id = ? AND status = ?', [status, req.user.id, id, r.status]);
    if (!u.affectedRows) throw new HttpError(409, 'Phiếu vừa được cập nhật bởi người khác, vui lòng tải lại');
    res.json({ message: `Phiếu ${r.code}: ${STATUS_LABEL[status]}` });
});

/* ========================================================
   THỐNG KÊ HOẠT ĐỘNG (nhân viên)
======================================================== */
function readRange(q) {
    const from = q.from, to = q.to;
    validate({
        from: () => (!isDate(from) ? 'Ngày bắt đầu không hợp lệ' : null),
        to: () => (!isDate(to) ? 'Ngày kết thúc không hợp lệ' : isDate(from) && to < from ? 'Ngày kết thúc phải sau ngày bắt đầu' : null)
    });
    return { from, to };
}

app.get('/api/stats/overview', auth, allow(...STAFF), async (req, res) => {
    const { from, to } = readRange(req.query);
    const groupBy = req.query.group_by === 'slot' ? 'slot' : 'date';
    const keyExpr = groupBy === 'slot'
        ? `CONCAT(TIME_FORMAT(s.start_time, '%H:%i'), '–', TIME_FORMAT(s.end_time, '%H:%i'))`
        : `DATE_FORMAT(s.service_date, '%Y-%m-%d')`;
    const agg = `
        COUNT(*) AS total_bookings,
        SUM(r.status IN ('arrived','completed')) AS arrived_bookings,
        COALESCE(SUM(CASE WHEN r.status IN ('arrived','completed') THEN r.guest_count END), 0) AS arrived_guests,
        SUM(r.status = 'cancelled') AS cancelled,
        SUM(r.status = 'no_show') AS no_show,
        SUM(r.status = 'completed') AS completed,
        SUM(r.status = 'booked') AS pending,
        COALESCE(SUM(CASE WHEN r.status = 'completed' THEN r.total_amount END), 0) AS preorder_revenue`;
    const [rows] = await db.query(
        `SELECT ${keyExpr} AS group_key, ${agg}
         FROM reservations r JOIN service_slots s ON s.id = r.slot_id
         WHERE s.service_date BETWEEN ? AND ?
         GROUP BY group_key ORDER BY group_key`, [from, to]);
    const [[totals]] = await db.query(
        `SELECT ${agg} FROM reservations r JOIN service_slots s ON s.id = r.slot_id WHERE s.service_date BETWEEN ? AND ?`, [from, to]);
    const num = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'group_key' ? v : Number(v || 0)]));
    res.json({ from, to, group_by: groupBy, rows: rows.map(num), totals: num(totals) });
});

// Món đặt trước nhiều nhất — chỉ tính phiếu "Hoàn thành"
app.get('/api/stats/top-dishes', auth, allow(...STAFF), async (req, res) => {
    const { from, to } = readRange(req.query);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const [rows] = await db.query(
        `SELECT i.dish_id, d.name, c.name AS category_name, d.image_url,
                SUM(i.quantity) AS total_quantity, SUM(i.subtotal) AS total_amount, COUNT(DISTINCT r.id) AS reservation_count
         FROM reservation_items i
         JOIN reservations r ON r.id = i.reservation_id
         JOIN service_slots s ON s.id = r.slot_id
         JOIN dishes d ON d.id = i.dish_id
         JOIN categories c ON c.id = d.category_id
         WHERE r.status = 'completed' AND s.service_date BETWEEN ? AND ?
         GROUP BY i.dish_id, d.name, c.name, d.image_url
         ORDER BY total_quantity DESC, total_amount DESC LIMIT ?`, [from, to, limit]);
    res.json(rows.map((r) => ({ ...r, total_quantity: Number(r.total_quantity), total_amount: Number(r.total_amount) })));
});

/* ========================================================
   QUẢN LÝ TÀI KHOẢN (quản trị viên)
======================================================== */
app.get('/api/users', auth, allow('admin'), async (req, res) => {
    const where = [];
    const params = [];
    if (['customer', 'staff', 'admin'].includes(req.query.role)) { where.push('role = ?'); params.push(req.query.role); }
    if (req.query.q && str(req.query.q)) {
        const q = `%${str(req.query.q)}%`;
        where.push('(username LIKE ? OR email LIKE ? OR full_name LIKE ? OR phone LIKE ?)'); params.push(q, q, q, q);
    }
    const [rows] = await db.query(
        `SELECT id, username, email, full_name, phone, role, status, created_at,
                (SELECT COUNT(*) FROM reservations r WHERE r.customer_id = users.id) AS reservation_count
         FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC`, params);
    res.json(rows);
});

app.post('/api/users', auth, allow('admin'), async (req, res) => {
    const username = str(req.body.username);
    const email = str(req.body.email).toLowerCase();
    const full_name = str(req.body.full_name);
    const phone = str(req.body.phone);
    const role = req.body.role || 'staff';
    const password = req.body.password || '';
    validate({
        username: () => (!/^[a-zA-Z0-9_]{3,30}$/.test(username) ? 'Tên đăng nhập 3–30 ký tự, chỉ gồm chữ, số và dấu _' : null),
        email: () => (!isEmail(email) ? 'Email không đúng định dạng' : null),
        full_name: () => (!full_name ? 'Vui lòng nhập họ tên' : null),
        phone: () => (phone && !isPhone(phone) ? 'Số điện thoại không hợp lệ' : null),
        role: () => (!['customer', 'staff', 'admin'].includes(role) ? 'Vai trò không hợp lệ' : null),
        password: () => passwordProblem(password)
    });
    try {
        const [r] = await db.query('INSERT INTO users (username, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
            [username, email, await bcrypt.hash(password, 10), full_name, phone || null, role]);
        res.status(201).json({ message: 'Đã tạo tài khoản', id: r.insertId });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Tên đăng nhập hoặc email đã được sử dụng');
        throw e;
    }
});

app.patch('/api/users/:id', auth, allow('admin'), async (req, res) => {
    const id = toId(req.params.id);
    if (id === req.user.id) throw new HttpError(409, 'Không thể tự thay đổi vai trò/trạng thái của chính mình');
    const { role, status } = req.body;
    if (role !== undefined && !['customer', 'staff', 'admin'].includes(role)) throw new HttpError(400, 'Vai trò không hợp lệ');
    if (status !== undefined && !['active', 'locked'].includes(status)) throw new HttpError(400, 'Trạng thái không hợp lệ');
    if (role === undefined && status === undefined) throw new HttpError(400, 'Không có thay đổi nào');
    const sets = [];
    const params = [];
    if (role !== undefined) { sets.push('role = ?'); params.push(role); }
    if (status !== undefined) { sets.push('status = ?'); params.push(status); }
    const [r] = await db.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    if (!r.affectedRows) throw new HttpError(404, 'Không tìm thấy tài khoản');
    // Khoá tài khoản hoặc đổi vai trò -> thu hồi mọi phiên đăng nhập của tài khoản đó
    await db.query('DELETE FROM user_sessions WHERE user_id = ?', [id]);
    res.json({ message: 'Đã cập nhật tài khoản' });
});

/* ========================================================
   XỬ LÝ LỖI CHUNG
======================================================== */
app.use('/api', (req, res) => res.status(404).json({ message: 'API không tồn tại' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message, errors: err.errors });
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Ảnh tối đa 2MB' : 'Tải ảnh thất bại' });
    }
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Dữ liệu gửi lên không phải JSON hợp lệ' });
    console.error(err);
    res.status(500).json({ message: 'Lỗi máy chủ, vui lòng thử lại sau' });
});

if (require.main === module) {
    app.listen(PORT, () => console.log(`🍽️  TableBook API chạy tại http://localhost:${PORT}`));
}

module.exports = { app, db };
