// The live 3D skills display. CSS 3D for the solid scenes, one small canvas for the AI and database scenes.
{
const SKILLS = {
  ux: ['UI/UX design', 'I plan what each screen must do, then add colour, type and content in layers until it feels obvious to use.', ['User flows and wireframes', 'Phone and desktop designs in Figma']],
  proto: ['Prototyping', 'Linked screens that behave like the real product, so you can try the idea before paying to build it. Press the button on the front screen.', ['Clickable Figma screens', 'Early feedback from your customers']],
  build: ['Development', 'Every line of code puts a real part of the product in place, from the page your customer sees to the system behind it.', ['Websites, stores and web apps', 'Payments, hosting and launch']],
  qa: ['QA testing', 'I go over the product piece by piece, report what fails, fix it and check it again.', ['Manual and automated tests', 'Phone, keyboard and accessibility checks']],
  model: ['Data modelling', 'I work out what your business needs to record and how it connects, so nothing is stored twice or lost.', ['Tables, keys and relationships', 'A structure that can grow with you']],
  ai: ['AI', 'I add AI where it saves you time, such as reading a customer message and working out what they need.', ['Assistants and message sorting', 'A person stays in charge of decisions']],
  db: ['Database management', 'I keep your records quick to find, safe to change and backed up in a second place.', ['Fast searches and clean records', 'Backups and controlled access']]
};
const keys = Object.keys(SKILLS), scene = $('scene'), world = $('world'), cv = $('net'), hud = $('hud'), cx = cv.getContext('2d');
let step = 'ux', timers = [], tour = true, held = false, left = 9, k = 1, W = 0, H = 0, clock = 0, last = 0, turnX = 0, turnY = 0, phase = 0, phaseAt = 0;
const later = (ms, f) => timers.push(setTimeout(f, ms));
const all = q => [...world.querySelectorAll(q)];
const setPhase = n => { phase = n; phaseAt = clock; [...hud.querySelectorAll('span')].forEach((s, i) => s.classList.toggle('now', i === n)); };

// ---- Scenes: html once, then run() each time the sequence repeats ---------
const LINES = ['<Header />', '<Photo />', '<Price />', '<BuyButton />'];
const CHECKS = ['Photo loads', 'Text is readable', 'Price is right', 'Button fits screen'];
const ASKS = [['Can you bring it to my office?', 0], ['How much is the large size?', 1], ['The strap broke, can I return it?', 2]];
const TOPICS = ['Delivery', 'Price', 'Returns'];
let ask = -1;
const goTo = n => { world.dataset.v = n; all('.ph3').forEach((p, i) => { p.style.setProperty('--p', i - n); p.style.setProperty('--q', Math.abs(i - n)); p.style.setProperty('--s', `${(n - 1) * 52}px`); p.classList.toggle('now', i === n); p.classList.remove('tap'); p.querySelector('button').tabIndex = i === n ? 0 : -1; }); };

const SCENES = {
  ux: {
    base: 24,
    html: `<div class="lay l1" style="--n:-1"><em>Wireframe</em><i style="left:14px;top:16px;width:144px;height:26px"></i><i style="left:14px;top:54px;width:144px;height:122px"></i><i style="left:14px;top:188px;width:100px;height:22px"></i><i style="left:14px;top:248px;width:144px;height:46px"></i></div>
      <div class="lay l2" style="--n:0"><em>Colour</em><u style="left:14px;top:16px;width:144px;height:26px;background:#1b1d21"></u><u style="left:14px;top:54px;width:144px;height:122px;background:#cfd3d8"></u><u style="left:14px;top:248px;width:144px;height:46px;background:#1d4fc4"></u></div>
      <div class="lay l3" style="--n:1"><em>Content</em><b style="left:24px;top:19px;color:#fff">Shop</b><u class="sh" style="left:42px;top:70px;width:88px;height:90px;border-radius:0;clip-path:polygon(28% 6%,42% 12%,58% 12%,72% 6%,100% 30%,86% 48%,76% 40%,76% 96%,24% 96%,24% 40%,14% 48%,0 30%)"></u><b class="ttl" style="left:16px;top:190px">Cotton shirt</b><b style="left:0;right:0;top:261px;text-align:center;color:#fff">Buy now</b></div>`,
    run() { world.classList.add('open'); if (!motion.paused) { later(3600, () => world.classList.remove('open')); later(7000, () => world.classList.add('open')); } }
  },
  proto: {
    base: 0,
    html: [['Choose', 'Add'], ['Basket', 'Pay'], ['Thank you', 'Restart']].map(([t, b]) => `<div class="ph3"><span>${t}</span><i></i><i></i><button type="button">${b}</button></div>`).join(''),
    run() {
      goTo(0);
      if (motion.paused) return;
      [0, 1].forEach(i => { later(1300 + i * 2900, () => all('.ph3')[i].classList.add('tap')); later(2200 + i * 2900, () => goTo(i + 1)); });
    }
  },
  build: {
    base: 16,
    html: `<div class="win"><div style="--dx:-120px;left:12px;top:12px;width:316px;height:34px;background:#1b1d21">Your shop</div><div style="--dx:-160px;left:12px;top:56px;width:150px;height:136px;background:#8d939c">Photo</div><div style="--dx:140px;left:176px;top:62px;width:152px;height:56px;background:#eceef0;color:#1b1d21;font-size:24px">GH₵ 120</div><div style="--dx:180px;left:176px;top:142px;width:152px;height:50px;background:#1d4fc4">Buy now</div></div><pre class="code3">${LINES.map(() => '<span></span>').join('')}</pre>`,
    run() {
      const parts = all('.win>div'), rows = all('.code3 span');
      if (motion.paused) { rows.forEach((r, i) => { r.textContent = LINES[i]; r.className = ''; }); parts.forEach(p => p.classList.add('in3')); return; }
      parts.forEach(p => p.classList.remove('in3')); rows.forEach(r => { r.textContent = ''; r.className = ''; });
      LINES.forEach((line, i) => {
        const at = 400 + i * 1500;
        for (let c = 1; c <= line.length; c++) later(at + c * 55, () => { rows.forEach(r => { r.className = ''; }); rows[i].className = 'now'; rows[i].textContent = line.slice(0, c); });
        later(at + line.length * 55 + 100, () => parts[i].classList.add('in3'));
      });
    }
  },
  qa: {
    base: -14,
    html: `<div class="dut"><div style="top:16px;width:128px;height:110px;background:#cfd3d8"></div><div style="top:140px">Cotton shirt</div><div style="top:182px;font-size:22px">GH₵ 120</div><div class="btn3">Buy now</div></div><div class="beam"></div>${CHECKS.map((t, i) => `<div class="rep glass" style="top:${-168 + i * 86}px"><b>Waiting</b>${t}</div>`).join('')}`,
    run() {
      const reps = all('.rep'), set = (i, t, c) => { reps[i].querySelector('b').textContent = t; reps[i].className = `rep glass ${c}`; };
      if (motion.paused) { reps.forEach((_, i) => set(i, 'Pass', 'on3')); world.classList.remove('bug'); return; }
      reps.forEach((_, i) => set(i, 'Waiting', '')); world.classList.add('bug'); replay(world.querySelector('.beam'), 'go3');
      [900, 1700, 2200].forEach((ms, i) => later(ms, () => set(i, 'Pass', 'on3')));
      later(3000, () => set(3, 'Fail', 'on3 bad')); later(4900, () => { world.classList.remove('bug'); set(3, 'Fixing', 'on3 bad'); }); later(6000, () => set(3, 'Fixed, pass', 'on3'));
    }
  },
  model: {
    base: 18,
    html: `<svg class="rel" viewBox="-210 -200 420 400"><path d="M-100-126H100"/><path d="M128-90V90"/><path d="M-100 106H4V-92H100"/><text x="-26" y="-136">1</text><text x="-6" y="-136">many</text><text x="138" y="-30">many</text><text x="138" y="50">1</text><text x="-26" y="98">1</text><text x="13" y="-66">1</text></svg>`
      + [['Customer', ['id', 'name', 'phone'], -210, -180, -20, -30, 120, -14], ['Order', ['id', 'customer_id', 'product_id'], 46, -180, 10, 90, -120, 12], ['Payment', ['id', 'order_id', 'amount'], -210, 52, 50, -60, -60, 16], ['Product', ['id', 'name', 'price'], 46, 52, -50, 20, 140, -10]]
        .map(([n, f, x, y, mx, my, mz, r]) => `<div class="tb" style="left:${x}px;top:${y}px;--mx:${mx}px;--my:${my}px;--mz:${mz}px;--mr:${r}deg"><b>${n}</b>${f.map(t => `<span>${t}</span>`).join('')}</div>`).join(''),
    run() { world.classList.toggle('mess', !motion.paused); if (!motion.paused) later(1700, () => world.classList.remove('mess')); }
  },
  ai: {
    base: -20, html: '', hud: ['t', ''],
    run() {
      ask = (ask + 1) % ASKS.length; hud.textContent = `Customer: “${ASKS[ask][0]}”`;
      setPhase(0); if (!motion.paused) later(4600, () => { ask = (ask + 1) % ASKS.length; hud.textContent = `Customer: “${ASKS[ask][0]}”`; setPhase(0); });
    }
  },
  db: {
    base: 0, html: '', hud: ['b', '<span>Save</span><span>Find</span><span>Back up</span>'],
    run() { setPhase(motion.paused ? 2 : 0); if (!motion.paused) { later(3000, () => setPhase(1)); later(6000, () => setPhase(2)); } }
  }
};

// ---- Canvas scenes ------------------------------------------------------
const rad = Math.PI / 180;
const project = (x, y, z, ry, rx) => {
  const a = x * Math.cos(ry) + z * Math.sin(ry), b = -x * Math.sin(ry) + z * Math.cos(ry);
  const c = y * Math.cos(rx) - b * Math.sin(rx), d = y * Math.sin(rx) + b * Math.cos(rx), s = 900 / (900 - d);
  return [a * s, c * s, d, s];
};
const dot = (x, y, r, f) => { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = f; cx.fill(); };
const FONT = '600 17px "Hanken Grotesk",Arial,sans-serif';

const NET = [5, 7, 7, 3].map((n, l) => Array.from({ length: n }, (_, i) => {
  const a = i / n * 2 * Math.PI + l * .5;
  return l === 3 ? [135, (i - 1) * 88, 0] : [-165 + l * 100, Math.cos(a) * (l ? 112 : 88), Math.sin(a) * (l ? 112 : 88)];
}));
const drawAI = (ry, rx) => {
  const t = motion.paused ? 9 : clock - phaseAt, win = ASKS[Math.max(ask, 0)][1], head = t / .75;
  const P = NET.map(l => l.map(p => project(...p, ry, rx)));
  for (let l = 0; l < 3; l++) P[l].forEach((a, i) => P[l + 1].forEach((b, j) => {
    const live = l < 2 ? (i * 3 + j * 5 + win * 2) % 4 === 0 : j === win && i % 2 === win % 2, q = Math.min(1, Math.max(0, head - l));
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.strokeStyle = '#ffffff2e'; cx.lineWidth = 1; cx.stroke();
    if (!live || !q) return;
    const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(x, y); cx.strokeStyle = '#7da0ff'; cx.lineWidth = 2.5; cx.stroke();
    if (q < 1) dot(x, y, 4.5, '#fff');
  }));
  P.flatMap((l, li) => l.map((p, i) => [p, li, i])).sort((a, b) => a[0][2] - b[0][2]).forEach(([p, l, i]) => {
    const on = l === 3 ? i === win && head > 3 : head > l && (i + win) % 2 === 0, r = (l === 3 ? 15 : 10) * p[3];
    const g = cx.createRadialGradient(p[0] - r * .35, p[1] - r * .4, r * .1, p[0], p[1], r);
    g.addColorStop(0, '#fff'); g.addColorStop(1, on ? '#1d4fc4' : '#8d939c'); dot(p[0], p[1], r, g);
    if (l < 3) return;
    cx.font = FONT; cx.textAlign = 'center'; cx.fillStyle = on ? '#fff' : '#cfd3d8'; cx.fillText(TOPICS[i], p[0], p[1] + r + 20);
    if (on) { cx.beginPath(); cx.arc(p[0], p[1], r + 7, 0, 7); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke(); }
  });
};

const drum = (x, y, r, h, tilt, lit) => {
  const e = r * tilt, g = cx.createLinearGradient(x - r, 0, x + r, 0);
  [[0, '#7b818a'], [.25, '#f4f5f6'], [.55, '#b4b9c0'], [1, '#6f757e']].forEach(s => g.addColorStop(...s));
  cx.beginPath(); cx.ellipse(x, y + h, r, e, 0, 0, Math.PI); cx.lineTo(x - r, y); cx.ellipse(x, y, r, e, 0, Math.PI, 0, true); cx.lineTo(x + r, y + h); cx.fillStyle = g; cx.fill();
  if (lit) { cx.beginPath(); cx.ellipse(x, y + h * .5, r, e, 0, 0, Math.PI); cx.strokeStyle = '#1d4fc4'; cx.lineWidth = 8; cx.stroke(); }
  cx.beginPath(); cx.ellipse(x, y, r, e, 0, 0, 7); cx.fillStyle = '#e4e6e9'; cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.stroke();
};
const cube = (x, y, s, a) => {
  const c = Math.cos(a) * s, d = Math.sin(a) * s, pts = [[c, d], [-d, c], [-c, -d], [d, -c]].map(p => [x + p[0], y + p[1] * .45]);
  pts.forEach((p, i) => { const q = pts[(i + 1) % 4]; if (p[0] < q[0]) return; cx.beginPath(); cx.moveTo(...p); cx.lineTo(...q); cx.lineTo(q[0], q[1] + s * 1.2); cx.lineTo(p[0], p[1] + s * 1.2); cx.fillStyle = p[1] + q[1] > 2 * y + s * .3 ? '#1d4fc4' : '#153c96'; cx.fill(); });
  cx.beginPath(); pts.forEach(p => cx.lineTo(...p)); cx.closePath(); cx.fillStyle = '#7da0ff'; cx.fill();
};
const drawDB = (ry, rx) => {
  const t = motion.paused ? 2.9 : clock - phaseAt, tilt = Math.max(.12, Math.min(.6, .3 - rx * .9));
  const swing = ry * 90, mx = -72 + swing * .2, bx = 128 - swing * .3, top = -92, bt = 6;
  const hop = (x0, y0, x1, y1, q, s) => { if (q > 0 && q < 1) cube(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 74, s, clock * 3 + q * 4); };
  const pair = [() => {
    for (let i = 2; i >= 0; i--) drum(mx, top + i * 66, 104, 52, tilt, phase === 1 && t < 1.8 && Math.floor(t / .6) === i);
    cx.font = FONT; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.fillText('Your records', mx, top + 184 + 104 * tilt + 26);
  }, () => {
    const full = phase === 2 ? Math.min(3, Math.floor(t / .8)) : 3;
    for (let i = 2; i >= 0; i--) { cx.globalAlpha = 2 - i < full ? 1 : .28; drum(bx, bt + i * 36, 56, 28, tilt); } cx.globalAlpha = 1;
    cx.font = FONT; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.fillText('Backup copy', bx, bt + 100 + 56 * tilt + 26);
  }];
  (ry > 0 ? pair : pair.reverse()).forEach(f => f());
  if (phase === 0) for (let i = 0; i < 4; i++) hop(-215, -120, mx, top - 6, t / 1.1 - i * .5, 13);
  if (phase === 1 && t > 1.7) {
    const q = Math.min(1, (t - 1.7) / .6), x = mx + 100 * q, y = top + 100 - 130 * q;
    cube(x, y, 17, clock * 1.5); cx.font = FONT; cx.textAlign = 'left'; cx.fillStyle = '#fff'; if (q === 1) cx.fillText('Order found', x + 28, y + 14);
  }
  if (phase === 2) for (let i = 0; i < 3; i++) hop(mx, top, bx, bt - 6, t / .8 - i, 11);
};

// ---- Frame loop, turning and playback -------------------------------------
const fit = () => {
  W = scene.clientWidth; H = scene.clientHeight; k = Math.min(1.25, W / 440, H / 415);
  const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cv.dataset.d = d;
};
new ResizeObserver(fit).observe(scene);
const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (!visible.scene || document.hidden) return;
  if (!motion.paused) clock += dt;
  const ry = SCENES[step].base + turnY + Math.sin(clock * .7) * 9, rx = turnX - 6 + Math.sin(clock * .5) * 2;
  if (step === 'ai' || step === 'db') {
    const d = +cv.dataset.d; cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W, H);
    cx.setTransform(d * k * .94, 0, 0, d * k * .94, d * W / 2, d * (H / 2 + (step === 'ai' ? 22 : -14)));
    (step === 'ai' ? drawAI : drawDB)(ry * rad, rx * rad);
  } else world.style.transform = `scale(${k * .94}) rotateX(${rx}deg) rotateY(${ry}deg)`;
};
const run = () => { timers.forEach(clearTimeout); timers = []; left = 9; SCENES[step].run(); };
const play = s => {
  step = s; turnX = turnY = 0; held = false;
  const [h, p, l] = SKILLS[s], sc = SCENES[s];
  $('st').textContent = h; $('sp').textContent = p;
  $('sl').replaceChildren(...l.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
  document.querySelectorAll('.tabs button').forEach(b => {
    const on = b.dataset.s === s; b.setAttribute('aria-pressed', on);
    const box = b.parentElement; if (on && box.scrollWidth > box.clientWidth) box.scrollTo({ left: b.offsetLeft - box.offsetLeft - 60, behavior: motion.paused ? 'auto' : 'smooth' });
  });
  world.className = 'world'; world.innerHTML = sc.html; cv.hidden = !!sc.html;
  hud.hidden = !sc.hud; if (sc.hud) { hud.className = `hud glass ${sc.hud[0]}`; hud.innerHTML = sc.hud[1]; }
  run();
};
const show = $('show'), endTour = () => { tour = false; show.classList.remove('auto'); };
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { endTour(); play(b.dataset.s); }));
world.addEventListener('click', e => {
  if (!e.target.closest('.ph3.now button')) return;
  endTour(); held = true; timers.forEach(clearTimeout); const n = (+world.dataset.v + 1) % 3; goTo(n); all('.ph3')[n].querySelector('button').focus({ preventScroll: true });
});

