import QuestionSelector from './QuestionSelector';
import EmotionAnalytics from './EmotionAnalytics';
import { useEmotionDetection } from '../hooks/useEmotionDetection';
import EmotionOverlay from './EmotionOverlay';
import AnswerEvaluation from './AnswerEvaluation';
import { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { useTheme } from '../contexts/ThemeContext';

export default function VideoRecorder() {
  const { theme } = useTheme();
  const webcamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null); // ✅ store our own stream
  const [capturing, setCapturing] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [videoURL, setVideoURL] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showEmotions, setShowEmotions] = useState(true);
  const [videoElement, setVideoElement] = useState(null);
  const [micReady, setMicReady] = useState(false); // ✅ track mic status

  // Get video element when webcam is ready
  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 50;

    const checkVideo = setInterval(() => {
      attempts++;

      if (webcamRef.current?.video) {
        const video = webcamRef.current.video;

        if (video.readyState >= 2 && video.videoWidth > 0) {
          console.log('✅ Webcam video element ready', {
            width: video.videoWidth,
            height: video.videoHeight,
            readyState: video.readyState
          });
          setVideoElement(video);
          clearInterval(checkVideo);
        }
      }

      if (attempts >= maxAttempts) {
        console.error('❌ Webcam failed to initialize after 5 seconds');
        clearInterval(checkVideo);
      }
    }, 100);

    return () => clearInterval(checkVideo);
  }, []);

  // ✅ Request mic permission early and keep stream ready
  useEffect(() => {
    const initMic = async () => {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Just checking permission — stop it immediately
        audioStream.getTracks().forEach(t => t.stop());
        setMicReady(true);
        console.log('✅ Microphone permission granted');
      } catch (err) {
        console.error('❌ Microphone access denied:', err);
        setMicReady(false);
      }
    };
    initMic();
  }, []);

  // Emotion detection hook
  const { emotions, currentEmotion, eyeContact } = useEmotionDetection(
    videoElement,
    capturing
  );

  // Store emotions data to window object
  useEffect(() => {
    window.emotionsData = emotions;
  }, [emotions]);

  const handleStartCapture = async () => {
    setCapturing(true);
    setRecordedChunks([]);
    setTranscript(null);

    try {
      // ✅ THE FIX: Get our own combined audio+video stream
      // Do NOT use webcamRef.current.stream — it drops the audio track
      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
        }
      });

      // Get video track from the webcam stream
      const videoStream = webcamRef.current.stream;
      const videoTrack = videoStream.getVideoTracks()[0];
      const audioTrack = audioStream.getAudioTracks()[0];

      console.log('🎥 Video track:', videoTrack?.label, videoTrack?.readyState);
      console.log('🎤 Audio track:', audioTrack?.label, audioTrack?.readyState);

      // Combine into one stream
      const combinedStream = new MediaStream([videoTrack, audioTrack]);
      streamRef.current = audioStream; // save to stop later

      // Pick best supported format
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';

      console.log('📼 Using mimeType:', mimeType || '(browser default)');

      mediaRecorderRef.current = new MediaRecorder(combinedStream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 128000,
        videoBitsPerSecond: 2500000,
      });

      mediaRecorderRef.current.addEventListener('dataavailable', handleDataAvailable);
      mediaRecorderRef.current.start(100); // collect chunks every 100ms

      // Verify audio track is live
      setTimeout(() => {
        const tracks = combinedStream.getAudioTracks();
        console.log('🎤 Audio tracks active:', tracks.map(t => `${t.label} [${t.readyState}]`));
      }, 500);

    } catch (err) {
      console.error('❌ Failed to start recording:', err);
      alert('Could not access microphone: ' + err.message);
      setCapturing(false);
    }
  };

  const handleDataAvailable = ({ data }) => {
    if (data.size > 0) {
      console.log(`📦 Chunk received: ${(data.size / 1024).toFixed(1)} KB`);
      setRecordedChunks((prev) => prev.concat(data));
    }
  };

  const handleStopCapture = () => {
    mediaRecorderRef.current?.stop();
    // ✅ Stop the separate audio stream we created
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCapturing(false);
  };

  const handleDownload = () => {
    if (recordedChunks.length) {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setVideoURL(url);

      const a = document.createElement('a');
      document.body.appendChild(a);
      a.style = 'display: none';
      a.href = url;
      a.download = 'interview-recording.webm';
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const handleTranscribe = async () => {
    if (recordedChunks.length) {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });

      // ✅ Log blob size so we can confirm audio is in there
      console.log(`📤 Sending blob: ${(blob.size / 1024).toFixed(1)} KB`);

      const formData = new FormData();
      formData.append('file', blob, 'interview.webm');

      setLoading(true);

      try {
        const response = await axios.post('http://localhost:8000/transcribe', formData);
        console.log('✅ Transcript received:', response.data);
        setTranscript(response.data);
      } catch (error) {
        console.error('❌ Transcription error:', error);
        alert('Transcription failed! ❌\n' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-8"
      style={{ background: theme.background }}
    >
      <div
        className="rounded-2xl shadow-2xl p-8 max-w-4xl w-full"
        style={{ background: theme.cardBg }}
      >
        <h1
          className="text-4xl font-bold mb-2 text-center"
          style={{ color: theme.textPrimary }}
        >
          AI Interview Coach
        </h1>
        <p
          className="text-center mb-8"
          style={{ color: theme.textSecondary }}
        >
          Practice your interviews with AI-powered feedback
        </p>

        <QuestionSelector onQuestionSelect={setCurrentQuestion} />

        {/* DEBUG PANEL */}
        <div className="mb-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg border-2 border-purple-300">
          <p className="text-sm font-bold mb-2 text-purple-800">🐛 LIVE DEBUG INFO:</p>
          <div className="grid grid-cols-3 gap-3 text-sm mb-3">
            <div className="bg-white p-2 rounded">
              <p className="text-xs text-gray-600">Webcam</p>
              <p className="font-bold text-lg">{videoElement ? '✅' : '❌'}</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-xs text-gray-600">Microphone</p>
              <p className="font-bold text-lg">{micReady ? '✅' : '❌'}</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-xs text-gray-600">Recording</p>
              <p className="font-bold text-lg">{capturing ? '🔴' : '⚪'}</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-xs text-gray-600">Emotions Count</p>
              <p className="font-bold text-lg text-blue-600">{emotions.length}</p>
              {capturing && emotions.length === 0 && (
                <p className="text-xs text-red-600 animate-pulse">⚠️ NO DATA!</p>
              )}
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-xs text-gray-600">Current Emotion</p>
              <p className="font-bold text-lg text-green-600 capitalize">{currentEmotion}</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-xs text-gray-600">Eye Contact</p>
              <p className="font-bold text-lg">{eyeContact ? '✅ Yes' : '❌ No'}</p>
            </div>
          </div>

          {videoElement && (
            <div className="bg-white p-2 rounded text-xs">
              <p><strong>Video Size:</strong> {videoElement.videoWidth} × {videoElement.videoHeight}</p>
              <p><strong>Ready State:</strong> {videoElement.readyState}/4 (need ≥ 2)</p>
              <p><strong>Paused:</strong> {videoElement.paused ? 'Yes ⚠️' : 'No ✅'}</p>
            </div>
          )}

          {capturing && emotions.length === 0 && (
            <p className="mt-2 text-xs text-red-600 font-bold animate-pulse">
              ⚠️ WARNING: Recording but NO emotions detected! Check console logs (F12)
            </p>
          )}
        </div>

        {/* Video Display */}
        <div className="relative mb-6 rounded-xl overflow-hidden shadow-lg bg-black">
          <Webcam
            ref={webcamRef}
            audio={false}  // ✅ We handle audio ourselves via getUserMedia
            className="w-full h-auto rounded-xl"
            muted={true}
            style={{ transform: 'scaleX(-1)' }}
            videoConstraints={{
              width: 1280,
              height: 720,
              facingMode: 'user'
            }}
          />

          {capturing && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-full animate-pulse z-10">
              <div className="w-3 h-3 bg-white rounded-full"></div>
              <span className="font-semibold">Recording...</span>
            </div>
          )}

          <EmotionOverlay
            emotion={currentEmotion}
            eyeContact={eyeContact}
            show={capturing && showEmotions}
          />
        </div>

        {/* Controls */}
        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={() => setShowEmotions(!showEmotions)}
            className="bg-gray-600 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
          >
            {showEmotions ? '🙈 Hide Emotions' : '👁️ Show Emotions'}
          </button>

          {!capturing ? (
            <button
              onClick={handleStartCapture}
              disabled={!videoElement}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🎥 Start Recording
            </button>
          ) : (
            <button
              onClick={handleStopCapture}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3 rounded-lg transition-all transform hover:scale-105 shadow-lg"
            >
              ⏹️ Stop Recording
            </button>
          )}

          {recordedChunks.length > 0 && !capturing && (
            <>
              <button
                onClick={handleDownload}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-lg transition-all transform hover:scale-105 shadow-lg"
              >
                ⬇️ Download
              </button>

              <button
                onClick={handleTranscribe}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-lg transition-all transform hover:scale-105 shadow-lg disabled:opacity-50"
              >
                {loading ? '⏳ Transcribing...' : '🎤 Transcribe'}
              </button>
            </>
          )}
        </div>

        {/* Playback */}
        {videoURL && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">📹 Your Recording:</h3>
            <video src={videoURL} controls className="w-full rounded-xl shadow-lg" />
          </div>
        )}

        {/* Transcript & Analytics */}
        {transcript && (
          <div className="mt-8">
            <div className="bg-green-50 rounded-lg p-6 mb-6 border-2 border-green-200">
              <h3 className="font-semibold text-gray-800 mb-3 text-xl">📝 Transcript:</h3>
              <p className="text-gray-700 leading-relaxed">
                {transcript.transcript || transcript.full_text || 'No transcript available'}
              </p>

              {transcript.speech_metrics && (
                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="bg-white p-4 rounded-lg shadow text-center">
                    <p className="text-sm text-gray-600 mb-1">Total Words</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {transcript.speech_metrics.total_words || 0}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow text-center">
                    <p className="text-sm text-gray-600 mb-1">Words/Minute</p>
                    <p className="text-3xl font-bold text-green-600">
                      {transcript.speech_metrics.words_per_minute || 0}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow text-center">
                    <p className="text-sm text-gray-600 mb-1">Filler Words</p>
                    <p className="text-3xl font-bold text-red-600">
                      {transcript.speech_metrics.total_fillers || 0}
                    </p>
                  </div>
                </div>
              )}

              {transcript.speech_metrics?.filler_words &&
                Object.keys(transcript.speech_metrics.filler_words).length > 0 && (
                  <div className="mt-6 bg-white p-4 rounded-lg shadow">
                    <p className="text-sm font-semibold text-gray-700 mb-3">🗣️ Filler Words:</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(transcript.speech_metrics.filler_words).map(([word, count]) => (
                        <span
                          key={word}
                          className="bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm font-bold"
                        >
                          "{word}" × {count}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {emotions.length > 0 ? (
              <EmotionAnalytics emotions={emotions} speechMetrics={transcript.speech_metrics} />
            ) : (
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6 text-center">
                <p className="text-yellow-800 font-semibold">⚠️ No emotion data captured</p>
                <p className="text-sm text-yellow-700 mt-2">
                  Face detection may not have worked. Try recording again with good lighting.
                </p>
              </div>
            )}

            <AnswerEvaluation
              currentQuestion={currentQuestion}
              transcript={transcript}
              onEvaluationComplete={(evaluation) => console.log('Evaluation:', evaluation)}
            />
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
          <h3 className="font-semibold text-gray-800 mb-3 text-lg">📖 Quick Guide:</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Wait for webcam and microphone to show ✅ in debug panel</li>
            <li>Click <strong>"Start Recording"</strong></li>
            <li>Watch <strong>"Emotions Count"</strong> increase</li>
            <li>Click <strong>"Stop"</strong> when done</li>
            <li>Click <strong>"Transcribe"</strong> for analysis</li>
          </ol>
        </div>
      </div>
    </div>
  );
}