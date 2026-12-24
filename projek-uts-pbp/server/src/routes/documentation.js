import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { Documentation } from '../models.js';
import { asyncHandler, assert, escapeRegex, ownCourse } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';
import { documentationUpload, documentationDir } from '../upload.js';

const router = Router();

function mediaTypeOf(mimetype = '') {
  return mimetype.startsWith('video/') ? 'video' : 'foto';
}

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter = { user: req.user._id };
    const q = String(req.query.q || '').trim();
    if (q) {
      filter.title = { $regex: escapeRegex(q), $options: 'i' };
    }
    if (req.query.course) {
      filter.course = req.query.course;
    }
    if (['foto', 'video'].includes(req.query.mediaType)) {
      filter.mediaType = req.query.mediaType;
    }

    const [items, counts] = await Promise.all([
      Documentation.find(filter)
        .populate('course', 'name color')
        .sort({ createdAt: -1 }),
      Documentation.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$mediaType', total: { $sum: 1 } } },
      ]),
    ]);

    const summary = { foto: 0, video: 0 };
    for (const row of counts) {
      summary[row._id] = row.total;
    }

    res.json({ items, summary, total: items.length });
  })
);

router.post(
  '/',
  requireAuth,
  documentationUpload.single('file'),
  asyncHandler(async (req, res) => {
    assert(req.file, 400, 'Pilih foto atau video yang valid.');

    const removeUploaded = () => fs.unlink(req.file.path).catch(() => {});

    const course = await ownCourse(req.user._id, req.body.course);
    if (req.body.course && !course) {
      await removeUploaded();
      assert(false, 400, 'Mata kuliah tidak valid.');
    }

    const fallbackTitle = path.basename(
      req.file.originalname,
      path.extname(req.file.originalname)
    );
    const title = String(req.body.title || '').trim() || fallbackTitle;
    const capturedAt = req.body.capturedAt ? new Date(req.body.capturedAt) : null;

    try {
      const item = await Documentation.create({
        user: req.user._id,
        course,
        title,
        description: String(req.body.description || '').trim(),
        mediaType: mediaTypeOf(req.file.mimetype),
        originalName: req.file.originalname,
        storedName: req.file.filename,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        capturedAt:
          capturedAt && !Number.isNaN(capturedAt.getTime()) ? capturedAt : null,
      });
      await item.populate('course', 'name color');
      res.status(201).json({ item });
    } catch (error) {
      await removeUploaded();
      throw error;
    }
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Documentation.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Dokumentasi tidak ditemukan.');

    fs.unlink(path.join(documentationDir, item.storedName)).catch(() => {});
    res.json({ ok: true });
  })
);

export default router;
