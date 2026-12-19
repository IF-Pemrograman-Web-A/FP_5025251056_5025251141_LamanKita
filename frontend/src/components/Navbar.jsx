import React, { useState } from 'react';

export default function Navbar({ page, setPage, isLoggedIn, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const pindah = (target) => {
    setPage(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => pindah('home')}
          className="text-lg font-bold text-blue-700 hover:text-blue-800"
        >
          LamanKita
        </button>

        {/* Tombol menu untuk layar HP */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Buka atau tutup menu navigasi"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 md:hidden"
        >
          {menuOpen ? 'Tutup' : 'Menu'}
        </button>

        {/* Navigasi desktop */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Navigasi utama">
          <button
            type="button"
            onClick={() => pindah('home')}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              page === 'home' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'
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
                  page === 'admin' ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Dashboard Admin
              </button>
              <button
                type="button"
                onClick={() => pindah('preview')}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  page === 'preview' ? 'bg-amber-100 text-amber-800' : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                Pratinjau Draf
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => pindah('login')}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Login Pemilik
            </button>
          )}
        </nav>
      </div>

      {/* Menu dropdown untuk layar HP */}
      {menuOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden" aria-label="Navigasi seluler">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => pindah('home')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Profil Publik
            </button>
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => pindah('admin')}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Dashboard Admin
                </button>
                <button
                  type="button"
                  onClick={() => pindah('preview')}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-amber-700 hover:bg-amber-50"
                >
                  Pratinjau Draf
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => pindah('login')}
                className="rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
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
