/* Fight2Flim theme motion. No dependencies. */
import { formatDay, ui } from '../lib/i18n';
import { embedUrl, siteOf } from '../lib/video.js';
{
const lang = document.documentElement.lang === 'en' ? 'en' : 'th', t = ui[lang];
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- hero: scroll pulls the two words apart, scrolling back slams them together ---------- */
const hero = $('hero'), stage = hero.querySelector('.stage'), top_ = $('top'), logo = $('logo');
const copy = stage.querySelector('.copy'), fig = document.querySelector('.behind figure');
let lastY = scrollY, queued = false, apart = false, currentP = 0;

function onScroll() {
  queued = false;
  const y = scrollY, run = hero.offsetHeight - innerHeight;
  const t = clamp((y / run - .04) / .66, 0, 1), p = t * t * (3 - 2 * t);
  currentP = p;
  stage.style.setProperty('--p', p.toFixed(4));
  copy.classList.toggle('gone', p > .25);
  if (p > .3) apart = true;
  else if (apart && p < .004) { apart = false; if (!calm.matches) burst(.65); }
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

/* ---------- canvas: gritty dust motes, glowing floating embers, slash sparks & steel shards ---------- */
const cv = stage.querySelector('.rain'), cx = cv.getContext('2d');
let dust = [], embers = [], bits = [], rainOn = false, raf = 0, W = 0, H = 0, prevT = 0;
function sizeRain() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dust = Array.from({ length: clamp(W / 16, 40, 95) | 0 }, () => {
    const z = Math.random();
    return {
      x: Math.random() * W, y: Math.random() * H,
      vx: .08 + z * .22, vy: -(.06 + z * .18),
      r: .6 + z * 1.2, a: .07 + z * .17, ph: Math.random() * Math.PI * 2
    };
  });
  embers = Array.from({ length: clamp(W / 32, 22, 50) | 0 }, () => {
    const z = Math.random();
    return {
      x: Math.random() * W, y: Math.random() * H,
      vx: .18 + z * .55, vy: -(.22 + z * .68),
      r: .8 + z * 2.1, a: .25 + z * .55,
      ph: Math.random() * Math.PI * 2, fq: .018 + Math.random() * .035,
      sw: .15 + Math.random() * .4
    };
  });
}
const SLOPE = -.172;                      /* primary slash angle (-9.8deg) */
const BR_SLOPE = -.283;                   /* bottom-right laser angle (-15.8deg) */
function heart() {                        /* primary impact point in canvas CSS pixels */
  const c = cv.getBoundingClientRect(), l = logo.getBoundingClientRect();
  return { x: l.left - c.left + l.width * .673, y: l.top - c.top + l.height * .58, w: l.width };
}
function brHeart() {                      /* bottom-right laser hotspot */
  return { x: W * .76, y: H * .885, w: W * .55 };
}
function burst(power, origin, slope = SLOPE) {
  const o = origin || heart();
  const baseN = clamp(W / 6.5, 80, 210);
  const n = Math.max(1, (baseN * power) | 0);
  const scale = clamp(W / 1100, .55, 1.25);
  const slashAng = Math.atan(slope);
  for (let i = 0; i < n; i++) {
    const side = Math.random() < .5 ? -1 : 1;
    const along = Math.random() ** 2 * o.w * .52 * side;
    const u = Math.random();
    const kind = u < .45 ? 'streak' : u < .8 ? 'ember' : 'steel';
    let vx, vy;
    if (kind === 'streak') {
      const spd = (7 + Math.random() * 24) * power * scale;
      const spread = (Math.random() - .5) * .36;
      const ang = slashAng + (side < 0 ? Math.PI : 0) + spread;
      vx = Math.cos(ang) * spd;
      vy = Math.sin(ang) * spd;
    } else {
      const spd = (3.5 + Math.random() * 19) * power * scale;
      const ang = Math.random() * Math.PI * 2;
      vx = Math.cos(ang) * spd * .85 + side * spd * .5;
      vy = Math.sin(ang) * spd * .72 - 1.8;
    }
    bits.push({
      kind,
      x: o.x + along, y: o.y + along * slope,
      vx, vy,
      life: 1,
      fade: kind === 'streak' ? .018 + Math.random() * .026 : .011 + Math.random() * .022,
      s: kind === 'steel' ? 3 + Math.random() * 9.5 : 1.2 + Math.random() * 2.2,
      r: Math.random() * Math.PI * 2,
      w: (Math.random() - .5) * .42
    });
  }
}
function drawBits(k) {
  /* first pass: metallic tumbling steel shards (normal blend with rotating specular sheen) */
  cx.globalCompositeOperation = 'source-over';
  for (const b of bits) {
    b.x += b.vx * k; b.y += b.vy * k;
    const drag = b.kind === 'streak' ? .955 : .968;
    b.vx *= drag ** k;
    b.vy = b.vy * .974 ** k + (b.kind === 'ember' ? .14 : .25) * k;
    b.life -= b.fade * k;
    b.r += b.w * k;
    if (b.life <= 0 || b.kind !== 'steel') continue;
    cx.globalAlpha = Math.min(1, b.life * 1.7);
    const c = Math.cos(b.r) * b.s, s = Math.sin(b.r) * b.s;
    const glint = Math.abs(Math.sin(b.r * 1.5));
    const v = Math.round(111 + glint * 130);
    cx.fillStyle = `rgb(${v},${Math.min(255, v + 3)},${Math.min(255, v + 7)})`;
    cx.beginPath();
    cx.moveTo(b.x + c * 1.65, b.y + s * 1.65);
    cx.lineTo(b.x - s * .38, b.y + c * .38);
    cx.lineTo(b.x - c * 1.05, b.y - s * 1.05);
    cx.fill();
  }
  /* second pass: glowing incandescent streaks & ember sparks (additive lighter blend) */
  cx.globalCompositeOperation = 'lighter';
  for (const b of bits) {
    if (b.life <= 0 || b.kind === 'steel') continue;
    const a = Math.min(1, b.life * 1.5);
    if (b.kind === 'streak') {
      const tx = b.x - b.vx * 1.75, ty = b.y - b.vy * 1.75;
      cx.globalAlpha = a * .45;
      cx.strokeStyle = '#d91c0d';
      cx.lineWidth = 3 + b.life * 2.4;
      cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(tx, ty); cx.stroke();
      cx.globalAlpha = a;
      cx.strokeStyle = b.life > .72 ? '#fff6e2' : b.life > .38 ? '#ff8838' : '#e83214';
      cx.lineWidth = 1 + b.life * 1.3;
      cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(tx, ty); cx.stroke();
    } else {
      cx.globalAlpha = a * .42;
      cx.fillStyle = '#e8240e';
      cx.beginPath(); cx.arc(b.x, b.y, b.s * 2.1, 0, Math.PI * 2); cx.fill();
      cx.globalAlpha = a;
      cx.fillStyle = b.life > .65 ? '#ffe8c2' : '#ff7a36';
      cx.beginPath(); cx.arc(b.x, b.y, b.s * .8, 0, Math.PI * 2); cx.fill();
    }
  }
  bits = bits.filter(b => b.life > 0);
}
function rain(t) {
  if (!rainOn) return;
  const k = clamp((t - prevT) / 16.7, 0, 3); prevT = t;
  cx.globalCompositeOperation = 'source-over';
  cx.clearRect(0, 0, W, H);
  const mood = clamp(1 - currentP * .75, .2, 1);

  /* gritty dark-atmosphere dust / ash motes */
  cx.fillStyle = '#cfd6de';
  for (const d of dust) {
    d.x += d.vx * k;
    d.y += d.vy * k + Math.sin(t * .001 + d.ph) * .06 * k;
    if (d.y < -6) { d.y = H + 6; d.x = Math.random() * W; }
    if (d.x > W + 6) d.x = -6;
    cx.globalAlpha = d.a * mood;
    cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, Math.PI * 2); cx.fill();
  }

  /* floating fiery crimson/orange ambient embers */
  cx.globalCompositeOperation = 'lighter';
  for (const e of embers) {
    e.ph += e.fq * k;
    e.x += (e.vx + Math.sin(e.ph) * e.sw) * k;
    e.y += e.vy * k;
    if (e.y < -12) { e.y = H + 12; e.x = Math.random() * W; }
    if (e.x > W + 12) e.x = -12;
    const flick = .55 + .45 * Math.sin(e.ph * 2.3);
    const ea = e.a * flick * mood;
    cx.globalAlpha = ea * .36;
    cx.fillStyle = '#e8240e';
    cx.beginPath(); cx.arc(e.x, e.y, e.r * 2.5, 0, Math.PI * 2); cx.fill();
    cx.globalAlpha = ea * .82;
    cx.fillStyle = '#ff6e2e';
    cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, Math.PI * 2); cx.fill();
    cx.globalAlpha = ea;
    cx.fillStyle = '#ffe6bf';
    cx.beginPath(); cx.arc(e.x, e.y, e.r * .42, 0, Math.PI * 2); cx.fill();
  }

  /* continuous smoldering sparks from both the main logo slash & bottom-right laser */
  if (!apart && !stage.classList.contains('wait') && t > landed) {
    if (Math.random() < .15 * k) burst(.016 + 1 / clamp(W / 6.5, 80, 210));
    if (Math.random() < .05 * k) burst(.01 + 1 / clamp(W / 6.5, 80, 210), brHeart(), BR_SLOPE);
  }
  if (bits.length) drawBits(k);
  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = 1;
  raf = requestAnimationFrame(rain);
}
sizeRain();
addEventListener('resize', sizeRain);

