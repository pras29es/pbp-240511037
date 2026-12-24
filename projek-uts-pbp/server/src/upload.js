import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { HttpError } from './utils/http.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export const uploadsRoot = path.join(here, '..', 'uploads');
export const materialsDir = path.join(uploadsRoot, 'materials');
export const avatarsDir = path.join(uploadsRoot, 'avatars');
export const documentationDir = path.join(uploadsRoot, 'documentation');

fs.mkdirSync(materialsDir, { recursive: true });
fs.mkdirSync(avatarsDir, { recursive: true });
fs.mkdirSync(documentationDir, { recursive: true });

const allowedExtensions = new Set([
  'pdf',
  'ppt',
  'pptx',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'zip',
  'png',
  'jpg',
  'jpeg',
  'txt',
]);

function storageFor(directory) {
  return multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, directory);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomBytes(16).toString('hex')}${ext}`);
    },
  });
}

export const materialUpload = multer({
  storage: storageFor(materialsDir),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    if (!allowedExtensions.has(ext)) {
      cb(new HttpError(400, 'Tipe file tidak diizinkan.'));
      return;
    }
    cb(null, true);
  },
});

export const avatarUpload = multer({
  storage: storageFor(avatarsDir),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) {
      cb(new HttpError(400, 'Foto harus JPG, PNG, WEBP, atau GIF.'));
      return;
    }
    cb(null, true);
  },
});

const documentationMime = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime|ogg))$/;

export const documentationUpload = multer({
  storage: storageFor(documentationDir),
  limits: { fileSize: 120 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!documentationMime.test(file.mimetype)) {
      cb(
        new HttpError(
          400,
          'Dokumentasi harus berupa foto (JPG, PNG, WEBP, GIF) atau video (MP4, WEBM, MOV, OGG).'
        )
      );
      return;
    }
    cb(null, true);
  },
});
