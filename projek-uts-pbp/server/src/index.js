import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { connectDB } from './db.js';
import { avatarsDir, documentationDir } from './upload.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import taskRoutes from './routes/tasks.js';
import materialRoutes from './routes/materials.js';
import scheduleRoutes from './routes/schedules.js';
import noteRoutes from './routes/notes.js';
import discussionRoutes from './routes/discussions.js';
import dashboardRoutes from './routes/dashboard.js';
import searchRoutes from './routes/search.js';
import aiRoutes from './routes/ai.js';
import documentationRoutes from './routes/documentation.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/uploads/avatars', express.static(avatarsDir, { maxAge: '1d' }));
app.use('/uploads/documentation', express.static(documentationDir, { maxAge: '1d' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'kuliahku' });
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/discussions', discussionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/documentation', documentationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', notFound);

const clientDist = path.join(here, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`[kuliahku] API berjalan di http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('[kuliahku] Gagal terhubung ke MongoDB:', error.message);
    console.error(
      '[kuliahku] Pastikan MongoDB berjalan dan MONGO_URI di server/.env benar.'
    );
    process.exit(1);
  });
