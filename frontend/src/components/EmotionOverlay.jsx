export default function EmotionOverlay({ emotion, eyeContact, show }) {
  if (!show) return null;

  const emotionColors = {
    confident: 'bg-green-500',
    neutral: 'bg-blue-500',
    nervous: 'bg-yellow-500',
    surprised: 'bg-purple-500'
  };

  const emotionEmojis = {
    confident: '😊',
    neutral: '😐',
    nervous: '😰',
    surprised: '😲'
  };

  return (
    <div className="absolute top-4 left-4 space-y-2 z-20">
      {/* Emotion Badge */}
      <div className={`${emotionColors[emotion]} text-white px-5 py-3 rounded-full font-bold shadow-2xl flex items-center gap-3 border-4 border-white animate-pulse`}>
        <span className="text-3xl">{emotionEmojis[emotion]}</span>
        <span className="capitalize text-lg">{emotion}</span>
      </div>

      {/* Eye Contact Indicator */}
      <div className={`${eyeContact ? 'bg-green-500' : 'bg-red-500'} text-white px-5 py-3 rounded-full font-bold shadow-2xl flex items-center gap-3 border-4 border-white`}>
        <span className="text-2xl">{eyeContact ? '👁️' : '👀'}</span>
        <span className="text-sm">{eyeContact ? 'Eye Contact ✓' : 'Look Here!'}</span>
      </div>
    </div>  
  );
}