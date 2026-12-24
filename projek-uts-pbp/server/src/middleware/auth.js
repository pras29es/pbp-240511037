import jwt from 'jsonwebtoken';
import { User } from '../models.js';
import { JWT_SECRET, isProd } from '../config.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
}

export function setAuthCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie('token', { path: '/' });
}

export function requireRole(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ message: 'Silakan masuk dulu.' });
    }
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: 'Halaman ini khusus akun dosen (admin).' });
    }
    return next();
  };
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: 'Silakan masuk dulu.' });
    }
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ message: 'Sesi tidak valid. Masuk lagi.' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Sesi berakhir. Masuk lagi.' });
  }
}
