# 🌏 Earth Pulse - Real-Time Global Disaster Tracker

**Earth Pulse** (ระบบติดตามภัยพิบัติทั่วโลกแบบเรียลไทม์) คือแพลตฟอร์มการติดตาม คาดการณ์ และเตือนภัยทางธรรมชาติและคุณภาพอากาศทั่วโลก โดยถอดแบบ UX/UI มาจากโครงสร้างอันสวยงาม ดุดัน สไตล์ Dark Mode ของระบบ **World Monitor** (Global Intelligence Dashboard) เพื่อช่วยให้ผู้ใช้รับรู้ข้อมูลข่าวสารและระดับความเสี่ยงภูมิรัฐศาสตร์และภัยพิบัติได้อย่างรวดเร็วและเป็นระบบ

---

## 🚀 คุณสมบัติเด่น (Key Features)

*   **แผงแผนที่โลกอินเตอร์แอคทีฟ (MapLibre GL Map)**: แสดงมาร์กเกอร์ภัยพิบัติทั่วโลก (แผ่นดินไหว, ไฟป่า, พายุ, น้ำท่วม, ภูเขาไฟระเบิด, ฝุ่น PM2.5, คลื่นความร้อน) พร้อมไฟกระพริบนีออน (Pulsing radar markers) ที่มีขนาดและความเข้มสีแปรผันตามระดับความรุนแรง (Low, Medium, High, Critical)
*   **ระบบแผนที่ความร้อน (Heatmap Layer Overlay)**: รองรับการซ้อนทับข้อมูลแสดงผลเชิงวิเคราะห์:
    *   แผนที่มลพิษทางอากาศ (AQI/PM2.5 Heatmap)
    *   แผนที่อุณหภูมิผิวโลก (Temperature Anomalies Heatmap)
    *   แผนที่จุดความร้อนสะสมจับกระแสไฟป่า (Satellite Hotspots)
*   **แถบแจ้งเตือนสดทั่วโลก (Real-time Live Feed)**: ด็อกเกอร์ฟีดด้านล่างอัปเดตสถานการณ์สดใหม่เรียงตามลำดับเวลา โดยเมื่อมีภัยพิบัติปะทุขึ้นใหม่ จะส่งข้อมูลผ่าน WebSockets และไฮไลท์สีขอบนีออนกระพริบเพื่อแสดงจุดเตือนภัยทันที
*   **ระบบค้นหาและตัวกรองข้อมูลเชิงซ้อน (Multi-criteria Filter)**: ค้นหาด้วยชื่อสถานที่ พิกัด ประเทศ หรือแยกประเภทและระบุความรุนแรงของภัยพิบัติเพื่อคัดกรองการแสดงผลบนแผนที่ทันที
*   **แผงข้อมูลเชิงลึกและข่าวสารที่เกี่ยวข้อง (Details Drawer)**: เมื่อคลิกจุดบนแผนที่ แผงควบคุมสไลด์จากทางขวาจะเปิดแสดงพิกัด GPS, พื้นที่รับผลกระทบ, บทสรุปความเสียหาย พร้อมรวบรวมข่าวสารจากสำนักข่าวต่าง ๆ ที่เชื่อมโยงกับภัยพิบัติแบบเป็นระบบ

---

## 🛠️ เทคโนโลยีที่เลือกใช้ (Technology Stack)

*   **Frontend**: Next.js 14+ (App Router), TypeScript, TailwindCSS, MapLibre GL
*   **Backend**: FastAPI (Python 3.11+), Uvicorn, WebSockets
*   **Database**: PostgreSQL 15, SQLAlchemy, Alembic
*   **DevOps**: Docker, Docker Compose

---

## 📁 โครงสร้างโปรเจกต์ (Directory Guide)

