import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock,
  FileText,
  FolderOpen,
  GraduationCap,
  Images,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessagesSquare,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { api, formatDateTime, isLate, roleLabel } from '../api.js';
import { Avatar } from './ui.jsx';

const mahasiswaNav = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/courses', label: 'Mata kuliah', icon: BookOpen },
  { to: '/app/tasks', label: 'Tugas', icon: ListChecks },
  { to: '/app/materials', label: 'Materi', icon: FileText },
  { to: '/app/schedule', label: 'Jadwal', icon: CalendarDays },
  { to: '/app/documentation', label: 'Dokumentasi', icon: Images },
  { to: '/app/discussions', label: 'Diskusi', icon: MessagesSquare },
  { to: '/app/files', label: 'File saya', icon: FolderOpen },
  { to: '/app/ai', label: 'AI Assistant', icon: Sparkles },
  { to: '/app/settings', label: 'Pengaturan', icon: Settings },
];

const adminNav = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/monitor', label: 'Pemantauan Tugas', icon: ClipboardList },
  { to: '/app/discussions', label: 'Diskusi', icon: MessagesSquare },
  { to: '/app/ai', label: 'AI Assistant', icon: Sparkles },
  { to: '/app/settings', label: 'Pengaturan', icon: Settings },
];

const titles = {
  '/app': 'Dashboard',
  '/app/courses': 'Mata kuliah',
  '/app/tasks': 'Tugas',
  '/app/materials': 'Materi',
  '/app/schedule': 'Jadwal',
  '/app/documentation': 'Dokumentasi perkuliahan',
  '/app/monitor': 'Pemantauan tugas mahasiswa',
  '/app/discussions': 'Diskusi',
  '/app/files': 'File saya',
  '/app/ai': 'AI Assistant',
  '/app/settings': 'Pengaturan',
  '/app/search': 'Pencarian',
};

const navBase =
  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 ease-in-out';
const navActive = 'bg-accent-500 text-white shadow-sm shadow-accent-500/30';
const navInactive = 'text-ink-200 hover:bg-paper-50 hover:text-ink-50';

