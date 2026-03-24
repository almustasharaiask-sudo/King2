import { supabase } from './supabase';

const ADMIN_EMAIL = 'bishoysamy390@gmail.com';

export async function signUp(email: string, password: string, name: string, phone: string, countryId: string, language: 'ar' | 'en' | 'fr') {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  if (!data.user) throw new Error('فشل إنشاء الحساب');

  const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user';

  const { error: profileError } = await supabase.from('profiles').insert({
    id: data.user.id,
    email,
    name,
    phone,
    role,
    credits: 3,
    country_id: countryId,
    language,
    is_active: true,
  });

  if (profileError) throw profileError;

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
}

export async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) throw error;
  return data;
}

export function isAdmin(profile: { role: string } | null): boolean {
  return profile?.role === 'admin';
}
