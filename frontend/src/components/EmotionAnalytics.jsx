import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function EmotionAnalytics({ emotions, speechMetrics }) {
  if (!emotions || emotions.length === 0) return null;

  // Process emotion timeline
  const emotionTimeline = emotions.map((e, idx) => ({
    time: Math.floor(idx / 2), // Group by 2-second intervals
    confident: e.emotion === 'confident' ? 100 : 0,
    neutral: e.emotion === 'neutral' ? 60 : 0,
    nervous: e.emotion === 'nervous' ? 30 : 0,
    surprised: e.emotion === 'surprised' ? 50 : 0
  }));

  // Calculate emotion percentages
  const emotionCounts = emotions.reduce((acc, e) => {
    acc[e.emotion] = (acc[e.emotion] || 0) + 1;
    return acc;
  }, {});

  const emotionPercentages = Object.entries(emotionCounts).map(([emotion, count]) => ({
    name: emotion.charAt(0).toUpperCase() + emotion.slice(1),
    value: Math.round((count / emotions.length) * 100),
    count: count
  }));

  // Calculate eye contact percentage
  const eyeContactCount = emotions.filter(e => e.eyeContact).length;
  const eyeContactPercentage = Math.round((eyeContactCount / emotions.length) * 100);

  const COLORS = {
    Confident: '#10b981',
    Neutral: '#3b82f6',
    Nervous: '#f59e0b',
    Surprised: '#8b5cf6'
  };

  return (
    <div className="mt-8 space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">📊 Performance Analytics</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-sm opacity-90">Confidence Score</p>
          <p className="text-4xl font-bold mt-2">
            {emotionCounts['confident'] ? Math.round((emotionCounts['confident'] / emotions.length) * 100) : 0}%
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-sm opacity-90">Eye Contact</p>
          <p className="text-4xl font-bold mt-2">{eyeContactPercentage}%</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <p className="text-sm opacity-90">Speech Rate</p>
          <p className="text-4xl font-bold mt-2">{speechMetrics?.words_per_minute || 0} WPM</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Emotion Timeline */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Emotion Timeline</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={emotionTimeline.slice(0, 50)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" label={{ value: 'Time (seconds)', position: 'insideBottom', offset: -5 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="confident" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="nervous" stroke="#f59e0b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Emotion Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Emotion Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={emotionPercentages}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {emotionPercentages.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Filler Words */}
        {speechMetrics && Object.keys(speechMetrics.filler_words).length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">Filler Words Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={
                Object.entries(speechMetrics.filler_words).map(([word, count]) => ({
                  word: word,
                  count: count
                }))
              }>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="word" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Improvement Tips */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">💡 Key Improvements</h3>
          <ul className="space-y-3">
            {generateTips(emotions, speechMetrics, eyeContactPercentage).map((tip, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="text-2xl">{tip.emoji}</span>
                <div>
                  <p className="font-semibold text-gray-800">{tip.title}</p>
                  <p className="text-sm text-gray-600">{tip.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function generateTips(emotions, speechMetrics, eyeContactPercentage) {
  const tips = [];

  // Check confidence
  const confidentCount = emotions.filter(e => e.emotion === 'confident').length;
  const confidentPercentage = (confidentCount / emotions.length) * 100;
  
  if (confidentPercentage < 40) {
    tips.push({
      emoji: '💪',
      title: 'Build Confidence',
      description: `You appeared confident only ${Math.round(confidentPercentage)}% of the time. Practice power poses before interviews!`
    });
  }

  // Check eye contact
  if (eyeContactPercentage < 60) {
    tips.push({
      emoji: '👁️',
      title: 'Improve Eye Contact',
      description: `Maintain eye contact ${eyeContactPercentage}% → aim for 70%+. Look directly at the camera lens.`
    });
  }

  // Check filler words
  if (speechMetrics && speechMetrics.total_fillers > 10) {
    const topFiller = Object.entries(speechMetrics.filler_words)[0];
    tips.push({
      emoji: '🗣️',
      title: 'Reduce Filler Words',
      description: `You said "${topFiller[0]}" ${topFiller[1]} times. Pause instead of using fillers.`
    });
  }

  // Check speech rate
  if (speechMetrics && speechMetrics.words_per_minute < 100) {
    tips.push({
      emoji: '⚡',
      title: 'Speak Faster',
      description: `Current pace: ${speechMetrics.words_per_minute} WPM. Aim for 120-150 WPM for confident delivery.`
    });
  } else if (speechMetrics && speechMetrics.words_per_minute > 180) {
    tips.push({
      emoji: '🐢',
      title: 'Slow Down',
      description: `You're speaking at ${speechMetrics.words_per_minute} WPM. Slow down to 120-150 for better clarity.`
    });
  }

  // Check pauses
  if (speechMetrics && speechMetrics.pauses && speechMetrics.pauses.length > 5) {
    tips.push({
      emoji: '⏸️',
      title: 'Reduce Long Pauses',
      description: `${speechMetrics.pauses.length} pauses over 2 seconds. Practice your answers to reduce hesitation.`
    });
  }

  return tips.slice(0, 4); // Max 4 tips
}
