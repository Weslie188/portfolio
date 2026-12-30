// Menu, wavy page transition and keyboard behaviour follow github.com/Aiosssss/porto-persona3.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mod = (n, m) => ((n % m) + m) % m;

/* ================= CONTENT: edit here ================= */
const options = [
  { name: 'PROJECT', rotation: -20, zIndex: 1, x: -40, y: 25, size: '5.15rem', sx: 1.07, sy: 3.35 },
  { name: 'SKILLS', rotation: -12, zIndex: 2, x: -65, y: 30, size: '4.55rem', sx: .96, sy: 3.05 },
  { name: 'ABOUT', rotation: -4, zIndex: 3, x: -80, y: 35, size: '4.85rem', sx: 1.02, sy: 3.25 },
  { name: 'CONTACT', rotation: 5, zIndex: 4, x: -85, y: 40, size: '4.65rem', sx: 1.04, sy: 3.2 }
];

const projects = [
  { title: 'Hate Speech Detection', sub: 'Hybrid IndoBERT-GAT, undergraduate thesis', tag: 'THESIS 2026', tools: ['Python', 'IndoBERT', 'GAT', 'FastAPI'],
    url: 'https://github.com/Weslie188/hate-speech-indobert-gat',
    text: 'A hybrid IndoBERT-GAT model (macro-F1 0.79) and a FastAPI web app that analyzes whole X conversations and streams live progress to the browser. Paper accepted in INTI Nusa Mandiri Journal (Sinta 3).' },
  { title: 'Choir Voice Classification', sub: 'Soprano, alto, tenor, or bass from audio', tag: '2026', tools: ['Python', 'TensorFlow', 'MFCC'],
    url: 'https://github.com/Weslie188/satb-voice-classification',
    text: 'Classifies singers as soprano, alto, tenor, or bass from 157 recordings, using audio cleaning, segmentation, MFCC features, and a CRNN with attention.' },
  { title: 'Air Pollution Forecasting', sub: 'Jakarta air quality index, Arkavidia ITB', tag: 'ARKAVIDIA ITB 2026', tools: ['Python', 'TensorFlow', 'LSTM'],
    url: 'https://github.com/Weslie188/jakarta-air-quality-forecasting',
    text: "An LSTM model that forecasts Jakarta's air quality index (ISPU) from air quality, weather, and environmental time-series data, to support early pollution warnings." },
  { title: 'Ulas.in', sub: 'Restaurant review insights for small businesses', tag: '2025', tools: ['Python', 'IndoBERT', 'LLM'],
    url: 'https://github.com/Weslie188/ulasin-sentiment-analysis',
    text: 'Analyzes restaurant reviews with IndoBERT and an LLM, summarizes what customers like and complain about, and recommends what to fix, so small business owners can improve their service.' },
  { title: 'Churn Prediction', sub: 'Tree-based models and stacking for telecom', tag: 'PUBLISHED IN IJAAS 2026', tools: ['Python', 'XGBoost', 'LightGBM', 'CatBoost', 'SMOTE'],
    url: 'https://github.com/Weslie188/telecom-churn-prediction',
    paper: 'https://doi.org/10.11591/ijaas.v15.i4.pp1621-1630',
    text: 'Compares five tree-based models and stacking to predict telecom churn, with feature engineering and SMOTE to handle class imbalance. XGBoost performed best with a ROC-AUC of 0.85.' }
];

const skills = [
  { tab: 'ML & AI', title: 'MACHINE LEARNING & AI', rows: [['Tabular', 'XGBoost · LightGBM · CatBoost'], ['NLP', 'IndoBERT · LLM'], ['Deep learning', 'TensorFlow · LSTM'], ['Vision', 'CLIP · MediaPipe · OpenCV'], ['Audio', 'librosa · MFCC'], ['Analysis', 'A/B Testing · K-Means']] },
  { tab: 'BACKEND', title: 'LANGUAGES & BACKEND', rows: [['Language', 'Python'], ['Data', 'Pandas · NumPy · Scikit-learn'], ['Database', 'PostgreSQL · BigQuery'], ['API', 'REST API · FastAPI']] },
  { tab: 'DATA & VIZ', title: 'VISUALIZATION & DATA COLLECTION', rows: [['Dashboards', 'Metabase · Tableau'], ['Charts', 'Matplotlib · Seaborn'], ['Web scraping', 'Selenium · BeautifulSoup']] },
  { tab: 'LANGUAGES', title: 'LANGUAGE PROFICIENCY', rows: [['Bahasa Indonesia', 'Native'], ['English', 'Professional working proficiency']] }
];

