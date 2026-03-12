import styles from './FormField.module.css';

export default function FormField({ label, required, error, children, type = 'text', ...inputProps }) {
  const isSelect = type === 'select';

  return (
    <div className={styles.formGroup}>
      {label && (
        <label>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      {children ? (
        children
      ) : isSelect ? (
        <select
          className={`${styles.select} ${error ? styles.error : ''}`}
          {...inputProps}
        />
      ) : (
        <input
          type={type}
          className={`${styles.input} ${error ? styles.error : ''}`}
          {...inputProps}
        />
      )}
      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
}
