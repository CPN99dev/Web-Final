"""Vẽ sơ đồ cho báo cáo (ERD, kiến trúc, trạng thái phiếu) bằng Pillow.
Chạy: python "Bao cao/ve_so_do.py"  -> tạo các file PNG trong Bao cao/hinh/
"""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hinh')
os.makedirs(OUT, exist_ok=True)
S = 2  # hệ số phóng (ảnh nét khi in)
FONT_DIR = 'C:/Windows/Fonts/'


def font(size, bold=False, mono=False):
    name = 'consola.ttf' if mono else ('arialbd.ttf' if bold else 'arial.ttf')
    return ImageFont.truetype(FONT_DIR + name, size * S)


INK = (28, 25, 23)
MUTED = (100, 95, 90)
LINE = (120, 113, 108)
PRIMARY = (194, 65, 12)
HEAD_BG = (255, 237, 213)
PK_BG = (254, 243, 199)
WHITE = (255, 255, 255)


def S_(v):
    return int(v * S)


# ------------------------------------------------------------------ ERD
def draw_erd():
    W, H = 1250, 660
    img = Image.new('RGB', (S_(W), S_(H)), WHITE)
    d = ImageDraw.Draw(img)
    BW, HH, RH = 250, 28, 20
    tables = {
        'users': (20, 20, ['PK id', 'username (UQ)', 'email (UQ)', 'password_hash', 'full_name', 'phone', 'role', 'status']),
        'user_sessions': (20, 250, ['PK jti', 'FK user_id', 'expires_at']),
        'service_slots': (20, 380, ['PK id', 'service_date', 'start_time', 'end_time', 'label', 'is_active']),
        'areas': (20, 560, ['PK id', 'name (UQ)', 'description']),
        'reservations': (340, 20, ['PK id', 'code (UQ)', 'FK customer_id', 'FK table_id', 'FK slot_id', 'guest_count',
                                   'contact_name', 'contact_phone', 'note', 'status', 'total_amount', 'FK cancelled_by',
                                   'FK handled_by', 'active_lock (UQ, sinh tự động)']),
        'dining_tables': (340, 380, ['PK id', 'code (UQ)', 'FK area_id', 'capacity', 'status']),
        'reservation_items': (660, 20, ['PK id', 'FK reservation_id', 'FK dish_id', 'dish_name', 'unit_price', 'quantity', 'subtotal']),
        'dishes': (660, 240, ['PK id', 'FK category_id', 'name', 'price', 'image_url', 'status']),
        'categories': (660, 440, ['PK id', 'name (UQ)', 'sort_order']),
    }
    fh, fr = font(13, bold=True), font(11.5)
    for name, (x, y, rows) in tables.items():
        h = HH + RH * len(rows) + 6
        d.rounded_rectangle([S_(x), S_(y), S_(x + BW), S_(y + h)], radius=S_(8), fill=WHITE, outline=LINE, width=S_(1.5))
        d.rounded_rectangle([S_(x), S_(y), S_(x + BW), S_(y + HH)], radius=S_(8), fill=HEAD_BG, outline=LINE, width=S_(1.5))
        d.rectangle([S_(x + 1), S_(y + HH - 8), S_(x + BW - 1), S_(y + HH)], fill=HEAD_BG)
        d.line([S_(x), S_(y + HH), S_(x + BW), S_(y + HH)], fill=LINE, width=S_(1.5))
        d.text((S_(x + 10), S_(y + 6)), name, font=fh, fill=PRIMARY)
        for i, r in enumerate(rows):
            ry = y + HH + 3 + i * RH
            if r.startswith('PK'):
                d.rectangle([S_(x + 2), S_(ry), S_(x + BW - 2), S_(ry + RH)], fill=PK_BG)
            tag, txt = (r[:2], r[3:]) if r[:2] in ('PK', 'FK') else ('', r)
            if tag:
                d.text((S_(x + 10), S_(ry + 3)), tag, font=font(10, bold=True), fill=PRIMARY if tag == 'PK' else (29, 78, 216))
            d.text((S_(x + 38), S_(ry + 3)), txt, font=fr, fill=INK)

    def row_y(name, idx):
        return tables[name][1] + HH + 3 + idx * RH + RH / 2

    def poly(pts, label=None, lpos=None):
        d.line([(S_(a), S_(b)) for a, b in pts], fill=LINE, width=S_(1.6), joint='curve')
        # đầu "nhiều" (crow's foot) ở điểm đầu, đầu "một" ở điểm cuối
        (x0, y0), (x1, y1) = pts[0], pts[1]
        dx = 1 if x1 > x0 else -1 if x1 < x0 else 0
        if dx:
            for off in (-6, 0, 6):
                d.line([(S_(x0), S_(y0 + off)), (S_(x0 + dx * 10), S_(y0))], fill=LINE, width=S_(1.4))
        (xa, ya), (xb, yb) = pts[-2], pts[-1]
        ex = 1 if xb > xa else -1
        d.line([(S_(xb - ex * 8), S_(yb - 6)), (S_(xb - ex * 8), S_(yb + 6))], fill=LINE, width=S_(1.6))

    L = 270  # mép phải cột 1
    # reservations -> users / service_slots
    poly([(340, row_y('reservations', 2)), (300, row_y('reservations', 2)), (300, row_y('users', 0)), (L, row_y('users', 0))])
    poly([(340, row_y('reservations', 4)), (312, row_y('reservations', 4)), (312, row_y('service_slots', 0)), (L, row_y('service_slots', 0))])
    # user_sessions -> users (phía trái)
    poly([(20, row_y('user_sessions', 1)), (8, row_y('user_sessions', 1)), (8, row_y('users', 0)), (20, row_y('users', 0))])
    # dining_tables -> areas
    poly([(340, row_y('dining_tables', 2)), (324, row_y('dining_tables', 2)), (324, row_y('areas', 0)), (L, row_y('areas', 0))])
    # reservations -> dining_tables (phía phải cột 2)
    poly([(590, row_y('reservations', 3)), (606, row_y('reservations', 3)), (606, row_y('dining_tables', 0)), (590, row_y('dining_tables', 0))])
    # reservation_items -> reservations
    poly([(660, row_y('reservation_items', 1)), (630, row_y('reservation_items', 1)), (630, row_y('reservations', 0)), (590, row_y('reservations', 0))])
    # reservation_items -> dishes, dishes -> categories (phía phải cột 3)
    poly([(910, row_y('reservation_items', 2)), (928, row_y('reservation_items', 2)), (928, row_y('dishes', 0)), (910, row_y('dishes', 0))])
    poly([(910, row_y('dishes', 1)), (942, row_y('dishes', 1)), (942, row_y('categories', 0)), (910, row_y('categories', 0))])

    # chú giải
    lx, ly = 980, 30
    d.text((S_(lx), S_(ly)), 'Chú giải', font=font(13, bold=True), fill=INK)
    notes = ['PK  khoá chính', 'FK  khoá ngoại', 'UQ  ràng buộc duy nhất', '—|  phía "một"', '—<  phía "nhiều"',
             '', 'cancelled_by, handled_by', '→ users.id (không vẽ)', '', 'active_lock = "table-slot"', 'khi phiếu chưa huỷ;',
             'UNIQUE → 1 bàn chỉ có 1 phiếu', 'hiệu lực trong 1 khung giờ']
    for i, n in enumerate(notes):
        d.text((S_(lx), S_(ly + 26 + i * 19)), n, font=font(11.5), fill=MUTED)
    img.save(os.path.join(OUT, 'erd.png'), dpi=(192, 192))


