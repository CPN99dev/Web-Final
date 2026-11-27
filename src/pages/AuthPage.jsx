import React, { useState } from 'react';
import { UtensilsCrossed, Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Field } from '../components/ui/UI';

// Kiểm tra dữ liệu phía client (máy chủ vẫn kiểm tra lại)
const validateRegister = (f) => {
  const e = {};
  if (!f.full_name.trim()) e.full_name = 'Vui lòng nhập họ tên';
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(f.username)) e.username = 'Tên đăng nhập 3–30 ký tự, chỉ gồm chữ, số và dấu _';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Email không đúng định dạng';
  if (!/^(0|\+84)\d{9,10}$/.test(f.phone.trim())) e.phone = 'Số điện thoại không hợp lệ (VD: 0912345678)';
  if (f.password.length < 8) e.password = 'Mật khẩu tối thiểu 8 ký tự';
  else if (!/[a-z]/.test(f.password) || !/[A-Z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'Mật khẩu phải có chữ thường, chữ hoa và chữ số';
  if (f.confirm !== f.password) e.confirm = 'Mật khẩu nhập lại không khớp';
  return e;
};

export const AuthPage = () => {
  const { login, toast, setTab } = useApp();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [regForm, setRegForm] = useState({ full_name: '', username: '', email: '', phone: '', password: '', confirm: '' });

  const switchMode = (m) => { setMode(m); setErrors({}); setFormError(''); };

  const onLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginForm.identifier.trim()) errs.identifier = 'Vui lòng nhập tên đăng nhập hoặc email';
    if (!loginForm.password) errs.password = 'Vui lòng nhập mật khẩu';
    setErrors(errs); setFormError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await login(loginForm.identifier.trim(), loginForm.password);
    } catch (err) {
      setErrors(err.errors || {});
      setFormError(err.message);
    } finally { setBusy(false); }
  };

  const onRegister = async (e) => {
    e.preventDefault();
    const errs = validateRegister(regForm);
    setErrors(errs); setFormError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const { confirm: _c, ...payload } = regForm;
      const res = await api.register(payload);
      toast(res.message);
      setLoginForm({ identifier: regForm.username, password: '' });
      setRegForm({ full_name: '', username: '', email: '', phone: '', password: '', confirm: '' });
      switchMode('login');
    } catch (err) {
      setErrors(err.errors || {});
      setFormError(err.message);
    } finally { setBusy(false); }
  };

  const setL = (k) => (e) => setLoginForm({ ...loginForm, [k]: e.target.value });
  const setR = (k) => (e) => setRegForm({ ...regForm, [k]: e.target.value });
  const pwType = showPw ? 'text' : 'password';
  const PwToggle = (
    <button type="button" className="pw-toggle" onClick={() => setShowPw(!showPw)} aria-label="Hiện/ẩn mật khẩu">
      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="brand brand-lg">
          <div className="brand-logo"><UtensilsCrossed size={24} /></div>
          <div><strong>TableBook</strong><small>Nhà hàng & đặt bàn trực tuyến</small></div>
        </div>
        <h2>Đặt bàn trong 1 phút,<br />chọn món trước khi đến.</h2>
        <ul>
          <li>Tìm bàn trống theo ngày, khung giờ, số người và khu vực</li>
          <li>Đặt món trước, xem tổng tiền ngay khi đặt</li>
          <li>Theo dõi và huỷ phiếu đặt bất cứ lúc nào trước giờ hẹn</li>
        </ul>
        <button className="btn btn-light" onClick={() => setTab('menu')}><ArrowLeft size={16} /> Xem thực đơn</button>
      </div>

      <div className="auth-card">
        <div className="seg">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Đăng nhập</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Đăng ký</button>
        </div>

        {formError && <div className="alert alert-error">{formError}</div>}

        {mode === 'login' ? (
          <form onSubmit={onLogin} noValidate>
            <Field label="Tên đăng nhập hoặc email" error={errors.identifier} required>
              <input value={loginForm.identifier} onChange={setL('identifier')} autoComplete="username" autoFocus />
            </Field>
            <Field label="Mật khẩu" error={errors.password} required>
              <div className="input-wrap">
                <input type={pwType} value={loginForm.password} onChange={setL('password')} autoComplete="current-password" />
                {PwToggle}
              </div>
            </Field>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy && <Loader2 size={16} className="spin" />} Đăng nhập
            </button>
            <p className="muted small center">Chưa có tài khoản? <a onClick={() => switchMode('register')}>Đăng ký ngay</a></p>
          </form>
        ) : (
          <form onSubmit={onRegister} noValidate>
            <Field label="Họ và tên" error={errors.full_name} required>
              <input value={regForm.full_name} onChange={setR('full_name')} autoFocus />
            </Field>
            <div className="grid-2">
              <Field label="Tên đăng nhập" error={errors.username} required>
                <input value={regForm.username} onChange={setR('username')} autoComplete="username" />
              </Field>
              <Field label="Số điện thoại" error={errors.phone} required>
                <input value={regForm.phone} onChange={setR('phone')} inputMode="tel" />
              </Field>
            </div>
            <Field label="Email" error={errors.email} required>
              <input type="email" value={regForm.email} onChange={setR('email')} autoComplete="email" />
            </Field>
            <div className="grid-2">
              <Field label="Mật khẩu" error={errors.password} hint="≥ 8 ký tự, có chữ hoa, chữ thường, số" required>
                <div className="input-wrap">
                  <input type={pwType} value={regForm.password} onChange={setR('password')} autoComplete="new-password" />
                  {PwToggle}
                </div>
              </Field>
              <Field label="Nhập lại mật khẩu" error={errors.confirm} required>
                <input type={pwType} value={regForm.confirm} onChange={setR('confirm')} autoComplete="new-password" />
              </Field>
            </div>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy && <Loader2 size={16} className="spin" />} Tạo tài khoản
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
