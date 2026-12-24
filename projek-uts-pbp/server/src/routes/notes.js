import { Router } from 'express';
import { Note } from '../models.js';
import {
  asyncHandler,
  assert,
  escapeRegex,
  ownCourse,
} from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter = { user: req.user._id };
    const q = String(req.query.q || '').trim();
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: 'i' };
      filter.$or = [{ title: rx }, { body: rx }];
    }

    const items = await Note.find(filter)
      .populate('course', 'name color')
      .sort({ createdAt: -1 });

    res.json({ items });
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const title = String(req.body.title || '').trim();
    assert(title.length > 0, 400, 'Judul catatan wajib diisi.');

    const item = await Note.create({
      user: req.user._id,
      course: await ownCourse(req.user._id, req.body.course),
      title,
      body: String(req.body.body || ''),
    });
    await item.populate('course', 'name color');

    res.status(201).json({ item });
  })
);

router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const title = String(req.body.title || '').trim();
    assert(title.length > 0, 400, 'Judul catatan wajib diisi.');

    const item = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        title,
        body: String(req.body.body || ''),
        course: await ownCourse(req.user._id, req.body.course),
      },
      { new: true, runValidators: true }
    ).populate('course', 'name color');

    assert(item, 404, 'Catatan tidak ditemukan.');
    res.json({ item });
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Catatan tidak ditemukan.');
    res.json({ ok: true });
  })
);

export default router;
