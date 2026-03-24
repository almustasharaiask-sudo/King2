import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'user' | 'admin';
  credits: number;
  country_id?: string;
  language: 'ar' | 'en' | 'fr';
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Country {
  id: string;
  name_ar: string;
  name_en: string;
  name_fr: string;
  code: string;
  currency_code: string;
  currency_symbol: string;
  language: string;
  legal_system?: string;
  flag_emoji?: string;
}

export interface Analysis {
  id: string;
  user_id: string;
  personality_type: 'consultant' | 'defense' | 'judge' | 'analyst' | 'financial';
  input_text: string;
  result_text: string;
  file_name?: string;
  risk_assessment: {
    red: number;
    yellow: number;
    green: number;
  };
  country_id?: string;
  language: string;
  credits_used: number;
  created_at: string;
}

export interface LegalTemplate {
  id: string;
  country_id?: string;
  title_ar: string;
  title_en: string;
  title_fr: string;
  category: 'contracts' | 'lawsuits' | 'requests' | 'documents' | 'agreements';
  description_ar?: string;
  description_en?: string;
  description_fr?: string;
  template_content: string;
  required_fields: string[];
  is_active: boolean;
  created_at: string;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  transaction_type: 'charge' | 'deduct' | 'refund' | 'bonus';
  description?: string;
  admin_id?: string;
  balance_after: number;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  messages: ChatMessage[];
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
