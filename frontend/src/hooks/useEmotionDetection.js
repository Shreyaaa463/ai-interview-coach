import { useEffect, useRef, useState } from 'react';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

export function useEmotionDetection(videoElement, isRecording) {
  const [emotions, setEmotions] = useState([]);
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [eyeContact, setEyeContact] = useState(true);
  const detectorRef = useRef(null);
  const animationRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!videoElement || !isRecording) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    let isActive = true;

    // Create hidden canvas for unmirrored video
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    canvasRef.current = canvas;
    const ctx = canvas.getContext('2d');

    const initializeDetector = async () => {
      try {
        console.log('🚀 Loading TensorFlow Face Detection...');
        
        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        const detectorConfig = {
          runtime: 'tfjs',
          refineLandmarks: true,
          maxFaces: 1
        };
        
        detectorRef.current = await faceLandmarksDetection.createDetector(model, detectorConfig);
        console.log('✅ Face detection model loaded!');
        
        detectFaces();
      } catch (error) {
        console.error('❌ Error loading face detection:', error);
      }
    };

    const detectFaces = async () => {
      if (!isActive || !detectorRef.current || !videoElement || videoElement.readyState < 2) {
        if (isActive) {
          setTimeout(() => {
            animationRef.current = requestAnimationFrame(detectFaces);
          }, 100);
        }
        return;
      }

      try {
        // Draw unmirrored video to canvas
        ctx.save();
        ctx.scale(-1, 1); // Flip horizontally
        ctx.drawImage(videoElement, -canvas.width, 0, canvas.width, canvas.height);
        ctx.restore();

        // Detect faces on canvas (unmirrored)
        const faces = await detectorRef.current.estimateFaces(canvas, {
          flipHorizontal: false
        });

        if (faces.length > 0) {
          const keypoints = faces[0].keypoints;
          
          const emotion = detectEmotion(keypoints);
          const hasEyeContact = checkEyeContact(keypoints);
          
          console.log(`😊 ${emotion} | 👁️ ${hasEyeContact ? 'Looking' : 'Away'}`);
          
          setCurrentEmotion(emotion);
          setEyeContact(hasEyeContact);

          setEmotions(prev => {
            const newEmotions = [...prev, {
              timestamp: Date.now(),
              emotion: emotion,
              eyeContact: hasEyeContact
            }];
            return newEmotions.slice(-1000);
          });
        } else {
          console.log('⚠️ No face detected - try facing camera directly');
        }
      } catch (error) {
        console.error('Detection error:', error);
      }

      // Run detection every 500ms
      if (isActive) {
        setTimeout(() => {
          animationRef.current = requestAnimationFrame(detectFaces);
        }, 500);
      }
    };

    initializeDetector();

    return () => {
      isActive = false;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      console.log('🛑 Face detection stopped');
    };
  }, [videoElement, isRecording]);

  return { emotions, currentEmotion, eyeContact };
}

function detectEmotion(keypoints) {
  try {
    // Mouth points
    const mouthLeft = keypoints[61];
    const mouthRight = keypoints[291];
    const mouthTop = keypoints[13];
    const mouthBottom = keypoints[14];
    
    // Eyebrow points
    const leftEyebrowInner = keypoints[65];
    const leftEyebrowOuter = keypoints[70];
    const rightEyebrowInner = keypoints[295];
    
    // Eye points
    const leftEyeTop = keypoints[159];
    const leftEyeBottom = keypoints[145];
    const rightEyeTop = keypoints[386];
    const rightEyeBottom = keypoints[374];
    
    // Calculate distances
    const mouthWidth = Math.abs(mouthRight.x - mouthLeft.x);
    const mouthHeight = Math.abs(mouthBottom.y - mouthTop.y);
    const mouthRatio = mouthHeight / mouthWidth;
    
    const leftEyeHeight = Math.abs(leftEyeTop.y - leftEyeBottom.y);
    const rightEyeHeight = Math.abs(rightEyeTop.y - rightEyeBottom.y);
    const avgEyeHeight = (leftEyeHeight + rightEyeHeight) / 2;
    
    const eyebrowHeight = Math.abs(leftEyebrowInner.y - leftEyebrowOuter.y);
    
    console.log(`📊 Mouth W:${mouthWidth.toFixed(1)} H:${mouthHeight.toFixed(1)} R:${mouthRatio.toFixed(2)} | Eye H:${avgEyeHeight.toFixed(1)} | Brow:${eyebrowHeight.toFixed(1)}`);
    
    // Detection logic with logging
    // Wide mouth = Confident/Smiling
    if (mouthWidth > 60 && mouthRatio < 0.5) {
      console.log('✅ DETECTED: Confident (wide smile)');
      return 'confident';
    }
    
    // Open mouth = Surprised
    if (mouthRatio > 0.8 || mouthHeight > 35) {
      console.log('✅ DETECTED: Surprised (mouth open)');
      return 'surprised';
    }
    
    // Wide eyes = Surprised
    if (avgEyeHeight > 18) {
      console.log('✅ DETECTED: Surprised (wide eyes)');
      return 'surprised';
    }
    
    // Furrowed brows = Nervous
    if (eyebrowHeight > 15) {
      console.log('✅ DETECTED: Nervous (furrowed brows)');
      return 'nervous';
    }
    
    console.log('➡️ DEFAULT: Neutral');
    return 'neutral';
    
  } catch (error) {
    console.error('Emotion detection error:', error);
    return 'neutral';
  }
}

function checkEyeContact(keypoints) {
  try {
    // Iris points
    const leftIris = keypoints[468];
    const rightIris = keypoints[473];
    
    // Eye corner points
    const leftEyeLeft = keypoints[33];
    const leftEyeRight = keypoints[133];
    const rightEyeLeft = keypoints[362];
    const rightEyeRight = keypoints[263];
    
    // Calculate iris position for both eyes
    const leftEyeWidth = Math.abs(leftEyeRight.x - leftEyeLeft.x);
    const leftIrisPos = (leftIris.x - leftEyeLeft.x) / leftEyeWidth;
    
    const rightEyeWidth = Math.abs(rightEyeRight.x - rightEyeLeft.x);
    const rightIrisPos = (rightIris.x - rightEyeLeft.x) / rightEyeWidth;
    
    // Average position
    const avgIrisPos = (leftIrisPos + rightIrisPos) / 2;
    
    console.log(`👁️ Iris position: ${avgIrisPos.toFixed(2)} (center = 0.5)`);
    
    // Looking at camera if iris is centered (0.35 to 0.65)
    const lookingAtCamera = avgIrisPos > 0.35 && avgIrisPos < 0.65;
    
    return lookingAtCamera;
    
  } catch (error) {
    console.error('Eye contact detection error:', error);
    return true;
  }
}