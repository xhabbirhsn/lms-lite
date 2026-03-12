import { useLocation } from 'react-router-dom';
import { Menu, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import styles from './Header.module.css';

const pageConfig = {
  '/': { title: 'Dashboard', description: 'Overview of your HR metrics' },
  '/employees': { title: 'Employees', description: 'Manage your workforce' },
  '/attendance': { title: 'Attendance', description: 'Track employee attendance' },
};

export default function Header({ onMenuToggle }) {
  const location = useLocation();
  const page = pageConfig[location.pathname] || pageConfig['/'];
  const today = format(new Date(), 'EEEE, MMM d, yyyy');

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={onMenuToggle} aria-label="Toggle menu">
          <Menu size={22} />
        </button>
        <div className={styles.pageInfo}>
          <h2>{page.title}</h2>
          <p>{page.description}</p>
        </div>
      </div>
      <div className={styles.right}>
        <div className={styles.dateDisplay}>
          <Calendar size={14} />
          {today}
        </div>
      </div>
    </header>
  );
}
