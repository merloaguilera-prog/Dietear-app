import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { receiveStripeSandboxWebhook as receive } from '../lib/premium/stripe-inbox.mjs';
import { openLocalStripeInbox } from '../lib/premium/local-stripe-inbox.mjs';

const now = 1700000000000;
const secret = 'whsec_local_fixture';
const baseEvent = {
  id: 'evt_local1', object: 'event', created: now / 1000, livemode: false,
  type: 'customer.subscription.updated',
  data: { object: { id: 'sub_local1', object: 'subscription', livemode: false,
    metadata: { privateNote: 'must-not-be-persisted' } } },
};
function input(event = baseEvent, overrides = {}) {
  const raw = Buffer.from(JSON.stringify(event));
  const signature = createHmac('sha256', secret).update(now / 1000 + '.').update(raw).digest('hex');
  return { enabled: true, environment: 'sandbox', raw, header: 't=' + now / 1000 + ',v1=' + signature,
    secret, now, ...overrides };
}
function tempfile(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dietear-stripe-inbox-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, 'sandbox.sqlite');
}

test('persist only verified event references; duplicate survives close/reopen', async t => {
  const file = tempfile(t);
  let db = openLocalStripeInbox(file);
  try {
    assert.deepEqual(await receive(input(baseEvent, { store: db })), { status: 'queued' });
    assert.deepEqual(db.listReferences(), [{
      event_id: baseEvent.id, event_type: baseEvent.type, object_id: 'sub_local1',
      created_at_seconds: now / 1000, received_at_ms: now,
    }]);
  } finally { db.close(); }
  db = openLocalStripeInbox(file);
  try {
    assert.deepEqual(await receive(input(baseEvent, { store: db, now: now + 1000 })), { status: 'duplicate' });
    assert.equal(db.listReferences().length, 1);
    assert.equal(db.listReferences()[0].received_at_ms, now);
  } finally { db.close(); }
});

test('same ID is inserted once across independent SQLite connections', async t => {
  const file = tempfile(t);
  const a = openLocalStripeInbox(file);
  const b = openLocalStripeInbox(file);
  try {
    const results = await Promise.all([receive(input(baseEvent, { store: a })), receive(input(baseEvent, { store: b }))]);
    assert.deepEqual(results.map(r => r.status).sort(), ['duplicate', 'queued']);
    assert.equal(a.listReferences().length, 1);
    assert.equal(b.listReferences().length, 1);
  } finally { b.close(); a.close(); }
});

test('different immutable reference with same event ID is rejected, not overwritten', async t => {
  const db = openLocalStripeInbox(tempfile(t));
  try {
    await receive(input(baseEvent, { store: db }));
    const conflicting = { ...baseEvent, data: { object: { id: 'sub_other', object: 'subscription', livemode: false } } };
    await assert.rejects(receive(input(conflicting, { store: db })), { code: 'EVENT_ID_CONFLICT' });
    assert.equal(db.listReferences()[0].object_id, 'sub_local1');
  } finally { db.close(); }
});

test('distinct events on the same subscription and out-of-order delivery are retained', async t => {
  const db = openLocalStripeInbox(tempfile(t));
  try {
    await receive(input(baseEvent, { store: db }));
    const older = { ...baseEvent, id: 'evt_local2', created: baseEvent.created - 30 };
    const sameSecond = { ...baseEvent, id: 'evt_local3' };
    await receive(input(older, { store: db }));
    await receive(input(sameSecond, { store: db }));
    assert.equal(db.listReferences().length, 3);
    assert.deepEqual(db.listReferences().map(r => r.event_id), ['evt_local1', 'evt_local2', 'evt_local3']);
  } finally { db.close(); }
});

