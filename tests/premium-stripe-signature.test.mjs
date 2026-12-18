import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyStripeSandboxEvent as verify } from '../lib/premium/stripe-signature.mjs';
const secret = 'whsec_fixture_only';
const now = 1700000000000;
const raw = Buffer.from(JSON.stringify({id:'evt_fixture',type:'customer.subscription.updated',livemode:false}));
function sign(body, t=now/1000) {
  return 't='+t+',v1='+createHmac('sha256',secret).update(t+'.').update(body).digest('hex');
}
test('valid sandbox signature',()=>assert.equal(verify(raw,sign(raw),secret,now).id,'evt_fixture'));
test('reject modified bytes and wrong secret',()=>{
  assert.throws(()=>verify(Buffer.concat([raw,Buffer.from(' ')]),sign(raw),secret,now));
  assert.throws(()=>verify(raw,sign(raw),'whsec_wrong',now));
});
test('reject stale and future signatures',()=>{
  for(const delta of [-301,301]) assert.throws(()=>verify(raw,sign(raw,now/1000+delta),secret,now));
});
test('reject signed live events and malformed signature',()=>{
  const live=Buffer.from(JSON.stringify({id:'evt_live',type:'test',livemode:true}));
  assert.throws(()=>verify(live,sign(live),secret,now));
  assert.throws(()=>verify(raw,'t='+now/1000+',v1=00',secret,now));
});
