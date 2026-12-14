import { readPushBinding } from './pushDeviceState.ts';
import { validatePush, pushCopy } from './pushProtocol.ts';
import { claim, openReminderLedger, settle } from './reminderLedger.ts';
import type { ReminderCandidate } from './reminderPolicy.ts';

type Display = (title: string, options: NotificationOptions) => Promise<void>;
export async function deliverCloudReminder(data: Record<string, unknown> | undefined, display: Display): Promise<boolean> {
  const msg = validatePush(data);
  if (!msg) return false;
  const binding = await readPushBinding();
  if (!binding || binding.binding !== msg.binding) return false;
  const candidate: ReminderCandidate = {
    key: JSON.stringify([binding.username, msg.itemId, msg.expiry]),
    milestone: msg.milestone, days: 0,
    item: {id:msg.itemId,username:binding.username,expiryDate:msg.expiry,status:'active',name:'',photo:'',quantity:0,category:'',location:'',notes:'',createdAt:'',updatedAt:''}
  };
  const db = await openReminderLedger();
  const owner = crypto.randomUUID();
  try {
    if (!await claim(db,candidate,owner)) return false;
    let accepted = false;
    try {
      if ((await readPushBinding())?.binding !== msg.binding || !validatePush(data)) return false;
      const copy = pushCopy[msg.lang];
      await display(copy.title,{body:copy.body,lang:msg.lang,dir:msg.lang==='fa'||msg.lang==='ar'?'rtl':'ltr',tag:'shelfguard:'+candidate.key+':'+candidate.milestone});
      accepted = true;
      return true;
    } finally {await settle(db,candidate.key,owner,accepted);}
  } finally {db.close();}
}
