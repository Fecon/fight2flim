import { defineMiddleware } from 'astro:middleware';

const HOST = 'fighttofilm.com';

/* One address for search engines and passkeys: http and www go to https://fighttofilm.com */
export const onRequest = defineMiddleware(({ url, request }, next) => {
  const ours = url.hostname === HOST || url.hostname === `www.${HOST}`;
  const read = request.method === 'GET' || request.method === 'HEAD';
  if (ours && read && (url.hostname !== HOST || url.protocol !== 'https:'))
    return new Response(null, { status: 301, headers: { Location: `https://${HOST}${url.pathname}${url.search}` } });
  return next();
});
