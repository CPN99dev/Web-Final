// Định dạng tiền, ngày giờ, trạng thái dùng chung

export const formatVND = (n) => `${Number(n || 0).toLocaleString('vi-VN')} đ`;

const pad = (n) => String(n).padStart(2, '0');

// Ngày local dạng YYYY-MM-DD (dùng cho input type="date")
export const toISODate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

const WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

export const formatDate = (iso, withWeekday = false) => {
  if (!iso) return '';
  const [y, m, d] = String(iso).slice(0, 10).split('-');
  const base = `${d}/${m}/${y}`;
  if (!withWeekday) return base;
  return `${WEEKDAYS[new Date(`${String(iso).slice(0, 10)}T00:00:00`).getDay()]}, ${base}`;
};

export const formatTime = (t) => (t ? String(t).slice(0, 5) : '');

export const formatDateTime = (s) => {
  if (!s) return '';
  const [date, time] = String(s).split(' ');
  return `${formatTime(time)} ${formatDate(date)}`;
};

export const slotText = (s) =>
  `${formatTime(s.start_time)}–${formatTime(s.end_time)}${s.label || s.slot_label ? ` (${s.label || s.slot_label})` : ''}`;

export const RES_STATUS = {
  booked: { label: 'Đã đặt', tone: 'blue' },
  arrived: { label: 'Đã đến', tone: 'amber' },
  completed: { label: 'Hoàn thành', tone: 'green' },
  no_show: { label: 'Không đến', tone: 'gray' },
  cancelled: { label: 'Đã huỷ', tone: 'red' }
};

export const ROLE_LABEL = { customer: 'Khách hàng', staff: 'Nhân viên', admin: 'Quản trị viên' };
