import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath } from '../config/rbac';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const homePath = isAuthenticated ? getDefaultDashboardPath(role) : '/';

  return (
    <div style={{ maxWidth: '640px', margin: '48px auto', padding: '0 16px' }}>
      <div className="glass-card" style={{ padding: '48px 32px', textAlign: 'center', borderRadius: '28px' }}>
        <div style={{
          fontSize: '56px',
          fontWeight: '900',
          fontFamily: 'var(--font-en)',
          color: 'var(--primary)',
          lineHeight: 1,
          marginBottom: '14px'
        }}>
          404
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '10px' }}>
          الصفحة المطلوبة غير موجودة
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.8, marginBottom: '26px' }}>
          يبدو أن الرابط الذي حاولت الوصول إليه غير صحيح أو تم نقله. يمكنك العودة بأمان إلى مساحتك المخصصة.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => navigate(homePath)}
            className="btn btn-primary"
            style={{ padding: '12px 26px', borderRadius: '14px', fontSize: '14px' }}
          >
            {isAuthenticated ? '⬅ العودة إلى لوحة التحكم' : '🏛️ العودة إلى الصفحة التعريفة'}
          </button>
          {!isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn btn-secondary"
              style={{ padding: '12px 24px', borderRadius: '14px', fontSize: '14px' }}
            >
              🔐 تسجيل الدخول
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
