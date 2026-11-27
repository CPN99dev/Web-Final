import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp, defaultTab } from './context/AppContext';
import { ToastContainer, Spinner } from './components/ui/UI';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { AuthPage } from './pages/AuthPage';
import { MenuView } from './pages/MenuView';
import { BookingView } from './pages/BookingView';
import { MyReservationsView } from './pages/MyReservationsView';
import { ProfileView } from './pages/ProfileView';
import { ReservationsManager } from './pages/staff/ReservationsManager';
import { MenuManager } from './pages/staff/MenuManager';
import { TablesManager } from './pages/staff/TablesManager';
import { SlotsManager } from './pages/staff/SlotsManager';
import { StatsView } from './pages/staff/StatsView';
import { UsersManager } from './pages/staff/UsersManager';
import './App.css';

// Bảng định tuyến theo tab + vai trò được phép (kiểm tra lại ở phía máy chủ)
const ROUTES = {
  menu: { view: MenuView, roles: ['guest', 'customer'] },
  booking: { view: BookingView, roles: ['customer'] },
  history: { view: MyReservationsView, roles: ['customer'] },
  profile: { view: ProfileView, roles: ['customer', 'staff', 'admin'] },
  reservations: { view: ReservationsManager, roles: ['staff', 'admin'] },
  'menu-admin': { view: MenuManager, roles: ['staff', 'admin'] },
  tables: { view: TablesManager, roles: ['staff', 'admin'] },
  slots: { view: SlotsManager, roles: ['staff', 'admin'] },
  stats: { view: StatsView, roles: ['staff', 'admin'] },
  users: { view: UsersManager, roles: ['admin'] }
};

export const App = () => {
  const { currentUser, booting, tab } = useApp();

  if (booting) return <div className="boot"><Spinner text="Đang khởi động..." /></div>;

  const role = currentUser?.role || 'guest';
  const route = ROUTES[tab];
  const showAuth = tab === 'auth' || !route || !route.roles.includes(role);

  if (showAuth && !currentUser) {
    return (<><AuthPage /><ToastContainer /></>);
  }

  // Đã đăng nhập nhưng mở tab không thuộc vai trò -> về trang mặc định
  const View = showAuth ? ROUTES[defaultTab(currentUser)].view : route.view;
  return (
    <>
      <div className="app-shell">
        <Sidebar />
        <div className="main-wrapper">
          <Topbar />
          <main className="content">
            <AnimatePresence mode="wait">
              <motion.div key={tab}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}>
                <View />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <ToastContainer />
    </>
  );
};

export default App;
