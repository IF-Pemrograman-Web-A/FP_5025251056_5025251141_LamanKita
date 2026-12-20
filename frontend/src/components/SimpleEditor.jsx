import React, { useEffect, useRef, useState } from 'react';
import { getMediaUrl, uploadMedia } from '../api/app';

export default function SimpleEditor({ value, onChange, onNotify }) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  // Sinkronkan isi editor ketika user menekan tombol "Edit" pada section lain
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const jalankanPerintah = (command, commandValue = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    onChange(editorRef.current?.innerHTML || '');
  };

  const tambahLink = () => {
    const url = window.prompt('Masukkan alamat tautan (contoh: https://example.com):');
    if (!url) return;
    jalankanPerintah('createLink', url);
  };

  const handleUploadGambar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const uploaded = await uploadMedia(file, 'editor', file.name);
      const imageUrl = getMediaUrl(uploaded.file_path);
      jalankanPerintah('insertImage', imageUrl);
      onNotify?.('Gambar berhasil disisipkan ke editor.', 'success');
    } catch (err) {
      onNotify?.(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-lg border border-slate-300 bg-white dark:bg-slate-700 dark:border-slate-700">
      {/* Toolbar tombol format */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-2 dark:bg-slate-800 dark:border-slate-800">
        <button
          type="button"
          onClick={() => jalankanPerintah('bold')}
          className="rounded border border-slate-300 bg-white dark:bg-slate-700 px-2.5 py-1 text-xs font-bold hover:bg-slate-100"
          title="Teks tebal"
        >
          B (Tebal)
        </button>
        <button
          type="button"
          onClick={() => jalankanPerintah('insertUnorderedList')}
          className="rounded border border-slate-300 bg-white dark:bg-slate-700 px-2.5 py-1 text-xs font-medium hover:bg-slate-100"
          title="Daftar poin"
        >
          • Daftar
        </button>
        <button
          type="button"
          onClick={tambahLink}
          className="rounded border border-slate-300 bg-white dark:bg-slate-700 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-slate-100 dark:text-blue-300"
          title="Tambah tautan"
        >
          Tautan
        </button>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="rounded border border-slate-300 bg-white dark:bg-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300"
          title="Sisipkan gambar"
        >
          {uploading ? 'Mengunggah...' : 'Sisip Gambar'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleUploadGambar}
          className="hidden"
          aria-label="Pilih gambar untuk disisipkan ke editor"
        />
      </div>

      {/* Area mengetik konten */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        role="textbox"
        aria-multiline="true"
        aria-label="Isi konten section"
        className="isi-editor min-h-[160px] p-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-200"
      />
    </div>
  );
}
