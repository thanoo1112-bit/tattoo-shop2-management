# คู่มือการตั้งค่าฐานข้อมูล Supabase และการขึ้นระบบ (Vercel & GitHub)

คู่มือนี้แนะนำขั้นตอนการนำเว็บแอปพลิเคชันระบบบริหารจัดการร้านสัก **157 TATTOO** ขึ้นเผยแพร่จริงและเชื่อมต่อฐานข้อมูลฟรี

---

## 1. วิธีตั้งค่าฐานข้อมูล Supabase

1. ไปที่เว็บไซต์ [Supabase](https://supabase.com/) และสมัครใช้งานบัญชีฟรี
2. กด **Create a new project** 
   - ตั้งชื่อโปรเจกต์ (เช่น `157-tattoo`)
   - กำหนดรหัสผ่านของฐานข้อมูล
   - เลือกเซิร์ฟเวอร์ที่อยู่ใกล้ประเทศไทยที่สุด (เช่น `Singapore`)
3. เมื่อโปรเจกต์สร้างเสร็จสิ้น ให้ไปที่เมนู **SQL Editor** ทางแถบซ้ายมือ และกด **New query**
4. คัดลอกสคริปต์ SQL ด้านล่างนี้ไปวางและกดปุ่ม **Run** เพื่อสร้างตารางบันทึกคิวงานสัก:

```sql
-- 1. สร้างตาราง bookings
CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  tattoo_style TEXT NOT NULL,
  placement TEXT NOT NULL,
  size_cm INTEGER NOT NULL,
  preferred_date TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  artist_notes TEXT,
  medical_conditions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. เปิดสิทธิ์การเข้าใช้งานแบบอิสระ (สำหรับเว็บไซต์หน้าบ้านให้เพิ่ม/อ่านข้อมูลคิวได้)
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous read/write" ON bookings
  FOR ALL USING (true);
```

---

## 2. วิธีการเก็บข้อมูลบน GitHub

1. สมัครใช้งานบัญชี [GitHub](https://github.com/) (หากยังไม่มี)
2. กดปุ่มสร้าง Repository ใหม่ ตั้งชื่อเช่น `157-tattoo` กำหนดเป็นแบบ **Public** หรือ **Private** ก็ได้
3. ดำเนินการอัปโหลดโค้ดของโฟลเดอร์นี้ขึ้น GitHub โดยใช้ Git Bash หรือ VS Code:
   ```bash
   git init
   git add .
   git commit -m "initial commit for 157 tattoo"
   git branch -M main
   git remote add origin https://github.com/ชื่อผู้ใช้ของคุณ/157-tattoo.git
   git push -u origin main
   ```

---

## 3. วิธีนำขึ้นเผยแพร่บน Vercel (Deployment)

1. ไปที่เว็บไซต์ [Vercel](https://vercel.com/) และเข้าสู่ระบบด้วยบัญชี GitHub ของคุณ
2. กดปุ่ม **Add New** -> **Project**
3. เลือกเชื่อมต่อกับ Repository `157-tattoo` ที่คุณเพิ่งอัปโหลดไป
4. ในส่วน **Environment Variables** (สำคัญมาก) ให้ระบุตัวแปร 2 ตัวเพื่อทำการเชื่อมเข้ากับ Supabase จริง:
   - `VITE_SUPABASE_URL` = (คัดลอกค่า URL จาก Supabase -> Project Settings -> API)
   - `VITE_SUPABASE_ANON_KEY` = (คัดลอกค่า anon public key จากที่เดียวกัน)
5. กดปุ่ม **Deploy**
6. เมื่อกระบวนการ Build เสร็จสิ้น Vercel จะมอบโดเมนเว็บไซต์ฟรีให้คุณเปิดใช้งานได้ทันทีทั้งบนคอมพิวเตอร์และมือถือแบบ Responsive!

---

### ระบบสำรอง (LocalStorage Fallback)
หากคุณนำไปเปิดใช้งานบนเครื่องคอมพิวเตอร์ของคุณเองโดยที่ยังไม่ได้ตั้งค่าตัวแปรสิ่งแวดล้อม `.env` ระบบจะสลับไปบันทึกข้อมูลและดึงข้อมูลจาก **LocalStorage** ของเบราว์เซอร์นั้น ๆ โดยอัตโนมัติ ทำให้คุณและเพื่อน ๆ สามารถทดสอบระบบจองคิว เช็คคิว และหลังบ้านช่างได้แบบสมบูรณ์ทันทีโดยไม่มีหน้าจอเออเร่อขวางกั้น!
