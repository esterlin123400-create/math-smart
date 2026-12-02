import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ROLE_META, getDefaultDashboardPath, getRoleNameArabic } from '../config/rbac';

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen, setIsSidebarOpen, showToast } = useApp();
  const { role, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated || role === 'guest') {
    return null;
  }

  const roleMeta = ROLE_META[role] || ROLE_META.guest;

  const handleNav = (path) => {
    navigate(path);
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setIsSidebarOpen(false);
    }
  };

  if (!isSidebarOpen) {
    return (
      <aside className="app-sidebar-collapsed">
        <button
          type="button"
          onClick={() => setIsSidebarOpen(true)}
          className="sidebar-collapsed-btn"
          title="توسيع قائمة مساحة العمل"
        >
          <span>☰</span>
          <span className="collapsed-text">الأدوات</span>
        </button>
      </aside>
    );
  }

  return (
    <>
      <div
        className="sidebar-mobile-backdrop"
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside className="app-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-header-title">
            <span>
              {roleMeta.icon} مساحة {getRoleNameArabic(role)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            className="sidebar-close-btn"
            title="طي القائمة لتوسيع مساحة العمل"
          >
            ✕
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleNav(getDefaultDashboardPath(role))}
          className={`sidebar-hub-card ${location.pathname === getDefaultDashboardPath(role) ? 'active' : ''}`}
        >
          <span className="hub-card-icon">{roleMeta.icon}</span>
          <div className="hub-card-content">
            <div className="hub-card-title">لوحة تحكم {getRoleNameArabic(role)}</div>
            <div className="hub-card-subtitle">{roleMeta.badge}</div>
          </div>
        </button>

        <div className="sidebar-groups-container">
          <div className="sidebar-group">
            <div className="sidebar-group-title">
              الأقسام المصرح بها ({getRoleNameArabic(role)})
            </div>

            <div className="sidebar-group-items">
              {roleMeta.navLinks.map(item => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    type="button"
                    key={item.path}
                    onClick={() => handleNav(item.path)}
                    className={`sidebar-nav-btn ${isActive ? 'active' : ''}`}
                  >
                    <span className="sidebar-item-icon">{item.icon}</span>
                    <span className="sidebar-item-title">{item.label}</span>
                    {item.badge && (
                      <span className={`sidebar-item-badge ${isActive ? 'badge-active' : ''}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: '14px', borderTop: '1px solid var(--border-card)' }}>
            <button
              type="button"
              onClick={async () => {
                await logout();
                showToast('تم تسجيل الخروج بنجاح', 'info');
                navigate('/login', { replace: true });
              }}
              className="sidebar-nav-btn"
              style={{ color: '#e11d48' }}
            >
              <span className="sidebar-item-icon">🚪</span>
              <span className="sidebar-item-title">تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
