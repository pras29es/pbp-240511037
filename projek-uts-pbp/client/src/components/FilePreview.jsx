import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Download,
  FileText,
  Loader2,
  X,
} from 'lucide-react';
import { downloadFile } from '../api.js';

const imageExts = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg']);
const videoExts = new Set(['mp4', 'webm', 'mov', 'ogg', 'ogv']);
const textExts = new Set(['txt', 'csv', 'log', 'md', 'json', 'xml']);

function extOf(item) {
  if (item?.ext) return String(item.ext).toLowerCase();
  const name = String(item?.name || item?.title || '');
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function kindOf(item) {
  if (item?.mediaType === 'video') return 'video';
  if (item?.mediaType === 'foto') return 'image';
  const ext = extOf(item);
  if (imageExts.has(ext)) return 'image';
  if (videoExts.has(ext)) return 'video';
  if (ext === 'pdf') return 'pdf';
  if (textExts.has(ext)) return 'text';
  if (ext === 'docx') return 'docx';
  if (ext === 'xlsx' || ext === 'xls') return 'xlsx';
  if (ext === 'pptx') return 'pptx';
  return 'unsupported';
}

function PptxView({ src }) {
  const containerRef = useRef(null);
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    let previewer = null;

    (async () => {
      try {
        const [{ init }, response] = await Promise.all([
          import('pptx-preview'),
          fetch(src, { credentials: 'include' }),
        ]);
        if (!response.ok) throw new Error('Gagal memuat presentasi.');
        const buffer = await response.arrayBuffer();
        if (!active) return;

        const container = containerRef.current;
        if (!container) return;
        const width = Math.max(320, Math.min(container.clientWidth || 960, 1000));
        container.innerHTML = '';
        previewer = init(container, {
          width,
          height: Math.round(width * 0.5625),
          mode: 'slide',
        });
        await previewer.preview(buffer);
        if (active) setState('ready');
      } catch (error) {
        if (active) {
          setMessage(error.message || 'Gagal menampilkan presentasi.');
          setState('error');
        }
      }
    })();

    return () => {
      active = false;
      previewer?.destroy?.();
    };
  }, [src]);

  return (
    <div className="relative">
      <div ref={containerRef} className="mx-auto overflow-auto" />
      {state === 'loading' ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-sm text-ink-200">
          <Loader2 className="h-6 w-6 animate-spin text-accent-500" aria-hidden="true" />
          Menyiapkan pratinjau presentasi
        </div>
      ) : null}
      {state === 'error' ? (
        <p className="py-10 text-center text-sm text-danger-500">{message}</p>
      ) : null}
    </div>
  );
}

