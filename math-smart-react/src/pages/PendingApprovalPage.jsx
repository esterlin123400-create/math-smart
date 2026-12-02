import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getDefaultDashboardPath } from '../config/rbac';

export const PendingApprovalPage = () => {
  const navigate = useNavigate();
  const { user, role, accountStatus, refreshProfile, logout } = useAuth();
  const { showToast } = useApp();
  const [checking, setChecking] = useState(false);

  const handleCheckStatus = async () => {
    setChecking(true);
    const updated = await refreshProfile();
    setChecking(false);

    if (updated?.status === 'active') {
      showToast('تم تفعيل حسابك بنجاح! جاري التوجيه إلى لوحة التحكم.', 'success');
      navigate(getDefaultDashboardPath(updated.role), { replace: true });
    } else {
      showToast('الحساب ما زال قيد المراجعة من قبل إدارة المنصة.', 'info');
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ maxWidth: '640px', margin: '48px auto', padding: '0 16px' }}>
      <div className="glass-card" style={{ padding: '42px 32px', textAlign: 'center', borderRadius: '26px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <h1 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--text-heading)', marginBottom: '10px' }}>
          حسابك قيد المراجعة والاعتماد الإداري
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.8, marginBottom: '22px' }}>
          مرحباً <strong>{user?.name}</strong>، تم تسجيل حسابك بنجاح بدور <strong>معلم</strong>. لحماية خصوصية الطلاب والبيانات الأكاديمية، يلزم اعتماد الحساب وتفعيله من مدير النظام قبل الوصول إلى الفصول والتقارير.
        </p>

        <div style={{
          padding: '14px 18px',
          borderRadius: '14px',
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border-card)',
          fontSize: '13px',
          marginBottom: '26px'
        }}>
          الحالة الحالية للحساب:{' '}
          <strong style={{ color: '#f97316' }}>
            {accountStatus === 'suspended' ? 'موقوف مؤقتاً' : `قيد المراجعة (${role})`}
          </strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={checking}
            onClick={handleCheckStatus}
            className="btn btn-primary"
            style={{ padding: '12px 22px', borderRadius: '14px' }}
          >
            {checking ? 'جاري التحقق...' : '🔄 تحديث حالة الاعتماد'}
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="btn btn-secondary"
            style={{ padding: '12px 22px', borderRadius: '14px' }}
          >
            🚪 تسجيل الخروج
          </button>
        </div>
      </div>
    </div>
  );
};
