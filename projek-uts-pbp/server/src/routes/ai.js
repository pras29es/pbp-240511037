import { Router } from 'express';
import { Note } from '../models.js';
import { asyncHandler, assert } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const modes = {
  ringkasan:
    'Ringkas materi kuliah berikut dalam bahasa Indonesia, berupa poin-poin utama yang mudah dipelajari:',
  soal:
    'Buat 5 soal pilihan ganda (A sampai D) beserta kunci jawaban dan pembahasan singkat dari materi berikut, dalam bahasa Indonesia:',
  jelaskan:
    'Jelaskan konsep berikut dengan bahasa sederhana untuk mahasiswa, sertakan contoh, dalam bahasa Indonesia:',
  tanya:
    'Jawab pertanyaan mahasiswa berikut dengan jelas dan ringkas dalam bahasa Indonesia:',
};

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const mode = modes[req.body.mode] ? req.body.mode : 'ringkasan';
    let source = String(req.body.source || '').trim();

    if (!source && req.body.noteId) {
      const note = await Note.findOne({
        _id: req.body.noteId,
        user: req.user._id,
      });
      source = note?.body || '';
    }

    assert(source.length > 0, 400, 'Tulis teks atau pilih catatan dulu.');
    source = source.slice(0, 12000);

    const apiKey = process.env.ANTHROPIC_API_KEY;
    assert(
      apiKey,
      503,
      'AI belum aktif. Isi ANTHROPIC_API_KEY di server/.env lalu mulai ulang server.'
    );

    const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5';
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: `${modes[mode]}\n\n${source}`,
          },
        ],
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message =
        data?.error?.message || 'Layanan AI menolak permintaan. Coba lagi.';
      return res.status(502).json({ message });
    }

    const output = Array.isArray(data.content)
      ? data.content
          .map((block) => (block.type === 'text' ? block.text : ''))
          .filter(Boolean)
          .join('\n')
      : '';

    assert(output.length > 0, 502, 'Layanan AI tidak mengembalikan teks.');

    res.json({ output, mode });
  })
);

export default router;