test('invalid signatures, live events, disabled mode, and other accounts never enqueue', async () => {
  let writes = 0;
  const store = { enqueue() { ++writes; return 'queued'; } };
  const scenarios = [
    [input(baseEvent, { store, header: 't=1700000000,v1=00' }), 'INVALID_WEBHOOK'],
    [input({ ...baseEvent, livemode: true }, { store }), 'INVALID_WEBHOOK'],
    [input(baseEvent, { store, enabled: false }), 'WEBHOOK_DISABLED'],
    [input(baseEvent, { store, environment: 'live' }), 'WEBHOOK_DISABLED'],
    [input({ ...baseEvent, account: 'acct_other' }, { store }), 'UNSUPPORTED_ACCOUNT'],
    [input({ ...baseEvent, context: 'other' }, { store }), 'UNSUPPORTED_ACCOUNT'],
    [input({ ...baseEvent, id: 'evt_bad$id' }, { store }), 'INVALID_EVENT'],
    [input({ ...baseEvent, created: -1 }, { store }), 'INVALID_EVENT'],
    [input({ ...baseEvent, data: { object: { id: 'in_other', object: 'invoice' } } }, { store }), 'INVALID_EVENT'],
    [input({ ...baseEvent, data: { object: { id: 'sub_live', object: 'subscription', livemode: true } } }, { store }), 'INVALID_EVENT'],
  ];
  for (const [args, code] of scenarios) await assert.rejects(receive(args), { code });
  assert.equal(writes, 0);
});

test('recognized lifecycle and risk events queue references; unrelated valid events are ignored', async t => {
  const db = openLocalStripeInbox(tempfile(t));
  try {
    const eventTypes = [
      ['checkout.session.completed', 'checkout.session', 'cs_test_fixture'],
      ['checkout.session.async_payment_succeeded', 'checkout.session', 'cs_test_fixture'],
      ['checkout.session.async_payment_failed', 'checkout.session', 'cs_test_fixture'],
      ['customer.subscription.deleted', 'subscription', 'sub_fixture'],
      ['customer.subscription.paused', 'subscription', 'sub_fixture'],
      ['customer.subscription.resumed', 'subscription', 'sub_fixture'],
      ['invoice.paid', 'invoice', 'in_fixture'],
      ['invoice.payment_failed', 'invoice', 'in_fixture'],
      ['charge.refunded', 'charge', 'ch_fixture'],
      ['charge.dispute.created', 'dispute', 'dp_fixture'],
      ['charge.dispute.closed', 'dispute', 'dp_fixture'],
      ['radar.early_fraud_warning.created', 'radar.early_fraud_warning', 'issfr_fixture'],
    ];
    for (const [i, [type, object, id]] of eventTypes.entries()) {
      const evt = { ...baseEvent, id: 'evt_test' + i, type, data: { object: { object, id } } };
      assert.deepEqual(await receive(input(evt, { store: db })), { status: 'queued' });
    }
    const ignored = { ...baseEvent, id: 'evt_ignored', type: 'customer.created' };
    assert.deepEqual(await receive(input(ignored, { store: db })), { status: 'ignored' });
    assert.equal(db.listReferences().length, eventTypes.length);
  } finally { db.close(); }
});

test('no successful acknowledgement on failed, missing, or invalid persistence', async () => {
  for (const store of [undefined, { enqueue() { throw new Error('private database details'); } }, { enqueue() { return undefined; } }]) {
    await assert.rejects(receive(input(baseEvent, { store })), { code: 'INBOX_UNAVAILABLE', message: 'INBOX_UNAVAILABLE' });
  }
});
test('a failed transaction can be retried after reconnecting', async t => {
  const file = tempfile(t);
  const db = openLocalStripeInbox(file);
  db.close();
  await assert.rejects(receive(input(baseEvent, { store: db })), { code: 'INBOX_UNAVAILABLE' });
  const reopened = openLocalStripeInbox(file);
  try {
    assert.deepEqual(await receive(input(baseEvent, { store: reopened })), { status: 'queued' });
    assert.equal(reopened.listReferences().length, 1);
  } finally { reopened.close(); }
});
test('local reference store refuses in-memory persistence', () => {
  assert.throws(() => openLocalStripeInbox(':memory:'), { message: 'LOCAL_SANDBOX_ONLY' });
});
