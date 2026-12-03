import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAdGc_yMh8caMO1Z54Q1ysMH2S2cnBaoes",
  authDomain: "gram-setu-ai.firebaseapp.com",
  projectId: "gram-setu-ai",
  storageBucket: "gram-setu-ai.firebasestorage.app",
  messagingSenderId: "622608725727",
  appId: "1:622608725727:web:2c4714eade56beb79d9b6a",
  measurementId: "G-TZHL0V31HR"
};

// Initialize Firebase App (safe for hot reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Use getAuth() instead of initializeAuth() — works on ALL platforms
// and never crashes on hot reload (auth/already-initialized)
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
