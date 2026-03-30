import { useTheme } from '../contexts/ThemeContext';

export default function LoadingScreen({ message = "Loading..." }) {
  const { theme } = useTheme();

  return (
    <div 
      className="flex items-center justify-center min-h-screen"
      style={{ background: theme.background }}
    >
      <div className="text-center">
        <div className="relative">
          <div 
            className="animate-spin rounded-full h-20 w-20 border-b-4 mx-auto"
            style={{ borderColor: theme.primary }}
          ></div>
          <div className="text-4xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            🎤
          </div>
        </div>
        <p 
          className="mt-6 text-lg font-semibold"
          style={{ color: theme.textPrimary }}
        >
          {message}
        </p>
      </div>
    </div>
  );
}