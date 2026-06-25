import { UserProfile, InventoryItem, CustomCategory, CustomLocation, UserSettings } from '../types';

const DB_NAME = 'ShelfGuardProDB';
const DB_VERSION = 1;

export const DEFAULT_CATEGORIES = [
  'Food', 'Drinks', 'Frozen', 'Fridge', 'Pantry', 'Medicine', 'Cosmetics', 'Cleaning', 'Pet Food', 'Other'
];

export const DEFAULT_LOCATIONS = [
  'Warehouse', 'Shelf', 'Fridge', 'Freezer', 'Stockroom', 'Shop', 'Home'
];

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'username' });
      }
      if (!db.objectStoreNames.contains('inventory')) {
        const itemStore = db.createObjectStore('inventory', { keyPath: 'id' });
        itemStore.createIndex('username', 'username', { unique: false });
      }
      if (!db.objectStoreNames.contains('categories')) {
        const catStore = db.createObjectStore('categories', { keyPath: 'id' });
        catStore.createIndex('username', 'username', { unique: false });
      }
      if (!db.objectStoreNames.contains('locations')) {
        const locStore = db.createObjectStore('locations', { keyPath: 'id' });
        locStore.createIndex('username', 'username', { unique: false });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'username' });
      }
    };
  });
}

// Transaction helper
function getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<{ store: IDBObjectStore, transaction: IDBTransaction }> {
  return openDB().then((db) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    return { store, transaction };
  });
}

// User Actions
export async function getLocalUser(username: string): Promise<UserProfile & { password?: string } | null> {
  const { store } = await getStore('users', 'readonly');
  return new Promise((resolve, reject) => {
    const request = store.get(username);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalUser(user: UserProfile & { password?: string }): Promise<void> {
  const { store } = await getStore('users', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.put(user);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteLocalUserProfile(username: string): Promise<void> {
  // Delete user record
  const db = await openDB();
  
  // Create a readwrite transaction across all stores
  const transaction = db.transaction(['users', 'inventory', 'categories', 'locations', 'settings'], 'readwrite');
  
  const userStore = transaction.objectStore('users');
  const inventoryStore = transaction.objectStore('inventory');
  const categoriesStore = transaction.objectStore('categories');
  const locationsStore = transaction.objectStore('locations');
  const settingsStore = transaction.objectStore('settings');

  // Delete user entry
  userStore.delete(username);
  settingsStore.delete(username);

  // Filter and delete items, categories, and locations matching username
  return new Promise<void>((resolve, reject) => {
    // We can iterate through keys or let it resolve
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);

    // Delete inventory items
    const invReq = inventoryStore.openCursor();
    invReq.onsuccess = (e: any) => {
      const cursor = e.target.result;
      if (cursor) {
        if (cursor.value.username === username) {
          cursor.delete();
        }
        cursor.continue();
      }
    };

    // Delete custom categories
    const catReq = categoriesStore.openCursor();
    catReq.onsuccess = (e: any) => {
      const cursor = e.target.result;
      if (cursor) {
        if (cursor.value.username === username) {
          cursor.delete();
        }
        cursor.continue();
      }
    };

    // Delete custom locations
    const locReq = locationsStore.openCursor();
    locReq.onsuccess = (e: any) => {
      const cursor = e.target.result;
      if (cursor) {
        if (cursor.value.username === username) {
          cursor.delete();
        }
        cursor.continue();
      }
    };
  });
}

// Inventory Items
export async function getInventoryItems(username: string): Promise<InventoryItem[]> {
  const { store } = await getStore('inventory', 'readonly');
  const index = store.index('username');
  return new Promise((resolve, reject) => {
    const request = index.getAll(IDBKeyRange.only(username));
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function saveInventoryItem(item: InventoryItem): Promise<void> {
  const { store } = await getStore('inventory', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.put(item);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteInventoryItem(id: string): Promise<void> {
  const { store } = await getStore('inventory', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function saveInventoryItemsBatch(items: InventoryItem[]): Promise<void> {
  const db = await openDB();
  const transaction = db.transaction('inventory', 'readwrite');
  const store = transaction.objectStore('inventory');
  
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    
    for (const item of items) {
      store.put(item);
    }
  });
}

// Categories Actions
export async function getCustomCategories(username: string): Promise<CustomCategory[]> {
  const { store } = await getStore('categories', 'readonly');
  const index = store.index('username');
  return new Promise((resolve, reject) => {
    const request = index.getAll(IDBKeyRange.only(username));
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function saveCustomCategory(cat: CustomCategory): Promise<void> {
  const { store } = await getStore('categories', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.put(cat);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteCustomCategory(id: string): Promise<void> {
  const { store } = await getStore('categories', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Locations Actions
export async function getCustomLocations(username: string): Promise<CustomLocation[]> {
  const { store } = await getStore('locations', 'readonly');
  const index = store.index('username');
  return new Promise((resolve, reject) => {
    const request = index.getAll(IDBKeyRange.only(username));
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function saveCustomLocation(loc: CustomLocation): Promise<void> {
  const { store } = await getStore('locations', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.put(loc);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteCustomLocation(id: string): Promise<void> {
  const { store } = await getStore('locations', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Settings Actions
export async function getUserSettings(username: string): Promise<UserSettings | null> {
  const { store } = await getStore('settings', 'readonly');
  return new Promise((resolve, reject) => {
    const request = store.get(username);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function saveUserSettings(settings: UserSettings): Promise<void> {
  const { store } = await getStore('settings', 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.put(settings);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
