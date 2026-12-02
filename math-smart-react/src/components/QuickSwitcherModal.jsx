import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ROLE_META, getRoleNameArabic } from '../config/rbac';

export const QuickSwitcherModal = () => {
  const navigate = useNavigate();
  const { isQuickSwitcherOpen, setIsQuickSwitcherOpen } = useApp();
  const { role, isAuthenticated } = useAuth();
  const [filterText, setFilterText] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        if (!isAuthenticated || role === 'guest') return;
        e.preventDefault();
        setIsQuickSwitcherOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsQuickSwitcherOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsQuickSwitcherOpen, isAuthenticated, role]);

  if (!isQuickSwitcherOpen || !isAuthenticated || role === 'guest') return null;

  const allowedNavLinks = ROLE_META[role]?.navLinks || [];
  const filtered = allowedNavLinks.filter(item =>
    item.label.includes(filterText) || item.path.includes(filterText)
  );

  return (
    <div
      onClick={() => setIsQuickSwitcherOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '580px',
          background: 'var(--bg-modal)',
          border: '1px solid var(--border-card)',
          borderRadius: '20px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '80vh'
        }}
      >
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border-card)', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '18px' }}>🔍</span>
          <input
            type="text"
            autoFocus
            placeholder={`ابحث في صفحات ${getRoleNameArabic(role)}...`}
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              color: 'var(--text-heading)',
              fontSize: '15px',
              fontFamily: 'var(--font-ar)',
              outline: 'none'
            }}
          />
          <button
            type="button"
            onClick={() => setIsQuickSwitcherOpen(false)}
            style={{
              background: 'var(--bg-subtle-strong)',
              border: 'none',
              color: 'var(--text-muted)',
              borderRadius: '8px',
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            ESC
          </button>
        </div>

        <div style={{ padding: '12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              لا توجد نتائج مطابقة ضمن صلاحيات حسابك
            </div>
          ) : (
            filtered.map((item) => (
              <button
                type="button"
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setIsQuickSwitcherOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '12px 16px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid transparent',
                  borderRadius: '12px',
                  color: 'var(--text-heading)',
                  cursor: 'pointer',
                  textAlign: 'right',
                  fontFamily: 'var(--font-ar)'
                }}
              >
                <span style={{ fontSize: '20px' }}>{item.icon}</span>
                <span style={{ flex: 1, fontSize: '14px', fontWeight: '800' }}>{item.label}</span>
                <span style={{ fontSize: '11px', color: 'var(--primary)' }}>{item.badge || getRoleNameArabic(role)}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
