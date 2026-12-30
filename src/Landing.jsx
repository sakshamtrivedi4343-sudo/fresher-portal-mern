import { useEffect, useRef, useState } from 'react';
import './landing.css';

const lines = [
  ['#ffc233', 80, [['Announcements', 'सूचनाएँ', '#announcements', 80], ['B.Tech new scheme', 'बी.टेक नई योजना', '/scheme.pdf', 375], ['Syllabus', 'पाठ्यक्रम', '/syllabus.pdf', 670]]],
  ['#7bdcb0', 215, [['Institute website', 'संस्थान की वेबसाइट', 'https://www.manit.ac.in', 80], ['About', 'परिचय', '#about', 375], ['Team', 'टीम', '#team', 670]]],
  ['#ff93bd', 350, [['Your batch', 'अपना बैच', '#batch', 310], ['Get the Android app', 'एंड्रॉइड ऐप', '#app', 550]]],
];
const locked = [['Notes', 'नोट्स', 95], ['PYQs', 'पिछले प्रश्नपत्र', 215], ['Book picks', 'किताबें', 335]];
const Hi = ({ children }) => <small lang="hi">{children}</small>;

export default function Landing({ login }) {
  const [menu, setMenu] = useState(false);
  const root = useRef();
  useEffect(() => {
    const el = root.current;
    const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.15 });
    el.querySelectorAll('.reveal').forEach(n => seen.observe(n));
    const scroll = () => el.style.setProperty('--progress', window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
    const move = e => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.style.setProperty('--x', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      el.style.setProperty('--y', (e.clientY / window.innerHeight - 0.5).toFixed(3)); };
    addEventListener('scroll', scroll, { passive: true }); addEventListener('pointermove', move);
    scroll();
    return () => { seen.disconnect(); removeEventListener('scroll', scroll); removeEventListener('pointermove', move); };
  }, []);

  return <div className="landing" ref={root}>
    <nav><b className="logo">N</b><strong>NITB Freshers Portal</strong>
      <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</button>
      <div className={menu ? 'links open' : 'links'} onClick={() => setMenu(false)}>
        {[['Resources', 'map'], ['Announcements', 'announcements'], ['About', 'about'], ['Your Batch', 'batch'], ['Team', 'team']].map(([t, id]) => <a key={id} href={'#' + id}>{t}</a>)}
        <button className="btn coral" onClick={login}>First Year Login</button></div></nav>
    <div className="rail" aria-hidden="true"><i /></div>

    <header className="hero">
      <div className="intro reveal"><h1>Your NIT-B<br />Study<br />Companion</h1>
        <p>Everything you need for your academic journey: notes, PYQs, syllabus, lab resources and more, all in one place.</p>
        <button className="btn coral" onClick={login}>Get Started</button><a className="btn" href="#announcements">Check Announcements</a><a className="btn pink" href="#app">Get the App</a></div>
      <div className="art" id="batch"><div className="ring"><img src="/building.jpg" alt="Main building, MANIT Bhopal" /></div>
        <button className="card reveal" onClick={login}><i>🎓</i><span><b>1st Year: All Branches</b>Notes, PYQs, syllabus and resources for 1st year students.</span><em>↗</em></button>
        <a className="card yellow reveal" href="#app"><i>📖</i><span><b>2nd &amp; 3rd Year</b>Branch-specific resources for CSE and ECE.</span><em>↗</em></a></div>
      <p className="credit">Main building, MANIT Bhopal. Photo by Devansh Soni</p>
    </header>

    <div className="map reveal" id="map"><div className="board">
      <svg viewBox="0 0 1500 500" aria-hidden="true">
        {[['#ffc233', 'M80 80H740L780 120H860'], ['#7bdcb0', 'M80 215H860'], ['#ff93bd', 'M310 350H740L780 310H860'], ['#ff6b4a', 'M860 215H1260'], ['#ff6b4a', 'M1110 215L1230 95H1260'], ['#ff6b4a', 'M1110 215L1230 335H1260']].map(([c, d]) => <path key={d} d={d} stroke={c} />)}
        <rect x="838" y="85" width="44" height="265" rx="22" /></svg>
      {lines.map(([, y, stops], n) => stops.map(([en, hi, href, x]) => <a key={en} className={'stop' + (n === 2 ? ' below' : '')} style={{ left: x / 15 + '%', top: y / 5 + '%' }} href={href}><i />{en}<Hi>{hi}</Hi></a>))}
      {locked.map(([en, hi, y]) => <button key={en} className="stop lock" style={{ left: '84%', top: y / 5 + '%' }} onClick={login}><i>🔒</i>{en}<Hi>{hi}</Hi></button>)}
      <div className="flag">First Year Login<Hi>प्रथम वर्ष लॉगिन</Hi></div>
      <div className="pop"><b>First Year Login</b><p>Sign in to unlock Notes, PYQs and Book picks.</p><button onClick={login}>Log in</button></div>
      <p className="legend" style={{ left: '45%' }}>Open to everyone</p><p className="legend" style={{ left: '62%' }}>First Year Login needed</p>
    </div></div>

    {[['announcements', 'Announcements', 'No announcements yet.'], ['about', 'About', 'A student-run, unofficial initiative for students of MANIT Bhopal.'], ['team', 'Team', 'Developed by Devansh Soni. Maintained by Tanay Sharma and Shree Pandit.'], ['app', 'Coming soon', 'The Android app and 2nd and 3rd year resources are not available on this new version yet.']]
      .map(([id, title, text]) => <section key={id} id={id} className="reveal"><h2>{title}</h2><p>{text}</p></section>)}
  </div>;
}
