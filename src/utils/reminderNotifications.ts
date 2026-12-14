import type { InventoryItem, UserSettings } from '../types';
import { planReminders, reminderCopy } from './reminderPolicy.ts';
import { claim, openReminderLedger, settle } from './reminderLedger.ts';

export const NOTIFICATION_PERMISSION_EVENT = 'shelfguard:notifications-enabled';
export const canNotify = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';

type Sender = (title: string, options: NotificationOptions) => Promise<void>;

async function timeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([promise, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Service worker activation timed out')), ms);
    })]);
  } finally { clearTimeout(timer); }
}

let senderPromise: Promise<Sender> | undefined;
async function prepareSender(): Promise<Sender> {
  if ('serviceWorker' in navigator) {
    try {
      // Respect any existing service worker; never replace it automatically.
      const registration = await timeout((async () => {
        const existing = await navigator.serviceWorker.getRegistration();
        const reg = existing ?? await navigator.serviceWorker.register('/shelfguard-notifications-sw.js', { scope: '/' });
        if (reg.active) return reg;
        return navigator.serviceWorker.ready;
      })(), 5000);
      if (registration.active) return (title, options) => registration.showNotification(title, options);
    } catch (error) { console.warn('ShelfGuard service worker not ready:', error); }
  }
  // Desktop fallback; mobile browsers may require the Service Worker API.
  return async (title, options) => { new Notification(title, options); };
}

export async function showReminderNotification(title: string, options: NotificationOptions): Promise<void> {
  if (!canNotify()) throw new Error('Notification permission not granted');
  // Share preparation across simultaneous checks; do not cache failures/fallback.
  senderPromise ??= prepareSender();
  const pending = senderPromise;
  try { const send = await pending; await send(title, options); }
  finally { if (senderPromise === pending) senderPromise = undefined; }
}

export async function runReminderChecks(items: InventoryItem[], settings: UserSettings, isCurrent: () => boolean): Promise<void> {
  if (!canNotify() || !isCurrent()) return;
  const due = planReminders(items, settings);
  if (!due.length) return;
  // Fail closed on storage errors: do not spam untracked notifications.
  const db = await openReminderLedger();
  try {
    for (const candidate of due) {
      if (!isCurrent() || !canNotify()) break;
      const owner = crypto.randomUUID();
      if (!await claim(db, candidate, owner)) continue;
      let accepted = false;
      try {
        if (!isCurrent() || !canNotify()) continue;
        const { title, body, lang, dir } = reminderCopy(candidate, settings.language);
        // Recheck identity after asynchronous SW setup, just before display.
        senderPromise ??= prepareSender();
        const pending = senderPromise;
        try {
          const send = await pending;
          if (!isCurrent() || !canNotify()) continue;
          await send(title, { body, lang, dir, tag: `shelfguard:${candidate.key}:${candidate.milestone}` });
          accepted = true;
        } finally { if (senderPromise === pending) senderPromise = undefined; }
      } catch (error) {
        console.warn('ShelfGuard reminder failed; will retry:', error);
      } finally {
        await settle(db, candidate.key, owner, accepted);
      }
    }
  } finally { db.close(); }
}
