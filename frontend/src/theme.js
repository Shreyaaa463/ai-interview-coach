// Color palette
export const colors = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  secondary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87',
  },
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
  },
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  }
};

// Theme variants
export const themes = {
  default: {
    name: 'Professional Blue',
    primary: colors.primary[600],
    secondary: colors.secondary[600],
    accent: colors.primary[500],
    background: 'linear-gradient(to bottom right, #eff6ff, #dbeafe)',
    cardBg: 'white',
    textPrimary: colors.neutral[900],
    textSecondary: colors.neutral[600],
  },
  dark: {
    name: 'Dark Mode',
    primary: colors.primary[400],
    secondary: colors.secondary[400],
    accent: colors.primary[500],
    background: 'linear-gradient(to bottom right, #1e293b, #0f172a)',
    cardBg: colors.neutral[800],
    textPrimary: colors.neutral[50],
    textSecondary: colors.neutral[300],
  },
  vibrant: {
    name: 'Vibrant Purple',
    primary: colors.secondary[600],
    secondary: colors.primary[600],
    accent: colors.secondary[500],
    background: 'linear-gradient(to bottom right, #faf5ff, #f3e8ff)',
    cardBg: 'white',
    textPrimary: colors.neutral[900],
    textSecondary: colors.neutral[600],
  },
  minimalist: {
    name: 'Minimalist Gray',
    primary: colors.neutral[800],
    secondary: colors.neutral[600],
    accent: colors.neutral[700],
    background: 'linear-gradient(to bottom right, #fafafa, #f5f5f5)',
    cardBg: 'white',
    textPrimary: colors.neutral[900],
    textSecondary: colors.neutral[600],
  }
};

export const getScoreColor = (score) => {
  if (score >= 85) return colors.success[500];
  if (score >= 70) return colors.primary[500];
  if (score >= 55) return colors.warning[500];
  return colors.error[500];
};

export const getCategoryColor = (category) => {
  const categoryColors = {
    behavioral: colors.primary[500],
    technical: colors.secondary[500],
    situational: colors.success[500],
  };
  return categoryColors[category] || colors.neutral[500];
};