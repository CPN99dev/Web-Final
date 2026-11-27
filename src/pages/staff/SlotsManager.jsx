import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Loader2, CopyPlus, Power, Pencil } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { toISODate, addDays, formatDate, formatTime } from '../../utils/formatters';
import { PageHeader, Spinner, Empty, Badge, Modal, Field, ConfirmModal } from '../../components/ui/UI';

const DEFAULT_TEMPLATES = [
  { start_time: '11:00', end_time: '13:00', label: 'Trưa' },
  { start_time: '17:00', end_time: '19:00', label: 'Tối sớm' },
  { start_time: '19:00', end_time: '21:00', label: 'Tối muộn' }
];

// Nhân viên tạo các khung phục vụ theo ngày (đơn lẻ hoặc hàng loạt theo mẫu)
export const SlotsManager = () => {
  const { toast } = useApp();
  const [from, setFrom] = useState(toISODate());
  const [to, setTo] = useState(addDays(toISODate(), 6));
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [bulk, setBulk] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    if (to < from) return toast('Ngày kết thúc phải sau ngày bắt đầu', 'error');
    setLoading(true);
    api.getSlots({ from, to }).then(setSlots).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false));
  }, [from, to, toast]);
  useEffect(load, [load]);

  const saveOne = async () => {
    const errs = {};
    if (!form.service_date) errs.service_date = 'Chọn ngày';
    if (!form.start_time) errs.start_time = 'Chọn giờ bắt đầu';
    if (!form.end_time) errs.end_time = 'Chọn giờ kết thúc';
    else if (form.start_time && form.end_time <= form.start_time) errs.end_time = 'Giờ kết thúc phải sau giờ bắt đầu';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const res = form.id ? await api.updateSlot(form.id, form) : await api.createSlot(form);
      toast(res.message); setForm(null); load();
    } catch (e) { setErrors(e.errors || {}); toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const saveBulk = async () => {
    const errs = {};
    if (!bulk.from_date || !bulk.to_date) errs.range = 'Chọn khoảng ngày';
    else if (bulk.to_date < bulk.from_date) errs.range = 'Ngày kết thúc phải sau ngày bắt đầu';
    const tpl = bulk.templates.filter((t) => t.enabled);
    if (!tpl.length) errs.templates = 'Chọn ít nhất một khung giờ';
    if (tpl.some((t) => !t.start_time || !t.end_time || t.end_time <= t.start_time)) errs.templates = 'Giờ kết thúc mỗi khung phải sau giờ bắt đầu';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const res = await api.bulkCreateSlots({ from_date: bulk.from_date, to_date: bulk.to_date, templates: tpl });
      toast(res.message); setBulk(null); load();
    } catch (e) { toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const toggle = async (s) => {
    try { const res = await api.setSlotActive(s.id, !s.is_active); toast(res.message); load(); } catch (e) { toast(e.message, 'error'); }
  };
  const doDelete = async () => {
    setSaving(true);
    try { const res = await api.deleteSlot(deleting.id); toast(res.message); load(); } catch (e) { toast(e.message, 'error'); } finally { setSaving(false); setDeleting(null); }
  };

  // Nhóm theo ngày
  const byDate = slots.reduce((m, s) => ((m[s.service_date] = m[s.service_date] || []).push(s), m), {});

  return (
    <div>
      <PageHeader title="Khung phục vụ" subtitle="Tạo các khung giờ nhận đặt bàn theo từng ngày"
        actions={<>
          <button className="btn btn-ghost" onClick={() => { setErrors({}); setBulk({ from_date: toISODate(), to_date: addDays(toISODate(), 6), templates: DEFAULT_TEMPLATES.map((t) => ({ ...t, enabled: true })) }); }}>
            <CopyPlus size={16} /> Tạo hàng loạt
          </button>
          <button className="btn btn-primary" onClick={() => { setErrors({}); setForm({ service_date: toISODate(), start_time: '', end_time: '', label: '', is_active: true }); }}>
            <Plus size={16} /> Thêm khung
          </button>
        </>} />

      <div className="card filter-bar">
        <span>Từ</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <span>đến</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>

      {loading ? <Spinner /> : !slots.length ? <Empty title="Chưa có khung phục vụ trong khoảng ngày này" text="Dùng “Tạo hàng loạt” để tạo nhanh theo mẫu." /> : (
        <div className="day-grid">
          {Object.entries(byDate).map(([d, list]) => (
            <div key={d} className="card day-card">
              <h3 className="card-title">{formatDate(d, true)}</h3>
              {list.map((s) => (
                <div key={s.id} className={`slot-row ${!s.is_active || s.is_past ? 'dim' : ''}`}>
                  <div className="grow">
                    <strong>{formatTime(s.start_time)}–{formatTime(s.end_time)}</strong> <span className="muted small">{s.label}</span>
                    <div className="small">
                      <Badge tone="blue">{s.booked_count} phiếu</Badge>{' '}
                      {s.is_past ? <Badge tone="gray">Đã qua</Badge> : s.is_active ? <Badge tone="green">Nhận đặt</Badge> : <Badge tone="red">Đã đóng</Badge>}
                    </div>
                  </div>
                  <button className="icon-btn" onClick={() => toggle(s)} title={s.is_active ? 'Đóng nhận đặt' : 'Mở nhận đặt'}><Power size={15} /></button>
                  <button className="icon-btn" onClick={() => { setErrors({}); setForm({ ...s, start_time: formatTime(s.start_time), end_time: formatTime(s.end_time), label: s.label || '' }); }} title="Sửa"><Pencil size={15} /></button>
                  <button className="icon-btn danger" onClick={() => setDeleting(s)} title="Xoá"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!form} title={form?.id ? 'Sửa khung phục vụ' : 'Thêm khung phục vụ'} onClose={() => setForm(null)} size="sm"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setForm(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={saveOne} disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Lưu</button>
        </>}>
        {form && (
          <>
            <Field label="Ngày phục vụ" error={errors.service_date} required><input type="date" value={form.service_date} onChange={(e) => setForm({ ...form, service_date: e.target.value })} /></Field>
            <div className="grid-2">
              <Field label="Bắt đầu" error={errors.start_time} required><input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></Field>
              <Field label="Kết thúc" error={errors.end_time} required><input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></Field>
            </div>
            <Field label="Nhãn"><input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="VD: Trưa, Tối..." /></Field>
          </>
        )}
      </Modal>

      <Modal open={!!bulk} title="Tạo khung phục vụ hàng loạt" onClose={() => setBulk(null)}
        footer={<>
          <button className="btn btn-ghost" onClick={() => setBulk(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={saveBulk} disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Tạo</button>
        </>}>
        {bulk && (
          <>
            <div className="grid-2">
              <Field label="Từ ngày" required><input type="date" value={bulk.from_date} onChange={(e) => setBulk({ ...bulk, from_date: e.target.value })} /></Field>
              <Field label="Đến ngày" error={errors.range} required><input type="date" value={bulk.to_date} onChange={(e) => setBulk({ ...bulk, to_date: e.target.value })} /></Field>
            </div>
            <span className="field-label">Khung giờ mẫu (khung trùng/chồng lấn sẽ được bỏ qua)</span>
            {bulk.templates.map((t, i) => {
              const upd = (patch) => setBulk({ ...bulk, templates: bulk.templates.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return (
                <div key={i} className="tpl-row">
                  <input type="checkbox" checked={t.enabled} onChange={(e) => upd({ enabled: e.target.checked })} />
                  <input type="time" value={t.start_time} onChange={(e) => upd({ start_time: e.target.value })} />
                  <span>–</span>
                  <input type="time" value={t.end_time} onChange={(e) => upd({ end_time: e.target.value })} />
                  <input value={t.label} onChange={(e) => upd({ label: e.target.value })} placeholder="Nhãn" />
                </div>
              );
            })}
            <button className="btn btn-ghost btn-sm" onClick={() => setBulk({ ...bulk, templates: [...bulk.templates, { start_time: '', end_time: '', label: '', enabled: true }] })}>
              <Plus size={14} /> Thêm dòng
            </button>
            {errors.templates && <div className="field-error">{errors.templates}</div>}
          </>
        )}
      </Modal>

      <ConfirmModal open={!!deleting} danger title="Xoá khung phục vụ" confirmText="Xoá" busy={saving}
        message={deleting && `Xoá khung ${formatTime(deleting.start_time)}–${formatTime(deleting.end_time)} ngày ${formatDate(deleting.service_date)}?`}
        onConfirm={doDelete} onClose={() => setDeleting(null)} />
    </div>
  );
};
