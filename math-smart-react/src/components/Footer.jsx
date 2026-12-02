import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_META, getRoleNameArabic } from '../config/rbac';

export const Footer = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const roleMeta = ROLE_META[role] || ROLE_META.guest;

  // Strictly show public links for guests, and ONLY allowed links for the authenticated user's role
  const columns = !isAuthenticated
    ? [
        {
          title: 'عن المنصة',
          links: [
            { label: 'الصفحة التعريفة', path: '/' },
            { label: 'المميزات التعليمية', path: '/#features' },
            { label: 'لمن صُممت مدارك؟', path: '/#roles' }
          ]
        },
        {
          title: 'الوصول والحسابات',
          links: [
            { label: 'تسجيل الدخول الموحد', path: '/login' },
            { label: 'إنشاء حساب جديد', path: '/signup' },
            { label: 'استعادة كلمة المرور', path: '/forgot-password' }
          ]
        }
      ]
    : [
        {
          title: `روابط ${getRoleNameArabic(role)}`,
          links: roleMeta.navLinks.slice(0, 4).map(l => ({ label: l.label, path: l.path }))
        },
        ...(roleMeta.navLinks.length > 4
          ? [{
              title: 'أدوات وإعدادات إضافية',
              links: roleMeta.navLinks.slice(4).map(l => ({ label: l.label, path: l.path }))
            }]
          : [])
      ];

  const handleLinkClick = (path) => {
    if (path.startsWith('/#')) {
      navigate('/');
      const targetId = path.replace('/#', '');
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      navigate(path);
    }
  };

  return (
    <footer className="app-footer">
      <div className="app-footer-container">
        <div className="app-footer-grid">
          <div className="app-footer-brand-col">
            <div
              onClick={() => navigate('/')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                marginBottom: '16px'
              }}
            >
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1.5px solid rgba(45, 212, 191, 0.5)',
                boxShadow: '0 6px 20px rgba(20, 184, 166, 0.3)',
                background: '#e6faf5',
                flexShrink: 0
              }}>
                <img
                  src="/assets/math_smart_logo.jpg"
                  alt="شعار مدارك"
                  decoding="async"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.src = '/assets/math_smart_logo.svg'; }}
                />
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '900', color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>مدارك</span>
                  <span style={{ color: 'var(--primary-light)', fontSize: '13px' }}>•</span>
                  <span style={{ fontSize: '14px', color: 'var(--primary)', fontWeight: '800' }}>أذكياء الرياضيات</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  منصة تعليمية رقمية تفاعلية
                </div>
              </div>
            </div>

            <p style={{
              fontSize: '13px',
              color: 'var(--text-muted)',
              lineHeight: 1.8,
              maxWidth: '380px'
            }}>
              منصة <strong>مدارك</strong> (مشروع أذكياء الرياضيات) — منظومة تعليمية رقمية تفاعلية مصممة وفق نظام صلاحيات معزول وآمن للطلاب والمعلمين وأولياء الأمور.
            </p>
          </div>

          {columns.map((col, idx) => (
            <div key={idx} className="app-footer-col">
              <h4 style={{
                fontSize: '14px',
                fontWeight: '800',
                color: 'var(--text-heading)',
                marginBottom: '14px',
                paddingBottom: '6px',
                borderBottom: '2px solid rgba(20, 184, 166, 0.35)',
                display: 'inline-block'
              }}>
                {col.title}
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {col.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <button
                      type="button"
                      onClick={() => handleLinkClick(link.path)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        fontSize: '13px',
                        padding: '3px 0',
                        fontFamily: 'var(--font-ar)',
                        textAlign: 'right'
                      }}
                    >
                      • {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="app-footer-bottom">
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            © 2026 منصة مدارك • أذكياء الرياضيات — منصة تعليمية رقمية تفاعلية. جميع الحقوق محفوظة.
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-card)',
              color: 'var(--text-heading)',
              padding: '6px 14px',
              borderRadius: '10px',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: '700'
            }}
          >
            <span>القمة</span>
            <span>⬆</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
