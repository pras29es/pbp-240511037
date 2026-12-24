import { Router } from 'express';
import { Course, Material, Note, Schedule, Task } from '../models.js';
import { asyncHandler, assert } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const colors = ['biru', 'ungu', 'hijau', 'oranye', 'teal'];

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await Course.find({ user: req.user._id }).sort({
      semester: 1,
      name: 1,
    });
    res.json({ items });
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    assert(name.length > 0, 400, 'Nama mata kuliah wajib diisi.');

    const sks = Math.min(6, Math.max(1, Number(req.body.sks) || 3));
    const semester = Math.min(14, Math.max(1, Number(req.body.semester) || 1));
    const color = colors.includes(req.body.color) ? req.body.color : 'biru';

    const item = await Course.create({
      user: req.user._id,
      name,
      sks,
      semester,
      color,
    });

    res.status(201).json({ item });
  })
);

router.patch(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const progress = Math.min(
      100,
      Math.max(0, Number(req.body.progress) || 0)
    );
    const item = await Course.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { progress },
      { new: true, runValidators: true }
    );
    assert(item, 404, 'Mata kuliah tidak ditemukan.');
    res.json({ item });
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Course.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Mata kuliah tidak ditemukan.');

    await Promise.all([
      Task.updateMany(
        { user: req.user._id, course: item._id },
        { $set: { course: null } }
      ),
      Material.updateMany(
        { user: req.user._id, course: item._id },
        { $set: { course: null } }
      ),
      Schedule.updateMany(
        { user: req.user._id, course: item._id },
        { $set: { course: null } }
      ),
      Note.updateMany(
        { user: req.user._id, course: item._id },
        { $set: { course: null } }
      ),
    ]);

    res.json({ ok: true });
  })
);

export default router;
