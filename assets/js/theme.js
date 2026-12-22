/* Fight2Flim theme motion. No dependencies. */
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- hero: scroll pulls the two halves apart ---------- */
const hero = $('hero'), stage = hero.querySelector('.stage'), top_ = $('top');
const fig = document.querySelector('.behind figure');
const copyA = stage.querySelector('.a .copy'), copyB = stage.querySelector('.b .copy');
let lastY = scrollY, queued = false;

function onScroll() {
  queued = false;
  const y = scrollY, run = hero.offsetHeight - innerHeight;
  const t = clamp((y / run - .06) / .7, 0, 1);
  stage.style.setProperty('--p', (t * t * (3 - 2 * t)).toFixed(4));
  top_.classList.toggle('solid', y > run + innerHeight * .8);
  top_.classList.toggle('away', y > lastY && y > run + innerHeight);
  lastY = y;
  const r = fig.getBoundingClientRect();
  fig.style.setProperty('--y', clamp(1 - (r.top + r.height) / (innerHeight + r.height), 0, 1).toFixed(3));
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };

/* the blade follows the same diagonal as the clip-path, and both titles sit on the same line */
function fit() {
  const css = getComputedStyle(document.documentElement);
  const lean = (parseFloat(css.getPropertyValue('--top')) - parseFloat(css.getPropertyValue('--bot'))) / 100;
  stage.style.setProperty('--tilt', Math.atan(innerWidth * lean / stage.clientHeight) + 'rad');
  copyB.style.bottom = 'auto';
  copyB.style.top = copyA.offsetTop + 'px';
  ask();
}
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', fit);
document.fonts?.ready.then(fit);
fit();

/* ---------- rain ---------- */
const cv = stage.querySelector('.rain'), cx = cv.getContext('2d');
let drops = [], rainOn = false, raf = 0, W = 0, H = 0;
function sizeRain() {
  W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight;
  drops = Array.from({ length: clamp(W / 9, 50, 170) | 0 }, () => {
    const z = Math.random();
    return { x: Math.random() * W * 1.2, y: Math.random() * H, l: 14 + z * 34, v: 13 + z * 17, a: .1 + z * .3 };
  });
}
let prevT = 0;
function rain(t) {
  if (!rainOn) return;
  const k = clamp((t - prevT) / 16.7, 0, 3); prevT = t;
  cx.clearRect(0, 0, W, H);
  cx.strokeStyle = '#b9cfe2';
  for (const d of drops) {
    d.y += d.v * k; d.x -= d.v * .17 * k;
    if (d.y > H) { d.y = -d.l; d.x = Math.random() * W * 1.2; }
    cx.globalAlpha = d.a;
    cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x + d.l * .17, d.y - d.l); cx.stroke();
  }
  raf = requestAnimationFrame(rain);
}
sizeRain();
addEventListener('resize', sizeRain);
const rainWatch = new IntersectionObserver(([e]) => {
  rainOn = e.isIntersecting && !calm.matches;
  cancelAnimationFrame(raf);
  if (rainOn) raf = requestAnimationFrame(rain);
});
rainWatch.observe(stage);

