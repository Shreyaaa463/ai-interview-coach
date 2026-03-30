import { useState, useEffect } from 'react';
import axios from 'axios';

export default function QuestionSelector({ onQuestionSelect }) {
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [filter, setFilter] = useState({ category: 'all', difficulty: 'all' });

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get('http://localhost:8000/questions/all');
      setQuestions(response.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const getRandomQuestion = () => {
    const filtered = questions.filter(q => 
      (filter.category === 'all' || q.category === filter.category) &&
      (filter.difficulty === 'all' || q.difficulty === filter.difficulty)
    );
    
    if (filtered.length > 0) {
      const random = filtered[Math.floor(Math.random() * filtered.length)];
      setSelectedQuestion(random);
      onQuestionSelect(random);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg mb-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">🎯 Select Interview Question</h3>
      
      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <select 
          className="px-4 py-2 border rounded-lg"
          value={filter.category}
          onChange={(e) => setFilter({...filter, category: e.target.value})}
        >
          <option value="all">All Categories</option>
          <option value="behavioral">Behavioral</option>
          <option value="technical">Technical</option>
          <option value="situational">Situational</option>
        </select>

        <select 
          className="px-4 py-2 border rounded-lg"
          value={filter.difficulty}
          onChange={(e) => setFilter({...filter, difficulty: e.target.value})}
        >
          <option value="all">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <button
          onClick={getRandomQuestion}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-all"
        >
          🎲 Random Question
        </button>
      </div>

      {/* Selected Question Display */}
      {selectedQuestion && (
        <div className="bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
          <div className="flex items-center gap-2 mb-3">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
              selectedQuestion.difficulty === 'easy' ? 'bg-green-200 text-green-800' :
              selectedQuestion.difficulty === 'medium' ? 'bg-yellow-200 text-yellow-800' :
              'bg-red-200 text-red-800'
            }`}>
              {selectedQuestion.difficulty}
            </span>
            <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-200 text-blue-800">
              {selectedQuestion.category}
            </span>
            {selectedQuestion.star_required && (
              <span className="px-3 py-1 rounded-full text-sm font-semibold bg-purple-200 text-purple-800">
                ⭐ STAR Required
              </span>
            )}
          </div>
          
          <p className="text-xl font-semibold text-gray-800 mb-3">
            {selectedQuestion.question}
          </p>
          
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 font-semibold mb-1">💡 Tip:</p>
            <p className="text-sm text-gray-700">{selectedQuestion.tips}</p>
          </div>
        </div>
      )}
    </div>
  );
}