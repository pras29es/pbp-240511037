import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { Spinner } from '../components/ui.jsx';
import { AlertCircle } from 'lucide-react';

const demoAccounts = [
  { label: 'Mahasiswa', email: 'demo@kuliahku.id', password: 'kuliahku123' },
  { label: 'Dosen (admin)', email: 'dosen@kuliahku.id', password: 'kuliahku123' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from || '/app'} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(location.state?.from || '/app', { replace: true });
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
      title="Masuk ke Kuliahku"
      subtitle="Lanjutkan dari tempat terakhir kamu berhenti."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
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
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-ink-200">Kata sandi</span>
          <input
            className={inputBase}
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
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
          {loading ? 'Memeriksa' : 'Masuk'}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-border bg-dark-800/50 p-4 text-sm">
        <strong className="text-ink-50">Akun demo</strong>
        <div className="mt-2.5 space-y-2">
          {demoAccounts.map((account) => (
            <div
              key={account.email}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-50">{account.label}</p>
                <p className="truncate font-mono text-[11px] text-ink-200">
                  {account.email} / {account.password}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex items-center rounded-lg border border-border bg-paper-50 px-2.5 py-1 text-xs font-semibold text-accent-500 transition-colors hover:bg-paper-100"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                }}
              >
                Isi
              </button>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-ink-200">
        Belum punya akun?{' '}
        <Link to="/register" className="font-semibold text-accent-500 hover:text-accent-600 hover:underline">
          Daftar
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