/* ---------- works: the edit timeline, read from the <li> list ---------- */
const works = $('works'), items = [...$('clips').children], line = $('line'), head = $('playhead');
const mmss = s => (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0');
const day = (iso, opt) => new Intl.DateTimeFormat('th-TH-u-ca-gregory', opt).format(new Date(iso + 'T00:00:00')).replace('ค.ศ. ', '');
const total = items.reduce((n, li) => n + +li.dataset.sec, 0);
const HOLD = 7000;
let now = -1, spent = 0, auto = !calm.matches, seen = false, held = false, tick = 0, clock = 0;

const clips = items.map((li, i) => {
  const d = li.dataset, img = li.querySelector('img');
  const b = document.createElement('button'), s = document.createElement('span');
  li.style.flexGrow = d.sec;
  b.type = 'button';
  b.setAttribute('aria-label', `${d.title} ${day(d.date, { dateStyle: 'long' })} ความยาว ${mmss(+d.sec)}`);
  s.textContent = day(d.date, { day: 'numeric', month: 'short' });
  li.append(b); b.append(img, s);
  b.onclick = () => show(i);
  return { ...d, tall: 'tall' in d, src: img.getAttribute('src'), alt: img.alt, li, b };
});
for (let s = 0; s < total - 14; s += 30) {
  const m = document.createElement('span');
  m.textContent = mmss(s); m.style.left = s / total * 100 + '%';
  $('ruler').append(m);
}

function show(i) {
  i = (i + clips.length) % clips.length;
  spent = 0;
  if (i === now) return moveHead();
  const c = clips[i], first = now < 0, shot = document.createElement('div');
  shot.className = 'shot' + (c.tall ? ' tall' : '') + (first ? '' : ' in');
  const pic = (cls, alt) => { const m = new Image(); m.src = c.src; m.alt = alt; m.className = cls; shot.append(m); };
  if (c.tall) pic('fill', '');
  pic('', c.alt);
  const screen = $('screen');
  screen.append(shot);
  while (screen.children.length > 2) screen.firstChild.remove();
  setTimeout(() => { while (shot.isConnected && shot.previousSibling) shot.previousSibling.remove(); }, 900);

  $('w-date').textContent = day(c.date, { dateStyle: 'long' }); $('w-date').dateTime = c.date;
  $('w-dur').textContent = mmss(+c.sec) + ' นาที';
  $('w-title').textContent = c.title;
  $('w-text').textContent = c.text;
  $('w-link').href = c.video;
  $('count').textContent = `คลิป ${i + 1} จาก ${clips.length}`;
  if (!first) { const n = $('info'); n.classList.remove('swap'); void n.offsetWidth; n.classList.add('swap'); }
  clips[now]?.b.removeAttribute('aria-current');
  c.b.setAttribute('aria-current', 'true');
  now = i;
  if (line.scrollWidth > line.clientWidth)
    line.scrollTo({ left: c.li.offsetLeft - (line.clientWidth - c.li.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  moveHead();
}
function moveHead() {
  const li = clips[now].li;
  head.style.transform = `translateX(${li.offsetLeft + li.offsetWidth * spent / HOLD}px)`;
}
function step(t) {
  cancelAnimationFrame(tick);
  if (!auto || !seen || held || $('player').open) { clock = 0; return; }
  if (clock) spent += Math.min(t - clock, 100);
  clock = t;
  spent >= HOLD ? show(now + 1) : moveHead();
  tick = requestAnimationFrame(step);
}
const go = () => { clock = 0; cancelAnimationFrame(tick); tick = requestAnimationFrame(step); };
function setAuto(v) {
  auto = v; works.classList.toggle('stopped', !v);
  $('auto').setAttribute('aria-label', v ? 'หยุดเลื่อนอัตโนมัติ' : 'เลื่อนอัตโนมัติ');
  go();
}
$('prev').onclick = () => show(now - 1);
$('next').onclick = () => show(now + 1);
$('auto').onclick = () => setAuto(!auto);
$('clips').addEventListener('keydown', e => {
  const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (n) { e.preventDefault(); show(now + n); clips[now].b.focus(); }
});
/* hold while someone is reading the current clip */
const desk = works.querySelector('.desk');
desk.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = true; } });
desk.addEventListener('pointerleave', () => { held = false; go(); });
desk.addEventListener('focusin', () => { held = true; });
desk.addEventListener('focusout', () => { held = false; go(); });
const deskWatch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .4 });
deskWatch.observe(desk);
addEventListener('resize', moveHead);
show(0); setAuto(auto);

/* ---------- player ---------- */
const player = $('player');
$('play').onclick = () => {
  const c = clips[now], f = document.createElement('iframe');
  f.src = 'https://www.facebook.com/plugins/video.php?show_text=false&autoplay=true&href=' + encodeURIComponent(c.video);
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true; f.title = c.title;
  $('p-frame').replaceChildren(f);
  $('p-title').textContent = c.title; $('p-link').href = c.video;
  player.showModal();
};
$('p-close').onclick = () => player.close();
player.addEventListener('click', e => { if (e.target === player) player.close(); });
player.addEventListener('close', () => { $('p-frame').replaceChildren(); go(); });
}
