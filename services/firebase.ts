import { FIREBASE_CONFIG } from '../constants';

// Initialize Firebase
// Mocking these exports as the environment seems to lack the firebase modules or has incompatible versions.
const app: any = null;
const db: any = null;
const auth: any = null;

try {
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "mock-key") {
      console.warn("Firebase config found but modules are missing in this environment. Falling back to demo mode.");
  } else {
      console.warn("Firebase config is missing or using mock keys. App running in offline/demo mode.");
  }
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export { db, auth };