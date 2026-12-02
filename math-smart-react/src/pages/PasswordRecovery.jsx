import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';

export const PasswordRecovery = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const { resetPassword, updatePassword, isLiveBackend } = useAuth();

  const [mode, setMode] = useState('request'); // 'request' | 'sent' | 'update' | 'done'
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Detect Supabase PASSWORD_RECOVERY event when user clicks email reset link
  useEffect(() => {
    if (!supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update');
      }
    });
    return () => listener?.subscription?.unsubscribe();
  }, []);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    const res = await resetPassword(email.trim());
    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error || 'تعذر إرسال رابط استعادة كلمة المرور.');
      return;
    }

    setMode('sent');
    showToast('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.', 'success');
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('كلمتا المرور غير متطابقتين.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword('', newPassword);
    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error || 'تعذر تحديث كلمة المرور.');
      return;
    }

    setMode('done');
    showToast('تم تحديث كلمة المرور بنجاح!', 'success');
  };

  return (
    <div style={{ maxWidth: '520px', margin: '40px auto', padding: '0 8px' }}>
      <div className="glass-card" style={{ padding: '36px 30px', borderRadius: '26px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '42px', marginBottom: '8px' }}>🔑</div>
          <h1 style={{ fontSize: '22px', fontWeight: '900', color: 'var(--text-heading)' }}>
            استعادة كلمة المرور
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            عبر البريد الإلكتروني الموثق في Supabase Authentication
          </p>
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
            ⚠️ يجب تهيئة متغيرات اتصال Supabase لتفعيل استعادة كلمة المرور.
          </div>
        )}

        {errorMsg && (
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
            {errorMsg}
          </div>
        )}

        {mode === 'request' && (
          <form onSubmit={handleRequestReset}>
            <div className="form-group">
              <label htmlFor="reset-email" className="form-label">البريد الإلكتروني المسجل:</label>
              <input
                id="reset-email"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                dir="ltr"
                style={{ textAlign: 'left' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', borderRadius: '14px' }}
            >
              {submitting ? 'جاري الإرسال...' : 'إرسال رابط استعادة كلمة المرور ✉️'}
            </button>
          </form>
        )}

        {mode === 'sent' && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-body)', lineHeight: 1.8, marginBottom: '20px' }}>
              أرسلنا رابط إعادة تعيين كلمة المرور إلى <strong>{email}</strong>. افتح الرسالة واتبع الرابط لتعيين كلمة مرور جديدة.
            </p>
            <button type="button" onClick={() => navigate('/login')} className="btn btn-primary">
              العودة إلى تسجيل الدخول
            </button>
          </div>
        )}

        {mode === 'update' && (
          <form onSubmit={handleUpdatePassword}>
            <div className="form-group">
              <label className="form-label">كلمة المرور الجديدة:</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="form-input"
                dir="ltr"
                style={{ textAlign: 'left' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label">تأكيد كلمة المرور الجديدة:</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="form-input"
                dir="ltr"
                style={{ textAlign: 'left' }}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', padding: '13px' }}>
              {submitting ? 'جاري التحديث...' : 'حفظ كلمة المرور الجديدة'}
            </button>
          </form>
        )}

        {mode === 'done' && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#10b981', fontWeight: '800', marginBottom: '18px' }}>
              ✓ تم تحديث كلمة المرور بنجاح!
            </p>
            <button type="button" onClick={() => navigate('/login')} className="btn btn-primary">
              تسجيل الدخول الآن
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px' }}>
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
            ← العودة إلى تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
};
