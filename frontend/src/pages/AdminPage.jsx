import React, { useEffect, useState } from 'react';
import { apiRequest, getMediaUrl, uploadMedia } from '../api/api';
import SimpleEditor from '../components/SimpleEditor';
import ModalKonfirmasi from '../components/ModalKonfirmasi';

const emptySection = { id: null, slug: '', title: '', content: '', sort_order: 1, status: 'draft' };
const emptyProject = { id: null, title: '', description: '', thumbnail_media_id: '', thumbnail_url: '', project_url: '', status: 'draft' };

export default function AdminPage({ onNotify, onOpenPreview }) {
  const [tab, setTab] = useState('profil');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Data dari backend
  const [profileForm, setProfileForm] = useState({ name: '', moto: '', location: '', logo_media_id: null, logo_url: '' });
  const [sections, setSections] = useState([]);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);

  // Form edit / tambah
  const [sectionForm, setSectionForm] = useState(emptySection);
  const [projectForm, setProjectForm] = useState(emptyProject);

  // State modal konfirmasi hapus
  const [confirmDelete, setConfirmDelete] = useState(null); // { type: 'section'|'project'|'message', id, label }
  const [deleting, setDeleting] = useState(false);

  const muatSemuaData = async () => {
    try {
      setLoading(true);
      const [profRes, secRes, projRes, msgRes] = await Promise.all([
        apiRequest('/profile/preview', 'GET'),
        apiRequest('/sections', 'GET'),
        apiRequest('/projects', 'GET'),
        apiRequest('/messages', 'GET'),
      ]);

      const p = profRes.data?.profile || {};
      setProfileForm({
        name: p.name || '',
        moto: p.moto || '',
        location: p.location || '',
        logo_media_id: p.logo_media_id || null,
        logo_url: p.logo_url || '',
      });
      setSections(secRes.data || []);
      setProjects(projRes.data || []);
      setMessages(msgRes.data || []);
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    muatSemuaData();
  }, []);

  // --- PROFIL ---
  const handleUploadFotoProfil = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const uploaded = await uploadMedia(file, 'logo', 'Foto profil');
      setProfileForm((prev) => ({
        ...prev,
        logo_media_id: uploaded.id,
        logo_url: uploaded.file_path,
      }));
      onNotify?.('Foto diunggah. Klik "Simpan Profil" untuk menyimpan perubahan.', 'success');
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  };

  const simpanProfil = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await apiRequest('/profile', 'PUT', {
        name: profileForm.name,
        moto: profileForm.moto,
        location: profileForm.location,
        logo_media_id: profileForm.logo_media_id || null,
      });
      onNotify?.('Profil berhasil diperbarui.', 'success');
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // --- SECTIONS ---
  const simpanSection = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        slug: sectionForm.slug.trim().toLowerCase().replace(/\s+/g, '-'),
        title: sectionForm.title,
        content: sectionForm.content,
        sort_order: Number(sectionForm.sort_order) || 0,
        status: sectionForm.status,
      };
      if (sectionForm.id) {
        await apiRequest(`/sections/${sectionForm.id}`, 'PUT', payload);
        onNotify?.('Section berhasil diperbarui.', 'success');
      } else {
        await apiRequest('/sections', 'POST', payload);
        onNotify?.('Section baru berhasil ditambahkan.', 'success');
      }
      setSectionForm(emptySection);
      await muatSemuaData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatusSection = async (section) => {
    const nextStatus = section.status === 'published' ? 'draft' : 'published';
    try {
      await apiRequest(`/sections/${section.id}`, 'PATCH', { status: nextStatus });
      onNotify?.(`Status section diubah ke ${nextStatus}.`, 'success');
      await muatSemuaData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  // --- PROJECTS ---
  const handleUploadThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const uploaded = await uploadMedia(file, 'thumbnail', projectForm.title || 'Thumbnail proyek');
      setProjectForm((prev) => ({
        ...prev,
        thumbnail_media_id: uploaded.id,
        thumbnail_url: uploaded.file_path,
      }));
      onNotify?.('Thumbnail berhasil diunggah.', 'success');
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  };

  const simpanProject = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        title: projectForm.title,
        description: projectForm.description,
        thumbnail_media_id: projectForm.thumbnail_media_id ? Number(projectForm.thumbnail_media_id) : null,
        project_url: projectForm.project_url,
        status: projectForm.status,
      };
      if (projectForm.id) {
        await apiRequest(`/projects/${projectForm.id}`, 'PUT', payload);
        onNotify?.('Proyek berhasil diperbarui.', 'success');
      } else {
        await apiRequest('/projects', 'POST', payload);
        onNotify?.('Proyek baru berhasil ditambahkan.', 'success');
      }
      setProjectForm(emptyProject);
      await muatSemuaData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatusProject = async (project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await apiRequest(`/projects/${project.id}`, 'PATCH', { status: nextStatus });
      onNotify?.(`Status proyek diubah ke ${nextStatus}.`, 'success');
      await muatSemuaData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  // --- MESSAGES ---
  const toggleBacaPesan = async (msg) => {
    const nextRead = Number(msg.is_read) === 1 ? 0 : 1;
    try {
      await apiRequest(`/messages/${msg.id}`, 'PATCH', { is_read: nextRead });
      onNotify?.(nextRead === 1 ? 'Ditandai sudah dibaca.' : 'Ditandai belum dibaca.', 'success');
      await muatSemuaData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  // --- HAPUS DATA (LEWAT MODAL KONFIRMASI) ---
  const jalankanHapus = async () => {
    if (!confirmDelete) return;
    try {
      setDeleting(true);
      const endpointMap = {
        section: `/sections/${confirmDelete.id}`,
        project: `/projects/${confirmDelete.id}`,
        message: `/messages/${confirmDelete.id}`,
      };
      await apiRequest(endpointMap[confirmDelete.type], 'DELETE');
      onNotify?.('Data berhasil dihapus.', 'success');
      setConfirmDelete(null);
      await muatSemuaData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 text-center text-slate-600">
        Memuat dashboard admin...
      </main>
    );
  }

  const unreadCount = messages.filter((m) => Number(m.is_read) === 0).length;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Pemilik</h1>
          <p className="text-sm text-slate-600">Kelola profil, section, proyek, dan pesan masuk.</p>
        </div>
        <button
          type="button"
          onClick={onOpenPreview}
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
        >
          Lihat Pratinjau (termasuk Draf)
        </button>
      </div>

      {/* Tab menu */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
        {[
          { id: 'profil', label: 'Profil Utama' },
          { id: 'sections', label: `Sections (${sections.length})` },
          { id: 'projects', label: `Proyek (${projects.length})` },
          { id: 'messages', label: `Pesan (${unreadCount} baru)` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === item.id
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFIL */}
      {tab === 'profil' && (
        <form onSubmit={simpanProfil} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            {profileForm.logo_url ? (
              <img
                src={getMediaUrl(profileForm.logo_url)}
                alt="Preview foto profil"
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 text-sm text-slate-600">
                Foto
              </div>
            )}
            <div>
              <label htmlFor="foto_profil" className="mb-1 block text-sm font-medium text-slate-700">
                Unggah Foto Profil (JPG/PNG/WEBP/GIF, maks 5 MB)
              </label>
              <input
                id="foto_profil"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleUploadFotoProfil}
                className="text-sm text-slate-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof_name" className="mb-1 block text-sm font-medium text-slate-700">
              Nama Profil
            </label>
            <input
              id="prof_name"
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prof_moto" className="mb-1 block text-sm font-medium text-slate-700">
              Moto / Bio Singkat
            </label>
            <textarea
              id="prof_moto"
              rows={2}
              value={profileForm.moto}
              onChange={(e) => setProfileForm({ ...profileForm, moto: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prof_location" className="mb-1 block text-sm font-medium text-slate-700">
              Lokasi
            </label>
            <input
              id="prof_location"
              type="text"
              value={profileForm.location}
              onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </form>
      )}

      {/* TAB 2: SECTIONS */}
      {tab === 'sections' && (
        <div className="space-y-6">
          <form onSubmit={simpanSection} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              {sectionForm.id ? 'Edit Section' : 'Tambah Section Baru'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="sec_title" className="mb-1 block text-sm font-medium text-slate-700">
                  Judul Section
                </label>
                <input
                  id="sec_title"
                  type="text"
                  required
                  value={sectionForm.title}
                  onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
                  placeholder="Contoh: Tentang Kami"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sec_slug" className="mb-1 block text-sm font-medium text-slate-700">
                  Slug (URL unik)
                </label>
                <input
                  id="sec_slug"
                  type="text"
                  required
                  value={sectionForm.slug}
                  onChange={(e) => setSectionForm({ ...sectionForm, slug: e.target.value })}
                  placeholder="contoh: tentang-kami"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="sec_order" className="mb-1 block text-sm font-medium text-slate-700">
                    Urutan
                  </label>
                  <input
                    id="sec_order"
                    type="number"
                    value={sectionForm.sort_order}
                    onChange={(e) => setSectionForm({ ...sectionForm, sort_order: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="sec_status" className="mb-1 block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    id="sec_status"
                    value={sectionForm.status}
                    onChange={(e) => setSectionForm({ ...sectionForm, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <span className="mb-1 block text-sm font-medium text-slate-700">Isi Konten</span>
              <SimpleEditor
                value={sectionForm.content}
                onChange={(html) => setSectionForm((prev) => ({ ...prev, content: html }))}
                onNotify={onNotify}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : sectionForm.id ? 'Update Section' : 'Tambah Section'}
              </button>
              {sectionForm.id && (
                <button
                  type="button"
                  onClick={() => setSectionForm(emptySection)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {sections.map((section) => (
              <div
                key={section.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{section.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        section.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {section.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    slug: {section.slug} · urutan: {section.sort_order}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatusSection(section)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {section.status === 'published' ? 'Jadikan Draft' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSectionForm(section);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete({ type: 'section', id: section.id, label: section.title })}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PROJECTS */}
      {tab === 'projects' && (
        <div className="space-y-6">
          <form onSubmit={simpanProject} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              {projectForm.id ? 'Edit Proyek' : 'Tambah Proyek Baru'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="proj_title" className="mb-1 block text-sm font-medium text-slate-700">
                  Judul Proyek
                </label>
                <input
                  id="proj_title"
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="proj_url" className="mb-1 block text-sm font-medium text-slate-700">
                  Tautan Proyek (opsional)
                </label>
                <input
                  id="proj_url"
                  type="url"
                  value={projectForm.project_url || ''}
                  onChange={(e) => setProjectForm({ ...projectForm, project_url: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj_desc" className="mb-1 block text-sm font-medium text-slate-700">
                Deskripsi Proyek
              </label>
              <textarea
                id="proj_desc"
                rows={3}
                required
                value={projectForm.description}
                onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="proj_thumb" className="mb-1 block text-sm font-medium text-slate-700">
                  Upload Gambar Proyek (maks 5 MB)
                </label>
                <input
                  id="proj_thumb"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleUploadThumbnail}
                  className="text-sm text-slate-600"
                />
                {projectForm.thumbnail_url && (
                  <img
                    src={getMediaUrl(projectForm.thumbnail_url)}
                    alt="Preview thumbnail proyek"
                    className="mt-2 h-24 rounded-lg border border-slate-200 object-cover"
                  />
                )}
              </div>

              <div>
                <label htmlFor="proj_status" className="mb-1 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  id="proj_status"
                  value={projectForm.status}
                  onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : projectForm.id ? 'Update Proyek' : 'Tambah Proyek'}
              </button>
              {projectForm.id && (
                <button
                  type="button"
                  onClick={() => setProjectForm(emptyProject)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  {project.thumbnail_url ? (
                    <img
                      src={getMediaUrl(project.thumbnail_url)}
                      alt={project.title}
                      className="h-14 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-500">
                      No Img
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{project.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          project.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>
                    <p className="line-clamp-1 max-w-md text-xs text-slate-500">{project.description}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStatusProject(project)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {project.status === 'published' ? 'Jadikan Draft' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProjectForm(project);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete({ type: 'project', id: project.id, label: project.title })}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MESSAGES */}
      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Belum ada pesan masuk.
            </div>
          ) : (
            messages.map((msg) => {
              const sudahDibaca = Number(msg.is_read) === 1;
              return (
                <article
                  key={msg.id}
                  className={`rounded-xl border p-5 shadow-sm ${
                    sudahDibaca ? 'border-slate-200 bg-white' : 'border-blue-300 bg-blue-50/50'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{msg.subject}</h3>
                        {!sudahDibaca && (
                          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                            Baru
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Dari: {msg.sender_name} ({msg.sender_email}) · {msg.created_at}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => toggleBacaPesan(msg)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        {sudahDibaca ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ type: 'message', id: msg.id, label: msg.subject })}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{msg.message_body}</p>
                </article>
              );
            })
          )}
        </div>
      )}

      <ModalKonfirmasi
        open={Boolean(confirmDelete)}
        title="Konfirmasi Hapus Data"
        message={`Yakin ingin menghapus "${confirmDelete?.label || ''}"? Tindakan ini tidak bisa dibatalkan.`}
        loading={deleting}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={jalankanHapus}
      />
    </main>
  );
}
