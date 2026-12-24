import { useRef, useState } from 'react';
import { api, roleLabel } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  Avatar,
  ErrorBox,
  PageHeader,
  Panel,
  Spinner,
} from '../components/ui.jsx';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const fileRef = useRef(null);
  const [name, setName] = useState(user?.name || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState('');
  const [passwordError, setPasswordError] = useState('');

  async function saveProfile(event) {
    event.preventDefault();
    setProfileError('');
    setProfileStatus('');
    setProfileSaving(true);
    const formData = new FormData();
    formData.append('name', name);
    if (avatarFile) formData.append('avatar', avatarFile);

    try {
      const data = await api('/auth/profile', { method: 'PUT', form: formData });
      updateUser(data.user);
      setAvatarFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setProfileStatus('Profil tersimpan.');
    } catch (requestError) {
      setProfileError(requestError.message);
    } finally {
      setProfileSaving(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordStatus('');
    setPasswordSaving(true);
    try {
      await api('/auth/password', { method: 'PUT', body: passwords });
      setPasswords({ oldPassword: '', newPassword: '' });
      setPasswordStatus('Kata sandi diganti.');
    } catch (requestError) {
      setPasswordError(requestError.message);
    } finally {
      setPasswordSaving(false);
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <>
      <PageHeader
        title="Pengaturan"
        description="Profil, kata sandi, peran akun, dan sinkronisasi perangkat."
      />

      <Panel title="Profil" className="mb-6">
        <form className="space-y-4" onSubmit={saveProfile}>
          <div className="flex flex-wrap items-center gap-6">
            <Avatar user={user} size={84} />
            <label className="flex flex-1 flex-col gap-1.5 min-w-[220px]">
              <span className="text-xs font-medium text-ink-200">Foto profil</span>
              <input
                className={inputBase + ' file:border-0 file:bg-accent-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-accent-500 file:rounded-lg'}
                type="file"
                accept="image/*"
                ref={fileRef}
                onChange={(event) => setAvatarFile(event.target.files?.[0] || null)}
              />
              <small className="text-xs text-ink-200">JPG, PNG, WEBP, atau GIF. Maksimal 2 MB.</small>
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Nama</span>
            <input
              className={inputBase}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <p className="text-xs text-ink-200">Email: {user?.email}</p>
          <div>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:shadow-lift"
              type="submit"
              disabled={profileSaving}
            >
              {profileSaving ? <Spinner /> : null}
              {profileSaving ? 'Menyimpan' : 'Simpan profil'}
            </button>
          </div>
          {profileStatus ? (
            <p className="rounded-xl border border-success-500/30 bg-success-500/10 p-3 text-sm text-success-500" role="status">
              {profileStatus}
            </p>
          ) : null}
          {profileError ? <ErrorBox message={profileError} /> : null}
        </form>
      </Panel>

      <Panel title="Ganti kata sandi" className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end" onSubmit={changePassword}>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Kata sandi lama</span>
            <input
              className={inputBase}
              type="password"
              name="oldPassword"
              value={passwords.oldPassword}
              onChange={(event) =>
                setPasswords({ ...passwords, oldPassword: event.target.value })
              }
              autoComplete="current-password"
              required
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Kata sandi baru</span>
            <input
              className={inputBase}
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={(event) =>
                setPasswords({ ...passwords, newPassword: event.target.value })
              }
              autoComplete="new-password"
              minLength={6}
              required
            />
            <small className="text-xs text-ink-200">Minimal 6 karakter.</small>
          </label>
          <div className="sm:col-span-2">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:shadow-lift"
              type="submit"
              disabled={passwordSaving}
            >
              {passwordSaving ? <Spinner /> : null}
              {passwordSaving ? 'Menyimpan' : 'Ganti kata sandi'}
            </button>
          </div>
          {passwordStatus ? (
            <p className="sm:col-span-2 rounded-xl border border-success-500/30 bg-success-500/10 p-3 text-sm text-success-500" role="status">
              {passwordStatus}
            </p>
          ) : null}
          {passwordError ? (
            <div className="sm:col-span-2">
              <ErrorBox message={passwordError} />
            </div>
          ) : null}
        </form>
      </Panel>

      <Panel title="Peran akun" className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink-50">{roleLabel(user?.role)}</p>
            <p className="mt-1 text-sm text-ink-200">
              {user?.role === 'admin'
                ? 'Akun dosen dapat memantau progres tugas seluruh mahasiswa tanpa mengubah datanya.'
                : 'Akun mahasiswa mengelola mata kuliah, tugas, materi, dokumentasi, dan diskusi pribadi.'}
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-accent-500/15 px-3 py-1 text-xs font-semibold text-accent-500">
            {user?.role === 'admin' ? 'Dosen' : 'Mahasiswa'}
          </span>
        </div>
      </Panel>

      <Panel title="Sinkronisasi perangkat">
        <p className="text-sm text-ink-200">
          Semua data tersimpan di server per akun. Masuk dengan email yang sama
          dari laptop, tablet, atau HP, lalu jadwal, tugas, materi, dan
          dokumentasi akan tampil sama di semua perangkat.
        </p>
      </Panel>
    </>
  );
}