/* ---------- the collision ---------- */
let landed = Infinity;
/* sparks fire when the slash ignites, so they stay on the CSS animation clock even if the first frames lag */
logo.querySelector('.slash').addEventListener('animationstart', e => {
  if (e.animationName !== 'ignite') return;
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
const works = $('works'), items = [...$('clips').children], line = $('line'), head = $('playhead'), ruler = $('ruler');
const mmss = s => (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0');
const day = (iso, opt) => formatDay(lang, new Date(iso + 'T00:00:00'), opt);
const HOLD = 7000;
let now = -1, spent = 0, auto = !calm.matches, seen = false, held = false, tick = 0, clock = 0;

const all = items.map(li => {
  const d = li.dataset, img = li.querySelector('img'), page = li.querySelector('a').href;
  const b = document.createElement('button'), s = document.createElement('span');
  li.style.flexGrow = d.sec;
  b.type = 'button';
  b.setAttribute('aria-label', t.clipLabel(d.title, day(d.date, { dateStyle: 'long' }), mmss(+d.sec)));
  s.textContent = day(d.date, { day: 'numeric', month: 'short' });
  b.append(img, s); li.replaceChildren(b);
  b.onclick = () => show(clips.findIndex(c => c.b === b));
  return { ...d, cats: JSON.parse(d.cats), page, tall: 'tall' in d, src: img.getAttribute('src'), srcset: img.srcset, alt: img.alt, li, b };
});
let clips = all;                          /* the clips on the timeline: all, or one category */
function layTrack() {
  const total = clips.reduce((n, c) => n + +c.sec, 0);
  all.forEach(c => { c.li.hidden = !clips.includes(c); });
  ruler.parentElement.style.minWidth = Math.max(900, clips.length * 112) + 'px';
  /* widen the marks when long clips would crowd them */
  const room = ruler.offsetWidth / 60, gap = [30, 60, 120, 300, 600, 1800].find(g => total / g <= room) ?? 3600;
  ruler.replaceChildren();
  for (let s = 0; s === 0 || s < total - gap / 2; s += gap) {
    const m = document.createElement('span');
    m.textContent = mmss(s); m.style.left = s / total * 100 + '%';
    ruler.append(m);
  }
}
function pick(cat) {
  const c = clips[now];
  clips = cat ? all.filter(x => x.cats.includes(cat)) : all;
  for (const b of $('cats').children) b.setAttribute('aria-pressed', b.dataset.cat === cat);
  layTrack();
  c.b.removeAttribute('aria-current');
  now = -1; show(Math.max(0, clips.indexOf(c)), c);
}

/* from: the clip on screen when the list has just been filtered */
function show(i, from = clips[now]) {
  i = (i + clips.length) % clips.length;
  spent = 0;
  if (i === now) return moveHead();
  const c = clips[i], first = !from, shot = document.createElement('div');
  shot.className = 'shot' + (c.tall ? ' tall' : '') + (first ? '' : ' in');
  const pic = (cls, alt) => { const m = new Image(); m.sizes = '(min-width: 860px) 65vw, 100vw'; m.srcset = c.srcset; m.src = c.src; m.alt = alt; m.className = cls; shot.append(m); };
  if (c.tall) pic('fill', '');
  pic('', c.alt);
  const screen = $('screen');
  screen.append(shot);
  while (screen.children.length > 2) screen.firstChild.remove();
  setTimeout(() => { while (shot.isConnected && shot.previousSibling) shot.previousSibling.remove(); }, 900);

  $('w-date').textContent = day(c.date, { dateStyle: 'long' }); $('w-date').dateTime = c.date;
  $('w-dur').textContent = t.minutes(mmss(+c.sec));
  $('w-title').textContent = c.title; $('w-title').href = c.page;
  $('w-text').textContent = c.text;
  $('w-link').href = c.video; $('w-link').dataset.site = siteOf(c.video); $('w-link').lastElementChild.textContent = siteOf(c.video);
  $('count').textContent = t.count(i + 1, clips.length);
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
  $('auto').setAttribute('aria-label', v ? t.autoStop : t.autoStart);
  go();
}
$('cats')?.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.cat); });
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
layTrack(); show(0); setAuto(auto);

/* ---------- player ---------- */
const player = $('player');
$('play').onclick = () => {
  const c = clips[now], f = document.createElement('iframe');
  f.src = embedUrl(c.video, true);
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true; f.title = c.title;
  $('p-frame').replaceChildren(f);
  $('p-title').textContent = c.title; $('p-link').href = c.video; $('p-link').textContent = t.openIn(siteOf(c.video));
  player.showModal();
};
$('p-close').onclick = () => player.close();
player.addEventListener('click', e => { if (e.target === player) player.close(); });
player.addEventListener('close', () => { $('p-frame').replaceChildren(); go(); });
}
}
