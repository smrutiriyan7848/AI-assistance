"use client";

import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getDatabase, type Database } from "firebase/database";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseClientConfigured = Object.values(firebaseConfig).every(Boolean);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDatabase: Database | null = null;

export function getFirebaseClientApp() {
  if (!isFirebaseClientConfigured) {
    throw new Error("Firebase client configuration is missing.");
  }

  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseClientAuth() {
  if (cachedAuth) return cachedAuth;
  cachedAuth = getAuth(getFirebaseClientApp());
  return cachedAuth;
}

export function getFirebaseClientDatabase() {
  if (cachedDatabase) return cachedDatabase;
  cachedDatabase = getDatabase(getFirebaseClientApp());
  return cachedDatabase;
}
