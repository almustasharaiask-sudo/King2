import { useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useCredits() {
  const { profile, refreshProfile } = useAuth();

  const deductCredit = useCallback(
    async (amount: number = 1, description?: string) => {
      if (!profile) throw new Error('لم يتم تسجيل الدخول');
      if (profile.credits < amount) throw new Error('رصيد غير كافٍ');

      const { error } = await supabase.rpc('adjust_user_credits', {
        p_user_id: profile.id,
        p_amount: -amount,
        p_transaction_type: 'deduct',
        p_description: description || `خصم ${amount} رصيد`,
      });

      if (error) throw error;
      await refreshProfile();
    },
    [profile, refreshProfile]
  );

  const addCredit = useCallback(
    async (amount: number, description?: string, adminId?: string) => {
      if (!profile) throw new Error('لم يتم تسجيل الدخول');

      const { error } = await supabase.rpc('adjust_user_credits', {
        p_user_id: profile.id,
        p_amount: amount,
        p_transaction_type: 'charge',
        p_description: description || `إضافة ${amount} رصيد`,
        p_admin_id: adminId,
      });

      if (error) throw error;
      await refreshProfile();
    },
    [profile, refreshProfile]
  );

  return {
    credits: profile?.credits ?? 0,
    deductCredit,
    addCredit,
  };
}
