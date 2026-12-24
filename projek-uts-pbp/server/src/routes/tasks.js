import { Router } from 'express';
import { Task } from '../models.js';
import { asyncHandler, assert, ownCourse } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const statuses = ['belum', 'proses', 'selesai'];

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter = { user: req.user._id };
    if (statuses.includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.upcoming === '1') {
      const end = new Date();
      end.setDate(end.getDate() + 7);
      end.setHours(23, 59, 59, 999);
      filter.status = { $ne: 'selesai' };
      filter.dueDate = { $ne: null, $lte: end };
    }

    const items = await Task.find(filter).populate('course', 'name color');
    const order = { belum: 0, proses: 1, selesai: 2 };
    items.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      const byStatus = (order[a.status] ?? 0) - (order[b.status] ?? 0);
      if (byStatus !== 0) return byStatus;
      if (!a.dueDate && !b.dueDate) return b.createdAt - a.createdAt;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate - b.dueDate;
    });

    res.json({ items });
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const title = String(req.body.title || '').trim();
    assert(title.length > 0, 400, 'Judul tugas wajib diisi.');

    const course = await ownCourse(req.user._id, req.body.course);
    const dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
    if (dueDate) {
      assert(!Number.isNaN(dueDate.getTime()), 400, 'Tenggat tidak valid.');
    }

    const item = await Task.create({
      user: req.user._id,
      course,
      title,
      dueDate,
      status: 'belum',
    });
    await item.populate('course', 'name color');

    res.status(201).json({ item });
  })
);

router.patch(
  '/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Tugas tidak ditemukan.');

    const next = {
      belum: 'proses',
      proses: 'selesai',
      selesai: 'belum',
    };
    item.status = next[item.status] || 'belum';
    await item.save();
    await item.populate('course', 'name color');

    res.json({ item });
  })
);

router.patch(
  '/:id/pin',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Tugas tidak ditemukan.');

    item.pinned = !item.pinned;
    await item.save();
    await item.populate('course', 'name color');

    res.json({ item });
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Tugas tidak ditemukan.');
    res.json({ ok: true });
  })
);

export default router;
