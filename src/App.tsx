import { useState, useEffect } from 'react';
import { UserSettings, InventoryItem, CustomCategory, CustomLocation } from './types';
import { translations, Language } from './utils/translations';
import {
  openDB,
  getInventoryItems,
  saveInventoryItem,
  deleteInventoryItem,
  saveInventoryItemsBatch,
  getCustomCategories,
  saveCustomCategory,
  deleteCustomCategory,
  getCustomLocations,
  saveCustomLocation,
  deleteCustomLocation,
  getUserSettings,
  saveUserSettings,
  deleteLocalUserProfile,
  DEFAULT_CATEGORIES,
  DEFAULT_LOCATIONS
} from './utils/db';
import { runReminderChecks, NOTIFICATION_PERMISSION_EVENT } from './utils/reminderNotifications';
import { clearReminderHistory } from './utils/reminderLedger';
import { startCloudPushSession, disableCloudPush } from './utils/cloudPush';
import {
  logoutFirebase,
  downloadUserDataFromFirestore,
  uploadLocalDataToFirestore,
  saveFirebaseUserSettings,
  saveFirebaseInventoryItem,
  deleteFirebaseInventoryItem,
  saveFirebaseCustomCategory,
  deleteFirebaseCustomCategory,
  saveFirebaseCustomLocation,
  deleteFirebaseCustomLocation,
  uploadPhotoToFirebaseStorage,
  deletePhotoFromFirebaseStorage
} from './utils/firebase';

// Import Views
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import QuickAddView from './components/QuickAddView';
import InventoryView from './components/InventoryView';
import ProductDetailModal from './components/ProductDetailModal';
import CategoriesLocationsView from './components/CategoriesLocationsView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import HelpView from './components/HelpView';