function NavList({ items, onNavigate, className = '' }) {
  return (
    <nav className={`flex flex-col gap-1 ${className}`} aria-label="Navigasi aplikasi">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            onClick={onNavigate}
          >
            <Icon aria-hidden="true" size={18} className="flex-none" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

function RoleBadge({ role }) {
  const isAdmin = role === 'admin';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        isAdmin ? 'bg-success-500/15 text-success-500' : 'bg-accent-500/15 text-accent-500'
      }`}
    >
      {roleLabel(role)}
    </span>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [notifications, setNotifications] = useState({ classes: [], tasks: [], counts: {} });
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const navItems = isAdmin ? adminNav : mahasiswaNav;
  const title = titles[location.pathname] || 'Kuliahku';

  const loadNotifications = useCallback(() => {
    api('/notifications')
      .then((data) => setNotifications(data))
      .catch(() => setNotifications({ classes: [], tasks: [], counts: {} }));
  }, []);

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 60000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  function submitSearch(event) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/app/search?q=${encodeURIComponent(q)}`);
    setQuery('');
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const totalNotifications = notifications.counts?.total || 0;
  const hasNotifications = notifications.classes.length > 0 || notifications.tasks.length > 0;

  return (
    <div className="flex min-h-screen text-ink-50">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-border bg-dark-900/80 backdrop-blur-sm">
        <Link className="mx-4 flex items-center gap-2.5 pt-5" to="/app">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-danger-500 text-white shadow-sm">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink-50">
            Kuliahku
          </span>
        </Link>
        <NavList items={navItems} className="mx-4 mt-6 flex-1 overflow-y-auto" />
        <div className="mx-4 mb-5 border-t border-border pt-4">
          <Link
            className="flex items-center gap-3 rounded-xl p-3 transition-colors duration-200 hover:bg-paper-50"
            to="/app/settings"
          >
            <Avatar user={user} size={40} />
            <div className="min-w-0 flex-1">
              <strong className="truncate block text-sm font-semibold text-ink-50">
                {user?.name}
              </strong>
              <div className="mt-1">
                <RoleBadge role={user?.role} />
              </div>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-dark-900/80 px-4 py-3 backdrop-blur-sm lg:px-6">
          <div className="flex items-center gap-3 lg:hidden">
            <details className="relative">
              <summary
                className="inline-grid h-10 w-10 place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors hover:bg-paper-100"
                aria-label="Buka menu"
              >
                <Menu size={20} aria-hidden="true" />
              </summary>
              <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-dark-900 p-2 shadow-lg">
                <NavList
                  items={navItems}
                  onNavigate={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}
                />
              </div>
            </details>
            <Link className="flex items-center gap-2" to="/app">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent-500 to-danger-500 text-white shadow-sm">
                <GraduationCap size={18} aria-hidden="true" />
              </span>
              <span className="font-display text-base font-bold tracking-tight text-ink-50">
                Kuliahku
              </span>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-2.5">
            <span className="font-display text-base font-semibold text-ink-50">{title}</span>
          </div>

          {/* Search */}
          <form className="flex-1 max-w-xl lg:max-w-md lg:ml-auto" onSubmit={submitSearch} role="search">
            <label className="relative flex-1 block">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-200"
                aria-hidden="true"
              />
              <input
                className="w-full rounded-xl border border-border bg-paper-50 pl-10 pr-4 py-2 text-sm text-ink-50 shadow-sm outline-none transition-colors duration-200 placeholder:text-ink-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari materi, tugas, atau dokumentasi"
                aria-label="Cari di Kuliahku"
              />
            </label>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            {/* Notifications */}
            <details
              open={notificationsOpen}
              onToggle={(event) => setNotificationsOpen(event.currentTarget.open)}
              className="relative"
            >
              <summary
                className="relative inline-grid h-10 w-10 place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors hover:bg-paper-100"
                aria-label="Notifikasi perkuliahan dan tugas"
              >
                <Bell size={19} aria-hidden="true" />
                {totalNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-500 px-1.5 text-[10px] font-bold text-white">
                    {totalNotifications > 9 ? '9+' : totalNotifications}
                  </span>
                )}
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 max-h-[70vh] w-80 overflow-y-auto rounded-xl border border-border bg-dark-900 p-2 shadow-lg">
                <div className="flex items-center justify-between px-3 py-2">
                  <strong className="text-sm font-semibold text-ink-50">Notifikasi</strong>
                  <span className="text-[11px] text-ink-200">
                    {notifications.counts?.pending || 0} tugas belum selesai
                  </span>
                </div>

                {!hasNotifications ? (
                  <p className="px-3 py-4 text-xs text-ink-200">
                    Tidak ada kelas hari ini dan tidak ada tugas mendesak. Ruang kuliahmu aman.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notifications.classes.length > 0 ? (
                      <section>
                        <p className="px-3 pb-1 text-[11px] font-semibold text-ink-200">
                          Perkuliahan hari ini
                        </p>
                        <ul className="divide-y divide-border">
                          {notifications.classes.map((slot) => (
                            <li key={slot.id}>
                              <Link
                                to="/app/schedule"
                                className="flex items-start gap-2.5 rounded-lg px-3 py-2 transition-colors hover:bg-paper-50"
                                onClick={() => setNotificationsOpen(false)}
                              >
                                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-accent-500/15 text-accent-500">
                                  <Clock size={14} aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-ink-50">
                                    {slot.title}
                                  </p>
                                  <p className="truncate text-xs text-ink-200">
                                    {slot.startTime} - {slot.endTime}
                                    {slot.room ? ` · ${slot.room}` : ''}
                                  </p>
                                </div>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}

                    {notifications.tasks.length > 0 ? (
                      <section>
                        <p className="px-3 pb-1 text-[11px] font-semibold text-ink-200">
                          Tugas belum selesai
                        </p>
                        <ul className="divide-y divide-border">
                          {notifications.tasks.map((task) => {
                            const late = isLate(task);
                            return (
                              <li key={task.id}>
                                <Link
                                  to="/app/tasks"
                                  className="flex items-start gap-2.5 rounded-lg px-3 py-2 transition-colors hover:bg-paper-50"
                                  onClick={() => setNotificationsOpen(false)}
                                >
                                  <span
                                    className={`mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg ${
                                      late
                                        ? 'bg-danger-500/15 text-danger-500'
                                        : 'bg-success-500/15 text-success-500'
                                    }`}
                                  >
                                    <ListChecks size={14} aria-hidden="true" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-ink-50">
                                      {task.title}
                                    </p>
                                    <p
                                      className={`truncate text-xs ${
                                        late ? 'text-danger-500' : 'text-ink-200'
                                      }`}
                                    >
                                      {task.course?.name || 'Tanpa mata kuliah'} ·{' '}
                                      {formatDateTime(task.dueDate)}
                                      {late ? ' · terlambat' : ''}
                                    </p>
                                  </div>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ) : null}
                  </div>
                )}
              </div>
            </details>

            {/* User menu */}
            <details className="relative user-menu">
              <summary
                className="flex items-center gap-2 rounded-lg border border-border bg-paper-50 px-2 py-1.5 text-ink-200 transition-colors hover:bg-paper-100"
                aria-label="Menu pengguna"
              >
                <Avatar user={user} size={36} />
                <span className="hidden sm:block min-w-0">
                  <strong className="truncate block text-sm font-semibold text-ink-50">
                    {user?.name}
                  </strong>
                  <small className="text-xs text-ink-200">{roleLabel(user?.role)}</small>
                </span>
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-border bg-dark-900 p-2 shadow-lg">
                <Link
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-50 transition-colors hover:bg-paper-50"
                  to="/app/settings"
                >
                  <Settings size={17} aria-hidden="true" />
                  Pengaturan
                </Link>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-danger-500 transition-colors hover:bg-danger-500/10"
                  onClick={handleLogout}
                >
                  <LogOut size={17} aria-hidden="true" />
                  Keluar
                </button>
              </div>
            </details>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
