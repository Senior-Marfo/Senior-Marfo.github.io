// Shared by every page: menu, year, motion switch and entrance animation.
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const saved = () => { try { return localStorage.getItem('still') === '1'; } catch { return false; } };
const motion = { paused: reduce || saved(), changed: [] };
const replay = (el, c) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); };
const visible = {};
const seen = new IntersectionObserver(es => es.forEach(e => { visible[e.target.id] = e.isIntersecting; }), { threshold: .25 });

$('yr').textContent = new Date().getFullYear();

// The menu is a native dialog, so Escape and keyboard focus work by themselves.
$('open').addEventListener('click', () => $('menu').showModal());
$('close').addEventListener('click', () => $('menu').close());
$('menu').addEventListener('click', e => { if (e.target === $('menu')) $('menu').close(); });
addEventListener('pageshow', () => $('menu').open && $('menu').close());

// One switch stops everything that moves by itself, on every page.
const applyMotion = () => {
  document.documentElement.classList.toggle('still', motion.paused);
  if ($('pause')) $('pause').textContent = motion.paused ? 'Play animation' : 'Pause animation';
};
if ($('pause')) {
  $('pause').hidden = reduce;
  $('pause').addEventListener('click', () => {
    motion.paused = !motion.paused;
    try { localStorage.setItem('still', motion.paused ? '1' : '0'); } catch {}
    applyMotion(); motion.changed.forEach(f => f());
  });
}
applyMotion();

// Content slides into place as it arrives. It is never hidden.
const rise = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  if (!motion.paused) e.target.classList.add('on-in');
  rise.unobserve(e.target);
}), { rootMargin: '0px 0px -8%' });
document.querySelectorAll('main h2,.signs ul,.bio p,dl>div,.expect li,form').forEach(e => rise.observe(e));
document.querySelector('ol')?.classList.add('run');

// Service tiles: a soft light follows the pointer.
document.querySelectorAll('.signs article').forEach(a => a.addEventListener('pointermove', e => {
  const b = a.getBoundingClientRect();
  a.style.setProperty('--x', `${e.clientX - b.left}px`); a.style.setProperty('--y', `${e.clientY - b.top}px`);
}));