export default function FilePreview({ item, onClose }) {
  const [status, setStatus] = useState('loading');
  const [html, setHtml] = useState('');
  const [text, setText] = useState('');
  const [sheets, setSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState(0);
  const [message, setMessage] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const closeRef = useRef(null);

  const kind = kindOf(item);
  const ext = extOf(item);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    setHtml('');
    setText('');
    setSheets([]);
    setActiveSheet(0);
    setMessage('');

    if (!item) return;
    if (!['docx', 'xlsx', 'text'].includes(kind)) {
      setStatus('ready');
      return;
    }

    let active = true;
    const controller = new AbortController();
    setStatus('loading');

    (async () => {
      try {
        const response = await fetch(item.src, {
          credentials: 'include',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Gagal memuat isi file.');

        if (kind === 'text') {
          const content = await response.text();
          if (active) {
            setText(content);
            setStatus('ready');
          }
          return;
        }

        const buffer = await response.arrayBuffer();
        if (!active) return;

        if (kind === 'docx') {
          const mammothModule = await import('mammoth');
          const mammoth = mammothModule.default || mammothModule;
          const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
          if (active) {
            setHtml(result.value || '<p>Dokumen tidak memiliki teks.</p>');
            setStatus('ready');
          }
          return;
        }

        const xlsxModule = await import('xlsx');
        const XLSX = xlsxModule.default || xlsxModule;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const parsed = workbook.SheetNames.map((name) => {
          const raw = XLSX.utils.sheet_to_html(workbook.Sheets[name]);
          const doc = new DOMParser().parseFromString(raw, 'text/html');
          const table = doc.querySelector('table');
          return { name, html: table ? table.outerHTML : '' };
        });
        if (active) {
          setSheets(parsed);
          setStatus('ready');
        }
      } catch (error) {
        if (active && error.name !== 'AbortError') {
          setMessage(error.message || 'Gagal menampilkan file.');
          setStatus('error');
        }
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [item, kind]);

  if (!item) return null;

  async function handleDownload() {
    setDownloadError('');
    setDownloading(true);
    try {
      await downloadFile(
        item.downloadUrl || item.src,
        item.name || item.title || `materi.${ext || 'file'}`
      );
    } catch (error) {
      setDownloadError(error.message);
    } finally {
      setDownloading(false);
    }
  }

  const title = item.title || item.name || 'Pratinjau file';

  let body = null;
  if (status === 'loading') {
    body = (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-sm text-ink-200">
        <Loader2 className="h-6 w-6 animate-spin text-accent-500" aria-hidden="true" />
        Memuat pratinjau
      </div>
    );
  } else if (status === 'error') {
    body = (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center text-sm text-danger-500">
        <AlertCircle size={22} aria-hidden="true" />
        {message}
      </div>
    );
  } else if (kind === 'image') {
    body = (
      <div className="flex min-h-[240px] items-center justify-center">
        <img
          className="mx-auto max-h-[72vh] w-auto rounded-xl object-contain"
          src={item.src}
          alt={title}
        />
      </div>
    );
  } else if (kind === 'video') {
    body = (
      <video
        className="mx-auto max-h-[72vh] w-full rounded-xl bg-black"
        src={item.src}
        controls
        playsInline
        autoPlay
      />
    );
  } else if (kind === 'pdf') {
    body = (
      <iframe
        className="h-[72vh] w-full rounded-xl border border-border bg-white"
        src={item.src}
        title={title}
      />
    );
  } else if (kind === 'text') {
    body = (
      <pre className="document-preview max-h-[72vh] overflow-auto whitespace-pre-wrap rounded-xl bg-white p-5 text-sm">
        {text}
      </pre>
    );
  } else if (kind === 'docx') {
    body = (
      <div className="max-h-[72vh] overflow-auto rounded-xl bg-white p-5 sm:p-8">
        <div className="document-preview" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  } else if (kind === 'xlsx') {
    body = (
      <div className="rounded-xl bg-white p-3 sm:p-5">
        {sheets.length > 1 ? (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {sheets.map((sheet, index) => (
              <button
                key={sheet.name}
                type="button"
                onClick={() => setActiveSheet(index)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                  index === activeSheet
                    ? 'bg-accent-500 text-white'
                    : 'bg-[#eef2ff] text-[#172033] hover:bg-[#e0e7ff]'
                }`}
              >
                {sheet.name}
              </button>
            ))}
          </div>
        ) : null}
        <div className="max-h-[68vh] overflow-auto">
          <div
            className="document-preview"
            dangerouslySetInnerHTML={{ __html: sheets[activeSheet]?.html || '' }}
          />
        </div>
      </div>
    );
  } else if (kind === 'pptx') {
    body = <PptxView src={item.src} />;
  } else {
    body = (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-500/15 text-accent-500">
          <FileText size={26} aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-base font-semibold text-ink-50">
            Pratinjau belum tersedia
          </p>
          <p className="mt-1 max-w-sm text-sm text-ink-200">
            Format {ext ? ext.toUpperCase() : 'ini'} belum bisa ditampilkan langsung.
            Unduh file untuk membukanya di aplikasi yang sesuai.
          </p>
        </div>
      </div>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[900] flex items-center justify-center p-3 sm:p-6">
      <div
        className="absolute inset-0 bg-dark-900/85 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative z-10 flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-dark-900 shadow-lift"
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
      >
        <div className="flex items-center gap-3 border-b border-border bg-dark-800/60 px-4 py-3 sm:px-5">
          <span className="inline-flex min-w-[3rem] flex-none items-center justify-center rounded-lg bg-accent-500/20 px-2 py-1 text-xs font-bold uppercase text-accent-500">
            {ext || 'file'}
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="preview-title"
              className="truncate font-display text-sm font-bold text-ink-50 sm:text-base"
            >
              {title}
            </h2>
            {item.name ? (
              <p className="truncate text-[11px] text-ink-200">{item.name}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex flex-none items-center gap-1.5 rounded-lg bg-accent-500 px-3 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-accent-600 disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 size={15} className="animate-spin" aria-hidden="true" />
            ) : (
              <Download size={15} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {downloading ? 'Mengunduh' : 'Unduh'}
            </span>
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau"
            className="inline-grid h-9 w-9 flex-none place-items-center rounded-lg border border-border bg-paper-50 text-ink-200 transition-colors duration-200 hover:bg-paper-100 hover:text-ink-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {downloadError ? (
          <p className="border-b border-danger-500/30 bg-danger-500/10 px-4 py-2 text-xs text-danger-500" role="alert">
            {downloadError}
          </p>
        ) : null}

        <div className="flex-1 overflow-auto bg-dark-800/40 p-3 sm:p-5">{body}</div>
      </div>
    </div>,
    document.body
  );
}
