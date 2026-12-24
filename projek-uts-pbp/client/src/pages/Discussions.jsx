import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api, formatDateTime } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  Avatar,
  EmptyState,
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  Spinner,
} from '../components/ui.jsx';

export default function Discussions() {
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', body: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [replyDraft, setReplyDraft] = useState({});

  function load() {
    setLoading(true);
    setError('');
    api('/discussions')
      .then((data) => setThreads(data.items || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function createThread(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setFormError('');
    setSaving(true);
    try {
      await api('/discussions', {
        method: 'POST',
        body: form,
      });
      setForm({ title: '', body: '' });
      formElement.reset();
      load();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function sendReply(event, thread) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const body = (replyDraft[thread.id] || '').trim();
    if (!body) return;
    try {
      await api('/discussions', {
        method: 'POST',
        body: { parent: thread.id, body },
      });
      setReplyDraft((draft) => ({ ...draft, [thread.id]: '' }));
      formElement.reset();
      load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removePost(post) {
    if (!window.confirm('Hapus pesan ini?')) return;
    try {
      await api(`/discussions/${post.id}`, { method: 'DELETE' });
      load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-all duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <>
      <PageHeader
        title="Diskusi"
        description="Tanya teman satu kelas, lalu balas topik yang sudah ada."
      />

      <Panel className="mb-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end" onSubmit={createThread}>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-medium text-ink-200">Judul topik</span>
            <input
              className={inputBase}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Contoh: Cara memahami normalisasi"
              required
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">Pesan</span>
            <textarea
              className={inputBase + ' min-h-[100px] resize-y'}
              rows={3}
              value={form.body}
              onChange={(event) => setForm({ ...form, body: event.target.value })}
              placeholder="Tulis pertanyaan atau pembahasan"
              required
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-lift"
              type="submit"
              disabled={saving}
            >
              {saving ? <Spinner /> : null}
              {saving ? 'Mengirim' : 'Buat topik'}
            </button>
          </div>
          {formError ? (
            <p className="sm:col-span-3 rounded-xl border border-danger-500/30 bg-danger-500/10 p-3 text-sm text-danger-500" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Panel>

      {loading ? <LoadingBlock label="Memuat diskusi" /> : null}
      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && !error && threads.length === 0 ? (
        <EmptyState title="Belum ada topik.">
          Jadilah yang pertama membuka diskusi.
        </EmptyState>
      ) : null}

      {!loading && !error && threads.length > 0 ? (
        <div className="space-y-5">
          {threads.map((thread) => (
            <article key={thread.id} className="rounded-2xl border border-border bg-dark-800/50 p-5 shadow-soft transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <Avatar user={thread.user} size={40} />
                <div>
                  <h2 className="font-display font-semibold text-ink-50 truncate">{thread.title}</h2>
                  <p className="mt-0.5 text-sm text-ink-200 truncate">
                    {thread.user?.name} pada {formatDateTime(thread.createdAt)}
                  </p>
                </div>
                {thread.user?.id === user?.id ? (
                  <button
                    className="mt-1 self-end rounded-lg border border-danger-500/30 bg-paper-50 text-danger-500 text-sm transition-colors hover:bg-danger-500/10 hover:text-danger-500"
                    type="button"
                    onClick={() => removePost(thread)}
                    aria-label={`Hapus topik ${thread.title}`}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <p className="text-sm text-ink-200 line-clamp-3">{thread.body}</p>

              {thread.replies.length > 0 ? (
                <div className="mt-4">
                  {thread.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="flex items-start gap-3 rounded-xl border border-border bg-dark-800/50 p-3 transition-shadow"
                    >
                      <Avatar user={reply.user} size={34} />
                      <div>
                        <p className="text-sm font-medium text-ink-50">
                          <strong>{reply.user?.name}</strong> pada {formatDateTime(reply.createdAt)}
                        </p>
                        <p className="text-sm text-ink-200 line-clamp-3">{reply.body}</p>
                      </div>
                      {reply.user?.id === user?.id ? (
                        <button
                          className="mt-1 self-end rounded-lg border border-danger-500/30 bg-paper-50 text-danger-500 text-sm transition-colors hover:bg-danger-500/10 hover:text-danger-500"
                          type="button"
                          onClick={() => removePost(reply)}
                          aria-label="Hapus balasan"
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              <form className="mt-4" onSubmit={(event) => sendReply(event, thread)}>
                <input
                  type="hidden"
                  id={`reply-${thread.id}`}
                  className="hidden"
                  value={replyDraft[thread.id] || ''}
                />
                <input
                  className={inputBase}
                  value={replyDraft[thread.id] || ''}
                  onChange={(event) =>
                    setReplyDraft((draft) => ({
                      ...draft,
                      [thread.id]: event.target.value,
                    }))
                  }
                  placeholder="Tulis balasan"
                  aria-label={`Balas topik ${thread.title}`}
                  required
                />
                <button
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-danger-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-lift"
                  type="submit"
                >
                  Kirim
                </button>
              </form>
            </article>
          ))}
        </div>
      ) : null}
    </>
  );
}
