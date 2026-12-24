import { useEffect, useState } from 'react';
import { api } from '../api.js';
import {
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  ProgressBar,
  Spinner,
} from '../components/ui.jsx';

const colorOptions = [
  { value: 'hijau', label: 'Hijau' },
  { value: 'biru', label: 'Biru' },
  { value: 'oranye', label: 'Oranye' },
  { value: 'ungu', label: 'Ungu' },
  { value: 'teal', label: 'Teal' },
];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', sks: 3, semester: 1, color: 'hijau' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [progressDraft, setProgressDraft] = useState({});

  function load() {
    setLoading(true);
    setError('');
    api('/courses')
      .then((data) => {
        setCourses(data.items || []);
        setProgressDraft(
          Object.fromEntries((data.items || []).map((course) => [course.id, course.progress]))
        );
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function addCourse(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api('/courses', {
        method: 'POST',
        body: {
          name: form.name,
          sks: Number(form.sks),
          semester: Number(form.semester),
          color: form.color,
        },
      });
      setForm({ name: '', sks: 3, semester: 1, color: 'hijau' });
      load();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveProgress(event, course) {
    event.preventDefault();
    const value = Number(progressDraft[course.id]);
    try {
      const data = await api(`/courses/${course.id}`, {
        method: 'PATCH',
        body: { progress: value },
      });
      setCourses((items) =>
        items.map((item) => (item.id === course.id ? data.item : item))
      );
      setProgressDraft((draft) => ({ ...draft, [course.id]: data.item.progress }));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeCourse(course) {
    if (!window.confirm(`Hapus mata kuliah ${course.name}?`)) return;
    try {
      await api(`/courses/${course.id}`, { method: 'DELETE' });
      setCourses((items) => items.filter((item) => item.id !== course.id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <>
      <PageHeader
        title="Mata kuliah"
        description="Kelola kelas, SKS, semester, dan progres belajarmu."
      />

      <Panel className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end" onSubmit={addCourse}>
          <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-4">
            <span className="text-xs font-medium text-ink-200">Nama mata kuliah</span>
            <input
              className={inputBase}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Contoh: Basis Data"
              required
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">SKS</span>
            <input
              className={inputBase}
              type="number"
              min="1"
              max="6"
              value={form.sks}
              onChange={(event) => setForm({ ...form, sks: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Semester</span>
            <input
              className={inputBase}
              type="number"
              min="1"
              max="14"
              value={form.semester}
              onChange={(event) => setForm({ ...form, semester: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Warna</span>
            <select
              className={inputBase}
              value={form.color}
              onChange={(event) => setForm({ ...form, color: event.target.value })}
            >
              {colorOptions.map((color) => (
                <option value={color.value} key={color.value}>
                  {color.label}
                </option>
              ))}
            </select>
          </label>
          <div>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-lift"
              type="submit"
              disabled={saving}
            >
              {saving ? <Spinner /> : null}
              {saving ? 'Menyimpan' : 'Tambah mata kuliah'}
            </button>
          </div>
          {formError ? (
            <p className="sm:col-span-2 lg:col-span-4 rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-danger-500" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Panel>

      {loading ? <LoadingBlock label="Memuat mata kuliah" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && courses.length === 0 ? (
        <EmptyState title="Belum ada mata kuliah.">
          Tambahkan mata kuliah pertama lewat formulir di atas.
        </EmptyState>
      ) : null}

      {!loading && !error && courses.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="overflow-hidden rounded-2xl border border-border bg-dark-800/50 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
            >
              <div
                className={`h-2.5 w-full ${
                  course.color === 'biru'
                    ? 'bg-gradient-to-r from-blue-700 to-blue-500'
                    : course.color === 'oranye'
                      ? 'bg-gradient-to-r from-red-700 to-orange-500'
                      : course.color === 'ungu'
                        ? 'bg-gradient-to-r from-purple-700 to-violet-500'
                        : course.color === 'teal'
                          ? 'bg-gradient-to-r from-teal-700 to-teal-500'
                          : 'bg-gradient-to-r from-emerald-700 to-emerald-500'
                }`}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-bold text-ink-50">{course.name}</h2>
                    <p className="mt-0.5 text-xs text-ink-200">
                      {course.sks} SKS, semester {course.semester}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-ink-200">
                    {course.progress}%
                  </span>
                </div>
                <ProgressBar value={course.progress} label={`Progres ${course.name}`} />
                <form
                  className="flex flex-wrap items-center gap-2 border-t border-border pt-3"
                  onSubmit={(event) => saveProgress(event, course)}
                >
                  <label className="flex items-center gap-2 text-xs font-medium text-ink-200">
                    <span>Progres</span>
                    <input
                      className="w-16 rounded-lg border border-border px-2.5 py-1 text-center text-xs font-semibold text-ink-50 shadow-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30"
                      type="number"
                      min="0"
                      max="100"
                      value={progressDraft[course.id] ?? course.progress}
                      onChange={(event) =>
                        setProgressDraft((draft) => ({
                          ...draft,
                          [course.id]: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <button
                    className="rounded-lg border border-border bg-paper-50 px-3 py-1 text-xs font-semibold text-ink-200 shadow-sm transition-colors hover:bg-paper-100"
                    type="submit"
                  >
                    Simpan
                  </button>
                  <button
                    className="ml-auto rounded-lg border border-danger-500/30 bg-dark-800/50 px-3 py-1 text-xs font-semibold text-danger-500 shadow-sm transition-colors hover:bg-danger-500/10"
                    type="button"
                    onClick={() => removeCourse(course)}
                  >
                    Hapus
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </>
  );
}
