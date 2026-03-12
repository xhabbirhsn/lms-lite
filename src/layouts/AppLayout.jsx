import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.appLayout}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className={styles.appMain}>
        <Header onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <div className={styles.appContent}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
