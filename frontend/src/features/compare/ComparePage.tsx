import { useState } from 'react';
import { api } from '@/lib/api';
import { diffHexStrings } from '@/lib/utils';
import styles from './ComparePage.module.css';

const ALGORITHMS = ['md5', 'sha1', 'sha256', 'sha512'] as const;
type Algo = typeof ALGORITHMS[number];

export function ComparePage() {
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [algo, setAlgo] = useState<Algo>('sha256');
  const [hashA, setHashA] = useState<string | null>(null);
  const [hashB, setHashB] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCompute() {
    if (!textA || !textB) return;
    setLoading(true);
    setError(null);
    try {
      const [resA, resB] = await Promise.all([
        api.hashes.hashText(textA, algo),
        api.hashes.hashText(textB, algo),
      ]);
      setHashA(resA.data.hash ?? null);
      setHashB(resB.data.hash ?? null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const diff = hashA && hashB ? diffHexStrings(hashA, hashB) : null;
  const matchCount = diff ? diff.filter(d => d.match).length : 0;
  const totalCount = diff ? diff.length : 0;
  const isMatch = hashA === hashB;

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Hash Compare</h1>
        <p className={styles.subtitle}>
          Observe the avalanche effect — how one character change rewrites the entire hash.
        </p>
      </div>

      <div className={styles.controls}>
        <div className={styles.algoRow}>
          {ALGORITHMS.map(a => (
            <button
              key={a}
              className={`${styles.algoBtn} ${algo === a ? styles.algoBtnActive : ''}`}
              onClick={() => { setAlgo(a); setHashA(null); setHashB(null); }}
            >
              {a.toUpperCase()}
            </button>
          ))}
        </div>

        <div className={styles.inputs}>
          <div className={styles.inputBlock}>
            <label className={styles.inputLabel}>Input A</label>
            <textarea
              className={styles.textarea}
              value={textA}
              onChange={e => { setTextA(e.target.value); setHashA(null); setHashB(null); }}
              placeholder="Enter first string…"
              rows={3}
            />
          </div>
          <div className={styles.inputBlock}>
            <label className={styles.inputLabel}>Input B</label>
            <textarea
              className={styles.textarea}
              value={textB}
              onChange={e => { setTextB(e.target.value); setHashA(null); setHashB(null); }}
              placeholder="Enter second string…"
              rows={3}
            />
          </div>
        </div>

        <button
          className={styles.computeBtn}
          onClick={handleCompute}
          disabled={!textA || !textB || loading}
        >
          {loading ? 'Computing…' : 'Compare Hashes'}
        </button>
      </div>

      {error && <div className={styles.error}>⚠ {error}</div>}

      {diff && (
        <div className={styles.results}>
          <div className={styles.statusBanner}>
            {isMatch ? (
              <span className={styles.statusMatch}>✓ Identical hashes — inputs are the same</span>
            ) : (
              <span className={styles.statusDiff}>
                ⚠ {totalCount - matchCount} of {totalCount} characters differ
              </span>
            )}
          </div>

          <div className={styles.diffBlock}>
            <div className={styles.diffLabel}>Hash A ({algo.toUpperCase()})</div>
            <code className={styles.diffLine}>
              {diff.map((d, i) => (
                <span key={i} className={d.match ? styles.charMatch : styles.charDiff}>
                  {hashA![i]}
                </span>
              ))}
            </code>
          </div>

          <div className={styles.diffBlock}>
            <div className={styles.diffLabel}>Hash B ({algo.toUpperCase()})</div>
            <code className={styles.diffLine}>
              {diff.map((d, i) => (
                <span key={i} className={d.match ? styles.charMatch : styles.charDiff}>
                  {hashB![i]}
                </span>
              ))}
            </code>
          </div>

          <div className={styles.learnBox}>
            <h3 className={styles.learnTitle}>🔗 Avalanche Effect</h3>
            <p>
              Even a single different character in the input produces a wildly different hash.
              This is the <strong>avalanche effect</strong> — a fundamental property of
              cryptographic hash functions. It's why you <em>cannot</em> reverse-engineer input
              from output, and why Bitcoin miners must try billions of nonces to find a valid
              block hash.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
