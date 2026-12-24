import { Link } from 'react-router-dom';
import { Check, GraduationCap } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left decorative brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-dark-900 p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-accent-500/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-danger-500/20 blur-3xl"
          aria-hidden="true"
        />

        <Link className="inline-flex items-center gap-2.5" to="/">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-danger-500 text-white shadow-sm">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">Kuliahku</span>
        </Link>

        <div className="relative my-auto max-w-lg">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Kuliahmu, rapi dari hari pertama.
          </h2>
          <p className="mt-4 text-ink-200">
            Jadwal, tugas, materi, dan dokumentasi dalam satu akun.
          </p>
          <ul className="mt-8 flex flex-col gap-3">
            {[
              'Jadwal mingguan dengan warna hari',
              'Tugas dan tenggat yang tidak hilang',
              'Materi, dokumentasi, dan diskusi satu tempat',
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-ink-200">
                <span className="grid h-5 w-5 flex-none place-items-center rounded-full bg-success-500/20 text-success-500">
                  <Check size={14} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-200">
          Â© Kuliahku. Semua hak dilindungi.
        </p>
      </aside>

      {/* Right form container */}
      <main className="flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-md">
          <Link className="inline-flex items-center gap-2.5 lg:hidden mb-8" to="/">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-danger-500 text-white shadow-sm">
              <GraduationCap size={18} aria-hidden="true" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-ink-50">
              Kuliahku
            </span>
          </Link>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink-50 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-ink-200">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

