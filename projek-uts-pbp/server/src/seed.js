import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import {
  Course,
  Documentation,
  Material,
  Note,
  Post,
  Schedule,
  Task,
  User,
} from './models.js';
import { documentationDir, materialsDir } from './upload.js';

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, '..', '.env') });

const DEMO = {
  name: 'Rani Prameswari',
  email: 'demo@kuliahku.id',
  password: 'kuliahku123',
  role: 'mahasiswa',
};

const SECOND = {
  name: 'Aditya Nugraha',
  email: 'adit@kuliahku.id',
  password: 'kuliahku123',
  role: 'mahasiswa',
};

const ADMIN = {
  name: 'Budi Santoso',
  email: 'dosen@kuliahku.id',
  password: 'kuliahku123',
  role: 'admin',
};

const reset = process.argv.includes('--reset');

function dueIn(days, hour = 23, minute = 59) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function removeUserData(user) {
  const [oldMaterials, oldDocs] = await Promise.all([
    Material.find({ user: user._id }),
    Documentation.find({ user: user._id }),
  ]);
  await Promise.all([
    ...oldMaterials.map((item) =>
      fs.unlink(path.join(materialsDir, item.storedName)).catch(() => {})
    ),
    ...oldDocs.map((item) =>
      fs.unlink(path.join(documentationDir, item.storedName)).catch(() => {})
    ),
    Task.deleteMany({ user: user._id }),
    Material.deleteMany({ user: user._id }),
    Documentation.deleteMany({ user: user._id }),
    Schedule.deleteMany({ user: user._id }),
    Note.deleteMany({ user: user._id }),
    Post.deleteMany({ user: user._id }),
    Course.deleteMany({ user: user._id }),
  ]);
}

function documentationSvg(label, from, to) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#g)"/>
  <circle cx="980" cy="150" r="220" fill="rgba(255,255,255,0.14)"/>
  <circle cx="160" cy="660" r="280" fill="rgba(255,255,255,0.08)"/>
  <text x="90" y="420" fill="#ffffff" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="72" font-weight="700">${label}</text>
  <text x="92" y="490" fill="rgba(255,255,255,0.82)" font-family="Arial, sans-serif" font-size="34">Dokumentasi Perkuliahan</text>
