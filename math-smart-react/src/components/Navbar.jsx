import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ROLE_META, getDefaultDashboardPath, getRoleNameArabic } from '../config/rbac';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    setIsQuickSwitcherOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    showToast
  } = useApp();
  const { user, role, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  const showRoleWorkspaceChrome = isAuthenticated && role !== 'guest' && !['/login', '/signup', '/forgot-password', '/admin/login', '/pending-approval'].includes(location.pathname);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const roleMeta = ROLE_META[role] || ROLE_META.guest;
  const primaryNavItems = showRoleWorkspaceChrome ? roleMeta.navLinks.slice(0, 5) : [];

  const handleLogout = async () => {
    setShowUserMenu(false);
    await logout();
    showToast('تم تسجيل الخروج بأمان ومسح بيانات الجلسة.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-navbar">
      {/* Brand & Sidebar Toggle (only inside authenticated workspace) */}
      <div className="app-navbar-brand-section">
        {showRoleWorkspaceChrome && (
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="navbar-icon-btn navbar-sidebar-toggle"
            title={isSidebarOpen ? 'طي القائمة الجانبية' : 'فتح قائمة الأدوات والتنقل'}
            aria-label="القائمة الجانبية"
          >
            {isSidebarOpen ? '✕' : '☰'}
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? getDefaultDashboardPath(role) : '/')}
          className="app-navbar-brand-btn"
          title="الانتقال إلى الصفحة الرئيسية"
        >
          <div className="navbar-logo-wrapper">
            <img
              src="/assets/math_smart_logo.jpg"
              alt="شعار منصة مدارك - أذكياء الرياضيات"
              decoding="async"
              className="navbar-logo-img"
              onError={(e) => { e.currentTarget.src = '/assets/math_smart_logo.svg'; }}
            />
          </div>
          <div className="app-navbar-brand-text">
            <div className="app-navbar-brand-title">
              <span className="brand-main-title">مدارك</span>
              <span className="brand-title-separator">•</span>
              <span className="brand-sub-title">أذكياء الرياضيات</span>
            </div>
            <div className="app-navbar-brand-tagline">منصة تعليمية رقمية تفاعلية</div>
          </div>
        </button>
      </div>

      {/* Navigation Menu: Public Landing Anchors for Guests OR Role-Isolated Primary Links */}
      <nav className="app-navbar-nav-menu" aria-label="التنقل الرئيسي">
        {!showRoleWorkspaceChrome ? (
          <>
            <button
              type="button"
              onClick={() => navigate('/')}
              className={`app-navbar-nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              <span className="nav-item-icon">🏛️</span>
              <span className="nav-item-label">الرئيسية</span>
            </button>
            <a href="/#features" className="app-navbar-nav-link" style={{ textDecoration: 'none' }}>
              <span className="nav-item-icon">✨</span>
              <span className="nav-item-label">المميزات</span>
            </a>
            <a href="/#roles" className="app-navbar-nav-link" style={{ textDecoration: 'none' }}>
              <span className="nav-item-icon">🎓</span>
              <span className="nav-item-label">لمن المنصة؟</span>
            </a>
          </>
        ) : (
          primaryNavItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`app-navbar-nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-item-icon">{item.icon}</span>
                <span className="nav-item-label">{item.label}</span>
                {isActive && <span className="nav-item-indicator" />}
              </button>
            );
          })
        )}
      </nav>

      {/* Quick Search (Authenticated Workspace Only) */}
      {showRoleWorkspaceChrome && (
        <div className="app-navbar-search">
          <button
            type="button"
            onClick={() => setIsQuickSwitcherOpen(true)}
            className="navbar-search-input"
            style={{ textAlign: 'right', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            ابحث في صفحات {getRoleNameArabic(role)}... (Ctrl+K)
          </button>
          <span className="navbar-search-icon">🔍</span>
        </div>
      )}

      {/* Right Action Bar */}
      <div className="app-navbar-actions">
        <button
          type="button"
          onClick={toggleTheme}
          className="navbar-icon-btn"
          title={theme === 'dark' ? 'تفعيل المظهر المشرق ☀️' : 'تفعيل الوضع الليلي 🌙'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {!isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn btn-secondary"
              style={{ padding: '8px 14px', fontSize: '13px', borderRadius: '12px' }}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="btn btn-primary"
              style={{ padding: '8px 14px', fontSize: '13px', borderRadius: '12px' }}
            >
              إنشاء حساب
            </button>
          </div>
        ) : (
          <div className="navbar-user-wrapper" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="navbar-user-btn"
              title="حسابي وخيارات الجلسة"
            >
              <div
                className="navbar-user-avatar"
                style={{ background: roleMeta.gradient }}
              >
                {roleMeta.icon}
              </div>
              <div className="navbar-user-details">
                <div className="navbar-user-name">{user?.name}</div>
                <div className="navbar-user-role">{getRoleNameArabic(role)}</div>
              </div>
              <span className="dropdown-caret">▼</span>
            </button>

            {showUserMenu && (
              <div className="navbar-user-dropdown">
                <div className="user-dropdown-header">
                  <div style={{ fontWeight: '800', color: 'var(--text-heading)' }}>
                    {user?.name}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {user?.email} • {getRoleNameArabic(role)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    navigate(getDefaultDashboardPath(role));
                    setShowUserMenu(false);
                  }}
                  className="user-dropdown-action"
                >
                  <span>{roleMeta.icon}</span>
                  <span style={{ flex: 1, textAlign: 'right' }}>لوحة التحكم الرئيسية</span>
                </button>

                {roleMeta.screenToPath['11'] && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate(roleMeta.screenToPath['11']);
                      setShowUserMenu(false);
                    }}
                    className="user-dropdown-action"
                  >
                    <span>⚙️</span>
                    <span style={{ flex: 1, textAlign: 'right' }}>الملف الشخصي والإعدادات</span>
                  </button>
                )}

                <div style={{ borderTop: '1px solid var(--border-card)', margin: '6px 0' }} />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="user-dropdown-action logout-action"
                >
                  <span>🚪</span>
                  <span style={{ flex: 1, textAlign: 'right' }}>تسجيل الخروج</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