# ------------------------------------------------------------------ KIẾN TRÚC
def box(d, x, y, w, h, title, lines, fill=(250, 250, 249), accent=PRIMARY):
    d.rounded_rectangle([S_(x), S_(y), S_(x + w), S_(y + h)], radius=S_(12), fill=fill, outline=accent, width=S_(2))
    d.text((S_(x + 14), S_(y + 10)), title, font=font(15, bold=True), fill=accent)
    for i, t in enumerate(lines):
        d.text((S_(x + 14), S_(y + 38 + i * 20)), t, font=font(12), fill=INK)


def arrow(d, x0, y0, x1, y1, label='', both=False, ly=-18, lpos=None):
    d.line([S_(x0), S_(y0), S_(x1), S_(y1)], fill=LINE, width=S_(2))
    def head(xa, ya, xb, yb):
        import math
        a = math.atan2(yb - ya, xb - xa)
        p1 = (xb - 10 * math.cos(a - 0.4), yb - 10 * math.sin(a - 0.4))
        p2 = (xb - 10 * math.cos(a + 0.4), yb - 10 * math.sin(a + 0.4))
        d.polygon([(S_(xb), S_(yb)), (S_(p1[0]), S_(p1[1])), (S_(p2[0]), S_(p2[1]))], fill=LINE)
    head(x0, y0, x1, y1)
    if both:
        head(x1, y1, x0, y0)
    if label and lpos:
        d.text((S_(lpos[0]), S_(lpos[1])), label, font=font(11), fill=MUTED)
    elif label:
        tw = d.textlength(label, font=font(11))
        d.text((S_((x0 + x1) / 2) - tw / 2, S_((y0 + y1) / 2 + ly)), label, font=font(11), fill=MUTED)


