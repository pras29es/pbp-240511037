import { Link } from 'react-router-dom';
import { AlertCircle, Inbox, Loader2, Pin } from 'lucide-react';
import { avatarUrl, initials } from '../api.js';

export function PageHeader({ title, description, children }) {
  return (
    <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink-50 sm:text-3xl">
          {title}
        </h1>
        {description ? <p className="mt-1 text-sm text-ink-200">{description}</p> : null}
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </header>
  );
}

export function Panel({ title, action, children, className = '' }) {
  return (
    <section
      className={`rounded-2xl border border-border bg-dark-800/50 p-5 shadow-panel sm:p-6 ${className}`.trim()}
    >
      {title || action ? (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title ? (
            <h2 className="font-display text-lg font-bold text-ink-50">{title}</h2>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-8 text-center text-ink-200">
      <Inbox aria-hidden="true" size={24} className="text-ink-200" />
      <strong className="text-sm font-semibold text-ink-50">{title}</strong>
      {children ? <p className="text-xs text-ink-200">{children}</p> : null}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div
      className="flex items-start gap-3 rounded-xl border border-danger-500/30 bg-danger-500/10 p-4 text-sm text-ink-50 shadow-sm"
      role="alert"
    >
      <AlertCircle aria-hidden="true" size={20} className="mt-0.5 flex-none text-danger-500" />
      <div className="min-w-0 flex-1">
        <strong className="font-semibold text-ink-50">Ada yang gagal dimuat.</strong>
        <p className="mt-0.5 text-xs text-danger-500">{message}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-border bg-paper-50 px-3 py-1.5 text-xs font-semibold text-accent-500 shadow-sm transition-colors hover:bg-paper-100"
          onClick={onRetry}
        >
          Coba lagi
        </button>
      ) : null}
    </div>
  );
}

export function LoadingBlock({ label = 'Memuat data' }) {
  return (
    <div className="flex items-center gap-2.5 py-6 text-sm font-medium text-ink-200" role="status">
      <Loader2 className="spin h-5 w-5 animate-spin text-accent-500" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonPanel({ rows = 3 }) {
  return (
    <div className="rounded-2xl border border-border bg-dark-800/50 p-5 shadow-panel" aria-hidden="true">
      <div className="mb-4 h-5 w-2/5 animate-pulse rounded-lg bg-paper-50" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="h-11 w-full animate-pulse rounded-xl bg-paper-50" />
        ))}
      </div>
    </div>
  );
}

export function Avatar({ user, size = 40, className = '' }) {
  const src = avatarUrl(user);
  const style = { width: size, height: size, fontSize: Math.round(size / 2.6) };
  if (src) {
    return (
      <img
        className={`rounded-full border border-border object-cover bg-paper-50 ${className}`.trim()}
        src={src}
        alt={user?.name ? `Foto ${user.name}` : 'Foto profil'}
        style={style}
        width={size}
        height={size}
      />
    );
  }
  return (
    <span
      className={`inline-grid place-items-center rounded-full border border-accent-200 bg-accent-50 font-display font-bold text-accent-700 ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      {initials(user?.name || '?')}
    </span>
  );
}

export function CourseSelect({ courses, value, onChange, placeholder = 'Tanpa mata kuliah' }) {
  return (
    <select
      className="w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30"
      value={value}
      onChange={onChange}
    >
      <option value="">{placeholder}</option>
      {courses.map((course) => (
        <option value={course.id} key={course.id}>
          {course.name}
        </option>
      ))}
    </select>
  );
}

const statusStyles = {
  belum: 'bg-danger-500/10 text-danger-500',
  proses: 'bg-accent-500/10 text-accent-500 font-semibold',
  selesai: 'bg-success-500/10 text-success-500 font-semibold',
};

const statusLabels = {
  belum: 'Belum dikerjakan',
  proses: 'Dalam proses',
  selesai: 'Selesai',
};

export function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs ${
        statusStyles[status] || 'bg-paper-50 text-ink-200'
      }`}
    >
      {statusLabels[status] || status}
    </span>
  );
}

export function ProgressBar({ value, label }) {
  const safe = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-paper-50"
      aria-label={label || `Progres ${safe}%`}
    >
      <span
        className="block h-full rounded-full bg-gradient-to-r from-accent-500 to-danger-500 transition-all duration-300"
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

export function Spinner() {
  return <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />;
}

const statTones = {
  accent: 'bg-accent-500/15 text-accent-500',
  success: 'bg-success-500/15 text-success-500',
  danger: 'bg-danger-500/15 text-danger-500',
  neutral: 'bg-paper-50 text-ink-200',
};

export function StatCard({ icon: Icon, label, value, detail, to, tone = 'accent' }) {
  const body = (
    <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-dark-800/60 p-5 shadow-panel transition-colors duration-200 group-hover:border-accent-500/50">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-ink-200">{label}</span>
        {Icon ? (
          <span className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${statTones[tone]}`}>
            <Icon size={18} aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <strong className="font-display text-3xl font-bold tracking-tight text-ink-50">
        {value}
      </strong>
      {detail ? <span className="text-xs text-ink-200">{detail}</span> : null}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="group block focus-visible:rounded-2xl">
        {body}
      </Link>
    );
  }
  return body;
}

export function PinButton({ pinned, onClick, label = 'sematkan', size = 17 }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={Boolean(pinned)}
      aria-label={pinned ? `Lepas sematan ${label}` : `Sematkan ${label}`}
      title={pinned ? `Lepas ${label}` : `Sematkan ${label}`}
      className={`inline-grid h-9 w-9 place-items-center rounded-lg border transition-colors duration-200 ${
        pinned
          ? 'border-accent-500/50 bg-accent-500/15 text-accent-500'
          : 'border-border bg-paper-50 text-ink-200 hover:bg-paper-100 hover:text-ink-50'
      }`}
    >
      <Pin size={size} aria-hidden="true" className={pinned ? 'fill-current' : ''} />
    </button>
  );
}

export function PinnedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent-500/15 px-2 py-0.5 text-[11px] font-semibold text-accent-500">
      <Pin size={11} aria-hidden="true" className="fill-current" />
      Disematkan
    </span>
  );
}
