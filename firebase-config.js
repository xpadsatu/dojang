import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

/**
 * Konfigurasi Firebase untuk proyek Dojang SAMPARAJA (dojang1).
 */
export const firebaseConfig = {
  apiKey: "AIzaSyDny15FYJOVA62_q-q6qi9c5K7UBkasbhU",
  authDomain: "dojang1.firebaseapp.com",
  projectId: "dojang1",
  storageBucket: "dojang1.firebasestorage.app",
  messagingSenderId: "711338673766",
  appId: "1:711338673766:web:102e6c8d003e7a1a1ecfa7",
  measurementId: "G-MJB8Z14RHD"
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith("YOUR_") &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith("YOUR_") &&
    firebaseConfig.appId &&
    !firebaseConfig.appId.startsWith("YOUR_")
);

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
