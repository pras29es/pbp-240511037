import { Course } from '../models.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function assert(condition, status, message) {
  if (!condition) throw new HttpError(status, message);
}

export function asyncHandler(fn) {
  return function handler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function ownCourse(userId, courseId) {
  if (!courseId) return null;
  try {
    const course = await Course.findOne({ _id: courseId, user: userId });
    return course ? course._id : null;
  } catch {
    return null;
  }
}
