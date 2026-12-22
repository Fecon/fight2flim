/* Reads a public YouTube or Facebook clip page. No API keys: when a site changes its page,
   the field comes back undefined and the admin page asks the editor to fill it in. */
export interface Clip {
  source: 'YouTube' | 'Facebook';
  url: string;
  title?: string;
  text?: string;
  seconds?: number;
  released?: string;
  covers: string[];
}
export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
export class ClipError extends Error {}

const HEADERS = { 'User-Agent': 'clip-import/1.0', 'Accept-Language': 'th,en;q=0.8' };
const YT_ID = /^[\w-]{11}$/;

/** Same clip, same key, whichever way the link is written. Null for share links, which need a fetch. */
export function clipKey(link: string): { source: Clip['source']; id: string | null } | null {
  let u: URL;
  try { u = new URL(link.trim()); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m|web|music)\./, '');
  const path = u.pathname.split('/').filter(Boolean);
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? path[0]
      : ['shorts', 'live', 'embed'].includes(path[0] ?? '') ? path[1] : u.searchParams.get('v');
    return id && YT_ID.test(id) ? { source: 'YouTube', id } : null;
  }
  if (host === 'fb.watch') return path[0] ? { source: 'Facebook', id: null } : null;
  if (host === 'facebook.com') {
    if (path[0] === 'share' && path.length > 1) return { source: 'Facebook', id: null };
    const id = path[0] === 'reel' ? path[1]
      : path.includes('videos') ? path.at(-1) : u.searchParams.get('v');
    return id && /^\d{6,}$/.test(id) ? { source: 'Facebook', id } : null;
  }
  return null;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s: string) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
  hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : ENTITIES[name] ?? all);
const meta = (html: string, prop: string) => {
  const m = html.match(new RegExp(`<meta (?:property|name|itemprop)="${prop}" content="([^"]*)"`));
  return m?.[1] ? decode(m[1]).trim() : undefined;
};

/** Drops links and hashtags; keeps the first paragraphs, short enough for the timeline panel. */
export function tidy(text: string, max = 300): string {
  const out = text.replace(/https?:\/\/\S+/g, '').replace(/(^|\s)#[^\s#]+/g, '$1')
    .split('\n').map((l) => l.trim()).join('\n').replace(/\n{2,}/g, '\n').trim();
  const chars = [...out];
  return chars.length <= max ? out : chars.slice(0, max - 1).join('').trimEnd() + '…';
}

/** A Facebook clip has only a caption: its first line becomes the title, the rest the text. */
export function splitCaption(caption: string): { title?: string; text?: string } {
  const [first = '', ...rest] = tidy(caption, 5000).split('\n');
  return { title: tidy(first, 80) || undefined, text: tidy(rest.join('\n')) || undefined };
}

async function page(get: Fetch, url: string): Promise<string> {
  const r = await get(url, { headers: HEADERS });
  if (!r.ok) throw new ClipError(`HTTP ${r.status}`);
  return r.text();
}

async function youtube(id: string, link: string, get: Fetch): Promise<Clip> {
  const url = `https://www.youtube.com/watch?v=${id}`;
  const [embed, html] = await Promise.all([
    get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { headers: HEADERS }),
    page(get, url).catch(() => ''),
  ]);
  if (!embed.ok) throw new ClipError('เปิดคลิป YouTube นี้ไม่ได้ ตรวจว่าลิงก์ถูกต้องและคลิปเป็นสาธารณะ');
  const { title } = await embed.json() as { title?: string };
  const about = html.match(/"shortDescription":("(?:[^"\\]|\\.)*")/)?.[1];
  const date = meta(html, 'datePublished') ?? meta(html, 'uploadDate');
  const pic = (name: string) => `https://i.ytimg.com/vi/${id}/${name}.jpg`;
  return {
    source: 'YouTube', url, title,
    text: about ? tidy(JSON.parse(about) as string) || undefined : undefined,
    seconds: Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1]) || undefined,
    released: date && !Number.isNaN(Date.parse(date)) ? new Date(date).toISOString() : undefined,
    covers: [...(link.includes('/shorts/') ? [pic('oardefault')] : []), pic('maxresdefault'), pic('hq720'), pic('hqdefault')],
  };
}

/** Facebook's embed player carries the length inside the base64 `efg` parameter of its video files. */
export function embedSeconds(html: string): number | undefined {
  const plain = html.replace(/\\\//g, '/').replace(/\\u0025/g, '%').replace(/\\u0026|&amp;/g, '&');
  let longest = 0;
  for (const [, raw = ''] of plain.matchAll(/efg=([\w%-]+)/g)) {
    try {
      const json = atob(decodeURIComponent(raw).replace(/-/g, '+').replace(/_/g, '/'));
      longest = Math.max(longest, Number(JSON.parse(json).duration_s) || 0);
    } catch { /* another kind of efg */ }
  }
  return longest || undefined;
}

async function facebook(known: string | null, link: string, get: Fetch): Promise<Clip> {
  const html = await page(get, known ? `https://www.facebook.com/reel/${known}/` : link).catch(() => '');
  const image = meta(html, 'og:image');
  const id = known ?? meta(html, 'og:url')?.match(/(\d{6,})\/?(?:\?.*)?$/)?.[1];
  if (!id || !image) throw new ClipError('เปิดคลิป Facebook นี้ไม่ได้ ตรวจว่าลิงก์ถูกต้องและคลิปเป็นสาธารณะ');
  const url = `https://www.facebook.com/reel/${id}/`;

  /* og:description is cut with "..."; og:title holds "stats | whole caption | page name" */
  let caption = meta(html, 'og:description') ?? '';
  if (/(\.{3}|…)$/.test(caption)) {
    const full = meta(html, 'og:title') ?? '', at = full.indexOf(caption.slice(0, 30)), end = full.lastIndexOf(' | ');
    if (at >= 0 && end > at) caption = full.slice(at, end);
  }
  const player = await page(get, `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}`).catch(() => '');
  return { source: 'Facebook', url, ...splitCaption(caption), seconds: embedSeconds(player), covers: [image] };
}

export async function readClip(link: string, get: Fetch): Promise<Clip> {
  const key = clipKey(link);
  if (!key) throw new ClipError('ลิงก์นี้ไม่ใช่คลิป YouTube หรือ Facebook');
  return key.source === 'YouTube' ? youtube(key.id!, link, get) : facebook(key.id, link.trim(), get);
}

export async function readCover(clip: Clip, get: Fetch): Promise<{ type: string; bytes: ArrayBuffer }> {
  for (const src of clip.covers) {
    const r = await get(src, { headers: { ...HEADERS, Accept: 'image/jpeg,image/webp' } }).catch(() => null);
    const type = r?.headers.get('content-type')?.split(';')[0] ?? '';
    if (r?.ok && type.startsWith('image/')) return { type, bytes: await r.arrayBuffer() };
  }
  throw new ClipError('ดึงภาพปกของคลิปนี้ไม่ได้');
}
