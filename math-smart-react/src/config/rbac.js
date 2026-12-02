// Single Source of Truth for Madarek / Math Smart RBAC Roles & Protected Routes

export const VALID_ROLES = ['student', 'teacher', 'parent', 'admin'];

export const PUBLIC_SIGNUP_ROLES = [
  {
    id: 'student',
    label: 'حساب طالب',
    desc: 'الوصول للمناهج، حل المسائل التفاعلية، والتحديات اليومية',
    icon: '🎒',
    requiresApproval: false
  },
  {
    id: 'parent',
    label: 'حساب ولي أمر',
    desc: 'متابعة مستوى الأبناء وتقارير الأداء والواجبات والتنبيهات',
    icon: '👨‍👩‍👧',
    requiresApproval: false
  },
  {
    id: 'teacher',
    label: 'حساب معلم (يتطلب اعتماد الإدارة)',
    desc: 'إدارة الفصول والواجبات وتقارير الطلاب بعد تفعيل الحساب من الإدارة',
    icon: '👨‍🏫',
    requiresApproval: true
  }
];

export const normalizeRole = (rawRole) => {
  if (!rawRole) return 'guest';
  const normalized = String(rawRole).trim().toLowerCase();
  if (normalized === 'supervisor') return 'teacher';
  if (VALID_ROLES.includes(normalized)) return normalized;
  return 'guest';
};

export const ROLE_META = {
  student: {
    name: 'طالب',
    badge: 'حساب طالب',
    homePath: '/student/dashboard',
    homeScreen: '13',
    icon: '🎒',
    gradient: 'linear-gradient(135deg, #fb923c, #f97316)',
    allowedPrefixes: ['/student'],
    screenToPath: {
      '13': '/student/dashboard',
      '17': '/student/curriculum',
      '06': '/student/grades',
      '09': '/student/practice',
      '12': '/student/symbols',
      '03': '/student/challenges',
      '01': '/student/assessments',
      '11': '/student/profile'
    },
    navLinks: [
      { path: '/student/dashboard', screenId: '13', label: 'لوحة الطالب', icon: '🎒', badge: 'رئيسي' },
      { path: '/student/curriculum', screenId: '17', label: 'الدروس والمناهج', icon: '📖', badge: '12 وحدة' },
      { path: '/student/practice', screenId: '09', label: 'المسائل الرياضية', icon: '✍️', badge: 'ذكي' },
      { path: '/student/challenges', screenId: '03', label: 'التحديات 1v1', icon: '⚡', badge: 'مباشر' },
      { path: '/student/assessments', screenId: '01', label: 'التقدم والنتائج', icon: '🏆', badge: null },
      { path: '/student/grades', screenId: '06', label: 'المرحلة الدراسية', icon: '🎯', badge: null },
      { path: '/student/symbols', screenId: '12', label: 'رموز الرياضيات', icon: '⌨️', badge: null },
      { path: '/student/profile', screenId: '11', label: 'الملف الشخصي', icon: '⚙️', badge: null }
    ]
  },
  teacher: {
    name: 'معلم',
    badge: 'كادر تعليمي',
    homePath: '/teacher/dashboard',
    homeScreen: '02',
    icon: '👨‍🏫',
    gradient: 'linear-gradient(135deg, #0d9488, #10b981)',
    allowedPrefixes: ['/teacher'],
    screenToPath: {
      '02': '/teacher/dashboard',
      '17': '/teacher/lessons',
      '07': '/teacher/records',
      '08': '/teacher/reports',
      '16': '/teacher/followup',
      '11': '/teacher/profile'
    },
    navLinks: [
      { path: '/teacher/dashboard', screenId: '02', label: 'لوحة المعلم والفصول', icon: '👨‍🏫', badge: 'رئيسي' },
      { path: '/teacher/lessons', screenId: '17', label: 'إدارة الدروس والأنشطة', icon: '📖', badge: 'مناهج' },
      { path: '/teacher/records', screenId: '07', label: 'سجلات طلابي', icon: '📋', badge: 'طلابي' },
      { path: '/teacher/reports', screenId: '08', label: 'التقارير والأداء', icon: '📊', badge: 'تحليلات' },
      { path: '/teacher/followup', screenId: '16', label: 'متابعة أولياء الأمور', icon: '👨‍👩‍👧', badge: 'تواصل' },
      { path: '/teacher/profile', screenId: '11', label: 'الملف الشخصي', icon: '⚙️', badge: null }
    ]
  },
  parent: {
    name: 'ولي أمر',
    badge: 'بوابة الأسرة',
    homePath: '/parent/dashboard',
    homeScreen: '16',
    icon: '👨‍👩‍👧',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    allowedPrefixes: ['/parent'],
    screenToPath: {
      '16': '/parent/dashboard',
      '08': '/parent/reports',
      '01': '/parent/assessments',
      '11': '/parent/settings'
    },
    navLinks: [
      { path: '/parent/dashboard', screenId: '16', label: 'لوحة ولي الأمر والأبناء', icon: '👨‍👩‍👧', badge: 'رئيسي' },
      { path: '/parent/reports', screenId: '08', label: 'تقدم وواجبات الأبناء', icon: '📈', badge: 'متابعة' },
      { path: '/parent/assessments', screenId: '01', label: 'نتائج التقييمات', icon: '🏆', badge: null },
      { path: '/parent/settings', screenId: '11', label: 'الإعدادات والتنبيهات', icon: '⚙️', badge: null }
    ]
  },
  admin: {
    name: 'مدير النظام',
    badge: 'إدارة المنظومة',
    homePath: '/admin/dashboard',
    homeScreen: 'admin_dash',
    icon: '🛠️',
    gradient: 'linear-gradient(135deg, #0284c7, #0d9488)',
    allowedPrefixes: ['/admin'],
    screenToPath: {
      admin_dash: '/admin/dashboard',
      '07': '/admin/records',
      '08': '/admin/reports',
      '12': '/admin/symbols',
      '18': '/admin/branding',
      '11': '/admin/settings'
    },
    navLinks: [
      { path: '/admin/dashboard', screenId: 'admin_dash', label: 'مركز الإدارة والمستخدمين', icon: '🛠️', badge: 'إدارة' },
      { path: '/admin/records', screenId: '07', label: 'السجلات المركزية', icon: '📋', badge: 'الكل' },
      { path: '/admin/reports', screenId: '08', label: 'التقارير العامة', icon: '📊', badge: 'تحليلات' },
      { path: '/admin/symbols', screenId: '12', label: 'إدارة الرموز الرياضية', icon: '⌨️', badge: null },
      { path: '/admin/branding', screenId: '18', label: 'الهوية والشعار الرسمي', icon: '🎨', badge: null },
      { path: '/admin/settings', screenId: '11', label: 'إعدادات النظام', icon: '⚙️', badge: null }
    ]
  },
  guest: {
    name: 'زائر',
    badge: 'زائر المنصة',
    homePath: '/',
    homeScreen: 'hub',
    icon: '👤',
    gradient: 'linear-gradient(135deg, #64748b, #475569)',
    allowedPrefixes: [],
    screenToPath: {
      hub: '/',
      '04': '/login',
      '10': '/admin/login',
      '15': '/signup',
      '14': '/signup',
      '05': '/forgot-password'
    },
    navLinks: []
  }
};

