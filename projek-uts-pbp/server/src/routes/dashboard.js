import { Router } from 'express';
import { Course, Material, Task, Schedule } from '../models.js';
import { asyncHandler, escapeRegex } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const STORAGE_LIMIT = 10 * 1024 * 1024 * 1024;

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const q = String(req.query.q || '').trim();
    const rx = q ? { $regex: escapeRegex(q), $options: 'i' } : null;

    const courseFilter = { user: userId };
    const taskFilter = { user: userId };
    const materialFilter = { user: userId };
    if (rx) {
      courseFilter.name = rx;
      taskFilter.title = rx;
      materialFilter.title = rx;
    }

    const day = ((new Date().getDay() + 6) % 7) + 1;
    const upcomingEnd = new Date();
    upcomingEnd.setDate(upcomingEnd.getDate() + 3);
    upcomingEnd.setHours(23, 59, 59, 999);

    const [
      nMaterials,
      nTasks,
      nPending,
      nCourses,
      usage,
      courses,
      tasks,
      materials,
      today,
      upcoming,
    ] = await Promise.all([
      Material.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, status: { $ne: 'selesai' } }),
      Course.countDocuments({ user: userId }),
      Material.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, used: { $sum: '$fileSize' } } },
      ]),
      Course.find(courseFilter).sort({ semester: 1, name: 1 }).limit(6),
      Task.find(taskFilter)
        .populate('course', 'name color')
        .sort({ pinned: -1, dueDate: 1 })
        .limit(6),
      Material.find(materialFilter)
        .populate('course', 'name color')
        .sort({ pinned: -1, createdAt: -1 })
        .limit(5),
      Schedule.find({ user: userId, day })
        .populate('course', 'name color')
        .sort({ startTime: 1 }),
      Task.find({
        user: userId,
        status: { $ne: 'selesai' },
        dueDate: { $ne: null, $lte: upcomingEnd },
      })
        .populate('course', 'name color')
        .sort({ dueDate: 1 })
        .limit(6),
    ]);

    res.json({
      stats: {
        materials: nMaterials,
        tasks: nTasks,
        pendingTasks: nPending,
        courses: nCourses,
        storageUsed: usage[0]?.used || 0,
        storageLimit: STORAGE_LIMIT,
      },
      courses,
      tasks,
      materials,
      today,
      upcoming,
    });
  })
);

export default router;
