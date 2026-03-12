import { Inbox } from 'lucide-react';
import styles from './EmptyState.module.css';

export default function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className={styles.empty}>
      <div className={styles.iconWrap}>
        <Icon size={28} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
