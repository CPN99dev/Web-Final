import React, { useState } from 'react';
import { Loader2, Save, KeyRound } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { PageHeader, Field, Badge } from '../components/ui/UI';
import { ROLE_LABEL, formatDateTime } from '../utils/formatters';

// Hồ sơ: cập nhật thông tin liên hệ & đổi mật khẩu
export const ProfileView = () => {
  const { currentUser, setCurrentUser, toast } = useApp();
  const [form, setForm] = useState({ full_name: currentUser.full_name, phone: currentUser.phone || '', email: currentUser.email });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [pwErr, setPwErr] = useState({});
  const [pwBusy, setPwBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Vui lòng nhập họ tên';
    if (!/^(0|\+84)\d{9,10}$/.test(form.phone.trim())) errs.phone = 'Số điện thoại không hợp lệ';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errs.email = 'Email không đúng định dạng';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const res = await api.updateProfile(form);
      setCurrentUser(res.user);
      toast(res.message);
    } catch (err) { setErrors(err.errors || {}); toast(err.message, 'error'); } finally { setBusy(false); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pw.current_password) errs.current_password = 'Vui lòng nhập mật khẩu hiện tại';
    if (pw.new_password.length < 8 || !/[a-z]/.test(pw.new_password) || !/[A-Z]/.test(pw.new_password) || !/\d/.test(pw.new_password)) {
      errs.new_password = 'Tối thiểu 8 ký tự, có chữ hoa, chữ thường và số';
    }
    if (pw.confirm !== pw.new_password) errs.confirm = 'Mật khẩu nhập lại không khớp';
    setPwErr(errs);
    if (Object.keys(errs).length) return;
    setPwBusy(true);
    try {
      const res = await api.changePassword({ current_password: pw.current_password, new_password: pw.new_password });
      toast(res.message);
      setPw({ current_password: '', new_password: '', confirm: '' });
    } catch (err) { setPwErr(err.errors || {}); toast(err.message, 'error'); } finally { setPwBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Hồ sơ cá nhân" subtitle="Thông tin liên hệ được điền sẵn khi bạn đặt bàn" />
      <div className="grid-2 align-start">
        {/* Nút save */}
        <form className="card" onSubmit={save} noValidate>
          <h3 className="card-title">Thông tin liên hệ</h3>
          <div className="profile-meta">
            <div className="avatar avatar-lg">{currentUser.full_name?.[0]}</div>
            <div>
              <strong>@{currentUser.username}</strong> <Badge tone="blue">{ROLE_LABEL[currentUser.role]}</Badge>
              <div className="muted small">Tham gia {formatDateTime(currentUser.created_at)}</div>
            </div>
          </div>
          <Field label="Họ và tên" error={errors.full_name} required>
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </Field>
          <Field label="Số điện thoại" error={errors.phone} required>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="Email" error={errors.email} required>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 size={16} className="spin" /> : <Save size={16} />} Lưu thay đổi</button>
        </form>

        {/* Change Password */}
        <form className="card" onSubmit={changePw} noValidate>
          <h3 className="card-title">Đổi mật khẩu</h3>
          <Field label="Mật khẩu hiện tại" error={pwErr.current_password} required>
            <input type="password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} autoComplete="current-password" />
          </Field>
          <Field label="Mật khẩu mới" error={pwErr.new_password} required>
            <input type="password" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} autoComplete="new-password" />
          </Field>
          <Field label="Nhập lại mật khẩu mới" error={pwErr.confirm} required>
            <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" />
          </Field>
          <button className="btn btn-primary" disabled={pwBusy}>{pwBusy ? <Loader2 size={16} className="spin" /> : <KeyRound size={16} />} Đổi mật khẩu</button>
        </form>
      </div>
    </div>
  );
};
