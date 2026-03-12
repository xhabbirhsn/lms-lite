import { useState, useEffect, useCallback } from 'react';

export default function useApi(apiFn, { immediate = true, args = [] } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...params) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn(...params);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  useEffect(() => {
    if (immediate) {
      execute(...args);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, setData, loading, error, execute };
}