let grab = null;
const clampX = v => Math.max(-35, Math.min(35, v));
scene.addEventListener('pointerdown', e => { if (!e.target.closest('button')) { grab = [e.clientX, e.clientY, turnX, turnY]; scene.setPointerCapture(e.pointerId); endTour(); } });
scene.addEventListener('pointermove', e => { if (grab) { turnY = grab[3] + (e.clientX - grab[0]) * .45; turnX = clampX(grab[2] - (e.clientY - grab[1]) * .3); } });
for (const n of ['pointerup', 'pointercancel']) scene.addEventListener(n, () => { grab = null; });
scene.addEventListener('keydown', e => {
  const d = { ArrowLeft: [0, -12], ArrowRight: [0, 12], ArrowUp: [8, 0], ArrowDown: [-8, 0] }[e.key];
  if (!d || e.target !== scene) return;
  e.preventDefault(); endTour(); turnX = clampX(turnX + d[0]); turnY += d[1];
});

seen.observe(scene); fit(); play('ux'); requestAnimationFrame(frame);
let started = false;
setInterval(() => {
  if (motion.paused || document.hidden || !visible.scene) return;
  if (!started) { started = true; run(); if (tour) replay(show, 'auto'); return; }
  if (--left > 0) return;
  if (tour) play(keys[(keys.indexOf(step) + 1) % keys.length]); else if (!held) run(); else left = 9;
}, 1000);
motion.changed.push(() => play(step));
}
