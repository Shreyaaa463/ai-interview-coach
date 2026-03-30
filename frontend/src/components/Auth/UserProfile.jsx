import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function UserProfile() {
  const { currentUser, logout } = useAuth();
  const { theme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);

  if (!currentUser) return null;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Get user initials for avatar
  const getInitials = () => {
    if (currentUser.displayName) {
      return currentUser.displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return currentUser.email[0].toUpperCase();
  };

  return (
    <div className="relative">
      {/* User Avatar Button */}
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-all"
      >
        {currentUser.photoURL ? (
          <img 
            src={currentUser.photoURL} 
            alt="Profile" 
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
            style={{ background: theme.primary }}
          >
            {getInitials()}
          </div>
        )}
        <span 
          className="hidden md:block font-semibold"
          style={{ color: theme.textPrimary }}
        >
          {currentUser.displayName || 'User'}
        </span>
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          ></div>

          {/* Menu */}
          <div 
            className="absolute right-0 mt-2 w-64 rounded-xl shadow-2xl py-2 z-50"
            style={{ background: theme.cardBg }}
          >
            {/* User Info */}
            <div className="px-4 py-3 border-b" style={{ borderColor: theme.textSecondary }}>
              <p className="font-semibold" style={{ color: theme.textPrimary }}>
                {currentUser.displayName || 'User'}
              </p>
              <p className="text-sm" style={{ color: theme.textSecondary }}>
                {currentUser.email}
              </p>
            </div>

            {/* Menu Items */}
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-left hover:bg-opacity-10 hover:bg-gray-500 flex items-center gap-2"
              style={{ color: theme.textPrimary }}
            >
              🚪 Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}