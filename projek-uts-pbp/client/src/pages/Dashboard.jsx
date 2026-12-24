import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Clock,
  FileText,
  HardDrive,
  ListChecks,
  Sparkles,
  Users,
} from 'lucide-react';
import { api, formatBytes, formatDateTime, isLate } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  Avatar,
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  PinnedBadge,
  ProgressBar,
  StatCard,
  StatusPill,
} from '../components/ui.jsx';

const inputBase =
  'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-colors duration-200 placeholder:text-ink-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [prompt, setPrompt] = useState('');
  const navigate = useNavigate();

  function load() {
    setLoading(true);
    setError('');
    api('/dashboard')
      .then((result) => setData(result))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  function submitPrompt(event) {
    event.preventDefault();
    const q = prompt.trim();
    if (!q) return;
    navigate(`/app/ai?mode=tanya&q=${encodeURIComponent(q)}`);
  }

  const firstName = (user?.name || '').split(' ')[0] || 'kamu';

  if (loading) {
    return (
      <>
        <PageHeader title="Dashboard" description="Ringkasan kuliahmu hari ini." />
        <LoadingBlock label="Memuat ringkasan kuliah" />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Dashboard" description="Ringkasan kuliahmu hari ini." />
        <ErrorBox message={error} onRetry={load} />
      </>
    );
  }

  const { stats, courses, materials, today, upcoming } = data;

  return (
    <>
      <PageHeader
        title={`Halo, ${firstName}`}
        description="Ini ringkasan kuliahmu hari ini."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={ListChecks}
          label="Tugas aktif"
          value={stats.pendingTasks}
          detail={`${stats.tasks} tugas total`}
          to="/app/tasks"
          tone="accent"
        />
        <StatCard
          icon={FileText}
          label="Materi"
          value={stats.materials}
          detail="File tersimpan"
          to="/app/materials"
          tone="success"
        />
        <StatCard
          icon={BookOpen}
          label="Mata kuliah"
          value={stats.courses}
          detail="Semester berjalan"
          to="/app/courses"
          tone="neutral"
        />
        <StatCard
          icon={HardDrive}
          label="Penyimpanan"
          value={formatBytes(stats.storageUsed)}
          detail={`dari ${formatBytes(stats.storageLimit)}`}
          to="/app/files"
          tone="neutral"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel
            title="Jadwal hari ini"
            action={
              <Link to="/app/schedule" className="text-xs font-semibold text-accent-500 hover:underline">
                Jadwal lengkap
              </Link>
            }
          >
            {today.length === 0 ? (
              <EmptyState title="Tidak ada kelas hari ini.">
                Kamu bisa memakai waktu ini untuk menyelesaikan tugas.
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-2">
                {today.map((slot) => (
                  <li
                    key={slot.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-paper-50 p-3 transition-colors hover:bg-paper-100"
                  >
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-accent-500/15 text-accent-500">
                      <CalendarDays size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold text-ink-50">
                        {slot.title}
                      </p>
                      <p className="truncate text-xs text-ink-200">
                        {slot.room || 'Ruang belum diisi'}
                      </p>
                    </div>
                    <span className="flex-none text-xs font-semibold text-ink-100">
                      {slot.startTime} - {slot.endTime}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Tenggat terdekat"
            action={
              <Link to="/app/tasks" className="text-xs font-semibold text-accent-500 hover:underline">
                Semua tugas
              </Link>
            }
          >
            {upcoming.length === 0 ? (
              <EmptyState title="Tidak ada tenggat dalam tiga hari.">
                Tambah tugas agar tidak ada yang terlewat.
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcoming.map((task) => {
                  const late = isLate(task);
                  return (
                    <li
                      key={task.id}
                      className="flex items-center gap-3 rounded-xl border border-border bg-paper-50 p-3 transition-colors hover:bg-paper-100"
                    >
                      <span
                        className={`grid h-10 w-10 flex-none place-items-center rounded-xl ${
                          late
                            ? 'bg-danger-500/15 text-danger-500'
                            : 'bg-success-500/15 text-success-500'
                        }`}
                      >
                        <Clock size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-display text-sm font-semibold text-ink-50">
                            {task.title}
                          </p>
                          {task.pinned ? <PinnedBadge /> : null}
                        </div>
                        <p className={`truncate text-xs ${late ? 'text-danger-500' : 'text-ink-200'}`}>
                          {task.course?.name || 'Tanpa mata kuliah'} ·{' '}
                          {formatDateTime(task.dueDate)}
                          {late ? ' · terlambat' : ''}
                        </p>
                      </div>
                      <StatusPill status={task.status} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel
            title="Materi terbaru"
            action={
              <Link to="/app/materials" className="text-xs font-semibold text-accent-500 hover:underline">
                Semua materi
              </Link>
            }
          >
            {materials.length === 0 ? (
              <EmptyState title="Belum ada materi.">
                <Link to="/app/materials" className="text-accent-500">
                  Unggah materi pertama
                </Link>
                .
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-2">
                {materials.map((material) => (
                  <li
                    key={material.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-paper-50 p-3 transition-colors hover:bg-paper-100"
                  >
                    <span className="inline-flex min-w-[3rem] flex-none items-center justify-center rounded-lg bg-accent-500/20 px-2 py-1 text-xs font-bold uppercase text-accent-500">
                      {material.fileExt}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="truncate text-sm font-semibold text-ink-50">
                          {material.title}
                        </strong>
                        {material.pinned ? <PinnedBadge /> : null}
                      </div>
                      <p className="truncate text-xs text-ink-200">
                        {material.course?.name || 'Tanpa mata kuliah'}
                      </p>
                    </div>
                    <span className="flex-none text-xs font-mono text-ink-200">
                      {formatBytes(material.fileSize)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel
            title="Mata kuliah"
            action={
              <Link to="/app/courses" className="text-xs font-semibold text-accent-500 hover:underline">
                Kelola
              </Link>
            }
          >
            {courses.length === 0 ? (
              <EmptyState title="Belum ada mata kuliah.">
                <Link to="/app/courses" className="text-accent-500">
                  Tambahkan mata kuliah pertama
                </Link>
                .
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-3">
                {courses.map((course) => (
                  <li key={course.id}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <strong className="truncate text-sm font-semibold text-ink-50">
                        {course.name}
                      </strong>
                      <span className="flex-none font-mono text-xs font-semibold text-ink-200">
                        {course.progress}%
                      </span>
                    </div>
                    <ProgressBar value={course.progress} label={`Progres ${course.name}`} />
                    <p className="mt-1 text-[11px] text-ink-200">
                      {course.sks} SKS · semester {course.semester}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="AI Assistant">
            <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-border bg-paper-50 p-3">
              <Sparkles size={18} className="mt-0.5 flex-none text-accent-500" aria-hidden="true" />
              <p className="text-sm text-ink-200">
                Minta ringkasan, soal latihan, atau penjelasan dari materi yang kamu tempel.
              </p>
            </div>
            <form className="flex items-center gap-2" onSubmit={submitPrompt}>
              <input
                className={inputBase}
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Tulis pertanyaan"
                aria-label="Pertanyaan untuk AI"
              />
              <button
                className="inline-flex flex-none items-center justify-center rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-accent-600"
                type="submit"
              >
                Tanya
              </button>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    setError('');
    api('/admin/overview')
      .then((result) => setData(result))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const stats = data?.stats;
  const students = data?.students || [];

  return (
    <>
      <PageHeader
        title="Dashboard dosen"
        description="Pantau progres tugas mahasiswa yang kamu ampu."
      >
        <Link
          to="/app/monitor"
          className="inline-flex items-center gap-2 rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-accent-600"
        >
          Buka pemantauan
        </Link>
      </PageHeader>

      {loading ? <LoadingBlock label="Memuat data mahasiswa" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && stats ? (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              icon={Users}
              label="Mahasiswa"
              value={stats.students}
              detail="Akun mahasiswa aktif"
              tone="accent"
            />
            <StatCard
              icon={ListChecks}
              label="Total tugas"
              value={stats.totalTasks}
              detail={`${stats.done} selesai`}
              tone="neutral"
            />
            <StatCard
              icon={Clock}
              label="Belum selesai"
              value={stats.pending}
              detail="Menunggu dikerjakan"
              tone="accent"
            />
            <StatCard
              icon={AlertTriangle}
              label="Terlambat"
              value={stats.overdue}
              detail="Lewat tenggat"
              tone="danger"
            />
          </div>

          <Panel
            title="Progres mahasiswa"
            action={
              <span className="text-xs font-semibold text-success-500">
                {stats.completion}% selesai
              </span>
            }
          >
            {students.length === 0 ? (
              <EmptyState title="Belum ada mahasiswa.">
                Mahasiswa yang mendaftar akan muncul di sini.
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-3">
                {students.slice(0, 6).map((student) => (
                  <li
                    key={student.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-paper-50 p-3"
                  >
                    <Avatar user={student} size={40} />
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-sm font-semibold text-ink-50">
                        {student.name}
                      </strong>
                      <p className="truncate text-xs text-ink-200">{student.email}</p>
                    </div>
                    <div className="w-32">
                      <div className="mb-1 flex items-center justify-between text-[11px] text-ink-200">
                        <span>Progres</span>
                        <span className="font-semibold text-ink-50">{student.completion}%</span>
                      </div>
                      <ProgressBar value={student.completion} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-success-500/15 px-2 py-0.5 text-[11px] font-semibold text-success-500">
                        {student.done} selesai
                      </span>
                      {student.overdue > 0 ? (
                        <span className="rounded-full bg-danger-500/15 px-2 py-0.5 text-[11px] font-semibold text-danger-500">
                          {student.overdue} terlambat
                        </span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      ) : null}

      {!loading && !error && !stats ? (
        <EmptyState title="Data belum tersedia.">
          Muat ulang halaman untuk mengambil data mahasiswa.
        </EmptyState>
      ) : null}
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  return user?.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />;
}
