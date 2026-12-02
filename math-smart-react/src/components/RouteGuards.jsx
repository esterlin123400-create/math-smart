import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultDashboardPath } from '../config/rbac';

const AuthCheckingLoader = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '60vh',
    flexDirection: 'column',
    gap: '16px'
  }}>
    <div style={{
      width: '44px',
      height: '44px',
      border: '3px solid rgba(13, 148, 136, 0.2)',
      borderTopColor: 'var(--primary)',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite'
    }} />
    <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700' }}>
      جاري التحقق من الجلسة والصلاحيات...
    </div>
  </div>
);

/**
 * Prevents authenticated active users from viewing /login or /signup; routes them to their true dashboard.
 */
export const GuestOnlyRoute = ({ children }) => {
  const { authLoading, isAuthenticated, role, accountStatus } = useAuth();

  if (authLoading) {
    return <AuthCheckingLoader />;
  }

  if (isAuthenticated) {
    if (accountStatus === 'pending') {
      return <Navigate to="/pending-approval" replace />;
    }
    return <Navigate to={getDefaultDashboardPath(role)} replace />;
  }

  return children;
};

/**
 * Protects private routes:
 * 1) Blocks rendering until Supabase session & profile role verification finishes.
 * 2) Redirects unauthenticated visitors to /login (preserving intended path).
 * 3) Sends pending accounts (e.g., unapproved teachers) to /pending-approval.
 * 4) Redirects authenticated users whose role is not in allowedRoles to /unauthorized.
 */
export const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const location = useLocation();
  const { authLoading, isAuthenticated, role, accountStatus } = useAuth();

  if (authLoading) {
    return <AuthCheckingLoader />;
  }

  if (!isAuthenticated || role === 'guest') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (accountStatus === 'pending') {
    return <Navigate to="/pending-approval" replace />;
  }

  if (accountStatus === 'suspended') {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};
