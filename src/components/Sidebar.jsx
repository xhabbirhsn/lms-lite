import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarCheck, X, BarChart3 } from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/employees', label: 'Employees', icon: Users },
  { path: '/attendance', label: 'Attendance', icon: CalendarCheck },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      {isOpen && <div className={styles.overlay} onClick={onClose} />}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close sidebar">
          <X size={20} />
        </button>

        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <BarChart3 size={20} />
          </div>
          <div className={styles.brandText}>
            <h1>LMS-LITE</h1>
            <span>HR Management</span>
          </div>
        </div>

        <nav className={styles.nav}>
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
              end={path === '/'}
              onClick={onClose}
            >
              <Icon className={styles.navIcon} size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.adminBadge}>
            <div className={styles.adminAvatar}>A</div>
            <div className={styles.adminInfo}>
              <p>Admin User</p>
              <span>HR Administrator</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
