import { createHmac, timingSafeEqual } from 'node:crypto';

// Verify the unmodified request bytes before parsing. No entitlement is granted here.
export function verifyStripeSandboxEvent(raw, header, secret, now = Date.now()) {
  if (!Buffer.isBuffer(raw) || raw.length > 1024 * 1024 ||
      typeof header !== 'string' || header.length > 8192 ||
      typeof secret !== 'string' || !secret.startsWith('whsec_') ||
      !Number.isSafeInteger(now)) throw new Error('Invalid webhook');
  const fields = header.split(',').map(part => part.trim().split('='));
  const timestamps = fields.filter(([k]) => k === 't');
  if (timestamps.length !== 1 || !/^\d{1,12}$/.test(timestamps[0][1] ?? '')) throw new Error('Invalid timestamp');
  const timestamp = timestamps[0][1];
  if (Math.abs(Math.floor(now / 1000) - Number(timestamp)) > 300) throw new Error('Expired signature');
  const expected = createHmac('sha256', secret).update(timestamp + '.').update(raw).digest();
  const valid = fields.some(([k,v]) => k === 'v1' && /^[a-f0-9]{64}$/i.test(v ?? '') &&
    timingSafeEqual(expected, Buffer.from(v, 'hex')));
  if (!valid) throw new Error('Invalid signature');
  const event = JSON.parse(raw.toString('utf8'));
  if (!event || event.livemode !== false || typeof event.id !== 'string' ||
      !event.id.startsWith('evt_') || typeof event.type !== 'string') throw new Error('Invalid sandbox event');
  return event;
}
