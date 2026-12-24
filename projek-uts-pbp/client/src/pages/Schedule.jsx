import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../api.js';
import {
  CourseSelect,
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  Spinner,
} from '../components/ui.jsx';

const days = [
  { value: 1, label: 'Senin', tint: 'bg-danger-500/20 border-danger-500/30' },
  { value: 2, label: 'Selasa', tint: 'bg-accent-500/20 border-accent-500/30' },
  { value: 3, label: 'Rabu', tint: 'bg-success-500/20 border-success-500/30' },
  { value: 4, label: 'Kamis', tint: 'bg-danger-500/20 border-danger-500/30' },
  { value: 5, label: 'Jumat', tint: 'bg-accent-500/20 border-accent-500/30' },
  { value: 6, label: 'Sabtu', tint: 'bg-paper-50 border-border' },
  { value: 7, label: 'Minggu', tint: 'bg-paper-50 border-border' },
];

function todayNumber() {
  return ((new Date().getDay() + 6) % 7) + 1;
}

export default function Schedule() {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    course: '',
    day: todayNumber(),
    startTime: '08:00',
    endTime: '09:40',
    room: '',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  function load() {
    setLoading(true);
    setError('');
    Promise.all([api('/schedules'), api('/courses')])
      .then(([scheduleData, courseData]) => {
        setItems(scheduleData.items || []);
        setCourses(courseData.items || []);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function addSchedule(event) {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      await api('/schedules', {
        method: 'POST',
        body: {
          ...form,
          day: Number(form.day),
        },
      });
      setForm({
        title: '',
        course: '',
        day: Number(form.day),
        startTime: '08:00',
        endTime: '09:40',
        room: '',
      });
      load();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeSchedule(slot) {
    if (!window.confirm(`Hapus jadwal ${slot.title}?`)) return;
    try {
      await api(`/schedules/${slot.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((item) => item.id !== slot.id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  const currentDay = todayNumber();

  return (
    <>
      <PageHeader
        title="Jadwal"
        description="Lihat satu minggu penuh, lalu tambah kelas atau kegiatan."
      />

      <Panel className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end" onSubmit={addSchedule}>
          <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-4">
            <span className="text-xs font-medium text-ink-200">Kegiatan</span>
            <input
              className={inputBase}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Kosongkan untuk memakai nama mata kuliah"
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
            <span className="text-xs font-medium text-ink-200">Hari</span>
            <select
              className={inputBase}
              value={form.day}
              onChange={(event) => setForm({ ...form, day: event.target.value })}
            >
              {days.map((day) => (
                <option value={day.value} key={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Mulai</span>
            <input
              className={inputBase}
              type="time"
              value={form.startTime}
              onChange={(event) => setForm({ ...form, startTime: event.target.value })}
              required
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Selesai</span>
            <input
              className={inputBase}
              type="time"
              value={form.endTime}
              onChange={(event) => setForm({ ...form, endTime: event.target.value })}
              required
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-ink-200">Ruang</span>
            <input
              className={inputBase}
              value={form.room}
              onChange={(event) => setForm({ ...form, room: event.target.value })}
              placeholder="Contoh: 3.2"
            />
          </label>
          <div>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-lift"
              type="submit"
              disabled={saving}
            >
              {saving ? <Spinner /> : null}
              {saving ? 'Menyimpan' : 'Tambah jadwal'}
            </button>
          </div>
          {formError ? (
            <p className="sm:col-span-2 lg:col-span-4 rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-danger-500" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Panel>

      {loading ? <LoadingBlock label="Memuat jadwal" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-7">
          {days.map((day) => {
            const dayItems = items
              .filter((item) => item.day === day.value)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <section
                key={day.value}
                className={`flex flex-col gap-3 rounded-2xl border p-4 ${day.tint} ${
                  day.value === currentDay ? 'ring-2 ring-accent-500 ring-offset-2' : ''
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-sm font-bold text-ink-50">{day.label}</h2>
                  {day.value === currentDay ? (
                    <span className="text-[10px] font-bold text-accent-500 uppercase tracking-wider">
                      Hari ini
                    </span>
                  ) : null}
                </div>
                {dayItems.length === 0 ? (
                  <p className="text-xs text-ink-200">Tidak ada jadwal.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {dayItems.map((slot) => (
                      <article
                        key={slot.id}
                        className="flex flex-col gap-1 rounded-xl border border-border bg-dark-800/50 p-3 shadow-sm"
                      >
                        <span className="font-mono text-[11px] text-ink-200">
                          {slot.startTime} - {slot.endTime}
                        </span>
                        <strong className="font-display text-xs font-semibold text-ink-50 leading-snug">
                          {slot.title}
                        </strong>
                        <small className="text-[11px] text-ink-200">
                          {slot.room || 'Ruang belum diisi'}
                        </small>
                        <button
                          className="mt-1 self-end inline-grid h-7 w-7 place-items-center rounded-lg border border-danger-500/30 bg-paper-50 text-danger-500 transition-colors hover:bg-danger-500/10 hover:text-danger-500"
                          type="button"
                          onClick={() => removeSchedule(slot)}
                          aria-label={`Hapus jadwal ${slot.title}`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <EmptyState title="Belum ada jadwal.">
          Tambahkan kelas pertama lewat formulir di atas.
        </EmptyState>
      ) : null}
    </>
  );
}
