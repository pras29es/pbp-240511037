import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Plus,
  Trash2,
} from 'lucide-react';
import { api, formatDate, isLate, toDateInput } from '../api.js';
import {
  CourseSelect,
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  PinButton,
  PinnedBadge,
  Spinner,
  StatusPill,
} from '../components/ui.jsx';

const tabs = [
  { key: '', label: 'Semua' },
  { key: 'belum', label: 'Belum dikerjakan' },
  { key: 'proses', label: 'Dalam proses' },
  { key: 'selesai', label: 'Selesai' },
];

const quickDates = [
  { label: 'Hari ini', days: 0 },
  { label: 'Besok', days: 1 },
  { label: '3 hari', days: 3 },
  { label: 'Minggu depan', days: 7 },
];

function quickDateValue(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return toDateInput(date);
}

export default function Tasks() {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', course: '', dueDate: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  function load() {
    setLoading(true);
    setError('');
    const query = status ? `?status=${status}` : '';
    Promise.all([api(`/tasks${query}`), api('/courses')])
      .then(([taskData, courseData]) => {
        setTasks(taskData.items || []);
        setCourses(courseData.items || []);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [status]);

  async function addTask(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api('/tasks', {
        method: 'POST',
        body: {
          title: form.title,
          course: form.course || null,
          dueDate: form.dueDate || null,
        },
      });
      setForm({ title: '', course: '', dueDate: '' });
      load();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function cycleStatus(task) {
    try {
      const data = await api(`/tasks/${task.id}/status`, { method: 'PATCH' });
      if (status && data.item.status !== status) {
        setTasks((items) => items.filter((item) => item.id !== task.id));
      } else {
        setTasks((items) =>
          items.map((item) => (item.id === task.id ? data.item : item))
        );
      }
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function togglePin(task) {
    try {
      const data = await api(`/tasks/${task.id}/pin`, { method: 'PATCH' });
      setTasks((items) =>
        items
          .map((item) => (item.id === task.id ? data.item : item))
          .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeTask(task) {
    if (!window.confirm(`Hapus tugas ${task.title}?`)) return;
    try {
      await api(`/tasks/${task.id}`, { method: 'DELETE' });
      setTasks((items) => items.filter((item) => item.id !== task.id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2.5 text-sm text-ink-50 shadow-sm outline-none transition-colors duration-200 placeholder:text-ink-200/60 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <>
      <PageHeader
        title="Tugas"
        description="Semua tenggat dalam satu daftar. Klik status untuk menggantinya."
      />

      <section className="mb-6 overflow-hidden rounded-2xl border border-accent-500/25 bg-dark-800/60 shadow-panel">
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-accent-500/10 px-5 py-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-500 text-white shadow-sm">
            <ClipboardList size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-bold text-ink-50">
              Tambah tugas baru
            </h2>
            <p className="text-xs text-ink-200">
              Catat tenggat dan mata kuliahnya supaya tidak terlewat.
            </p>
          </div>
          <span className="rounded-full border border-accent-500/30 bg-paper-50 px-2.5 py-1 text-[11px] font-semibold text-accent-500">
            {tasks.length} tugas
          </span>
        </div>

        <form
          className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-12"
          onSubmit={addTask}
        >
          <label className="flex flex-col gap-1.5 lg:col-span-5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-ink-200">
              <ClipboardList size={13} aria-hidden="true" />
              Judul tugas
            </span>
            <input
              className={inputBase}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Contoh: Laporan praktikum basis data"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5 lg:col-span-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-ink-200">
              <BookOpen size={13} aria-hidden="true" />
              Mata kuliah
            </span>
            <CourseSelect
              courses={courses}
              value={form.course}
              onChange={(event) => setForm({ ...form, course: event.target.value })}
            />
          </label>

          <label className="flex flex-col gap-1.5 lg:col-span-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-ink-200">
              <CalendarDays size={13} aria-hidden="true" />
              Tenggat
            </span>
            <input
              className={inputBase}
              type="date"
              value={form.dueDate}
              onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-12">
            <span className="text-xs text-ink-200">Atur cepat:</span>
            {quickDates.map((option) => {
              const value = quickDateValue(option.days);
              const active = form.dueDate === value;
              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => setForm({ ...form, dueDate: value })}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                    active
                      ? 'border-accent-500 bg-accent-500 text-white'
                      : 'border-border bg-paper-50 text-ink-200 hover:border-accent-500/40 hover:text-ink-50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
            {form.dueDate ? (
              <button
                type="button"
                onClick={() => setForm({ ...form, dueDate: '' })}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink-200 transition-colors duration-200 hover:text-danger-500"
              >
                Hapus tenggat
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4 lg:col-span-12">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-accent-600 disabled:opacity-60"
              type="submit"
              disabled={saving}
            >
              {saving ? <Spinner /> : <Plus size={16} aria-hidden="true" />}
              {saving ? 'Menyimpan' : 'Tambah tugas'}
            </button>
            <p className="text-xs text-ink-200">
              Tenggat bersifat opsional dan bisa diubah kapan saja.
            </p>
          </div>

          {formError ? (
            <p
              className="rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-danger-500 lg:col-span-12"
              role="alert"
            >
              {formError}
            </p>
          ) : null}
        </form>
      </section>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const active = status === tab.key;
          return (
            <Link
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                active
                  ? 'bg-accent-500 text-white shadow-sm'
                  : 'text-ink-200 hover:bg-paper-50 hover:text-ink-50'
              }`}
              to={tab.key ? `/app/tasks?status=${tab.key}` : '/app/tasks'}
              key={tab.key || 'semua'}
              role="tab"
              aria-selected={active}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {loading ? <LoadingBlock label="Memuat tugas" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && tasks.length === 0 ? (
        <EmptyState title="Tidak ada tugas di sini.">
          Tambah tugas baru lewat formulir di atas.
        </EmptyState>
      ) : null}

      {!loading && !error && tasks.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => {
            const late = isLate(task);
            const courseColor = task.course?.color || 'hijau';
            const accentClass = {
              biru: 'bg-blue-500',
              hijau: 'bg-emerald-500',
              oranye: 'bg-orange-500',
              ungu: 'bg-violet-500',
              teal: 'bg-teal-500',
            }[courseColor] || 'bg-accent-500';
            return (
              <article
                key={task.id}
                className={`relative flex flex-col h-full overflow-hidden rounded-2xl border transition-all duration-200 ${
                  task.pinned
                    ? 'border-accent-500/40 bg-gradient-to-br from-accent-500/5 via-dark-800 to-dark-900 shadow-[0_0_0_1px_rgba(99,102,241,0.15)]'
                    : late
                    ? 'border-danger-500/30 bg-dark-800/60 shadow-panel'
                    : 'border-border bg-dark-800/50 shadow-panel hover:border-accent-500/30 hover:shadow-lift'
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${accentClass}`}
                  style={{
                    opacity: task.pinned ? 1 : late ? 0.6 : 0,
                  }}
                  aria-hidden="true"
                />
                <div className="relative p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <strong className="font-display text-sm font-semibold text-ink-50 truncate pr-2">
                          {task.title}
                        </strong>
                        {task.pinned && <PinnedBadge />}
                      </div>
                      <p className="mt-1 text-xs text-ink-200 truncate">
                        {task.course?.name || 'Tanpa mata kuliah'}
                      </p>
                    </div>
                    <PinButton
                      pinned={task.pinned}
                      onClick={() => togglePin(task)}
                      label="tugas"
                    />
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-border/50">
                    <div className={`flex items-center gap-1.5 text-xs ${late ? 'text-danger-500' : 'text-ink-200'}`}>
                      {task.dueDate ? (
                        <>
                          <span className="inline-flex items-center gap-1">
                            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            {formatDate(task.dueDate)}
                          </span>
                          {late && <span className="font-semibold">(terlambat)</span>}
                        </>
                      ) : (
                        <span className="text-ink-200/60">Tanpa tenggat</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        className="rounded-lg p-1.5 text-ink-200 transition-colors hover:bg-paper-50 hover:text-ink-50"
                        type="button"
                        onClick={() => cycleStatus(task)}
                        aria-label={`Ganti status ${task.title}`}
                      >
                        <StatusPill status={task.status} />
                      </button>
                      <button
                        className="inline-grid h-9 w-9 place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors hover:bg-danger-500/10 hover:text-danger-500 hover:border-danger-500/30"
                        type="button"
                        onClick={() => removeTask(task)}
                        aria-label={`Hapus ${task.title}`}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
    </>
  );
}