```
earth-pulse/
├── README.md                  # คู่มือโครงการ (ไฟล์นี้)
├── docker-compose.yml         # ออร์เคสตราสำหรับการเปิดใช้งานแบบ Multi-tier Container
├── database/
│   └── schema.sql             # คำสั่งสร้างตาราง PostgreSQL และข้อมูลจำลองภาษาไทย
├── backend/                   # FastAPI Backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # จุดเริ่มและเราเตอร์ API, WebSocket Simulator
│   │   ├── database.py        # การเชื่อมต่อฐานข้อมูล (รองรับ SQL Fallback)
│   │   ├── models.py          # SQLAlchemy Models สำหรับภัยพิบัติและข่าวสาร
│   │   ├── schemas.py         # Pydantic Schemas สำหรับรับ-ส่งข้อมูล
│   │   └── crud.py            # คำสั่งจัดการฐานข้อมูลและการ Seed ข้อมูล
│   └── requirements.txt       # ปลั๊กอินของ Python
└── frontend/                  # Next.js Frontend
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts      # ตั้งค่าสีนีออน Dark Theme
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx       # ส่วนเพจควบคุมแดชบอร์ดหลัก
        │   └── globals.css    # นำเข้า CSS และ MapLibre Style
        ├── components/
        │   ├── DisasterMap.tsx # จัดการแผนที่ MapLibre GL & Markers
        │   ├── ControlPanel.tsx # เมนูด้านข้างเปิด/ปิดชั้นข้อมูล
        │   ├── LiveFeed.tsx   # ฟีดข้อมูลตามลำดับเวลาด้านล่าง
        │   ├── SearchFilter.tsx # ตัวค้นหาและฟิลเตอร์ด้านบน
        │   └── DetailModal.tsx # การ์ดแสดงผลขวาเมื่อคลิกจุดภัยพิบัติ
        └── types/
            └── index.ts
```

---

## 📦 วิธีการติดตั้งและรันระบบ (Setup & Installation)

ระบบนี้ถูกออกแบบมาเป็นอย่างดีให้รันได้ 2 วิธี คือผ่าน Docker Compose (แนะนำ) หรือแบบรันแยกด้วยมือทีละตัว

### วิธีที่ 1: รันผ่าน Docker Compose (รันเซ็ตเดียวทั้งหมดพร้อม PostgreSQL)

1. ดาวน์โหลดโปรเจกต์และเข้าสู่โฟลเดอร์หลัก:
   ```bash
   cd earth-pulse
   ```
2. สั่งเริ่มระบบตู้คอนเทนเนอร์:
   ```bash
   docker-compose up --build
   ```
3. ตัวควบคุมและหน้าเว็บจะพร้อมใช้งานที่:
   *   **หน้าเว็บแดชบอร์ด (Frontend)**: http://localhost:3000
   *   **ระบบตรวจสอบ API (FastAPI Backend)**: http://localhost:8000/docs
   *   **การอัปเดตสด (WebSockets)**: ws://localhost:8000/ws/live

---

### วิธีที่ 2: รันแบบแยกทีละฝั่งสำหรับพัฒนาในเครื่อง (Manual Setup)

ระบบมีระบบ **Fallback** ภายในตัวเครื่อง หากตรวจไม่พบดาต้าเบส PostgreSQL หลังบ้านจะเปิดฐานข้อมูลในรูปแบบ **SQLite** เสมือน (`earth_pulse.db`) ภายในเครื่องเพื่อความยืดหยุ่นในการเขียนทดสอบโค้ด

#### ขั้นตอนฝั่ง Backend (FastAPI):
1. เปิด Terminal เข้าไปที่โฟลเดอร์หลังบ้าน:
   ```bash
   cd backend
   ```
2. ติดตั้งปลั๊กอิน (แนะนำให้ทำบน Virtual Environment):
   ```bash
   pip install -r requirements.txt
   ```
3. สั่งรันเซิร์ฟเวอร์หลังบ้าน:
   ```bash
   uvicorn app.main:app --reload --port 8000  python -m uvicorn app.main:app --reload --port 8000
   ```

#### ขั้นตอนฝั่ง Frontend (Next.js):
1. เปิด Terminal ใหม่แล้วเข้าไปที่โฟลเดอร์หน้าบ้าน:
   ```bash
   cd frontend
   ```
2. ติดตั้ง Node.js Modules:
   ```bash
   pnpm install  # หรือ npm install / yarn install
   ```
3. สั่งรันนักพัฒนาเว็บหน้าบ้าน:
   ```bash
   pnpm dev      # หน้าเว็บจะเริ่มที่ http://localhost:3000
   ```

---

