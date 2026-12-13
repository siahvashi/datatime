/// <reference types="vite/client" />
import type { FirebaseOptions } from 'firebase/app';

export const PRODUCTION_PROJECT = 'gen-lang-client-0768244465';
const raw = import.meta.env.VITE_SHELFGUARD_STAGING_CONFIG as string | undefined;
export const pushEnabled = import.meta.env.VITE_SHELFGUARD_STAGING_PUSH === 'true';
export const pushVapidKey = import.meta.env.VITE_SHELFGUARD_VAPID_KEY as string | undefined;
export const pushRegion = 'europe-west1';

function parseConfig(): FirebaseOptions | undefined {
  if (!raw) {
    if (pushEnabled) throw new Error('Push requires a separate staging Firebase configuration');
    return undefined;
  }
  const config = JSON.parse(raw) as FirebaseOptions;
  if (!config.projectId || config.projectId === PRODUCTION_PROJECT ||
      !config.apiKey || !config.appId || !config.messagingSenderId || !config.authDomain) {
    throw new Error('Invalid staging Firebase configuration; production is forbidden');
  }
  if (pushEnabled && !pushVapidKey) throw new Error('Staging Web Push requires a public VAPID key');
  return config;
}
export const stagingConfig = parseConfig();
