import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center bg-page-bg text-ink-50">
      <span className="grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 text-white mb-4 animate-float">
        <span className="text-2xl">?</span>
      </span>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink-50">
        Halaman tidak ditemukan.
      </h1>
      <p className="mt-4 text-lg text-ink-200">
        Alamat ini tidak ada di Kuliahku.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-accent-500/25 transition-all duration-200 hover:shadow-lift active:translate-y-0"
      >
        Kembali ke beranda
      </Link>
    </div>
  );
}
