/*
  # إنشاء قاعدة بيانات المستشار AI الكاملة

  ## الجداول الجديدة
  
  ### 1. countries (الدول العربية الـ 22)
    - `id` (uuid, primary key)
    - `name_ar` - الاسم بالعربية
    - `name_en` - الاسم بالإنجليزية
    - `name_fr` - الاسم بالفرنسية
    - `code` - كود الدولة
    - `currency_code` - كود العملة
    - `currency_symbol` - رمز العملة
    - `language` - اللغة الافتراضية
    - `legal_system` - النظام القانوني
    - `flag_emoji` - علم الدولة
    
  ### 2. profiles (ملفات المستخدمين)
    - `id` (uuid, references auth.users)
    - `email` - البريد الإلكتروني
    - `name` - الاسم الكامل
    - `phone` - رقم الهاتف
    - `role` - الدور (user/admin)
    - `credits` - الرصيد المتبقي
    - `country_id` - الدولة
    - `language` - اللغة المفضلة
    - `avatar_url` - صورة الملف الشخصي
    
  ### 3. analyses (التحليلات القانونية)
    - `id` (uuid, primary key)
    - `user_id` - المستخدم
    - `personality_type` - نوع الشخصية (consultant/defense/judge/analyst/financial)
    - `input_text` - النص المدخل
    - `result_text` - نتيجة التحليل
    - `file_name` - اسم الملف المرفوع
    - `risk_assessment` - تقييم المخاطر
    - `country_id` - الدولة
    
  ### 4. legal_templates (النماذج القانونية)
    - `id` (uuid, primary key)
    - `country_id` - الدولة
    - `title_ar/en/fr` - العنوان
    - `category` - الفئة (عقود/دعاوى/طلبات)
    - `template_content` - محتوى النموذج
    - `required_fields` - الحقول المطلوبة
    
  ### 5. credit_transactions (معاملات الرصيد)
    - `id` (uuid, primary key)
    - `user_id` - المستخدم
    - `amount` - المبلغ
    - `transaction_type` - نوع المعاملة
    - `description` - الوصف
    - `admin_id` - معرف الأدمن (في حالة الشحن)
    
  ### 6. chat_sessions (جلسات المحادثة)
    - `id` (uuid, primary key)
    - `user_id` - المستخدم
    - `messages` - الرسائل (jsonb)
    - `status` - الحالة
    
  ## الأمان
    - تفعيل RLS على جميع الجداول
    - سياسات صارمة للوصول
    - الأدمن له صلاحيات كاملة
*/

-- جدول الدول العربية الـ 22
CREATE TABLE IF NOT EXISTS countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  name_en text NOT NULL,
  name_fr text NOT NULL,
  code text UNIQUE NOT NULL,
  currency_code text NOT NULL,
  currency_symbol text NOT NULL,
  language text DEFAULT 'ar',
  legal_system text,
  flag_emoji text,
  created_at timestamptz DEFAULT now()
);

-- إدراج الدول العربية
INSERT INTO countries (name_ar, name_en, name_fr, code, currency_code, currency_symbol, flag_emoji, legal_system) VALUES
('مصر', 'Egypt', 'Égypte', 'EG', 'EGP', 'ج.م', '🇪🇬', 'مدني'),
('السعودية', 'Saudi Arabia', 'Arabie Saoudite', 'SA', 'SAR', 'ر.س', '🇸🇦', 'إسلامي'),
('الإمارات', 'UAE', 'Émirats', 'AE', 'AED', 'د.إ', '🇦🇪', 'مدني-إسلامي'),
('الكويت', 'Kuwait', 'Koweït', 'KW', 'KWD', 'د.ك', '🇰🇼', 'مدني-إسلامي'),
('قطر', 'Qatar', 'Qatar', 'QA', 'QAR', 'ر.ق', '🇶🇦', 'مدني-إسلامي'),
('البحرين', 'Bahrain', 'Bahreïn', 'BH', 'BHD', 'د.ب', '🇧🇭', 'مدني-إسلامي'),
('عمان', 'Oman', 'Oman', 'OM', 'OMR', 'ر.ع', '🇴🇲', 'إسلامي'),
('الأردن', 'Jordan', 'Jordanie', 'JO', 'JOD', 'د.أ', '🇯🇴', 'مدني'),
('لبنان', 'Lebanon', 'Liban', 'LB', 'LBP', 'ل.ل', '🇱🇧', 'مدني'),
('العراق', 'Iraq', 'Irak', 'IQ', 'IQD', 'د.ع', '🇮🇶', 'مدني-إسلامي'),
('فلسطين', 'Palestine', 'Palestine', 'PS', 'ILS', '₪', '🇵🇸', 'مدني'),
('سوريا', 'Syria', 'Syrie', 'SY', 'SYP', 'ل.س', '🇸🇾', 'مدني'),
('اليمن', 'Yemen', 'Yémen', 'YE', 'YER', 'ر.ي', '🇾🇪', 'إسلامي'),
('ليبيا', 'Libya', 'Libye', 'LY', 'LYD', 'د.ل', '🇱🇾', 'مدني-إسلامي'),
('السودان', 'Sudan', 'Soudan', 'SD', 'SDG', 'ج.س', '🇸🇩', 'مدني-إسلامي'),
('تونس', 'Tunisia', 'Tunisie', 'TN', 'TND', 'د.ت', '🇹🇳', 'مدني'),
('الجزائر', 'Algeria', 'Algérie', 'DZ', 'DZD', 'د.ج', '🇩🇿', 'مدني'),
('المغرب', 'Morocco', 'Maroc', 'MA', 'MAD', 'د.م', '🇲🇦', 'مدني'),
('موريتانيا', 'Mauritania', 'Mauritanie', 'MR', 'MRU', 'أ.م', '🇲🇷', 'إسلامي'),
('الصومال', 'Somalia', 'Somalie', 'SO', 'SOS', 'ش.ص', '🇸🇴', 'إسلامي'),
('جيبوتي', 'Djibouti', 'Djibouti', 'DJ', 'DJF', 'ف.ج', '🇩🇯', 'مدني'),
('جزر القمر', 'Comoros', 'Comores', 'KM', 'KMF', 'ف.ق', '🇰🇲', 'إسلامي')
ON CONFLICT (code) DO NOTHING;

