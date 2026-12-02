import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath, canRoleAccessPath } from '../config/rbac';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useApp();
  const { loginWithSupabase, isLiveBackend } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFormError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (!password || password.length < 6) {
      setFormError('يرجى إدخال كلمة المرور (6 أحرف على الأقل).');
      return;
    }

    setSubmitting(true);
    const res = await loginWithSupabase(cleanEmail, password);
    setSubmitting(false);

    if (!res.success) {
      setFormError(res.error || 'تعذر تسجيل الدخول. يرجى التحقق من البيانات.');
      return;
    }

    if (res.status === 'pending') {
      showToast('تم تسجيل الدخول، وحسابك ما زال قيد المراجعة والاعتماد الإداري.', 'info');
      navigate('/pending-approval', { replace: true });
      return;
    }

    // Redirect back ONLY if user originally requested a route permitted for their real role
    const requestedPath = location.state?.from?.pathname;
    const targetPath = (requestedPath && canRoleAccessPath(res.role, requestedPath))
      ? requestedPath
      : getDefaultDashboardPath(res.role);

    showToast(`مرحباً بك ${res.user?.name || ''} في منصة مدارك!`, 'success');
    navigate(targetPath, { replace: true });
  };

  return (
    <div style={{ maxWidth: '520px', margin: '32px auto', padding: '0 8px' }}>
      <div className="glass-card" style={{ padding: '36px 30px', borderRadius: '26px' }}>
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '20px',
            overflow: 'hidden',
            margin: '0 auto 14px',
            boxShadow: '0 8px 24px rgba(13, 148, 136, 0.25)',
            border: '2px solid rgba(20, 184, 166, 0.4)',
            background: '#e6faf5'
          }}>
            <img
              src="/assets/math_smart_logo.jpg"
              alt="شعار مدارك"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.src = '/assets/math_smart_logo.svg'; }}
            />
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '4px' }}>
            تسجيل الدخول الموحّد
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            مدارك • أذكياء الرياضيات — يتم توجيهك تلقائياً إلى لوحة دورك الموثق
          </p>
        </div>

        {!isLiveBackend && (
          <div style={{
            padding: '12px 14px',
            borderRadius: '14px',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            color: '#b45309',
            fontSize: '12px',
            fontWeight: '700',
            marginBottom: '18px'
          }}>
            ⚠️ تنبيه الإعداد: لم يتم ضبط مفاتيح اتصال Supabase في هذه البيئة بعد (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`).
          </div>
        )}

        {formError && (
          <div role="alert" style={{
            padding: '12px 14px',
            borderRadius: '14px',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            color: '#e11d48',
            fontSize: '13px',
            fontWeight: '700',
            marginBottom: '18px'
          }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">البريد الإلكتروني:</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'left' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">كلمة المرور:</label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'left' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', fontSize: '13px' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
              نسيت كلمة المرور؟
            </Link>
            <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              ← الصفحة التعريفة
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '14px' }}
          >
            {submitting ? 'جاري التحقق من الجلسة والصلاحيات...' : 'تسجيل الدخول 🔐'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '22px',
          paddingTop: '18px',
          borderTop: '1px solid var(--border-card)',
          fontSize: '13px',
          color: 'var(--text-muted)'
        }}>
          ليس لديك حساب في المنصة؟{' '}
          <Link to="/signup" style={{ color: '#f97316', fontWeight: '800', textDecoration: 'none' }}>
            إنشاء حساب جديد
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '12px' }}>
          <Link to="/admin/login" style={{ color: 'var(--text-muted)', textDecoration: 'underline' }}>
            بوابة دخول إدارة النظام المعتمدة
          </Link>
        </div>
      </div>
    </div>
  );
};
