// Alamat backend diambil dari file .env agar mudah diubah saat deploy ke HTTPS
export const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || 'http://localhost/lamankita/backend'
).replace(/\/+$/, '');

const API_BASE_URL = `${BACKEND_URL}/api`;

// Helper untuk menggabungkan path relatif dari backend (contoh: uploads/foto.png)
// menjadi URL lengkap yang bisa dipakai di tag <img src="..." />
export function getMediaUrl(filePath) {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  return `${BACKEND_URL}/${filePath.replace(/^\/+/, '')}`;
}

// Helper fetch utama untuk semua request JSON (GET, POST, PUT, PATCH, DELETE)
export async function apiRequest(endpoint, method = 'GET', payload = null) {
  const options = {
    method,
    // WAJIB agar cookie JWT admin ikut terkirim dan tersimpan oleh browser
    credentials: 'include',
    headers: {},
  };

  if (payload !== null) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(payload);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

  // Membaca response JSON dengan aman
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

// Helper khusus untuk upload gambar ke POST /api/media menggunakan FormData
export async function uploadMedia(file, usageType = 'editor', altText = '') {
  // Validasi sederhana di frontend sebelum dikirim ke server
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
    // Jangan set Content-Type manual saat pakai FormData
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Gagal mengunggah gambar.');
  }

  return data.data; // berisi { id, file_path, mime_type }
}
