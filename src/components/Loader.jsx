import styles from './Loader.module.css';

export default function Loader({ message = 'Loading...' }) {
  return (
    <div className={styles.loader}>
      <div className={styles.spinner} />
      <p>{message}</p>
    </div>
  );
}
