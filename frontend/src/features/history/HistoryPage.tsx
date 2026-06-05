import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { formatBytes, truncateHash, formatDate } from '@/lib/utils';
import type { FileRecord, VerifyResult, VerifyStatus } from '@/types';
import styles from './HistoryPage.module.css';

export function HistoryPage() {
  const [records, setRecords] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verifyState, setVerifyState] = useState<Record<string, { status: VerifyStatus; result?: VerifyResult }>>({});

  async function loadRecords() {
    try {
      setLoading(true);
      const res = await api.files.list();
      setRecords(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadRecords(); }, []);

  async function handleVerify(id: string) {
    setVerifyState(prev => ({ ...prev, [id]: { status: 'verifying' } }));
    try {
      const res = await api.files.verify(id);
      setVerifyState(prev => ({
        ...prev,
        [id]: { status: res.data.isIntact ? 'intact' : 'tampered', result: res.data },
      }));
    } catch (err: any) {
      setVerifyState(prev => ({ ...prev, [id]: { status: 'error' } }));
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this record and its file?')) return;
    await api.files.delete(id);
    setRecords(prev => prev.filter(r => r.id !== id));
  }

  if (loading) return <div className={styles.loading}><span className={styles.spinner} /> Loading records…</div>;
  if (error) return <div className={styles.error}>Error: {error}</div>;

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>File History</h1>
        <p className={styles.subtitle}>{records.length} record{records.length !== 1 ? 's' : ''} stored</p>
      </div>

      {records.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>⬡</span>
          <p>No files hashed yet. Upload one to start.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {records.map(record => {
            const vs = verifyState[record.id];
            return (
              <div key={record.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <div className={styles.cardInfo}>
                    <span className={styles.cardName}>{record.originalName}</span>
                    <span className={styles.cardMeta}>
                      {formatBytes(record.fileSize)} · {formatDate(record.createdAt)}
                    </span>
                  </div>
                  <div className={styles.cardActions}>
                    <button
                      className={styles.verifyBtn}
                      onClick={() => handleVerify(record.id)}
                      disabled={vs?.status === 'verifying'}
                    >
                      {vs?.status === 'verifying' ? '…' : 'Verify'}
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(record.id)}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className={styles.hashGrid}>
                  {(['sha256', 'sha512', 'sha1', 'md5'] as const).map(algo => (
                    <div key={algo} className={styles.hashCell}>
                      <span className={styles.hashLabel}>{algo.toUpperCase()}</span>
                      <code className={styles.hashVal}>{truncateHash(record.hashes[algo], 10)}</code>
                    </div>
                  ))}
                </div>

                {vs && vs.status !== 'verifying' && vs.result && (
                  <div className={`${styles.verifyResult} ${vs.status === 'intact' ? styles.intact : styles.tampered}`}>
                    {vs.status === 'intact' ? (
                      <span>✓ File is intact — stored hash matches disk hash</span>
                    ) : (
                      <span>⚠ Hash mismatch detected — file may have been modified</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
