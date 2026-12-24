import { Router } from 'express';
import { Task, User } from '../models.js';
import { asyncHandler, assert } from '../utils/http.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

async function taskStatsFor(studentIds, startOfToday) {
  const rows = await Task.aggregate([
    { $match: { user: { $in: studentIds } } },
    {
      $group: {
        _id: '$user',
        total: { $sum: 1 },
        done: {
          $sum: { $cond: [{ $eq: ['$status', 'selesai'] }, 1, 0] },
        },
        pending: {
          $sum: { $cond: [{ $ne: ['$status', 'selesai'] }, 1, 0] },
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ['$status', 'selesai'] },
                  { $ne: ['$dueDate', null] },
                  { $lt: ['$dueDate', startOfToday] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const map = new Map();
  for (const row of rows) {
    map.set(row._id.toString(), {
      total: row.total,
      done: row.done,
      pending: row.pending,
      overdue: row.overdue,
    });
  }
  return map;
}

router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const students = await User.find({ role: { $ne: 'admin' } })
      .select('name email avatar')
      .sort({ name: 1 });

    const stats = await taskStatsFor(
      students.map((student) => student._id),
      startOfToday
    );

    const rows = students.map((student) => {
      const counts = stats.get(student.id) || {
        total: 0,
        done: 0,
        pending: 0,
        overdue: 0,
      };
      return {
        id: student.id,
        name: student.name,
        email: student.email,
        avatar: student.avatar,
        ...counts,
        completion: counts.total
          ? Math.round((counts.done / counts.total) * 100)
          : 0,
      };
    });

    const totals = rows.reduce(
      (acc, row) => ({
        totalTasks: acc.totalTasks + row.total,
        done: acc.done + row.done,
        pending: acc.pending + row.pending,
        overdue: acc.overdue + row.overdue,
      }),
      { totalTasks: 0, done: 0, pending: 0, overdue: 0 }
    );

    const recent = await Task.find({
      user: { $in: students.map((student) => student._id) },
    })
      .populate('user', 'name')
      .populate('course', 'name color')
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({
      stats: {
        students: students.length,
        ...totals,
        completion: totals.totalTasks
          ? Math.round((totals.done / totals.totalTasks) * 100)
          : 0,
      },
      students: rows,
      recent,
    });
  })
);

router.get(
  '/students',
  asyncHandler(async (_req, res) => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const students = await User.find({ role: { $ne: 'admin' } })
      .select('name email avatar createdAt')
      .sort({ name: 1 });

    const stats = await taskStatsFor(
      students.map((student) => student._id),
      startOfToday
    );

    const items = students.map((student) => {
      const counts = stats.get(student.id) || {
        total: 0,
        done: 0,
        pending: 0,
        overdue: 0,
      };
      return {
        id: student.id,
        name: student.name,
        email: student.email,
        avatar: student.avatar,
        createdAt: student.createdAt,
        ...counts,
        completion: counts.total
          ? Math.round((counts.done / counts.total) * 100)
          : 0,
      };
    });

    res.json({ items });
  })
);

router.get(
  '/students/:id/tasks',
  asyncHandler(async (req, res) => {
    const student = await User.findOne({
      _id: req.params.id,
      role: { $ne: 'admin' },
    }).select('name email avatar');
    assert(student, 404, 'Mahasiswa tidak ditemukan.');

    const items = await Task.find({ user: student._id })
      .populate('course', 'name color')
      .sort({ pinned: -1, status: 1, dueDate: 1 });

    res.json({ student, items });
  })
);

export default router;
