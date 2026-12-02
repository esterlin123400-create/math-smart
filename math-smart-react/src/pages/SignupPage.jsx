import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { PUBLIC_SIGNUP_ROLES, getDefaultDashboardPath } from '../config/rbac';

export const SignupPage = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const { registerWithSupabase, isLiveBackend } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountType, setAccountType] = useState('student');
  const [grade, setGrade] = useState('الصف السادس الابتدائي');
  const [school, setSchool] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!PUBLIC_SIGNUP_ROLES.some(r => r.id === accountType)) {
      setFormError('نوع الحساب المختار غير متاح للتسجيل العام.');
      return;
    }

    if (fullName.trim().length < 3) {
      setFormError('يرجى كتابة الاسم الكامل (3 أحرف على الأقل).');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setFormError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }

    if (password.length < 6) {
      setFormError('كلمة المرور يجب أن لا تقل عن 6 أحرف أو أرقام.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('كلمتا المرور غير متطابقتين.');
      return;
    }

    if (!acceptedTerms) {
      setFormError('يجب الموافقة على شروط الاستخدام وسياسة الخصوصية قبل المتابعة.');
      return;
    }

    setSubmitting(true);
    const res = await registerWithSupabase({
      email: email.trim(),
      password,
      fullName: fullName.trim(),
      accountType,
      grade,
      school: school.trim() || 'مدرسة رواد المعرفة',
      parentPhone: parentPhone.trim()
    });
    setSubmitting(false);

    if (!res.success) {
      setFormError(res.error || 'تعذر إتمام التسجيل.');
      return;
    }

    if (res.requiresEmailConfirmation) {
      setSuccessMessage(
        accountType === 'teacher'
          ? 'تم إنشاء حساب المعلم وإرسال رابط التفعيل إلى بريدك الإلكتروني. بعد تأكيد البريد سيخضع الحساب لاعتماد مدير النظام قبل تفعيل صلاحيات المعلم.'
          : 'تم إنشاء الحساب بنجاح! يرجى تأكيد بريدك الإلكتروني عبر الرابط المرسل إليك، ثم تسجيل الدخول.'
      );
      showToast('تم إنشاء الحساب! يرجى مراجعة بريدك الإلكتروني لتأكيده.', 'info');
      return;
    }

    if (res.status === 'pending' || accountType === 'teacher') {
      showToast('تم إنشاء حساب المعلم بنجاح وهو الآن بانتظار اعتماد إدارة المنصة.', 'info');
      navigate('/pending-approval', { replace: true });
      return;
    }

    showToast('تم إنشاء حسابك وتفعيل جلستك بنجاح!', 'success');
    navigate(getDefaultDashboardPath(res.role || accountType), { replace: true });
  };

  return (
    <div style={{ maxWidth: '640px', margin: '28px auto', padding: '0 8px' }}>
      <div className="glass-card" style={{ padding: '36px 30px', borderRadius: '26px' }}>
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '6px' }}>
            إنشاء حساب جديد في مدارك
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            اختر نوع الحساب المناسب (حسابات الإدارة لا تُنشأ من التسجيل العام)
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
            ⚠️ نظام التسجيل يتطلب إعداد متغيرات اتصال Supabase في البيئة.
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

        {successMessage ? (
          <div style={{
            padding: '24px',
            borderRadius: '18px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1.5px solid rgba(16, 185, 129, 0.35)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '10px' }}>📧</div>
            <h2 style={{ fontSize: '18px', fontWeight: '900', color: '#059669', marginBottom: '8px' }}>
              تم تسجيل حسابك بنجاح
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-body)', lineHeight: 1.8, marginBottom: '20px' }}>
              {successMessage}
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn btn-primary"
              style={{ padding: '12px 24px', borderRadius: '14px' }}
            >
              الانتقال إلى تسجيل الدخول
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Public Account Type Selector */}
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">نوع الحساب:</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
                {PUBLIC_SIGNUP_ROLES.map((item) => {
                  const selected = accountType === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setAccountType(item.id)}
                      style={{
                        textAlign: 'right',
                        padding: '12px 14px',
                        borderRadius: '14px',
                        border: selected ? '2px solid var(--primary)' : '1px solid var(--border-card)',
                        background: selected ? 'rgba(13, 148, 136, 0.1)' : 'var(--bg-subtle)',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-ar)',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '18px' }}>{item.icon}</span>
                        <span style={{ fontWeight: '800', fontSize: '13px', color: 'var(--text-heading)' }}>
                          {item.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label htmlFor="signup-name" className="form-label">الاسم الكامل:</label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  placeholder="الاسم الثلاثي"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="signup-email" className="form-label">البريد الإلكتروني:</label>
                <input
                  id="signup-email"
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

              <div className="form-group">
                <label htmlFor="signup-password" className="form-label">كلمة المرور:</label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="6 أحرف فأكثر"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  dir="ltr"
                  style={{ textAlign: 'left' }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="signup-confirm" className="form-label">تأكيد كلمة المرور:</label>
                <input
                  id="signup-confirm"
                  type="password"
                  required
                  minLength={6}
                  placeholder="أعد كتابة كلمة المرور"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="form-input"
                  dir="ltr"
                  style={{ textAlign: 'left' }}
                />
              </div>

              {accountType === 'student' && (
                <div className="form-group">
                  <label htmlFor="signup-grade" className="form-label">المرحلة والصف الدراسي:</label>
                  <select
                    id="signup-grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="form-select"
                  >
                    <option value="الصف الرابع الابتدائي">الصف الرابع الابتدائي</option>
                    <option value="الصف الخامس الابتدائي">الصف الخامس الابتدائي</option>
                    <option value="الصف السادس الابتدائي">الصف السادس الابتدائي</option>
                    <option value="الصف الأول متوسط">الصف الأول متوسط</option>
                    <option value="الصف الثاني متوسط">الصف الثاني متوسط</option>
                    <option value="الصف الثالث متوسط">الصف الثالث متوسط</option>
                    <option value="المسار العام (ثانوي)">المسار العام (ثانوي)</option>
                    <option value="حساب التفاضل والتكامل 1 (Calculus I)">حساب التفاضل والتكامل 1</option>
                  </select>
                </div>
              )}

              {(accountType === 'student' || accountType === 'teacher') && (
                <div className="form-group">
                  <label htmlFor="signup-school" className="form-label">اسم المدرسة:</label>
                  <input
                    id="signup-school"
                    type="text"
                    placeholder="اسم المدرسة (اختياري)"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    className="form-input"
                  />
                </div>
              )}

              {accountType === 'parent' && (
                <div className="form-group">
                  <label htmlFor="signup-phone" className="form-label">رقم الجوال للتنبيهات:</label>
                  <input
                    id="signup-phone"
                    type="tel"
                    placeholder="05XXXXXXXX"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="form-input"
                    dir="ltr"
                    style={{ textAlign: 'left' }}
                  />
                </div>
              )}
            </div>

            {accountType === 'teacher' && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '12px',
                background: 'rgba(13, 148, 136, 0.08)',
                border: '1px solid rgba(13, 148, 136, 0.28)',
                fontSize: '12px',
                color: 'var(--text-body)',
                marginBottom: '16px'
              }}>
                🛡️ ملاحظة أمان: يتم إنشاء حساب المعلم بحالة <strong>قيد المراجعة</strong> ولا تُفتح بيانات الفصول والطلاب إلا بعد اعتماد الحساب من مدير النظام.
              </div>
            )}

            <div style={{ margin: '12px 0 22px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer', color: 'var(--text-body)' }}>
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>أوافق على شروط الاستخدام وسياسة الخصوصية وحماية البيانات في منصة مدارك.</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '15px', borderRadius: '14px' }}
            >
              {submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب 🚀'}
            </button>
          </form>
        )}

        <div style={{
          textAlign: 'center',
          marginTop: '22px',
          paddingTop: '18px',
          borderTop: '1px solid var(--border-card)',
          fontSize: '13px',
          color: 'var(--text-muted)'
        }}>
          لديك حساب بالفعل؟{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '800', textDecoration: 'none' }}>
            سجّل دخولك هنا
          </Link>
        </div>
      </div>
    </div>
  );
};