def draw_arch():
    W, H = 1180, 310
    img = Image.new('RGB', (S_(W), S_(H)), WHITE)
    d = ImageDraw.Draw(img)
    box(d, 20, 40, 330, 250, 'Trình duyệt (Client)', [
        'React 19 + Vite (SPA)',
        '• App.jsx: điều hướng theo tab & vai trò',
        '• AppContext: phiên đăng nhập, toast',
        '• services/api.js: fetch + Bearer token',
        '• pages/: khách hàng & nhân viên',
        '• Kiểm tra dữ liệu biểu mẫu phía client',
        '',
        'localStorage: tb_token (JWT)',
        'Giao diện: CSS thuần, responsive',
        'Thư viện: lucide-react, framer-motion'])
    box(d, 430, 40, 360, 250, 'Máy chủ API (Node.js)', [
        'Express 5 — backend/server.js',
        '• cors, express.json, multer (upload ảnh)',
        '• auth: xác minh JWT + phiên trong CSDL',
        '• allow(...roles): kiểm tra vai trò',
        '• validate(): kiểm tra dữ liệu đầu vào',
        '• Quy tắc nghiệp vụ: tìm bàn, đặt bàn,',
        '  huỷ, chuyển trạng thái, thống kê',
        '• Giao dịch + khoá dòng khi đặt bàn',
        '• Xử lý lỗi tập trung → JSON {message}',
        'bcryptjs · jsonwebtoken · dotenv'], accent=(15, 118, 110))
    box(d, 870, 40, 290, 250, 'MySQL 8', [
        'CSDL restaurant_booking',
        '• users, user_sessions',
        '• categories, dishes',
        '• areas, dining_tables',
        '• service_slots',
        '• reservations, reservation_items',
        '',
        'mysql2/promise (connection pool)',
        'Khoá ngoại, CHECK, UNIQUE,',
        'cột sinh active_lock'], accent=(29, 78, 216))
    arrow(d, 350, 140, 430, 140, 'HTTP/JSON', ly=-20)
    arrow(d, 430, 190, 350, 190, 'REST API', ly=4)
    arrow(d, 790, 165, 870, 165, 'SQL', both=True)
    d.text((S_(20), S_(8)), 'Kiến trúc client – server ba lớp của hệ thống TableBook', font=font(14, bold=True), fill=INK)
    img.save(os.path.join(OUT, 'kien_truc.png'), dpi=(192, 192))


# ------------------------------------------------------------------ TRẠNG THÁI PHIẾU
def draw_states():
    W, H = 1000, 300
    img = Image.new('RGB', (S_(W), S_(H)), WHITE)
    d = ImageDraw.Draw(img)

    def state(x, y, label, color):
        d.rounded_rectangle([S_(x), S_(y), S_(x + 150), S_(y + 54)], radius=S_(27), fill=WHITE, outline=color, width=S_(2.5))
        tw = d.textlength(label, font=font(14, bold=True))
        d.text((S_(x + 75) - tw / 2, S_(y + 17)), label, font=font(14, bold=True), fill=color)
    d.ellipse([S_(20), S_(118), S_(44), S_(142)], fill=INK)
    state(110, 103, 'Đã đặt', (29, 78, 216))
    state(430, 30, 'Đã đến', (180, 83, 9))
    state(780, 30, 'Hoàn thành', (21, 128, 61))
    state(430, 200, 'Không đến', (87, 83, 78))
    state(780, 200, 'Đã huỷ', (185, 28, 28))
    arrow(d, 44, 130, 110, 130, 'Khách đặt', ly=-20)
    arrow(d, 260, 115, 430, 57, 'NV: khách tới (từ ngày phục vụ)', lpos=(120, 62))
    arrow(d, 580, 57, 780, 57, 'NV: phục vụ xong', ly=-20)
    arrow(d, 260, 145, 430, 227, 'NV: khách không tới', lpos=(205, 196))
    d.line([S_(185), S_(157), S_(185), S_(275), S_(855), S_(275), S_(855), S_(254)], fill=LINE, width=S_(2))
    d.polygon([(S_(855), S_(254)), (S_(850), S_(264)), (S_(860), S_(264))], fill=LINE)
    d.text((S_(300), S_(279)), 'Khách huỷ (trước giờ hẹn ≥ 60 phút) hoặc nhân viên huỷ → bàn được mở lại đúng khung giờ', font=font(11), fill=MUTED)
    img.save(os.path.join(OUT, 'trang_thai_phieu.png'), dpi=(192, 192))


if __name__ == '__main__':
    draw_erd()
    draw_arch()
    draw_states()
    print('done')
