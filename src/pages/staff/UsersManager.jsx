import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Lock, Unlock, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { ROLE_LABEL, formatDateTime } from '../../utils/formatters';
import { PageHeader, Spinner, Empty, Badge, Modal, Field, ConfirmModal } from '../../components/ui/UI';

const emptyUser = { full_name: '', username: '', email: '', phone: '', password: '', role: 'staff' };

// Quản trị viên: tạo tài khoản nhân viên, đổi vai trò, khoá/mở khoá
export const UsersManager = () => {
  const { toast, currentUser } = useApp();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [locking, setLocking] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    api.getUsers({ q, role }).then(setList).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false));
  }, [q, role, toast]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const save = async () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Vui lòng nhập họ tên';
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username)) errs.username = '3–30 ký tự: chữ, số, _';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) errs.email = 'Email không hợp lệ';
    if (form.phone && !/^(0|\+84)\d{9,10}$/.test(form.phone)) errs.phone = 'SĐT không hợp lệ';
    if (form.password.length < 8 || !/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password) || !/\d/.test(form.password)) errs.password = '≥ 8 ký tự, có chữ hoa, chữ thường, số';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try { const res = await api.createUser(form); toast(res.message); setForm(null); load(); }
    catch (e) { setErrors(e.errors || {}); toast(e.message, 'error'); } finally { setSaving(false); }
  };

  const changeRole = async (u, newRole) => {
    try { const res = await api.updateUser(u.id, { role: newRole }); toast(res.message); load(); } catch (e) { toast(e.message, 'error'); }
  };
  const doLock = async () => {
    setSaving(true);
    try {
      const res = await api.updateUser(locking.id, { status: locking.status === 'active' ? 'locked' : 'active' });
      toast(res.message); load();
    } catch (e) { toast(e.message, 'error'); } finally { setSaving(false); setLocking(null); }
  };

  return (
    <div>
      <PageHeader title="Quản lý tài khoản" subtitle="Tạo tài khoản nhân viên, phân quyền và khoá tài khoản vi phạm"
        actions={<button className="btn btn-primary" onClick={() => { setErrors({}); setForm({ ...emptyUser }); }}><Plus size={16} /> Tạo tài khoản</button>} />

      <div className="card filter-bar">
        <div className="input-icon grow"><Search size={16} /><input placeholder="Tìm theo tên, email, SĐT..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Mọi vai trò</option>
          {Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : !list.length ? <Empty title="Không có tài khoản" /> : (
        <div className="card no-pad scroll-x">
          <table className="tbl">
            <thead><tr><th>Tài khoản</th><th>Liên hệ</th><th>Vai trò</th><th className="num">Phiếu đặt</th><th>Trạng thái</th><th>Tạo lúc</th><th /></tr></thead>
            <tbody>
              {list.map((u) => {
                const self = u.id === currentUser.id;
                return (
                  <tr key={u.id}>
                    <td><strong>{u.full_name}</strong><div className="muted small">@{u.username}</div></td>
                    <td>{u.email}<div className="muted small">{u.phone}</div></td>
                    <td>
                      <select value={u.role} disabled={self} onChange={(e) => changeRole(u, e.target.value)}>
                        {Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td className="num">{u.reservation_count}</td>
                    <td>{u.status === 'active' ? <Badge tone="green">Hoạt động</Badge> : <Badge tone="red">Đã khoá</Badge>}</td>
                    <td className="small">{formatDateTime(u.created_at)}</td>
                    <td className="actions">
                      {!self && (
                        <button className={`btn btn-sm ${u.status === 'active' ? 'btn-danger-ghost' : 'btn-ghost'}`} onClick={() => setLocking(u)}>
                          {u.status === 'active' ? <><Lock size={14} /> Khoá</> : <><Unlock size={14} /> Mở khoá</>}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!form} title="Tạo tài khoản" onClose={() => setForm(null)}
        footer={<>
          <button className="btn btn-ghost" onClick={() => setForm(null)}>Huỷ</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Loader2 size={16} className="spin" />} Tạo</button>
        </>}>
        {form && (
          <>
            <Field label="Họ và tên" error={errors.full_name} required><input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} autoFocus /></Field>
            <div className="grid-2">
              <Field label="Tên đăng nhập" error={errors.username} required><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></Field>
              <Field label="Vai trò" required>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  {Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Field>
            </div>
            <div className="grid-2">
              <Field label="Email" error={errors.email} required><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Số điện thoại" error={errors.phone}><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            </div>
            <Field label="Mật khẩu ban đầu" error={errors.password} required><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" /></Field>
          </>
        )}
      </Modal>

      <ConfirmModal open={!!locking} danger={locking?.status === 'active'} busy={saving}
        title={locking?.status === 'active' ? 'Khoá tài khoản' : 'Mở khoá tài khoản'}
        confirmText={locking?.status === 'active' ? 'Khoá' : 'Mở khoá'}
        message={locking && (locking.status === 'active'
          ? `Khoá tài khoản @${locking.username}? Người dùng sẽ bị đăng xuất ngay và không thể đăng nhập.`
          : `Mở khoá tài khoản @${locking.username}?`)}
        onConfirm={doLock} onClose={() => setLocking(null)} />
    </div>
  );
};
