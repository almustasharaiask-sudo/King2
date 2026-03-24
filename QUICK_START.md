# البدء السريع - المستشار AI

## 3 خطوات فقط للبدء

### الخطوة 1: إعداد Supabase (5 دقائق)

1. أنشئ حساب على [supabase.com](https://supabase.com)
2. أنشئ مشروع جديد
3. انتقل إلى **SQL Editor** ونفذ:
   - `supabase/migrations/create_mustashar_database.sql`
   - `supabase/migrations/add_sample_legal_templates_fixed.sql`
4. انتقل إلى **Edge Functions > Secrets** وأضف:
   - `GEMINI_API_KEY` (احصل عليه من [Google AI Studio](https://makersuite.google.com/app/apikey))

### الخطوة 2: تشغيل المشروع محلياً (2 دقيقة)

```bash
npm install
cp .env.example .env
# أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env
npm run dev
```

### الخطوة 3: إنشاء حساب الأدمن (1 دقيقة)

1. افتح `http://localhost:5173`
2. سجل حساب بالبريد: `bishoysamy390@gmail.com`
3. ستحصل تلقائياً على صلاحيات الأدمن

## تم! 🎉

الآن يمكنك:
- استخدام جميع الشخصيات القانونية الخمس
- رفع ملفات والتقاط صور
- الحصول على استشارات فورية
- إنشاء مستندات قانونية
- إدارة المستخدمين كأدمن

## النشر على الإنترنت (5 دقائق)

### باستخدام Vercel

```bash
npm install -g vercel
vercel login
vercel
# أضف متغيرات البيئة عندما يطلب منك
```

أو ارفع على GitHub واستورد في Vercel.

## المساعدة

- راجع `README.md` للتفاصيل الكاملة
- راجع `DEPLOYMENT.md` لدليل النشر المفصل
- راجع `PROJECT_SUMMARY.md` لملخص كامل

## الدعم

- البريد: Infaalmustasharai@gmail.com
- واتساب: +201130031531
