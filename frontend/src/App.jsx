import { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import VideoRecorder from './components/VideoRecorder';
import PracticeHistory from './components/PracticeHistory';
import Navigation from './components/Navigation';
import WelcomeScreen from './components/WelcomeScreen';
import LoginPage from './components/Auth/LoginPage';

function App() {
  const [currentPage, setCurrentPage] = useState('practice');
  const [showWelcome, setShowWelcome] = useState(false);
  const { currentUser, loading } = useAuth();

  useEffect(() => {
    // Check if user has seen welcome screen
    if (currentUser) {
      const welcomed = localStorage.getItem(`welcomed-${currentUser.uid}`);
      if (!welcomed) {
        setShowWelcome(true);
      }
    }
  }, [currentUser]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎤</div>
          <p className="text-xl font-semibold text-gray-700">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!currentUser) {
    return <LoginPage />;
  }

  // Show welcome screen for first-time users
  if (showWelcome) {
    return (
      <WelcomeScreen 
        onComplete={() => {
          localStorage.setItem(`welcomed-${currentUser.uid}`, 'true');
          setShowWelcome(false);
        }} 
      />
    );
  }

  // Show main app
  return (
    <>
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      {currentPage === 'practice' ? <VideoRecorder /> : <PracticeHistory />}
    </>
  );
}

export default App;