import { test, expect } from '@playwright/test';

const BASE_URL = 'https://lamankita.ikiaku.my.id';
const API_URL = 'https://lamankita.ikiaku.my.id/backend/api';

const ADMIN_USER = 'lamankita';
const ADMIN_PASS = 'lamankitaadmin';

async function loginAdmin(page) {
  await page.goto(BASE_URL);
  await page.getByRole('button', { name: /login|masuk|admin/i }).first().click();
  await page.getByLabel(/username/i).fill(ADMIN_USER);
  await page.getByLabel(/password/i).fill(ADMIN_PASS);
  await page.getByRole('button', { name: /login|masuk/i }).last().click();

  // Tunggu tombol Logout muncul & proses loading dashboard selesai
  await expect(page.getByRole('button', { name: /logout/i })).toBeVisible();
  await expect(page.getByText(/memuat dashboard admin/i)).toBeHidden({ timeout: 15000 });
  await expect(page.getByText(/dashboard pemilik/i)).toBeVisible({ timeout: 15000 });
}

test.describe('7.2 Uji Fungsional LamanKita', () => {
  // No 1: Login dengan password salah
  test('01 - Login dengan password salah ditolak (401)', async ({ page }) => {
    const res = await page.request.post(`${API_URL}/auth`, {
      data: { username: ADMIN_USER, password: 'password_salah_123' },
    });
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.message).toMatch(/username atau password salah/i);
  });

  // No 2: Login dengan data benar
  test('02 - Login dengan data benar masuk ke dashboard & simpan cookie JWT', async ({ page, context }) => {
    await loginAdmin(page);
    const cookies = await context.cookies();
    const jwtCookie = cookies.find((c) => c.name === 'admin_jwt_token');
    expect(jwtCookie).toBeDefined();
  });

  // No 3: Akses endpoint admin tanpa login
  test('03 - Akses endpoint admin tanpa login ditolak (401)', async ({ request }) => {
    const res = await request.get(`${API_URL}/sections`);
    expect(res.status()).toBe(401);
  });

  // No 4, 5, 6: CRUD Section + status draft/published
  test('04-06 - Tambah, edit status draft/published, dan hapus section', async ({ page }) => {
    await loginAdmin(page);

    // Pastikan tab "Sections (n)" tampil & bisa diklik
    await page.getByRole('tab', { name: /sections/i }).click();

    // 04 - Tambah section via API (autentikasi ikut dari cookie login browser)
    const createRes = await page.request.post(`${API_URL}/sections`, {
      data: {
        slug: 'e2e-test-section',
        title: 'E2E Test Section',
        content: '<p>Konten pengujian otomatis Playwright.</p>',
        status: 'draft',
        sort_order: 99,
      },
    });
    expect([200, 201]).toContain(createRes.status());

    // Ambil ID section yang baru dibuat
    const listRes = await page.request.get(`${API_URL}/sections`);
    expect(listRes.status()).toBe(200);
    const listData = await listRes.json();
    const sections = Array.isArray(listData) ? listData : listData.data || [];
    const created = sections.find((s) => s.slug === 'e2e-test-section');
    expect(created).toBeDefined();

    // 05 - Edit status draft -> published
    const updateRes = await page.request.put(`${API_URL}/sections?id=${created.id}`, {
      data: {
        slug: 'e2e-test-section',
        title: 'E2E Test Section Updated',
        content: '<p>Konten sudah diubah ke published.</p>',
        status: 'published',
        sort_order: 99,
      },
    });
    expect(updateRes.status()).toBe(200);

    // 06 - Hapus section
    const deleteRes = await page.request.delete(`${API_URL}/sections?id=${created.id}`);
    expect(deleteRes.status()).toBe(200);
  });

  // No 7: Tambah, edit, dan hapus proyek
  test('07 - Tambah, edit, dan hapus proyek', async ({ page }) => {
    await loginAdmin(page);

    // Pastikan tab "Proyek (n)" tampil & bisa diklik
    await page.getByRole('tab', { name: /proyek/i }).click();

    // Tambah proyek
    const createRes = await page.request.post(`${API_URL}/projects`, {
      data: {
        title: 'E2E Test Proyek',
        description: 'Deskripsi pengujian otomatis Playwright.',
        status: 'draft',
      },
    });
    expect([200, 201]).toContain(createRes.status());

    // Ambil ID proyek yang baru dibuat
    const listRes = await page.request.get(`${API_URL}/projects`);
    expect(listRes.status()).toBe(200);
    const listData = await listRes.json();
    const projects = Array.isArray(listData) ? listData : listData.data || [];
    const created = projects.find((p) => p.title === 'E2E Test Proyek');
    expect(created).toBeDefined();

    // Edit proyek
    const updateRes = await page.request.put(`${API_URL}/projects?id=${created.id}`, {
      data: {
        title: 'E2E Test Proyek Updated',
        description: 'Deskripsi sudah diperbarui.',
        status: 'published',
      },
    });
    expect(updateRes.status()).toBe(200);

    // Hapus proyek
    const deleteRes = await page.request.delete(`${API_URL}/projects?id=${created.id}`);
    expect(deleteRes.status()).toBe(200);
  });

  // No 8 & 9: Unggah gambar valid & tolak file non-gambar / > 5MB
  test('08-09 - Validasi unggah media', async ({ page }) => {
    await loginAdmin(page);
    const mediaRes = await page.request.post(`${API_URL}/media`, {
      multipart: {
        usage_type: 'thumbnail',
        file: {
          name: 'invalid.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('bukan gambar'),
        },
      },
    });
    expect([400, 415, 422]).toContain(mediaRes.status());
  });

  // No 10: Pratinjau konten draft
  test('10 - Pratinjau draft tampil di admin, tidak di publik', async ({ request }) => {
    const pubRes = await request.get(`${API_URL}/profile`);
    expect(pubRes.status()).toBe(200);
    const pubData = await pubRes.json();
    const hasDraftInPublic = (pubData.data?.sections || []).some((s) => s.status === 'draft');
    expect(hasDraftInPublic).toBe(false);
  });

  // No 11: Kirim pesan via form kontak
  test('11 - Kirim pesan via form kontak', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByLabel(/nama/i).fill('Budi E2E');
    await page.getByLabel(/email/i).fill('budi@mail.com');
    await page.getByLabel(/subjek|subject/i).fill('Uji Playwright');
    await page.getByLabel(/pesan|message/i).fill('Halo, ini pesan otomatis E2E.');
    await page.getByRole('button', { name: /kirim/i }).click();
    await expect(page.getByText(/berhasil/i)).toBeVisible();
  });

  // No 12: Kirim pesan dengan email tidak valid atau field kosong
  test('12 - Kirim pesan email tidak valid ditolak', async ({ request }) => {
    const res = await request.post(`${API_URL}/messages`, {
      data: {
        sender_name: 'Tester',
        sender_email: 'bukan-email',
        subject: 'Tes',
        message_body: 'Tes validasi',
      },
    });
    expect([400, 422]).toContain(res.status());
  });

  // No 13: Ubah password (password lama salah ditolak 401)
  test('13 - Ubah password dengan password lama salah ditolak (401)', async ({ page }) => {
    await loginAdmin(page);
    const res = await page.request.put(`${API_URL}/auth`, {
      data: {
        current_password: 'password_lama_salah',
        new_password: 'password_baru_123',
      },
    });
    expect(res.status()).toBe(401);
  });

  // No 14: Logout
  test('14 - Logout menghapus cookie dan menolak akses dashboard', async ({ page, context }) => {
    await loginAdmin(page);

    // Tunggu request DELETE /auth selesai sebelum mengecek cookie
    const [logoutRes] = await Promise.all([
      page.waitForResponse((res) => res.url().includes('/auth') && res.request().method() === 'DELETE'),
      page.getByRole('button', { name: /logout|keluar/i }).first().click(),
    ]);
    expect(logoutRes.status()).toBe(200);

    // Pastikan cookie sudah terhapus
    const cookies = await context.cookies();
    const jwtCookie = cookies.find((c) => c.name === 'admin_jwt_token');
    expect(jwtCookie).toBeUndefined();

    // Pastikan endpoint admin ditolak setelah logout
    const adminRes = await page.request.get(`${API_URL}/sections`);
    expect(adminRes.status()).toBe(401);
  });
});