import React from 'react';
import {
  UtensilsCrossed, CalendarPlus, History, UserRound, ClipboardList, BookOpen,
  LayoutGrid, Clock, BarChart3, Users, LogIn, LogOut
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLE_LABEL } from '../../utils/formatters';

const MENUS = {
  guest: [
    { key: 'menu', label: 'Thực đơn', icon: UtensilsCrossed },
    { key: 'auth', label: 'Đăng nhập / Đăng ký', icon: LogIn }
  ],
  customer: [
    { key: 'booking', label: 'Đặt bàn', icon: CalendarPlus },
    { key: 'menu', label: 'Thực đơn', icon: UtensilsCrossed },
    { key: 'history', label: 'Lịch sử đặt bàn', icon: History },
    { key: 'profile', label: 'Hồ sơ cá nhân', icon: UserRound }
  ],
  staff: [
    { key: 'reservations', label: 'Phiếu đặt bàn', icon: ClipboardList },
    { key: 'menu-admin', label: 'Quản lý thực đơn', icon: BookOpen },
    { key: 'tables', label: 'Sơ đồ bàn', icon: LayoutGrid },
    { key: 'slots', label: 'Khung phục vụ', icon: Clock },
    { key: 'stats', label: 'Thống kê', icon: BarChart3 },
    { key: 'profile', label: 'Hồ sơ cá nhân', icon: UserRound }
  ]
};

export const Sidebar = () => {
  const { currentUser, tab, setTab, logout } = useApp();
  const role = currentUser?.role || 'guest';
  let items = MENUS[role === 'admin' ? 'staff' : role];
  if (role === 'admin') items = [...items.slice(0, 5), { key: 'users', label: 'Tài khoản', icon: Users }, items[5]];

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => setTab(items[0].key)}>
        <div className="brand-logo"><UtensilsCrossed size={20} /></div>
        <div>
          <strong>TableBook</strong>
          <small>Nhà hàng & đặt bàn</small>
        </div>
      </div>

      <nav className="nav">
        {items.map(({ key, label, icon: I }) => (
          <button key={key} className={`nav-item ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
            <I size={18} /> <span>{label}</span>
          </button>
        ))}
      </nav>

      {currentUser && (
        <div className="sidebar-foot">
          <div className="me">
            <div className="avatar">{currentUser.full_name?.[0] || '?'}</div>
            <div className="me-text">
              <strong>{currentUser.full_name}</strong>
              <small>{ROLE_LABEL[currentUser.role]}</small>
            </div>
          </div>
          <button className="nav-item" onClick={logout}><LogOut size={18} /> <span>Đăng xuất</span></button>
        </div>
      )}
    </aside>
  );
};
