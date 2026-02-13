// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCfKZ4SPvMvVAZ91x-bAKrnSXBNmOHDeCw",
  authDomain: "church-website-3bd14.firebaseapp.com",
  projectId: "church-website-3bd14",
  storageBucket: "church-website-3bd14.firebasestorage.app",
  messagingSenderId: "802295370444",
  appId: "1:802295370444:web:ba24bdf0e54a822849a869",
  measurementId: "G-47B0JC9CCE"
};

// Initialize Firebase (only once)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics (only in browser)
export const analytics = typeof window !== 'undefined' && isSupported().then(yes => yes ? getAnalytics(app) : null);

export default app;
