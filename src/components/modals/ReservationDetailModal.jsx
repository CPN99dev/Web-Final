import React from 'react';
import { Modal, StatusBadge } from '../ui/UI';
import { formatVND, formatDate, formatDateTime, slotText } from '../../utils/formatters';

// Chi tiết phiếu đặt (dùng cho cả khách và nhân viên); `actions` là các nút thao tác tuỳ vai trò
export const ReservationDetailModal = ({ reservation: r, onClose, actions }) => (
  <Modal open={!!r} title={r ? `Phiếu ${r.code}` : ''} onClose={onClose} size="md" footer={actions}>
    {r && (
      <>
        <div className="detail-head">
          <StatusBadge status={r.status} />
          <span className="muted small">Tạo lúc {formatDateTime(r.created_at)}</span>
        </div>
        <dl className="kv kv-2">
          <dt>Ngày</dt><dd>{formatDate(r.service_date, true)}</dd>
          <dt>Khung giờ</dt><dd>{slotText(r)}</dd>
          <dt>Bàn</dt><dd>{r.table_code} · {r.area_name} (tối đa {r.table_capacity})</dd>
          <dt>Số người</dt><dd>{r.guest_count}</dd>
          <dt>Liên hệ</dt><dd>{r.contact_name} · {r.contact_phone}{r.contact_email ? ` · ${r.contact_email}` : ''}</dd>
          <dt>Tài khoản</dt><dd>{r.customer_name} (@{r.customer_username})</dd>
          {r.note && (<><dt>Ghi chú</dt><dd>{r.note}</dd></>)}
          {r.status === 'cancelled' && (<><dt>Huỷ lúc</dt><dd>{formatDateTime(r.cancelled_at)}{r.cancel_reason ? ` — ${r.cancel_reason}` : ''}</dd></>)}
        </dl>
        <h4 className="sub-title">Món đặt trước</h4>
        {r.items?.length ? (
          <table className="tbl tbl-compact">
            <thead><tr><th>Món</th><th className="num">Đơn giá</th><th className="num">SL</th><th className="num">Thành tiền</th></tr></thead>
            <tbody>
              {r.items.map((i) => (
                <tr key={i.id}><td>{i.dish_name}</td><td className="num">{formatVND(i.unit_price)}</td><td className="num">{i.quantity}</td><td className="num">{formatVND(i.subtotal)}</td></tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan="3">Tổng cộng</td><td className="num"><strong>{formatVND(r.total_amount)}</strong></td></tr></tfoot>
          </table>
        ) : <p className="muted small">Không đặt món trước.</p>}
      </>
    )}
  </Modal>
);
