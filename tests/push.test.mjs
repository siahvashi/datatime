import test from 'node:test';
import assert from 'node:assert/strict';
import { PUSH_KIND, PUSH_TTL_MS, validatePush, validExpiry, localClock, claimCloudStage, settleCloudStage, pushCopy } from '../src/utils/pushProtocol.ts';
const now = Date.parse('2026-12-13T10:00:00Z');
const binding = '12345678-1234-4321-8765-123456789abc';
const payload = {kind:PUSH_KIND,binding,itemId:'item_123',expiry:'2026-12-15',milestone:'5',lang:'fa',sentAt:String(now)};
test('accept valid staged FCM data; reject malformed and wrong protocol',()=>{
  assert.equal(validatePush(payload,now).milestone,5);
  for (const override of [{kind:'other'},{binding:'x'},{itemId:'../secret'},{expiry:'2026-02-31'},{milestone:'4'},{sentAt:'bad'}]) assert.equal(validatePush({...payload,...override},now),null);
});
test('expire delayed or future push',()=>{
  assert.equal(validatePush(payload,now+PUSH_TTL_MS),null);
  assert.equal(validatePush(payload,now-61_000),null);
  assert.ok(validatePush(payload,now+PUSH_TTL_MS-1));
});
test('validate leap days',()=>{assert.equal(validExpiry('2024-02-29'),true);assert.equal(validExpiry('2025-02-29'),false);});
test('timezone local date and hour on both sides of midnight',()=>{
  const instant = new Date('2026-12-13T00:30:00Z');
  const brussels=localClock('Europe/Brussels',instant), ny=localClock('America/New_York',instant);
  assert.equal(brussels.day.getDate(),13);assert.equal(brussels.hour,1);
  assert.equal(ny.day.getDate(),12);assert.equal(ny.hour,19);
});
test('Brussels daylight saving time',()=>{assert.equal(localClock('Europe/Brussels',new Date('2026-03-29T06:00:00Z')).hour,8);});
test('atomic cloud claim blocks overlapping and delivered stage; allows more urgent',()=>{
  const claim=claimCloudStage(undefined,5,'a',now);
  assert.equal(claimCloudStage(claim,1,'b',now+1),null);
  const done=settleCloudStage(claim,'a',true);
  assert.equal(claimCloudStage(done,5,'b',now+2),null);
  assert.equal(claimCloudStage(done,10,'b',now+2),null);
  assert.equal(claimCloudStage(done,1,'b',now+2).pending.milestone,1);
});
test('failed or expired lease can retry; wrong worker cannot settle',()=>{
  const c=claimCloudStage(undefined,10,'a',now);
  assert.equal(settleCloudStage(c,'b',true),null);
  assert.ok(claimCloudStage(settleCloudStage(c,'a',false),10,'b',now+2));
  assert.ok(claimCloudStage(c,10,'b',now+600_001));
});
test('all six languages use generic lock-screen copy',()=>{
  assert.equal(Object.keys(pushCopy).length,6);
  for (const copy of Object.values(pushCopy)) {assert.ok(copy.title);assert.ok(copy.body);assert.ok(copy.enable);assert.ok(copy.disable);}
  assert.equal(validatePush({...payload,lang:'unsupported'},now).lang,'en');
});
