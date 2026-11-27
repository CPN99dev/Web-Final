import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore, setUnauthorizedHandler } from '../services/api';

const AppContext = createContext(undefined);

// Tab mặc định theo vai trò
// eslint-disable-next-line react-refresh/only-export-components
export const defaultTab = (user) => (!user ? 'menu' : user.role === 'customer' ? 'booking' : 'reservations');

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState('menu');
  const [toasts, setToasts] = useState([]);

  // ---- Thông báo nổi (toast) ----
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  const dismissToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setCurrentUser(null);
    setTab('auth');
  }, []);

  // Token hết hạn/bị thu hồi -> buộc đăng nhập lại
  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      clearSession();
      toast(msg || 'Phiên đăng nhập đã kết thúc, vui lòng đăng nhập lại', 'error');
    });
  }, [clearSession, toast]);

  // Khôi phục phiên khi tải lại trang
  useEffect(() => {
    if (!tokenStore.get()) { setBooting(false); return; }
    api.me()
      .then(({ user }) => { setCurrentUser(user); setTab(defaultTab(user)); })
      .catch(() => tokenStore.clear())
      .finally(() => setBooting(false));
  }, []);

  const login = async (identifier, password) => {
    const { token, user } = await api.login(identifier, password);
    tokenStore.set(token);
    setCurrentUser(user);
    setTab(defaultTab(user));
    toast(`Xin chào, ${user.full_name}!`);
    return user;
  };

  const logout = async () => {
    try { await api.logout(); } catch { /* token có thể đã hết hạn */ }
    tokenStore.clear();
    setCurrentUser(null);
    setTab('auth');
    toast('Đã đăng xuất');
  };

  const value = {
    currentUser, setCurrentUser, booting,
    tab, setTab,
    login, logout,
    toast, toasts, dismissToast,
    isStaff: !!currentUser && ['staff', 'admin'].includes(currentUser.role),
    isAdmin: currentUser?.role === 'admin',
    isCustomer: currentUser?.role === 'customer'
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp phải nằm trong AppProvider');
  return ctx;
};
