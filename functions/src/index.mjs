import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getMessaging } from 'firebase-admin/messaging';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { createHash, randomUUID } from 'node:crypto';
import { planReminders } from '../../src/utils/reminderPolicy.ts';
import { PUSH_KIND, PUSH_TTL_MS, DEVICE_MAX_AGE_MS, safeBinding, safeTokenId, safeItemId, localClock, language, claimCloudStage, settleCloudStage } from '../../src/utils/pushProtocol.ts';

const app = initializeApp();
const PRODUCTION_PROJECT = 'gen-lang-client-0768244465';
const DATABASE_ID = 'ai-studio-0f216b07-83e3-45f6-bbc5-e1bc2bd49238';
const db = getFirestore(app, DATABASE_ID);
const devices = db.collection('_shelfguardPushDevices');
const history = db.collection('_shelfguardPushHistory');
const region = 'europe-west1';
const hash = value => createHash('sha256').update(value).digest('hex');
function assertProduction() {
  const actual = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  if (actual !== PRODUCTION_PROJECT) {
    throw new HttpsError('failed-precondition','Unexpected Firebase project');
  }
}
function verified(request) {
  assertProduction();
  const uid = request.auth?.uid;
  const email = request.auth?.token?.email;
  if (!uid || typeof email !== 'string' || email.includes('/') || !request.auth.token.email_verified) throw new HttpsError('unauthenticated','Verified account required');
  return {uid,email};
}
export const registerShelfGuardPush = onCall({region,maxInstances:2},async request => {
  const {uid,email} = verified(request);
  const {token,binding,timeZone} = request.data || {};
  if (typeof token !== 'string' || token.length < 20 || token.length > 4096 || /\s/.test(token) || !safeBinding(binding) || typeof timeZone !== 'string' || timeZone.length > 100) throw new HttpsError('invalid-argument','Invalid device registration');
  try {localClock(timeZone);} catch {throw new HttpsError('invalid-argument','Invalid timezone');}
  const tokenId = hash(token);
  const ref = devices.doc(tokenId);
  await db.runTransaction(async tx => {
    const existing = await tx.get(ref);
    if (existing.exists && existing.data().uid !== uid) throw new HttpsError('already-exists','This browser is associated with another account. Revoke its token first.');
    tx.set(ref,{uid,email,token,binding,timeZone,updatedAt:Date.now()});
  });
  return {tokenId};
});
export const revokeShelfGuardPush = onCall({region,maxInstances:2},async request => {
  const {uid} = verified(request);
  const {tokenId,binding} = request.data || {};
  if (!safeTokenId(tokenId) || !safeBinding(binding)) throw new HttpsError('invalid-argument','Invalid device');
  await db.runTransaction(async tx => {
    const ref = devices.doc(tokenId);
    const snap = await tx.get(ref);
    if (snap.exists && snap.data().uid === uid && snap.data().binding === binding) tx.delete(ref);
  });
  return {ok:true};
});
async function removeIfCurrent(ref,binding) {
  await db.runTransaction(async tx => {
    const current = await tx.get(ref);
    if (current.exists && current.data().binding === binding) tx.delete(ref);
  });
}
async function sendCandidate(device,candidate,lang) {
  const d = device.data();
  if (!safeItemId(candidate.item.id)) return;
  const ledger = history.doc(hash(JSON.stringify([device.id,d.uid,candidate.key])));
  const owner = randomUUID();
  const reserved = await db.runTransaction(async tx => {
    const current = await tx.get(device.ref);
    const old = await tx.get(ledger);
    if (!current.exists || current.data().binding !== d.binding) return false;
    const claim = claimCloudStage(old.data()?.record,candidate.milestone,owner,Date.now());
    if (!claim) return false;
    tx.set(ledger,{record:claim,updatedAt:Date.now()});
    return true;
  });
  if (!reserved) return;
  let accepted = false;
  try {
    const current = await device.ref.get();
    if (!current.exists || current.data().binding !== d.binding) return;
    await getMessaging().send({token:d.token,data:{kind:PUSH_KIND,binding:d.binding,itemId:candidate.item.id,expiry:candidate.item.expiryDate,milestone:String(candidate.milestone),lang:language(lang),sentAt:String(Date.now())},webpush:{headers:{TTL:String(PUSH_TTL_MS/1000),Urgency:'normal'}}});
    accepted = true; // FCM acceptance, not proof the OS displayed it.
  } catch (error) {
    if (['messaging/registration-token-not-registered','messaging/invalid-registration-token'].includes(error?.code)) {
      await removeIfCurrent(device.ref,d.binding);
    } else {
      console.warn('Cloud push send failed',String(error?.code || 'unknown'));
    }
  } finally {
    await db.runTransaction(async tx => {
      const old = await tx.get(ledger);
      const next = settleCloudStage(old.data()?.record,owner,accepted);
      if (next) tx.set(ledger,{record:next,updatedAt:Date.now()});
    });
  }
}
export const scanShelfGuardExpiries = onSchedule({region,schedule:'every 30 minutes',timeZone:'UTC',maxInstances:1,timeoutSeconds:540},async () => {
  assertProduction();
  const now = new Date();
  const stale = await devices.where('updatedAt','<',now.getTime()-DEVICE_MAX_AGE_MS).limit(100).get();
  for (const device of stale.docs) {
    await db.runTransaction(async tx => {
      const current = await tx.get(device.ref);
      if(current.exists && current.data().updatedAt < now.getTime()-DEVICE_MAX_AGE_MS) tx.delete(device.ref);
    });
  }
  const snapshot = await devices.where('updatedAt','>=',now.getTime()-DEVICE_MAX_AGE_MS).orderBy('updatedAt').get();
  for (const device of snapshot.docs) {
    const d = device.data();
    if (now.getTime()-d.updatedAt >= DEVICE_MAX_AGE_MS) continue;
    try {
      const user = await getAuth().getUser(d.uid);
      if (user.disabled || !user.emailVerified || user.email !== d.email) {await removeIfCurrent(device.ref,d.binding);continue;}
      const {day,hour} = localClock(d.timeZone,now);
      if (hour < 8) continue; // Earliest 08:00 local; catch up later that day.
      const userRef = db.collection('users').doc(d.email);
      const settings = (await userRef.collection('config').doc('settings').get()).data();
      if (!settings || settings.username !== d.email) continue;
      const inventory = await userRef.collection('inventory').where('status','==','active').get();
      for (const candidate of planReminders(inventory.docs.map(x=>x.data()),settings,day)) {
        await sendCandidate(device,candidate,settings.language);
      }
    } catch (error) {
      if (error?.code === 'auth/user-not-found') await removeIfCurrent(device.ref,d.binding);
      else console.warn('Account reminder scan failed',String(error?.code || 'unknown'));
    }
  }
});
