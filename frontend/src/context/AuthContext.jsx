import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRecovering, setIsRecovering] = useState(false);

  useEffect(() => {
    // 1. Initial Session Check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchProfile(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    // 2. Setup subscription listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovering(true);
        setLoading(false);
      } else if (session) {
        await fetchProfile(session.user);
      } else {
        setUser(null);
        setIsRecovering(false);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (supabaseUser) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();

      if (error) {
        // Trigger might have delay, so if profile is not found, fallback to metadata name
        setUser({
          id: supabaseUser.id,
          email: supabaseUser.email,
          name: supabaseUser.user_metadata?.name || '',
          brandName: '',
          waNumber: '',
          logoUrl: '',
          bankName: '',
          bankAccount: '',
          bankBeneficiary: ''
        });
      } else {
        setUser({
          id: supabaseUser.id,
          email: supabaseUser.email,
          name: data?.name || supabaseUser.user_metadata?.name || '',
          brandName: data?.brand_name || '',
          waNumber: data?.wa_number || '',
          logoUrl: data?.logo_url || '',
          bankName: data?.bank_name || '',
          bankAccount: data?.bank_account || '',
          bankBeneficiary: data?.bank_beneficiary || ''
        });
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true };
  };

  const register = async (email, password, name) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name }
      }
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true };
  };

  const updateAccount = async (brandName, waNumber, logoUrl, bankName, bankAccount, bankBeneficiary) => {
    if (!user) return { success: false, message: 'Tidak terautentikasi' };
    
    // First, update profiles table
    const { error } = await supabase
      .from('profiles')
      .update({
        brand_name: brandName,
        wa_number: waNumber,
        logo_url: logoUrl || user.logoUrl,
        bank_name: bankName,
        bank_account: bankAccount,
        bank_beneficiary: bankBeneficiary
      })
      .eq('id', user.id);

    if (error) {
      return { success: false, message: error.message };
    }

    // Refresh profile state
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await fetchProfile(session.user);
    }
    return { success: true, message: 'Profil disimpan.' };
  };

  const logout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
  };

  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: 'Tautan pemulihan kata sandi telah dikirim ke email Anda.' };
  };

  const completePasswordReset = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { success: false, message: error.message };
    }
    setIsRecovering(false);
    return { success: true, message: 'Kata sandi berhasil diperbarui.' };
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      isRecovering, 
      setIsRecovering, 
      login, 
      register, 
      updateAccount, 
      logout, 
      resetPassword,
      completePasswordReset
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