export const getDefaultDashboardPath = (role) => {
  const normalized = normalizeRole(role);
  return ROLE_META[normalized]?.homePath || '/';
};

export const getRoleNameArabic = (role) => {
  const normalized = normalizeRole(role);
  return ROLE_META[normalized]?.name || 'زائر';
};

export const canRoleAccessPath = (role, pathname) => {
  const normalized = normalizeRole(role);
  if (normalized === 'guest') return false;
  const meta = ROLE_META[normalized];
  if (!meta) return false;
  return meta.allowedPrefixes.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
};

export const resolvePathForRole = (target, role) => {
  const normalized = normalizeRole(role);
  const meta = ROLE_META[normalized] || ROLE_META.guest;

  if (!target || target === 'hub' || target === '/') {
    return normalized === 'guest' ? '/' : meta.homePath;
  }

  if (typeof target === 'string' && target.startsWith('/')) {
    return target;
  }

  // Legacy screen ID mapping scoped strictly to current role
  if (meta.screenToPath[target]) {
    return meta.screenToPath[target];
  }

  // Public auth screens when guest
  if (normalized === 'guest' && ROLE_META.guest.screenToPath[target]) {
    return ROLE_META.guest.screenToPath[target];
  }

  // Attempting to jump to a screen ID outside current role -> route to /unauthorized (or /login for guests)
  return normalized === 'guest' ? '/login' : '/unauthorized';
};

export const canAccessScreen = (screenId, role = 'guest') => {
  const normalized = normalizeRole(role);
  if (screenId === 'hub') return true;
  const meta = ROLE_META[normalized];
  if (!meta) return false;
  return Boolean(meta.screenToPath[screenId]);
};

export const getActiveScreenIdFromPath = (pathname, role) => {
  const normalized = normalizeRole(role);
  const meta = ROLE_META[normalized] || ROLE_META.guest;
  const entry = Object.entries(meta.screenToPath).find(([, path]) => path === pathname);
  if (entry) return entry[0];
  if (pathname === '/') return 'hub';
  return '';
};
