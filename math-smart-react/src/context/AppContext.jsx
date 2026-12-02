import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { resolvePathForRole, getActiveScreenIdFromPath } from '../config/rbac';

const AppContext = createContext({
  currentScreen: 'hub',
  currentPath: '/',
  setCurrentScreen: () => {},
  selectedCategory: 'الكل',
  setSelectedCategory: () => {},
  searchQuery: '',
  setSearchQuery: () => {},
  isQuickSwitcherOpen: false,
  setIsQuickSwitcherOpen: () => {},
  isSidebarOpen: true,
  setIsSidebarOpen: () => {},
  toast: null,
  showToast: () => {}
});

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useAuth();

  const getInitialSidebar = () => {
    if (typeof window !== 'undefined') {
      return window.innerWidth > 900;
    }
    return true;
  };

  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [isQuickSwitcherOpen, setIsQuickSwitcherOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(getInitialSidebar);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Automatically close sidebar drawer on narrow viewports upon navigation
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  const navigateSafe = useCallback((target) => {
    const resolvedPath = resolvePathForRole(target, role);
    navigate(resolvedPath);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.innerWidth <= 900) {
        setIsSidebarOpen(false);
      }
    }
  }, [navigate, role]);

  const currentScreen = useMemo(
    () => getActiveScreenIdFromPath(location.pathname, role),
    [location.pathname, role]
  );

  const value = useMemo(() => ({
    currentScreen,
    currentPath: location.pathname,
    setCurrentScreen: navigateSafe,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isQuickSwitcherOpen,
    setIsQuickSwitcherOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    toast,
    showToast
  }), [
    currentScreen,
    location.pathname,
    navigateSafe,
    selectedCategory,
    searchQuery,
    isQuickSwitcherOpen,
    isSidebarOpen,
    toast,
    showToast
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
