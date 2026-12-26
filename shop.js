// The working sample shop on the home page.
{
seen.observe($('shop'));
const items = [...document.querySelectorAll('.hit[data-c]')], NS = 'http://www.w3.org/2000/svg';
let basket = [], shopAuto = true, autoStep = 0;
const drawPhone = (a, b) => {
  $('t1').textContent = a; $('t2').textContent = b;
  $('dots').replaceChildren(...basket.slice(-9).map((c, i) => {
    const d = document.createElementNS(NS, 'circle');
    for (const [k, v] of Object.entries({ cx: 24 + i % 3 * 22, cy: 104 + (i / 3 | 0) * 20, r: 7, fill: c })) d.setAttribute(k, v);
    return d;
  }));
  replay($('buzz'), 'on');
};
const count = () => `${basket.length} item${basket.length === 1 ? '' : 's'}`;
const fly = (el, colour, back) => {
  if (motion.paused || !el.animate) return;
  const b = el.getBBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  const d = document.createElementNS(NS, 'circle'); d.setAttribute('r', 12); d.setAttribute('fill', colour); $('fly').append(d);
  d.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${(x + 560) / 2}px,${y - 70}px)`, offset: .5 }, { transform: 'translate(560px,340px) scale(.5)' }], { duration: 650, easing: 'ease-in-out' }).finished.finally(() => d.remove());
};
const add = el => { replay(el, 'hot'); fly(el, el.dataset.c); basket.push(el.dataset.c); drawPhone('Basket', count()); };
const pay = () => {
  replay($('pay'), 'hot');
  if (!basket.length) return drawPhone('Empty', 'pick one');
  fly($('pay'), '#1d4fc4'); basket = []; drawPhone('Paid', 'thank you');
};
document.querySelectorAll('.hit').forEach(el => {
  const act = () => {
    if (shopAuto) { shopAuto = false; basket = []; }
    el.id === 'pay' ? pay() : add(el);
    $('say').textContent = `${$('t1').textContent}, ${$('t2').textContent}`;
  };
  el.addEventListener('click', act);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
});
setInterval(() => {
  if (!shopAuto || motion.paused || document.hidden || !visible.shop) return;
  autoStep % 4 === 3 ? pay() : add(items[autoStep % 4]); autoStep++;
}, 1700);
}
