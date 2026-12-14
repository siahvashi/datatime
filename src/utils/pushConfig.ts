import type { FirebaseOptions } from 'firebase/app';
import firebaseConfig from '../../firebase-applet-config.json';

export const PRODUCTION_PROJECT = 'gen-lang-client-0768244465';
const config = firebaseConfig as typeof firebaseConfig & { webPushVapidKey?: string };
export const pushEnabled = config.projectId === PRODUCTION_PROJECT && Boolean(config.webPushVapidKey);
export const pushVapidKey = config.webPushVapidKey ?? '';
export const pushRegion = 'europe-west1';
export const pushFirebaseConfig: FirebaseOptions = {
  apiKey: config.apiKey,
  appId: config.appId,
  authDomain: config.authDomain,
  measurementId: config.measurementId,
  messagingSenderId: config.messagingSenderId,
  projectId: config.projectId,
  storageBucket: config.storageBucket
};
