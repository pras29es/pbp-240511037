import crypto from 'node:crypto';

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET wajib diisi saat NODE_ENV=production.');
}

export const JWT_SECRET =
  process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

if (!process.env.JWT_SECRET) {
  console.warn(
    '[kuliahku] JWT_SECRET belum diisi. Memakai kunci acak; semua sesi berakhir saat server restart.'
  );
}

export const isProd = isProduction;
