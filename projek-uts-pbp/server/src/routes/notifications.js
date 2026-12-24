import { Router } from 'express';
import { Schedule, Task } from '../models.js';
import { asyncHandler } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function todayNumber() {
  return ((new Date().getDay() + 6) % 7) + 1;
}

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const day = todayNumber();
    const end = new Date();
    end.setDate(end.getDate() + 7);
    end.setHours(23, 59, 59, 999);

    const [classes, tasks, pendingCount] = await Promise.all([
      Schedule.find({ user: req.user._id, day })
        .populate('course', 'name color')
        .sort({ startTime: 1 }),
      Task.find({
        user: req.user._id,
        status: { $ne: 'selesai' },
        dueDate: { $ne: null, $lte: end },
      })
        .populate('course', 'name color')
        .sort({ pinned: -1, dueDate: 1 })
        .limit(10),
      Task.countDocuments({ user: req.user._id, status: { $ne: 'selesai' } }),
    ]);

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const overdue = tasks.filter(
      (task) => task.dueDate && new Date(task.dueDate) < now
    ).length;

    res.json({
      classes,
      tasks,
      counts: {
        classes: classes.length,
        tasks: tasks.length,
        overdue,
        pending: pendingCount,
        total: classes.length + tasks.length,
      },
    });
  })
);

export default router;
