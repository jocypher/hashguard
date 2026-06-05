import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { UploadPage } from '@/features/upload/UploadPage';
import { HistoryPage } from '@/features/history/HistoryPage';
import { ComparePage } from '@/features/compare/ComparePage';
import styles from './App.module.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className={styles.layout}>
        <header className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>⬡</span>
            <span className={styles.logoText}>Hash<strong>Guard</strong></span>
          </div>
          <nav className={styles.nav}>
            <NavLink to="/upload" className={({ isActive }) => isActive ? styles.navLinkActive : styles.navLink}>
              Upload
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => isActive ? styles.navLinkActive : styles.navLink}>
              History
            </NavLink>
            <NavLink to="/compare" className={({ isActive }) => isActive ? styles.navLinkActive : styles.navLink}>
              Compare
            </NavLink>
          </nav>
        </header>

        <main className={styles.main}>
          <Routes>
            <Route path="/" element={<Navigate to="/upload" replace />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/compare" element={<ComparePage />} />
          </Routes>
        </main>

        <footer className={styles.footer}>
          <span className={styles.footerText}>
            HashGuard v1.0 — SHA-256 · SHA-512 · SHA-1 · MD5
          </span>
        </footer>
      </div>
    </BrowserRouter>
  );
}
