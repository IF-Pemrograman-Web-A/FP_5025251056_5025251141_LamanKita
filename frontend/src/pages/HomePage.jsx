import React, { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import { getMediaUrl, getProfile, sendMessage } from '../api/app';

// Halaman ini dipakai untuk tampilan Publik (/api/profile)
// sekaligus mode Pratinjau Admin (/api/profile/preview)
export default function HomePage({ preview = false, onNotify, onBackToAdmin }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State untuk form kontak pengunjung
  const [contact, setContact] = useState({
    sender_name: '',
    sender_email: '',
    subject: '',
    message_body: '',
  });
  const [sending, setSending] = useState(false);

  const muatProfil = async () => {
    try {
      setLoading(true);
      setError('');
      //const endpoint = preview ? '/profile/preview' : '/profile';
      const result = await getProfile(preview);
      setData(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    muatProfil();
  }, [preview]);

  const kirimPesan = async (e) => {
    e.preventDefault();
    try {
      setSending(true);
      //await apiRequest('/messages', 'POST', contact);
      await sendMessage(contact);
      onNotify?.('Pesan berhasil dikirim. Terima kasih!', 'success');
      setContact({ sender_name: '', sender_email: '', subject: '', message_body: '' });
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Memuat halaman profil...
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Gagal memuat data</p>
          <p className="mt-1 text-sm">{error}</p>
          <button
            type="button"
            onClick={muatProfil}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Coba Lagi
          </button>
        </div>
      </main>
    );
  }

  const profile = data?.profile || {};
  const sections = data?.sections || [];
  const projects = data?.projects || [];

  return (
    <main className="mx-auto max-w-5xl space-y-12 px-4 py-8">
      {/* Banner khusus saat membuka mode pratinjau */}
      {preview && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          <span>
            <strong>Mode Pratinjau Admin:</strong> Konten berstatus <em>draft</em> ikut ditampilkan di halaman ini.
          </span>
          <button
            type="button"
            onClick={onBackToAdmin}
            className="rounded-lg bg-amber-600 px-3 py-1.5 font-medium text-white hover:bg-amber-700"
          >
            Kembali ke Dashboard
          </button>
        </div>
      )}

      {/* Bagian Hero / Profil Utama */}
      <section id="Profil" className="flex flex-col items-center gap-6 rounded-2xl border border-slate dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center shadow-sm sm:flex-row sm:p-8 sm:text-left">
        {profile.logo_url ? (
          <img
            src={getMediaUrl(profile.logo_url)}
            alt={`Foto profil ${profile.name || 'LamanKita'}`}
            className="h-28 w-28 rounded-full border-4 border-blue-100 object-cover"
          />
        ) : (
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700 dark:text-blue-400">
            {(profile.name || 'L').charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
            {profile.name || 'Profil LamanKita'}
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">{profile.moto || 'Belum ada moto.'}</p>
          {profile.location && (
            <p className="mt-2 text-sm font-medium text-blue-700 dark:text-blue-400">📍 {profile.location}</p>
          )}
        </div>
      </section>

      {/* Bagian Sections Dinamis (Tentang, Pengalaman, dll.) */}
      <section className="space-y-6">
        {sections.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada section yang ditampilkan.</p>
        ) : (
          sections.map((section) => (
            <article
              key={section.id}
              id={section.slug}
              className="rounded-2xl border border-slate dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm overflow-hidden"
            >
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 break-words">{section.title}</h2>
                {section.status === 'draft' && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                    Draft
                  </span>
                )}
              </div>
              {/* Membersihkan HTML dengan DOMPurify agar aman dari XSS */}
              <div
                className="isi-editor text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base break-words"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(section.content || '') }}
              />
            </article>
          ))
        )}
      </section>

      {/* Bagian Portofolio Proyek */}
      <section id="proyek" className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Proyek Portofolio</h2>

        {projects.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada proyek yang ditampilkan.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
              >
                {project.thumbnail_url ? (
                  <img
                    src={getMediaUrl(project.thumbnail_url)}
                    alt={`Gambar proyek ${project.title}`}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 w-full items-center justify-center bg-slate-100 text-sm text-slate-500 dark:bg-slate-700">
                    Tidak ada gambar
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{project.title}</h3>
                    {project.status === 'draft' && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-300">{project.description}</p>
                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-block text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Lihat Proyek →
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Bagian Form Kontak Pengunjung */}
      <section id="kontak" className="rounded-2xl border border-slate dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Hubungi Kami</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Kirim pesan melalui form di bawah ini. Pesan akan masuk ke kotak masuk pemilik.
        </p>

        <form onSubmit={kirimPesan} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sender_name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Nama Lengkap
            </label>
            <input
              id="sender_name"
              type="text"
              required
              value={contact.sender_name}
              onChange={(e) => setContact({ ...contact, sender_name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-slate-700 dark:border-slate-800"
              placeholder="Contoh: Budi Santoso"
            />
          </div>

          <div>
            <label htmlFor="sender_email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="sender_email"
              type="email"
              required
              value={contact.sender_email}
              onChange={(e) => setContact({ ...contact, sender_email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-slate-700 dark:border-slate-800"
              placeholder="nama@email.com"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="subject" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Subjek
            </label>
            <input
              id="subject"
              type="text"
              required
              value={contact.subject}
              onChange={(e) => setContact({ ...contact, subject: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-slate-700 dark:border-slate-800"
              placeholder="Contoh: Diskusi Proyek"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="message_body" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Pesan
            </label>
            <textarea
              id="message_body"
              rows={4}
              required
              value={contact.message_body}
              onChange={(e) => setContact({ ...contact, message_body: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-slate-700 dark:border-slate-800"
              placeholder="Tulis pesanmu di sini..."
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={sending}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {sending ? 'Mengirim...' : 'Kirim Pesan'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
