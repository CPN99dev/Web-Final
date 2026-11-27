import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Users, Power } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { toISODate, slotText } from '../../utils/formatters';
import { PageHeader, Spinner, Badge, Modal, Field, ConfirmModal, Empty } from '../../components/ui/UI';

const emptyTable = { code: '', area_id: '', capacity: 4, status: 'active', note: '' };

// Sơ đồ bàn theo khu vực + xem tình trạng đặt theo khung giờ
export const TablesManager = () => {
  const { toast } = useApp();
  const [areas, setAreas] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [areaForm, setAreaForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  // Xem chiếm dụng theo khung giờ
  const [date, setDate] = useState(toISODate());
  const [slots, setSlots] = useState([]);
  const [slotId, setSlotId] = useState('');
  const [occupied, setOccupied] = useState({}); // table_id -> reservation

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getAreas(), api.getTables()])
      .then(([a, t]) => { setAreas(a); setTables(t); })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [toast]);
  useEffect(load, [load]);

  useEffect(() => {
    api.getSlots({ date }).then((s) => { setSlots(s); setSlotId((s.find((x) => !x.is_past) || s[0])?.id || ''); }).catch(() => setSlots([]));
  }, [date]);

  useEffect(() => {
    if (!slotId) { setOccupied({}); return; }
    api.searchReservations({ slot_id: slotId })
      .then((list) => setOccupied(Object.fromEntries(list.filter((r) => r.status !== 'cancelled').map((r) => [r.table_id, r]))))
      .catch(() => setOccupied({}));
  }, [slotId, tables]);

  const save = async () => {
    const errs = {};
    if (!/^[A-Za-z0-9-]{1,20}$/.test(form.code.trim())) errs.code = 'Mã bàn chỉ gồm chữ, số, dấu -';
    if (!form.area_id) errs.area_id = 'Chọn khu vực';
    const cap = Number(form.capacity);
    if (!Number.isInteger(cap) || cap < 1 || cap > 50) errs.capacity = 'Sức chứa 1–50';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const payload = { ...form, capacity: cap, area_id: Number(form.area_id) };
      const res = form.id ? await api.updateTable(form.id, payload) : await api.createTable(payload);
      toast(res.message); setForm(null); load();
    } catch (e) { setErrors(e.errors || {}); toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const saveArea = async () => {
    if (!areaForm.name.trim()) return setErrors({ name: 'Vui lòng nhập tên khu vực' });
    setSaving(true);
    try {
      const res = areaForm.id ? await api.updateArea(areaForm.id, areaForm) : await api.createArea(areaForm);
      toast(res.message); setAreaForm(null); load();
    } catch (e) { setErrors(e.errors || {}); toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const toggle = async (t) => {
    try {
      const res = await api.setTableStatus(t.id, t.status === 'active' ? 'suspended' : 'active');
      toast(res.message); load();
    } catch (e) { toast(e.message, 'error'); }
  };

  const doDelete = async () => {
    setSaving(true);
    try {
      const res = deleting.type === 'table' ? await api.deleteTable(deleting.item.id) : await api.deleteArea(deleting.item.id);
      toast(res.message); load();
    } catch (e) { toast(e.message, 'error'); } finally { setSaving(false); setDeleting(null); }
  };

  const openTable = (t, areaId) => { setErrors({}); setForm(t ? { ...t, note: t.note || '' } : { ...emptyTable, area_id: areaId || areas[0]?.id || '' }); };
  const openArea = (a) => { setErrors({}); setAreaForm(a ? { ...a, description: a.description || '' } : { name: '', description: '' }); };

  return (
    <div>
      <PageHeader title="Sơ đồ bàn" subtitle="Quản lý bàn theo khu vực, sức chứa và trạng thái khai thác"
        actions={<>
          <button className="btn btn-ghost" onClick={() => openArea(null)}><Plus size={16} /> Khu vực</button>
          <button className="btn btn-primary" onClick={() => openTable(null)}><Plus size={16} /> Bàn</button>
        </>} />

      <div className="card occupancy-bar">
        <strong>Xem tình trạng đặt:</strong>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <select value={slotId} onChange={(e) => setSlotId(e.target.value)}>
          {!slots.length && <option value="">Không có khung giờ</option>}
          {slots.map((s) => <option key={s.id} value={s.id}>{slotText(s)}</option>)}
        </select>
        <span className="legend"><i className="lg-free" /> Trống <i className="lg-busy" /> Đã đặt <i className="lg-off" /> Tạm ngừng</span>
      </div>

      {loading ? <Spinner /> : !areas.length ? <Empty title="Chưa có khu vực" /> : areas.map((a) => {
        const list = tables.filter((t) => t.area_id === a.id);
        return (
          <section key={a.id} className="area-block">
            <div className="area-head">
              <h2 className="section-title">{a.name} <small>{a.description}</small></h2>
              <div className="row-gap">
                <button className="btn btn-ghost btn-sm" onClick={() => openTable(null, a.id)}><Plus size={14} /> Thêm bàn</button>
                <button className="icon-btn" onClick={() => openArea(a)} title="Sửa khu vực"><Pencil size={15} /></button>
                <button className="icon-btn danger" onClick={() => setDeleting({ type: 'area', item: a })} title="Xoá khu vực"><Trash2 size={15} /></button>
              </div>
            </div>
            {!list.length ? <p className="muted small">Chưa có bàn trong khu vực này.</p> : (
              <div className="floor">
                {list.map((t) => {
                  const r = occupied[t.id];
                  const state = t.status !== 'active' ? 'off' : r ? 'busy' : 'free';
                  return (
                    <div key={t.id} className={`floor-table st-${state}`} style={{ '--seats': Math.min(t.capacity, 12) }}>
                      <div className="ft-code">{t.code}</div>
                      <div className="ft-cap"><Users size={12} /> {t.capacity}</div>
                      {r && <div className="ft-res" title={r.contact_name}>{r.code}</div>}
                      {t.status !== 'active' && <Badge tone="gray">Tạm ngừng</Badge>}
                      {t.note && <div className="ft-note">{t.note}</div>}
                      <div className="ft-tools">
                        <button className="icon-btn" onClick={() => toggle(t)} title={t.status === 'active' ? 'Tạm ngừng' : 'Hoạt động lại'}><Power size={14} /></button>
                        <button className="icon-btn" onClick={() => openTable(t)} title="Sửa"><Pencil size={14} /></button>
                        <button className="icon-btn danger" onClick={() => setDeleting({ type: 'table', item: t })} title="Xoá"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      <Modal open={!!form} title={form?.id ? `Sửa bàn ${form.code}` : 'Thêm bàn'} onClose={() => setForm(null)} size="sm"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setForm(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Lưu</button>
        </>}>
        {form && (
          <>
            <div className="grid-2">
              <Field label="Mã bàn" error={errors.code} required><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} autoFocus /></Field>
              <Field label="Sức chứa" error={errors.capacity} required><input type="number" min="1" max="50" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></Field>
            </div>
            <Field label="Khu vực" error={errors.area_id} required>
              <select value={form.area_id} onChange={(e) => setForm({ ...form, area_id: e.target.value })}>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </Field>
            <Field label="Trạng thái khai thác">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Đang hoạt động</option>
                <option value="suspended">Tạm ngừng phục vụ</option>
              </select>
            </Field>
            <Field label="Ghi chú"><input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="VD: cạnh cửa sổ" /></Field>
          </>
        )}
      </Modal>

      <Modal open={!!areaForm} title={areaForm?.id ? 'Sửa khu vực' : 'Thêm khu vực'} onClose={() => setAreaForm(null)} size="sm"
        footer={<>
          <button className="btn btn-ghost" onClick={() => setAreaForm(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={saveArea} disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Lưu</button>
        </>}>
        {areaForm && (
          <>
            <Field label="Tên khu vực" error={errors.name} required><input value={areaForm.name} onChange={(e) => setAreaForm({ ...areaForm, name: e.target.value })} autoFocus /></Field>
            <Field label="Mô tả"><input value={areaForm.description} onChange={(e) => setAreaForm({ ...areaForm, description: e.target.value })} /></Field>
          </>
        )}
      </Modal>

      <ConfirmModal open={!!deleting} danger title="Xác nhận xoá" confirmText="Xoá" busy={saving}
        message={deleting && (deleting.type === 'table' ? `Xoá bàn ${deleting.item.code}?` : `Xoá khu vực "${deleting.item.name}"?`)}
        onConfirm={doDelete} onClose={() => setDeleting(null)} />
    </div>
  );
};
