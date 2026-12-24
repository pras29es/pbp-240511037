import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, Sparkles } from 'lucide-react';
import { api } from '../api.js';
import {
  ErrorBox,
  LoadingBlock,
  PageHeader,
  Panel,
  Spinner,
} from '../components/ui.jsx';

const modes = [
  { key: 'ringkasan', label: 'Ringkasan materi' },
  { key: 'soal', label: 'Soal latihan' },
  { key: 'jelaskan', label: 'Jelaskan konsep' },
  { key: 'tanya', label: 'Tanya jawab' },
];

export default function AiAssistant() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'ringkasan';
  const initialQuery = searchParams.get('q') || '';

  const [source, setSource] = useState(initialQuery);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeMode = modes.find((item) => item.key === mode) || modes[0];

  useEffect(() => {
    if (initialQuery) setSource(initialQuery);
  }, [initialQuery]);

  function changeMode(nextMode) {
    const params = new URLSearchParams(searchParams);
    params.set('mode', nextMode);
    setSearchParams(params);
    setOutput('');
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setOutput('');
    setLoading(true);
    try {
      const data = await api('/ai', {
        method: 'POST',
        body: { mode, source },
      });
      setOutput(data.output);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Browser tidak mengizinkan penyalinan otomatis.');
    }
  }

  const inputBase =
    'w-full rounded-xl border border-border bg-paper-50 px-3.5 py-2 text-sm text-ink-50 shadow-sm outline-none transition-colors duration-200 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30';

  return (
    <>
      <PageHeader
        title="AI Assistant"
        description="Ringkas materi, buat soal, atau tanya konsep dari teks yang kamu tempel."
      />

      <div
        className="mb-5 flex flex-wrap gap-1.5 rounded-full border border-border bg-paper-50 p-1"
        role="tablist"
        aria-label="Mode AI"
      >
        {modes.map((item) => {
          const active = item.key === mode;
          return (
            <button
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200 ${
                active
                  ? 'bg-accent-500 text-white shadow-sm'
                  : 'text-ink-200 hover:text-ink-50'
              }`}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => changeMode(item.key)}
              key={item.key}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <Panel className="mb-6">
        <form className="space-y-4" onSubmit={submit}>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-200">
              Teks materi atau pertanyaan
            </span>
            <textarea
              className={inputBase + ' min-h-[160px] resize-y'}
              rows={7}
              value={source}
              onChange={(event) => setSource(event.target.value)}
              placeholder={
                mode === 'tanya'
                  ? 'Tulis pertanyaanmu'
                  : mode === 'jelaskan'
                    ? 'Tulis konsep yang ingin dijelaskan'
                    : 'Tempel teks materi di sini'
              }
              required
            />
          </label>
          <div>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-accent-600 disabled:opacity-60"
              type="submit"
              disabled={loading}
            >
              {loading ? <Spinner /> : <Sparkles size={16} aria-hidden="true" />}
              {loading ? 'Memproses' : activeMode.label}
            </button>
          </div>
          <p className="text-xs text-ink-200">
            AI memakai <span className="font-mono">ANTHROPIC_API_KEY</span> di server.
            Tanpa kunci, layanan memberi tahu bahwa AI belum aktif.
          </p>
        </form>
      </Panel>

      {loading ? <LoadingBlock label="Menunggu jawaban AI" /> : null}
      {error ? <ErrorBox message={error} /> : null}

      {output ? (
        <Panel
          title="Hasil"
          action={
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-paper-50 px-3 py-1.5 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100"
                type="button"
                onClick={copyOutput}
              >
                {copied ? (
                  <Check size={14} aria-hidden="true" className="text-success-500" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                {copied ? 'Tersalin' : 'Salin'}
              </button>
              <button
                className="rounded-lg border border-border bg-paper-50 px-3 py-1.5 text-xs font-semibold text-ink-200 transition-colors hover:bg-paper-100"
                type="button"
                onClick={() => setOutput('')}
              >
                Tutup
              </button>
            </div>
          }
        >
          <div className="whitespace-pre-wrap rounded-xl border border-border bg-paper-50 p-4 text-sm leading-relaxed text-ink-100">
            {output}
          </div>
        </Panel>
      ) : null}

      <div className="mt-6 rounded-2xl border border-border bg-dark-800/50 p-4 shadow-soft">
        <div className="flex items-start gap-2.5 text-sm text-ink-200">
          <Sparkles size={18} className="mt-0.5 flex-none text-accent-500" aria-hidden="true" />
          <p>
            Hasil AI bisa keliru. Periksa lagi dengan materi kuliahmu sebelum dipakai.{' '}
            <Link to="/app/materials" className="font-semibold text-accent-500 hover:underline">
              Buka materi
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
