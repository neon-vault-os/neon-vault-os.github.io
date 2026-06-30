import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDvHag51nPd-kGsKQp3pG0oRFs8Cb7WXDo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "neon-vault-os.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "neon-vault-os",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "neon-vault-os.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "840230640639",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:840230640639:web:0806d09b925e41d38fa5ca",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
