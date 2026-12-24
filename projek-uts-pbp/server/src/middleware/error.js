import multer from 'multer';
import { HttpError } from '../utils/http.js';

export function notFound(req, res) {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ message: 'Ukuran file melebihi batas yang diizinkan.' });
    }
    return res.status(400).json({ message: 'Unggahan file tidak valid.' });
  }

  if (err?.name === 'ValidationError') {
    const first = Object.values(err.errors || {})[0];
    return res
      .status(400)
      .json({ message: first?.message || 'Data tidak valid.' });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'ID tidak valid.' });
  }

  if (err?.code === 11000) {
    return res.status(409).json({ message: 'Data itu sudah ada.' });
  }

  console.error('[kuliahku]', err);
  return res.status(500).json({ message: 'Terjadi kesalahan di server.' });
}
