export interface PushBinding {
  binding: string;
  uid: string;
  username: string;
  tokenId: string;
  updatedAt: number;
}
const DB = 'ShelfGuardPushDevice';
const STORE = 'device';
function open(): Promise<IDBDatabase> {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open(DB,1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {req.result.onversionchange = () => req.result.close(); resolve(req.result);};
  });
}
export async function readPushBinding(): Promise<PushBinding | null> {
  const db = await open();
  try {
    return await new Promise((resolve,reject) => {
      const tx = db.transaction(STORE,'readonly');
      const req = tx.objectStore(STORE).get('current');
      tx.oncomplete = () => resolve(req.result ?? null);
      tx.onabort = () => reject(tx.error);
    });
  } finally {db.close();}
}
// Compare-and-set prevents a delayed registration from restoring a revoked binding.
export async function changePushBinding(expected: string | null, next: PushBinding | null): Promise<boolean> {
  const db = await open();
  try {
    return await new Promise((resolve,reject) => {
      const tx = db.transaction(STORE,'readwrite');
      const store = tx.objectStore(STORE);
      const req = store.get('current');
      let changed = false;
      req.onsuccess = () => {
        if ((req.result?.binding ?? null) !== expected) return;
        if (next) store.put(next,'current'); else store.delete('current');
        changed = true;
      };
      tx.oncomplete = () => resolve(changed);
      tx.onabort = () => reject(tx.error);
    });
  } finally {db.close();}
}
