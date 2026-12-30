import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { SUBJECTS, FOLDERS } from './subjects.js';

async function api(url, body) {
  const r = await fetch('/api/' + url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

const card = 'bg-paper text-deep rounded-3xl border-2 border-deep border-t-[14px] border-t-coral';
const input = 'w-full bg-cream text-deep border-2 border-deep rounded-xl px-4 py-2.5 outline-none';
const item = 'w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-left hover:bg-cream';
const tile = 'flex items-center gap-3 w-full p-4 bg-cream border-2 border-deep rounded-2xl text-left font-bold hover:-translate-y-0.5 transition';
const colours = ['coral', 'sun', 'mint', 'pink'];
const bg = { coral: 'bg-coral', sun: 'bg-sun', mint: 'bg-mint', pink: 'bg-pink' };
const top = { coral: 'border-t-coral', sun: 'border-t-sun', mint: 'border-t-mint', pink: 'border-t-pink' };
const paths = { book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.500v15A2.500 2.500 0 0 0 6.500 22H20v-5', folder: 'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z', file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6' };
const Icon = ({ name, className = 'w-6 h-6 shrink-0' }) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;

function AuthForm({ title, fields, url, button, done }) {
  const [error, setError] = useState('');
  const submit = e => { e.preventDefault(); api(url, Object.fromEntries(new FormData(e.target))).then(done, x => setError(x.message)); };
  return <form onSubmit={submit} className={card + ' w-full max-w-md mx-auto my-10 p-6 space-y-4'}>
    <img src="/logo.png" alt="" className="h-14 mx-auto" /><h2 className="display text-3xl text-center">{title}</h2>
    {fields.map(([name, label, type]) => <label key={name} className="block text-sm font-medium">{label}<input className={input + ' mt-1'} name={name} type={type} required /></label>)}
    {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
    <button className="w-full py-2.5 bg-coral text-deep font-bold rounded-full">{button}</button></form>;
}

function Updates() {
  const [list, setList] = useState([]);
  useEffect(() => { fetch('/announcements.json').then(r => r.json()).then(setList, () => {}); }, []);
  if (!list.length) return null;
  return <div className="mb-6 bg-deep border-l-8 border-sun rounded-2xl p-4 relative">
    <button aria-label="Close updates" className="absolute right-3 top-2 text-xl" onClick={() => setList([])}>×</button>
    <h3 className="font-bold text-sm mb-1 text-sun">Latest Updates</h3>
    <div className="text-sm flex flex-wrap gap-x-4 gap-y-1">{list.map((a, i) => <span key={i}>• {a.text} <a className="font-semibold text-sun underline" href={a.link} target="_blank" rel="noreferrer">Click here</a></span>)}</div></div>;
}

function Materials() {
  const [all, setAll] = useState([]), [group, setGroup] = useState('MT'), [subject, setSubject] = useState(''), [folder, setFolder] = useState(null), [error, setError] = useState('');
  useEffect(() => { api('materials').then(setAll, e => setError(e.message)); }, []);
  const inGroup = all.filter(m => m.group === group);
  const inSubject = inGroup.filter(m => m.subject === subject);
  const folders = [...new Set([...FOLDERS, ...inSubject.map(m => m.folder).filter(Boolean)])];
  const files = inSubject.filter(m => m.folder === (folder || ''));
  const back = () => (folder !== null ? setFolder(null) : setSubject(''));
  const subjects = [...new Set([...SUBJECTS[group], ...inGroup.map(m => m.subject)])];
  const pick = g => { setGroup(g); setSubject(''); setFolder(null); };
  return <section>
    <h2 className="text-5xl sm:text-6xl mb-2">Study Resources</h2><p className="mb-5 text-lg opacity-90">Select your group to access course materials.</p>
    <div className="flex gap-3 mb-6">{Object.keys(SUBJECTS).map(g => <button key={g} aria-pressed={group === g} onClick={() => pick(g)} className={'px-6 py-3 rounded-full border-2 font-bold ' + (group === g ? 'bg-coral border-coral text-deep' : 'border-cream')}>{g} Group</button>)}</div>
    {error && <p className="text-pink mb-4">{error}</p>}
    {!subject ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {subjects.map((s, i) => { const c = colours[i % 4]; return <button key={s} onClick={() => setSubject(s)} className={card + ' ' + top[c] + ' p-5 flex items-center gap-4 text-left hover:-translate-y-1 transition'}>
          <span className={'w-16 h-16 rounded-full border-2 border-deep flex items-center justify-center shrink-0 ' + bg[c]}><Icon name="book" /></span>
          <span><b className="display block text-2xl">{s}</b><span className="text-sm">View resources</span></span></button>; })}</div>
      : <div className={card + ' p-6'}><button onClick={back} className="mb-4 font-bold">← {folder !== null ? 'Back to folders' : 'Back to subjects'}</button>
        <h3 className="text-3xl mb-4">{subject}{folder && ' / ' + folder}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {folder === null && folders.map(f => <button key={f} className={tile} onClick={() => setFolder(f)}><Icon name="folder" />{f}</button>)}
          {files.map(f => <a key={f.url} className={tile} href={f.url} target="_blank" rel="noreferrer"><Icon name="file" />{f.name}</a>)}</div>
        {folder !== null && !files.length && <p>No files yet. They will appear here once uploaded.</p>}</div>}
  </section>;
}

function Attendance({ close }) {
  const [data, setData] = useState(), [error, setError] = useState('');
  const load = date => api('attendance' + (date ? '?date=' + date : '')).then(setData, e => setError(e.message));
  useEffect(() => { load(); }, []);
  const mark = (subject, status) => api('attendance', { date: data.date, subject, status }).then(() => load(data.date), e => setError(e.message));
  return <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
    <div role="dialog" aria-label="Attendance Tracker" className={card + ' w-full max-w-lg max-h-[85vh] overflow-y-auto p-6'}>
      <div className="flex justify-between mb-4"><h3 className="text-3xl">Attendance Tracker</h3><button aria-label="Close" className="text-2xl" onClick={close}>×</button></div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      {!data ? <p>Loading…</p> : <>
        <input aria-label="Date" type="date" className={input} value={data.date} min={data.start} max={data.today} onChange={e => e.target.value && load(e.target.value)} />
        {data.off && <p className="mt-3 text-sm">{data.off}: no classes.</p>}
        {data.classes.map((c, i) => <div key={i} className="mt-3 p-3 rounded-lg border-2 border-deep"><b className="text-sm">{c}</b>
          <div className="flex gap-2 mt-2">{[['Present', 'bg-green-600'], ['Absent', 'bg-red-600'], ['Cancelled', 'bg-slate-500']].map(([s, on]) => <button key={s} aria-pressed={data.marked[c] === s} onClick={() => mark(c, s)} className={'flex-1 py-1.5 rounded-md text-xs font-semibold ' + (data.marked[c] === s ? on + ' text-white' : 'bg-cream')}>{s}</button>)}</div></div>)}
        <h4 className="font-bold mt-5 mb-2">Overall</h4>
        {data.stats.map(s => <div key={s.subject} className="flex justify-between text-sm py-1"><span>{s.subject}</span><span className={s.percent >= 75 ? 'text-green-800' : 'text-red-700'}>{s.percent}% ({s.message})</span></div>)}</>}
    </div></div>;
}

function App() {
  const [user, setUser] = useState(), [changing, setChanging] = useState(false), [menu, setMenu] = useState(false), [attend, setAttend] = useState(false);
  useEffect(() => { api('me').then(setUser, () => setUser(null)); }, []);
  if (user === undefined) return <p className="p-6">Loading…</p>;
  const shell = 'min-h-screen';
  if (!user) {
    if (!location.search.includes('login')) { location.replace('/home.html'); return null; }
    return <div className={shell + ' p-4'}><a className="font-bold underline" href="/home.html">← Back to home</a><AuthForm title="NITBFreshers login" url="login" button="Log in" done={setUser} fields={[['scholarNo', 'Scholar Number', 'text'], ['password', 'Password', 'password']]} /></div>;
  }
  const logout = () => api('logout', {}).then(() => { setUser(null); setChanging(false); setMenu(false); });
  return <div className={shell}>
    <nav className="sticky top-0 z-50 bg-deep border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 flex justify-between items-center h-20">
        <a href="/home.html" className="flex items-center gap-3"><b className="w-12 h-12 rounded-full bg-cream text-deep grid place-items-center text-xl">N</b><span className="display text-2xl">NITB Freshers Portal</span></a>
        <div><div className="relative"><button aria-label="Profile menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className="h-12 w-12 rounded-full bg-coral text-deep font-extrabold text-lg">{user.name[0]}</button>
            {menu && <div className="absolute right-0 mt-2 w-72 bg-paper text-deep rounded-2xl border-2 border-deep shadow-xl overflow-hidden" onClick={() => setMenu(false)}>
              <div className="px-5 py-4 border-b-2 border-deep"><p className="text-sm font-bold">{user.name}</p><p className="text-xs">Scholar: {user.scholarNo}<br />Roll No: {user.rollNo}, Semester: {user.semester}</p></div>
              {!user.mustChange && <><button className={item} onClick={() => setAttend(true)}>Attendance Tracker</button><button className={item} onClick={() => setChanging(true)}>Change Password</button></>}
              <a className={item} href="https://www.manit.ac.in/" target="_blank" rel="noreferrer">Main Website</a>
              <a className={item} href="http://students.manit.ac.in/" target="_blank" rel="noreferrer">ERP Portal</a>
              <button className={item + ' text-red-700'} onClick={logout}>Sign Out</button></div>}</div></div></div></nav>
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {user.mustChange || changing
        ? <>{!user.mustChange && <button className="text-sm font-semibold" onClick={() => setChanging(false)}>← Back</button>}<AuthForm title="Change password" url="password" button="Save password" done={u => { setUser(u); setChanging(false); }} fields={[['oldPassword', 'Current password', 'password'], ['newPassword', 'New password', 'password']]} /></>
        : <><Updates /><Materials /></>}</main>
    {attend && !user.mustChange && <Attendance close={() => setAttend(false)} />}
  </div>;
}
createRoot(document.getElementById('root')).render(<App />);
