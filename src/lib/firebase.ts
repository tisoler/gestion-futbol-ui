import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const env = import.meta.env

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'demo-gestion-deportiva',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'demo-gestion-deportiva.appspot.com',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: env.VITE_FIREBASE_APP_ID || '1:000000000000:web:demo',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const firebaseConfigured = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID)

export const app = initializeApp(firebaseConfig)

/**
 * Sin claves completas no inicializamos Auth: así la landing y la demo pública
 * funcionan sin login. Al completar el .env se habilita automáticamente.
 */
export const auth: Auth | null = firebaseConfigured ? getAuth(app) : null
if (auth) auth.languageCode = 'es'
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
