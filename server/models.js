import mongoose from 'mongoose';
const model = (name, fields, index, opts) => {
  const s = new mongoose.Schema(fields);
  if (index) s.index(index, opts);
  return mongoose.models[name] || mongoose.model(name, s);
};
export const Student = model('Student', { scholarNo: { type: String, unique: true }, passwordHash: String, name: String, rollNo: String, semester: String, mustChange: Boolean });
export const Attendance = model('Attendance', { scholarNo: String, date: String, subject: String, status: { type: String, enum: ['Present', 'Absent', 'Cancelled'] } }, { scholarNo: 1, date: 1, subject: 1 }, { unique: true });
export const Timetable = model('Timetable', { section: String, day: String, subject: String, start: String });
export const Holiday = model('Holiday', { date: String, description: String });
export const Material = model('Material', { group: String, subject: String, folder: String, name: String, url: String }, { group: 1, subject: 1 });
let conn;
export const connect = () => (conn ||= mongoose.connect(process.env.MONGODB_URI).catch(e => { conn = null; throw e; }));
