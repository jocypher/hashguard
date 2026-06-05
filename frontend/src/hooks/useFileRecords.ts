import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import type { FileRecord } from '@/types';

export function useFileRecords() {
  const [records, setRecords] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.files.list();
      setRecords(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = useCallback(async (id: string) => {
    await api.files.delete(id);
    setRecords(prev => prev.filter(r => r.id !== id));
  }, []);

  return { records, loading, error, reload: load, remove };
}
