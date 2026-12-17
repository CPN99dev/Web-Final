import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Eye, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { formatVND, formatDate, slotText, RES_STATUS } from '../utils/formatters';
import { PageHeader, Spinner, Empty, StatusBadge, ConfirmModal, Field } from '../components/ui/UI';
import { ReservationDetailModal } from '../components/modals/ReservationDetailModal';

// Lịch sử đặt bàn của khách: xem chi tiết, huỷ phiếu trước giờ hẹn
export const MyReservationsView = () => {
  const { toast, setTab } = useApp();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    api.getMyReservations().then(setList).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false));
  }, [toast]);
  useEffect(load, [load]);

  const doCancel = async () => {
    setBusy(true);
    try {
      const res = await api.cancelReservation(cancelling.id, reason);
      toast(res.message);
      setCancelling(null); setDetail(null); setReason('');
      load();
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  const handleSaveItems = async (reservationId, items) => {
    try {
      const res = await api.updateReservationItems(reservationId, items);
      toast(res.message);
      setDetail(res.reservation);
      setList((prev) => prev.map((item) => (item.id === reservationId ? res.reservation : item)));
    } catch (e) {
      toast(e.message, 'error');
      throw e;
    }
  };

  const shown = filter === 'all' ? list : list.filter((r) => r.status === filter);
  const counts = list.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] || 0) + 1 }), {});

  return (
    <div>
      <PageHeader title="Lịch sử đặt bàn" subtitle="Theo dõi phiếu đặt; có thể điều chỉnh món trước giờ hẹn và huỷ phiếu trước giờ hẹn ít nhất 60 phút"
        actions={<button className="btn btn-primary" onClick={() => setTab('booking')}><CalendarPlus size={16} /> Đặt bàn mới</button>} />

      <div className="chips">
        <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Tất cả ({list.length})</button>
        {Object.entries(RES_STATUS).map(([k, v]) => (
          <button key={k} className={`chip ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>{v.label} ({counts[k] || 0})</button>
        ))}
      </div>

      {loading ? <Spinner /> : !shown.length ? (
        <Empty title="Chưa có phiếu đặt nào" text="Hãy đặt bàn để trải nghiệm nhà hàng." />
      ) : (
        <div className="card no-pad">
          <table className="tbl">
            <thead>
              <tr><th>Mã phiếu</th><th>Ngày & giờ</th><th>Bàn</th><th className="num">Số người</th><th className="num">Tiền món</th><th>Trạng thái</th><th /></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td><strong className="mono">{r.code}</strong></td>
                  <td>{formatDate(r.service_date, true)}<div className="muted small">{slotText(r)}</div></td>
                  <td>{r.table_code}<div className="muted small">{r.area_name}</div></td>
                  <td className="num">{r.guest_count}</td>
                  <td className="num">{formatVND(r.total_amount)}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setDetail(r)}><Eye size={15} /> Xem</button>
                    {r.can_cancel && <button className="btn btn-danger-ghost btn-sm" onClick={() => setCancelling(r)}><XCircle size={15} /> Huỷ</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ReservationDetailModal reservation={detail} onClose={() => setDetail(null)} onSaveItems={handleSaveItems}
        actions={detail?.can_cancel && <button className="btn btn-danger" onClick={() => setCancelling(detail)}>Huỷ phiếu này</button>} />

      <ConfirmModal open={!!cancelling} title="Huỷ phiếu đặt bàn" danger confirmText="Huỷ phiếu" busy={busy}
        message={cancelling && `Bạn chắc chắn muốn huỷ phiếu ${cancelling.code} (bàn ${cancelling.table_code}, ${formatDate(cancelling.service_date)} ${slotText(cancelling)})?`}
        onConfirm={doCancel} onClose={() => { setCancelling(null); setReason(''); }}>
        <Field label="Lý do huỷ (không bắt buộc)">
          <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={255} />
        </Field>
      </ConfirmModal>
    </div>
  );
};
