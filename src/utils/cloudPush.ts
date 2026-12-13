import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { auth } from './firebase';
import { pushEnabled, pushRegion, pushVapidKey, stagingConfig } from './stagingConfig';
import { readPushBinding, changePushBinding, type PushBinding } from './pushDeviceState';
import { deliverCloudReminder } from './pushDelivery';
import { showReminderNotification } from './reminderNotifications';
import { REFRESH_MS, safeTokenId } from './pushProtocol';

function bounded<T>(p: Promise<T>, ms = 10000): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([p,new Promise<T>((_,reject) => {timer = setTimeout(() => reject(new Error('Cloud operation timed out')),ms);})]).finally(() => clearTimeout(timer));
}
function requireUser(username: string) {
  const user = auth.currentUser;
  if (!pushEnabled || !stagingConfig || auth.app.options.projectId !== stagingConfig.projectId ||
      !user || user.email !== username || !user.emailVerified) throw new Error('Verified staging Google account required');
  return user;
}
const api = () => getFunctions(auth.app,pushRegion);
async function worker() {
  const previous = await navigator.serviceWorker.getRegistration('/');
  const expected = new URL('/shelfguard-notifications-sw.js',location.origin).href;
  if (previous && [previous.active,previous.waiting,previous.installing].some(w => w && w.scriptURL !== expected)) {
    throw new Error('Existing unrelated service worker; refusing replacement');
  }
  const registration = await navigator.serviceWorker.register('/shelfguard-notifications-sw.js',{scope:'/'});
  await registration.update();
  const ready = await bounded(navigator.serviceWorker.ready);
  if (ready.scope !== registration.scope || ready.active?.scriptURL !== expected) throw new Error('ShelfGuard worker not active');
  // Wait for the staged worker handshake rather than accepting the notification-only version.
  await bounded(new Promise<void>((resolve,reject) => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => {channel.port1.close(); reject(new Error('Push worker not ready'));},4000);
    channel.port1.onmessage = event => {clearTimeout(timeout); channel.port1.close(); if(event.data==='shelfguard-push-v1') resolve(); else reject(new Error('Unexpected worker'));};
    ready.active!.postMessage('shelfguard-push-check',[channel.port2]);
  }),5000);
  return ready;
}
async function remoteRevoke(record: PushBinding) {
  if (!record.tokenId || auth.currentUser?.uid !== record.uid) return;
  await bounded(httpsCallable(api(),'revokeShelfGuardPush')({tokenId:record.tokenId,binding:record.binding}),5000);
}
export async function disableCloudPush(username: string) {
  if (!pushEnabled) return;
  const old = await readPushBinding();
  if (!old || old.username !== username) return;
  await changePushBinding(old.binding,null);
  // Local revocation precedes any network request, including offline logout.
  try {await remoteRevoke(old);} catch {console.warn('Cloud push revocation not acknowledged; local delivery blocked');}
}
let operation: Promise<void> | null = null;
export async function enableCloudPush(username: string, askPermission = true) {
  if (operation) throw new Error('Cloud registration already in progress');
  const run = async () => {
    const user = requireUser(username);
    if (!navigator.onLine || !('Notification' in window) || !('serviceWorker' in navigator)) throw new Error('Online supported browser required');
    // Call permission directly from the user gesture before asynchronous support checks.
    const permission = Notification.permission === 'granted' ? 'granted' : askPermission ? await Notification.requestPermission() : Notification.permission;
    if (permission !== 'granted' || !await isSupported()) throw new Error('Web Push unavailable');
    const old = await readPushBinding();
    if (old && old.uid !== user.uid) {
      // Do not display another user's pending messages on a shared browser.
      await changePushBinding(old.binding,null);
      throw new Error('Previous device binding removed; retry');
    }
    const binding = crypto.randomUUID();
    const pending: PushBinding = {binding,uid:user.uid,username,tokenId:'',updatedAt:Date.now()};
    if (!await changePushBinding(old?.binding ?? null,pending)) throw new Error('Device binding changed');
    try {
      const registration = await worker();
      const token = await bounded(getToken(getMessaging(auth.app),{vapidKey:pushVapidKey,serviceWorkerRegistration:registration}));
      if (!token || requireUser(username).uid !== user.uid || (await readPushBinding())?.binding !== binding) throw new Error('Registration cancelled');
      const result = await bounded(httpsCallable<object,{tokenId:string}>(api(),'registerShelfGuardPush')({token,binding,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}));
      if (!safeTokenId(result.data.tokenId)) throw new Error('Invalid registration response');
      const record = {...pending,tokenId:result.data.tokenId};
      if (auth.currentUser?.uid !== user.uid || !await changePushBinding(binding,record)) {
        await remoteRevoke(record).catch(()=>{});
        throw new Error('Registration cancelled');
      }
      if (old && old.tokenId !== record.tokenId) await remoteRevoke(old).catch(()=>{});
    } catch (error) {
      // Restore only the still-current pending registration, never a logged-out session.
      await changePushBinding(binding,old).catch(()=>{});
      throw error;
    }
  };
  operation = run();
  try {await operation;} finally {operation = null;}
}

export function startCloudPushSession(username: string) {
  if (!pushEnabled) return () => {};
  let stopped = false;
  let unsubscribe: (()=>void) | undefined;
  const refresh = async () => {
    if (stopped || !navigator.onLine || operation) return;
    const binding = await readPushBinding();
    if (!binding || binding.username !== username || binding.uid !== auth.currentUser?.uid || Notification.permission !== 'granted') return;
    if (Date.now() - binding.updatedAt >= REFRESH_MS) await enableCloudPush(username,false);
  };
  void (async () => {
    requireUser(username);
    if (!await isSupported() || stopped) return;
    unsubscribe = onMessage(getMessaging(auth.app),payload => {
      if (!stopped && auth.currentUser?.email === username) void deliverCloudReminder(payload.data,showReminderNotification).catch(()=>console.warn('Foreground push delivery failed'));
    });
    await refresh();
  })().catch(()=>console.warn('Cloud push session unavailable'));
  const online = () => {void refresh().catch(()=>console.warn('Cloud push refresh failed'));};
  window.addEventListener('online',online);
  const timer = window.setInterval(online,60 * 60 * 1000);
  return () => {stopped = true; unsubscribe?.(); window.removeEventListener('online',online); window.clearInterval(timer);};
}
