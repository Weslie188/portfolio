const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const screens = $$('.screen');
let current = null;

/* ---------- sound effects, synthesised so there are no audio files ---------- */
let ctx, sound = true;
function blip(kind) {
  if (!sound || !navigator.userActivation?.hasBeenActive) return;
  ctx ??= new AudioContext();
  const [from, to, len] = { move: [900, 1300, .06], ok: [620, 1900, .16], back: [900, 320, .15] }[kind];
  const t = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(.09, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + len);
}
function toggleSound() {
  sound = !sound;
  const b = $('[data-sound]');
  b.setAttribute('aria-pressed', sound);
  $('span', b).textContent = sound ? 'on' : 'off';
  blip('ok');
}

/* ---------- liquid wipe: reveals `el` behind a wavy moving edge ---------- */
let wipeId = 0;
function wipe(el, fromRight, done) {
  if (still) return done();
  const id = ++wipeId, start = performance.now(), ms = 620;
  (function frame(now) {
    if (id !== wipeId) return;
    const p = Math.min(1, Math.max(0, (now - start) / ms)), ease = p * p * (3 - 2 * p);
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const y = i / 28;
      const wave = Math.sin(y * 5 + p * 5) * 9 + Math.sin(y * 13 - p * 8) * 3;
      const x = -14 + ease * 128 + wave;
      pts.push(`${(fromRight ? 100 - x : x).toFixed(1)}% ${(y * 100).toFixed(1)}%`);
    }
    const edge = fromRight ? 130 : -30;
    el.style.clipPath = `polygon(${edge}% 0%,${pts.join()},${edge}% 100%)`;
    p < 1 ? requestAnimationFrame(frame) : done();
  })(start);
}

/* ---------- navigation: the URL hash is the current screen ---------- */
function show(id) {
  const next = screens.find(s => s.id === id) || screens[0];
  if (next === current) return;
  const prev = current;
  current = next;
  for (const s of screens) {
    s.inert = s !== next;
    s.style.zIndex = s === next ? 2 : s === prev ? 1 : 0;
    s.classList.toggle('on', s === next || s === prev);
    s.style.clipPath = '';
  }
  next.scrollTop = 0;
  if (!prev) return;
  blip(next.id === 'home' ? 'back' : 'ok');
  wipe(next, next.id !== 'home', () => {
    next.style.clipPath = '';
    prev.classList.remove('on');
  });
  focusSelected();
}
addEventListener('hashchange', () => show(location.hash.slice(1)));

/* ---------- selection inside each screen ---------- */
const items = s => $$('.menu a, .projects > li > button, .tabs button, .mail a', s);
const picked = s => items(s).findIndex(e => e.classList.contains('sel'));
function select(s, i, quiet) {
  const list = items(s);
  i = (i + list.length) % list.length;
  if (i === picked(s)) return;
  list.forEach((e, n) => {
    const on = n === i;
    e.classList.toggle('sel', on);
    if (e.role === 'tab') {
      e.setAttribute('aria-selected', on);
      e.tabIndex = on ? 0 : -1;
      $$('.panel', s)[n].classList.toggle('on', on);
    } else if (e.closest('.projects')) {
      e.parentElement.classList.toggle('on', on);
      e.setAttribute('aria-expanded', on);
    }
  });
  if (!quiet) blip('move');
}
function focusSelected() {
  items(current)[picked(current)]?.focus({ preventScroll: true });
}
for (const s of screens) {
  select(s, 0, true);
  items(s).forEach((e, i) => {
    if (e.matches('a')) e.addEventListener('pointerenter', () => select(s, i));
    else e.addEventListener('click', () => select(s, i));
    if (e.role !== 'tab') e.addEventListener('focus', () => select(s, i));
  });
}

/* ---------- keyboard ---------- */
function press(key) {
  const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[key];
  if (step) {
    select(current, picked(current) + step);
    focusSelected();
  } else if (key === 'Escape' && current.id !== 'home') {
    location.hash = 'home';
  } else if (key === 'Enter') {
    const item = items(current)[picked(current)];
    (item.matches('a') ? item : $('article a', item.parentElement))?.click();
  } else if (key === 'm' || key === 'M') {
    toggleSound();
  } else return false;
  return true;
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || loading) return;
  const tabs = $('.tabs', current);
  // Tabbed screens switch with left/right, so up/down scroll the open panel.
  if (tabs && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    const top = e.key === 'ArrowUp' ? -90 : 90;
    $('.panel.on', current).scrollBy({ top });
    current.scrollBy({ top });
    return;
  }
  // Links and hint buttons already react to Enter on their own.
  if (e.key === 'Enter' && document.activeElement.closest('a, .keys, .tabs')) return;
  if (press(e.key)) e.preventDefault();
});
$$('[data-key]').forEach(b => b.addEventListener('click', () => press(b.dataset.key)));
$('[data-sound]').addEventListener('click', toggleSound);

/* ---------- decoration ---------- */
$$('.list li, .mail li').forEach(li => li.style.setProperty('--i', [...li.parentElement.children].indexOf(li)));
const rnd = (a, b) => a + Math.random() * (b - a);
function scatter(sel, n, css) {
  $$(sel).forEach(box => { for (let i = 0; i < n; i++) box.append(Object.assign(document.createElement('i'), { style: css(i) })); });
}
scatter('.bubbles', 14, () => { const w = rnd(1, 4); return `left:${rnd(35, 98)}%;width:${w}vh;height:${w}vh;animation-duration:${rnd(9, 20)}s;animation-delay:-${rnd(0, 20)}s`; });
scatter('.shards', 14, i => { const w = rnd(1, 3.4); return `--c:${['#7a35d0', '#0f8a63', '#5fe4ff'][i % 3]};left:${rnd(20, 105)}%;top:${rnd(-15, 85)}%;width:${w}vh;height:${w * 1.2}vh;animation-duration:${rnd(9, 18)}s;animation-delay:-${rnd(0, 18)}s`; });

/* ---------- loading screen ---------- */
let loading = true;
(async () => {
  show(location.hash.slice(1));
  const loader = $('#loader'), bar = $('b', loader), out = $('output', loader);
  const fonts = Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]);
  if (!still) for (let p = 0; p <= 100; p += 4) {
    bar.style.width = out.textContent = p + '%';
    await new Promise(r => setTimeout(r, 34));
  }
  await fonts;
  loading = false;
  loader.style.zIndex = 1;
  current.style.zIndex = 21;
  wipe(current, true, () => {
    current.style.clipPath = '';
    loader.remove();
    current.style.zIndex = 2;
  });
  focusSelected();
})();
