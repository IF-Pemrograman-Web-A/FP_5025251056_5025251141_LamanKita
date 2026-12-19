import React, { useEffect } from 'react';

// Komponen pesan notifikasi singkat di pojok kanan bawah
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
        isError ? 'bg-red-600' : 'bg-emerald-600'
      }`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="rounded px-1.5 py-0.5 text-white/90 hover:bg-white/20"
      >
        ✕
      </button>
    </div>
  );
}
