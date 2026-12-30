# NITBFreshers (MERN), phase 1
Done: login, logout, password change, attendance, study material list.
Not yet: PYQs, admin panel, uploads, chat, feedback, notices, password reset, announcements, maintenance/ban/access controls, event logs, login rate limiting.

1. npm install
2. Copy .env.example to .env and fill it (JWT_SECRET: a long random string; Blob store must be Public).
3. phpMyAdmin > database > Export > JSON. Save as data/db.json (never commit it). Run: npm run import:db
4. Copy study_material into this folder. Run: npm run import:files
5. Push to GitHub, import in Vercel (Vite preset), add MONGODB_URI and JWT_SECRET.
Local testing: npx vercel dev
Note: study file links are public to anyone who has the link.
