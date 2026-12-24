import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Eye, Trash2 } from 'lucide-react';
import { api, downloadFile, formatBytes, formatDate } from '../api.js';
import FilePreview from '../components/FilePreview.jsx';
import {
  CourseSelect,
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  PinButton,
  PinnedBadge,
  Spinner,
} from '../components/ui.jsx';

const allowedTypes = 'PDF, PPT, DOC, XLS, ZIP, TXT, PNG, JPG';

export default function Materials() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const course = searchParams.get('course') || '';

  const [materials, setMaterials] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(q);
  const [courseFilter, setCourseFilter] = useState(course);
  const [upload, setUpload] = useState({ title: '', course: '', file: null });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [preview, setPreview] = useState(null);
  const [downloading, setDownloading] = useState('');

  function load() {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (course) params.set('course', course);
    const suffix = params.toString() ? `?${params.toString()}` : '';
    Promise.all([api(`/materials${suffix}`), api('/courses')])
      .then(([materialData, courseData]) => {
        setMaterials(materialData.items || []);
        setCourses(courseData.items || []);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [q, course]);

  useEffect(() => {
    setQuery(q);
    setCourseFilter(course);
  }, [q, course]);

  function submitSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (courseFilter) params.set('course', courseFilter);
    setSearchParams(params);
  }

  function clearSearch() {
    setSearchParams({});
    setQuery('');
    setCourseFilter('');
  }

  async function submitUpload(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setUploadError('');
    if (!upload.file) {
      setUploadError('Pilih file yang akan diunggah.');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('title', upload.title);
    formData.append('course', upload.course);
    formData.append('file', upload.file);

    try {
      await api('/materials', { method: 'POST', form: formData });
      setUpload({ title: '', course: '', file: null });
      formElement.reset();
      load();
    } catch (requestError) {
      setUploadError(requestError.message);
    } finally {
      setUploading(false);
    }
  }

  async function togglePin(material) {
    try {
      const data = await api(`/materials/${material.id}/pin`, { method: 'PATCH' });
      setMaterials((items) =>
        items
          .map((item) => (item.id === material.id ? data.item : item))
          .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeMaterial(material) {
    if (!window.confirm(`Hapus materi ${material.title}?`)) return;
    try {
      await api(`/materials/${material.id}`, { method: 'DELETE' });
      setMaterials((items) => items.filter((item) => item.id !== material.id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDownload(material) {
    setError('');
    setDownloading(material.id);
    try {
      await downloadFile(
        `/api/materials/${material.id}/download`,
        material.originalName || `${material.title}.${material.fileExt}`
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDownloading('');
    }
  }

  function openPreview(material) {
    setPreview({
      title: material.title,
      name: material.originalName,
      ext: material.fileExt,
      src: `/api/materials/${material.id}/view`,
      downloadUrl: `/api/materials/${material.id}/download`,
    });
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  const hasSearch = Boolean(q || course);

  return (
    <>
      <PageHeader
        title="Materi"
        description="Unggah file kuliah, lalu temukan lagi saat dibutuhkan."
      />

      <Panel className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end" onSubmit={submitUpload}>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-ink-200">Judul materi</span>
            <input
              className={inputBase}
              value={upload.title}
              onChange={(event) => setUpload({ ...upload, title: event.target.value })}
              placeholder="Kosongkan untuk memakai nama file"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Mata kuliah</span>
            <CourseSelect
              courses={courses}
              value={upload.course}
              onChange={(event) => setUpload({ ...upload, course: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-3 lg:col-span-2">
            <span className="text-xs font-medium text-ink-200">File</span>
            <input
              className={inputBase + ' file:border-0 file:bg-accent-500/20 file:px-3 file:py-2 file:text-sm file:font-medium file:text-accent-500 file:rounded-xl'}
              type="file"
              onChange={(event) =>
                setUpload({ ...upload, file: event.target.files?.[0] || null })
              }
              accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip,.png,.jpg,.jpeg,.txt"
              required
            />
            <small className="text-xs text-ink-200">Maksimal 20 MB. Tipe: {allowedTypes}.</small>
          </label>
          <div className="flex items-end gap-2">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-lift"
              type="submit"
              disabled={uploading}
            >
              {uploading ? <Spinner /> : null}
              {uploading ? 'Mengunggah' : 'Unggah materi'}
            </button>
          </div>
          {uploadError ? (
            <p className="sm:col-span-3 lg:col-span-3 rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-danger-500" role="alert">
              {uploadError}
            </p>
          ) : null}
        </form>
      </Panel>

      <Panel className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 items-end" onSubmit={submitSearch}>
          <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-medium text-ink-200">Cari materi</span>
            <input
              className={inputBase}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Judul materi"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Mata kuliah</span>
            <CourseSelect
              courses={courses}
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
              placeholder="Semua mata kuliah"
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-paper-50 px-4 py-2 text-sm font-semibold text-ink-200 shadow-sm transition-colors hover:bg-paper-100"
              type="submit"
            >
              Cari
            </button>
            {hasSearch ? (
              <button
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-paper-50 px-4 py-2 text-sm font-semibold text-ink-200 shadow-sm transition-colors hover:bg-paper-100"
                type="button"
                onClick={clearSearch}
              >
                Hapus filter
              </button>
            ) : null}
          </div>
        </form>
      </Panel>

      {loading ? <LoadingBlock label="Memuat materi" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && materials.length === 0 ? (
        <EmptyState title={hasSearch ? 'Materi tidak ditemukan.' : 'Belum ada materi.'}>
          {hasSearch
            ? 'Coba kata kunci atau mata kuliah lain.'
            : 'Unggah PDF, PPT, DOCX, atau file lain lewat formulir di atas.'}
        </EmptyState>
      ) : null}

      {!loading && !error && materials.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((material) => {
            const courseColor = material.course?.color || 'hijau';
            const accentClass = {
              biru: 'bg-blue-500',
              hijau: 'bg-emerald-500',
              oranye: 'bg-orange-500',
              ungu: 'bg-violet-500',
              teal: 'bg-teal-500',
            }[courseColor] || 'bg-accent-500';
            const isImage = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(
              material.fileExt?.toLowerCase() || ''
            );
            const isVideo = ['mp4', 'webm', 'mov', 'ogg', 'ogv'].includes(
              material.fileExt?.toLowerCase() || ''
            );
            const isPdf = material.fileExt?.toLowerCase() === 'pdf';
            return (
              <article
                key={material.id}
                className={`relative flex flex-col h-full overflow-hidden rounded-2xl border transition-all duration-200 ${
                  material.pinned
                    ? 'border-accent-500/40 bg-gradient-to-br from-accent-500/5 via-dark-800 to-dark-900 shadow-[0_0_0_1px_rgba(99,102,241,0.15)]'
                    : 'border-border bg-dark-800/50 shadow-panel hover:border-accent-500/30 hover:shadow-lift'
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${accentClass}`}
                  style={{
                    opacity: material.pinned ? 1 : 0,
                  }}
                  aria-hidden="true"
                />
                <div className="relative p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex min-w-[3rem] flex-none items-center justify-center rounded-lg bg-accent-500/20 px-2 py-1 text-xs font-bold uppercase text-accent-500">
                        {material.fileExt}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong className="font-display text-sm font-semibold text-ink-50 truncate pr-2">
                            {material.title}
                          </strong>
                          {material.pinned && <PinnedBadge />}
                        </div>
                        <p className="mt-0.5 text-xs text-ink-200 truncate">
                          {material.course?.name || 'Tanpa mata kuliah'} pada{' '}
                          {formatDate(material.createdAt)}
                        </p>
                      </div>
                    </div>
                    <PinButton
                      pinned={material.pinned}
                      onClick={() => togglePin(material)}
                      label="materi"
                    />
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-border/50">
                    <span className="flex-none text-xs font-mono text-ink-200">
                      {formatBytes(material.fileSize)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        className="inline-grid h-9 w-9 place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors hover:bg-paper-100 hover:text-ink-50"
                        type="button"
                        onClick={() => openPreview(material)}
                        aria-label={`Pratinjau ${material.title}`}
                        title="Pratinjau"
                      >
                        <Eye size={17} aria-hidden="true" />
                      </button>
                      <button
                        className="inline-grid h-9 w-9 place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors hover:bg-paper-100 hover:text-ink-50 disabled:opacity-60"
                        type="button"
                        onClick={() => handleDownload(material)}
                        disabled={downloading === material.id}
                        aria-label={`Unduh ${material.title}`}
                        title="Unduh"
                      >
                        {downloading === material.id ? (
                          <Spinner />
                        ) : (
                          <Download size={17} aria-hidden="true" />
                        )}
                      </button>
                      <button
                        className="inline-grid h-9 w-9 place-items-center rounded-lg border border-danger-500/30 bg-paper-50 text-danger-500 transition-colors hover:bg-danger-500/10 hover:text-danger-500 hover:border-danger-500/30"
                        type="button"
                        onClick={() => removeMaterial(material)}
                        aria-label={`Hapus ${material.title}`}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="absolute right-4 top-4 flex items-center justify-center" aria-hidden="true">
                    {isImage ? (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/20 text-emerald-500">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                      </span>
                    ) : isVideo ? (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-purple-500/20 text-purple-500">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                      </span>
                    ) : isPdf ? (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-danger-500/20 text-danger-500">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                      </span>
                    ) : (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-500/20 text-slate-500">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
      {preview ? (
        <FilePreview item={preview} onClose={() => setPreview(null)} />
      ) : null}
    </>
  );
}
