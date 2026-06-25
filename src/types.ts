export interface UserProfile {
  username: string;
  createdAt: string;
}

export type ItemStatus = 'active' | 'consumed' | 'archived';

export interface InventoryItem {
  id: string;
  username: string;
  name: string;
  photo: string; // Base64 image
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  category: string;
  location: string;
  notes: string;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomCategory {
  id: string;
  username: string;
  name: string;
}

export interface CustomLocation {
  id: string;
  username: string;
  name: string;
}

export interface UserSettings {
  username: string;
  language: 'en' | 'fr' | 'nl' | 'fa' | 'ar' | 'es';
  theme: 'light' | 'dark';
  notify15: boolean;
  notify10: boolean;
  notify5: boolean;
  notify1: boolean;
  notifyToday: boolean;
  backupReminderIntervalDays: number; // e.g. 7 or 30 days
  lastBackupDate?: string;
}

export type SortOption = 'expiryNearest' | 'expiryFurthest' | 'newest' | 'oldest' | 'nameAZ' | 'nameZA' | 'quantityHigh' | 'quantityLow';

export type FilterStatus = 'all' | 'safe' | 'expiringSoon' | 'expired' | 'consumed' | 'archived';
