import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  Users,
} from 'lucide-react';
import { api, formatDate, formatDateTime, isLate } from '../api.js';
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
  Spinner,
  StatCard,
  StatusPill,
} from '../components/ui.jsx';

function CountChip({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-paper-50 text-ink-200',
    success: 'bg-success-500/15 text-success-500',
    danger: 'bg-danger-500/15 text-danger-500',
    accent: 'bg-accent-500/15 text-accent-500',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

function StudentTasks({ tasks, loading }) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-3 text-sm text-ink-200" role="status">
        <Spinner />
        Memuat tugas mahasiswa
      </div>
    );
  }
  if (!tasks.length) {
    return (
      <p className="px-4 py-3 text-sm text-ink-200">
        Mahasiswa ini belum menambahkan tugas.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-border">
      {tasks.map((task) => (
        <li key={task.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-sm font-semibold text-ink-50">{task.title}</strong>
              {task.pinned ? <PinnedBadge /> : null}
            </div>
            <p className="mt-0.5 text-xs text-ink-200">
              {task.course?.name || 'Tanpa mata kuliah'} ·{' '}
              <span className={isLate(task) ? 'text-danger-500' : ''}>
                {task.dueDate ? formatDateTime(task.dueDate) : 'Tanpa tenggat'}
                {isLate(task) ? ' · terlambat' : ''}
              </span>
            </p>
          </div>
          <StatusPill status={task.status} />
        </li>
      ))}
    </ul>
  );
}

export default function Monitor() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState('');
  const [tasksById, setTasksById] = useState({});
  const [taskLoading, setTaskLoading] = useState('');

  const isAdmin = user?.role === 'admin';

  function load() {
    setLoading(true);
    setError('');
    api('/admin/overview')
      .then((overview) => setData(overview))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  async function toggleStudent(student) {
    if (expanded === student.id) {
      setExpanded('');
      return;
    }
    setExpanded(student.id);
    if (tasksById[student.id]) return;
    setTaskLoading(student.id);
    try {
      const result = await api(`/admin/students/${student.id}/tasks`);
      setTasksById((current) => ({ ...current, [student.id]: result.items || [] }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setTaskLoading('');
    }
  }

  if (!isAdmin) {
    return (
      <>
        <PageHeader
          title="Pemantauan tugas"
          description="Halaman ini hanya tersedia untuk akun dosen."
        />
        <EmptyState title="Khusus dosen.">
          Masuk dengan akun dosen untuk memantau tugas mahasiswa.
        </EmptyState>
      </>
    );
  }

  const stats = data?.stats;
  const students = data?.students || [];
  const recent = data?.recent || [];

  return (
    <>
      <PageHeader
        title="Pemantauan tugas mahasiswa"
        description="Pantau progres tugas seluruh mahasiswa dalam satu tampilan."
      >
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-paper-50 px-3 py-2 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100"
        >
          Segarkan
        </button>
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
              icon={ClipboardList}
              label="Total tugas"
              value={stats.totalTasks}
              detail={`${stats.done} tugas selesai`}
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
            title="Progres per mahasiswa"
            action={
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success-500">
                <CheckCircle2 size={15} aria-hidden="true" />
                {stats.completion}% selesai
              </span>
            }
            className="mb-6"
          >
            {students.length === 0 ? (
              <EmptyState title="Belum ada mahasiswa.">
                Mahasiswa yang mendaftar akan muncul di sini.
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-2">
                {students.map((student) => {
                  const open = expanded === student.id;
                  return (
                    <li
                      key={student.id}
                      className="overflow-hidden rounded-xl border border-border bg-dark-800/40"
                    >
                      <div className="flex flex-wrap items-center gap-3 p-4">
                        <Avatar user={student} size={44} />
                        <div className="min-w-0 flex-1">
                          <strong className="block truncate text-sm font-semibold text-ink-50">
                            {student.name}
                          </strong>
                          <p className="truncate text-xs text-ink-200">{student.email}</p>
                        </div>
                        <div className="hidden w-40 sm:block">
                          <div className="mb-1 flex items-center justify-between text-[11px] text-ink-200">
                            <span>Progres</span>
                            <span className="font-semibold text-ink-50">{student.completion}%</span>
                          </div>
                          <ProgressBar value={student.completion} />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <CountChip tone="success">{student.done} selesai</CountChip>
                          <CountChip tone="accent">{student.pending} aktif</CountChip>
                          {student.overdue > 0 ? (
                            <CountChip tone="danger">{student.overdue} terlambat</CountChip>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleStudent(student)}
                          aria-expanded={open}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-paper-50 px-3 py-2 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100"
                        >
                          {open ? 'Tutup' : 'Lihat tugas'}
                          <ChevronDown
                            size={15}
                            aria-hidden="true"
                            className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </div>
                      {open ? (
                        <div className="border-t border-border bg-dark-900/40">
                          <StudentTasks
                            tasks={tasksById[student.id] || []}
                            loading={taskLoading === student.id}
                          />
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="Aktivitas tugas terbaru">
            {recent.length === 0 ? (
              <EmptyState title="Belum ada aktivitas.">
                Tugas yang dibuat mahasiswa akan tampil di sini.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((task) => (
                  <li key={task.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-50">
                        {task.title}
                      </p>
                      <p className="truncate text-xs text-ink-200">
                        {task.user?.name || 'Mahasiswa'} ·{' '}
                        {task.course?.name || 'Tanpa mata kuliah'} · dibuat{' '}
                        {formatDate(task.createdAt)}
                      </p>
                    </div>
                    <span className="text-xs text-ink-200">
                      {task.dueDate ? formatDate(task.dueDate) : 'Tanpa tenggat'}
                    </span>
                    <StatusPill status={task.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      ) : null}

      {!loading && !error && !stats ? (
        <EmptyState title="Data belum tersedia.">
          Tekan segarkan untuk memuat ulang data mahasiswa.
        </EmptyState>
      ) : null}
    </>
  );
}
