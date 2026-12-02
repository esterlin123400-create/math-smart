import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath } from '../config/rbac';

/**
 * بوابة الدخول الإداري المخصصة (تتحقق حصرياً عبر Supabase Authentication وبيانات الدور في profiles)
 */
export const SupervisorTeacherLogin = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const { loginWithSupabase, logout, isLiveBackend } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFormError('يرجى إدخال البريد الإلكتروني المعتمد.');
      return;
    }

    setSubmitting(true);
    const res = await loginWithSupabase(cleanEmail, password);
    setSubmitting(false);

    if (!res.success) {
      setFormError(res.error || 'تعذر تسجيل الدخول. تأكد من صحة البيانات.');
      return;
    }

    // Strict check: Separate admin/staff portal rejects student/parent credentials or safely routes by true role
    if (res.role !== 'admin' && res.role !== 'teacher') {
      await logout();
      setFormError('هذه البوابة مخصصة للإدارة والكادر التعليمي فقط. يرجى استخدام صفحة الدخول الموحدة.');
      return;
    }

    if (res.status === 'pending') {
      navigate('/pending-approval', { replace: true });
      return;
    }

    showToast(`مرحباً بك ${res.user?.name || ''} في البوابة المعتمدة!`, 'success');
    navigate(getDefaultDashboardPath(res.role), { replace: true });
  };

  return (
    <div style={{ maxWidth: '500px', margin: '40px auto', padding: '0 8px' }}>
      <div className="glass-card" style={{ padding: '36px 30px', borderRadius: '26px' }}>
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '20px',
            overflow: 'hidden',
            margin: '0 auto 16px',
            boxShadow: '0 8px 25px rgba(13, 148, 136, 0.35)',
            border: '2px solid rgba(20, 184, 166, 0.4)',
            background: '#e6faf5'
          }}>
            <img
              src="/assets/math_smart_logo.jpg"
              alt="مدارك"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.src = '/assets/math_smart_logo.svg'; }}
            />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '4px' }}>
            الدخول الإداري المعتمد — مدارك
          </h1>
          <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--primary)' }}>
            مصادقة محمية لمدير النظام والكادر التعليمي
          </div>
        </div>

        {!isLiveBackend && (
          <div style={{
            padding: '12px 14px',
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            color: '#b45309',
            fontSize: '12px',
            marginBottom: '16px'
          }}>
            ⚠️ يجب تهيئة متغيرات اتصال Supabase لإجراء المصادقة الإدارية.
          </div>
        )}

        {formError && (
          <div role="alert" style={{
            padding: '12px 14px',
            borderRadius: '12px',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            color: '#e11d48',
            fontSize: '13px',
            fontWeight: '700',
            marginBottom: '16px'
          }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="admin-email" className="form-label">البريد الإلكتروني المعتمد:</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@school.edu.sa"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              dir="ltr"
              style={{ textAlign: 'left' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password" className="form-label">كلمة المرور:</label>
            <input
              id="admin-password"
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

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '14px', marginTop: '8px' }}
          >
            {submitting ? 'جاري التحقق من الصلاحيات...' : 'دخول إداري آمن 🛡️'}
          </button>
        </form>

        <div style={{
          marginTop: '20px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-card)',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px'
        }}>
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
            ← صفحة الدخول الموحدة
          </Link>
          <Link to="/forgot-password" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            نسيت كلمة المرور؟
          </Link>
        </div>
      </div>
    </div>
  );
};