// Icons
import {
  LayoutDashboard,
  Box,
  PlusCircle,
  FolderTree,
  FileBarChart,
  Settings as SettingsIcon,
  HelpCircle,
  LogOut,
  Database,
  Sun,
  Moon,
  Volume2,
  Menu,
  X,
  MoreHorizontal,
  Home,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Database records
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [customLocations, setCustomLocations] = useState<CustomLocation[]>([]);

  // Overlays
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Load all user records when username changes
  useEffect(() => {
    if (currentUsername) {
      loadUserData(currentUsername);
    } else {
      // Clear all state when logging out
      setItems([]);
      setCustomCategories([]);
      setCustomLocations([]);
      setSettings(null);
    }
  }, [currentUsername]);

  const loadUserData = async (username: string) => {
    try {
      const isGoogleUser = username.includes('@');

      if (isGoogleUser) {
        // Try getting data from Firestore
        const fbData = await downloadUserDataFromFirestore(username);
        
        if (fbData.settings) {
          // Found on cloud! Save/sync to local IndexedDB as well for robust offline support
          await saveUserSettings(fbData.settings);
          setSettings(fbData.settings);

          // Sync items to IndexedDB
          for (const item of fbData.items) {
            await saveInventoryItem(item);
          }
          setItems(fbData.items);

          // Sync categories to IndexedDB
          for (const cat of fbData.categories) {
            await saveCustomCategory(cat);
          }
          setCustomCategories(fbData.categories);

          // Sync locations to IndexedDB
          for (const loc of fbData.locations) {
            await saveCustomLocation(loc);
          }
          setCustomLocations(fbData.locations);
          return;
        } else {
          // Not found on cloud, check if we have local IndexedDB data for this username
          let userSettings = await getUserSettings(username);
          const invItems = await getInventoryItems(username);
          const cats = await getCustomCategories(username);
          const locs = await getCustomLocations(username);

          if (!userSettings) {
            userSettings = {
              username,
              language: 'en',
              theme: 'light',
              notify15: true,
              notify10: true,
              notify5: true,
              notify1: true,
              notifyToday: true,
              backupReminderIntervalDays: 7
            };
            await saveUserSettings(userSettings);
          }
          
          // Upload local data to Firestore to initialize the cloud database!
          if (navigator.onLine) {
            await uploadLocalDataToFirestore(username, userSettings, invItems, cats, locs);
          } else {
            console.warn("Firestore is offline, initial local data upload will sync when online.");
          }
          
          setSettings(userSettings);
          setItems(invItems);
          setCustomCategories(cats);
          setCustomLocations(locs);
          return;
        }
      }

      // Traditional non-Google local flow
      let userSettings = await getUserSettings(username);
      if (!userSettings) {
        userSettings = {
          username,
          language: 'en',
          theme: 'light',
          notify15: true,
          notify10: true,
          notify5: true,
          notify1: true,
          notifyToday: true,
          backupReminderIntervalDays: 7
        };
        await saveUserSettings(userSettings);
      }
      setSettings(userSettings);

      // Load products, categories, locations
      const invItems = await getInventoryItems(username);
      setItems(invItems);

      const cats = await getCustomCategories(username);
      setCustomCategories(cats);

      const locs = await getCustomLocations(username);
      setCustomLocations(locs);
    } catch (e) {
      console.error("Error loading user records:", e);
    }
  };

  // Both local and Google/Firebase load paths feed the same reminder effect.
  // Re-run on inventory/settings changes, permission grant, focus and time passing.
  useEffect(() => {
    if (!currentUsername || !settings || settings.username !== currentUsername) return;
    let cancelled = false;
    let running = false;
    let again = false;
    const check = () => {
      if (cancelled) return;
      if (running) { again = true; return; }
      running = true;
      void runReminderChecks(items, settings, () => !cancelled)
        .catch(error => console.warn('ShelfGuard reminder check failed:', error))
        .finally(() => {
          running = false;
          if (again && !cancelled) { again = false; check(); }
        });
    };
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    check();
    const timer = window.setInterval(check, 60_000);
    window.addEventListener('focus', check);
    window.addEventListener('online', check);
    window.addEventListener(NOTIFICATION_PERMISSION_EVENT, check);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', check);
      window.removeEventListener('online', check);
      window.removeEventListener(NOTIFICATION_PERMISSION_EVENT, check);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [currentUsername, items, settings]);

  useEffect(() => {
    if (!currentUsername || !settings || settings.username !== currentUsername) return;
    return startCloudPushSession(currentUsername);
  }, [currentUsername, settings?.username]);

  // Theme support
  useEffect(() => {
    if (settings) {
      const root = window.document.documentElement;
      const isDark = settings.theme === 'dark';
      
      if ((document as any).startViewTransition) {
        (document as any).startViewTransition(() => {
          if (isDark) {
            root.classList.add('dark');
          } else {
            root.classList.remove('dark');
          }
        });
      } else {
        if (isDark) {
          root.classList.add('dark');
          root.style.colorScheme = 'dark';
        } else {
          root.classList.remove('dark');
          root.style.colorScheme = 'light';
        }
      }
    }
  }, [settings]);

  // Current dictionary
  const currentLang = settings?.language || 'en';
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';

  // Computed listings
  const categoriesList = [...DEFAULT_CATEGORIES, ...customCategories.map(c => c.name)];
  const locationsList = [...DEFAULT_LOCATIONS, ...customLocations.map(l => l.name)];

  // Actions
  const handleUpdateSettings = async (updatedSettings: UserSettings) => {
    setSettings(updatedSettings);
    if (currentUsername) {
      await saveUserSettings(updatedSettings);
      if (currentUsername.includes('@')) {
        await saveFirebaseUserSettings(currentUsername, updatedSettings);
      }
    }
  };

  const handleAddCategory = async (name: string) => {
    if (!currentUsername) return;
    const isDuplicate = categoriesList.some(c => c.toLowerCase() === name.toLowerCase());
    if (isDuplicate) {
      alert("Category already exists.");
      return;
    }

    const newCat = {
      id: 'cat_' + Date.now(),
      username: currentUsername,
      name
    };
    await saveCustomCategory(newCat);
    if (currentUsername.includes('@')) {
      await saveFirebaseCustomCategory(currentUsername, newCat);
    }
    setCustomCategories([...customCategories, newCat]);
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCustomCategory(id);
    if (currentUsername && currentUsername.includes('@')) {
      await deleteFirebaseCustomCategory(currentUsername, id);
    }
    setCustomCategories(customCategories.filter(c => c.id !== id));
  };

  const handleAddLocation = async (name: string) => {
    if (!currentUsername) return;
    const isDuplicate = locationsList.some(l => l.toLowerCase() === name.toLowerCase());
    if (isDuplicate) {
      alert("Location already exists.");
      return;
    }

    const newLoc = {
      id: 'loc_' + Date.now(),
      username: currentUsername,
      name
    };
    await saveCustomLocation(newLoc);
    if (currentUsername.includes('@')) {
      await saveFirebaseCustomLocation(currentUsername, newLoc);
    }
    setCustomLocations([...customLocations, newLoc]);
  };

  const handleDeleteLocation = async (id: string) => {
    await deleteCustomLocation(id);
    if (currentUsername && currentUsername.includes('@')) {
      await deleteFirebaseCustomLocation(currentUsername, id);
    }
    setCustomLocations(customLocations.filter(l => l.id !== id));
  };

  const handleSaveNewItem = async (newItemData: {
    name: string;
    photo: string;
    expiryDate: string;
    quantity: number;
    category: string;
    location: string;
    notes: string;
  }) => {
    if (!currentUsername) return;
    const itemId = 'item_' + Date.now() + Math.random().toString(36).substring(2, 6);
    
    let photoUrl = newItemData.photo;
    if (photoUrl && currentUsername.includes('@')) {
      photoUrl = await uploadPhotoToFirebaseStorage(currentUsername, itemId, photoUrl);
    }

    const item: InventoryItem = {
      id: itemId,
      username: currentUsername,
      ...newItemData,
      photo: photoUrl,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await saveInventoryItem(item);
    if (currentUsername.includes('@')) {
      await saveFirebaseInventoryItem(currentUsername, item);
    }
    setItems(prev => [item, ...prev]);
  };

  const handleUpdateItem = async (updatedItem: InventoryItem) => {
    let finalItem = updatedItem;
    if (updatedItem.photo && updatedItem.photo.startsWith('data:image/') && currentUsername && currentUsername.includes('@')) {
      const uploadedUrl = await uploadPhotoToFirebaseStorage(currentUsername, updatedItem.id, updatedItem.photo);
      finalItem = { ...updatedItem, photo: uploadedUrl };
    }

    await saveInventoryItem(finalItem);
    if (currentUsername && currentUsername.includes('@')) {
      await saveFirebaseInventoryItem(currentUsername, finalItem);
    }
    setItems(prev => prev.map(i => i.id === finalItem.id ? finalItem : i));
    setEditingItem(null);
  };

  const handleDeleteItem = async (id: string) => {
    await deleteInventoryItem(id);
    if (currentUsername && currentUsername.includes('@')) {
      await deleteFirebaseInventoryItem(currentUsername, id);
      await deletePhotoFromFirebaseStorage(currentUsername, id);
    }
    setItems(prev => prev.filter(i => i.id !== id));
    setEditingItem(null);
  };

  const handleDuplicateItem = async (item: InventoryItem) => {
    if (!currentUsername) return;
    const newId = 'item_' + Date.now() + Math.random().toString(36).substring(2, 6);

    let photoUrl = item.photo;
    if (photoUrl && photoUrl.startsWith('data:image/') && currentUsername.includes('@')) {
      photoUrl = await uploadPhotoToFirebaseStorage(currentUsername, newId, photoUrl);
    }

    const duplicated: InventoryItem = {
      ...item,
      id: newId,
      photo: photoUrl,
      name: `${item.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await saveInventoryItem(duplicated);
    if (currentUsername.includes('@')) {
      await saveFirebaseInventoryItem(currentUsername, duplicated);
    }
    setItems(prev => [duplicated, ...prev]);
    setEditingItem(null);
  };

  const handleQuickStatusChange = async (id: string, newStatus: 'active' | 'consumed' | 'archived') => {
    const item = items.find(i => i.id === id);
    if (item) {
      const updated = { ...item, status: newStatus, updatedAt: new Date().toISOString() };
      await saveInventoryItem(updated);
      if (currentUsername && currentUsername.includes('@')) {
        await saveFirebaseInventoryItem(currentUsername, updated);
      }
      setItems(prev => prev.map(i => i.id === id ? updated : i));
    }
  };

  // Backups
  const handleExportBackup = () => {
    if (!currentUsername) return;
    const exportData = {
      version: 1,
      username: currentUsername,
      settings,
      items,
      customCategories,
      customLocations
    };

    const str = JSON.stringify(exportData, null, 2);
    const blob = new Blob([str], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ShelfGuardPro_Backup_${currentUsername}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportBackup = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const text = e.target?.result as string;
          const data = JSON.parse(text);

          // Validation
          if (!data || !data.username || !Array.isArray(data.items)) {
            resolve(false);
            return;
          }

          // Write backup contents to DB
          await saveInventoryItemsBatch(data.items);
          
          if (Array.isArray(data.customCategories)) {
            for (const cat of data.customCategories) {
              await saveCustomCategory(cat);
            }
          }

          if (Array.isArray(data.customLocations)) {
            for (const loc of data.customLocations) {
              await saveCustomLocation(loc);
            }
          }

          if (data.settings && currentUsername) {
            await saveUserSettings({ ...data.settings, username: currentUsername });
          }

          // Reload all state
          if (currentUsername) {
            await loadUserData(currentUsername);
          }

          resolve(true);
        } catch (err) {
          console.error(err);
          resolve(false);
        }
      };
      reader.onerror = () => resolve(false);
      reader.readAsText(file);
    });
  };

  const handleDeleteProfile = async () => {
    if (!currentUsername) return;
    const confirmed = confirm(t.deleteProfileConfirm);
    if (confirmed) {
      await deleteLocalUserProfile(currentUsername);
      await handleLogout();
      await clearReminderHistory(currentUsername).catch(error =>
        console.warn('Could not clear reminder history:', error));
    }
  };

  const handleLogout = async () => {
    if (currentUsername && currentUsername.includes('@')) {
      try {
        await disableCloudPush(currentUsername).catch(error => console.warn('Local push revocation failed', error));
        await logoutFirebase();
      } catch (err) {
        console.error("Error during Firebase logout:", err);
      }
    }
    setCurrentUsername(null);
  };

  // If not logged in, render the local authentication portal
  if (!currentUsername) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
        
        {/* Simple visual top header line */}
        <header className="p-4 flex justify-between items-center max-w-7xl mx-auto border-b border-slate-100 dark:border-slate-900 no-print">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-500" />
            <span className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-sm font-mono">ShelfGuard Pro</span>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Quick manual language toggle on the login page */}
            <select
              value={currentLang}
              onChange={(e) => {
                const selected = e.target.value as Language;
                const r = document.documentElement;
                if (selected === 'fa' || selected === 'ar') r.dir = 'rtl';
                else r.dir = 'ltr';
                // Mock change by saving temporary settings structure in hook state if needed, or trigger directly
                setSettings({
                  username: '',
                  language: selected,
                  theme: 'light',
                  notify15: true,
                  notify10: true,
                  notify5: true,
                  notify1: true,
                  notifyToday: true,
                  backupReminderIntervalDays: 7
                });
              }}
              className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="nl">Nederlands</option>
              <option value="es">Español</option>
              <option value="fa">فارسی</option>
              <option value="ar">العربية</option>
            </select>
          </div>
        </header>

        <main className="container mx-auto py-10 flex items-center justify-center">
          <LoginView 
            onLoginSuccess={(user) => {
              setCurrentUsername(user);
              // Setup correct RTL context
              const r = document.documentElement;
              if (user === 'fa' || user === 'ar') r.dir = 'rtl';
              else r.dir = 'ltr';
            }} 
            currentLang={currentLang} 
          />
        </main>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col md:flex-row transition-colors duration-200 ${isRtl ? 'rtl' : 'ltr'}`}>
      
      {/* Top Bar for Mobile Navigation */}
      <header className="sticky top-0 z-40 w-full py-3 px-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/60 flex md:hidden items-center justify-between no-print shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500 rounded-lg shadow-sm shadow-emerald-500/20">
            <Database className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
              {t.appName}
            </h1>
            <p className="text-[9px] text-slate-400 font-mono tracking-tight uppercase font-semibold">
              {currentUsername}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Theme Quick Toggle with expanded touch target */}
          <button
            onClick={() => {
              const currentTheme = settings?.theme || 'light';
              const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
              handleUpdateSettings({
                ...(settings || {
                  username: currentUsername || 'anonymous',
                  language: 'en',
                  notify15: true,
                  notify10: true,
                  notify5: true,
                  notify1: true,
                  notifyToday: true,
                  backupReminderIntervalDays: 7
                }),
                theme: nextTheme
              });
            }}
            className="p-2.5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
            aria-label="Toggle Theme"
          >
            {settings?.theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400 animate-pulse pointer-events-none" />
            ) : (
              <Moon className="w-5 h-5 pointer-events-none" />
            )}
          </button>
        </div>
      </header>

      {/* Sidebar navigation container (Desktop Only) */}
      <aside className="hidden md:flex w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-900 p-4 flex-col justify-between no-print flex-shrink-0">
        
        <div className="space-y-6">
          
          {/* Branding Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-500 rounded-lg">
                <Database className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-wide text-slate-900 dark:text-white uppercase font-sans">
                  {t.appName}
                </h1>
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase font-mono">
                  {currentUsername} Database
                </p>
              </div>
            </div>

            {/* Quick light/dark quick toggle on sidebar */}
            <button
              onClick={() => settings && handleUpdateSettings({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition cursor-pointer"
            >
              {settings?.theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>

          {/* Quick Add floating-style sidebar trigger */}
          <button
            onClick={() => setShowQuickAdd(true)}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-500/10 transition cursor-pointer"
          >
            <PlusCircle className="w-4.5 h-4.5 animate-bounce" />
            <span>{t.quickAdd}</span>
          </button>

          {/* Navigation Links Grid */}
          <nav className="space-y-1">
            {[
              { key: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
              { key: 'inventory', label: t.inventory, icon: Box },
              { key: 'categories', label: t.categories, icon: FolderTree },
              { key: 'reports', label: t.reports, icon: FileBarChart },
              { key: 'settings', label: t.settings, icon: SettingsIcon },
              { key: 'help', label: t.help, icon: HelpCircle },
            ].map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.key;
              return (
                <button
                  key={link.key}
                  onClick={() => setActiveTab(link.key)}
                  className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${
                    isActive
                      ? 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-850/40'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 flex-shrink-0" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

        </div>

        {/* User profile section footer */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-6">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-white truncate">Profile: {currentUsername}</p>
          </div>
          <button
            onClick={handleLogout}
            title={t.logout}
            className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded-lg transition"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>

      </aside>

      {/* Main Panel views area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-28 md:pb-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
        
        {/* Active view component dispatcher */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'dashboard' && (
              <DashboardView
                items={items}
                currentLang={currentLang}
                onEditItem={setEditingItem}
                onQuickStatusChange={handleQuickStatusChange}
                onNavigateToTab={setActiveTab}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryView
                items={items}
                currentLang={currentLang}
                categories={categoriesList}
                locations={locationsList}
                onEditItem={setEditingItem}
                onQuickStatusChange={handleQuickStatusChange}
              />
            )}

            {activeTab === 'categories' && (
              <CategoriesLocationsView
                currentLang={currentLang}
                customCategories={customCategories}
                customLocations={customLocations}
                defaultCategories={DEFAULT_CATEGORIES}
                defaultLocations={DEFAULT_LOCATIONS}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
                onAddLocation={handleAddLocation}
                onDeleteLocation={handleDeleteLocation}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                items={items}
                currentLang={currentLang}
              />
            )}

            {activeTab === 'settings' && settings && (
              <SettingsView
                currentLang={currentLang}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onDeleteProfile={handleDeleteProfile}
                isCloudSyncActive={!!(currentUsername && currentUsername.includes('@'))}
              />
            )}

            {activeTab === 'help' && (
              <HelpView
                currentLang={currentLang}
              />
            )}

          </motion.div>
        </AnimatePresence>

      </main>

      {/* FULL SCREEN QUICK ADD OVERLAY MODAL */}
      <AnimatePresence>
        {showQuickAdd && (
          <QuickAddView
            currentLang={currentLang}
            categories={categoriesList}
            locations={locationsList}
            onSave={handleSaveNewItem}
            onClose={() => setShowQuickAdd(false)}
          />
        )}
      </AnimatePresence>

      {/* PRODUCT EDIT MODAL */}
      <AnimatePresence>
        {editingItem && (
          <ProductDetailModal
            item={editingItem}
            currentLang={currentLang}
            categories={categoriesList}
            locations={locationsList}
            onSave={handleUpdateItem}
            onDelete={handleDeleteItem}
            onDuplicate={handleDuplicateItem}
            onClose={() => setEditingItem(null)}
          />
        )}
      </AnimatePresence>

      {/* MODERN FLOATING BOTTOM NAVIGATION FOR MOBILE */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 z-40 h-14 no-print select-none">
        {/* Glassmorphic Rounded Background with Curved Center Notch */}
        <div className="absolute inset-0 flex items-end no-print pointer-events-none rounded-2xl overflow-hidden">
          {/* Left side glassmorphic wing */}
          <div className="flex-1 h-14 bg-white/75 dark:bg-slate-900/80 backdrop-blur-xl border-l border-b border-t border-slate-200/50 dark:border-slate-800/60 rounded-l-2xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.15)]" />
          {/* Center Notch */}
          <div className="w-[104px] h-14 relative flex-shrink-0 -mx-[0.5px]">
            <svg width="104" height="56" viewBox="0 0 104 56" className="absolute top-0 left-0 text-white/75 dark:text-slate-900/80 fill-current drop-shadow-[0_10px_30px_rgba(0,0,0,0.15)]">
              <path d="M 0,0 C 16,0 22,4 30,18 C 38,32 42,38 52,38 C 62,38 66,32 74,18 C 82,4 88,0 104,0 L 104,56 L 0,56 Z" />
              <path d="M 0,0 C 16,0 22,4 30,18 C 38,32 42,38 52,38 C 62,38 66,32 74,18 C 82,4 88,0 104,0" className="stroke-slate-200/50 dark:stroke-slate-800/60 fill-none" strokeWidth="1.5" />
            </svg>
          </div>
          {/* Right side glassmorphic wing */}
          <div className="flex-1 h-14 bg-white/75 dark:bg-slate-900/80 backdrop-blur-xl border-r border-b border-t border-slate-200/50 dark:border-slate-800/60 rounded-r-2xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.15)]" />
        </div>

        {/* Buttons and Interactions Layer */}
        <div className="absolute inset-x-0 bottom-0 h-14 flex items-center justify-between z-10 px-2 sm:px-4">
          
          {/* Dashboard / Home */}
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setMobileMenuOpen(false);
            }}
            className={`w-1/5 flex-1 flex flex-col items-center justify-center gap-0.5 relative h-full cursor-pointer group transition-all duration-300 ${
              activeTab === 'dashboard'
                ? 'text-emerald-500 dark:text-emerald-400 font-extrabold'
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {activeTab === 'dashboard' && (
              <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-400/15 blur-lg rounded-full scale-75 pointer-events-none" />
            )}
            <Home className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-active:scale-95 rotate-[-8deg]" />
            <span className="text-[8px] font-black uppercase tracking-normal">{t.dashboard}</span>
            {activeTab === 'dashboard' && (
              <span className="absolute bottom-1 w-1 h-1 bg-emerald-500 dark:bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            )}
          </button>

          {/* Inventory / Box */}
          <button
            onClick={() => {
              setActiveTab('inventory');
              setMobileMenuOpen(false);
            }}
            className={`w-1/5 flex-1 flex flex-col items-center justify-center gap-0.5 relative h-full cursor-pointer group transition-all duration-300 ${
              activeTab === 'inventory'
                ? 'text-emerald-500 dark:text-emerald-400 font-extrabold'
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {activeTab === 'inventory' && (
              <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-400/15 blur-lg rounded-full scale-75 pointer-events-none" />
            )}
            <Box className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-active:scale-95 rotate-[-8deg]" />
            <span className="text-[8px] font-black uppercase tracking-normal">{t.inventory}</span>
            {activeTab === 'inventory' && (
              <span className="absolute bottom-1 w-1 h-1 bg-emerald-500 dark:bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            )}
          </button>

          {/* Floating Middle Quick Add Button (3D Perfect Notch Alignment) */}
          <div className="w-[104px] flex-shrink-0 relative h-full">
            <button
              onClick={() => {
                setShowQuickAdd(true);
                setMobileMenuOpen(false);
              }}
              className="absolute -top-6 left-1/2 -translate-x-1/2 w-13 h-13 bg-gradient-to-tr from-emerald-500 via-emerald-400 to-teal-400 text-white rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(16,185,129,0.5),inset_0_1.5px_3px_rgba(255,255,255,0.4)] border-4 border-slate-50 dark:border-slate-950/80 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer z-20"
              title={t.quickAdd}
            >
              <Plus className="w-7 h-7 text-white" strokeWidth={3.5} />
            </button>
          </div>

          {/* Reports */}
          <button
            onClick={() => {
              setActiveTab('reports');
              setMobileMenuOpen(false);
            }}
            className={`w-1/5 flex-1 flex flex-col items-center justify-center gap-0.5 relative h-full cursor-pointer group transition-all duration-300 ${
              activeTab === 'reports'
                ? 'text-emerald-500 dark:text-emerald-400 font-extrabold'
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {activeTab === 'reports' && (
              <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-400/15 blur-lg rounded-full scale-75 pointer-events-none" />
            )}
            <FileBarChart className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-active:scale-95 rotate-[8deg]" />
            <span className="text-[8px] font-black uppercase tracking-normal">{t.reports}</span>
            {activeTab === 'reports' && (
              <span className="absolute bottom-1 w-1 h-1 bg-emerald-500 dark:bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            )}
          </button>

          {/* More Menu */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className={`w-1/5 flex-1 flex flex-col items-center justify-center gap-0.5 relative h-full cursor-pointer group transition-all duration-300 ${
              mobileMenuOpen || ['categories', 'settings', 'help'].includes(activeTab)
                ? 'text-emerald-500 dark:text-emerald-400 font-extrabold'
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {(mobileMenuOpen || ['categories', 'settings', 'help'].includes(activeTab)) && (
              <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-400/15 blur-lg rounded-full scale-75 pointer-events-none" />
            )}
            <Menu className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-active:scale-95 rotate-[8deg]" />
            <span className="text-[8px] font-black uppercase tracking-normal">More</span>
            {(mobileMenuOpen || ['categories', 'settings', 'help'].includes(activeTab)) && (
              <span className="absolute bottom-1 w-1 h-1 bg-emerald-500 dark:bg-emerald-400 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            )}
          </button>

        </div>
      </nav>

      {/* MODERN BOTTOM SHEET DRAWER OVERLAY FOR MOBILE */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm md:hidden no-print"
            />

            {/* Bottom Sheet Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-t border-slate-200/60 dark:border-slate-800 rounded-t-3xl p-6 pb-10 md:hidden no-print shadow-[0_-15px_35px_rgba(0,0,0,0.15)]"
            >
              {/* Drawer drag-bar handle */}
              <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-6" />

              <div className="flex items-center justify-between mb-5">
                <h3 className="font-extrabold text-xs text-slate-800 dark:text-white uppercase tracking-wider">
                  Menu & settings
                </h3>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-full transition cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Theme Mode Selection inside Bottom Sheet */}
              <div className="mb-5 bg-slate-50 dark:bg-slate-950/40 border border-slate-150/40 dark:border-slate-800/50 rounded-2xl p-3.5 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  {settings?.theme === 'dark' ? <Moon className="w-4 h-4 text-emerald-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  {t.theme}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const currentTheme = settings?.theme || 'light';
                      if (currentTheme !== 'light') {
                        handleUpdateSettings({
                          ...(settings || {
                            username: currentUsername || 'anonymous',
                            language: 'en',
                            notify15: true,
                            notify10: true,
                            notify5: true,
                            notify1: true,
                            notifyToday: true,
                            backupReminderIntervalDays: 7
                          }),
                          theme: 'light'
                        });
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      (settings?.theme || 'light') === 'light'
                        ? 'bg-white text-slate-800 shadow-sm border border-slate-200/40 font-extrabold'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>{t.light}</span>
                  </button>
                  <button
                    onClick={() => {
                      const currentTheme = settings?.theme || 'light';
                      if (currentTheme !== 'dark') {
                        handleUpdateSettings({
                          ...(settings || {
                            username: currentUsername || 'anonymous',
                            language: 'en',
                            notify15: true,
                            notify10: true,
                            notify5: true,
                            notify1: true,
                            notifyToday: true,
                            backupReminderIntervalDays: 7
                          }),
                          theme: 'dark'
                        });
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      settings?.theme === 'dark'
                        ? 'bg-emerald-500 text-white shadow-sm font-extrabold'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span>{t.dark}</span>
                  </button>
                </div>
              </div>

              {/* Grid of secondary items */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'categories', label: t.categories, icon: FolderTree },
                  { key: 'settings', label: t.settings, icon: SettingsIcon },
                  { key: 'help', label: t.help, icon: HelpCircle },
                ].map((link) => {
                  const Icon = link.icon;
                  const isActive = activeTab === link.key;
                  return (
                    <button
                      key={link.key}
                      onClick={() => {
                        setActiveTab(link.key);
                        setMobileMenuOpen(false);
                      }}
                      className={`p-4 rounded-2xl border text-xs font-bold transition flex flex-col items-center gap-2 text-center cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-50 dark:bg-slate-950/40 border-slate-150/40 dark:border-slate-800/50 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-emerald-500" />
                      <span>{link.label}</span>
                    </button>
                  );
                })}

                {/* Log out option */}
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="p-4 rounded-2xl bg-rose-50/40 dark:bg-rose-950/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition flex flex-col items-center gap-2 text-center cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/20"
                >
                  <LogOut className="w-5 h-5 text-rose-500" />
                  <span>{t.logout}</span>
                </button>
              </div>

              {/* Footer current user context */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Logged in as</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{currentUsername}</p>
                </div>
                <div className="text-[10px] font-mono font-medium text-slate-400">
                  v1.2 Active
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
