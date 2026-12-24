import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  Clock,
  FileText,
  GraduationCap,
  ListChecks,
  MapPin,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { StatusPill } from '../components/ui.jsx';

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2';
const btnPrimary = `${btnBase} bg-gradient-to-r from-accent-500 to-danger-500 text-white shadow-sm shadow-accent-500/25 hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0`;
const btnGhost = `${btnBase} border border-border bg-paper-50 text-ink-50 shadow-sm hover:-translate-y-0.5 hover:border-accent-500 hover:bg-paper-100 hover:shadow-md active:translate-y-0`;
const btnSize = 'px-5 py-2.5';
const btnSizeLg = 'px-6 py-3 text-base';

const week = [
  { key: 'Sen', tint: 'bg-danger-500/20 text-danger-500', count: 2 },
  { key: 'Sel', tint: 'bg-accent-500/20 text-accent-500', count: 1 },
  { key: 'Rab', tint: 'bg-success-500/20 text-success-500', count: 1 },
  { key: 'Kam', tint: 'bg-danger-500/20 text-danger-500', count: 2 },
  { key: 'Jum', tint: 'bg-accent-500/20 text-accent-500', count: 1 },
  { key: 'Sab', tint: 'bg-paper-50 text-ink-200', count: 0 },
  { key: 'Min', tint: 'bg-paper-50 text-ink-200', count: 0 },
];

const timetable = [
  {
    day: 'Senin',
    dot: 'bg-danger-500',
    slots: [
      { time: '08:00', name: 'Basis Data', room: 'Ruang 3.2' },
      { time: '10:00', name: 'Pemrograman Web', room: 'Lab 2' },
    ],
  },
  {
    day: 'Selasa',
    dot: 'bg-accent-500',
    slots: [{ time: '08:00', name: 'Algoritma', room: 'Ruang 2.1' }],
  },
  {
    day: 'Rabu',
    dot: 'bg-success-500',
    slots: [{ time: '13:00', name: 'Jaringan Komputer', room: 'Ruang 4.3' }],
  },
  {
    day: 'Kamis',
    dot: 'bg-danger-500',
    slots: [
      { time: '08:00', name: 'Basis Data', room: 'Ruang 3.2' },
      { time: '10:00', name: 'Interaksi Manusia', room: 'Ruang 1.4' },
    ],
  },
  {
    day: 'Jumat',
    dot: 'bg-accent-500',
    slots: [{ time: '08:00', name: 'Pemrograman Web', room: 'Lab 2' }],
  },
];

const tasks = [
  {
    title: 'Laporan praktikum basis data',
    course: 'Basis Data',
    due: 'Besok, 23:59',
    status: 'proses',
  },
  {
    title: 'Tugas besar pemrograman web',
    course: 'Pemrograman Web',
    due: '5 hari lagi',
    status: 'belum',
  },
  {
    title: 'Latihan graf dan shortest path',
    course: 'Algoritma',
    due: '2 hari lagi',
    status: 'belum',
  },
  {
    title: 'Wireframe aplikasi kampus',
    course: 'Interaksi Manusia',
    due: 'Selesai kemarin',
    status: 'selesai',
  },
];

const materials = [
  { title: 'Normalisasi basis data', course: 'Basis Data', type: 'txt', size: '1.4 KB' },
  { title: 'Modul Express dan MongoDB', course: 'Pemrograman Web', type: 'txt', size: '1.1 KB' },
  { title: 'Ringkasan algoritma graf', course: 'Algoritma', type: 'txt', size: '1.2 KB' },
  { title: 'Ringkasan jaringan OSI', course: 'Jaringan Komputer', type: 'txt', size: '0.9 KB' },
];

const navLinks = [
  { href: '#jadwal', label: 'Jadwal' },
  { href: '#tugas', label: 'Tugas' },
  { href: '#materi', label: 'Materi' },
  { href: '#ai', label: 'AI' },
];