/* Photos: put the files in assets/foto/ and list them as { src: 'assets/foto/bareksa-1.jpg', caption: 'Product team' }.
   An entry without photos simply shows its text. */
const experience = [
  { place: 'PT Bareksa Marketplace Indonesia', role: 'Data Scientist Intern', date: 'Jun 2026 – Dec 2026', photos: [],
    points: ['<b>Customer models:</b> mutual fund propensity and product recommendation. In an A/B test, the propensity model brought 3x as many conversions as RFM targeting.',
      '<b>Risk:</b> a credit scorecard for trading limits and a KYC deepfake detection prototype.',
      '<b>Social listening:</b> led the Marketing project across X, Instagram, Threads, TikTok, and YouTube. <a target="_blank" rel="noopener" href="https://github.com/Weslie188/social-media-scrapers">Open files</a>',
      "<b>Dashboards:</b> Metabase on BigQuery, cutting the investment team's manual checks by about 40%."] },
  { place: 'Bluestock Fintech', role: 'Data Analyst Intern, remote', date: 'Jul 2026 – Aug 2026', photos: [],
    points: ['Analyzed stock market and financial data for an investing platform with 500K+ active users.',
      'Shared findings with the team building features for retail investors.'] },
  { place: 'Himpunan Mahasiswa Data Sains', role: 'Research & Development', date: 'Oct 2024 – Aug 2025', photos: [],
    points: ['Organized 2 data science seminars with 30+ participants and ran 2 research initiatives.',
      'Worked with lecturers on 3 research projects, from data collection to the reports.'] }
];

/* ================= SOUND: template files, or a synthesised blip if one is missing ================= */
const clips = Object.fromEntries([['nav', 'navigation.wav', .6], ['close', 'close-menu.mp3', .75], ['enter', 'menu-utama.mp3', .95]].map(([k, f, vol]) => {
  const a = new Audio('sfx/' + f); a.preload = 'auto'; a.volume = vol; return [k, a];
}));
clips.open = clips.nav;
let ac;
function sfx(kind) {
  if (!navigator.userActivation?.hasBeenActive) return;
  const clip = clips[kind];
  if (!clip.error && clip.readyState > 1) { clip.currentTime = 0; return clip.play().catch(() => {}); }
  if (kind === 'enter') return;
  ac ??= new AudioContext();
  const [from, to, len, vol, air] = { nav: [1250, 1750, .05, .07, 0], open: [420, 1700, .2, .07, .1], close: [1300, 260, .2, .07, .08] }[kind];
  const t = ac.currentTime, osc = ac.createOscillator(), gain = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + len);
  osc.connect(gain).connect(ac.destination);
  osc.start(t); osc.stop(t + len);
  if (!air) return;
  const buf = ac.createBuffer(1, ac.sampleRate * .45, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) ** 2;
  const src = ac.createBufferSource(), band = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; band.type = 'bandpass'; band.Q.value = .8; g.gain.value = air;
  band.frequency.setValueAtTime(kind === 'open' ? 500 : 3200, t);
  band.frequency.exponentialRampToValueAtTime(kind === 'open' ? 3600 : 400, t + .45);
  src.connect(band).connect(g).connect(ac.destination); src.start(t);
}

