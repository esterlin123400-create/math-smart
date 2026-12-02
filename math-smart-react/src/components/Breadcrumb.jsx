import React from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath, getRoleNameArabic } from '../config/rbac';

export const Breadcrumb = ({ items = [], backTo = null, backLabel = null, tag = null }) => {
  const { setCurrentScreen } = useApp();
  const { role } = useAuth();

  const homePath = getDefaultDashboardPath(role);
  const roleLabel = getRoleNameArabic(role);

  const handleBack = () => {
    if (backTo && backTo !== 'hub') {
      setCurrentScreen(backTo);
    } else {
      setCurrentScreen(homePath);
    }
  };

  const resolvedBackLabel = backLabel && backTo !== 'hub'
    ? backLabel
    : `العودة إلى لوحة ${roleLabel}`;

  return (
    <div className="platform-breadcrumb-container">
      <nav className="platform-breadcrumb-nav" aria-label="مسار التنقل">
        <button
          type="button"
          onClick={() => setCurrentScreen(homePath)}
          className="breadcrumb-link breadcrumb-home"
        >
          <span>🏛️</span>
          <span>لوحة {roleLabel}</span>
        </button>

        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            <span className="breadcrumb-separator">/</span>
            {item.screen ? (
              <button
                type="button"
                onClick={() => setCurrentScreen(item.screen)}
                className="breadcrumb-link"
              >
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            ) : (
              <span className="breadcrumb-current">
                {item.icon && <span className="breadcrumb-icon">{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            )}
          </React.Fragment>
        ))}
      </nav>

      <div className="breadcrumb-actions">
        {tag && <span className="breadcrumb-status-tag">{tag}</span>}
        <button
          type="button"
          onClick={handleBack}
          className="breadcrumb-back-btn"
          title={resolvedBackLabel}
        >
          <span>←</span>
          <span>{resolvedBackLabel}</span>
        </button>
      </div>
    </div>
  );
};
