/* Clip links: shared by the timeline (browser) and the clip pages (server). */
export const youtubeId = (/** @type {string} */ v) => v.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})(?![\w-])/)?.[1];
export const siteOf = (/** @type {string} */ v) => youtubeId(v) ? 'YouTube' : 'Facebook';
export const embedUrl = (/** @type {string} */ v, autoplay = false) => {
  const yt = youtubeId(v);
  return yt ? `https://www.youtube-nocookie.com/embed/${yt}?${autoplay ? 'autoplay=1&' : ''}rel=0&playsinline=1`
    : `https://www.facebook.com/plugins/video.php?show_text=false&${autoplay ? 'autoplay=true&' : ''}href=` + encodeURIComponent(v);
};
