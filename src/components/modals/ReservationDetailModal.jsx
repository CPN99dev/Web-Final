import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { Modal, StatusBadge } from '../ui/UI';
import { formatVND, formatDate, formatDateTime, slotText } from '../../utils/formatters';

// Chi tiết phiếu đặt (dùng cho cả khách và nhân viên); `actions` là các nút thao tác tuỳ vai trò
export const ReservationDetailModal = ({ reservation: r, onClose, actions, onSaveItems }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditing(false);
    setSaving(false);
    if (r?.items?.length) {
      setDraft(Object.fromEntries(r.items.map((i) => [i.dish_id, i.quantity])));
    } else {
      setDraft({});
    }
  }, [r]);

  const canEdit = Boolean(onSaveItems && r?.can_edit_items && r?.items?.length);

  const startEdit = () => {
    if (!r?.items?.length) return;
    setDraft(Object.fromEntries(r.items.map((i) => [i.dish_id, i.quantity])));
    setEditing(true);
  };

  const setQty = (dishId, raw) => {
    const n = Number(raw);
    if (raw === '' || Number.isNaN(n)) {
      setDraft((d) => ({ ...d, [dishId]: 0 }));
      return;
    }
    const clamped = Math.max(0, Math.min(99, Math.trunc(n)));
    setDraft((d) => ({ ...d, [dishId]: clamped }));
  };

  const hasChanges = useMemo(() => {
    if (!editing || !r?.items?.length) return false;
    return r.items.some((i) => Number(draft[i.dish_id] ?? i.quantity) !== i.quantity);
  }, [editing, r, draft]);

  const liveTotal = useMemo(() => {
    if (!r?.items?.length) return 0;
    return r.items.reduce((sum, i) => {
      const qty = editing ? Number(draft[i.dish_id] ?? i.quantity) : i.quantity;
      return sum + Number(i.unit_price) * qty;
    }, 0);
  }, [editing, r, draft]);

  const handleSave = async () => {
    if (!r || !onSaveItems || !hasChanges) return;
    setSaving(true);
    try {
      const payload = r.items.map((i) => ({
        dish_id: i.dish_id,
        quantity: Number(draft[i.dish_id] ?? i.quantity)
      }));
      await onSaveItems(r.id, payload);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const footer = editing ? (
    <>
      <button className="btn btn-ghost" onClick={() => setEditing(false)} disabled={saving}>Huỷ chỉnh sửa</button>
      <button className="btn btn-primary" onClick={handleSave} disabled={saving || !hasChanges}>
        <Save size={15} /> {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
      </button>
    </>
  ) : actions;

  return (
    <Modal open={!!r} title={r ? `Phiếu ${r.code}` : ''} onClose={onClose} size="md" footer={footer}>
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
          <div className="detail-sub-head">
            <h4 className="sub-title">Món đặt trước</h4>
            {canEdit && !editing && (
              <button className="btn btn-ghost btn-sm" onClick={startEdit}>
                <Pencil size={14} /> Điều chỉnh món
              </button>
            )}
          </div>
          {r.items?.length ? (
            <>
              <table className="tbl tbl-compact">
                <thead>
                  <tr>
                    <th>Món</th>
                    <th className="num">Đơn giá</th>
                    <th className="num">SL</th>
                    <th className="num">Thành tiền</th>
                    {editing && <th />}
                  </tr>
                </thead>
                <tbody>
                  {r.items.map((i) => {
                    const qty = editing ? Number(draft[i.dish_id] ?? i.quantity) : i.quantity;
                    const sub = Number(i.unit_price) * qty;
                    const removed = editing && qty === 0;
                    return (
                      <tr key={i.id} className={removed ? 'row-removed' : undefined}>
                        <td>
                          {i.dish_name}
                          {removed && <div className="small muted">Sẽ bỏ khỏi phiếu</div>}
                        </td>
                        <td className="num">{formatVND(i.unit_price)}</td>
                        <td className="num">
                          {editing ? (
                            <div className="qty qty-inline">
                              <button type="button" onClick={() => setQty(i.dish_id, qty - 1)} disabled={saving || qty <= 0} aria-label="Giảm số lượng">
                                <Minus size={13} />
                              </button>
                              <input
                                type="number"
                                className="qty-input"
                                min={0}
                                max={99}
                                value={qty}
                                disabled={saving}
                                onChange={(e) => setQty(i.dish_id, e.target.value)}
                              />
                              <button type="button" onClick={() => setQty(i.dish_id, qty + 1)} disabled={saving || qty >= 99} aria-label="Tăng số lượng">
                                <Plus size={13} />
                              </button>
                            </div>
                          ) : qty}
                        </td>
                        <td className="num">{formatVND(sub)}</td>
                        {editing && (
                          <td className="actions">
                            <button
                              type="button"
                              className="icon-btn danger"
                              title="Bỏ món này"
                              disabled={saving || qty === 0}
                              onClick={() => setQty(i.dish_id, 0)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3}>Tổng cộng</td>
                    <td className="num"><strong>{formatVND(editing ? liveTotal : r.total_amount)}</strong></td>
                    {editing && <td />}
                  </tr>
                </tfoot>
              </table>
              {editing && (
                <p className="muted small edit-items-hint">
                  {liveTotal === 0
                    ? 'Bỏ hết món vẫn giữ nguyên bàn, ngày và khung giờ đã đặt.'
                    : 'Nhập số lượng bằng 0 hoặc bấm biểu tượng xoá để bỏ món. Tổng tiền được tính lại theo đơn giá đã ghi trên phiếu lúc đặt.'}
                </p>
              )}
            </>
          ) : <p className="muted small">Không đặt món trước.</p>}
        </>
      )}
    </Modal>
  );
};
