import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Trash2 } from 'lucide-react';
import { api, formatBytes, formatDate } from '../api.js';
import {
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  ProgressBar,
} from '../components/ui.jsx';

const groups = [
  { key: '', label: 'Semua' },
  { key: 'pdf', label: 'PDF' },
  { key: 'ppt', label: 'PPT' },
  { key: 'doc', label: 'DOC' },
  { key: 'xls', label: 'XLS' },
  { key: 'lain', label: 'Lainnya' },
];

export default function Files() {
  const [searchParams] = useSearchParams();
  const group = searchParams.get('g') || '';
  const [files, setFiles] = useState([]);
  const [usage, setUsage] = useState({ used: 0, limit: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    setError('');
    const suffix = group ? `?type=${group}` : '';
    api(`/materials${suffix}`)
      .then((data) => {
        setFiles(data.items || []);
        setUsage({ used: data.used || 0, limit: data.limit || 1 });
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [group]);

  async function removeFile(file) {
    if (!window.confirm(`Hapus file ${file.title}?`)) return;
    try {
      await api(`/materials/${file.id}`, { method: 'DELETE' });
      load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const percent = Math.min(100, Math.round((usage.used / usage.limit) * 100));

  return (
    <>
      <PageHeader
        title="File saya"
        description="Semua materi yang kamu unggah, dikelompokkan per tipe."
      />

      <section className="mb-6 rounded-2xl border border-border bg-dark-800/50 p-5 shadow-soft sm:p-6">
        <div className="mb-3 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-ink-50">Penyimpanan</h2>
            <p className="mt-0.5 text-sm text-ink-200">
              {formatBytes(usage.used)} terpakai dari {formatBytes(usage.limit)}
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-ink-200">{percent}%</span>
        </div>
        <ProgressBar value={percent} label={`Penyimpanan ${percent}%`} />
      </section>

      <div
        className="mb-5 flex flex-wrap gap-1.5 rounded-full border border-border bg-paper-50 p-1"
        role="tablist"
        aria-label="Filter tipe file"
      >
        {groups.map((item) => {
          const active = group === item.key;
          return (
            <Link
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-accent-500 to-danger-500 text-white shadow-sm'
                  : 'text-ink-200 hover:text-ink-50'
              }`}
              to={item.key ? `/app/files?g=${item.key}` : '/app/files'}
              key={item.key || 'semua'}
              role="tab"
              aria-selected={active}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {loading ? <LoadingBlock label="Memuat file" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && files.length === 0 ? (
        <EmptyState title="Tidak ada file di kelompok ini.">
          <Link to="/app/materials" className="font-semibold text-accent-500 hover:underline">
            Unggah materi
          </Link>{' '}
          untuk menambah file.
        </EmptyState>
      ) : null}

      {!loading && !error && files.length > 0 ? (
        <div className="divide-y divide-border">
          {files.map((file) => (
            <article
              key={file.id}
              className="flex items-center justify-between gap-3 py-4 transition-colors hover:bg-paper-50/50"
            >
              <span className="inline-flex min-w-[3rem] flex-none items-center justify-center rounded-lg bg-accent-500/20 px-2 py-1 text-xs font-bold uppercase text-accent-500">
                {file.fileExt}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="font-display text-sm font-semibold text-ink-50 truncate">
                  {file.title}
                </strong>
                <p className="mt-0.5 text-xs text-ink-200 truncate">
                  {file.course?.name || 'Tanpa mata kuliah'} pada{' '}
                  {formatDate(file.createdAt)}
                </p>
              </div>
              <span className="flex-none text-xs font-mono text-ink-200">{formatBytes(file.fileSize)}</span>
              <div className="flex items-center gap-1.5">
                <a
                  className="inline-grid h-9 w-9 place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors hover:bg-paper-100"
                  href={`/api/materials/${file.id}/download`}
                  aria-label={`Unduh ${file.title}`}
                >
                  <Download size={17} aria-hidden="true" />
                </a>
                <button
                  className="inline-grid h-9 w-9 place-items-center rounded-lg border border-danger-500/30 bg-paper-50 text-danger-500 transition-colors hover:bg-danger-500/10 hover:text-danger-500 hover:border-danger-500/30"
                  type="button"
                  onClick={() => removeFile(file)}
                  aria-label={`Hapus ${file.title}`}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </>
  );
}
