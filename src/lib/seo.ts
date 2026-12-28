/* Structured data (schema.org) built from what the CMS holds. Nothing here is invented:
   an empty field in the admin is simply left out. */
import type { Home, Work } from '../../emdash-env';
import { embedUrl } from './video.js';

export const altNames = ['Fight2Flim', 'Fight to Film', 'ไฟต์ทูฟิล์ม'];

export const intlPhone = (phone?: string) => phone?.replace(/[^\d+]/g, '').replace(/^0/, '+66') || undefined;

/** "… จ.อุดรธานี 41000" -> its parts; the whole line stays as the street when it reads differently */
function postalAddress(line?: string) {
  const text = line?.trim();
  if (!text) return undefined;
  /* Thai "… อ.city จ.region 41000" or English "…, city, region 41000" */
  const [, street, city, region, postalCode] = text.match(/^(.*?)\s*อ\.\s*(\S+)\s+จ\.\s*(\S+)\s+(\d{5})$/) ?? text.match(/^(.*),\s*([^,]+),\s*([^,]+?)\s+(\d{5})$/) ?? [];
  return {
    '@type': 'PostalAddress',
    streetAddress: street || text,
    addressLocality: city === 'เมือง' ? city + region : city, // "อ.เมือง" is short for อ.เมืองอุดรธานี
    addressRegion: region,
    postalCode,
    addressCountry: 'TH',
  };
}

export function businessGraph(home: Home, site: { origin: string; name: string; description: string; facebook?: string }) {
  const id = `${site.origin}/#business`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${site.origin}/#website`,
        url: site.origin,
        name: site.name,
        alternateName: altNames,
        inLanguage: ['th', 'en'],
        publisher: { '@id': id },
      },
      {
        '@type': 'ProfessionalService',
        '@id': id,
        name: site.name,
        alternateName: altNames,
        url: `${site.origin}/`,
        description: site.description,
        logo: `${site.origin}/img/favicon.png`,
        image: `${site.origin}/img/og.jpg`,
        telephone: intlPhone(home.contact_phone),
        email: home.contact_email?.trim() || undefined,
        address: postalAddress(home.contact_address),
        sameAs: site.facebook ? [site.facebook] : undefined,
        makesOffer: (home.services ?? []).map((service) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: service.title, description: service.text || undefined },
        })),
      },
    ],
  };
}

export function clipGraph(work: Work, site: { origin: string; name: string; home: string }, url: string, thumbnail: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoObject',
        '@id': `${url}#video`,
        url,
        name: work.title,
        description,
        thumbnailUrl: [thumbnail],
        uploadDate: new Date(work.released).toISOString(),
        duration: `PT${Math.round(work.seconds)}S`,
        embedUrl: embedUrl(work.video_url),
        publisher: { '@type': 'Organization', '@id': `${site.origin}/#business`, name: site.name },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: site.name, item: site.home },
          { '@type': 'ListItem', position: 2, name: work.title, item: url },
        ],
      },
    ],
  };
}
