import React, { useEffect, useMemo, useState } from 'react';
import { Search, Users, MapPin, Armchair, Minus, Plus, ArrowLeft, Loader2, CheckCircle2, CalendarClock } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { formatVND, formatDate, toISODate, addDays, slotText } from '../utils/formatters';
import { PageHeader, Field, Spinner, Empty } from '../components/ui/UI';
import { DishImage } from '../components/ui/DishImage';

const STEPS = ['Tìm bàn', 'Thông tin & chọn món', 'Hoàn tất'];

export const BookingView = () => {
  const { currentUser, toast, setTab } = useApp();
  const [step, setStep] = useState(0);
  const [areas, setAreas] = useState([]);
  const [slots, setSlots] = useState([]);
  const [search, setSearch] = useState({ date: toISODate(), slot_id: '', guests: 2, area_id: '' });
  const [searchErr, setSearchErr] = useState({});
  const [result, setResult] = useState(null); // { slot, tables }
  const [searching, setSearching] = useState(false);
  const [table, setTable] = useState(null);

  const [contact, setContact] = useState({
    contact_name: currentUser.full_name || '', contact_phone: currentUser.phone || '', contact_email: currentUser.email || '', note: ''
  });
  const [contactErr, setContactErr] = useState({});
  const [dishes, setDishes] = useState([]);
  const [cart, setCart] = useState({}); // dish_id -> qty
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => { api.getAreas().then(setAreas).catch(() => {}); }, []);

  // Tải khung giờ còn mở của ngày đã chọn
  useEffect(() => {
    if (!search.date) return;
    let alive = true;
    api.getSlots({ date: search.date })
      .then((s) => {
        if (!alive) return;
        setSlots(s);
        setSearch((p) => ({ ...p, slot_id: s.some((x) => String(x.id) === String(p.slot_id)) ? p.slot_id : (s[0]?.id || '') }));
      })
      .catch((e) => toast(e.message, 'error'));
    return () => { alive = false; };
  }, [search.date, toast]);

  const findTables = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!search.date) errs.date = 'Vui lòng chọn ngày';
    else if (search.date < toISODate()) errs.date = 'Không thể đặt bàn cho ngày đã qua';
    if (!search.slot_id) errs.slot_id = slots.length ? 'Vui lòng chọn khung giờ' : 'Ngày này chưa có khung giờ nhận đặt';
    const g = Number(search.guests);
    if (!Number.isInteger(g) || g < 1) errs.guests = 'Số người phải là số nguyên ≥ 1';
    else if (g > 30) errs.guests = 'Tối đa 30 người, đoàn lớn hơn vui lòng gọi nhà hàng';
    setSearchErr(errs);
    if (Object.keys(errs).length) return;
    setSearching(true);
    try {
      setResult(await api.findTables({ slot_id: search.slot_id, guests: g, area_id: search.area_id }));
    } catch (err) {
      setResult(null);
      setSearchErr(err.errors && Object.keys(err.errors).length ? err.errors : { form: err.message });
    } finally { setSearching(false); }
  };

  const chooseTable = async (t) => {
    setTable(t);
    setStep(1);
    if (!dishes.length) api.getDishes({ status: 'available' }).then(setDishes).catch(() => {});
  };

  // Tăng/giảm số lượng dựa trên giá trị hiện tại (an toàn khi bấm nhanh liên tiếp)
  const changeQty = (id, delta) => setCart((c) => {
    const n = { ...c };
    const q = (c[id] || 0) + delta;
    if (q <= 0) delete n[id]; else n[id] = Math.min(q, 99);
    return n;
  });
  const cartLines = useMemo(() => dishes.filter((d) => cart[d.id]).map((d) => ({ ...d, qty: cart[d.id], subtotal: d.price * cart[d.id] })), [dishes, cart]);
  const total = cartLines.reduce((s, l) => s + l.subtotal, 0);

  const confirm = async () => {
    const errs = {};
    if (!contact.contact_name.trim()) errs.contact_name = 'Vui lòng nhập tên người liên hệ';
    if (!/^(0|\+84)\d{9,10}$/.test(contact.contact_phone.trim())) errs.contact_phone = 'Số điện thoại không hợp lệ';
    if (contact.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.contact_email.trim())) errs.contact_email = 'Email không đúng định dạng';
    if (contact.note.length > 500) errs.note = 'Ghi chú tối đa 500 ký tự';
    setContactErr(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const res = await api.createReservation({
        slot_id: Number(search.slot_id), table_id: table.id, guest_count: Number(search.guests), ...contact,
        items: Object.entries(cart).map(([dish_id, quantity]) => ({ dish_id: Number(dish_id), quantity }))
      });
      setDone(res.reservation);
      setStep(2);
      toast(res.message);
    } catch (err) {
      setContactErr(err.errors || {});
      toast(err.message, 'error');
      // Bàn vừa bị đặt / khung giờ đóng -> quay lại tìm bàn
      if (err.status === 409 && !/Món/.test(err.message)) { setStep(0); findTables(); }
    } finally { setSaving(false); }
  };

  const restart = () => { setStep(0); setTable(null); setCart({}); setDone(null); setResult(null); setContact((c) => ({ ...c, note: '' })); };

  const slot = result?.slot;
  return (
    <div>
      <PageHeader title="Đặt bàn" subtitle="Chọn ngày, khung giờ, số người — hệ thống chỉ hiện bàn còn trống và đủ chỗ" />
      <ol className="stepper">
        {STEPS.map((s, i) => <li key={s} className={i === step ? 'current' : i < step ? 'done' : ''}><span>{i + 1}</span>{s}</li>)}
      </ol>

      {step === 0 && (
        <>
          <form className="card search-card" onSubmit={findTables} noValidate>
            <Field label="Ngày" error={searchErr.date} required>
              <input type="date" min={toISODate()} max={addDays(toISODate(), 60)} value={search.date}
                onChange={(e) => setSearch({ ...search, date: e.target.value })} />
            </Field>
            <Field label="Khung giờ" error={searchErr.slot_id} required>
              <select value={search.slot_id} onChange={(e) => setSearch({ ...search, slot_id: e.target.value })}>
                {!slots.length && <option value="">— Không có khung giờ —</option>}
                {slots.map((s) => <option key={s.id} value={s.id}>{slotText(s)}</option>)}
              </select>
            </Field>
            <Field label="Số người" error={searchErr.guests} required>
              <input type="number" min="1" max="30" value={search.guests} onChange={(e) => setSearch({ ...search, guests: e.target.value })} />
            </Field>
            <Field label="Khu vực">
              <select value={search.area_id} onChange={(e) => setSearch({ ...search, area_id: e.target.value })}>
                <option value="">Tất cả khu vực</option>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </Field>
            <button className="btn btn-primary search-btn" disabled={searching}>
              {searching ? <Loader2 size={16} className="spin" /> : <Search size={16} />} Tìm bàn trống
            </button>
          </form>
          {searchErr.form && <div className="alert alert-error">{searchErr.form}</div>}

          {searching ? <Spinner text="Đang tìm bàn..." /> : result && (
            <>
              <h2 className="section-title">
                {result.tables.length} bàn phù hợp <small>{formatDate(slot.service_date, true)} · {slotText(slot)} · {search.guests} người</small>
              </h2>
              {!result.tables.length ? (
                <Empty icon={Armchair} title="Không còn bàn phù hợp" text="Hãy thử khung giờ khác, khu vực khác hoặc giảm số người." />
              ) : (
                <div className="table-grid">
                  {result.tables.map((t) => (
                    <button key={t.id} className="table-card" onClick={() => chooseTable(t)}>
                      <div className="table-code">{t.code}</div>
                      <div className="muted small"><MapPin size={13} /> {t.area_name}</div>
                      <div className="small"><Users size={13} /> Tối đa {t.capacity} người</div>
                      {t.note && <div className="muted small">{t.note}</div>}
                      <span className="btn btn-primary btn-sm">Chọn bàn</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {step === 1 && table && (
        <div className="booking-layout">
          <div>
            <div className="card">
              <h3 className="card-title">Thông tin liên hệ</h3>
              <div className="grid-2">
                <Field label="Người liên hệ" error={contactErr.contact_name} required>
                  <input value={contact.contact_name} onChange={(e) => setContact({ ...contact, contact_name: e.target.value })} />
                </Field>
                <Field label="Số điện thoại" error={contactErr.contact_phone} required>
                  <input value={contact.contact_phone} onChange={(e) => setContact({ ...contact, contact_phone: e.target.value })} />
                </Field>
              </div>
              <Field label="Email" error={contactErr.contact_email}>
                <input type="email" value={contact.contact_email} onChange={(e) => setContact({ ...contact, contact_email: e.target.value })} />
              </Field>
              <Field label="Ghi chú" error={contactErr.note} hint={`${contact.note.length}/500 — VD: cần ghế em bé, tổ chức sinh nhật...`}>
                <textarea rows="2" value={contact.note} onChange={(e) => setContact({ ...contact, note: e.target.value })} />
              </Field>
            </div>

            <div className="card">
              <h3 className="card-title">Chọn món trước <small className="muted">(không bắt buộc)</small></h3>
              {!dishes.length ? <Spinner /> : (
                <div className="preorder-list">
                  {dishes.map((d) => (
                    <div key={d.id} className="preorder-item">
                      <DishImage dish={d} className="sm" />
                      <div className="grow">
                        <strong>{d.name}</strong>
                        <div className="muted small">{d.category_name} · {formatVND(d.price)}</div>
                      </div>
                      <div className="qty">
                        <button type="button" onClick={() => changeQty(d.id, -1)} disabled={!cart[d.id]} aria-label="Bớt"><Minus size={14} /></button>
                        <span>{cart[d.id] || 0}</span>
                        <button type="button" onClick={() => changeQty(d.id, 1)} aria-label="Thêm"><Plus size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="card summary">
            <h3 className="card-title">Tóm tắt phiếu đặt</h3>
            <dl className="kv">
              <dt>Ngày</dt><dd>{formatDate(slot.service_date, true)}</dd>
              <dt>Khung giờ</dt><dd>{slotText(slot)}</dd>
              <dt>Bàn</dt><dd>{table.code} · {table.area_name}</dd>
              <dt>Số người</dt><dd>{search.guests} / {table.capacity} chỗ</dd>
            </dl>
            <hr />
            {cartLines.length ? (
              <ul className="lines">
                {cartLines.map((l) => <li key={l.id}><span>{l.qty} × {l.name}</span><span>{formatVND(l.subtotal)}</span></li>)}
              </ul>
            ) : <p className="muted small">Chưa chọn món trước.</p>}
            <div className="total"><span>Tạm tính</span><strong>{formatVND(total)}</strong></div>
            <p className="muted small">Giá tính theo đơn giá hiện tại và được chốt khi xác nhận.</p>
            <button className="btn btn-primary btn-block" onClick={confirm} disabled={saving}>
              {saving && <Loader2 size={16} className="spin" />} Xác nhận đặt bàn
            </button>
            <button className="btn btn-ghost btn-block" onClick={() => setStep(0)} disabled={saving}><ArrowLeft size={16} /> Chọn bàn khác</button>
          </aside>
        </div>
      )}

      {step === 2 && done && (
        <div className="card success-card">
          <CheckCircle2 size={56} className="ok" />
          <h2>Đặt bàn thành công!</h2>
          <p>Mã phiếu của bạn</p>
          <div className="res-code">{done.code}</div>
          <p className="muted">
            <CalendarClock size={15} /> {formatDate(done.service_date, true)} · {slotText(done)} · Bàn {done.table_code} ({done.area_name}) · {done.guest_count} người
          </p>
          {done.total_amount > 0 && <p>Tiền món đặt trước: <strong>{formatVND(done.total_amount)}</strong></p>}
          <div className="row-center">
            <button className="btn btn-primary" onClick={() => setTab('history')}>Xem lịch sử đặt bàn</button>
            <button className="btn btn-ghost" onClick={restart}>Đặt thêm bàn</button>
          </div>
        </div>
      )}
    </div>
  );
};
