import React, { useCallback, useEffect, useState } from 'react';
import { Search, RotateCcw, Eye, UserCheck, CheckCheck, UserX, XCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatVND, formatDate, toISODate, slotText, RES_STATUS } from '../../utils/formatters';
import { PageHeader, Spinner, Empty, StatusBadge, ConfirmModal, Field } from '../../components/ui/UI';
import { ReservationDetailModal } from '../../components/modals/ReservationDetailModal';

const ACTIONS = {
  arrived: { label: 'Đã đến', icon: UserCheck, cls: 'btn-success' },
  completed: { label: 'Hoàn thành', icon: CheckCheck, cls: 'btn-primary' },
  no_show: { label: 'Không đến', icon: UserX, cls: 'btn-ghost' }
};
const NEXT = { booked: ['arrived', 'no_show'], arrived: ['completed'] };

// Nhân viên tra cứu phiếu theo mã/ngày/khung giờ và ghi nhận trạng thái phục vụ
export const ReservationsManager = () => {
  const { toast } = useApp();
  const empty = { code: '', date: toISODate(), slot_id: '', status: '', q: '' };
  const [filters, setFilters] = useState(empty);
  const [applied, setApplied] = useState(empty);
  const [slots, setSlots] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!filters.date) { setSlots([]); return; }
    api.getSlots({ date: filters.date }).then(setSlots).catch(() => setSlots([]));
  }, [filters.date]);

  const load = useCallback(() => {
    setLoading(true);
    api.searchReservations(applied).then(setList).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false));
  }, [applied, toast]);
  useEffect(load, [load]);

  const submit = (e) => { e.preventDefault(); setApplied({ ...filters }); };
  // Tra cứu theo mã phiếu thì bỏ lọc ngày để tìm ở mọi ngày
  const byCode = () => { const f = { ...empty, date: '', code: filters.code }; setFilters(f); setApplied(f); };
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value, ...(k === 'date' ? { slot_id: '' } : {}) });

  const changeStatus = async (r, status) => {
    setBusyId(r.id);
    try {
      const res = await api.setReservationStatus(r.id, status);
      toast(res.message);
      setDetail(null);
      load();
    } catch (e) { toast(e.message, 'error'); } finally { setBusyId(null); }
  };

  const doCancel = async () => {
    setBusyId(cancelling.id);
    try {
      const res = await api.cancelReservation(cancelling.id, reason || 'Nhân viên huỷ theo yêu cầu khách');
      toast(res.message);
      setCancelling(null); setDetail(null); setReason('');
      load();
    } catch (e) { toast(e.message, 'error'); } finally { setBusyId(null); }
  };

  const actionButtons = (r, compact) => (
    <>
      {(NEXT[r.status] || []).map((s) => {
        const A = ACTIONS[s];
        return (
          <button key={s} className={`btn ${A.cls} btn-sm`} disabled={busyId === r.id} onClick={() => changeStatus(r, s)} title={A.label}>
            <A.icon size={15} />{!compact && ` ${A.label}`}
          </button>
        );
      })}
      {r.status === 'booked' && (
        <button className="btn btn-danger-ghost btn-sm" disabled={busyId === r.id} onClick={() => setCancelling(r)} title="Huỷ phiếu">
          <XCircle size={15} />{!compact && ' Huỷ'}
        </button>
      )}
    </>
  );

  const summary = list.reduce((m, r) => ({ ...m, [r.status]: (m[r.status] || 0) + 1 }), {});

  return (
    <div>
      <PageHeader title="Phiếu đặt bàn" subtitle="Tra cứu theo mã phiếu, ngày, khung giờ; ghi nhận Đã đến / Hoàn thành / Không đến" />

      <form className="card filter-grid" onSubmit={submit}>
        <Field label="Mã phiếu">
          <div className="input-row">
            <input placeholder="VD: DB2611..." value={filters.code} onChange={set('code')} />
            <button type="button" className="btn btn-ghost" onClick={byCode} title="Tìm theo mã ở mọi ngày"><Search size={16} /></button>
          </div>
        </Field>
        <Field label="Ngày phục vụ"><input type="date" value={filters.date} onChange={set('date')} /></Field>
        <Field label="Khung giờ">
          <select value={filters.slot_id} onChange={set('slot_id')} disabled={!filters.date}>
            <option value="">Tất cả</option>
            {slots.map((s) => <option key={s.id} value={s.id}>{slotText(s)}</option>)}
          </select>
        </Field>
        <Field label="Trạng thái">
          <select value={filters.status} onChange={set('status')}>
            <option value="">Tất cả</option>
            {Object.entries(RES_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <Field label="Tên / SĐT khách"><input value={filters.q} onChange={set('q')} /></Field>
        <div className="filter-actions">
          <button className="btn btn-primary"><Search size={16} /> Lọc</button>
          <button type="button" className="btn btn-ghost" onClick={() => { setFilters(empty); setApplied(empty); }} title="Mặc định: hôm nay"><RotateCcw size={16} /></button>
        </div>
      </form>

      <div className="stat-strip">
        <span>Tổng: <b>{list.length}</b></span>
        {Object.entries(RES_STATUS).map(([k, v]) => <span key={k}>{v.label}: <b>{summary[k] || 0}</b></span>)}
      </div>

      {loading ? <Spinner /> : !list.length ? (
        <Empty title="Không có phiếu phù hợp" text="Đổi bộ lọc hoặc chọn ngày khác." />
      ) : (
        <div className="card no-pad scroll-x">
          <table className="tbl">
            <thead>
              <tr><th>Mã phiếu</th><th>Ngày / Khung giờ</th><th>Bàn</th><th>Khách</th><th className="num">Người</th><th className="num">Tiền món</th><th>Trạng thái</th><th>Thao tác</th></tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td><a className="mono strong" onClick={() => setDetail(r)}>{r.code}</a></td>
                  <td>{formatDate(r.service_date)}<div className="muted small">{slotText(r)}</div></td>
                  <td>{r.table_code}<div className="muted small">{r.area_name}</div></td>
                  <td>{r.contact_name}<div className="muted small">{r.contact_phone}</div></td>
                  <td className="num">{r.guest_count}</td>
                  <td className="num">{formatVND(r.total_amount)}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setDetail(r)} title="Xem chi tiết"><Eye size={15} /></button>
                    {actionButtons(r, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ReservationDetailModal reservation={detail} onClose={() => setDetail(null)} actions={detail && actionButtons(detail, false)} />

      <ConfirmModal open={!!cancelling} title="Huỷ phiếu đặt" danger confirmText="Huỷ phiếu" busy={!!busyId}
        message={cancelling && `Huỷ phiếu ${cancelling.code}? Bàn ${cancelling.table_code} sẽ được mở lại cho khung giờ này.`}
        onConfirm={doCancel} onClose={() => { setCancelling(null); setReason(''); }}>
        <Field label="Lý do"><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Khách gọi điện huỷ..." /></Field>
      </ConfirmModal>
    </div>
  );
};
