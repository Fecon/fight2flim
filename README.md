# Fight2Flim Production

เว็บ Fight2Flim บน [EmDash CMS](https://docs.emdashcms.com) (Astro) รันบน Cloudflare Workers เก็บเนื้อหาใน D1 และภาพใน R2 ใช้ Node 22.16 ขึ้นไป

## เริ่มใช้งานในเครื่อง

```
npm install
npm run dev
```

- หน้าเว็บ: http://localhost:4321
- หลังบ้าน: http://localhost:4321/_emdash/admin (ครั้งแรกรอโหลดหลายนาทีได้)

ครั้งแรกหน้าเว็บจะว่าง ให้เปิดหลังบ้าน ตั้งค่าเว็บ และเลือก **Sample content** เพื่อใส่เนื้อหาตั้งต้นจาก `seed/seed.json`

## ขึ้นออนไลน์

```
npm run build
npm run deploy
```

- การตั้งค่าอยู่ใน `cloudflare.config.ts` การ deploy ครั้งแรกสร้าง D1 `fight2flim` และ R2 `fight2flim-media` ให้
- Workers Builds (deploy อัตโนมัติเมื่อ push `main`): Build command `npm run build`, Deploy command `npm run deploy` และ API token ต้องมีสิทธิ์ D1 Edit เพิ่มจากค่าเริ่มต้น
- หลัง deploy ครั้งแรก เปิด `/_emdash/admin` แล้วตั้งค่าทันที เพราะใครเข้าก่อนจะได้เป็นผู้ดูแล
- ถ้าจะใช้โดเมนของตัวเอง ให้ผูกโดเมนก่อนตั้งค่า เพราะ passkey ผูกกับโดเมนที่ใช้ตอนสร้าง

## อีเมล (ลิงก์ล็อกอินและคำเชิญ)

ส่งผ่าน Resend ด้วย SMTP ในตัวของ EmDash ค่าที่ไม่ลับอยู่ใน `cloudflare.config.ts`

- Resend ต้องยืนยันโดเมน `fighttofilm.com` ก่อน จึงส่งจาก `noreply@fighttofilm.com` ได้
- API key เก็บเป็น secret ชื่อ `EMAIL_SMTP_PASS` ของ Worker `fight2flim` ต้องใส่ก่อน deploy
- ทดสอบส่งได้ที่หลังบ้าน ตั้งค่า > อีเมล

## แก้อะไรที่ไหน

| ต้องการ | ที่หลังบ้าน |
| --- | --- |
| เพิ่มคลิปจากลิงก์ YouTube หรือ Facebook | เพิ่มจากลิงก์ (ได้ฉบับร่าง ตรวจแล้วกดเผยแพร่) |
| เพิ่มหรือแก้คลิป | ผลงาน (เรียงตามวันที่ลงคลิป เลือกหมวดหมู่ได้ที่แถบข้างของคลิป) |
| เพิ่ม แก้ชื่อ ลบ หรือเรียงหมวดหมู่ผลงาน | หมวดหมู่ (ปุ่มบนหน้าเว็บขึ้นเฉพาะหมวดที่มีคลิปเผยแพร่แล้ว) |
| ข้อความ บริการ เบื้องหลัง ติดต่อ | หน้าแรก > รายการ `home` |
| เมนูด้านบน | Menus > เมนูหลัก |
| ชื่อเว็บ ลิงก์ Facebook | Settings |

| ต้องการ | ไฟล์ |
| --- | --- |
| สี ฟอนต์ motion | `src/styles/theme.css` (โทเคนอยู่บนสุด), `src/scripts/theme.js` |
| โครงแต่ละส่วน | `src/components/` |
| ตัวดึงข้อมูลจากลิงก์คลิป | `src/plugins/clip-import/` |
| โลโก้และพื้นหลัง | `public/img/` (สร้างใหม่ด้วย `tools/split_logo.py`) |

## ข้อมูลที่ไม่อยู่ใน git

เนื้อหาและบัญชีของเว็บจริงอยู่ใน D1 ภาพอยู่ใน R2 ส่วนข้อมูลทดสอบในเครื่องอยู่ใน `.cloudflare/state` แยกจากกัน
