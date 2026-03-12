import styles from './StatsCard.module.css';

export default function StatsCard({ icon: Icon, label, value, subtitle, variant = 'primary' }) {
  return (
    <div className={styles.card}>
      <div className={`${styles.iconWrap} ${styles[variant]}`}>
        <Icon size={22} />
      </div>
      <div className={styles.info}>
        <p className={styles.label}>{label}</p>
        <p className={styles.value}>{value}</p>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    </div>
  );
}