</svg>`;
}

async function main() {
  await connectDB();

  const existing = await User.findOne({ email: DEMO.email });

  if (existing && !reset) {
    console.log('Akun demo sudah ada.');
    console.log(`Mahasiswa: ${DEMO.email} / ${DEMO.password}`);
    console.log(`Dosen:     ${ADMIN.email} / ${ADMIN.password}`);
    console.log('Jalankan npm run seed -- --reset untuk membuat ulang data demo.');
    await mongoose.disconnect();
    return;
  }

  const allDemoEmails = [DEMO.email, SECOND.email, ADMIN.email];
  const staleUsers = await User.find({ email: { $in: allDemoEmails } });
  for (const user of staleUsers) {
    await removeUserData(user);
    await user.deleteOne();
  }

  const passwordHash = await bcrypt.hash(DEMO.password, 12);

  const admin = await User.create({
    name: ADMIN.name,
    email: ADMIN.email,
    passwordHash,
    role: 'admin',
  });

  const user = await User.create({
    name: DEMO.name,
    email: DEMO.email,
    passwordHash,
    role: 'mahasiswa',
  });

  const second = await User.create({
    name: SECOND.name,
    email: SECOND.email,
    passwordHash,
    role: 'mahasiswa',
  });

  const secondCourses = await Course.create([
    { user: second._id, name: 'Pemrograman Web', sks: 3, semester: 4, color: 'biru', progress: 40 },
    { user: second._id, name: 'Basis Data', sks: 3, semester: 4, color: 'hijau', progress: 25 },
  ]);

  await Task.create([
    {
      user: second._id,
      course: secondCourses[0]._id,
      title: 'Tugas besar pemrograman web',
      dueDate: dueIn(2),
      status: 'proses',
    },
    {
      user: second._id,
      course: secondCourses[1]._id,
      title: 'Laporan normalisasi',
      dueDate: dueIn(-1),
      status: 'belum',
    },
    {
      user: second._id,
      course: secondCourses[0]._id,
      title: 'Latihan komponen React',
      dueDate: dueIn(6),
      status: 'belum',
    },
  ]);

  const courseSeed = [
    { key: 'basis', name: 'Basis Data', sks: 3, semester: 4, color: 'hijau', progress: 72 },
    { key: 'web', name: 'Pemrograman Web', sks: 3, semester: 4, color: 'biru', progress: 58 },
    { key: 'algo', name: 'Algoritma dan Struktur Data', sks: 3, semester: 3, color: 'oranye', progress: 44 },
    { key: 'jaringan', name: 'Jaringan Komputer', sks: 2, semester: 4, color: 'ungu', progress: 31 },
    { key: 'imk', name: 'Interaksi Manusia dan Komputer', sks: 2, semester: 3, color: 'teal', progress: 66 },
  ];

  const courses = {};
  for (const item of courseSeed) {
    const { key, ...data } = item;
    courses[key] = await Course.create({ user: user._id, ...data });
  }

  await Task.create([
    {
      user: user._id,
      course: courses.basis._id,
      title: 'Laporan praktikum basis data',
      dueDate: dueIn(1),
      status: 'proses',
      pinned: true,
    },
    {
      user: user._id,
      course: courses.web._id,
      title: 'Tugas besar pemrograman web',
      dueDate: dueIn(5),
      status: 'belum',
    },
    {
      user: user._id,
      course: courses.algo._id,
      title: 'Latihan graf dan shortest path',
      dueDate: dueIn(2),
      status: 'belum',
      pinned: true,
    },
    {
      user: user._id,
      course: courses.jaringan._id,
      title: 'Ringkasan jurnal jaringan',
      dueDate: dueIn(-1),
      status: 'belum',
    },
    {
      user: user._id,
      course: courses.imk._id,
      title: 'Wireframe aplikasi kampus',
      dueDate: dueIn(-2),
      status: 'selesai',
    },
    {
      user: user._id,
      course: courses.imk._id,
      title: 'Kuis interaksi manusia',
      dueDate: dueIn(3, 9, 30),
      status: 'belum',
    },
  ]);

  await Schedule.create([
    {
      user: user._id,
      course: courses.basis._id,
      title: 'Basis Data',
      day: 1,
      startTime: '08:00',
      endTime: '09:40',
      room: 'Ruang 3.2',
    },
    {
      user: user._id,
      course: courses.web._id,
      title: 'Pemrograman Web',
      day: 1,
      startTime: '10:00',
      endTime: '11:40',
      room: 'Lab 2',
    },
    {
      user: user._id,
      course: courses.algo._id,
      title: 'Algoritma dan Struktur Data',
      day: 2,
      startTime: '08:00',
      endTime: '09:40',
      room: 'Ruang 2.1',
    },
    {
      user: user._id,
      course: courses.jaringan._id,
      title: 'Jaringan Komputer',
      day: 3,
      startTime: '13:00',
      endTime: '14:40',
      room: 'Ruang 4.3',
    },
    {
      user: user._id,
      course: courses.basis._id,
      title: 'Basis Data',
      day: 4,
      startTime: '08:00',
      endTime: '09:40',
      room: 'Ruang 3.2',
    },
    {
      user: user._id,
      course: courses.imk._id,
      title: 'Interaksi Manusia dan Komputer',
      day: 4,
      startTime: '10:00',
      endTime: '11:40',
      room: 'Ruang 1.4',
    },
    {
      user: user._id,
      course: courses.web._id,
      title: 'Pemrograman Web',
      day: 5,
      startTime: '08:00',
      endTime: '09:40',
      room: 'Lab 2',
    },
  ]);

  const materialSeed = [
    {
      title: 'Normalisasi basis data',
      course: courses.basis._id,
      pinned: true,
      body:
        'Normalisasi adalah proses menyusun tabel agar mengurangi duplikasi data.\n\n1NF: setiap kolom berisi nilai atomik.\n2NF: tidak ada ketergantungan parsial pada kunci utama.\n3NF: tidak ada ketergantungan transitif.\n\nLatihan: pecah tabel nilai mahasiswa menjadi mahasiswa, mata kuliah, dan nilai.',
    },
    {
      title: 'Modul Express dan MongoDB',
      course: courses.web._id,
      body:
        'Express menangani routing dan middleware. Mongoose memetakan dokumen MongoDB ke model.\n\nAlur request: route, middleware autentikasi, validasi, query database, respons JSON.\n\nContoh: app.use("/api/tasks", taskRoutes).',
    },
    {
      title: 'Catatan algoritma graf',
      course: courses.algo._id,
      body:
        'Graf terdiri dari simpul dan sisi. Representasi umum: adjacency list dan adjacency matrix.\n\nBFS memakai queue dan cocok untuk jarak tanpa bobot. Dijkstra memakai priority queue untuk bobot non-negatif.\n\nKompleksitas Dijkstra dengan binary heap: O((V + E) log V).',
    },
    {
      title: 'Ringkasan jaringan OSI',
      course: courses.jaringan._id,
      body:
        'Tujuh lapisan OSI: physical, data link, network, transport, session, presentation, application.\n\nTCP berada di transport dan menyediakan koneksi andal. IP berada di network dan menangani pengalamatan.',
    },
  ];

  for (const item of materialSeed) {
    const storedName = `${crypto.randomBytes(16).toString('hex')}.txt`;
    const originalName = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    await fs.writeFile(path.join(materialsDir, storedName), item.body, 'utf8');
    await Material.create({
      user: user._id,
      course: item.course,
      title: item.title,
      originalName,
      storedName,
      fileExt: 'txt',
      fileSize: Buffer.byteLength(item.body),
      pinned: Boolean(item.pinned),
    });
  }

  const docs = [
    {
      title: 'Praktikum Basis Data',
      description: 'Foto suasana praktikum tabel normalisasi di Lab Basis Data.',
      course: courses.basis._id,
      label: 'Praktikum Basis Data',
      from: '#0f766e',
      to: '#22c55e',
    },
    {
      title: 'Workshop Pemrograman Web',
      description: 'Sesi membangun API Express bersama kelas Pemrograman Web.',
      course: courses.web._id,
      label: 'Workshop Web',
      from: '#1e3a8a',
      to: '#3b82f6',
    },
    {
      title: 'Presentasi Kelompok IMK',
      description: 'Dokumentasi presentasi prototipe aplikasi kampus.',
      course: courses.imk._id,
      label: 'Presentasi IMK',
      from: '#6d28d9',
      to: '#a78bfa',
    },
  ];

  for (const doc of docs) {
    const storedName = `${crypto.randomBytes(16).toString('hex')}.svg`;
    const svg = documentationSvg(doc.label, doc.from, doc.to);
    await fs.writeFile(path.join(documentationDir, storedName), svg, 'utf8');
    await Documentation.create({
      user: user._id,
      course: doc.course,
      title: doc.title,
      description: doc.description,
      mediaType: 'foto',
      originalName: `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`,
      storedName,
      mimeType: 'image/svg+xml',
      fileSize: Buffer.byteLength(svg),
      capturedAt: dueIn(-3),
    });
  }

  await Note.create([
    {
      user: user._id,
      course: courses.basis._id,
      title: 'Query SQL yang sering keluar',
      body:
        'SELECT mahasiswa.nama, AVG(nilai.angka) AS rata_rata\nFROM mahasiswa\nJOIN nilai ON nilai.mahasiswa_id = mahasiswa.id\nGROUP BY mahasiswa.nama\nHAVING AVG(nilai.angka) > 75;\n\nIngat urutan: SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY.',
    },
  ]);

  const thread = await Post.create({
    user: user._id,
    title: 'Cara paling cepat memahami normalisasi?',
    body:
      'Aku masih bingung membedakan 2NF dan 3NF. Ada contoh kecil yang mudah diingat?',
  });

  await Post.create([
    {
      user: user._id,
      parent: thread._id,
      body:
        'Coba mulai dari satu tabel nilai yang mencampur data mahasiswa dan mata kuliah. Pecah sampai setiap fakta hanya bergantung pada kunci utamanya.',
    },
    {
      user: second._id,
      parent: thread._id,
      body:
        '2NF soal ketergantungan parsial pada kunci gabungan. 3NF soal ketergantungan antar kolom bukan kunci.',
    },
  ]);

  await Post.create({
    user: user._id,
    title: 'Rekomendasi belajar Express',
    body:
      'Lebih baik langsung membuat CRUD kecil atau membaca dokumentasi dulu?',
  });

  console.log('Data demo siap.');
  console.log(`Mahasiswa: ${DEMO.email} / ${DEMO.password}`);
  console.log(`Mahasiswa: ${SECOND.email} / ${SECOND.password}`);
  console.log(`Dosen:     ${ADMIN.email} / ${ADMIN.password} (admin: ${admin.name})`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error('Seed gagal:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
