// The page works without this file. It only adds: the current-section mark, pausing the video, and the glide out of the first screen.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

// mark the section being read in the bar
const links = $$('.bar a:not(.home)'), sections = links.map(a => $(a.getAttribute('href')));
function mark() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const now = atEnd ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .4);
  links.forEach((a, i) => { a.classList.toggle('now', i === now); i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
mark();

// the hero video runs only while it is on screen, and never for people who ask for less motion
const video = $('.hero video'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (calm) { video.autoplay = false; video.pause(); }
else new IntersectionObserver(([e]) => e.isIntersecting ? video.play().catch(() => {}) : video.pause()).observe(video);

// The first scroll down from the hero glides to the projects. After that the page scrolls normally, because
// the sections are taller than the screen and jumping between them would skip text.
// It waits until the whole hero has been in view, so small phones never lose the last menu items.
const hero = $('.hero');
let gliding = false;
const ready = () => !calm && (visualViewport?.scale ?? 1) === 1 && scrollY < hero.offsetHeight - 4 && hero.getBoundingClientRect().bottom <= innerHeight + 10;

function glide() {
  if (gliding) return;
  gliding = true;
  const start = performance.now();
  let lastWheel = start;
  const stop = () => { clearInterval(timer); removeEventListener('wheel', hold); gliding = false; };
  // swallow the rest of the same swipe, so it does not carry on past the Projects heading; scrolling up cancels
  const hold = e => { if (e.deltaY < 0) return stop(); lastWheel = performance.now(); if (e.cancelable) e.preventDefault(); };
  const timer = setInterval(() => {
    const now = performance.now(), there = Math.abs(scrollY - hero.offsetHeight) < 3;
    if (there && now - lastWheel > 90 || now - start > 1300) stop();
  }, 40);
  addEventListener('wheel', hold, { passive: false });
  scrollTo({ top: hero.offsetHeight, behavior: 'smooth' });
}

// mouse wheel and trackpad
hero.addEventListener('wheel', e => {
  if (gliding || !e.cancelable || e.ctrlKey || e.deltaY <= Math.abs(e.deltaX) || !ready()) return;
  e.preventDefault();
  glide();
}, { passive: false });

// keyboard
addEventListener('keydown', e => {
  if (!['ArrowDown', 'PageDown', ' '].includes(e.key) || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || !ready()) return;
  e.preventDefault();
  glide();
});

// touch: let the swipe finish on its own, then carry on to the projects
let swipe = null, touching = false, idle;
function settle() {
  clearTimeout(idle);
  if (!swipe || touching) return;
  idle = setTimeout(() => {
    const go = swipe.ready && scrollY > swipe.y + 8 && scrollY < hero.offsetHeight - 4;
    swipe = null;
    if (go) glide();
  }, 110);
}
addEventListener('touchstart', () => { touching = true; swipe = { y: scrollY, ready: ready() }; }, { passive: true });
for (const end of ['touchend', 'touchcancel']) addEventListener(end, e => { touching = e.touches.length > 0; settle(); }, { passive: true });
addEventListener('scroll', settle, { passive: true });
