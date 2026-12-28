/* The published clips, newest first. The Thai entry is the clip itself (video, cover, date, categories);
   its English translation only lends the words, so an untranslated clip still shows up in English. */
import { getEmDashCollection } from 'emdash';
import type { Work } from '../../emdash-env';
import type { Lang } from './i18n';

export interface Clip { slug: string; data: Work }
const groupOf = (data: Work) => (data as Work & { translationGroup?: string }).translationGroup ?? data.id;

export async function listClips(lang: Lang, limit: number) {
  const [thai, english] = await Promise.all([
    getEmDashCollection('works', { status: 'published', orderBy: { released: 'desc' }, limit, locale: 'th' }),
    lang === 'en' ? getEmDashCollection('works', { status: 'published', orderBy: { released: 'desc' }, limit: 100, locale: 'en' }) : null,
  ]);
  if (thai.error) throw thai.error;
  if (english?.error) throw english.error;
  const words = new Map((english?.entries ?? []).map(({ data }) => [groupOf(data), data]));
  const clips = thai.entries.map(({ data }): Clip => {
    const en = words.get(groupOf(data));
    const slug = (en ?? data).slug ?? data.id;
    if (!en) return { slug, data };
    return {
      slug,
      data: { ...data, title: en.title, excerpt: en.excerpt, featured_image: { ...data.featured_image, alt: en.featured_image?.alt } },
    };
  });
  return { clips, cacheHints: [thai.cacheHint, ...(english ? [english.cacheHint] : [])] };
}
