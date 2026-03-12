import styles from './StatusBadge.module.css';

export default function StatusBadge({ status }) {
  const variant = status === 'Present' ? 'present' : 'absent';

  return (
    <span className={`${styles.badge} ${styles[variant]}`}>
      <span className={styles.dot} />
      {status}
    </span>
  );
}
