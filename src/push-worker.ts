/// <reference types="vite/client" />
import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';
import { stagingConfig, pushEnabled } from './utils/stagingConfig';
import { deliverCloudReminder } from './utils/pushDelivery';

// Built as a classic bundled worker only for the explicit staging build.
// Keep all caching/fetch behavior unchanged; never intercept inventory requests.
const worker = self as unknown as {
  registration: ServiceWorkerRegistration;
  clients: {matchAll(options: object): Promise<Array<{url:string;focus():Promise<unknown>}>>;openWindow(url:string):Promise<unknown>};
  addEventListener(type:string,callback:(event:any)=>void):void;
  skipWaiting():Promise<void>;
};
worker.addEventListener('install',event => event.waitUntil(worker.skipWaiting()));
worker.addEventListener('notificationclick',event => {
  if (!event.notification.tag.startsWith('shelfguard:')) return;
  event.stopImmediatePropagation();
  event.notification.close();
  event.waitUntil((async () => {
    const scope = worker.registration.scope;
    for (const client of await worker.clients.matchAll({type:'window',includeUncontrolled:true})) {
      if (client.url.startsWith(scope)) return client.focus();
    }
    return worker.clients.openWindow(scope);
  })());
});
if (!pushEnabled || !stagingConfig) throw new Error('Staging configuration required');
const messaging = getMessaging(initializeApp(stagingConfig));
worker.addEventListener('message',event => {
  if (event.data==='shelfguard-push-check') event.ports[0]?.postMessage('shelfguard-push-v1');
});
onBackgroundMessage(messaging,payload => deliverCloudReminder(payload.data,(title,options) => worker.registration.showNotification(title,options)).then(()=>undefined).catch(()=>console.warn('Background push delivery failed')));
