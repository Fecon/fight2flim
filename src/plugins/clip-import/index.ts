/* "เพิ่มจากลิงก์" in the admin: turns a clip link into a draft in ผลงาน. */
import { definePlugin, PluginRouteError } from 'emdash';
import { ClipError, clipKey, readClip, readCover } from './extract';

export interface ImportResult {
  id: string;
  title: string;
  source: string;
  existing: boolean;
  /** fields that hold a placeholder and need the editor's eye */
  check: string[];
}

export function createPlugin() {
  return definePlugin({
    id: 'clip-import',
    version: '1.0.0',
    capabilities: ['content:write', 'media:write', 'network:request'],
    allowedHosts: ['*.youtube.com', 'youtu.be', 'i.ytimg.com', '*.facebook.com', 'fb.watch', '*.fbcdn.net'],
    admin: {
      entry: '/src/plugins/clip-import/admin.tsx',
      pages: [{ path: '/add', label: 'เพิ่มจากลิงก์', icon: 'link', group: 'คลิป' }],
    },
    routes: {
      import: {
        permission: 'content:create',
        handler: async (ctx): Promise<ImportResult> => {
          const link = (ctx.input as { url?: unknown } | undefined)?.url;
          if (typeof link !== 'string' || link.length > 2000) throw PluginRouteError.badRequest('ใส่ลิงก์คลิปก่อน');
          const get = ctx.http!.fetch, content = ctx.content!, media = ctx.media!;
          if (!media.upload || !media.delete || !content.create) throw PluginRouteError.internal('ที่เก็บภาพยังไม่พร้อม');

          const find = async (url: string): Promise<ImportResult | null> => {
            const id = clipKey(url)?.id;
            if (!id) return null;
            const { items } = await content.list('works', { limit: 100 });
            const hit = items.find((w) => clipKey(String(w.data.video_url ?? ''))?.id === id);
            return hit ? { id: hit.id, title: String(hit.data.title), source: '', existing: true, check: [] } : null;
          };

          try {
            const before = await find(link);
            if (before) return before;
            const clip = await readClip(link, get);
            const after = clipKey(link)?.id ? null : await find(clip.url); // share links reveal their clip only now
            if (after) return after;
            const cover = await readCover(clip, get);

            const check: string[] = [];
            const title = clip.title ?? `คลิปจาก ${clip.source}`;
            if (!clip.title) check.push('ชื่อคลิป: ไม่พบข้อความในคลิป ใส่ชื่อชั่วคราวไว้');
            else if (clip.source === 'Facebook') check.push('ชื่อคลิป: ใช้บรรทัดแรกของแคปชัน');
            if (!clip.released) check.push('วันที่ลงคลิป: ดึงไม่ได้ ใส่วันนี้ไว้');
            if (!clip.seconds) check.push('ความยาวคลิป: ดึงไม่ได้ ใส่ 30 วินาทีไว้');
            if (!clip.text) check.push('คำบรรยาย: ไม่พบ เว้นว่างไว้');

            check.push('หมวดหมู่: ยังไม่ได้เลือก');

            const { mediaId } = await media.upload(`clip-${clipKey(clip.url)!.id}`, cover.type, cover.bytes);
            try {
              const made = await content.create('works', {
                title,
                featured_image: { id: mediaId, provider: 'local', alt: title },
                video_url: clip.url,
                released: clip.released ?? new Date().toISOString(),
                seconds: clip.seconds ?? 30,
                ...(clip.text ? { excerpt: clip.text } : {}),
              });
              return { id: made.id, title, source: clip.source, existing: false, check };
            } catch (error) {
              await media.delete?.(mediaId).catch(() => {});
              throw error;
            }
          } catch (error) {
            if (error instanceof ClipError) throw new PluginRouteError('CLIP_UNAVAILABLE', error.message, 422);
            throw error;
          }
        },
      },
    },
  });
}
