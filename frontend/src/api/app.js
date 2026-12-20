// ================================================================
// app.js — Pusat pengolahan payload & request ke REST API backend
// File React (.jsx) cukup mengatur tampilan, form, dan memanggil
// fungsi-fungsi dari file ini.
// ================================================================

export const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || 'http://localhost/lamankita/backend'
).replace(/\/+$/, '');

const API_BASE_URL = `${BACKEND_URL}/api`;

// Mengubah path relatif dari backend (contoh: uploads/foto.png) menjadi URL penuh
export function getMediaUrl(filePath) {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  return `${BACKEND_URL}/${filePath.replace(/^\/+/, '')}`;
}

// Helper fetch utama untuk request JSON
export async function apiRequest(endpoint, method = 'GET', payload = null) {
  const options = {
    method,
    // WAJIB agar cookie JWT admin ikut terkirim otomatis
    credentials: 'include',
    headers: {},
  };

  if (payload !== null) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(payload);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = { message: 'Response server tidak valid.' };
  }

  if (!response.ok) {
    throw new Error(data.message || `Gagal memproses request (${response.status})`);
  }

  return data;
}

// --- 1. AUTENTIKASI ADMIN (/auth) ---
export function checkAuth() {
  return apiRequest('/auth', 'GET');
}

export function loginAdmin(form) {
  const payload = {
    username: form.username.trim(),
    password: form.password,
  };
  return apiRequest('/auth', 'POST', payload);
}

export function logoutAdmin() {
  return apiRequest('/auth', 'DELETE');
}

// --- 2. PROFIL UTAMA (/profile) ---
export function getProfile(preview = false) {
  const endpoint = preview ? '/profile/preview' : '/profile';
  return apiRequest(endpoint, 'GET');
}

export function saveProfile(form) {
  const payload = {
    name: form.name.trim(),
    moto: form.moto.trim(),
    location: form.location.trim(),
    logo_media_id: form.logo_media_id ? Number(form.logo_media_id) : null,
  };
  return apiRequest('/profile', 'PUT', payload);
}

// --- 3. SECTIONS (/sections) ---
export function getSections() {
  return apiRequest('/sections', 'GET');
}

export function saveSection(form) {
  // Rapikan payload di sini sebelum dikirim ke backend
  const payload = {
    slug: form.slug.trim().toLowerCase().replace(/\s+/g, '-'),
    title: form.title.trim(),
    content: form.content || '',
    sort_order: Number(form.sort_order) || 0,
    status: form.status === 'published' ? 'published' : 'draft',
  };

  if (form.id) {
    return apiRequest(`/sections/${form.id}`, 'PUT', payload);
  }
  return apiRequest('/sections', 'POST', payload);
}

export function toggleSectionStatus(section) {
  const payload = {
    status: section.status === 'published' ? 'draft' : 'published',
  };
  return apiRequest(`/sections/${section.id}`, 'PATCH', payload);
}

export function deleteSection(id) {
  return apiRequest(`/sections/${id}`, 'DELETE');
}

// --- 4. PROYEK PORTOFOLIO (/projects) ---
export function getProjects() {
  return apiRequest('/projects', 'GET');
}

export function saveProject(form) {
  const payload = {
    title: form.title.trim(),
    description: form.description.trim(),
    thumbnail_media_id: form.thumbnail_media_id ? Number(form.thumbnail_media_id) : null,
    project_url: (form.project_url || '').trim(),
    status: form.status === 'published' ? 'published' : 'draft',
  };

  if (form.id) {
    return apiRequest(`/projects/${form.id}`, 'PUT', payload);
  }
  return apiRequest('/projects', 'POST', payload);
}

export function toggleProjectStatus(project) {
  const payload = {
    status: project.status === 'published' ? 'draft' : 'published',
  };
  return apiRequest(`/projects/${project.id}`, 'PATCH', payload);
}

export function deleteProject(id) {
  return apiRequest(`/projects/${id}`, 'DELETE');
}

// --- 5. UPLOAD MEDIA (/media) ---
export async function uploadMedia(file, usageType = 'editor', altText = '') {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Format gambar harus JPG, PNG, WEBP, atau GIF.');
  }
  if (file.size > maxSizeBytes) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('usage_type', usageType);
  formData.append('alt_text', altText);

  const response = await fetch(`${API_BASE_URL}/media`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Gagal mengunggah gambar.');
  }

  return data.data; // berisi { id, file_path, mime_type }
}

// --- 6. FORM KONTAK & KOTAK PESAN (/messages) ---
export function getMessages() {
  return apiRequest('/messages', 'GET');
}

export function sendMessage(form) {
  const payload = {
    sender_name: form.sender_name.trim(),
    sender_email: form.sender_email.trim(),
    subject: form.subject.trim(),
    message_body: form.message_body.trim(),
  };
  return apiRequest('/messages', 'POST', payload);
}

export function toggleMessageRead(message) {
  const payload = {
    is_read: Number(message.is_read) === 1 ? 0 : 1,
  };
  return apiRequest(`/messages/${message.id}`, 'PATCH', payload);
}

export function deleteMessage(id) {
  return apiRequest(`/messages/${id}`, 'DELETE');
}

// Helper umum untuk hapus data berdasarkan tipe ('section' | 'project' | 'message')
export function deleteByType(type, id) {
  if (type === 'section') return deleteSection(id);
  if (type === 'project') return deleteProject(id);
  if (type === 'message') return deleteMessage(id);
  throw new Error('Tipe data tidak dikenali.');
}

export function changePassword(form) {
  const payload = {
    current_password: form.current_password,
    new_password: form.new_password,
  };
  return apiRequest('/auth', 'PUT', payload);
}
