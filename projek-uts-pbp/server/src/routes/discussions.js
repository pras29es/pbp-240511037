import { Router } from 'express';
import { Post } from '../models.js';
import { asyncHandler, assert } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const threads = await Post.find({ parent: null })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(40);

    const replies = await Post.find({
      parent: { $in: threads.map((thread) => thread._id) },
    })
      .populate('user', 'name avatar')
      .sort({ createdAt: 1 });

    const grouped = new Map();
    for (const reply of replies) {
      const key = reply.parent.toString();
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(reply);
    }

    const items = threads.map((thread) => ({
      ...thread.toJSON(),
      replies: (grouped.get(thread.id) || []).map((reply) => reply.toJSON()),
    }));

    res.json({ items });
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = String(req.body.body || '').trim();
    assert(body.length > 0, 400, 'Isi pesan wajib diisi.');

    const parentId = req.body.parent || null;
    if (parentId) {
      const parent = await Post.findById(parentId);
      assert(parent, 404, 'Topik tidak ditemukan.');
    }

    const title = parentId ? null : String(req.body.title || '').trim();
    if (!parentId) {
      assert(title.length > 0, 400, 'Judul topik wajib diisi.');
    }

    const item = await Post.create({
      user: req.user._id,
      parent: parentId,
      title,
      body,
    });
    await item.populate('user', 'name avatar');

    res.status(201).json({ item });
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Post.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Pesan tidak ditemukan.');

    if (!item.parent) {
      await Post.deleteMany({ parent: item._id });
    }
    await item.deleteOne();

    res.json({ ok: true });
  })
);

export default router;
