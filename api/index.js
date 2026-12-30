import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { connect, Student, Attendance, Timetable, Holiday, Material } from '../server/models.js';

const app = express();
app.use(express.json(), cookieParser());
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
app.use('/api', (req, res, next) => connect().then(() => next(), next));

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const START = '2025-12-22';
const section = roll => (roll.toUpperCase().includes('E') ? 'E' : roll[2]?.toUpperCase());
const profile = s => ({ scholarNo: s.scholarNo, name: s.name, rollNo: s.rollNo, semester: s.semester, mustChange: s.mustChange });

app.post('/api/login', wrap(async (req, res) => {
  const scholarNo = String(req.body.scholarNo || '').trim();
  const s = await Student.findOne({ scholarNo });
  if (!s || !(await bcrypt.compare(String(req.body.password || ''), s.passwordHash)))
    return res.status(401).json({ error: 'Wrong Scholar Number or password.' });
  const token = jwt.sign({ id: s.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('portal_auth', token, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 7 * 864e5 });
  res.json(profile(s));
}));
app.post('/api/logout', (req, res) => res.clearCookie('portal_auth').json({}));

app.use('/api', async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.cookies.portal_auth, process.env.JWT_SECRET);
    req.student = await Student.findById(id);
    if (req.student) return next();
  } catch {}
  res.status(401).json({ error: 'Please log in.' });
});
app.get('/api/me', (req, res) => res.json(profile(req.student)));
app.post('/api/password', wrap(async (req, res) => {
  const { oldPassword = '', newPassword = '' } = req.body;
  const s = req.student;
  if (!(await bcrypt.compare(String(oldPassword), s.passwordHash))) return res.status(400).json({ error: 'Current password is wrong.' });
  if (String(newPassword).length < 8 || newPassword === s.scholarNo) return res.status(400).json({ error: 'Use 8 or more characters, not your Scholar Number.' });
  s.passwordHash = await bcrypt.hash(String(newPassword), 10);
  s.mustChange = false;
  await s.save();
  res.json(profile(s));
}));
app.use('/api', (req, res, next) => req.student.mustChange ? res.status(403).json({ error: 'Change your password first.' }) : next());

app.get('/api/materials', wrap(async (req, res) => {
  res.json(await Material.find({}, '-_id group subject folder name url').sort({ group: 1, subject: 1, folder: 1, name: 1 }));
}));
app.get('/api/attendance', wrap(async (req, res) => {
  const { scholarNo, rollNo } = req.student;
  const date = String(req.query.date || today());
  const sec = section(rollNo);
  const day = new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  const [holiday, classes, subjects, logs] = await Promise.all([
    Holiday.findOne({ date }), Timetable.find({ section: sec, day }).sort({ start: 1 }),
    Timetable.distinct('subject', { section: sec }), Attendance.find({ scholarNo })]);
  const stats = subjects.map(subject => {
    const mine = logs.filter(l => l.subject === subject);
    const p = mine.filter(l => l.status === 'Present').length;
    const t = p + mine.filter(l => l.status === 'Absent').length;
    const message = !t ? 'No data' : p / t < 0.75 ? `Attend next ${3 * t - 4 * p} classes` : `Can miss ${Math.floor((4 * p - 3 * t) / 3)} classes`;
    return { subject, percent: t ? Math.round((p / t) * 1000) / 10 : 0, message };
  });
  const off = holiday?.description || (['Saturday', 'Sunday'].includes(day) ? 'Weekend' : '');
  const marked = Object.fromEntries(logs.filter(l => l.date === date).map(l => [l.subject, l.status]));
  res.json({ date, today: today(), start: START, off, classes: off ? [] : classes.map(c => c.subject), marked, stats });
}));
app.post('/api/attendance', wrap(async (req, res) => {
  const { date, subject, status } = req.body;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < START || date > today()) return res.status(400).json({ error: 'Pick a date between 22 Dec 2025 and today.' });
  if (!['Present', 'Absent', 'Cancelled'].includes(status) || typeof subject !== 'string' || !subject) return res.status(400).json({ error: 'Invalid subject or status.' });
  await Attendance.updateOne({ scholarNo: req.student.scholarNo, date, subject }, { status }, { upsert: true });
  res.json({});
}));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Server error. Try again.' }); });
export default app;
