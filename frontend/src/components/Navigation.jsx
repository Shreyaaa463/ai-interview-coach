import UserProfile from './Auth/UserProfile';
import { useState, useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';

export default function Navigation({ currentPage, setCurrentPage }) {
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const { theme, currentTheme, isDark, changeTheme, toggleDarkMode } = useTheme();
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowThemeMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleThemeChange = (themeName) => {
    console.log('🎨 Changing theme to:', themeName);
    changeTheme(themeName);
    setShowThemeMenu(false);
  };

  const handleDarkMode = () => {
    console.log('🌙 Toggling dark mode, currently:', isDark);
    toggleDarkMode();
    setShowThemeMenu(false);
  };

  return (
    <nav
      className="shadow-lg sticky top-0 z-50 border-b-2"
      style={{
        background: isDark ? '#1e293b' : 'white',
        borderColor: theme.primary,
      }}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎤</div>
            <div>
              <h1 className="font-bold text-xl" style={{ color: theme.textPrimary }}>
                AI Interview Coach
              </h1>
              <p className="text-xs" style={{ color: theme.textSecondary }}>
                Practice. Improve. Succeed.
              </p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-3 items-center">
            <button
              onClick={() => setCurrentPage('practice')}
              className="px-6 py-2 rounded-lg font-semibold transition-all transform hover:scale-105"
              style={{
                background: currentPage === 'practice' ? theme.primary : 'transparent',
                color: currentPage === 'practice' ? 'white' : theme.primary,
                border: `2px solid ${theme.primary}`,
              }}
            >
              🎯 Practice
            </button>

            <button
              onClick={() => setCurrentPage('history')}
              className="px-6 py-2 rounded-lg font-semibold transition-all transform hover:scale-105"
              style={{
                background: currentPage === 'history' ? theme.primary : 'transparent',
                color: currentPage === 'history' ? 'white' : theme.primary,
                border: `2px solid ${theme.primary}`,
              }}
            >
              📊 Progress
            </button>
            <UserProfile />

            {/* Theme Selector */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowThemeMenu(prev => !prev)}
                className="p-2 rounded-lg transition-all text-xl"
                style={{ color: theme.textPrimary }}
                title="Change Theme"
              >
                🎨
              </button>

              {showThemeMenu && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-xl shadow-2xl py-2 z-50"
                  style={{
                    background: isDark ? '#1e293b' : 'white',
                    border: `2px solid ${theme.primary}`,
                  }}
                >
                  <p className="px-4 py-2 text-xs font-bold uppercase tracking-wider"
                    style={{ color: theme.textSecondary }}>
                    Choose Theme
                  </p>

                  {/* ✅ onMouseDown fires before the outside-click handler closes the menu */}
                  <button
                    onMouseDown={() => handleThemeChange('default')}
                    className="w-full px-4 py-3 text-left flex items-center justify-between transition-all"
                    style={{
                      background: currentTheme === 'default' && !isDark ? theme.primary + '33' : 'transparent',
                      color: theme.textPrimary,
                    }}
                  >
                    <span>🎨 Professional Blue</span>
                    {currentTheme === 'default' && !isDark && <span style={{ color: theme.primary }}>✓</span>}
                  </button>

                  <button
                    onMouseDown={() => handleThemeChange('vibrant')}
                    className="w-full px-4 py-3 text-left flex items-center justify-between transition-all"
                    style={{
                      background: currentTheme === 'vibrant' && !isDark ? theme.primary + '33' : 'transparent',
                      color: theme.textPrimary,
                    }}
                  >
                    <span>💜 Vibrant Purple</span>
                    {currentTheme === 'vibrant' && !isDark && <span style={{ color: theme.primary }}>✓</span>}
                  </button>

                  <button
                    onMouseDown={() => handleThemeChange('minimalist')}
                    className="w-full px-4 py-3 text-left flex items-center justify-between transition-all"
                    style={{
                      background: currentTheme === 'minimalist' && !isDark ? theme.primary + '33' : 'transparent',
                      color: theme.textPrimary,
                    }}
                  >
                    <span>🤍 Minimalist Gray</span>
                    {currentTheme === 'minimalist' && !isDark && <span style={{ color: theme.primary }}>✓</span>}
                  </button>

                  <div className="border-t my-1" style={{ borderColor: theme.primary + '44' }} />

                  <button
                    onMouseDown={handleDarkMode}
                    className="w-full px-4 py-3 text-left flex items-center justify-between transition-all"
                    style={{
                      background: isDark ? theme.primary + '33' : 'transparent',
                      color: theme.textPrimary,
                    }}
                  >
                    <span>{isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}</span>
                    {isDark && <span style={{ color: theme.primary }}>✓</span>}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}