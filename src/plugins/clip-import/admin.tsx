import { Button, Input } from '@cloudflare/kumo';
import { apiFetch, parseApiResponse } from 'emdash/plugin-utils';
import * as React from 'react';
import type { ImportResult } from './index';

function AddFromLink() {
  const [url, setUrl] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [done, setDone] = React.useState<ImportResult>();

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    setBusy(true); setError(''); setDone(undefined);
    try {
      const response = await apiFetch('/_emdash/api/plugins/clip-import/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      setDone(await parseApiResponse<ImportResult>(response, 'ดึงข้อมูลไม่สำเร็จ ลองใหม่ หรือเพิ่มผลงานเองที่เมนูผลงาน'));
      setUrl('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ maxWidth: 640, display: 'grid', gap: 20 }}>
      <div>
        <h1 className="text-2xl font-semibold">เพิ่มจากลิงก์</h1>
        <p className="text-kumo-subtle" style={{ marginTop: 6 }}>
          วางลิงก์คลิป YouTube หรือ Facebook ที่เป็นสาธารณะ ระบบจะแปลและสร้างฉบับร่างไทยกับอังกฤษให้ตรวจก่อนเผยแพร่
        </p>
      </div>
      <form onSubmit={submit} style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
        <div style={{ width: '100%' }}>
          <Input label="ลิงก์คลิป" type="url" required value={url} disabled={busy}
            placeholder="https://www.youtube.com/watch?v=…" onChange={(e) => setUrl(e.target.value)} />
        </div>
        <Button type="submit" variant="primary" loading={busy} disabled={busy || !url.trim()}>
          {busy ? 'กำลังดึงข้อมูลและแปล' : 'ดึงข้อมูล'}
        </Button>
      </form>
      {error && <p role="alert" className="text-kumo-danger">{error}</p>}
      {done && (
        <div role="status" style={{ display: 'grid', gap: 10 }}>
          <p>
            {done.existing ? 'มีคลิปนี้ในผลงานแล้ว: ' : `สร้างฉบับร่างจาก ${done.source} แล้ว: `}
            <strong>{done.title}</strong>
          </p>
          {done.check.length > 0 && (
            <div>
              <p>ช่องที่ควรตรวจ</p>
              <ul style={{ listStyle: 'disc', paddingInlineStart: 20 }}>
                {done.check.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          )}
          <p><a className="text-kumo-link underline" href={`/_emdash/admin/content/works/${done.id}`}>
            {done.existing ? 'เปิดผลงานนี้' : done.english ? 'ตรวจและเผยแพร่ฉบับไทย' : 'เปิดเพื่อตรวจและเผยแพร่'}
          </a></p>
          {done.english && (
            <p><a className="text-kumo-link underline" href={`/_emdash/admin/content/works/${done.english.id}`}>
              ตรวจและเผยแพร่ฉบับอังกฤษ: {done.english.title}
            </a></p>
          )}
        </div>
      )}
    </section>
  );
}

export const pages = { '/add': AddFromLink };
