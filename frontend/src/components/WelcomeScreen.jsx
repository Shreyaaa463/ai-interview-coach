export default function WelcomeScreen({ onComplete }) {
  const handleComplete = () => {
    localStorage.setItem('welcomed', 'true');
    onComplete();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          🎤 Welcome to AI Interview Coach
        </h1>
        <p className="text-gray-600 text-lg mb-6">
          Practice your interview skills with AI-powered feedback. Get real-time coaching on content, structure, clarity, and delivery.
        </p>
        
        <div className="space-y-4 mb-8 text-left">
          <div className="flex gap-4">
            <span className="text-3xl">📝</span>
            <div>
              <h3 className="font-bold text-gray-800">Practice Questions</h3>
              <p className="text-gray-600 text-sm">Get interview questions across different categories and difficulty levels</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <span className="text-3xl">🤖</span>
            <div>
              <h3 className="font-bold text-gray-800">AI Evaluation</h3>
              <p className="text-gray-600 text-sm">Receive detailed feedback on content, structure, clarity, and delivery</p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <span className="text-3xl">📊</span>
            <div>
              <h3 className="font-bold text-gray-800">Progress Tracking</h3>
              <p className="text-gray-600 text-sm">Track your improvements over time with detailed analytics</p>
            </div>
          </div>
        </div>
        
        <button
          onClick={handleComplete}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105"
        >
          Let's Get Started! 🚀
        </button>
      </div>
    </div>
  );
}


