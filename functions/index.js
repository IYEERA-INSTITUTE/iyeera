/* IYEERA push sender - ready to deploy after Firebase Blaze plan is enabled.
   Deploy: cd functions && npm install && firebase deploy --only functions
   Sends FCM push for new manual inbox messages to matching role/standard tokens.
   Tokens are stored by inbox.js in iyeera/zztokens_v1, messages in iyeera/zzinbox_v1. */
const {onDocumentWritten} = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();
function normCls(c){const m=String(c||'').match(/(\d{1,2}(?:st|nd|rd|th))/i);return m?m[1].toLowerCase():''}
function matches(rec,msg){const a=msg.audience||'student-parent';const r=rec.role;
  const ok=(a==='everyone'&&['student','parent','teacher'].includes(r))||(a==='teacher'&&r==='teacher')||((a==='student'||a==='student-only')&&r==='student')||((a==='parent'||a==='parent-only')&&r==='parent')||(a==='student-parent'&&(r==='student'||r==='parent'));
  if(!ok)return false;
  if((r==='student'||r==='parent')&&msg.classes&&msg.classes.length){return msg.classes.map(normCls).includes(normCls(rec.cls))}
  return true}
exports.sendInboxPush = onDocumentWritten('iyeera/zzinbox_v1', async (event) => {
  const before=(event.data.before.data()||{}).messages||[];
  const after=(event.data.after.data()||{}).messages||[];
  const known=new Set(before.map(m=>m.id));
  const fresh=after.filter(m=>m&&!known.has(m.id));
  if(!fresh.length)return;
  const snap=await db.doc('iyeera/zztokens_v1').get();
  const records=(snap.exists&&snap.data().tokens)||[];
  for(const msg of fresh){
    const tokens=[...new Set(records.filter(r=>r&&r.token&&matches(r,msg)).map(r=>r.token))];
    if(!tokens.length)continue;
    await admin.messaging().sendEachForMulticast({tokens,notification:{title:msg.title||'IYEERA',body:msg.body||'You have a new inbox message.'},webpush:{fcmOptions:{link:'https://iyeera-institute.github.io/iyeera/'}}});
  }
});
