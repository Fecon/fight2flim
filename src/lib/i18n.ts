/* Two languages: Thai at / and English at /en. Text that editors own lives in the CMS;
   the fixed interface text lives here and is shared by the server and theme.js. */
export type Lang = 'th' | 'en';

export const ui = {
  th: {
    ogLocale: 'th_TH',
    skip: 'ข้ามไปที่เนื้อหา',
    home: 'หน้าแรก',
    mainMenu: 'เมนูหลัก',
    language: 'ภาษา',
    rights: 'สงวนลิขสิทธิ์',
    toTop: 'กลับขึ้นบน',
    message: 'ส่งข้อความ',
    categories: 'หมวดหมู่ผลงาน',
    all: 'ทั้งหมด',
    play: 'เล่นคลิป',
    prev: 'คลิปก่อนหน้า',
    next: 'คลิปถัดไป',
    autoStop: 'หยุดเลื่อนอัตโนมัติ',
    autoStart: 'เลื่อนอัตโนมัติ',
    close: 'ปิด',
    noClip: 'ถ้าคลิปไม่ขึ้น',
    openIn: (site: string) => `เปิดดูใน ${site}`,
    minutes: (time: string) => `${time} นาที`,
    clipLabel: (title: string, date: string, time: string) => `${title} ${date} ความยาว ${time}`,
    count: (n: number, total: number) => `คลิป ${n} จาก ${total}`,
    allWorks: 'ผลงานทั้งหมด',
    moreWorks: 'ผลงานอื่น',
    talk: 'คุยงานกับเรา',
    clipDescription: (title: string, site: string) => `${title} คลิปผลงานจาก ${site}`,
    homeTitle: 'ทีมผลิตภาพยนตร์ ซีรีส์ โฆษณา สายแอ็กชัน อุดรธานี',
    homeDescription: 'Fight2Flim Production ไฟต์ทูฟิล์ม ทีมผลิตภาพยนตร์ ละคร ซีรีส์ หนังสั้น โฆษณา และ Music Video สายแอ็กชัน อุดรธานี',
    notFound: 'ไม่พบหน้านี้',
    notFoundText: 'ลิงก์อาจเปลี่ยนไปแล้ว ผลงานทั้งหมดอยู่ที่หน้าแรก',
    backHome: 'กลับหน้าแรก',
  },
  en: {
    ogLocale: 'en_US',
    skip: 'Skip to content',
    home: 'home',
    mainMenu: 'Main menu',
    language: 'Language',
    rights: 'All rights reserved',
    toTop: 'Back to top',
    message: 'Message us',
    categories: 'Work categories',
    all: 'All',
    play: 'Play clip',
    prev: 'Previous clip',
    next: 'Next clip',
    autoStop: 'Stop auto-advance',
    autoStart: 'Start auto-advance',
    close: 'Close',
    noClip: 'Clip not showing?',
    openIn: (site: string) => `Watch on ${site}`,
    minutes: (time: string) => `${time} min`,
    clipLabel: (title: string, date: string, time: string) => `${title}, ${date}, length ${time}`,
    count: (n: number, total: number) => `Clip ${n} of ${total}`,
    allWorks: 'All work',
    moreWorks: 'More work',
    talk: 'Talk to us',
    clipDescription: (title: string, site: string) => `${title}, a clip by ${site}`,
    homeTitle: 'Action Film, Series and Commercial Production in Udon Thani, Thailand',
    homeDescription: 'Fight2Flim Production is an action-focused team in Udon Thani, Thailand, producing films, TV drama, series, short films, commercials and music videos.',
    notFound: 'Page not found',
    notFoundText: 'The link may have changed. All of our work is on the home page.',
    backHome: 'Back to home',
  },
} satisfies Record<Lang, Record<string, unknown>>;

/** The address the visitor asked for decides, so a rewrite to /404 keeps the language. */
export const langOf = (astro: { originPathname: string }): Lang => (/^\/en(\/|$)/.test(astro.originPathname) ? 'en' : 'th');

/** "/#works" -> "/en#works" in English. Other sites, "#…" and /_emdash stay as they are. */
export function localePath(lang: Lang, path: string) {
  if (lang === 'th' || !/^\/(?!\/|_emdash|en(?:[/#?]|$))/.test(path)) return path;
  return '/en' + path.replace(/^\/(?=[#?]|$)/, '');
}

export const formatDay = (lang: Lang, date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'th-TH-u-ca-gregory', options).format(date).replace('ค.ศ. ', '');
