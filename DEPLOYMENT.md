# دليل النشر الكامل - المستشار AI

## المتطلبات الأساسية

1. حساب Supabase (مجاني)
2. مفتاح Gemini API من Google AI Studio
3. حساب Vercel للنشر (اختياري)

## الخطوة 1: إعداد Supabase

### إنشاء المشروع

1. اذهب إلى [Supabase](https://supabase.com)
2. أنشئ مشروع جديد
3. احفظ معلومات الاتصال:
   - Project URL
   - Anon/Public Key

### تنفيذ قاعدة البيانات

1. اذهب إلى **SQL Editor** في لوحة تحكم Supabase
2. افتح ملف `supabase/migrations/create_mustashar_database.sql`
3. انسخ المحتوى والصقه في SQL Editor
4. اضغط **Run** لتنفيذ الأمر
5. كرر نفس العملية لملف `supabase/migrations/add_sample_legal_templates_fixed.sql`

### نشر Edge Functions

تم نشر Edge Functions تلقائياً عبر الأداة! إذا كنت تريد نشرها يدوياً:

```bash
npx supabase login
npx supabase link --project-ref your-project-ref
npx supabase functions deploy analyze-legal
npx supabase functions deploy extract-text
```

### إضافة Secrets

1. اذهب إلى **Edge Functions > Secrets** في لوحة تحكم Supabase
2. أضف السر التالي:
   - Key: `GEMINI_API_KEY`
   - Value: مفتاح Gemini API الخاص بك

للحصول على مفتاح Gemini API:
1. اذهب إلى [Google AI Studio](https://makersuite.google.com/app/apikey)
2. أنشئ مفتاح API جديد
3. انسخ المفتاح

## الخطوة 2: إعداد المشروع محلياً

### تثبيت المكتبات

```bash
npm install
```

### إعداد متغيرات البيئة

أنشئ ملف `.env` في جذر المشروع:

```bash
cp .env.example .env
```

أضف قيم المتغيرات:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### تشغيل المشروع

```bash
npm run dev
```

المشروع سيعمل على `http://localhost:5173`

## الخطوة 3: النشر على Vercel

### الطريقة الأولى: من خلال GitHub

1. ارفع المشروع إلى GitHub
2. اذهب إلى [Vercel](https://vercel.com)
3. اضغط **New Project**
4. استورد المستودع من GitHub
5. أضف متغيرات البيئة:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. اضغط **Deploy**

### الطريقة الثانية: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel
```

## الخطوة 4: إنشاء حساب الأدمن

1. افتح المشروع المنشور
2. سجل حساب جديد باستخدام البريد الإلكتروني: `bishoysamy390@gmail.com`
3. سيحصل هذا الحساب تلقائياً على صلاحيات الأدمن

## الخطوة 5: التحقق من عمل النظام

### اختبار الوظائف الأساسية

1. **تسجيل الدخول**: تأكد من أن تسجيل الدخول يعمل
2. **الرصيد**: تحقق من أن كل مستخدم جديد يحصل على 3 نقاط
3. **التحليل**: جرب أحد الشخصيات (محامي استشاري مثلاً)
4. **رفع الملفات**: جرب رفع ملف PDF أو صورة
5. **الكاميرا**: اختبر OCR عبر الكاميرا
6. **المحادثة**: جرب الاستشارة الفورية
7. **النماذج**: افتح النماذج القانونية وجرب إنشاء مستند
8. **لوحة الأدمن**: سجل دخول كأدمن وجرب شحن رصيد

### اختبار الأمان

1. حاول الوصول إلى `/admin` بحساب عادي (يجب أن يتم رفض الوصول)
2. حاول استخدام الخدمات برصيد صفر (يجب ظهور رسالة خطأ)
3. تحقق من أن المستخدمين لا يمكنهم رؤية بيانات بعضهم البعض

## نظام الدفع عبر واتساب

رابط واتساب ديناميكي متاح في صفحة التسجيل يحتوي على:
- اسم المستخدم
- البريد الإلكتروني
- رقم الهاتف

الرقم المستخدم: +201130031531

## استكشاف الأخطاء

### Edge Functions لا تعمل

- تأكد من نشر Edge Functions
- تأكد من إضافة `GEMINI_API_KEY` في Secrets
- تحقق من Logs في لوحة تحكم Supabase

### RLS Errors

- تأكد من تنفيذ جميع migrations بشكل صحيح
- تحقق من أن الجداول لها policies مفعلة

### CORS Errors

- تأكد من أن Edge Functions تحتوي على CORS headers
- تحقق من أن `VITE_SUPABASE_URL` صحيح

## الدعم الفني

للدعم أو الاستفسارات:
- البريد: Infaalmustasharai@gmail.com
- واتساب: +201130031531

---

تم بناء المشروع بأحدث التقنيات والممارسات الأمنية.
جميع الحقوق محفوظة © 2024 المستشار AI
