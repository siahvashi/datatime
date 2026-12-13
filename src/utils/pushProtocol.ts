import type { Milestone } from './reminderPolicy.ts';

export const PUSH_KIND = 'shelfguard-expiry-v1';
export const PUSH_TTL_MS = 60 * 60 * 1000;
export const DEVICE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
const languages = ['en', 'fr', 'nl', 'fa', 'ar', 'es'] as const;
type Lang = typeof languages[number];
export const language = (value: unknown): Lang => languages.includes(value as Lang) ? value as Lang : 'en';
export const safeItemId = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_-]{1,120}$/.test(value);
export const safeBinding = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
export const safeTokenId = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
export function validExpiry(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
export function localClock(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', hourCycle:'h23'}).formatToParts(now);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  // Calendar date interpreted at noon in the runtime's local timezone.
  const day = new Date(0);
  day.setFullYear(get('year'), get('month') - 1, get('day'));
  day.setHours(12, 0, 0, 0);
  return {day, hour: get('hour')};
}
export function validatePush(data: Record<string, unknown> | undefined, now = Date.now()) {
  if (!data || data.kind !== PUSH_KIND || !safeBinding(data.binding) || !safeItemId(data.itemId) || !validExpiry(data.expiry)) return null;
  if (typeof data.milestone !== 'string' || !['0','1','5','10','15'].includes(data.milestone)) return null;
  if (typeof data.sentAt !== 'string' || !/^\d{13}$/.test(data.sentAt)) return null;
  const sentAt = Number(data.sentAt);
  if (sentAt > now + 60_000 || now - sentAt >= PUSH_TTL_MS) return null;
  return {binding: data.binding, itemId: data.itemId, expiry: data.expiry, milestone: Number(data.milestone) as Milestone, lang: language(data.lang)};
}
export type CloudRecord = {delivered: Milestone | null; pending: {owner: string; until: number; milestone: Milestone} | null};
export function claimCloudStage(old: CloudRecord | undefined, milestone: Milestone, owner: string, now: number): CloudRecord | null {
  if (old?.delivered != null && old.delivered <= milestone) return null;
  if (old?.pending && old.pending.until > now) return null;
  return {delivered: old?.delivered ?? null, pending:{owner, until:now + 10 * 60_000, milestone}};
}
export function settleCloudStage(old: CloudRecord | undefined, owner: string, accepted: boolean): CloudRecord | null {
  if (!old?.pending || old.pending.owner !== owner) return null;
  return {delivered: accepted ? Math.min(old.delivered ?? old.pending.milestone, old.pending.milestone) as Milestone : old.delivered, pending:null};
}
export const pushCopy = {
  en:{title:'ShelfGuard · Expiry reminder',body:'A product needs attention. Open ShelfGuard to review.',enable:'Enable alerts when closed',disable:'Disable cloud alerts on this device',enabled:'Cloud alerts enabled on this device.',disabled:'Cloud alerts disabled on this device.',failed:'Cloud alert setup failed. Check your connection and browser permissions.'},
  fr:{title:'ShelfGuard · Alerte de péremption',body:'Un produit nécessite votre attention. Ouvrez ShelfGuard.',enable:'Activer les alertes hors application',disable:'Désactiver les alertes cloud sur cet appareil',enabled:'Alertes cloud activées sur cet appareil.',disabled:'Alertes cloud désactivées sur cet appareil.',failed:'Échec de la configuration. Vérifiez la connexion et les autorisations.'},
  nl:{title:'ShelfGuard · Vervalwaarschuwing',body:'Een product vereist aandacht. Open ShelfGuard.',enable:'Meldingen bij gesloten app inschakelen',disable:'Cloudmeldingen op dit apparaat uitschakelen',enabled:'Cloudmeldingen ingeschakeld op dit apparaat.',disabled:'Cloudmeldingen uitgeschakeld op dit apparaat.',failed:'Instellen mislukt. Controleer de verbinding en machtigingen.'},
  fa:{title:'ShelfGuard · هشدار انقضا',body:'یک محصول نیاز به بررسی دارد. ShelfGuard را باز کنید.',enable:'فعال‌سازی اعلان هنگام بسته بودن برنامه',disable:'غیرفعال‌سازی اعلان ابری این دستگاه',enabled:'اعلان ابری برای این دستگاه فعال شد.',disabled:'اعلان ابری این دستگاه غیرفعال شد.',failed:'راه‌اندازی اعلان ابری ناموفق بود. اینترنت و مجوز مرورگر را بررسی کنید.'},
  ar:{title:'ShelfGuard · تنبيه انتهاء الصلاحية',body:'هناك منتج يحتاج إلى المراجعة. افتح ShelfGuard.',enable:'تفعيل التنبيهات عند إغلاق التطبيق',disable:'إيقاف التنبيهات السحابية على هذا الجهاز',enabled:'تم تفعيل التنبيهات السحابية على هذا الجهاز.',disabled:'تم إيقاف التنبيهات السحابية على هذا الجهاز.',failed:'تعذر إعداد التنبيهات. تحقق من الاتصال والأذونات.'},
  es:{title:'ShelfGuard · Alerta de caducidad',body:'Un producto requiere atención. Abre ShelfGuard.',enable:'Activar alertas con la aplicación cerrada',disable:'Desactivar alertas en este dispositivo',enabled:'Alertas en la nube activadas en este dispositivo.',disabled:'Alertas en la nube desactivadas en este dispositivo.',failed:'No se pudieron configurar las alertas. Revisa la conexión y los permisos.'}
};
