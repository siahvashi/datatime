import type { InventoryItem, UserSettings } from '../types';

export type Milestone = 0 | 1 | 5 | 10 | 15;
const milestones = [[0, 'notifyToday'], [1, 'notify1'], [5, 'notify5'], [10, 'notify10'], [15, 'notify15']] as const;
const DAY = 86_400_000;

// Calendar dates, not elapsed 24-hour periods (DST-safe).
export function calendarDaysRemaining(expiryDate: string, now = new Date()): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiryDate);
  if (!match || !Number.isFinite(now.getTime())) return NaN;
  const [, y, m, d] = match.map(Number);
  const expiry = new Date(0);
  expiry.setUTCFullYear(y, m - 1, d);
  if (expiry.getUTCFullYear() !== y || expiry.getUTCMonth() !== m - 1 || expiry.getUTCDate() !== d) return NaN;
  const today = new Date(0);
  today.setUTCFullYear(now.getFullYear(), now.getMonth(), now.getDate());
  return (expiry.getTime() - today.getTime()) / DAY;
}

export interface ReminderCandidate {
  key: string;
  milestone: Milestone;
  days: number;
  item: InventoryItem;
}

export function planReminders(items: InventoryItem[], settings: UserSettings, now = new Date()): ReminderCandidate[] {
  const unique = new Map<string, ReminderCandidate>();
  for (const item of items) {
    if (item.username !== settings.username || item.status !== 'active') continue;
    const days = calendarDaysRemaining(item.expiryDate, now);
    if (!Number.isFinite(days)) continue;
    // Coalesce all missed stages into the most urgent enabled stage.
    const due = milestones.find(([threshold, flag]) => settings[flag] && days <= threshold);
    if (!due) continue;
    const key = JSON.stringify([settings.username, item.id, item.expiryDate]);
    unique.set(key, { key, milestone: due[0], days, item });
  }
  return [...unique.values()].sort((a, b) => a.days - b.days);
}

export interface ReminderRecord {
  key: string;
  username: string;
  delivered?: Milestone;
  pending?: { owner: string; until: number; milestone: Milestone };
}

export const LEASE_MS = 120_000;
// Called inside a single IndexedDB read/write transaction, shared across tabs.
export function claimReminder(existing: ReminderRecord | undefined, candidate: ReminderCandidate, owner: string, now: number): ReminderRecord | undefined {
  if (existing?.delivered !== undefined && existing.delivered <= candidate.milestone) return;
  if (existing?.pending && existing.pending.until > now) return;
  return {
    key: candidate.key, username: candidate.item.username,
    delivered: existing?.delivered,
    pending: { owner, until: now + LEASE_MS, milestone: candidate.milestone },
  };
}

export function settleReminder(existing: ReminderRecord | undefined, owner: string, accepted: boolean): ReminderRecord | undefined {
  if (!existing?.pending || existing.pending.owner !== owner) return;
  const { pending, ...record } = existing;
  if (!accepted) return record;
  return { ...record, delivered: Math.min(record.delivered ?? pending.milestone, pending.milestone) as Milestone };
}

