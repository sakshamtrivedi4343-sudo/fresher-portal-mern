// Reads a phpMyAdmin JSON export saved as data/db.json
import fs from 'fs';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connect, Student, Attendance, Timetable, Holiday } from '../server/models.js';
const dump = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
const rows = t => dump.find(x => x.type === 'table' && x.name === t)?.data || [];
const put = (M, key, doc) => M.updateOne(key, doc, { upsert: true });
await connect();
for (const r of rows('students')) await put(Student, { scholarNo: r.scholar_no }, { passwordHash: await bcrypt.hash(r.password.trim(), 10), name: r.name, rollNo: r.roll_no, semester: r.semester, mustChange: r.password.trim() === r.scholar_no });
for (const r of rows('attendance_logs')) await put(Attendance, { scholarNo: r.scholar_no, date: r.log_date, subject: r.subject_name }, { status: r.status });
for (const r of rows('timetable')) await put(Timetable, { section: r.section, day: r.day_of_week, subject: r.subject_name, start: r.start_time }, {});
for (const r of rows('holidays')) await put(Holiday, { date: r.holiday_date }, { description: r.description });
console.log('Imported', rows('students').length, 'students');
await mongoose.disconnect();
