import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarDaysRemaining, planReminders, claimReminder, settleReminder, reminderCopy, reminderMessages, LEASE_MS } from '../src/utils/reminderPolicy.ts';
const settings = {username:'owner@example.com', language:'en', theme:'light', notify15:true, notify10:true, notify5:true, notify1:true, notifyToday:true, backupReminderIntervalDays:7};
const product = {id:'p1', username:settings.username, name:'Milk', photo:'', expiryDate:'2026-12-20', quantity:1, category:'Food', location:'Shop', notes:'', status:'active', createdAt:'2026-12-01', updatedAt:'2026-12-01'};
const day = n => new Date(2026, 11, n, 12);
const candidate = (n, item = product, opts = settings) => planReminders([item],opts,day(n))[0];
test('all five exact thresholds and catch-up between thresholds',()=>{
  for (const [d,m] of [[5,15],[6,15],[10,10],[13,10],[15,5],[18,5],[19,1],[20,0],[23,0]]) assert.equal(candidate(d).milestone,m);
  assert.equal(candidate(4),undefined);
});
test('multiple missed reminders coalesce into one and report actual days',()=>{
  const c=candidate(17); assert.equal(c.days,3); assert.equal(c.milestone,5); assert.match(reminderCopy(c,'en').body,/3 days/);
});
test('expired product receives catch-up with accurate wording',()=>{
  const c=candidate(22); assert.equal(c.days,-2); assert.match(reminderCopy(c,'en').body,/Expired 2 days ago/);
});
test('honors switches, skips all disabled',()=>{
  assert.equal(candidate(19,product,{...settings,notify1:false,notify5:false}).milestone,10);
  assert.equal(candidate(22,product,{...settings,notifyToday:false}).milestone,1);
  assert.equal(candidate(22,product,{...settings,notifyToday:false,notify1:false,notify5:false,notify10:false,notify15:false}),undefined);
});
test('consumed, archived, other account, invalid dates and duplicate item IDs',()=>{
  for(const item of [{...product,status:'consumed'},{...product,status:'archived'},{...product,username:'other'},{...product,expiryDate:'2026-02-30'},{...product,expiryDate:'garbage'}]) assert.equal(candidate(20,item),undefined);
  assert.equal(planReminders([product,product],settings,day(20)).length,1);
});
test('DST spring and autumn transitions use calendar dates',()=>{
  assert.equal(calendarDaysRemaining('2026-03-30',new Date(2026,2,28,12)),2);
  assert.equal(calendarDaysRemaining('2026-10-26',new Date(2026,9,24,12)),2);
  assert.equal(calendarDaysRemaining('2026-10-24',new Date(2026,9,26,12)),-2);
  assert.equal(calendarDaysRemaining('2028-02-29',new Date(2028,1,28,12)),1);
});
test('claim blocks simultaneous tabs; success blocks repeated opening',()=>{
  const c=candidate(13); const first=claimReminder(undefined,c,'a',100);
  assert.equal(claimReminder(first,c,'b',101),undefined);
  const sent=settleReminder(first,'a',true); assert.equal(sent.delivered,10);
  assert.equal(claimReminder(sent,c,'b',1000),undefined);
});
test('new urgent stage allowed, older stage never resurfaces after toggles',()=>{
  const sent=settleReminder(claimReminder(undefined,candidate(13),'a',100),'a',true);
  const next=claimReminder(sent,candidate(16),'b',200);
  assert.equal(next.pending.milestone,5);
  const newer=settleReminder(next,'b',true);
  assert.equal(claimReminder(newer,candidate(19,product,{...settings,notify1:false,notify5:false}),'c',300),undefined);
});
test('failed display releases claim; crashed process can retry after lease',()=>{
  const c=candidate(13); const p=claimReminder(undefined,c,'a',100);
  assert.equal(claimReminder(p,c,'b',100+LEASE_MS-1),undefined);
  assert.ok(claimReminder(p,c,'b',100+LEASE_MS));
  assert.ok(claimReminder(settleReminder(p,'a',false),c,'b',101));
  const next=claimReminder(p,c,'b',100+LEASE_MS);
  assert.equal(settleReminder(next,'a',true),undefined);
});
test('account, product and expiry date are part of durable identity',()=>{
  const c=candidate(20);
  assert.notEqual(c.key,candidate(20,{...product,id:'p2'}).key);
  assert.notEqual(c.key,candidate(20,{...product,expiryDate:'2026-12-21'}).key);
  assert.notEqual(c.key,candidate(20,{...product,username:'other'},{...settings,username:'other'}).key);
});
test('six localized languages, correct direction, singular and unknown fallback',()=>{
  const c=candidate(19);
  const expected={en:'Expires in 1 day',fr:'Expire dans 1 jour',nl:'Vervalt over 1 dag',fa:'روز تا انقضا',ar:'الأيام المتبقية',es:'Caduca en 1 día'};
  for(const [lang, phrase] of Object.entries(expected)) {
    const m=reminderCopy(c,lang); assert.ok(m.body.includes(phrase)); assert.equal(m.dir,['fa','ar'].includes(lang)?'rtl':'ltr');
    assert.ok(reminderMessages(lang).button); assert.ok(reminderMessages(lang).test);
    assert.ok(reminderCopy(candidate(20),lang).body); assert.ok(reminderCopy(candidate(22),lang).body);
  }
  assert.equal(reminderCopy(c,'unknown').lang,'en');
});
