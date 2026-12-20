import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function Navbar({ page, setPage, isLoggedIn, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const pindah = (target) => {
    setPage(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => pindah('home')}
          className="text-lg font-bold text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          LamanKita
        </button>

        {/* Area kanan khusus layar HP: Toggle Dark Mode + Tombol Menu */}
        <div className="flex items-center gap-2 md:hidden">
          {installPrompt && (
            <button
              type="button"
              onClick={() => { installPrompt.prompt(); setInstallPrompt(null); }}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
            Install
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="rounded-lg border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Buka atau tutup menu navigasi"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            {menuOpen ? 'Tutup' : 'Menu'}
          </button>
        </div>

        {/* Navigasi desktop */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Navigasi utama">
          {installPrompt && (
            <button
              type="button"
              onClick={() => { installPrompt.prompt(); setInstallPrompt(null); }}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
            Install
            </button>
          )}
          <button
            type="button"
            onClick={() => pindah('home')}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              page === 'home'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Profil Publik
          </button>

          {isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={() => pindah('admin')}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  page === 'admin'
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                Dashboard Admin
              </button>
              <button
                type="button"
                onClick={() => pindah('preview')}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  page === 'preview'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40'
                }`}
              >
                Pratinjau Draf
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => pindah('login')}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Login Pemilik
            </button>
          )}

          {/* Tombol Toggle Dark Mode Desktop */}
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
        </nav>
      </div>

      {/* Menu dropdown untuk layar HP */}
      {menuOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 md:hidden"
          aria-label="Navigasi seluler"
        >
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => pindah('home')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Profil Publik
            </button>
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => pindah('admin')}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Dashboard Admin
                </button>
                <button
                  type="button"
                  onClick={() => pindah('preview')}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40"
                >
                  Pratinjau Draf
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => pindah('login')}
                className="rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                Login Pemilik
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}