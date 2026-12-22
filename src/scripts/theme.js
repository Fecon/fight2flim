/* Fight2Flim theme motion. No dependencies. */
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- hero: scroll pulls the two words apart, scrolling back slams them together ---------- */
const hero = $('hero'), stage = hero.querySelector('.stage'), top_ = $('top'), logo = $('logo');
const copy = stage.querySelector('.copy'), fig = document.querySelector('.behind figure');
let lastY = scrollY, queued = false, apart = false;

function onScroll() {
  queued = false;
  const y = scrollY, run = hero.offsetHeight - innerHeight;
  const t = clamp((y / run - .04) / .66, 0, 1), p = t * t * (3 - 2 * t);
  stage.style.setProperty('--p', p.toFixed(4));
  copy.classList.toggle('gone', p > .25);
  if (p > .3) apart = true;
  else if (apart && p < .004) { apart = false; if (!calm.matches) burst(.6); }
  top_.classList.toggle('past', p > .2);
  top_.classList.toggle('solid', y > run + innerHeight * .8);
  top_.classList.toggle('away', y > lastY && y > run + innerHeight);
  lastY = y;
  if (!fig) return;
  const r = fig.getBoundingClientRect();
  fig.style.setProperty('--y', clamp(1 - (r.top + r.height) / (innerHeight + r.height), 0, 1).toFixed(3));
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', ask);

/* ---------- canvas: rain, plus sparks and steel shards from the impact ---------- */
const cv = stage.querySelector('.rain'), cx = cv.getContext('2d');
let drops = [], bits = [], rainOn = false, raf = 0, W = 0, H = 0, prevT = 0;
function sizeRain() {
  W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight;
  drops = Array.from({ length: clamp(W / 9, 50, 170) | 0 }, () => {
    const z = Math.random();
    return { x: Math.random() * W * 1.2, y: Math.random() * H, l: 14 + z * 34, v: 13 + z * 17, a: .06 + z * .17 };
  });
}
const SLOPE = -.18;                       /* same angle as the slash */
function heart() {                        /* impact point in canvas pixels */
  const c = cv.getBoundingClientRect(), l = logo.getBoundingClientRect();
  return { x: l.left - c.left + l.width * .68, y: l.top - c.top + l.height * .585, w: l.width };
}
function burst(power) {
  const o = heart(), n = clamp(W / 7, 70, 190) * power | 0;
  for (let i = 0; i < n; i++) {
    const side = Math.random() < .5 ? -1 : 1, along = Math.random() ** 2 * o.w * .5 * side;
    const speed = (4 + Math.random() * 22) * power * clamp(W / 1100, .55, 1.2), ang = Math.random() * Math.PI * 2;
    bits.push({
      x: o.x + along, y: o.y + along * SLOPE,
      vx: Math.cos(ang) * speed * .8 + side * speed * .6, vy: Math.sin(ang) * speed * .7 - 2,
      life: 1, fade: .012 + Math.random() * .025, steel: i % 5 === 0, s: 3 + Math.random() * 9, r: ang, w: Math.random() * .4 - .2
    });
  }
}
function drawBits(k) {
  for (const b of bits) {
    b.x += b.vx * k; b.y += b.vy * k; b.vx *= .965 ** k; b.vy = b.vy * .975 ** k + .28 * k; b.life -= b.fade * k; b.r += b.w * k;
    if (b.life <= 0) continue;
    cx.globalAlpha = Math.min(1, b.life * 1.6);
    if (b.steel) {
      const c = Math.cos(b.r) * b.s, s = Math.sin(b.r) * b.s;
      cx.fillStyle = '#c3d0db';
      cx.beginPath(); cx.moveTo(b.x + c * 1.6, b.y + s * 1.6); cx.lineTo(b.x - s * .35, b.y + c * .35); cx.lineTo(b.x - c, b.y - s); cx.fill();
    } else {
      cx.strokeStyle = b.life > .75 ? '#fff0dd' : b.life > .4 ? '#ff8a52' : '#e8371f';
      cx.lineWidth = 1 + b.life * 1.4;
      cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - b.vx * 1.5, b.y - b.vy * 1.5); cx.stroke();
    }
  }
  bits = bits.filter(b => b.life > 0);
}
function rain(t) {
  if (!rainOn) return;
  const k = clamp((t - prevT) / 16.7, 0, 3); prevT = t;
  cx.clearRect(0, 0, W, H);
  cx.strokeStyle = '#b9cfe2'; cx.lineWidth = 1;
  for (const d of drops) {
    d.y += d.v * k; d.x -= d.v * .17 * k;
    if (d.y > H) { d.y = -d.l; d.x = Math.random() * W * 1.2; }
    cx.globalAlpha = d.a;
    cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x + d.l * .17, d.y - d.l); cx.stroke();
  }
  /* embers keep falling off the slash while the words are locked */
  if (!apart && !stage.classList.contains('wait') && t > landed && Math.random() < .12 * k) burst(.012 + 1 / clamp(W / 7, 70, 190));
  if (bits.length) drawBits(k);
  raf = requestAnimationFrame(rain);
}
sizeRain();
addEventListener('resize', sizeRain);

