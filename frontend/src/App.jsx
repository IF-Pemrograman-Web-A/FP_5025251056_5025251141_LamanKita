import React, { useEffect, useState } from 'react';
import { checkAuth, getMessages, logoutAdmin } from './api/app';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import ModalKonfirmasi from './components/ModalKonfirmasi';

export default function App() {
  // Pilihan halaman sederhana: 'home' | 'login' | 'admin' | 'preview'
  const [page, setPage] = useState('home');
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [toast, setToast] = useState(null);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logouting, setLogouting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Cek apakah admin sudah login saat aplikasi pertama kali dibuka
  useEffect(() => {
    const cekLogin = async () => {
      try {
        //const res = await apiRequest('/auth', 'GET');
        const res = await checkAuth();
        if (res.data?.logged_in) {
          setAdmin(res.data.admin);
        } else {
          setAdmin(null);
        }
      } catch {
        setAdmin(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    cekLogin();
  }, []);

  // Notifikasi pesan masuk lewat Service Worker (aktif saat admin login)
  useEffect(() => {
    if (!admin || !('Notification' in window) || !('serviceWorker' in navigator)) return;

    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    let lastId = null;

    const cekPesan = async () => {
      try {
        const res = await getMessages();
        const list = Array.isArray(res?.data) ? res.data : [];
        if (!list.length) return;

        const maxId = Math.max(...list.map((m) => Number(m.id)));
        if (lastId !== null && maxId > lastId && Notification.permission === 'granted') {
          const msg = list.find((m) => Number(m.id) === maxId);
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification('Pesan Baru - LamanKita', {
            body: `${msg.sender_name || 'Pengunjung'}: ${msg.subject || 'Pesan baru'}`,
            icon: '/icons/icon-192.png',
            tag: 'lamankita-new-message',
          });
        }
        lastId = maxId;
      } catch {
        // Abaikan jika request gagal sementara
      }
    };

    cekPesan();
    const intervalId = setInterval(cekPesan, 30000); // cek tiap 30 detik
    return () => clearInterval(intervalId);
  }, [admin]);

  const handleLogout = async () => {
    try {
      setLogouting(true);
      //await apiRequest('/auth', 'DELETE');
      await logoutAdmin();
      setAdmin(null);
      setPage('home');
      showToast('Berhasil logout.', 'success');
      setShowLogoutModal(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLogouting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        Memuat aplikasi...
      </div>
    );
  }

  return (
    <>
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        page={page}
        setPage={setPage}
        isLoggedIn={Boolean(admin)}
        onLogout={() => setShowLogoutModal(true)}
      />

      <div className="flex-1">
        {page === 'home' && <HomePage preview={false} onNotify={showToast} />}

        {page === 'login' && (
          <LoginPage
            onNotify={showToast}
            onLoginSuccess={(adminData) => {
              setAdmin(adminData);
              setPage('admin');
            }}
          />
        )}

        {page === 'admin' && admin && (
          <AdminPage
            onNotify={showToast}
            onOpenPreview={() => setPage('preview')}
          />
        )}

        {page === 'preview' && admin && (
          <HomePage
            preview={true}
            onNotify={showToast}
            onBackToAdmin={() => setPage('admin')}
          />
        )}
      </div>

      <footer className="mt-12 border-t border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
        LamanKita — Proyek Akhir Pemrograman Web ITS
      </footer>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>

    <ModalKonfirmasi
      open={Boolean(showLogoutModal)}
      title="Konfirmasi Logout"
      message={`Yakin ingin Logout Tindakan ini tidak bisa dibatalkan.`}
      confirmText='Ya, Logout'
      loadingText='Dadah...'
      loading={logouting}
      onCancel={() => setShowLogoutModal(false)}
      onConfirm={handleLogout}
    />
    </>
  );
}