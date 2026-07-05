import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

/**
 * Firebase Configuration Object
 * 
 * In Vite-powered React apps, environment variables defined in `.env.local` 
 * are read using `import.meta.env` instead of the traditional node-style `process.env`.
 * Only variables starting with `VITE_` are exposed to the browser.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// 1. Initialize the Firebase Application instance with our configurations
const app = initializeApp(firebaseConfig);

// 2. Initialize Firebase Authentication (Auth) service instance
const auth = getAuth(app);

// 3. Initialize Cloud Firestore (Database) service instance with Long-Polling enabled
// This prevents connection drop errors on networks that restrict persistent WebSockets.
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
});

// 4. Export the initialized services so other files can import and use them
export { app, auth, db };
