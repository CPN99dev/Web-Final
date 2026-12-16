/**
 * Khởi tạo CSDL restaurant_booking + dữ liệu mẫu phong phú (thông tin & hình ảnh).
 * Chạy: npm run seed   (XOÁ và tạo lại toàn bộ bảng!)
 *
 * Tài khoản mẫu:
 *   admin  / Admin@123   (quản trị) — cùng admin2
 *   staff  / Staff@123   (nhân viên) — cùng staff2..staff5
 *   khach1 / Khach@123   (khách hàng) — cùng khach2..khach13 (khach13 bị khoá)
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
const dayOfWeek = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.getDay(); // 0=CN, 5=T6, 6=T7
};

// Bộ sinh số ngẫu nhiên có seed cố định để dữ liệu mẫu ổn định, giàu thông tin
let rngState = 20261215;
const nextRand = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 0x100000000;
};
const rnd = (n) => Math.floor(nextRand() * n);
const pick = (arr) => arr[rnd(arr.length)];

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

    // --- 1. Người dùng (20 tài khoản: 2 admin, 5 nhân viên, 13 khách hàng) ---
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const staffHash = await bcrypt.hash('Staff@123', 10);
    const custHash = await bcrypt.hash('Khach@123', 10);

    const users = [
        ['admin',   'admin@tablebook.vn',      adminHash, 'Quản trị hệ thống',  '0901000001', 'admin',    'active'],
        ['staff',   'staff@tablebook.vn',      staffHash, 'Trần Thu Hà',        '0901000002', 'staff',    'active'],
        ['staff2',  'staff2@tablebook.vn',     staffHash, 'Lê Minh Quân',       '0901000003', 'staff',    'active'],
        ['khach1',  'khach1@gmail.com',        custHash,  'Nguyễn Văn An',      '0912345678', 'customer', 'active'],
        ['khach2',  'khach2@gmail.com',        custHash,  'Phạm Thị Bình',      '0987654321', 'customer', 'active'],
        ['khach3',  'khach3@gmail.com',        custHash,  'Hoàng Đức Cường',    '0934567890', 'customer', 'active'],
        ['admin2',  'nam.nh@tablebook.vn',     adminHash, 'Nguyễn Hoàng Nam',   '0901000009', 'admin',    'active'],
        ['staff3',  'lananh.do@tablebook.vn',  staffHash, 'Đỗ Lan Anh',         '0901000004', 'staff',    'active'],
        ['staff4',  'dat.vo@tablebook.vn',     staffHash, 'Võ Thành Đạt',       '0901000005', 'staff',    'active'],
        ['staff5',  'linh.bui@tablebook.vn',   staffHash, 'Bùi Khánh Linh',     '0901000006', 'staff',    'active'],
        ['khach4',  'maihuong.le@gmail.com',   custHash,  'Lê Thị Mai Hương',   '0918234561', 'customer', 'active'],
        ['khach5',  'quocbao.tran@gmail.com',  custHash,  'Trần Quốc Bảo',      '0909123452', 'customer', 'active'],
        ['khach6',  'ngoctram.vu@gmail.com',   custHash,  'Vũ Ngọc Trâm',       '0976543213', 'customer', 'active'],
        ['khach7',  'minhtuan.dang@gmail.com', custHash,  'Đặng Minh Tuấn',     '0938765434', 'customer', 'active'],
        ['khach8',  'thanhthao.ngo@gmail.com', custHash,  'Ngô Thanh Thảo',     '0945123895', 'customer', 'active'],
        ['khach9',  'xuantruong.bui@gmail.com',custHash,  'Bùi Xuân Trường',    '0967890126', 'customer', 'active'],
        ['khach10', 'hongnhung.phan@gmail.com',custHash,  'Phan Thị Hồng Nhung','0913456787', 'customer', 'active'],
        ['khach11', 'giahuy.duong@gmail.com',  custHash,  'Dương Gia Huy',      '0982345678', 'customer', 'active'],
        ['khach12', 'kieuoanh.ly@gmail.com',   custHash,  'Lý Kiều Oanh',       '0905678919', 'customer', 'active'],
        ['khach13', 'congson.trinh@gmail.com', custHash,  'Trịnh Công Sơn',     '0931234560', 'customer', 'locked']
    ];
    for (const u of users) {
        await conn.query(
            'INSERT INTO users (username, email, password_hash, full_name, phone, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            u
        );
    }

    // --- 2. Danh mục món (8 danh mục — giữ nguyên ID 1..6) ---
    const cats = [
        ['Khai vị',     'Món nhẹ thanh vị, gỏi trộn và súp nóng mở đầu bữa ăn'],
        ['Món chính',   'Các món ăn đặc sản đậm đà hương vị Việt Nam cho bữa trưa và bữa tối'],
        ['Lẩu',         'Các loại lẩu nóng hổi dùng cho nhóm 2–6 người, kèm rau nấm tươi và bún'],
        ['Hải sản',     'Hải sản tươi sống tuyển chọn mỗi ngày, chế biến tại chỗ theo yêu cầu'],
        ['Tráng miệng', 'Các món chè, bánh ngọt và kem mát lạnh kết thúc bữa ăn trọn vẹn'],
        ['Đồ uống',     'Trà trái cây, nước ép tươi, cà phê phin và bia giải khát'],
        ['Món nướng',   'Các món thịt và hải sản nướng than hoa thơm lừng, tẩm ướp đặc trưng'],
        ['Món chay',    'Thực đơn thanh đạm từ nấm, đậu hũ và rau củ hữu cơ tươi ngon']
    ];
    for (let i = 0; i < cats.length; i++) {
        await conn.query('INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)', [cats[i][0], cats[i][1], i + 1]);
    }

    // --- 3. Món ăn (48 món — tất cả đều có hình ảnh và mô tả chi tiết) ---
    // [category_id, name, description, price, image_slug, status]
    const dishes = [
        // 1. Khai vị (6 món)
        [1, 'Gỏi cuốn tôm thịt', 'Bánh tráng mềm cuốn tôm sú tươi, thịt ba chỉ luộc, bún tươi và rau thơm, chấm tương đậu phộng béo bùi.', 65000, 'goi-cuon-tom-thit', 'available'],
        [1, 'Chả giò hải sản', 'Chả giò chiên vàng giòn rụm nhân tôm mực băm nhuyễn và nấm mèo, ăn kèm rau sống và nước mắm chua ngọt.', 85000, 'cha-gio-hai-san', 'available'],
        [1, 'Nộm ngó sen tôm thịt', 'Ngó sen non giòn sần sật trộn tôm luộc, thịt ba chỉ, cà rốt, rau răm và lạc rang thơm bùi, ăn kèm phồng tôm.', 95000, 'nom-ngo-sen-tom-thit', 'available'],
        [1, 'Súp cua trứng bắc thảo', 'Súp nóng sánh mịn nấu từ thịt cua biển xé tơi, trứng bắc thảo béo ngậy, nấm đông cô và ngò rí thơm nhẹ.', 75000, 'sup-cua-trung-bac-thao', 'available'],
        [1, 'Salad bò áp chảo sốt mè rang', 'Thăn bò áp chảo tái mềm ăn kèm xà lách giòn, cà chua bi, hành tím và sốt mè rang Nhật Bản béo thơm.', 115000, 'salad-bo-ap-chao', 'available'],
        [1, 'Khoai tây chiên phô mai tỏi', 'Khoai tây cắt dày chiên giòn lắc bột phô mai béo mặn và bơ tỏi thơm lừng, chấm sốt mayonnaise.', 55000, 'khoai-tay-chien-pho-mai', 'available'],

        // 2. Món chính (8 món)
        [2, 'Bò lúc lắc khoai tây', 'Thăn bò Úc cắt vuông xào lửa lớn cùng ớt chuông, hành tây sốt tiêu đen đậm đà, dùng kèm khoai tây chiên giòn.', 189000, 'bo-luc-lac-khoai-tay', 'available'],
        [2, 'Gà nướng mật ong', 'Nửa con gà ta thả vườn tẩm mật ong rừng và lá chanh nướng da vàng óng, thịt mềm ngọt, kèm xôi chiên phồng.', 220000, 'ga-nuong-mat-ong', 'available'],
        [2, 'Sườn non rim mắm', 'Sườn non heo mềm rục rim nước mắm nhĩ tỏi ớt sánh kẹo, mặn ngọt hài hoà, cực kỳ đưa cơm.', 165000, 'suon-non-rim-mam', 'available'],
        [2, 'Cơm chiên Dương Châu', 'Hạt cơm tơi vàng ươm đảo cùng trứng gà, lạp xưởng, tôm tươi, đậu Hà Lan và cà rốt hạt lựu.', 95000, 'com-chien-duong-chau', 'available'],
        [2, 'Cá kho tộ', 'Cá basa cắt khúc kho liu riu trong tộ đất kiểu Nam Bộ với nước màu dừa, thịt ba chỉ, tiêu xanh và hành lá.', 145000, 'ca-kho-to', 'available'],
        [2, 'Cơm chiên hải sản trái thơm', 'Cơm chiên tôm mực, trứng muối và dứa tươi trình bày trong nửa trái thơm bắt mắt, vị chua ngọt hài hoà.', 155000, 'com-chien-hai-san-trai-thom', 'available'],
        [2, 'Vịt quay Bắc Kinh rút xương', 'Nửa con vịt quay da giòn rụm, thịt thơm mềm ăn kèm bánh tráng mỏng, dưa leo, hành hoa và sốt tương ngọt.', 295000, 'vit-quay-bac-kinh', 'available'],
        [2, 'Giò heo chiên giòn muối sả', 'Chân giò rút xương chiên giòn rụm lớp bì, thịt trong mềm mọng, ăn kèm dưa cải chua và muối tiêu chanh.', 235000, 'gio-heo-chien-gion', 'available'],

        // 3. Lẩu (6 món)
        [3, 'Lẩu Thái hải sản', 'Nước dùng Tomyum chua cay thơm sả riềng lá chanh, đầy ắp tôm sú, mực ống, nghêu, nấm và rau nhúng tươi.', 450000, 'lau-thai-hai-san', 'available'],
        [3, 'Lẩu gà lá é', 'Gà ta chặt miếng nấu nước dùng thanh ngọt với lá é Phú Yên the mát, măng tươi, ớt xiêm xanh và bún tươi.', 390000, 'lau-ga-la-e', 'unavailable'],
        [3, 'Lẩu nấm chay', 'Nước dùng hầm rau củ ngọt thanh cùng 6 loại nấm tươi, đậu hũ non, phù chúc và mì trứng.', 320000, 'lau-nam-chay', 'available'],
        [3, 'Lẩu riêu cua bắp bò', 'Nước lẩu riêu cua đồng gạch vàng béo ngậy, giấm bỗng thơm dịu, nhúng bắp bò hoa, sườn sụn, đậu rán và rau muống chẻ.', 420000, 'lau-rieu-cua-bap-bo', 'available'],
        [3, 'Lẩu cá lăng măng chua', 'Cá lăng sông thịt chắc ngọt nấu măng chua giòn, cà chua và thì là, ăn kèm bún tươi và rau cần nước.', 460000, 'lau-ca-lang-mang-chua', 'available'],
        [3, 'Lẩu bò nhúng dấm', 'Nước dùng nước dừa tươi pha dấm gạo chua thanh, ăn kèm thịt bò thái mỏng, bánh tráng, rau sống và mắm nêm.', 380000, 'lau-bo-nhung-dam', 'available'],

        // 4. Hải sản (6 món)
        [4, 'Tôm sú nướng muối ớt', 'Tôm sú loại 1 tươi sống (500g) tẩm muối ớt xanh nướng trên bếp than hoa đỏ rực, thịt giòn ngọt đậm vị.', 350000, 'tom-su-nuong-muoi-ot', 'available'],
        [4, 'Mực hấp gừng', 'Mực ống tươi dày mình hấp cách thuỷ cùng gừng sợi, hành lá và ớt tươi giữ trọn độ giòn ngọt, chấm mắm gừng.', 210000, 'muc-hap-gung', 'available'],
        [4, 'Nghêu hấp sả', 'Nghêu trắng Bến Tre béo múp hấp sả đập dập, ớt hiểm và lá chanh, nước dùng ngọt thanh ấm bụng.', 120000, 'ngheu-hap-sa', 'available'],
        [4, 'Cua biển rang me', 'Cua thịt Cà Mau chắc nịch xào sốt me chua ngọt sánh đặc, rắc hành phi và rau răm, ăn kèm bánh mì nóng giòn.', 480000, 'cua-bien-rang-me', 'available'],
        [4, 'Hàu nướng mỡ hành phô mai', '6 con hàu sữa tươi béo ngậy nướng mỡ hành lạc rang và phô mai kéo sợi thơm lừng.', 165000, 'hau-nuong-mo-hanh', 'available'],
        [4, 'Ốc hương xào bơ tỏi', 'Ốc hương tươi giòn đảo đều trong sốt bơ lạt và tỏi phi vàng thơm nức mũi, chấm cùng bánh mì giòn.', 245000, 'oc-huong-xao-bo-toi', 'unavailable'],

        // 5. Tráng miệng (6 món)
        [5, 'Chè khúc bạch', 'Khúc bạch sữa tươi và trà xanh mềm mịn tan chảy, ăn cùng nhãn lồng, vải thiều và hạnh nhân lát rang giòn.', 45000, 'che-khuc-bach', 'available'],
        [5, 'Bánh flan caramel', 'Bánh flan trứng gà sữa tươi mềm mượt phủ sốt caramel đắng nhẹ và chút cà phê đen thơm lừng.', 35000, 'banh-flan-caramel', 'available'],
        [5, 'Kem dừa', 'Kem dừa béo mát phục vụ trong trái dừa xiêm tươi, phủ đậu phộng rang, dừa sấy giòn và xôi lá dứa.', 55000, 'kem-dua', 'available'],
        [5, 'Chè dưỡng nhan tuyết yến', 'Chè thanh mát hầm từ tuyết yến, nhựa đào, táo đỏ, kỷ tử, hạt chia và đường phèn ngọt dịu.', 50000, 'che-duong-nhan', 'available'],
        [5, 'Panna cotta chanh dây', 'Bánh kem sữa Ý béo mịn phủ lớp sốt chanh dây tươi chua ngọt dịu nhẹ, trang trí lá bạc hà.', 49000, 'panna-cotta-chanh-day', 'available'],
        [5, 'Đĩa trái cây tươi theo mùa', 'Đĩa trái cây tổng hợp gồm dưa hấu, xoài chín, thanh long, nho và ổi giòn cắt sẵn mát lạnh, kèm muối tôm.', 89000, 'trai-cay-theo-mua', 'available'],

        // 6. Đồ uống (6 món)
        [6, 'Trà đào cam sả', 'Hồng trà ủ lạnh kết hợp đào miếng giòn ngọt, cam vàng tươi và hương sả thanh mát giải nhiệt.', 49000, 'tra-dao-cam-sa', 'available'],
        [6, 'Nước ép dưa hấu', 'Dưa hấu đỏ ngọt ép tươi nguyên chất 100%, không thêm đường, dùng lạnh giải khát tức thì.', 45000, 'nuoc-ep-dua-hau', 'available'],
        [6, 'Cà phê sữa đá', 'Cà phê phin rang xay truyền thống đậm đà hoà quyện sữa đặc béo ngọt cùng đá viên mát lạnh.', 35000, 'ca-phe-sua-da', 'available'],
        [6, 'Bia Hà Nội', 'Bia Hà Nội chai 450ml ướp lạnh sâu, hương vị lúa mạch truyền thống sảng khoái.', 25000, 'bia-ha-noi', 'available'],
        [6, 'Trà vải hoa hồng', 'Trà ô long thanh dịu ướp hương cánh hoa hồng, thêm trái vải ngâm giòn ngọt và thạch nha đam.', 52000, 'tra-vai-hoa-hong', 'available'],
        [6, 'Nước ép cam cà rốt', 'Nước ép tươi kết hợp cam sành mọng nước và cà rốt Đà Lạt giàu vitamin, vị ngọt thanh tự nhiên.', 48000, 'nuoc-ep-cam-ca-rot', 'available'],

        // 7. Món nướng (5 món)
        [7, 'Ba chỉ bò Mỹ nướng sốt BBQ', 'Ba chỉ bò Mỹ vân mỡ đều tẩm sốt BBQ mật ong nướng than hoa thơm lừng, cuốn xà lách và kim chi.', 195000, 'ba-chi-bo-my-nuong', 'available'],
        [7, 'Sườn cừu nướng thảo mộc', 'Sườn cừu Úc ướp hương thảo, tỏi và dầu ô liu áp chảo nướng vừa chín tới, dùng kèm sốt tiêu xanh và măng tây.', 320000, 'suon-cuu-nuong-thao-moc', 'available'],
        [7, 'Bạch tuộc nướng sa tế', 'Bạch tuộc baby giòn sần sật ướp sa tế tôm cay nồng nướng than hoa, chấm muối ớt xanh chua cay.', 185000, 'bach-tuoc-nuong-sa-te', 'available'],
        [7, 'Cá lăng nướng riềng mẻ', 'Phi lê cá lăng tươi ướp riềng, nghệ, mẻ chua thanh nướng vàng thơm, ăn kèm bún, rau thơm và mắm tôm.', 265000, 'ca-lang-nuong-rieng-me', 'available'],
        [7, 'Xiên gà nướng sả ớt', '6 xiên thịt đùi gà rút xương ướp sả băm và mật ong nướng vàng óng xen kẽ ớt chuông giòn ngọt.', 125000, 'xien-ga-nuong-sa-ot', 'available'],

        // 8. Món chay (5 món)
        [8, 'Đậu hũ non sốt nấm đông cô', 'Đậu hũ non chiên giòn vỏ ngoài, bên trong mềm mịn rưới sốt nấm đông cô, cải thìa và dầu hào chay.', 95000, 'dau-hu-non-sot-nam', 'available'],
        [8, 'Gỏi nấm tuyết chay', 'Nấm tuyết trắng giòn trộn xoài xanh, cà rốt, tàu hũ ky chiên giòn và nước mắm chay chua ngọt thanh mát.', 85000, 'goi-nam-tuyet-chay', 'available'],
        [8, 'Cơm chiên hạt sen lá dứa', 'Cơm chiên xanh dịu hương lá dứa kết hợp hạt sen bùi bở, nấm hương, đậu Hà Lan và hạt điều rang.', 105000, 'com-chien-hat-sen', 'available'],
        [8, 'Nấm đùi gà kho tiêu xanh', 'Nấm đùi gà thái lát dày kho tộ đậm đà cùng tiêu xanh đập dập, nước tương và ớt đỏ cay dịu.', 110000, 'nam-dui-ga-kho-tieu', 'available'],
        [8, 'Rau củ thập cẩm xào dầu hào chay', 'Bông cải xanh, nấm đông cô, bắp non, cà rốt và đậu Hà Lan xào lửa lớn giòn ngọt giữ trọn màu xanh tươi.', 80000, 'rau-cu-xao-chay', 'available']
    ];
    for (const d of dishes) {
        await conn.query(
            'INSERT INTO dishes (category_id, name, description, price, image_url, status) VALUES (?, ?, ?, ?, ?, ?)',
            [d[0], d[1], d[2], d[3], `/uploads/dishes/${d[4]}.jpg`, d[5]]
        );
    }

    // --- 4. Khu vực & Bàn (6 khu vực, 28 bàn — giữ nguyên ID 1..4, A01, T04 suspended) ---
    const areas = [
        ['Sảnh chính', 'Tầng 1, không gian rộng rãi thoáng sáng, gần quầy bar lễ tân'],
        ['Sân vườn',   'Không gian ngoài trời nhiều cây xanh, có mái che tự động'],
        ['Phòng VIP',  'Phòng riêng sang trọng cách âm, có điều hoà, màn chiếu và karaoke'],
        ['Tầng 2',     'Không gian yên tĩnh ấm cúng, cửa kính lớn view phố cổ'],
        ['Ban công',   'Tầng 2 ngoài trời, bàn đôi lãng mạn ngắm phố về đêm'],
        ['Phòng tiệc', 'Tầng 3 sức chứa lớn, phù hợp tiệc sinh nhật và liên hoan công ty']
    ];
    for (const a of areas) {
        await conn.query('INSERT INTO areas (name, description) VALUES (?, ?)', a);
    }

    // [code, area_id, capacity, status, note]
    const tables = [
        // Sảnh chính (1)
        ['A01', 1, 2,  'active',    'Cạnh cửa kính mặt phố'],
        ['A02', 1, 2,  'active',    'Gần quầy bar'],
        ['A03', 1, 4,  'active',    'Trung tâm sảnh'],
        ['A04', 1, 4,  'active',    'Ghế sofa êm ái'],
        ['A05', 1, 6,  'active',    'Khu gia đình'],
        ['A06', 1, 6,  'active',    'Cạnh tiểu cảnh xanh'],
        ['A07', 1, 4,  'active',    'Gần lối ra sân vườn'],
        // Sân vườn (2)
        ['B01', 2, 4,  'active',    'Cạnh hồ cá Koi'],
        ['B02', 2, 4,  'active',    'Dưới giàn hoa giấy'],
        ['B03', 2, 8,  'active',    'Bàn dài gia đình'],
        ['B04', 2, 6,  'active',    'Góc vườn yên tĩnh'],
        ['B05', 2, 2,  'active',    'Góc cây xanh lãng mạn'],
        // Phòng VIP (3)
        ['V01', 3, 10, 'active',    'Phòng VIP Sen — có karaoke'],
        ['V02', 3, 12, 'active',    'Phòng VIP Trúc — màn chiếu & karaoke'],
        ['V03', 3, 8,  'active',    'Phòng VIP Mai — tiếp khách riêng tư'],
        ['V04', 3, 16, 'active',    'Phòng VIP Hoàng Gia — bàn tròn lớn'],
        // Tầng 2 (4)
        ['T01', 4, 2,  'active',    'Cạnh cửa sổ view phố'],
        ['T02', 4, 4,  'active',    'Khu yên tĩnh'],
        ['T03', 4, 6,  'active',    'Góc cửa sổ lớn'],
        ['T04', 4, 4,  'suspended', 'Đang sửa ghế'],
        ['T05', 4, 4,  'active',    'Gần cầu thang kính'],
        ['T06', 4, 8,  'active',    'Khu nhóm bạn'],
        // Ban công (5)
        ['C01', 5, 2,  'active',    'View phố đèn lồng'],
        ['C02', 5, 2,  'active',    'Góc lãng mạn'],
        ['C03', 5, 4,  'active',    'Có mái che di động'],
        // Phòng tiệc (6)
        ['P01', 6, 18, 'active',    'Sảnh tiệc mini — âm thanh ánh sáng'],
        ['P02', 6, 24, 'active',    'Sảnh tiệc lớn — tiệc công ty'],
        ['P03', 6, 12, 'suspended', 'Đang trang trí cho sự kiện cuối tuần']
    ];
    for (const t of tables) {
        await conn.query('INSERT INTO dining_tables (code, area_id, capacity, status, note) VALUES (?, ?, ?, ?, ?)', t);
    }

    // --- 5. Khung phục vụ: 30 ngày trước đến 21 ngày sau (4 khung/ngày) ---
    const templates = [
        ['11:00', '13:00', 'Trưa'],
        ['13:30', '15:30', 'Chiều'],
        ['17:00', '19:00', 'Tối sớm'],
        ['19:00', '21:00', 'Tối muộn']
    ];
    const slotIds = {}; // `${offset}-${idx}` -> id
    for (let off = -30; off <= 21; off++) {
        for (let i = 0; i < templates.length; i++) {
            const [st, en, label] = templates[i];
            const [r] = await conn.query(
                'INSERT INTO service_slots (service_date, start_time, end_time, label) VALUES (?, ?, ?, ?)',
                [dayStr(off), st, en, label]
            );
            slotIds[`${off}-${i}`] = r.insertId;
        }
    }

    // --- 6. Phiếu đặt bàn mẫu phong phú (quá khứ 30 ngày + hôm nay + tương lai 14 ngày) ---
    const [dishRows] = await conn.query("SELECT id, name, price FROM dishes WHERE status = 'available'");
    const [tableRows] = await conn.query("SELECT id, code, area_id, capacity FROM dining_tables WHERE status = 'active'");
    const [customerRows] = await conn.query("SELECT id, full_name, phone, email FROM users WHERE role = 'customer' AND status = 'active'");
    const [staffRows] = await conn.query("SELECT id FROM users WHERE role IN ('staff', 'admin')");
    const staffIds = staffRows.map((s) => s.id);

    // Ưu tiên nhẹ các món đặc trưng để biểu đồ Top món ăn tự nhiên, phân hoá rõ rệt
    const signatureNames = new Set([
        'Lẩu Thái hải sản', 'Bò lúc lắc khoai tây', 'Tôm sú nướng muối ớt',
        'Gỏi cuốn tôm thịt', 'Gà nướng mật ong', 'Trà đào cam sả',
        'Cua biển rang me', 'Ba chỉ bò Mỹ nướng sốt BBQ', 'Chè khúc bạch',
        'Lẩu riêu cua bắp bò', 'Chả giò hải sản', 'Hàu nướng mỡ hành phô mai'
    ]);
    const weightedDishes = [];
    for (const d of dishRows) {
        weightedDishes.push(d);
        if (signatureNames.has(d.name)) {
            weightedDishes.push(d, d); // Xuất hiện cao hơn ở top bán chạy
        }
    }

    const notes = [
        'Có trẻ nhỏ, cần chuẩn bị 1 ghế em bé',
        'Tổ chức sinh nhật, nhờ chuẩn bị nến và đĩa nhỏ',
        'Ưu tiên bàn gần cửa sổ, không gian thoáng',
        'Khách ăn ít cay, giữ nước chấm riêng',
        'Tiếp đối tác, cần không gian yên tĩnh',
        'Có người lớn tuổi, ưu tiên vị trí dễ di chuyển',
        'Kỷ niệm ngày cưới, nhờ trang trí hoa tươi nhẹ',
        'Đoàn có 2 người ăn chay',
        'Mang theo bánh kem, nhờ gửi tủ mát trước',
        'Họp mặt bạn bè cuối tuần'
    ];
    const cancelReasons = [
        'Thay đổi kế hoạch gia đình',
        'Bận công tác đột xuất',
        'Chuyển sang đặt ngày cuối tuần',
        'Thời tiết mưa lớn nên dời lịch',
        'Số lượng khách thay đổi, sẽ đặt lại sau',
        'Đặt nhầm khung giờ'
    ];

    let seq = 0;
    const used = new Set();

    async function addRes(off, slotIdx, status, opts = {}) {
        const slotId = slotIds[`${off}-${slotIdx}`];
        if (!slotId) return;

        let table = null;
        for (let tries = 0; tries < 30; tries++) {
            const candidate = opts.tablePool ? pick(opts.tablePool) : pick(tableRows);
            if (!used.has(`${candidate.id}-${slotId}`)) {
                table = candidate;
                break;
            }
        }
        if (!table) return;
        if (status !== 'cancelled') used.add(`${table.id}-${slotId}`);

        const c = opts.customer || pick(customerRows);
        const minGuests = Math.max(1, Math.floor(table.capacity * 0.5));
        const guests = Math.min(table.capacity, minGuests + rnd(table.capacity - minGuests + 1));

        // 85% phiếu có đặt món trước (1–5 món)
        const dishCount = nextRand() < 0.85 ? (1 + rnd(5)) : 0;
        const pickedIds = new Set();
        const lines = [];
        let total = 0;
        for (let i = 0; i < dishCount; i++) {
            const d = pick(weightedDishes);
            if (pickedIds.has(d.id)) continue;
            pickedIds.add(d.id);
            const qty = 1 + rnd(guests >= 6 ? 4 : 2);
            const sub = d.price * qty;
            total += sub;
            lines.push([d.id, d.name, d.price, qty, sub]);
        }

        seq++;
        const d = new Date();
        d.setDate(d.getDate() + off);
        const code = `DB${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}${String(seq).padStart(4, '0')}`;
        const note = nextRand() < 0.42 ? pick(notes) : null;
        const handledBy = ['arrived', 'completed', 'no_show'].includes(status) ? pick(staffIds) : null;

        const [r] = await conn.query(
            `INSERT INTO reservations (code, customer_id, table_id, slot_id, guest_count, contact_name, contact_phone, contact_email, note, status, total_amount,
                                       cancelled_at, cancel_reason, cancelled_by, handled_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                code, c.id, table.id, slotId, guests, c.full_name, c.phone, c.email, note, status, total,
                status === 'cancelled' ? `${dayStr(off - 1)} ${pad(9 + rnd(10))}:${pad(rnd(60))}:00` : null,
                status === 'cancelled' ? pick(cancelReasons) : null,
                status === 'cancelled' ? c.id : null,
                handledBy
            ]
        );
        if (lines.length) {
            await conn.query(
                'INSERT INTO reservation_items (reservation_id, dish_id, dish_name, unit_price, quantity, subtotal) VALUES ?',
                [lines.map((l) => [r.insertId, ...l])]
            );
        }
    }

    // 6a. Quá khứ 30 ngày (-30..-1): cuối tuần & buổi tối đông khách hơn
    for (let off = -30; off <= -1; off++) {
        const dow = dayOfWeek(off);
        const isWeekend = dow === 0 || dow === 5 || dow === 6;
        // 4 khung: Trưa (0), Chiều (1), Tối sớm (2), Tối muộn (3)
        const baseCounts = isWeekend ? [4, 2, 6, 5] : [3, 1, 4, 3];
        for (let s = 0; s < 4; s++) {
            const count = baseCounts[s] + rnd(3);
            for (let k = 0; k < count; k++) {
                const x = nextRand();
                const st = x < 0.75 ? 'completed' : x < 0.89 ? 'cancelled' : 'no_show';
                await addRes(off, s, st);
            }
        }
    }

    // 6b. Hôm nay (off = 0):
    //     - Trưa & Chiều: một số đã hoàn thành / đang phục vụ (arrived)
    //     - Tối sớm & Tối muộn: nhiều phiếu "booked" để nhân viên demo check-in & test-api TC31/TC32
    for (let k = 0; k < 4; k++) await addRes(0, 0, 'completed');
    for (let k = 0; k < 2; k++) await addRes(0, 0, 'arrived');
    for (let k = 0; k < 2; k++) await addRes(0, 1, 'arrived');
    for (let k = 0; k < 1; k++) await addRes(0, 1, 'cancelled');
    // Đảm bảo khach1, khach2, khach3 có phiếu hôm nay
    await addRes(0, 2, 'booked', { customer: customerRows[0] });
    await addRes(0, 2, 'booked', { customer: customerRows[1] });
    await addRes(0, 2, 'booked', { customer: customerRows[2] });
    for (let k = 0; k < 4; k++) await addRes(0, 2, 'booked');
    for (let k = 0; k < 5; k++) await addRes(0, 3, 'booked');

    // 6c. Tương lai (+1..+14): giữ rộng bàn trống ở off=2 slot 0 cho test-api (TC14, TC15, TC17..)
    const nonFloor2Tables = tableRows.filter((t) => t.area_id !== 4);
    for (let off = 1; off <= 14; off++) {
        const dow = dayOfWeek(off);
        const isWeekend = dow === 0 || dow === 5 || dow === 6;
        for (let s = 0; s < 4; s++) {
            if (off === 2 && s === 0) {
                // Chỉ đặt 2 bàn nhỏ ngoài Tầng 2 để TC14/TC15/TC17 luôn dư bàn trống
                await addRes(off, s, 'booked', { tablePool: nonFloor2Tables.filter((t) => t.capacity <= 4) });
                continue;
            }
            const maxN = off <= 7 ? (isWeekend ? 5 : 3) : 2;
            const n = s === 1 ? rnd(2) : (1 + rnd(maxN));
            for (let k = 0; k < n; k++) {
                await addRes(off, s, nextRand() < 0.88 ? 'booked' : 'cancelled');
            }
        }
    }

    // Đảm bảo khach1 có thêm phiếu sắp tới ở ngày +3 và +5 để trang "Lịch sử đặt bàn" phong phú
    await addRes(3, 2, 'booked', { customer: customerRows[0] });
    await addRes(5, 0, 'booked', { customer: customerRows[0] });

    const [[{ n: resCount }]] = await conn.query('SELECT COUNT(*) AS n FROM reservations');
    const [[{ n: itemCount }]] = await conn.query('SELECT COUNT(*) AS n FROM reservation_items');
    console.log(
        `✔ Đã tạo dữ liệu mẫu: ${users.length} tài khoản, ${cats.length} danh mục, ${dishes.length} món (100% có ảnh), ` +
        `${areas.length} khu vực, ${tables.length} bàn, ${resCount} phiếu đặt (${itemCount} dòng món đặt trước)`
    );
    await conn.end();
}

main().catch((e) => {
    console.error('✘ Seed thất bại:', e.message);
    process.exit(1);
});
