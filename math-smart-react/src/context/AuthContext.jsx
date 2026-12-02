import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import {
  normalizeRole,
  getDefaultDashboardPath,
  getRoleNameArabic,
  canAccessScreen,
  canRoleAccessPath,
  ROLE_META
} from '../config/rbac';

const LEGACY_STORAGE_KEYS = [
  'math_smart_demo_user_v1',
  'math_smart_latest_result_v1',
  'math_smart_solved_problems_v1',
  'math_smart_problem_answers_v1',
  'math_smart_problems_xp_v1'
];

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isValidUuid = (value) => typeof value === 'string' && UUID_REGEX.test(value);

const clearSessionCaches = () => {
  if (typeof window === 'undefined') return;
  try {
    LEGACY_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage cleanup errors
  }
};

const AuthContext = createContext({
  role: 'guest',
  accountStatus: 'active',
  user: null,
  session: null,
  isAuthenticated: false,
  authLoading: true,
  authError: null,
  isLiveBackend: isSupabaseConfigured,
  logout: async () => {},
  refreshProfile: async () => null,
  updateProfile: async () => ({ success: false }),
  loginWithSupabase: async () => ({ success: false }),
  registerWithSupabase: async () => ({ success: false }),
  resetPassword: async () => ({ success: false }),
  updatePassword: async () => ({ success: false }),
  canAccessScreen,
  canRoleAccessPath,
  getDefaultDashboardPath,
  getRoleNameArabic
});

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('guest');
  const [accountStatus, setAccountStatus] = useState('active');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(isSupabaseConfigured));
  const [authError, setAuthError] = useState(null);
  const isLiveBackend = isSupabaseConfigured;

  const resetToGuest = useCallback(() => {
    setSession(null);
    setRole('guest');
    setAccountStatus('active');
    setUser(null);
  }, []);

  // Fetch authoritative role & status exclusively from public.profiles
  const fetchAuthoritativeProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser || !isValidUuid(authUser.id)) {
      resetToGuest();
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role, status, grade, school, parent_phone, avatar_url, xp, level, streak, accuracy')
        .eq('id', authUser.id)
        .single();

      if (error) {
        throw error;
      }

      if (!data) {
        resetToGuest();
        return null;
      }

      const verifiedRole = normalizeRole(data.role);
      const verifiedStatus = data.status || 'active';

      if (verifiedRole === 'guest') {
        resetToGuest();
        return null;
      }

      const mappedUser = {
        id: data.id,
        email: data.email || authUser.email,
        name: data.full_name || authUser.email?.split('@')[0] || 'مستخدم المنصة',
        role: verifiedRole,
        status: verifiedStatus,
        grade: data.grade || 'الصف السادس الابتدائي',
        school: data.school || 'مدرسة رواد المعرفة',
        parentPhone: data.parent_phone || '',
        xp: data.xp ?? 100,
        level: data.level ?? 1,
        streak: data.streak ?? 1,
        accuracy: data.accuracy ?? 95,
        avatar: data.avatar_url || '/assets/avatar_fahad_hero.svg'
      };

      setRole(verifiedRole);
      setAccountStatus(verifiedStatus);
      setUser(mappedUser);
      setAuthError(null);

      return mappedUser;
    } catch (err) {
      console.error('Failed to verify authoritative profile:', err);
      setAuthError('تعذر التحقق من صلاحيات الحساب من الخادم.');
      resetToGuest();
      return null;
    }
  }, [resetToGuest]);

  // Initialize and keep Supabase session synchronized
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      resetToGuest();
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    const verifySession = async () => {
      try {
        setAuthLoading(true);
        const { data: { session: activeSession }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        if (!isMounted) return;

        if (activeSession?.user) {
          setSession(activeSession);
          await fetchAuthoritativeProfile(activeSession.user);
        } else {
          resetToGuest();
        }
      } catch (err) {
        console.warn('Session verification notice:', err.message);
        if (isMounted) resetToGuest();
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    verifySession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!isMounted) return;

      if (event === 'SIGNED_OUT' || !nextSession?.user) {
        clearSessionCaches();
        resetToGuest();
        setAuthLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        setSession(nextSession);
        await fetchAuthoritativeProfile(nextSession.user);
        setAuthLoading(false);
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [fetchAuthoritativeProfile, resetToGuest]);

  const refreshProfile = useCallback(async () => {
    if (!supabase || !session?.user) return null;
    return fetchAuthoritativeProfile(session.user);
  }, [session, fetchAuthoritativeProfile]);

  const updateProfile = useCallback(async (fields) => {
    if (!isSupabaseConfigured || !supabase || !isValidUuid(user?.id)) {
      return { success: false, error: 'يجب تسجيل الدخول لتحديث الملف الشخصي.' };
    }

    try {
      // Never send role, status, xp, or level from client updates
      const payload = { updated_at: new Date().toISOString() };
      if (fields.name !== undefined) payload.full_name = String(fields.name).trim();
      if (fields.grade !== undefined) payload.grade = fields.grade;
      if (fields.school !== undefined) payload.school = String(fields.school).trim();
      if (fields.avatar !== undefined) payload.avatar_url = fields.avatar;
      if (fields.parentPhone !== undefined) payload.parent_phone = String(fields.parentPhone).trim();

      const { error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', user.id);

      if (error) throw error;

      setUser((prev) => (prev ? {
        ...prev,
        ...(fields.name !== undefined ? { name: payload.full_name } : {}),
        ...(fields.grade !== undefined ? { grade: payload.grade } : {}),
        ...(fields.school !== undefined ? { school: payload.school } : {}),
        ...(fields.avatar !== undefined ? { avatar: payload.avatar_url } : {}),
        ...(fields.parentPhone !== undefined ? { parentPhone: payload.parent_phone } : {})
      } : prev));

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [user?.id]);

  // Unified Supabase Email/Password Sign In (Role is NEVER accepted from UI)
  const loginWithSupabase = useCallback(async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'نظام المصادقة (Supabase) غير مهيأ. تأكد من إعداد متغيرات البيئة VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY.'
      };
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { success: false, error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' };
    }

    try {
      setAuthError(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (error) {
        if (error.message?.toLowerCase().includes('email not confirmed')) {
          return { success: false, error: 'يرجى تأكيد بريدك الإلكتروني أولاً عبر الرابط المرسل إليك.' };
        }
        if (error.message?.toLowerCase().includes('invalid login credentials')) {
          return { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
        }
        throw error;
      }

      if (!data?.session || !data?.user) {
        return { success: false, error: 'تعذر إنشاء جلسة دخول صالحة.' };
      }

      setSession(data.session);
      const verifiedUser = await fetchAuthoritativeProfile(data.user);

      if (!verifiedUser) {
        await supabase.auth.signOut();
        return { success: false, error: 'لم يتم العثور على ملف صلاحيات صالح لهذا الحساب.' };
      }

      if (verifiedUser.status === 'suspended') {
        await supabase.auth.signOut();
        resetToGuest();
        return { success: false, error: 'تم إيقاف هذا الحساب مؤقتاً. تواصل مع إدارة المنصة.' };
      }

      return {
        success: true,
        user: verifiedUser,
        role: verifiedUser.role,
        status: verifiedUser.status
      };
    } catch (err) {
      const msg = err.message || 'حدث خطأ أثناء تسجيل الدخول.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  }, [fetchAuthoritativeProfile, resetToGuest]);

  // Strict Public Sign Up (Only student, parent, or pending teacher — NEVER admin)
  const registerWithSupabase = useCallback(async ({
    email,
    password,
    fullName,
    accountType = 'student',
    grade,
    school,
    parentPhone,
    avatarUrl
  }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'نظام التسجيل السحابي (Supabase) غير مهيأ في هذه البيئة.'
      };
    }

    const allowedPublicTypes = ['student', 'parent', 'teacher'];
    if (!allowedPublicTypes.includes(accountType)) {
      return { success: false, error: 'نوع الحساب المطلوب غير متاح للتسجيل العام.' };
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(fullName || '').trim();

    if (!cleanName || cleanName.length < 3) {
      return { success: false, error: 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).' };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'يرجى إدخال بريد إلكتروني صحيح.' };
    }
    if (!password || password.length < 6) {
      return { success: false, error: 'كلمة المرور يجب أن لا تقل عن 6 أحرف أو أرقام.' };
    }

    try {
      setAuthError(null);
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
          data: {
            full_name: cleanName,
            role: accountType,
            grade: grade || 'الصف السادس الابتدائي',
            school: school || 'مدرسة رواد المعرفة',
            parent_phone: parentPhone || '',
            avatar_url: avatarUrl || '/assets/avatar_fahad_hero.svg'
          }
        }
      });

      if (error) {
        if (error.message?.toLowerCase().includes('already registered')) {
          return { success: false, error: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.' };
        }
        throw error;
      }

      // Supabase returns identities: [] when email already exists under email confirmation mode
      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          success: false,
          error: 'هذا البريد الإلكتروني مسجل مسبقاً، يمكنك تسجيل الدخول أو استعادة كلمة المرور.'
        };
      }

      if (data?.session && data?.user) {
        setSession(data.session);
        const verifiedUser = await fetchAuthoritativeProfile(data.user);
        return {
          success: true,
          user: verifiedUser,
          role: verifiedUser?.role || accountType,
          status: verifiedUser?.status || (accountType === 'teacher' ? 'pending' : 'active'),
          requiresEmailConfirmation: false
        };
      }

      return {
        success: true,
        user: data?.user || null,
        role: accountType,
        status: accountType === 'teacher' ? 'pending' : 'active',
        requiresEmailConfirmation: true
      };
    } catch (err) {
      const msg = err.message || 'تعذر إنشاء الحساب الجديد.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  }, [fetchAuthoritativeProfile]);

  const resetPassword = useCallback(async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'خدمة استعادة كلمة المرور غير متوفرة بدون ربط Supabase.' };
    }
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'يرجى إدخال بريد إلكتروني صحيح.' };
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/forgot-password` : undefined
      });
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const updatePassword = useCallback(async (_currentPassword, newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'خدمة تحديث كلمة المرور تتطلب اتصال Supabase.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' };
    }
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Signout warning:', err);
    } finally {
      clearSessionCaches();
      resetToGuest();
    }
  }, [resetToGuest]);

  const isAuthenticated = Boolean(session && user && role !== 'guest');

  const value = useMemo(() => ({
    role,
    accountStatus,
    user,
    session,
    isAuthenticated,
    authLoading,
    loading: authLoading,
    authError,
    error: authError,
    isLiveBackend,
    logout,
    refreshProfile,
    updateProfile,
    loginWithSupabase,
    registerWithSupabase,
    resetPassword,
    updatePassword,
    canAccessScreen,
    canRoleAccessPath,
    getDefaultDashboardPath,
    getDefaultDashboard: getDefaultDashboardPath,
    getRoleNameArabic,
    ROLE_META
  }), [
    role,
    accountStatus,
    user,
    session,
    isAuthenticated,
    authLoading,
    authError,
    isLiveBackend,
    logout,
    refreshProfile,
    updateProfile,
    loginWithSupabase,
    registerWithSupabase,
    resetPassword,
    updatePassword
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
