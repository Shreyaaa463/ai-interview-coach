import { useState } from 'react';
import axios from 'axios';

export default function AnswerEvaluation({ currentQuestion, transcript, onEvaluationComplete }) {
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEvaluate = async () => {
  if (!currentQuestion || !transcript) {
    alert('Please record an answer first!');
    return;
  }

  setLoading(true);

  try {
    // Get AI evaluation
    const evalResponse = await axios.post('http://localhost:8000/evaluate-answer', {
      question_id: currentQuestion.id,
      transcript: transcript.transcript || transcript.full_text,
      speech_metrics: transcript.speech_metrics
    });

    console.log('Evaluation result:', evalResponse.data);
    setEvaluation(evalResponse.data);
    
    // Save session to database
    const saveResponse = await axios.post('http://localhost:8000/save-session', {
      question_id: currentQuestion.id,
      question_text: currentQuestion.question,
      question_category: currentQuestion.category,
      transcript: transcript.transcript || transcript.full_text,
      speech_metrics: transcript.speech_metrics,
      emotion_data: window.emotionsData || [],  // We'll pass this from VideoRecorder
      evaluation: evalResponse.data
    });
    
    console.log('Session saved:', saveResponse.data);
    
    if (onEvaluationComplete) {
      onEvaluationComplete(evalResponse.data);
    }
  } catch (error) {
    console.error('Evaluation error:', error);
    alert('Evaluation failed! Check console for details.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="mt-6">
      {/* Evaluate Button */}
      {!evaluation && (
        <button
          onClick={handleEvaluate}
          disabled={loading || !currentQuestion || !transcript}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              AI is evaluating your answer...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              🤖 Get AI Feedback on Your Answer
            </span>
          )}
        </button>
      )}

      {/* Evaluation Results */}
      {evaluation && !evaluation.error && (
        <div className="space-y-6">
          {/* Overall Score Card */}
          <div className={`rounded-2xl p-8 text-white shadow-2xl ${
            evaluation.overall_score >= 85 ? 'bg-gradient-to-br from-green-500 to-green-600' :
            evaluation.overall_score >= 70 ? 'bg-gradient-to-br from-blue-500 to-blue-600' :
            evaluation.overall_score >= 55 ? 'bg-gradient-to-br from-yellow-500 to-yellow-600' :
            'bg-gradient-to-br from-red-500 to-red-600'
          }`}>
            <div className="text-center">
              <p className="text-lg opacity-90">Your Answer Score</p>
              <p className="text-7xl font-black mt-2">{evaluation.overall_score}</p>
              <p className="text-2xl font-bold mt-2">{evaluation.score_category}</p>
            </div>
          </div>

          {/* Breakdown Scores */}
          <div className="grid grid-cols-2 gap-4">
            <ScoreCard title="Content" score={evaluation.content_score} max={25} />
            <ScoreCard title="Structure" score={evaluation.structure_score} max={25} />
            <ScoreCard title="Clarity" score={evaluation.clarity_score} max={25} />
            <ScoreCard title="Delivery" score={evaluation.delivery_score} max={25} />
          </div>

          {/* STAR Analysis (if applicable) */}
          {evaluation.star_analysis && (
            <div className="bg-purple-50 rounded-xl p-6 border-2 border-purple-200">
              <h3 className="font-bold text-xl text-purple-800 mb-4">⭐ STAR Method Analysis</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <STARItem label="Situation" present={evaluation.star_analysis.situation} />
                <STARItem label="Task" present={evaluation.star_analysis.task} />
                <STARItem label="Action" present={evaluation.star_analysis.action} />
                <STARItem label="Result" present={evaluation.star_analysis.result} />
              </div>
              <p className="text-sm text-purple-700 italic">{evaluation.star_analysis.feedback}</p>
            </div>
          )}

          {/* Strengths */}
          <div className="bg-green-50 rounded-xl p-6 border-2 border-green-200">
            <h3 className="font-bold text-xl text-green-800 mb-4">💪 Strengths</h3>
            <ul className="space-y-2">
              {evaluation.strengths?.map((strength, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-green-600 text-xl">✓</span>
                  <span className="text-gray-700">{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Areas for Improvement */}
          <div className="bg-orange-50 rounded-xl p-6 border-2 border-orange-200">
            <h3 className="font-bold text-xl text-orange-800 mb-4">🎯 Areas for Improvement</h3>
            <ul className="space-y-2">
              {evaluation.improvements?.map((improvement, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-orange-600 text-xl">→</span>
                  <span className="text-gray-700">{improvement}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Missing Keywords */}
          {evaluation.missing_keywords?.length > 0 && (
            <div className="bg-yellow-50 rounded-xl p-6 border-2 border-yellow-200">
              <h3 className="font-bold text-xl text-yellow-800 mb-3">🔑 Keywords You Missed</h3>
              <div className="flex flex-wrap gap-2">
                {evaluation.missing_keywords.map((keyword, idx) => (
                  <span key={idx} className="bg-yellow-200 text-yellow-800 px-4 py-2 rounded-full text-sm font-semibold">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Detailed Feedback */}
          <div className="bg-blue-50 rounded-xl p-6 border-2 border-blue-200">
            <h3 className="font-bold text-xl text-blue-800 mb-3">📝 Overall Feedback</h3>
            <p className="text-gray-700 leading-relaxed">{evaluation.detailed_feedback}</p>
          </div>

          {/* Priority Action */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
            <h3 className="font-bold text-xl mb-2">🎯 Your #1 Priority</h3>
            <p className="text-lg">{evaluation.priority_improvement}</p>
          </div>

          {/* Try Again Button */}
          <button
            onClick={() => setEvaluation(null)}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all"
          >
            ← Practice Another Question
          </button>
        </div>
      )}

      {/* Error State */}
      {evaluation?.error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-800 font-semibold">❌ Evaluation Failed</p>
          <p className="text-sm text-red-600 mt-2">{evaluation.error}</p>
          <button
            onClick={() => setEvaluation(null)}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

// Helper Components
function ScoreCard({ title, score, max }) {
  const percentage = (score / max) * 100;
  
  return (
    <div className="bg-white rounded-xl p-4 shadow-lg border-2 border-gray-200">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <div className="flex items-end gap-2">
        <p className="text-3xl font-bold text-gray-800">{score}</p>
        <p className="text-lg text-gray-500 mb-1">/ {max}</p>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
        <div 
          className={`h-2 rounded-full ${
            percentage >= 80 ? 'bg-green-500' :
            percentage >= 60 ? 'bg-blue-500' :
            percentage >= 40 ? 'bg-yellow-500' :
            'bg-red-500'
          }`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}

function STARItem({ label, present }) {
  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
      present ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
    }`}>
      <span className="text-xl">{present ? '✓' : '✗'}</span>
      <span className="font-semibold">{label}</span>
    </div>
  );
}