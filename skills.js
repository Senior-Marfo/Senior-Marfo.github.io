// The animated skills display.
{
seen.observe($('stage'));
const STEPS = {
  ux: ['Make it clear before it is built', 'I plan each screen around what your customer came to do, then choose the colour, type and spacing that guide them.', ['User flows and wireframes', 'Phone and desktop designs in Figma']],
  proto: ['Click through it first', 'A prototype behaves like the real thing, so you can try the idea and change it while changes are cheap. Press the buttons on the phone.', ['Clickable Figma screens', 'Early feedback from your customers']],
  build: ['Turn the design into working software', 'The approved design becomes a fast, real product, connected to the system that stores your orders and records.', ['Pages, databases and payments', 'Put online and ready to use']],
  qa: ['Find the problems before customers do', 'I check each feature against what we agreed, fix what fails and test it again.', ['Manual and automated tests', 'Phone, keyboard and accessibility checks']]
};
const CODE = `function AddToBasket({ item }) {\n  return (\n    <button\n      onClick={() => add(item)}>\n      Add to basket\n    </button>\n  );\n}`;
const CHECKS = ['Button fits a small phone', 'Text is easy to read', 'Works with a keyboard', 'Basket count is right'];
const scr = $('scr'), pages = [...scr.querySelectorAll('.pg')], keys = Object.keys(STEPS);
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let timers = [], step = 'ux', view = 0, tour = !motion.paused, left = 7;
const later = (ms, f) => timers.push(setTimeout(f, ms));
const show = n => {
  view = n;
  pages.forEach((p, i) => { p.classList.toggle('now', i === n); p.classList.toggle('was', i < n); });
  if (step === 'proto') [...$('side').children].forEach((c, i) => c.classList.toggle('now', i === n));
};
const play = s => {
  timers.forEach(clearTimeout); timers = []; step = s; left = 7;
  const [h, p, l] = STEPS[s], side = $('side'), still = motion.paused;
  $('stage').dataset.s = s;
  $('st').textContent = h; $('sp').textContent = p; $('sl').replaceChildren(...l.map(t => mk('li', '', t)));
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
  scr.className = 'scr'; side.replaceChildren(); scr.querySelector('.cur').classList.remove('tap');
  if (s === 'ux') {
    if (!still) { scr.classList.add('wire'); later(2400, () => scr.classList.remove('wire')); }
    [['Main colour', '#1b1d21', ''], ['Action colour', '#1d4fc4', ''], ['Clear lettering', '#fff', 'Aa'], ['Room for a thumb', '#cfd3d8', '48']].forEach(([t, c, x]) => {
      const d = mk('div', 'sw'), i = mk('i', '', x); i.style.background = c; i.style.color = '#1b1d21'; d.append(i, t); side.append(d);
    });
  } else if (s === 'proto') {
    scr.classList.add('wire'); side.append(...['Choose a product', 'Check the basket', 'Order placed'].map(t => mk('div', 'st', t)));
    if (!still) [0, 1].forEach(i => { later(900 + i * 2400, () => replay(scr.querySelector('.cur'), 'tap')); later(1800 + i * 2400, () => show(i + 1)); });
  } else if (s === 'build') {
    const c = mk('pre', 'code'); side.append(c);
    if (still) c.textContent = CODE;
    else { scr.classList.add('wire'); for (let i = 4; i < CODE.length + 4; i += 4) later(i * 22, () => { c.textContent = CODE.slice(0, i); }); later(CODE.length * 22 + 200, () => scr.classList.remove('wire')); }
  } else {
    const marks = CHECKS.map(t => { const d = mk('div', 'ck'), b = mk('b', '', 'Waiting'); d.append(b, t); side.append(d); return b; });
    const set = (b, t, c) => { b.textContent = t; b.className = c; };
    if (still) marks.forEach(b => set(b, 'Pass', 'pass'));
    else {
      scr.classList.add('bug'); later(900, () => set(marks[0], 'Fail', 'fail'));
      later(2300, () => { scr.classList.remove('bug'); set(marks[0], 'Fixed', 'pass'); });
      marks.slice(1).forEach((b, i) => later(3100 + i * 700, () => set(b, 'Pass', 'pass')));
    }
  }
  show(0);
};
const endTour = () => { tour = false; $('stage').parentElement.classList.remove('auto'); };
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { endTour(); play(b.dataset.s); }));
scr.addEventListener('click', e => {
  if (!e.target.closest('.go')) return;
  const n = (view + 1) % 3; endTour();
  if (step === 'proto') { timers.forEach(clearTimeout); scr.querySelector('.cur').classList.remove('tap'); }
  show(n); pages[n].querySelector('.go').focus({ preventScroll: true });
});
play('ux'); if (tour) $('stage').parentElement.classList.add('auto');
let started = false;
setInterval(() => {
  if (!tour || motion.paused || document.hidden || !visible.stage) return;
  if (!started) { started = true; play('ux'); replay($('stage').parentElement, 'auto'); return; }
  if (--left <= 0) play(keys[(keys.indexOf(step) + 1) % 4]);
}, 1000);
motion.changed.push(() => play(step));
}
