import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

// Theme configurations
const themes = {
  default: {
    name: 'Professional Blue',
    primary: '#2563eb',
    secondary: '#9333ea',
    accent: '#3b82f6',
    background: 'linear-gradient(to bottom right, #eff6ff, #dbeafe)',
    cardBg: 'white',
    textPrimary: '#171717',
    textSecondary: '#525252',
  },
  dark: {
    name: 'Dark Mode',
    primary: '#60a5fa',
    secondary: '#c084fc',
    accent: '#3b82f6',
    background: 'linear-gradient(to bottom right, #1e293b, #0f172a)',
    cardBg: '#262626',
    textPrimary: '#fafafa',
    textSecondary: '#d4d4d4',
  },
  vibrant: {
    name: 'Vibrant Purple',
    primary: '#9333ea',
    secondary: '#2563eb',
    accent: '#a855f7',
    background: 'linear-gradient(to bottom right, #faf5ff, #f3e8ff)',
    cardBg: 'white',
    textPrimary: '#171717',
    textSecondary: '#525252',
  },
  minimalist: {
    name: 'Minimalist Gray',
    primary: '#404040',
    secondary: '#525252',
    accent: '#525252',
    background: 'linear-gradient(to bottom right, #fafafa, #f5f5f5)',
    cardBg: 'white',
    textPrimary: '#171717',
    textSecondary: '#525252',
  }
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('default');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('app-theme') || 'default';
    const savedDarkMode = localStorage.getItem('dark-mode') === 'true';
    setCurrentTheme(savedTheme);
    setIsDark(savedDarkMode);
  }, []);

  const changeTheme = (themeName) => {
    setCurrentTheme(themeName);
    localStorage.setItem('app-theme', themeName);
  };

  const toggleDarkMode = () => {
    const newDarkMode = !isDark;
    setIsDark(newDarkMode);
    localStorage.setItem('dark-mode', newDarkMode.toString());
  };

  const theme = isDark ? themes.dark : themes[currentTheme];

  return (
    <ThemeContext.Provider value={{ theme, currentTheme, isDark, changeTheme, toggleDarkMode, themes }}>
      {children}
    </ThemeContext.Provider>
  );
};