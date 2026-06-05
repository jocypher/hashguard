import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { api } from '@/lib/api';
import { formatBytes, truncateHash, copyToClipboard } from '@/lib/utils';
import type { FileRecord, UploadStatus } from '@/types';
import styles from './UploadPage.module.css';

export function UploadPage() {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [result, setResult] = useState<FileRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    setStatus('uploading');
    setError(null);
    setResult(null);

    try {
      const res = await api.files.upload(file);
      setResult(res.data);
      setStatus('success');
    } catch (err: any) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: 50 * 1024 * 1024,
  });

  async function handleCopy(key: string, value: string) {
    await copyToClipboard(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  const hashEntries = result
    ? ([
        ['MD5', result.hashes.md5, '⚠ Legacy — not for security'],
        ['SHA-1', result.hashes.sha1, '⚠ Deprecated — collision-vulnerable'],
        ['SHA-256', result.hashes.sha256, '✓ Bitcoin proof-of-work algorithm'],
        ['SHA-512', result.hashes.sha512, '✓ Strongest — 512-bit output'],
      ] as const)
    : [];

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Upload & Hash</h1>
        <p className={styles.subtitle}>
          Drop any file to generate its cryptographic fingerprint.
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''} ${status === 'uploading' ? styles.dropzoneLoading : ''}`}
      >
        <input {...getInputProps()} />
        {status === 'uploading' ? (
          <div className={styles.uploading}>
            <span className={styles.spinner} />
            <span>Computing hashes…</span>
          </div>
        ) : isDragActive ? (
          <p className={styles.dropText}>Release to hash</p>
        ) : (
          <div className={styles.dropIdle}>
            <span className={styles.dropIcon}>⬡</span>
            <p className={styles.dropText}>Drag a file here, or click to select</p>
            <p className={styles.dropHint}>Max 50 MB · Any file type</p>
          </div>
        )}
      </div>

      {error && (
        <div className={styles.errorBanner}>
          <span>⚠</span> {error}
        </div>
      )}

      {result && (
        <div className={styles.result}>
          <div className={styles.resultHeader}>
            <div className={styles.fileInfo}>
              <span className={styles.fileName}>{result.originalName}</span>
              <span className={styles.fileMeta}>
                {formatBytes(result.fileSize)} · {result.mimeType}
              </span>
            </div>
            <div className={styles.sealBadge}>
              <span className={styles.sealLabel}>Integrity Seal</span>
              <code className={styles.sealValue}>{truncateHash(result.integritySeal, 8)}</code>
            </div>
          </div>

          <div className={styles.hashTable}>
            {hashEntries.map(([algo, hash, note]) => (
              <div key={algo} className={styles.hashRow}>
                <div className={styles.hashMeta}>
                  <span className={styles.hashAlgo}>{algo}</span>
                  <span className={styles.hashNote}>{note}</span>
                </div>
                <div className={styles.hashValueRow}>
                  <code className={styles.hashValue}>{hash}</code>
                  <button
                    className={styles.copyBtn}
                    onClick={() => handleCopy(algo, hash)}
                    title="Copy hash"
                  >
                    {copiedKey === algo ? '✓' : '⎘'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.learnBox}>
            <h3 className={styles.learnTitle}>🔗 Blockchain Connection</h3>
            <p>
              The <strong>SHA-256</strong> above is the file's deterministic identity — identical
              to how Bitcoin creates a transaction ID. Change even one bit in the file and every
              hash changes completely (<em>avalanche effect</em>). Your{' '}
              <strong>Integrity Seal</strong> chains filename + size + sha256 together,
              mirroring how a Merkle root binds transactions into a block.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
