export const LEGACY_EXPIRY_KEY = 'dietear-expiry-dates';
export const PANTRY_UNITS = ['g', 'kg', 'ml', 'l', 'ud'];
const units = {g: ['mass', 1], kg: ['mass', 1000], ml: ['volume', 1], l: ['volume', 1000], ud: ['count', 1]};
export const foodKey = value => String(value || '').trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
export const localDay = (date = new Date()) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
export function quantity(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== 'string' || !/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value.trim())) return null;
  const parsed = Number(value.trim().replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}
export function daysUntil(value, today = localDay()) {
  const timestamp = key => {
    if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN;
    const date = new Date(key + 'T12:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key ? date.getTime() : NaN;
  };
  const days = (timestamp(value) - timestamp(today)) / 86400000;
  return Number.isFinite(days) ? days : null;
}
export const newPantryId = () => globalThis.crypto?.randomUUID?.() || 'pantry-' + Date.now() + '-' + Math.random().toString(36).slice(2);
export function migratePantry(items, legacyDates = {}, makeId = newPantryId) {
  const ids = new Set();
  return (Array.isArray(items) ? items : []).filter(item => item && typeof item.name === 'string').map(item => {
    let id = typeof item.id === 'string' && item.id && !ids.has(item.id) ? item.id : makeId();
    ids.add(id);
    const legacy = legacyDates && typeof legacyDates === 'object' ? legacyDates[foodKey(item.name)] : '';
    return {...item, id, qty: ['string', 'number'].includes(typeof item.qty) ? item.qty : '',
      unit: PANTRY_UNITS.includes(String(item.unit || '').trim().toLowerCase()) ? String(item.unit).trim().toLowerCase() : '',
      expiryDate: Object.hasOwn(item, 'expiryDate') ? String(item.expiryDate || '') : typeof legacy === 'string' ? legacy : '',
      dateType: ['useBy', 'bestBefore'].includes(item.dateType) ? item.dateType : 'unknown',
      bestBeforeChecked: item.bestBeforeChecked === true};
  });
}
export function pantryStatus(item, today = localDay()) {
  if (quantity(item.qty) === 0) return {usable: false, label: 'Sin existencias', days: null};
  if (!item.expiryDate) return {usable: true, label: 'Sin fecha: revisa el envase', days: null};
  const days = daysUntil(item.expiryDate, today);
  if (days === null) return {usable: false, label: 'Revisa la fecha', days};
  if (!['useBy', 'bestBefore'].includes(item.dateType)) return {usable: false, label: 'Confirma el tipo de fecha', days};
  if (days < 0 && item.dateType === 'useBy') return {usable: false, label: 'Caducidad superada: no utilizar', days};
  if (days < 0 && item.bestBeforeChecked !== true) return {usable: false, label: 'Consumo preferente superado: revisar', days};
  if (days < 0) return {usable: true, label: 'Consumo preferente revisado por ti', days};
  return {usable: true, label: (item.dateType === 'useBy' ? 'Caducidad' : 'Consumo preferente') + ': ' + (days === 0 ? 'hoy' : days === 1 ? 'mañana' : 'en ' + days + ' días'), days};
}
export function availablePantry(items, today = localDay()) {
  return (Array.isArray(items) ? items : []).filter(item => pantryStatus(item, today).usable);
}
export function pantryUseFirst(items, today = localDay()) {
  return items.map((item, index) => ({item, index, status: pantryStatus(item, today)}))
    .filter(({status}) => status.usable && status.days !== null && status.days >= 0 && status.days <= 3)
    .sort((a, b) => a.status.days - b.status.days
      || Number(b.item.dateType === 'useBy') - Number(a.item.dateType === 'useBy')
      || a.index - b.index);
}
export function stockAmount(item) {
  const value = quantity(item.qty), unit = units[item.unit];
  return value !== null && unit ? {dimension: unit[0], value: value * unit[1], factor: unit[1]} : null;
}
const round = value => Math.round(value * 1e6) / 1e6;
// Keep required quantities intact. This view is recalculated when inventory or the day changes.
// Exact product names and compatible units prevent substitutions (e.g. milk vs lactose-free milk).
export function shoppingWithPantry(shopping, fridge, enabled = false, today = localDay()) {
  const stock = new Map();
  if (enabled) for (const item of availablePantry(fridge, today)) {
    const amount = stockAmount(item);
    if (!amount) continue;
    const key = foodKey(item.name) + '|' + amount.dimension;
    stock.set(key, (stock.get(key) || 0) + amount.value);
  }
  return shopping.map(item => {
    const required = stockAmount(item), key = required ? foodKey(item.name || item.text) + '|' + required.dimension : '';
    let used = 0;
    if (!item.review && required) {
      const requested = item.done ? (quantity(item.pantryReserved) || 0) * required.factor : required.value;
      used = Math.min(requested, stock.get(key) || 0);
      stock.set(key, Math.max(0, (stock.get(key) || 0) - used));
    }
    const qty = item.done && quantity(item.purchaseQty) !== null ? quantity(item.purchaseQty)
      : required ? round((required.value - used) / required.factor) : item.qty;
    const covered = !item.done && required !== null && required.value > 0 && qty === 0;
    const hasQuote = Object.hasOwn(item, 'priceForQty');
    const currentQuantity = quantity(qty), originalQuantity = quantity(item.qty);
    const quoteMatches = hasQuote
      ? quantity(item.priceForQty) === currentQuantity && String(item.priceForUnit || '') === String(item.unit || '')
      : originalQuantity === currentQuantity;
    return {...item, qty, requiredQty: item.qty, pantryUsed: required ? round(used / required.factor) : 0,
      covered, priceNeedsReview: !covered && !quoteMatches, inFridge: used > 0};
  });
}
export function shoppingQuantityLabel(item) {
  if (item.review) return (item.day || '') + ' · revisar ingredientes';
  const value = quantity(item.qty), amount = value === null ? 'Cantidad por revisar' : new Intl.NumberFormat('es-ES', {maximumFractionDigits: 6}).format(value) + ' ' + (item.unit || '');
  return item.covered ? 'Cubierto en casa · ' + item.pantryUsed + ' ' + item.unit : amount + (item.pantryUsed > 0 ? ' · descontados ' + item.pantryUsed + ' ' + item.unit + ' de tu nevera' : '') + (item.days?.length ? ' · ' + item.days.join(', ') : '');
}
