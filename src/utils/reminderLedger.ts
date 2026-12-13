import { claimReminder, settleReminder } from './reminderPolicy.ts';
import type { ReminderCandidate, ReminderRecord } from './reminderPolicy.ts';

// Separate database: do not upgrade or modify the existing inventory DB.
const DB = 'ShelfGuardReminderLedger';
const STORE = 'reminders';

export function openReminderLedger(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: 'key' });
      store.createIndex('username', 'username');
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => { blocked = true; reject(new Error('Reminder database is blocked')); };
    request.onsuccess = () => {
      if (blocked) { request.result.close(); return; }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

function change(db: IDBDatabase, key: string, update: (record: ReminderRecord | undefined) => ReminderRecord | undefined): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    let changed = false;
    tx.oncomplete = () => resolve(changed);
    tx.onabort = () => reject(tx.error ?? new Error('Reminder transaction aborted'));
    const req = store.get(key);
    req.onsuccess = () => {
      try {
        const next = update(req.result as ReminderRecord | undefined);
        if (next) { store.put(next); changed = true; }
      } catch (error) { tx.abort(); reject(error); }
    };
  });
}

export function claim(db: IDBDatabase, candidate: ReminderCandidate, owner: string) {
  return change(db, candidate.key, old => claimReminder(old, candidate, owner, Date.now()));
}

export function settle(db: IDBDatabase, key: string, owner: string, accepted: boolean) {
  return change(db, key, old => settleReminder(old, owner, accepted));
}

export async function clearReminderHistory(username: string): Promise<void> {
  const db = await openReminderLedger();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('Reminder transaction aborted'));
      const req = tx.objectStore(STORE).index('username').openCursor(IDBKeyRange.only(username));
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };
    });
  } finally { db.close(); }
}