/* ================= BACKGROUND VIDEOS: a drawn scene shows if one is missing ================= */
const [loop, intro] = $$('.scene-sea video');
let looping = false;
function load(v) {
  if (v.src) return v;
  const scene = v.closest('.scene');
  v.onloadeddata = () => scene.classList.add('has-video');
  v.addEventListener('error', () => scene.classList.add('no-video'));
  v.preload = 'auto'; v.src = v.dataset.src;
  return v;
}
const play = v => { load(v); if (!calm) return v.play().catch(() => {}); };
const film = page => $(`#${page}-page .scene video`);
const home = on => { const v = looping ? loop : intro; on ? play(v) : v.pause(); };
function toLoop() {
  if (looping) return;
  looping = true;
  Promise.resolve(play(loop)).then(() => intro.classList.add('gone'));
}
intro.onended = toLoop;
intro.ontimeupdate = () => { if (intro.currentTime > intro.duration * .4) load(loop); if (intro.currentTime >= intro.duration - .08) toLoop(); };

/* ================= MAIN MENU ================= */
const menu = $('#menu'), list = $('#options-list');
const inner = 'M24.853754 93.31573 135.14625 49.684266 114.14751 97.331142Z', outer = 'M12.7428765 95.50088 144.25712 47.499123 116.75625 95.465764Z';
let picked = 0;

list.innerHTML = options.map((o, i) => {
  const at = `translate(-60,-9) rotate(8,0,100) scale(${(o.name.length * .52 + 1.6) * o.sx},${o.sy})`;
  const text = c => `<text x="150" y="122" class="option-text ${c}" style="font-size:${o.size}">${o.name}</text>`;
  return `<div class="option-item" style="z-index:${o.zIndex}">
    <button class="option-hitbox" type="button" aria-label="${o.name}"></button>
    <svg width="950" height="200" class="option-svg" aria-hidden="true" style="transform:translate(${o.x}px,${o.y}px) rotate(${o.rotation}deg)">
      <defs><mask id="cut-${i}" maskUnits="userSpaceOnUse" x="-100" y="-150" width="1150" height="500"><g transform="${at}" transform-origin="left center"><path fill="#fff" d="${inner}"/><path class="pulse-anim" transform-origin="52 100" fill="#fff" d="${outer}"/></g></mask></defs>
      <g class="selector-group" transform="${at}" transform-origin="left center"><path class="fill-pink pulse-anim" transform-origin="52 100" d="${outer}"/><path class="fill-fg" d="${inner}"/></g>
      ${text(`fill-button-${(i + 2) % 3 + 1}`)}
      <g class="masked-red-group" mask="url(#cut-${i})">${text('fill-red')}</g>
    </svg></div>`;
}).join('');
const items = $$('.option-item', list), names = options.map(o => o.name.toLowerCase());

function pick(i, quiet) {
  if (i === picked && !quiet) return;
  picked = i;
  items.forEach((el, n) => el.classList.toggle('selected', n === i));
  $('#side-number').textContent = String(i + 1).padStart(2, '0');
  if (!quiet) { sfx('nav'); load(film(names[i])); }
}
items.forEach((el, i) => {
  const b = $('button', el);
  b.onmouseenter = () => pick(i);
  b.onfocus = () => pick(i);
  b.onclick = e => { pick(i); clicked = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : null; go(i); };
});
pick(0, true);

/* ================= WAVY PAGE TRANSITION ================= */
function wavy(cx, cy, r, w1, a1, w2, a2, phase, sx, sy) {
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const t = i / 72 * 2 * Math.PI, k = Math.max(r, 0) * (1 + a1 * Math.sin(w1 * t + phase) + a2 * Math.cos(w2 * t + phase * 1.6));
    pts.push(`${(cx + k * Math.cos(t) * sx).toFixed(1)}px ${(cy + k * Math.sin(t) * sy).toFixed(1)}px`);
  }
  return `polygon(${pts})`;
}
const reach = o => Math.hypot(Math.max(o.x, innerWidth - o.x), Math.max(o.y, innerHeight - o.y)) * 1.85;
const middle = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

