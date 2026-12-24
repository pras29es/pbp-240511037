import mongoose from 'mongoose';

const { Schema } = mongoose;

const jsonOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform(_doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.passwordHash;
      if (!ret.role) ret.role = 'mahasiswa';
      return ret;
    },
  },
};

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 150,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['mahasiswa', 'admin'],
      default: 'mahasiswa',
      index: true,
    },
    avatar: { type: String, default: null },
  },
  jsonOptions
);

const courseSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    sks: { type: Number, min: 1, max: 6, default: 3 },
    semester: { type: Number, min: 1, max: 14, default: 1 },
    color: {
      type: String,
      enum: ['biru', 'ungu', 'hijau', 'oranye', 'teal'],
      default: 'biru',
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
  },
  jsonOptions
);

const taskSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    dueDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ['belum', 'proses', 'selesai'],
      default: 'belum',
      index: true,
    },
    pinned: { type: Boolean, default: false, index: true },
  },
  jsonOptions
);

const materialSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    originalName: { type: String, required: true, maxlength: 200 },
    storedName: { type: String, required: true },
    fileExt: { type: String, required: true, maxlength: 8 },
    fileSize: { type: Number, default: 0, min: 0 },
    pinned: { type: Boolean, default: false, index: true },
  },
  jsonOptions
);

const scheduleSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    day: { type: Number, required: true, min: 1, max: 7, index: true },
    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    room: { type: String, default: '', trim: true, maxlength: 60 },
  },
  jsonOptions
);

const noteSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    body: { type: String, default: '' },
  },
  jsonOptions
);

const documentationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 600 },
    mediaType: { type: String, enum: ['foto', 'video'], required: true, index: true },
    originalName: { type: String, required: true, maxlength: 200 },
    storedName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, default: 0, min: 0 },
    capturedAt: { type: Date, default: null },
  },
  jsonOptions
);

const postSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Post', default: null, index: true },
    title: { type: String, default: null, trim: true, maxlength: 160 },
    body: { type: String, required: true, trim: true },
  },
  jsonOptions
);

export const User = mongoose.model('User', userSchema);
export const Course = mongoose.model('Course', courseSchema);
export const Task = mongoose.model('Task', taskSchema);
export const Material = mongoose.model('Material', materialSchema);
export const Schedule = mongoose.model('Schedule', scheduleSchema);
export const Note = mongoose.model('Note', noteSchema);
export const Post = mongoose.model('Post', postSchema);
export const Documentation = mongoose.model('Documentation', documentationSchema);
