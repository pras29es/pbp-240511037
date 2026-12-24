import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { Spinner } from '../components/ui.jsx';
import { AlertCircle, GraduationCap, ShieldCheck } from 'lucide-react';

const roleOptions = [
  {
    value: 'mahasiswa',
    title: 'Mahasiswa',
    description: 'Kelola jadwal, tugas, materi, dan dokumentasi pribadi.',
    icon: GraduationCap,
  },
  {
    value: 'admin',
    title: 'Dosen',
    description: 'Pantau progres tugas seluruh mahasiswa.',
    icon: ShieldCheck,
  },
];

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('mahasiswa');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/app" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password, role);
      navigate(role === 'admin' ? '/app/monitor' : '/app', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2.5 text-sm text-ink-50 shadow-sm outline-none transition-all duration-200 placeholder:text-ink-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <AuthLayout
      title="Buat akun Kuliahku"
      subtitle="Pilih peranmu. Data tersimpan per akun dan bisa dibuka dari perangkat lain."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-ink-200">Nama lengkap</span>
          <input
            className={inputBase}
            type="text"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-ink-200">Email</span>
          <input
            className={inputBase}
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <fieldset>
          <legend className="mb-2 text-xs font-medium text-ink-200">Daftar sebagai</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {roleOptions.map((option) => {
              const Icon = option.icon;
              const active = role === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors duration-200 ${
                    active
                      ? 'border-accent-500 bg-accent-500/15'
                      : 'border-border bg-paper-50 hover:bg-paper-100'
                  }`}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={active}
                    onChange={() => setRole(option.value)}
                  />
                  <span
                    className={`mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-lg ${
                      active ? 'bg-accent-500 text-white' : 'bg-paper-50 text-ink-200'
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-sm font-semibold text-ink-50">
                      {option.title}
                    </strong>
                    <span className="block text-xs text-ink-200">{option.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-ink-200">Kata sandi</span>
          <input
            className={inputBase}
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={6}
            required
          />
          <small className="text-xs text-ink-200">Minimal 6 karakter.</small>
        </label>
        {error ? (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-ink-50 shadow-sm"
            role="alert"
          >
            <AlertCircle size={18} className="mt-0.5 flex-none text-danger-500" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}
        <button
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-2.5 text-sm font-semibold text-ink-50 shadow-sm shadow-accent-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-600 hover:shadow-md active:translate-y-0 disabled:pointer-events-none disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          {loading ? <Spinner /> : null}
          {loading ? 'Membuat akun' : 'Daftar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-200">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-semibold text-accent-500 hover:text-accent-600 hover:underline">
          Masuk
        </Link>
      </p>
      <p className="mt-2 text-center text-sm text-ink-200">
        <Link to="/" className="font-semibold text-accent-500 hover:text-accent-600 hover:underline">
          Kembali ke beranda
        </Link>
      </p>
    </AuthLayout>
  );
}
