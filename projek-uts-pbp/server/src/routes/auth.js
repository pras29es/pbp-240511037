import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models.js';
import { asyncHandler, assert } from '../utils/http.js';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { avatarUpload, avatarsDir } from '../upload.js';

const router = Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body.password || '');
    const role = req.body.role === 'admin' ? 'admin' : 'mahasiswa';

    assert(
      name.length >= 2 && name.length <= 100,
      400,
      'Nama harus 2 sampai 100 karakter.'
    );
    assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 400, 'Email tidak valid.');
    assert(password.length >= 6, 400, 'Kata sandi minimal 6 karakter.');

    const exists = await User.exists({ email });
    assert(!exists, 409, 'Email sudah terdaftar.');

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role });

    setAuthCookie(res, signToken(user));
    res.status(201).json({ user });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body.password || '');

    const user = await User.findOne({ email }).select('+passwordHash');
    assert(user, 401, 'Email atau kata sandi salah.');

    const valid = await bcrypt.compare(password, user.passwordHash);
    assert(valid, 401, 'Email atau kata sandi salah.');

    setAuthCookie(res, signToken(user));
    res.json({ user });
  })
);

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

router.put(
  '/profile',
  requireAuth,
  avatarUpload.single('avatar'),
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    assert(name.length >= 2, 400, 'Nama tidak boleh kosong.');

    req.user.name = name;

    if (req.file) {
      const previous = req.user.avatar;
      req.user.avatar = req.file.filename;
      if (previous) {
        fs.unlink(path.join(avatarsDir, previous)).catch(() => {});
      }
    }

    await req.user.save();
    res.json({ user: req.user });
  })
);

router.put(
  '/password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const oldPassword = String(req.body.oldPassword || '');
    const newPassword = String(req.body.newPassword || '');

    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(oldPassword, user.passwordHash);
    assert(valid, 400, 'Kata sandi lama salah.');
    assert(newPassword.length >= 6, 400, 'Kata sandi baru minimal 6 karakter.');

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ ok: true });
  })
);

export default router;