-- جدول الملفات الشخصية
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text,
  role text DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  credits integer DEFAULT 3 CHECK (credits >= 0),
  country_id uuid REFERENCES countries(id),
  language text DEFAULT 'ar' CHECK (language IN ('ar', 'en', 'fr')),
  avatar_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- جدول التحليلات
CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  personality_type text NOT NULL CHECK (personality_type IN ('consultant', 'defense', 'judge', 'analyst', 'financial')),
  input_text text NOT NULL,
  result_text text NOT NULL,
  file_name text,
  risk_assessment jsonb DEFAULT '{"red": 0, "yellow": 0, "green": 0}'::jsonb,
  country_id uuid REFERENCES countries(id),
  language text DEFAULT 'ar',
  credits_used integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- جدول النماذج القانونية
CREATE TABLE IF NOT EXISTS legal_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid REFERENCES countries(id) ON DELETE CASCADE,
  title_ar text NOT NULL,
  title_en text NOT NULL,
  title_fr text NOT NULL,
  category text NOT NULL CHECK (category IN ('contracts', 'lawsuits', 'requests', 'documents', 'agreements')),
  description_ar text,
  description_en text,
  description_fr text,
  template_content text NOT NULL,
  required_fields jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- جدول معاملات الرصيد
CREATE TABLE IF NOT EXISTS credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount integer NOT NULL,
  transaction_type text NOT NULL CHECK (transaction_type IN ('charge', 'deduct', 'refund', 'bonus')),
  description text,
  admin_id uuid REFERENCES profiles(id),
  balance_after integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- جدول جلسات المحادثة
CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text DEFAULT 'محادثة جديدة',
  messages jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- جدول المستندات المولدة
CREATE TABLE IF NOT EXISTS generated_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  template_id uuid REFERENCES legal_templates(id),
  title text NOT NULL,
  content text NOT NULL,
  file_url text,
  input_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- دالة لضبط الرصيد
CREATE OR REPLACE FUNCTION adjust_user_credits(
  p_user_id uuid,
  p_amount integer,
  p_transaction_type text,
  p_description text DEFAULT NULL,
  p_admin_id uuid DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current_credits integer;
  v_new_credits integer;
BEGIN
  -- الحصول على الرصيد الحالي
  SELECT credits INTO v_current_credits
  FROM profiles
  WHERE id = p_user_id
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;
  
  -- حساب الرصيد الجديد
  v_new_credits := v_current_credits + p_amount;
  
  IF v_new_credits < 0 THEN
    RAISE EXCEPTION 'Insufficient credits';
  END IF;
  
  -- تحديث الرصيد
  UPDATE profiles
  SET credits = v_new_credits, updated_at = now()
  WHERE id = p_user_id;
  
  -- تسجيل المعاملة
  INSERT INTO credit_transactions (user_id, amount, transaction_type, description, admin_id, balance_after)
  VALUES (p_user_id, p_amount, p_transaction_type, p_description, p_admin_id, v_new_credits);
  
  RETURN true;
END;
$$;

-- تفعيل RLS على جميع الجداول
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_documents ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان لـ profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- سياسات الأمان لـ analyses
CREATE POLICY "Users can view own analyses"
  ON analyses FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can insert own analyses"
  ON analyses FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all analyses"
  ON analyses FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- سياسات الأمان لـ legal_templates
CREATE POLICY "Anyone can view active templates"
  ON legal_templates FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage templates"
  ON legal_templates FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- سياسات الأمان لـ credit_transactions
CREATE POLICY "Users can view own transactions"
  ON credit_transactions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "System can insert transactions"
  ON credit_transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- سياسات الأمان لـ chat_sessions
CREATE POLICY "Users can manage own chat sessions"
  ON chat_sessions FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all chat sessions"
  ON chat_sessions FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- سياسات الأمان لـ generated_documents
CREATE POLICY "Users can manage own documents"
  ON generated_documents FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all documents"
  ON generated_documents FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- إنشاء فهارس للأداء
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id ON credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_legal_templates_country_id ON legal_templates(country_id);
CREATE INDEX IF NOT EXISTS idx_generated_documents_user_id ON generated_documents(user_id);