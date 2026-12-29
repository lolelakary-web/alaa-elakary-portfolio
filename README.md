# Alaa Essam Elakary — Portfolio & Admin CMS

بورتفوليو ثنائي اللغة (**عربي RTL / إنجليزي LTR**) بالطابع **الدارك الفاخر** مع لوحة تحكم حقيقية مبنية على **Node.js + Express + SQLite (`node:sqlite`)** ورفع صور حقيقي.

---

## التشغيل المحلي (Local Run)

يتطلب **Node.js 22.5+**:

```bash
npm install
npm start
```

- الواجهة الرئيسية: `http://localhost:3000`
- لوحة التحكم: `http://localhost:3000/admin`
- فحص الحالة: `http://localhost:3000/api/health`

بيانات الدخول الافتراضية عند أول تشغيل (يمكن تغييرها عبر `.env` أو من قسم **الأمان والحساب** داخل لوحة التحكم):
- المستخدم: `admin`
- كلمة المرور: `Alaa@2026` (أو قيمة `ADMIN_INITIAL_PASSWORD`)

---

## النشر أونلاين (Production Deployment)

المشروع مجهّز بملفات النشر الجاهزة لأشهر الاستضافات:
- **`Dockerfile` + `.dockerignore`** — يعمل على أي VPS أو استضافة حاويات مع `VOLUME` لقاعدة البيانات والصور.
- **`render.yaml`** — للنشر المباشر على **Render** (مع Disk دائم لقاعدة البيانات والصور في `/var/data`).
- **`railway.json`** — للنشر المباشر على **Railway** (اربط Volume على `/app/data` و`/app/uploads` أو اضبط `DATA_DIR` و`UPLOAD_DIR`).

### ملاحظة مهمة عن الصور الأساسية
الصور الأساسية (`hero-alaa.png` و`about-alaa.jpg`) محفوظة داخل `seed-assets/`. عند أول تشغيل على استضافة جديدة بمساحة تخزين فارغة (`UPLOAD_DIR`)، السيرفر ينسخها تلقائياً إلى `UPLOAD_DIR` حتى يظهر البورتفوليو بصورك فوراً.

### خطوات النشر السريعة (Railway / Render)
1. ارفع هذا المجلد إلى مستودع GitHub خاص بك.
2. أنشئ مشروع جديد على **Railway** أو **Render** واربطه بالمستودع.
3. فعّل **Persistent Volume / Disk** واضبط:
   - `DATA_DIR` (مثلاً `/var/data/db`)
   - `UPLOAD_DIR` (مثلاً `/var/data/uploads`)
   - `ADMIN_INITIAL_PASSWORD` (كلمة مرور قوية للوحة التحكم)
4. بعد النشر افتح `/admin` وابدأ في إضافة مشاريعك وتعديل أي نص أو صورة مباشرة!