const messages = {
  en: { title: 'Expiry alert', future: (n: string, one: boolean) => `Expires in ${n} ${one ? 'day' : 'days'}.`, today: 'Expires today.', past: (n: string, one: boolean) => `Expired ${n} ${one ? 'day' : 'days'} ago.`, button: 'Enable / test notifications', test: 'Test notification received.', denied: 'Notifications are blocked. Allow them in browser settings.', unsupported: 'This browser cannot display notifications.', failed: 'Notification failed. Check browser settings and try again.' },
  fr: { title: 'Alerte de péremption', future: (n: string, one: boolean) => `Expire dans ${n} ${one ? 'jour' : 'jours'}.`, today: 'Expire aujourd’hui.', past: (n: string, one: boolean) => `Périmé depuis ${n} ${one ? 'jour' : 'jours'}.`, button: 'Activer / tester les notifications', test: 'Notification de test reçue.', denied: 'Notifications bloquées. Autorisez-les dans les paramètres du navigateur.', unsupported: 'Ce navigateur ne peut pas afficher les notifications.', failed: 'Échec de la notification. Vérifiez les paramètres du navigateur et réessayez.' },
  nl: { title: 'Vervalwaarschuwing', future: (n: string, one: boolean) => `Vervalt over ${n} ${one ? 'dag' : 'dagen'}.`, today: 'Vervalt vandaag.', past: (n: string, one: boolean) => `${n} ${one ? 'dag' : 'dagen'} geleden vervallen.`, button: 'Meldingen inschakelen / testen', test: 'Testmelding ontvangen.', denied: 'Meldingen zijn geblokkeerd. Sta ze toe in de browserinstellingen.', unsupported: 'Deze browser kan geen meldingen tonen.', failed: 'Melding mislukt. Controleer de browserinstellingen en probeer opnieuw.' },
  fa: { title: 'هشدار انقضا', future: (n: string) => `${n} روز تا انقضا باقی مانده است.`, today: 'امروز منقضی می‌شود.', past: (n: string) => `${n} روز از تاریخ انقضا گذشته است.`, button: 'فعال‌سازی / آزمایش اعلان‌ها', test: 'اعلان آزمایشی دریافت شد.', denied: 'اعلان‌ها مسدود هستند. در تنظیمات مرورگر اجازه دهید.', unsupported: 'این مرورگر از نمایش اعلان پشتیبانی نمی‌کند.', failed: 'نمایش اعلان ناموفق بود. تنظیمات مرورگر را بررسی کنید و دوباره تلاش کنید.' },
  ar: { title: 'تنبيه انتهاء الصلاحية', future: (n: string) => `الأيام المتبقية حتى انتهاء الصلاحية: ${n}.`, today: 'تنتهي الصلاحية اليوم.', past: (n: string) => `عدد الأيام منذ انتهاء الصلاحية: ${n}.`, button: 'تفعيل / اختبار الإشعارات', test: 'تم استلام إشعار الاختبار.', denied: 'الإشعارات محظورة. اسمح بها في إعدادات المتصفح.', unsupported: 'لا يدعم هذا المتصفح عرض الإشعارات.', failed: 'تعذر عرض الإشعار. تحقق من إعدادات المتصفح وحاول مجدداً.' },
  es: { title: 'Alerta de caducidad', future: (n: string, one: boolean) => `Caduca en ${n} ${one ? 'día' : 'días'}.`, today: 'Caduca hoy.', past: (n: string, one: boolean) => `Caducó hace ${n} ${one ? 'día' : 'días'}.`, button: 'Activar / probar notificaciones', test: 'Notificación de prueba recibida.', denied: 'Notificaciones bloqueadas. Permítelas en los ajustes del navegador.', unsupported: 'Este navegador no puede mostrar notificaciones.', failed: 'Error al mostrar la notificación. Revisa los ajustes del navegador e inténtalo de nuevo.' },
};

export function reminderMessages(language: string) {
  return Object.prototype.hasOwnProperty.call(messages, language) ? messages[language as keyof typeof messages] : messages.en;
}

export function reminderCopy(candidate: ReminderCandidate, language: string) {
  const m = reminderMessages(language);
  const lang = Object.prototype.hasOwnProperty.call(messages, language) ? language : 'en';
  const n = new Intl.NumberFormat(lang).format(Math.abs(candidate.days));
  const one = Math.abs(candidate.days) === 1;
  const status = candidate.days > 0 ? m.future(n, one) : candidate.days === 0 ? m.today : m.past(n, one);
  return {
    title: `ShelfGuard · ${m.title}: ${candidate.item.name}`,
    body: `${status} (${candidate.item.expiryDate})`,
    lang,
    dir: lang === 'fa' || lang === 'ar' ? 'rtl' as const : 'ltr' as const,
  };
}
