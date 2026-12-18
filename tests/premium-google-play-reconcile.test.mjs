import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectGooglePlaySandboxPurchase as inspect, googlePlaySandboxAccountId as obfuscate,
  DIETEAR_ANDROID_PACKAGE } from '../lib/premium/google-play-reconcile.mjs';
import { accessFor } from '../lib/premium/entitlements.mjs';
const now = 1700000000000;
const start = now-1000, end = now+1000;
const accountId = 'account-a';
const purchaseToken = 'fixture-token-only';
const key = Buffer.alloc(32, 7);
const config = {
  enabled:true, environment:'sandbox', packageName:DIETEAR_ANDROID_PACKAGE, accountBindingKey:key,
  plans:{
    1:{productId:'premium-test',basePlanId:'one'},
    3:{productId:'premium-test',basePlanId:'three'},
    6:{productId:'premium-test',basePlanId:'six'},
    12:{productId:'premium-test',basePlanId:'year'},
  },
};
function setup({ months=3, mutate=()=>{}, override={}, fail=false }={}) {
  const calls=[];
  const line={
    productId:config.plans[months].productId, offerDetails:{basePlanId:config.plans[months].basePlanId},
    latestSuccessfulOrderId:'GPA.1234-5678-9012-34567', expiryTime:new Date(end).toISOString(),
    autoRenewingPlan:{autoRenewEnabled:true},
  };
  const purchase={
    kind:'androidpublisher#subscriptionPurchaseV2', testPurchase:{},
    externalAccountIdentifiers:{obfuscatedExternalAccountId:obfuscate(accountId,key)},
    subscriptionState:'SUBSCRIPTION_STATE_ACTIVE', startTime:new Date(start).toISOString(),
    acknowledgementState:'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED', lineItems:[line],
  };
  mutate({purchase,line});
  const publisher={purchases:{subscriptionsv2:{get:async args=>{
    calls.push(args);
    if(fail) throw new Error('private credential '+purchaseToken);
    return {data:purchase};
  }}}};
  return {calls,run:()=>inspect({publisher,config,accountId,purchaseToken,now,...override})};
}
test('obfuscated account ID is deterministic, scoped to secret and account, and 64 hex characters',()=>{
  const id=obfuscate(accountId,key);
  assert.match(id,/^[a-f0-9]{64}$/); assert.equal(id,obfuscate(accountId,key));
  assert.notEqual(id,obfuscate('account-b',key));
  assert.notEqual(id,obfuscate(accountId,Buffer.alloc(32,8)));
  assert.throws(()=>obfuscate(accountId,Buffer.alloc(8)),{code:'INVALID_ACCOUNT_BINDING'});
});
test('all four recurring test plans produce account-bound candidates with no raw token',async()=>{
  for(const months of [1,3,6,12]){
    const {run,calls}=setup({months}); const result=await run();
    assert.equal(result.eligible,true); assert.equal(result.record.months,months);
    assert.deepEqual(calls,[{packageName:'com.dietear.app',token:purchaseToken}]);
    assert.match(result.purchaseRef.tokenHash,/^[a-f0-9]{64}$/);
    assert.equal(JSON.stringify(result).includes(purchaseToken),false);
    assert.equal(accessFor({accountId,records:[result.record],now}),true);
    assert.equal(accessFor({accountId:'other',records:[result.record],now}),false);
  }
});
test('no SDK lookup with disabled, live, wrong package or invalid catalog/account/token',async()=>{
  for(const [override,code] of [
    [{config:{...config,enabled:false}},'PLAY_VERIFICATION_DISABLED'],
    [{config:{...config,environment:'live'}},'PLAY_VERIFICATION_DISABLED'],
    [{config:{...config,packageName:'com.other.app'}},'INVALID_PLAY_PACKAGE'],
    [{config:{...config,accountBindingKey:Buffer.alloc(8)}},'INVALID_ACCOUNT_BINDING'],
    [{config:{...config,plans:{1:config.plans[1]}}},'INVALID_PLAY_CATALOG'],
    [{config:{...config,plans:{...config.plans,3:config.plans[1]}}},'INVALID_PLAY_CATALOG'],
    [{purchaseToken:'invalid\nvalue'},'INVALID_PURCHASE_TOKEN'],
    [{accountId:''},'INVALID_ACCOUNT_BINDING'],
  ]){
    const {run,calls}=setup({override});await assert.rejects(run,{code});assert.equal(calls.length,0);
  }
});
test('reject real purchases, absent test marker and purchases belonging to another account',async()=>{
  for(const [mutate,reason] of [
    [({purchase})=>{delete purchase.testPurchase;},'NOT_VERIFIED_TEST_PURCHASE'],
    [({purchase})=>{purchase.testPurchase=null;},'NOT_VERIFIED_TEST_PURCHASE'],
    [({purchase})=>{purchase.testPurchase=[];},'NOT_VERIFIED_TEST_PURCHASE'],
    [({purchase})=>{purchase.externalAccountIdentifiers={};},'PURCHASE_ACCOUNT_MISMATCH'],
    [({purchase})=>{purchase.externalAccountIdentifiers.obfuscatedExternalAccountId=obfuscate('other',key);},'PURCHASE_ACCOUNT_MISMATCH'],
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason});
});
test('grant no candidate for pending, paused, hold, expired or unknown states',async()=>{
  for(const state of ['PENDING','PAUSED','ON_HOLD','EXPIRED','PENDING_PURCHASE_CANCELED','UNSPECIFIED']){
    const result=await setup({mutate:({purchase})=>{purchase.subscriptionState='SUBSCRIPTION_STATE_'+state;}}).run();
    assert.deepEqual(result,{eligible:false,reason:'INACTIVE_SUBSCRIPTION'});
  }
});
test('grace period retains access until the verified expiry; cancellation retains remaining time',async()=>{
  const grace=await setup({mutate:({purchase})=>{purchase.subscriptionState='SUBSCRIPTION_STATE_IN_GRACE_PERIOD';}}).run();
  assert.equal(grace.eligible,true);assert.equal(grace.inGracePeriod,true);
  for(const reason of ['userInitiatedCancellation','developerInitiatedCancellation','systemInitiatedCancellation']){
    const result=await setup({mutate:({purchase,line})=>{
      purchase.subscriptionState='SUBSCRIPTION_STATE_CANCELED';
      purchase.canceledStateContext={[reason]:{}};line.autoRenewingPlan.autoRenewEnabled=false;
    }}).run();
    assert.equal(result.record.status,'cancelled');
    assert.equal(accessFor({accountId,records:[result.record],now}),true);
    assert.equal(accessFor({accountId,records:[result.record],now:end}),false);
  }
});
test('do not accept inconsistent renewal status or cancellation due to replacement',async()=>{
  const result=await setup({mutate:({purchase,line})=>{
    purchase.subscriptionState='SUBSCRIPTION_STATE_CANCELED';
    purchase.canceledStateContext={replacementCancellation:{}};line.autoRenewingPlan.autoRenewEnabled=false;
  }}).run();
  assert.deepEqual(result,{eligible:false,reason:'UNVERIFIED_RENEWAL_STATE'});
  assert.equal((await setup({mutate:({line})=>{line.autoRenewingPlan.autoRenewEnabled=false;}}).run()).eligible,false);
});
test('match catalog base plan and latest successful order, reject unsupported offers and multiple items',async()=>{
  for(const mutate of [
    ({line})=>{line.productId='other';},
    ({line})=>{line.offerDetails.basePlanId='unknown';},
    ({line})=>{line.offerDetails.offerId='trial';},
    ({line})=>{line.offerPhase={freeTrial:{}};},
    ({line})=>{delete line.latestSuccessfulOrderId;},
    ({line})=>{line.prepaidPlan={};},
    ({line})=>{line.autoRenewingPlan.installmentDetails={};},
    ({purchase,line})=>{purchase.lineItems.push(line);},
    ({line})=>{line.deferredItemReplacement={};},
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason:'UNVERIFIED_PLAY_PLAN'});
});
test('time boundaries, malformed/calendar dates, and fractional expiry are conservative',async()=>{
  for(const mutate of [
    ({line})=>{line.expiryTime=new Date(now).toISOString();},
    ({purchase})=>{purchase.startTime=new Date(now+1).toISOString();},
    ({purchase})=>{purchase.startTime='2023-02-31T12:00:00Z';},
    ({line})=>{line.expiryTime='not-a-date';},
  ]) assert.deepEqual(await setup({mutate}).run(),{eligible:false,reason:'OUTSIDE_PAID_PERIOD'});
  const next=await setup({mutate:({line})=>{line.expiryTime=new Date(end).toISOString().replace('Z','123456Z');}}).run();
  assert.equal(next.record.expiresAt,end);
});
test('restoring the same owned token yields same reference; linked replacement needs reconciliation',async()=>{
  const a=await setup().run(),b=await setup().run();
  assert.equal(a.purchaseRef.tokenHash,b.purchaseRef.tokenHash);
  assert.deepEqual(a.record,b.record);
  const linked=await setup({mutate:({purchase})=>{purchase.linkedPurchaseToken='older-token';}}).run();
  assert.deepEqual(linked,{eligible:false,reason:'LINKED_PURCHASE_REQUIRES_RECONCILIATION'});
});
test('pending acknowledgement never grants, and SDK failures are sanitized',async()=>{
  const pending=await setup({mutate:({purchase})=>{purchase.acknowledgementState='ACKNOWLEDGEMENT_STATE_PENDING';}}).run();
  assert.equal(pending.eligible,false);assert.equal(pending.reason,'ACKNOWLEDGEMENT_REQUIRED');
  assert.equal(JSON.stringify(pending).includes(purchaseToken),false);
  assert.deepEqual(await setup({mutate:({purchase})=>{delete purchase.acknowledgementState;}}).run(),
    {eligible:false,reason:'UNVERIFIED_ACKNOWLEDGEMENT'});
  await assert.rejects(setup({fail:true}).run(),{code:'PLAY_PROVIDER_UNAVAILABLE',message:'PLAY_PROVIDER_UNAVAILABLE'});
});
