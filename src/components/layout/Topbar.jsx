import React from 'react';
import { Phone, MapPin, LogIn } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDate, toISODate } from '../../utils/formatters';

export const Topbar = () => {
  const { currentUser, setTab } = useApp();
  return (
    <header className="topbar">
      <div className="topbar-info">
        <span>{formatDate(toISODate(), true)}</span>
        <span className="hide-sm"><MapPin size={14} /> 96A Trần Phú, Hà Đông, Hà Nội</span>
        <span className="hide-sm"><Phone size={14} /> 1900 6868</span>
      </div>
      {!currentUser && (
        <button className="btn btn-primary btn-sm" onClick={() => setTab('auth')}><LogIn size={16} /> Đăng nhập để đặt bàn</button>
      )}
    </header>
  );
};
