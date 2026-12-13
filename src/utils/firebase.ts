import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { 
  getStorage, 
  ref, 
  uploadString, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { UserProfile, InventoryItem, CustomCategory, CustomLocation, UserSettings } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';
import { stagingConfig } from './stagingConfig';

// Initialize Firebase
const app = initializeApp(stagingConfig ?? firebaseConfig);
export const auth = getAuth(app);

// Initialize Firestore with multi-tab offline persistence enabled
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

// Initialize Storage
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();

// Sign In with Google
export async function signInWithGoogle(): Promise<FirebaseUser> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
}

// Log Out from Firebase
export async function logoutFirebase(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Firebase Sign-Out Error:", error);
    throw error;
  }
}

// Helper to push all local data to Firestore when user registers or links account
export async function uploadLocalDataToFirestore(
  email: string,
  settings: UserSettings,
  items: InventoryItem[],
  categories: CustomCategory[],
  locations: CustomLocation[]
): Promise<void> {
  try {
    // 1. Settings
    const settingsRef = doc(db, 'users', email, 'config', 'settings');
    await setDoc(settingsRef, { ...settings, username: email });

    // 2. Inventory Items
    for (const item of items) {
      const itemRef = doc(db, 'users', email, 'inventory', item.id);
      await setDoc(itemRef, { ...item, username: email });
    }

    // 3. Categories
    for (const cat of categories) {
      const catRef = doc(db, 'users', email, 'categories', cat.id);
      await setDoc(catRef, { ...cat, username: email });
    }

    // 4. Locations
    for (const loc of locations) {
      const locRef = doc(db, 'users', email, 'locations', loc.id);
      await setDoc(locRef, { ...loc, username: email });
    }
    
    console.log("Successfully uploaded local data to Firestore for:", email);
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore is offline, upload queued locally and will sync when online:", error);
    } else {
      console.error("Error uploading local data to Firestore:", error);
    }
  }
}

// Helper to fetch data from Firestore for a specific user
export async function downloadUserDataFromFirestore(email: string): Promise<{
  settings: UserSettings | null;
  items: InventoryItem[];
  categories: CustomCategory[];
  locations: CustomLocation[];
}> {
  try {
    // 1. Get Settings
    const settingsDoc = await getDoc(doc(db, 'users', email, 'config', 'settings'));
    const settings = settingsDoc.exists() ? (settingsDoc.data() as UserSettings) : null;

    // 2. Get Items
    const itemsSnapshot = await getDocs(collection(db, 'users', email, 'inventory'));
    const items: InventoryItem[] = [];
    itemsSnapshot.forEach((docSnap) => {
      items.push(docSnap.data() as InventoryItem);
    });

    // 3. Get Categories
    const catsSnapshot = await getDocs(collection(db, 'users', email, 'categories'));
    const categories: CustomCategory[] = [];
    catsSnapshot.forEach((docSnap) => {
      categories.push(docSnap.data() as CustomCategory);
    });

    // 4. Get Locations
    const locsSnapshot = await getDocs(collection(db, 'users', email, 'locations'));
    const locations: CustomLocation[] = [];
    locsSnapshot.forEach((docSnap) => {
      locations.push(docSnap.data() as CustomLocation);
    });

    return { settings, items, categories, locations };
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore is offline, falling back to local cached or IndexedDB data gracefully:", error);
    } else {
      console.error("Error downloading user data from Firestore:", error);
    }
    return { settings: null, items: [], categories: [], locations: [] };
  }
}

// Real-time Save functions for Firebase with error isolation
export async function saveFirebaseUserSettings(email: string, settings: UserSettings): Promise<void> {
  try {
    const settingsRef = doc(db, 'users', email, 'config', 'settings');
    await setDoc(settingsRef, { ...settings, username: email });
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: settings change stored in local queue.");
    } else {
      console.error("Error saving settings to Firestore:", error);
    }
  }
}

export async function saveFirebaseInventoryItem(email: string, item: InventoryItem): Promise<void> {
  try {
    const itemRef = doc(db, 'users', email, 'inventory', item.id);
    await setDoc(itemRef, { ...item, username: email });
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: item save stored in local queue.");
    } else {
      console.error("Error saving item to Firestore:", error);
    }
  }
}

export async function deleteFirebaseInventoryItem(email: string, itemId: string): Promise<void> {
  try {
    const itemRef = doc(db, 'users', email, 'inventory', itemId);
    await deleteDoc(itemRef);
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: item deletion stored in local queue.");
    } else {
      console.error("Error deleting item from Firestore:", error);
    }
  }
}

export async function saveFirebaseCustomCategory(email: string, category: CustomCategory): Promise<void> {
  try {
    const catRef = doc(db, 'users', email, 'categories', category.id);
    await setDoc(catRef, { ...category, username: email });
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: category save stored in local queue.");
    } else {
      console.error("Error saving category to Firestore:", error);
    }
  }
}

export async function deleteFirebaseCustomCategory(email: string, catId: string): Promise<void> {
  try {
    const catRef = doc(db, 'users', email, 'categories', catId);
    await deleteDoc(catRef);
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: category deletion stored in local queue.");
    } else {
      console.error("Error deleting category from Firestore:", error);
    }
  }
}

export async function saveFirebaseCustomLocation(email: string, location: CustomLocation): Promise<void> {
  try {
    const locRef = doc(db, 'users', email, 'locations', location.id);
    await setDoc(locRef, { ...location, username: email });
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: location save stored in local queue.");
    } else {
      console.error("Error saving location to Firestore:", error);
    }
  }
}

export async function deleteFirebaseCustomLocation(email: string, locId: string): Promise<void> {
  try {
    const locRef = doc(db, 'users', email, 'locations', locId);
    await deleteDoc(locRef);
  } catch (error: any) {
    const isOffline = !navigator.onLine || error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOffline) {
      console.warn("Firestore offline: location deletion stored in local queue.");
    } else {
      console.error("Error deleting location from Firestore:", error);
    }
  }
}

/**
 * Uploads a base64 photo to Firebase Storage and returns the secure download URL.
 * If not online or if the upload fails, returns the original base64 string.
 */
export async function uploadPhotoToFirebaseStorage(email: string, photoId: string, base64Data: string): Promise<string> {
  // Check if it's actually a base64 string
  if (!base64Data || !base64Data.startsWith('data:image/')) {
    return base64Data; // Already a URL or empty
  }

  if (!navigator.onLine) {
    console.warn("Storage upload requested but offline. Storing as local base64.");
    return base64Data;
  }

  try {
    const storageRef = ref(storage, `users/${email}/photos/${photoId}.jpg`);
    // Upload base64 string using uploadString
    const snapshot = await uploadString(storageRef, base64Data, 'data_url');
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log("Successfully uploaded photo to Firebase Storage:", downloadURL);
    return downloadURL;
  } catch (error) {
    console.error("Failed to upload photo to Firebase Storage:", error);
    return base64Data; // Fallback to base64 if upload fails so user doesn't lose photo
  }
}

/**
 * Deletes a photo from Firebase Storage if it exists under the user's path.
 */
export async function deletePhotoFromFirebaseStorage(email: string, photoId: string): Promise<void> {
  if (!navigator.onLine) return;
  try {
    const storageRef = ref(storage, `users/${email}/photos/${photoId}.jpg`);
    await deleteObject(storageRef);
    console.log("Successfully deleted photo from Firebase Storage:", photoId);
  } catch (error) {
    // It's fine if the file didn't exist or deletion failed, just log it
    console.warn("Could not delete photo from Firebase Storage:", error);
  }
}
