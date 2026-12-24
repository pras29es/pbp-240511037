import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Camera,
  Download,
  Eye,
  ImageOff,
  PlayCircle,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  api,
  documentationUrl,
  downloadFile,
  formatBytes,
  formatDate,
} from '../api.js';
import FilePreview from '../components/FilePreview.jsx';
import {
  CourseSelect,
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  Spinner,
  StatCard,
} from '../components/ui.jsx';

const mediaTabs = [
  { key: '', label: 'Semua' },
  { key: 'foto', label: 'Foto' },
  { key: 'video', label: 'Video' },
];

const inputBase =
  'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-colors duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

export default function Documentation() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const course = searchParams.get('course') || '';
  const mediaType = searchParams.get('mediaType') || '';

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ foto: 0, video: 0 });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    course: '',
    capturedAt: '',
    description: '',
    file: null,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [preview, setPreview] = useState(null);
  const [downloading, setDownloading] = useState('');

  function load() {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (course) params.set('course', course);
    if (mediaType) params.set('mediaType', mediaType);
    const suffix = params.toString() ? `?${params.toString()}` : '';
    Promise.all([api(`/documentation${suffix}`), api('/courses')])
      .then(([docData, courseData]) => {
        setItems(docData.items || []);
        setSummary(docData.summary || { foto: 0, video: 0 });
        setCourses(courseData.items || []);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [q, course, mediaType]);

  async function submitUpload(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setFormError('');
    if (!form.file) {
      setFormError('Pilih foto atau video yang akan diunggah.');
      return;
    }
    setSaving(true);
    const formData = new FormData();
    if (form.title.trim()) formData.append('title', form.title.trim());
    if (form.course) formData.append('course', form.course);
    if (form.capturedAt) formData.append('capturedAt', form.capturedAt);
    if (form.description.trim()) formData.append('description', form.description.trim());
    formData.append('file', form.file);

    try {
      await api('/documentation', { method: 'POST', form: formData });
      setForm({ title: '', course: '', capturedAt: '', description: '', file: null });
      formElement.reset();
      load();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(item) {
    if (!window.confirm(`Hapus dokumentasi ${item.title}?`)) return;
    try {
      await api(`/documentation/${item.id}`, { method: 'DELETE' });
      setItems((list) => list.filter((entry) => entry.id !== item.id));
      setSummary((current) => ({
        ...current,
        [item.mediaType]: Math.max(0, (current[item.mediaType] || 0) - 1),
      }));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDownload(item) {
    setError('');
    setDownloading(item.id);
    try {
      await downloadFile(
        documentationUrl(item),
        item.originalName || `${item.title}.${item.fileExt || 'file'}`
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDownloading('');
    }
  }

  function openPreview(item) {
    setPreview({
      title: item.title,
      name: item.originalName,
      ext: item.fileExt,
      mediaType: item.mediaType,
      src: documentationUrl(item),
      downloadUrl: documentationUrl(item),
    });
  }

  const hasSearch = Boolean(q || course || mediaType);

  return (
    <>
      <PageHeader
        title="Dokumentasi perkuliahan"
        description="Simpan momen kelas, praktikum, dan presentasi dalam satu galeri."
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-accent-500/15 px-3 py-1.5 text-xs font-semibold text-accent-500">
          <Camera size={15} aria-hidden="true" />
          {summary.foto + summary.video} dokumentasi
        </span>
      </PageHeader>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          icon={Camera}
          label="Foto perkuliahan"
          value={summary.foto}
          detail="Momen kelas dan praktikum"
          tone="accent"
        />
        <StatCard
          icon={PlayCircle}
          label="Video perkuliahan"
          value={summary.video}
          detail="Rekaman sesi dan presentasi"
          tone="success"
        />
      </div>

      <Panel title="Unggah dokumentasi baru" className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={submitUpload}>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-ink-200">Judul dokumentasi</span>
            <input
              className={inputBase}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Contoh: Praktikum basis data pertemuan 5"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Mata kuliah</span>
            <CourseSelect
              courses={courses}
              value={form.course}
              onChange={(event) => setForm({ ...form, course: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Tanggal kegiatan</span>
            <input
              className={inputBase}
              type="date"
              value={form.capturedAt}
              onChange={(event) => setForm({ ...form, capturedAt: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-ink-200">Keterangan</span>
            <textarea
              className={`${inputBase} min-h-[90px] resize-y`}
              rows={3}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Ceritakan singkat isi dokumentasi ini"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-ink-200">Foto atau video</span>
            <input
              className={`${inputBase} file:mr-3 file:rounded-lg file:border-0 file:bg-accent-500/20 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-accent-500`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,video/ogg"
              onChange={(event) =>
                setForm({ ...form, file: event.target.files?.[0] || null })
              }
              required
            />
            <small className="text-xs text-ink-200">
              Maksimal 120 MB. Format JPG, PNG, WEBP, GIF, MP4, WEBM, MOV.
            </small>
          </label>
          <div className="flex items-end gap-2 sm:col-span-2">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-accent-600 disabled:opacity-60"
              type="submit"
              disabled={saving}
            >
              {saving ? <Spinner /> : <Upload size={16} aria-hidden="true" />}
              {saving ? 'Mengunggah' : 'Unggah dokumentasi'}
            </button>
          </div>
          {formError ? (
            <p
              className="rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-danger-500 sm:col-span-2"
              role="alert"
            >
              {formError}
            </p>
          ) : null}
        </form>
      </Panel>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {mediaTabs.map((tab) => {
          const params = new URLSearchParams();
          if (q) params.set('q', q);
          if (course) params.set('course', course);
          if (tab.key) params.set('mediaType', tab.key);
          const suffix = params.toString() ? `?${params.toString()}` : '';
          const active = mediaType === tab.key;
          return (
            <Link
              key={tab.key || 'semua'}
              to={`/app/documentation${suffix}`}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                active
                  ? 'bg-accent-500 text-white shadow-sm'
                  : 'text-ink-200 hover:bg-paper-50 hover:text-ink-50'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
        {hasSearch ? (
          <Link
            to="/app/documentation"
            className="ml-auto inline-flex items-center gap-2 rounded-lg border border-border bg-paper-50 px-3 py-2 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100"
          >
            Hapus filter
          </Link>
        ) : null}
      </div>

      {loading ? <LoadingBlock label="Memuat dokumentasi" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && items.length === 0 ? (
        <EmptyState title={hasSearch ? 'Dokumentasi tidak ditemukan.' : 'Belum ada dokumentasi.'}>
          {hasSearch
            ? 'Coba filter lain atau hapus pencarian.'
            : 'Unggah foto atau video kegiatan perkuliahan lewat formulir di atas.'}
        </EmptyState>
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const src = documentationUrl(item);
            return (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-border bg-dark-800/50 shadow-panel transition-colors duration-200 hover:border-accent-500/40"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-dark-900">
                  {item.mediaType === 'video' ? (
                    <video
                      className="h-full w-full object-cover"
                      src={src}
                      controls
                      preload="metadata"
                    />
                  ) : (
                    <button
                      type="button"
                      className="block h-full w-full cursor-zoom-in"
                      onClick={() => openPreview(item)}
                      aria-label={`Pratinjau ${item.title}`}
                    >
                      <img
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        src={src}
                        alt={item.title}
                        loading="lazy"
                      />
                    </button>
                  )}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-dark-900/80 px-2.5 py-1 text-[11px] font-semibold text-ink-50 backdrop-blur-sm">
                    {item.mediaType === 'video' ? (
                      <PlayCircle size={12} aria-hidden="true" />
                    ) : (
                      <Camera size={12} aria-hidden="true" />
                    )}
                    {item.mediaType === 'video' ? 'Video' : 'Foto'}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-ink-50">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-ink-200">
                        {item.course?.name || 'Tanpa mata kuliah'} ·{' '}
                        {formatDate(item.capturedAt || item.createdAt)}
                      </p>
                    </div>
                    <button
                      className="inline-grid h-9 w-9 flex-none place-items-center rounded-lg border border-danger-500/30 bg-paper-50 text-danger-500 transition-colors hover:bg-danger-500/10"
                      type="button"
                      onClick={() => removeItem(item)}
                      aria-label={`Hapus ${item.title}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  {item.description ? (
                    <p className="mt-2 line-clamp-3 text-sm text-ink-200">
                      {item.description}
                    </p>
                  ) : (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-200">
                      <ImageOff size={13} aria-hidden="true" />
                      Tanpa keterangan
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <p className="text-[11px] font-mono text-ink-200">
                      {formatBytes(item.fileSize)}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openPreview(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-paper-50 px-2.5 py-1.5 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100 hover:text-ink-50"
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span className="hidden sm:inline">Pratinjau</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(item)}
                        disabled={downloading === item.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-paper-50 px-2.5 py-1.5 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100 hover:text-ink-50 disabled:opacity-60"
                      >
                        {downloading === item.id ? (
                          <Spinner />
                        ) : (
                          <Download size={14} aria-hidden="true" />
                        )}
                        <span className="hidden sm:inline">Unduh</span>
                      </button>
                    </div>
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