const heroChecks = [
  'Akun mahasiswa dan dosen',
  'Sinkron di semua perangkat',
  'Data tersimpan per akun',
  'Tanpa pasang aplikasi',
];

const taskChecks = [
  'Tenggat terdekat muncul lebih dulu',
  'Tugas terlambat tetap terlihat',
  'Setiap tugas bisa ditautkan ke mata kuliah',
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen font-sans text-ink-50 antialiased">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-dark-900/80 backdrop-blur-sm supports-[backdrop-filter]:bg-dark-900/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-danger-500 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <GraduationCap size={20} aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-ink-50">
              Kuliahku
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi utama">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink-200 transition-colors duration-200 hover:text-accent-500"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link to="/app" className={`${btnPrimary} ${btnSize}`}>
                Buka dashboard
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link to="/login" className={`${btnGhost} ${btnSize} hidden sm:inline-flex`}>
                  Masuk
                </Link>
                <Link to="/register" className={`${btnPrimary} ${btnSize}`}>
                  Buat akun
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-accent-500/40 blur-3xl animate-float"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-danger-500/40 blur-3xl animate-float"
            style={{ animationDelay: '-4s' }}
            aria-hidden="true"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-accent-200 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-accent-500 shadow-sm">
                <Sparkles size={14} aria-hidden="true" />
                Ruang kuliah digital
              </span>
              <h1 className="mt-5 max-w-xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-50 sm:text-5xl lg:text-6xl">
                Semua kuliahmu, satu papan.
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-200">
                Jadwal, tugas, materi, dan dokumentasi tersimpan di satu tempat.
                Berhenti berpindah aplikasi untuk urusan kuliah.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/register" className={`${btnPrimary} ${btnSizeLg}`}>
                  Buat akun
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/login" className={`${btnGhost} ${btnSizeLg}`}>
                  Masuk
                </Link>
              </div>

              <ul className="mt-8 grid max-w-lg grid-cols-1 gap-2.5 text-sm text-ink-200 sm:grid-cols-2">
                {heroChecks.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-success-500/20 text-success-500">
                      <Check size={13} aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Dashboard preview */}
            <div className="relative mx-auto w-full max-w-md">
              <div
                className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-accent-500/20 via-dark-900 to-success-500/20 blur-2xl"
                aria-hidden="true"
              />
              <div className="rounded-2xl border border-border bg-dark-800/80 p-5 shadow-lift backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink-200">
                    <CalendarDays size={16} className="text-accent-500" aria-hidden="true" />
                    Jadwal minggu ini
                  </span>
                  <span className="rounded-md bg-paper-50 px-2 py-0.5 text-xs font-medium text-ink-200">
                    08:00
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-7 gap-1.5">
                  {week.map((day) => (
                    <div
                      key={day.key}
                      className={`flex flex-col items-center gap-0.5 rounded-lg px-1 py-2 ${day.tint}`}
                    >
                      <span className="text-xs font-semibold">{day.key}</span>
                      <span className="text-sm font-bold">{day.count}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-border bg-paper-50 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-accent-500">
                    <Clock size={12} aria-hidden="true" />
                    Kamis, 08:00
                  </div>
                  <p className="mt-1 font-display text-base font-bold text-ink-50">Basis Data</p>
                  <p className="flex items-center gap-1 text-xs text-ink-200">
                    <MapPin size={12} aria-hidden="true" />
                    Ruang 3.2
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl border border-border bg-dark-900 p-3">
                  <div>
                    <p className="font-display text-sm font-semibold text-ink-50">
                      Laporan praktikum
                    </p>
                    <p className="text-xs text-ink-200">Besok, 23:59</p>
                  </div>
                  <StatusPill status="proses" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Jadwal */}
        <section id="jadwal" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-ink-50 sm:text-4xl">
              Satu minggu, terbaca sekali lihat.
            </h2>
            <p className="max-w-xl text-lg leading-relaxed text-ink-200 lg:justify-self-end">
              Setiap kelas punya hari, jam, dan ruang. Warna hari membantumu
              menemukan jadwal tanpa membaca ulang.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {timetable.map((day) => (
              <article
                key={day.day}
                className="group rounded-2xl border border-border bg-dark-800/50 p-4 shadow-soft transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-ink-50">{day.day}</h3>
                  <span className={`h-2.5 w-2.5 rounded-full ${day.dot}`} aria-hidden="true" />
                </div>
                <div className="mt-4 flex flex-col gap-2.5">
                  {day.slots.map((slot) => (
                    <div
                      key={`${day.day}-${slot.time}`}
                      className="rounded-xl bg-paper-50 p-3 transition-colors duration-200 group-hover:bg-paper-100/70"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-medium text-ink-200">
                        <Clock size={12} aria-hidden="true" />
                        {slot.time}
                      </span>
                      <p className="mt-1 font-display text-sm font-semibold leading-snug text-ink-50">
                        {slot.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-200">
                        <MapPin size={12} aria-hidden="true" />
                        {slot.room}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Tugas */}
        <section id="tugas" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="max-w-lg font-display text-3xl font-bold tracking-tight text-ink-50 sm:text-4xl">
                Tugas berhenti hilang di chat.
              </h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-200">
                Satu daftar untuk semua mata kuliah. Status berubah dengan satu
                klik, dari belum sampai selesai.
              </p>
              <ul className="mt-7 flex flex-col gap-3">
                {taskChecks.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-ink-200">
                    <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-accent-500/20 text-accent-500">
                      <Check size={13} aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-dark-800/50 p-5 shadow-soft sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink-200">
                  <ListChecks size={16} className="text-accent-500" aria-hidden="true" />
                  Tugas
                </span>
                <span className="rounded-md bg-paper-50 px-2 py-0.5 text-xs font-semibold text-ink-200">
                  {tasks.length}
                </span>
              </div>
              <div className="divide-y divide-border">
                {tasks.map((task) => (
                  <div
                    key={task.title}
                    className="flex items-center justify-between gap-3 py-3.5 transition-colors duration-200 hover:bg-paper-50/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-ink-50">
                        {task.title}
                      </p>
                      <p className="text-xs text-ink-200">{task.course}</p>
                    </div>
                    <div className="flex flex-none items-center gap-3">
                      <span className="hidden whitespace-nowrap text-xs text-ink-200 sm:inline">
                        {task.due}
                      </span>
                      <StatusPill status={task.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Materi */}
        <section id="materi" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="order-2 lg:order-1">
              <div className="rounded-2xl border border-border bg-dark-800/50 p-5 shadow-soft sm:p-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink-200">
                    <FileText size={16} className="text-accent-500" aria-hidden="true" />
                    Materi terbaru
                  </span>
                  <span className="rounded-md bg-paper-50 px-2 py-0.5 text-xs font-semibold text-ink-200">
                    {materials.length} file
                  </span>
                </div>
                <div className="divide-y divide-border">
                  {materials.map((material) => (
                    <div
                      key={material.title}
                      className="flex items-center gap-3 py-3.5 transition-colors duration-200 hover:bg-paper-50/70"
                    >
                      <span className="inline-flex min-w-[3rem] flex-none items-center justify-center rounded-lg bg-accent-500/20 px-2 py-1 text-xs font-bold uppercase text-accent-500">
                        {material.type}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-ink-50">
                          {material.title}
                        </p>
                        <p className="text-xs text-ink-200">{material.course}</p>
                      </div>
                      <span className="flex-none text-xs text-ink-200">{material.size}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-dark-800/50 p-4 shadow-soft">
                  <Camera size={18} className="text-success-500" aria-hidden="true" />
                  <p className="mt-2 font-display text-sm font-semibold text-ink-50">
                    Dokumentasi praktikum basis data
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-200">
                    Foto dan video kegiatan tersimpan rapi per mata kuliah.
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-dark-800/50 p-4 shadow-soft">
                  <MessagesSquare size={18} className="text-accent-500" aria-hidden="true" />
                  <p className="mt-2 font-display text-sm font-semibold text-ink-50">
                    Cara cepat memahami normalisasi?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-200">
                    Dua balasan dari teman satu kelas.
                  </p>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <h2 className="max-w-lg font-display text-3xl font-bold tracking-tight text-ink-50 sm:text-4xl">
                Materi, dokumentasi, dan diskusi dalam satu alur.
              </h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-200">
                Simpan file kuliah, abadikan momen kelas, lalu buka diskusi saat
                ada yang belum jelas.
              </p>
              <ul className="mt-7 flex flex-col gap-3">
                {['Unggah PDF, PPT, DOCX, dan lainnya', 'Dokumentasi foto dan video kelas', 'Diskusi kelas tanpa pindah aplikasi'].map(
                  (item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-ink-200">
                      <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-accent-500/20 text-accent-500">
                        <Check size={13} aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* AI */}
        <section id="ai" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="max-w-lg font-display text-3xl font-bold tracking-tight text-ink-50 sm:text-4xl">
                Asisten belajar, saat kamu butuh.
              </h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-200">
                Minta ringkasan, soal latihan, atau penjelasan dari materi yang
                kamu tempel. Hasilnya bisa langsung disalin ke catatanmu.
              </p>
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-white/10 p-3 text-xs leading-relaxed text-ink-200">
                <ShieldCheck size={16} className="mt-0.5 flex-none text-success-500" aria-hidden="true" />
                AI memakai kunci API Anthropic di server. Tanpa kunci, fitur ini
                memberi tahu bahwa layanan belum aktif.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-dark-800/50 p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2 border-b border-border pb-4">
                <Sparkles size={16} className="text-accent-500" aria-hidden="true" />
                <span className="text-sm font-semibold text-ink-200">Contoh keluaran</span>
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2.5 text-sm text-white shadow-sm">
                  Ringkas materi jaringan OSI.
                </div>
                <div className="mr-auto max-w-[90%] rounded-2xl rounded-bl-md bg-paper-50 px-4 py-2.5 text-sm leading-relaxed text-ink-200">
                  Tujuh lapisan, dari physical sampai application. TCP berada di
                  transport, IP di network. Ringkasan lengkap bisa langsung
                  disalin.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="relative overflow-hidden rounded-3xl bg-dark-900 px-6 py-12 sm:px-10 lg:px-16 lg:py-16">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-success-500/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Mulai dari semester ini.
                </h2>
                <p className="mt-3 max-w-md text-ink-200">
                  Buat akun, lalu isi mata kuliah pertamamu.
                </p>
              </div>
              <Link
                to={user ? '/app' : '/register'}
                className={`${btnBase} ${btnSizeLg} bg-white text-ink-50 shadow-sm hover:-translate-y-0.5 hover:bg-paper-100 hover:shadow-lg active:translate-y-0`}
              >
                {user ? 'Buka dashboard' : 'Buat akun'}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-dark-900/80 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-danger-500 text-white shadow-sm">
                <GraduationCap size={20} aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-ink-50">
                Kuliahku
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-200">
              Jadwal, tugas, materi, dokumentasi, dan diskusi untuk kuliahmu.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-ink-50">Navigasi</h3>
            <nav className="mt-3 flex flex-col gap-2" aria-label="Navigasi footer">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-ink-200 transition-colors duration-200 hover:text-accent-500"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-ink-50">Akun</h3>
            <nav className="mt-3 flex flex-col gap-2" aria-label="Navigasi akun">
              <Link
                to="/login"
                className="text-sm text-ink-200 transition-colors duration-200 hover:text-accent-500"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="text-sm text-ink-200 transition-colors duration-200 hover:text-accent-500"
              >
                Buat akun
              </Link>
            </nav>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-ink-200 sm:px-6 lg:px-8">
            Dibangun dengan React, Express, dan MongoDB.
          </p>
        </div>
      </footer>
    </div>
  );
}
