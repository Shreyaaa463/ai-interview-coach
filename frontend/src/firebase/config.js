import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// my firebase config
 const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: "ai-interview-coach-e0385.firebaseapp.com",
    projectId: "ai-interview-coach-e0385",
    storageBucket: "ai-interview-coach-e0385.firebasestorage.app",
    messagingSenderId: "692391906680",
    appId: "1:692391906680:web:0739128a0fa942a1f00c8d"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Set persistence to LOCAL (stays logged in even after closing browser)
setPersistence(auth, browserLocalPersistence);

// Google Sign-In Provider
export const googleProvider = new GoogleAuthProvider();

// Firestore Database (for storing user data)
export const db = getFirestore(app);

export default app;