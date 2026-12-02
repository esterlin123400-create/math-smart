import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath, getRoleNameArabic } from '../config/rbac';

export const AccessDeniedGuard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const homePath = isAuthenticated ? getDefaultDashboardPath(role) : '/';
  const roleTitle = getRoleNameArabic(role);

  return (
    <div style={{ maxWidth: '640px', margin: '48px auto', padding: '0 16px' }}>
      <div className="glass-card" style={{
        padding: '48px 32px',
        textAlign: 'center',
        borderRadius: '28px',
        border: '1.5px solid rgba(249, 115, 22, 0.35)',
        background: 'linear-gradient(180deg, rgba(254, 243, 199, 0.12) 0%, var(--bg-card) 100%)',
        boxShadow: '0 20px 45px rgba(249, 115, 22, 0.08)'
      }}>
        <div style={{
          width: '82px',
          height: '82px',
          borderRadius: '24px',
          background: 'rgba(249, 115, 22, 0.12)',
          border: '2px solid rgba(249, 115, 22, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '36px',
          margin: '0 auto 18px'
        }}>
          🔒
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '12px' }}>
          غير مصرح لك بالوصول إلى هذه الصفحة
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.8, marginBottom: '26px', maxWidth: '480px', marginInline: 'auto' }}>
          {isAuthenticated
            ? `حسابك الحالي (${roleTitle}) لا يملك صلاحية عرض هذا القسم. تم حظر الوصول تلقائياً لحماية خصوصية البيانات وفضاءات الأدوار الأخرى.`
            : 'يتطلب الوصول إلى هذه الصفحة تسجيل الدخول أولاً بحساب يملك الصلاحية المناسبة.'}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="btn btn-primary"
            style={{ padding: '12px 26px', fontSize: '14px', borderRadius: '14px' }}
          >
            {isAuthenticated ? `⬅ العودة إلى لوحة (${roleTitle})` : '🏛️ العودة إلى الصفحة الرئيسية'}
          </button>

          {!isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn btn-secondary"
              style={{ padding: '12px 24px', fontSize: '14px', borderRadius: '14px' }}
            >
              🔐 تسجيل الدخول
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
