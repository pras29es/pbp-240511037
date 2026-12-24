import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { Material } from '../models.js';
import {
  asyncHandler,
  assert,
  escapeRegex,
  ownCourse,
} from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';
import { materialUpload, materialsDir } from '../upload.js';

const router = Router();
const STORAGE_LIMIT = 10 * 1024 * 1024 * 1024;

const typeGroups = {
  pdf: ['pdf'],
  ppt: ['ppt', 'pptx'],
  doc: ['doc', 'docx', 'txt'],
  xls: ['xls', 'xlsx'],
  lain: ['zip', 'png', 'jpg', 'jpeg'],
};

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
    if (req.query.type && typeGroups[req.query.type]) {
      filter.fileExt = { $in: typeGroups[req.query.type] };
    }

    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 200));

    const [items, usage] = await Promise.all([
      Material.find(filter)
        .populate('course', 'name color')
        .sort({ pinned: -1, createdAt: -1 })
        .limit(limit),
      Material.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, used: { $sum: '$fileSize' } } },
      ]),
    ]);

    res.json({
      items,
      used: usage[0]?.used || 0,
      limit: STORAGE_LIMIT,
    });
  })
);

router.post(
  '/',
  requireAuth,
  materialUpload.single('file'),
  asyncHandler(async (req, res) => {
    assert(req.file, 400, 'Pilih file yang valid.');

    const removeUploaded = () =>
      fs.unlink(req.file.path).catch(() => {});

    const course = await ownCourse(req.user._id, req.body.course);
    if (req.body.course && !course) {
      await removeUploaded();
      assert(false, 400, 'Mata kuliah tidak valid.');
    }

    const ext = path.extname(req.file.originalname).toLowerCase().slice(1);
    const fallbackTitle = path.basename(
      req.file.originalname,
      path.extname(req.file.originalname)
    );
    const title = String(req.body.title || '').trim() || fallbackTitle;

    try {
      const item = await Material.create({
        user: req.user._id,
        course,
        title,
        originalName: req.file.originalname,
        storedName: req.file.filename,
        fileExt: ext,
        fileSize: req.file.size,
      });
      await item.populate('course', 'name color');
      res.status(201).json({ item });
    } catch (error) {
      await removeUploaded();
      throw error;
    }
  })
);

router.get(
  '/:id/view',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Material.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Materi tidak ditemukan.');

    const filePath = path.join(materialsDir, item.storedName);
    try {
      await fs.access(filePath);
    } catch {
      assert(false, 404, 'File tidak ditemukan di server.');
    }

    const safeName = String(item.originalName || 'materi')
      .replace(/["\\\r\n]/g, '')
      .trim();
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${safeName || 'materi'}"`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(filePath);
  })
);

router.get(
  '/:id/download',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Material.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Materi tidak ditemukan.');

    const filePath = path.join(materialsDir, item.storedName);
    try {
      await fs.access(filePath);
    } catch {
      assert(false, 404, 'File tidak ditemukan di server.');
    }

    res.download(filePath, item.originalName);
  })
);

router.patch(
  '/:id/pin',
  requireAuth,
  asyncHandler(async (req, res) => {
    const item = await Material.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Materi tidak ditemukan.');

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
    const item = await Material.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    assert(item, 404, 'Materi tidak ditemukan.');

    fs.unlink(path.join(materialsDir, item.storedName)).catch(() => {});
    res.json({ ok: true });
  })
);

export default router;
