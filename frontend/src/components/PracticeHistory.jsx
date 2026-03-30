import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { useTheme } from '../contexts/ThemeContext';

export default function PracticeHistory() {
  const { theme } = useTheme();
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    fetchHistory();
    fetchStats();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:8000/practice-history');
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:8000/progress-stats');
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
  return (
    <div 
      className="flex items-center justify-center min-h-screen"
      style={{ background: theme.background }}
    >
      <div className="text-center">
        <div 
          className="animate-spin rounded-full h-16 w-16 border-b-4 mx-auto"
          style={{ borderColor: theme.primary }}
        ></div>
        <p 
          className="mt-4 font-semibold"
          style={{ color: theme.textPrimary }}
        >
          Loading your progress...
        </p>
      </div>
    </div>
  );
}

  return (
  <div 
    className="min-h-screen p-8"
    style={{ background: theme.background }}
  >
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 
          className="text-4xl font-bold mb-2"
          style={{ color: theme.textPrimary }}
        >
          📊 Your Practice Journey
        </h1>
        <p style={{ color: theme.textSecondary }}>
          Track your progress and see how much you've improved!
        </p>
      </div>

        {/* Summary Stats */}
        {stats && stats.total_sessions > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatCard 
              icon="🎯"
              title="Total Sessions"
              value={stats.total_sessions}
              color="blue"
            />
            <StatCard 
              icon="⭐"
              title="Average Score"
              value={`${stats.average_score}/100`}
              color="green"
            />
            <StatCard 
              icon="📈"
              title="Latest Score"
              value={stats.latest_score}
              color="purple"
            />
            <StatCard 
              icon={stats.improvement >= 0 ? "📈" : "📉"}
              title="Improvement"
              value={stats.improvement >= 0 ? `+${stats.improvement}` : stats.improvement}
              color={stats.improvement >= 0 ? "green" : "red"}
            />
          </div>
        )}

        {/* No Sessions Yet */}
        {stats && stats.total_sessions === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="text-6xl mb-4">🎤</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No Practice Sessions Yet!</h2>
            <p className="text-gray-600 mb-6">Start practicing to see your progress here</p>
            <a 
              href="/"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-all"
            >
              Start Your First Session
            </a>
          </div>
        )}

        {/* Charts */}
        {stats && stats.total_sessions > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Score Trend */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">📈 Score Progress Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.score_trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">📊 Performance by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={
                  Object.entries(stats.category_breakdown).map(([category, score]) => ({
                    category: category.charAt(0).toUpperCase() + category.slice(1),
                    score: score
                  }))
                }>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="score" fill="#10b981" name="Average Score" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Session History Table */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">📝 Recent Practice Sessions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Question
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      WPM
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fillers
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {history.map((session) => (
                    <tr 
                      key={session.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedSession(session)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {session.date}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-md truncate">
                        {session.question}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          session.category === 'behavioral' ? 'bg-blue-100 text-blue-800' :
                          session.category === 'technical' ? 'bg-purple-100 text-purple-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {session.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-lg font-bold ${
                          session.score >= 85 ? 'text-green-600' :
                          session.score >= 70 ? 'text-blue-600' :
                          session.score >= 55 ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {session.score}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {Math.round(session.wpm)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {session.fillers}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSession(session);
                          }}
                          className="text-blue-600 hover:text-blue-900 font-medium"
                        >
                          View Details →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Session Detail Modal */}
        {selectedSession && (
          <SessionDetailModal 
            session={selectedSession}
            onClose={() => setSelectedSession(null)}
          />
        )}
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ icon, title, value, color }) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    red: 'from-red-500 to-red-600'
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} rounded-2xl shadow-xl p-6 text-white`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-4xl">{icon}</span>
      </div>
      <p className="text-sm opacity-90 mb-1">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

// Session Detail Modal
function SessionDetailModal({ session, onClose }) {
  const [fullSession, setFullSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFullSession();
  }, [session.id]);

  const fetchFullSession = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/session/${session.id}`);
      setFullSession(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching session details:', error);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Session Details</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-3xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading details...</p>
            </div>
          ) : fullSession ? (
            <div className="space-y-6">
              {/* Question */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Question:</h3>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{fullSession.question_text}</p>
              </div>

              {/* Your Answer */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Your Answer:</h3>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg leading-relaxed">
                  {fullSession.transcript}
                </p>
              </div>

              {/* Scores */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">Scores:</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <ScoreBox label="Overall" score={fullSession.overall_score} max={100} />
                  <ScoreBox label="Content" score={fullSession.content_score} max={25} />
                  <ScoreBox label="Structure" score={fullSession.structure_score} max={25} />
                  <ScoreBox label="Clarity" score={fullSession.clarity_score} max={25} />
                  <ScoreBox label="Delivery" score={fullSession.delivery_score} max={25} />
                </div>
              </div>

              {/* Evaluation Details */}
              {fullSession.evaluation_details && (
                <>
                  {/* Strengths */}
                  {fullSession.evaluation_details.strengths && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">💪 Strengths:</h3>
                      <ul className="space-y-2">
                        {fullSession.evaluation_details.strengths.map((strength, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-gray-700">
                            <span className="text-green-600">✓</span>
                            <span>{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improvements */}
                  {fullSession.evaluation_details.improvements && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">🎯 Areas to Improve:</h3>
                      <ul className="space-y-2">
                        {fullSession.evaluation_details.improvements.map((improvement, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-gray-700">
                            <span className="text-orange-600">→</span>
                            <span>{improvement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {/* Speech Metrics */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">📊 Speech Metrics:</h3>
                <div className="grid grid-cols-2 gap-4">
                  <MetricBox 
                    label="Words Per Minute"
                    value={Math.round(fullSession.words_per_minute)}
                    ideal="120-150"
                  />
                  <MetricBox 
                    label="Filler Words"
                    value={fullSession.total_fillers}
                    ideal="< 5"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-600">
              Failed to load session details
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex gap-4">
          <a 
            href={`http://localhost:8000/download-report/${session.id}`}
            download
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all text-center"
          >
            📄 Download PDF Report
          </a>
          
          <button 
            onClick={onClose}
            className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ScoreBox({ label, score, max }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 text-center">
      <p className="text-xs text-gray-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{score}<span className="text-sm text-gray-500">/{max}</span></p>
    </div>
  );
}

function MetricBox({ label, value, ideal }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-500">Ideal: {ideal}</p>
    </div>
  );
}