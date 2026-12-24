import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, documentationUrl, formatBytes, formatDate } from '../api.js';
import {
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  StatusPill,
} from '../components/ui.jsx';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [query, setQuery] = useState(q);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(Boolean(q));
  const [error, setError] = useState('');

  function load() {
    if (!q) {
      setResults(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    api(`/search?q=${encodeURIComponent(q)}`)
      .then((data) => setResults({ ...data, documentation: data.documentation || [] }))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    setQuery(q);
    load();
  }, [q]);

  function submit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    setSearchParams(params);
  }

  const total = results
    ? results.courses.length +
      results.tasks.length +
      results.materials.length +
      results.documentation.length
    : 0;

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-colors duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <>
      <PageHeader
        title="Pencarian"
        description={q ? `Hasil untuk "${q}".` : 'Cari di seluruh ruang kuliahmu.'}
      />

      <section className="mb-6 rounded-2xl border border-border bg-dark-800/50 p-5 shadow-soft sm:p-6">
        <form className="grid grid-cols-1 gap-4 items-end" onSubmit={submit}>
          <label className="flex flex-col gap-1.5 sm:col-span-4">
            <span className="text-xs font-medium text-ink-200">Kata kunci</span>
            <input
              className={inputBase}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Materi, tugas, mata kuliah, atau dokumentasi"
            />
          </label>
          <div>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-accent-600" type="submit">
              Cari
            </button>
          </div>
        </form>
      </section>

      {loading ? <LoadingBlock label="Mencari" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && q && total === 0 ? (
        <EmptyState title="Tidak ada hasil.">
          Coba kata kunci yang lebih pendek atau periksa ejaan.
        </EmptyState>
      ) : null}

      {!loading && !error && results && total > 0 ? (
        <div className="space-y-6">
          {results.courses.length > 0 ? (
            <Panel title="Mata kuliah" action={<Link to="/app/courses" className="text-accent-500">Buka</Link>}>
              <ul className="divide-y divide-border">
                {results.courses.map((course) => (
                  <li key={course.id} className="flex items-center justify-between py-3">
                    <div>
                      <strong className="font-display text-sm font-semibold text-ink-50">{course.name}</strong>
                      <p className="text-xs text-ink-200">{course.sks} SKS, semester {course.semester}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-ink-200">{course.progress}%</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          {results.tasks.length > 0 ? (
            <Panel title="Tugas" action={<Link to="/app/tasks" className="text-accent-500">Buka</Link>}>
              <ul className="divide-y divide-border">
                {results.tasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <strong className="font-display text-sm font-semibold text-ink-50 truncate">{task.title}</strong>
                      <p className="mt-0.5 text-xs text-ink-200 truncate">
                        {task.course?.name || 'Tanpa mata kuliah'} pada{' '}
                        {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <StatusPill status={task.status} />
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          {results.materials.length > 0 ? (
            <Panel title="Materi" action={<Link to="/app/materials" className="text-accent-500">Buka</Link>}>
              <ul className="divide-y divide-border">
                {results.materials.map((material) => (
                  <li key={material.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="inline-flex min-w-[3rem] flex-none items-center justify-center rounded-lg bg-accent-500/20 px-2 py-1 text-xs font-bold uppercase text-accent-500">
                      {material.fileExt}
                    </span>
                    <div>
                      <strong className="font-display text-sm font-semibold text-ink-50 truncate">{material.title}</strong>
                      <p className="text-xs text-ink-200">{material.course?.name || 'Tanpa mata kuliah'}</p>
                    </div>
                    <span className="flex-none text-xs font-mono text-ink-200">{formatBytes(material.fileSize)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          {results.documentation.length > 0 ? (
            <Panel title="Dokumentasi" action={<Link to="/app/documentation" className="text-accent-500">Buka</Link>}>
              <ul className="divide-y divide-border">
                {results.documentation.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="h-12 w-16 flex-none overflow-hidden rounded-lg border border-border bg-dark-900">
                      {item.mediaType === 'video' ? (
                        <span className="grid h-full w-full place-items-center bg-accent-500/15 text-[10px] font-semibold uppercase text-accent-500">
                          Video
                        </span>
                      ) : (
                        <img
                          className="h-full w-full object-cover"
                          src={documentationUrl(item)}
                          alt=""
                          loading="lazy"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong className="font-display text-sm font-semibold text-ink-50 truncate">{item.title}</strong>
                      <p className="mt-0.5 text-xs text-ink-200 truncate">
                        {item.course?.name || 'Tanpa mata kuliah'} pada{' '}
                        {formatDate(item.capturedAt || item.createdAt)}
                      </p>
                    </div>
                    <span className="flex-none rounded-full bg-paper-50 px-2.5 py-1 text-[11px] font-semibold text-ink-200">
                      {item.mediaType === 'video' ? 'Video' : 'Foto'}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