function reveal(el, o, done) {
  const R = reach(o), at = (dx, dy, k, a1, a2, p, sx, sy, offset) => ({ clipPath: wavy(o.x + dx, o.y + dy, R * k, 7, a1, 14, a2, p, sx, sy), offset });
  el.classList.add('circle-transitioning');
  const a = el.animate([at(0, 0, 0, .085, .035, 0, 1.25, 1.05, 0), at(22, -12, .45, .09, .035, 1.2, 1.25, 1.05, .38), at(10, -5, .85, .075, .025, 2.2, 1.2, 1.05, .7), at(0, 0, 1, .05, .015, 3.4, 1.15, 1.02, 1)],
    { duration: calm ? 0 : 520, easing: 'cubic-bezier(.2,1,.35,1)', fill: 'forwards' });
  a.onfinish = () => { el.classList.replace('circle-transitioning', 'active'); a.cancel(); done?.(); };
}
function conceal(el, o, done) {
  const R = reach(o), at = (dx, dy, k, a1, a2, p, offset) => ({ clipPath: wavy(o.x + dx, o.y + dy, R * k, 9, a1, 18, a2, p, 1.15, 1.25), offset });
  el.classList.replace('active', 'circle-transitioning');
  const a = el.animate([at(0, 0, 1, .07, .025, 0, 0), at(-20, -12, .8, .08, .03, 1, .32), at(-28, -18, .42, .085, .03, 2, .65), at(0, 0, 0, .08, .025, 3, 1)],
    { duration: calm ? 0 : 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  a.onfinish = () => { el.classList.remove('circle-transitioning'); a.cancel(); done?.(); };
}

/* ================= PAGES: the address (#project ...) decides what is open ================= */
let open = null, busy = false, clicked = null, entered = false, leaving = false;

function go(i) { if (!busy && !open) { sfx('open'); entered = true; location.hash = names[i]; } }
function back() {
  if (leaving || !names.includes(location.hash.slice(1))) return;
  leaving = true;
  sfx('close');
  if (entered) history.back(); else { history.replaceState(null, '', location.pathname + location.search); leaving = false; sync(); }
}
function sync() {
  if (busy) return;
  const want = names.find(n => n === location.hash.slice(1)) || null;
  if (want === open) return;
  busy = true;
  if (viewer.open) viewer.close();
  if (open) {
    const el = $(`#${open}-page`), i = names.indexOf(open);
    menu.classList.remove('covered'); menu.inert = false; home(true);
    conceal(el, middle($('[data-back]', el)), () => {
      const v = film(open); v.pause(); v.currentTime = 0; open = null; busy = false; entered = false;
      if (names.includes(location.hash.slice(1))) sync(); else $('button', items[i]).focus({ preventScroll: true });
    });
  } else {
    const i = names.indexOf(want), el = $(`#${want}-page`);
    pick(i, true);
    prepare[want]?.();
    menu.inert = true; home(false);
    play(film(want));
    reveal(el, clicked || middle($('.option-text', items[i])), () => { open = want; busy = false; menu.classList.add('covered'); sync(); });
    clicked = null;
  }
}
addEventListener('hashchange', () => { leaving = false; sync(); });
$$('[data-back]').forEach(b => b.onclick = back);

/* ================= PROJECT: picking one shows its detail beside the list ================= */
let card = 0;
$('#slink-cards-container').innerHTML = projects.map((p, i) => `<li>
  <button class="slink-card" type="button" style="--card-idx:${i};animation-delay:${i * 50 + 90}ms"><span class="card-unified-row"><span class="card-numeral-box"><span class="card-numeral-text">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i]}</span></span>
  <span class="card-main-body"><span class="card-title-text">${p.title}</span><span class="card-subtitle-text">${p.sub}</span><span class="card-red-accent"></span></span></span></button>
  <article class="slink-detail"><h3>${p.title}</h3><p class="meta">${p.tag}</p><p>${p.text}</p><ul>${p.tools.map(t => `<li>${t}</li>`).join('')}</ul>${p.url ? `<a target="_blank" rel="noopener" href="${p.url}">Open files</a>` : ''}${p.paper ? ` <a target="_blank" rel="noopener" href="${p.paper}">Read paper</a>` : ''}</article></li>`).join('');
const cards = $$('.slink-card');
function pickCard(i, quiet) {
  if (i === card && !quiet) return;
  card = i;
  cards.forEach((c, n) => { c.classList.toggle('active', n === i); c.parentElement.classList.toggle('on', n === i); c.setAttribute('aria-expanded', n === i); });
  $('#project-page').classList.toggle('no-link', !projects[i].url);
  if (!quiet) sfx('nav');
}
cards.forEach((c, i) => c.onclick = c.onfocus = () => pickCard(i));
const openFiles = () => $('a', cards[card].parentElement)?.click();
$('#slink-confirm-btn').onclick = openFiles;

/* ================= EXPERIENCE: click an entry to expand it and deal out its photos ================= */
const fan = $('#fan'), viewer = $('#viewer');
const shots = (e, most) => e.photos.slice(0, most).map((p, n) => `<button class="shot" type="button" data-n="${n}" style="--n:${n}" aria-label="Enlarge photo: ${p.caption}"><img src="${p.src}" alt="${p.caption}" loading="lazy"><span>${p.caption}</span>${n === most - 1 && e.photos.length > most ? `<b>+${e.photos.length - most}</b>` : ''}</button>`).join('');
$('.exp').innerHTML = experience.map((e, i) => `<li><button class="exp-head" type="button" aria-expanded="false"><strong>${e.place}</strong><small>${e.role}, ${e.date}</small></button>
  <div class="exp-body"><div><ul>${e.points.map(p => `<li>${p}</li>`).join('')}</ul><div class="strip" data-entry="${i}">${shots(e, 99)}</div></div></div></li>`).join('');
const heads = $$('.exp-head');
let entry = -1, photo = 0;
function expand(i, quiet) {
  entry = i;
  heads.forEach((h, n) => { h.setAttribute('aria-expanded', n === i); h.parentElement.classList.toggle('on', n === i); $('.exp-body', h.parentElement).inert = n !== i; });
  const e = experience[i];
  fan.dataset.count = e ? Math.min(e.photos.length, 3) : 0;
  fan.innerHTML = e ? shots(e, 3) : '';
  if (!quiet) sfx('nav');
}
heads.forEach((h, i) => h.onclick = () => expand(i === entry ? -1 : i));
function view(n) {
  const all = experience[entry].photos;
  photo = mod(n, all.length);
  $('img', viewer).src = all[photo].src;
  $('img', viewer).alt = $('p', viewer).textContent = all[photo].caption;
  viewer.classList.toggle('single', all.length < 2);
  if (!viewer.open) viewer.showModal();
  sfx('nav');
}
$('#about-page').addEventListener('click', e => { const s = e.target.closest('.shot'); if (s) view(+s.dataset.n); });
viewer.onclick = e => { const d = e.target.dataset.photo; if (e.target === viewer || d === '0') viewer.close(); else if (d) view(photo + +d); };

/* ================= TABS: skills and about ================= */
function tabs(page, labels, show) {
  const el = $(`#${page}-page`), nav = $('.p3r-skill-tabs', el);
  let now = 0;
  nav.innerHTML = labels.map((l, i) => `<button class="p3r-skill-tab" type="button" role="tab"><span class="p3r-tab-tag">0${i + 1}</span><span class="p3r-tab-label">${l}</span></button>`).join('');
  const set = (i, quiet) => {
    now = mod(i, labels.length);
    $$('button', nav).forEach((b, n) => { b.classList.toggle('active', n === now); b.setAttribute('aria-selected', n === now); });
    show(now);
    if (!quiet) sfx('nav');
  };
  $$('button', nav).forEach((b, i) => b.onclick = () => { if (i !== now) set(i); });
  $$('[data-step]', el).forEach(b => b.onclick = () => set(now + +b.dataset.step));
  set(0, true);
  return { step: d => set(now + d), reset: () => set(0, true) };
}
const about = $$('.p3r-about-card');
const tabbed = {
  skills: tabs('skills', skills.map(s => s.tab), i => {
    const s = skills[i];
    $('#skills-panel').innerHTML = `<div class="p3r-skill-group-header"><h3 class="p3r-group-title">${s.title}</h3><div class="p3r-group-line"></div></div>
      <ul class="p3r-skill-rows-list">${s.rows.map(([k, v], n) => `<li class="p3r-stat-row" style="animation-delay:${n * .06}s"><span class="p3r-stat-name-col">${k}</span><span class="p3r-stat-value">${v}</span></li>`).join('')}</ul>`;
  }),
  about: tabs('about', ['PROFILE', 'EXPERIENCE', 'EDUCATION'], i => { about.forEach((c, n) => { c.hidden = n !== i; c.scrollTop = 0; }); fan.hidden = i !== 1; if (i === 1) expand(-1, true); })
};

/* ================= CONTACT ================= */
const mails = $$('a.p3r-mail-row');
let mail = 0;
function pickMail(i, quiet) {
  if (i === mail && !quiet) return;
  mail = i;
  mails.forEach((m, n) => m.classList.toggle('active', n === i));
  if (!quiet) sfx('nav');
}
mails.forEach((m, i) => m.onmouseenter = m.onfocus = () => pickMail(i));

const prepare = { project: () => pickCard(0, true), skills: () => tabbed.skills.reset(), about: () => tabbed.about.reset(), contact: () => pickMail(0, true) };

/* ================= KEYBOARD ================= */
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !started) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const dy = { ArrowDown: 1, s: 1, ArrowUp: -1, w: -1 }[k], dx = { ArrowRight: 1, e: 1, ArrowLeft: -1, q: -1 }[k];
  if (viewer.open) { if (dx) view(photo + dx); return; } // Escape closes the photo by itself
  if (k === 'Escape') { e.preventDefault(); return back(); }
  if (busy) return;
  const step = (els, i, set) => { e.preventDefault(); const n = mod(i + dy, els.length); set(n); (els[n].querySelector('button') || els[n]).focus({ preventScroll: true }); };
  if (dy) {
    if (!open) return step(items, picked, pick);
    if (open === 'project') return step(cards, card, pickCard);
    if (open === 'contact') return step(mails, mail, pickMail);
    if (open === 'about' && !$('.exp').hidden) { step(heads, entry < 0 && dy < 0 ? 0 : entry, i => expand(i)); return heads[entry].parentElement.scrollIntoView({ block: 'nearest' }); }
    const box = open === 'about' ? about.find(c => !c.hidden) : $('#skills-panel');
    e.preventDefault();
    return box.scrollBy({ top: dy * 90, behavior: calm ? 'auto' : 'smooth' });
  }
  if (dx && tabbed[open]) { e.preventDefault(); return tabbed[open].step(dx); }
  // a focused button or link handles Enter by itself
  if (k === 'Enter' && !document.activeElement.matches('button,a')) {
    if (!open) go(picked); else if (open === 'project') openFiles(); else if (open === 'contact') mails[mail].click();
  }
});

