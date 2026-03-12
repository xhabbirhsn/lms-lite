import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';
import styles from './ErrorState.module.css';

export default function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div className={styles.errorContainer}>
      <div className={styles.iconWrap}>
        <AlertCircle size={28} />
      </div>
      <h3>Error</h3>
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw size={16} />
          Try Again
        </Button>
      )}
    </div>
  );
}
