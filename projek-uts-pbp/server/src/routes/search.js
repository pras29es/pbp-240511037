import { Router } from 'express';
import { Course, Documentation, Material, Task } from '../models.js';
import { asyncHandler, escapeRegex } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.json({
        courses: [],
        tasks: [],
        materials: [],
        documentation: [],
      });
    }

    const rx = { $regex: escapeRegex(q), $options: 'i' };
    const userId = req.user._id;

    const [courses, tasks, materials, documentation] = await Promise.all([
      Course.find({ user: userId, name: rx }).sort({ name: 1 }).limit(6),
      Task.find({ user: userId, title: rx })
        .populate('course', 'name color')
        .sort({ dueDate: 1 })
        .limit(6),
      Material.find({ user: userId, title: rx })
        .populate('course', 'name color')
        .sort({ pinned: -1, createdAt: -1 })
        .limit(6),
      Documentation.find({ user: userId, title: rx })
        .populate('course', 'name color')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    res.json({ courses, tasks, materials, documentation });
  })
);

export default router;
