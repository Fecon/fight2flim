# Fight2Flim Production

เว็บ Fight2Flim บน [EmDash CMS](https://docs.emdashcms.com) (Astro + SQLite) ใช้ Node 22.16 ขึ้นไป

## เริ่มใช้งานในเครื่อง

```
npm install
npm run seed
npm run dev
```

- หน้าเว็บ: http://localhost:4321
- หลังบ้าน: http://localhost:4321/_emdash/admin (ครั้งแรกรอโหลดราว 1 นาที แล้วจะให้สร้างบัญชีผู้ดูแล)

`npm run seed` ใส่เนื้อหาตั้งต้นจาก `seed/seed.json` ครั้งเดียว รันซ้ำจะไม่ทับของที่แก้ไว้

## แก้อะไรที่ไหน

| ต้องการ | ที่หลังบ้าน |
| --- | --- |
| เพิ่มหรือแก้คลิป | ผลงาน (เรียงตามวันที่ลงคลิป แสดง 8 คลิปล่าสุด) |
| ข้อความ บริการ เบื้องหลัง ติดต่อ | หน้าแรก > รายการ `home` |
| เมนูด้านบน | Menus > เมนูหลัก |
| ชื่อเว็บ ลิงก์ Facebook | Settings |

| ต้องการ | ไฟล์ |
| --- | --- |
| สี ฟอนต์ motion | `src/styles/theme.css` (โทเคนอยู่บนสุด), `src/scripts/theme.js` |
| โครงแต่ละส่วน | `src/components/` |
| โลโก้และพื้นหลัง | `public/img/` (สร้างใหม่ด้วย `tools/split_logo.py`) |

## ข้อมูลที่ไม่อยู่ใน git

`data.db` (เนื้อหาและบัญชี) กับ `uploads/` (ภาพ) อยู่ในเครื่องเท่านั้น ต้องสำรองเอง
