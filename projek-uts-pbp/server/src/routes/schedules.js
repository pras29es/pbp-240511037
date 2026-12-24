import { Router } from 'express';
import { Course, Schedule } from '../models.js';
import { asyncHandler, assert, ownCourse } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await Schedule.find({ user: req.user._id })
      .populate('course', 'name color')
      .sort({ day: 1, startTime: 1 });
    res.json({ items });
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const day = Number(req.body.day);
    assert(day >= 1 && day <= 7, 400, 'Hari tidak valid.');

    const startTime = String(req.body.startTime || '');
    const endTime = String(req.body.endTime || '');
    assert(
      /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(endTime),
      400,
      'Jam mulai dan selesai wajib diisi.'
    );
    assert(startTime < endTime, 400, 'Jam selesai harus setelah jam mulai.');

    const course = await ownCourse(req.user._id, req.body.course);
    let title = String(req.body.title || '').trim();
    if (!title && course) {
      const found = await Course.findById(course);
      title = found?.name || '';
    }
    assert(title.length > 0, 400, 'Nama kegiatan wajib diisi.');

    const item = await Schedule.create({
      user: req.user._id,
      course,
      title,
      day,
      startTime,
      endTime,
      room: String(req.body.room || '').trim(),
    });
    await item.populate('course', 'name color');

    res.status(201).json({ item });
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Schedule.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Jadwal tidak ditemukan.');
    res.json({ ok: true });
  })
);

export default router;