/* ---------- the collision ---------- */
let landed = Infinity;
/* sparks fire when the slash ignites, so they stay on the CSS animation clock even if the first frames lag */
logo.querySelector('.slash').addEventListener('animationstart', () => {
  landed = performance.now() + 900;
  if (!apart) burst(1);
});
function clash() {
  if (calm.matches) { stage.classList.remove('wait'); return; }
  stage.classList.remove('go'); void stage.offsetWidth;
  stage.classList.remove('wait'); stage.classList.add('go');
}
if (!calm.matches) stage.classList.add('wait');
Promise.race([
  Promise.all([...logo.querySelectorAll('img')].map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; }))),
  new Promise(r => setTimeout(r, 2500))
]).then(() => setTimeout(clash, 200));
logo.addEventListener('click', clash);    /* click the logo to replay */
onScroll();

const rainWatch = new IntersectionObserver(([e]) => {
  rainOn = e.isIntersecting && !calm.matches;
  cancelAnimationFrame(raf);
  if (rainOn) raf = requestAnimationFrame(rain);
});
rainWatch.observe(stage);

/* ---------- cuts: services, behind, contact ---------- */
/* slice a line of text along the slash, throw the halves in from both sides, then restore the plain text */
function slice(el) {
  const html = el.innerHTML, add = c => {
    const n = document.createElement('span');
    n.className = c; n.setAttribute('aria-hidden', 'true');
    if (c !== 'seam') n.innerHTML = html;
    return n;
  };
  const a = add('piece t'), b = add('piece b'), seam = add('seam');
  el.append(a, b, seam); el.classList.add('slicing');
  const fly = side => [
    { transform: `translate(${side * 70}vw,${side * -12.6}vw)`, opacity: 0, easing: 'cubic-bezier(.6,0,.95,.6)' },
    { opacity: 1, offset: .15 },
    { transform: `translate(${side * -10}px,${side * 2}px)`, offset: .55, easing: 'ease-out' },
    { transform: `translate(${side * 6}px,${side * -1}px)`, offset: .72 },
    { transform: 'none', offset: 1 }
  ];
  const time = { duration: 800, fill: 'both' };
  const done = [a.animate(fly(-1), time), b.animate(fly(1), time), seam.animate([
    { opacity: 0, transform: 'scale(0,6)' }, { opacity: 0, transform: 'scale(0,6)', offset: .5 },
    { opacity: 1, transform: 'scale(1.1,4)', offset: .62 }, { opacity: 0, transform: 'scale(1.1,.6)' }
  ], { ...time, duration: 1100 })].map(x => x.finished);
  if (el.classList.contains('tel')) setTimeout(() => {
    const w = el.parentElement; w.classList.add('jolt');
    w.addEventListener('animationend', e => { if (e.target === w) w.classList.remove('jolt'); });
  }, 440);
  Promise.allSettled(done).then(() => { a.remove(); b.remove(); seam.remove(); el.classList.remove('slicing'); });
}
if (!calm.matches && 'IntersectionObserver' in window) {
  const cuts = [...document.querySelectorAll('[data-slice],.blades,.blades li,.behind figure,.rows,.contact,.ways')];
  const show = el => { el.classList.add('in'); soon.unobserve(el); late.unobserve(el); };
  const onCut = list => {
    for (const { target: el, isIntersecting: on, boundingClientRect: box } of list) {
      if (!on) continue;
      show(el);
      /* already scrolled past the top edge: just show it */
      if (el.hasAttribute('data-slice') && box.top > -box.height / 2) slice(el);
    }
  };
  /* tall targets wait until a good part of them is on screen */
  const soon = new IntersectionObserver(onCut, { rootMargin: '0px 0px -18% 0px' });
  const late = new IntersectionObserver(onCut, { rootMargin: '0px 0px -42% 0px' });
  document.documentElement.classList.add('arm');
  cuts.forEach(el => (el.matches('.blades,figure') ? late : soon).observe(el));
  addEventListener('beforeprint', () => cuts.forEach(show));
  calm.addEventListener('change', () => { if (calm.matches) cuts.forEach(show); });
}

/* ---------- works: the edit timeline, read from the <li> list ---------- */
if ($('works')) {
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
  return { ...d, tall: 'tall' in d, src: img.getAttribute('src'), srcset: img.srcset, alt: img.alt, li, b };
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
  const pic = (cls, alt) => { const m = new Image(); m.sizes = '(min-width: 860px) 65vw, 100vw'; m.srcset = c.srcset; m.src = c.src; m.alt = alt; m.className = cls; shot.append(m); };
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
}