/* ================= LOADING AND ENTRY ================= */
let started = false;
(async () => {
  const screen = $('#loading-screen'), deep = names.includes(location.hash.slice(1));
  const enter = () => { started = true; menu.classList.add('entered'); $('.menu-column').classList.add('menu-entered'); $('.menu-profile-header').classList.add('menu-entered'); };
  if (deep) { looping = true; intro.classList.add('gone'); screen.remove(); enter(); return sync(); }
  load(intro);
  let goal = 55, now = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  Promise.race([Promise.allSettled([document.fonts.ready, new Promise(r => { intro.oncanplay = intro.onerror = r; })]), wait(2500)]).then(() => goal = 100);
  await new Promise(done => (function tick() {
    if (now < goal) now = Math.min(goal, now + Math.max(1, Math.ceil((goal - now) * .2)));
    $('#loading-bar').style.width = $('#loading-percent').textContent = now + '%';
    screen.setAttribute('aria-valuenow', now);
    now < 100 ? requestAnimationFrame(tick) : done();
  })());
  await wait(120);
  screen.classList.add('dismissed');
  enter();
  home(true);
  // browsers only allow sound after a key or click, so the opening sound waits briefly for one
  const until = Date.now() + 2500, hello = () => { ['pointerdown', 'keydown'].forEach(e => removeEventListener(e, hello)); if (Date.now() < until) sfx('enter'); };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, hello));
  await wait(450);
  screen.remove();
  load(film(names[picked]));
})();
document.fonts.load('900 10px "Rodin Pro Bold"').then(f => f.length && document.documentElement.classList.add('rodin')).catch(() => {});
