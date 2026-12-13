import React, { useRef, useState } from 'react';
import { translations, Language } from '../utils/translations';
import { UserSettings, InventoryItem, CustomCategory, CustomLocation } from '../types';
import { Settings, Check, Globe, Moon, Sun, Download, Upload, Trash2, BellRing, ShieldAlert, Sparkles, Cloud } from 'lucide-react';
import { motion } from 'motion/react';
import { reminderMessages } from '../utils/reminderPolicy';
import { pushEnabled } from '../utils/stagingConfig';
import { enableCloudPush, disableCloudPush } from '../utils/cloudPush';
import { pushCopy } from '../utils/pushProtocol';
import { showReminderNotification, NOTIFICATION_PERMISSION_EVENT } from '../utils/reminderNotifications';

interface SettingsViewProps {
  currentLang: Language;
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<boolean>;
  onDeleteProfile: () => void;
  isCloudSyncActive?: boolean;
}

export default function SettingsView({
  currentLang,
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onDeleteProfile,
  isCloudSyncActive = false
}: SettingsViewProps) {
  const t = translations[currentLang];
  const isRtl = currentLang === 'fa' || currentLang === 'ar';
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value as Language;
    onUpdateSettings({ ...settings, language: lang });
  };

  const handleThemeChange = (theme: 'light' | 'dark') => {
    onUpdateSettings({ ...settings, theme });
  };

  const handleToggleNotification = (field: keyof UserSettings) => {
    onUpdateSettings({
      ...settings,
      [field]: !settings[field]
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImportStatus('idle');
      const success = await onImportBackup(file);
      if (success) {
        setImportStatus('success');
      } else {
        setImportStatus('error');
      }
    }
  };

  const [pushBusy, setPushBusy] = useState(false);
  const [pushStatus, setPushStatus] = useState('');
  const cloudCopy = pushCopy[currentLang] ?? pushCopy.en;
  const changeCloudPush = async (enable: boolean) => {
    setPushBusy(true);setPushStatus('');
    try {
      if (enable) await enableCloudPush(settings.username);
      else await disableCloudPush(settings.username);
      setPushStatus(enable ? cloudCopy.enabled : cloudCopy.disabled);
    } catch {setPushStatus(cloudCopy.failed);}
    finally {setPushBusy(false);}
  };
  const triggerTestNotification = async () => {
    const m = reminderMessages(currentLang);
    if (!("Notification" in window)) { alert(m.unsupported); return; }
    try {
      const permission = Notification.permission === 'granted'
        ? 'granted' : await Notification.requestPermission();
      if (permission !== 'granted') { alert(m.denied); return; }
      window.dispatchEvent(new Event(NOTIFICATION_PERMISSION_EVENT));
      await showReminderNotification(`ShelfGuard · ${m.title}`, {
        body: m.test, lang: currentLang, dir: isRtl ? 'rtl' : 'ltr', tag: 'shelfguard:test'
      });
    } catch (error) {
      console.warn('Test notification failed:', error);
      alert(m.failed);
    }
  };

  return (
    <div className={`space-y-6 ${isRtl ? 'rtl text-right' : 'ltr text-left'}`}>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Basic App Configuration Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800">
            <Globe className="w-5 h-5 text-emerald-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.settings}</h2>
          </div>

          {/* Language selection dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
              {t.language}
            </label>
            <div className="relative">
              <select
                value={settings.language}
                onChange={handleLanguageChange}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
              >
                <option value="en">English (US)</option>
                <option value="fr">Français (French)</option>
                <option value="nl">Nederlands (Dutch)</option>
                <option value="es">Español (Spanish)</option>
                <option value="fa">فارسی (Persian)</option>
                <option value="ar">العربية (Arabic)</option>
              </select>
            </div>
          </div>

          {/* Dark / Light toggle */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
              {t.theme}
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-150 dark:border-slate-800">
              <button
                onClick={() => handleThemeChange('light')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-white dark:bg-slate-850 text-slate-800 dark:text-white shadow-sm border border-slate-200/40'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                <span>{t.light}</span>
              </button>
              <button
                onClick={() => handleThemeChange('dark')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>{t.dark}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Local Alerts settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800">
            <BellRing className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.notificationsTitle}
            </h2>
          </div>

          <div className="space-y-2.5">
            {[
              { key: 'notify15', label: t.notify15 },
              { key: 'notify10', label: t.notify10 },
              { key: 'notify5', label: t.notify5 },
              { key: 'notify1', label: t.notify1 },
              { key: 'notifyToday', label: t.notifyToday },
            ].map((noti) => (
              <label 
                key={noti.key}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100/50 dark:border-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer hover:bg-slate-100/30 transition"
              >
                <span>{noti.label}</span>
                <input
                  type="checkbox"
                  checked={!!settings[noti.key as keyof UserSettings]}
                  onChange={() => handleToggleNotification(noti.key as keyof UserSettings)}
                  className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>

          <button
            onClick={triggerTestNotification}
            className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            {reminderMessages(currentLang).button}
          </button>
          {pushEnabled && isCloudSyncActive && <div className="space-y-2 border-t pt-3">
            <button type="button" disabled={pushBusy} onClick={() => void changeCloudPush(true)} className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold disabled:opacity-50">{cloudCopy.enable}</button>
            <button type="button" disabled={pushBusy} onClick={() => void changeCloudPush(false)} className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold disabled:opacity-50">{cloudCopy.disable}</button>
            {pushStatus && <p role="status" className="text-xs">{pushStatus}</p>}
          </div>}
        </div>

        {/* Database backup / restore */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-5 md:col-span-2">
          
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50 dark:border-slate-800">
            <Download className="w-5 h-5 text-emerald-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.backupImportExport}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            <div className="lg:col-span-2 space-y-3">
              {isCloudSyncActive ? (
                <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/20 text-emerald-800 dark:text-emerald-300 text-xs leading-relaxed flex gap-3 rounded-2xl">
                  <Cloud className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5 animate-pulse" />
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {currentLang === 'fa' 
                        ? 'حفاظت ابری فعال است' 
                        : currentLang === 'es'
                        ? 'Protección en la nube activa'
                        : currentLang === 'fr'
                        ? 'Protection cloud active'
                        : 'Cloud Protection Active'}
                    </p>
                    <p>
                      {currentLang === 'fa'
                        ? 'تمامی اطلاعات انبار و تصاویر شما به صورت خودکار در سرورهای ابری (Firebase Firestore & Storage) ذخیره و همگام‌سازی می‌شوند. داده‌های شما کاملاً ایمن هستند و در هر دستگاه دیگری نیز در دسترس خواهند بود.'
                        : currentLang === 'es'
                        ? 'Todos sus datos e imágenes se sincronizan automáticamente en la nube (Firebase). Sus datos están a salvo y listos en cualquier dispositivo.'
                        : currentLang === 'fr'
                        ? 'Toutes vos données et photos sont automatiquement synchronisées dans le cloud (Firebase). Vos données sont en sécurité et accessibles partout.'
                        : 'All your inventory data and photos are automatically synchronized and secured in cloud hosting (Firebase Firestore & Storage). Your data is fully safe and will be restored on any device.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/20 text-amber-800 dark:text-amber-300 text-xs leading-relaxed flex gap-3 rounded-2xl">
                  <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>{t.backupWarningText}</span>
                </div>
              )}
            </div>

            {/* Import/Export buttons */}
            <div className="space-y-3">
              <button
                onClick={onExportBackup}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{t.exportJSON}</span>
              </button>

              <div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-emerald-500" />
                  <span>{t.importJSON}</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json"
                  className="hidden"
                />
              </div>

              {importStatus === 'success' && (
                <div className="text-xs text-emerald-600 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 text-center font-bold">
                  {t.importSuccess}
                </div>
              )}

              {importStatus === 'error' && (
                <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-100 text-center font-bold">
                  {t.importError}
                </div>
              )}
            </div>

          </div>

          {/* Delete Profile panel */}
          <div className="pt-4 border-t border-rose-100 dark:border-rose-950/40 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left">
              <h4 className="text-xs font-bold text-rose-500 uppercase tracking-wider">{t.deleteProfile}</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Permanently erase this profile database from IndexedDB.</p>
            </div>
            <button
              onClick={onDeleteProfile}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-rose-100 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.deleteProfile}</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
