export function price(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== 'string' || !/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(value.trim())) return null;
  const parsed = Number(value.trim().replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}
export function shoppingBudget(items, maximum) {
  let cents = 0, missing = 0, priced = 0;
  for (const item of items) {
    if (item.covered) continue;
    const value = item.priceNeedsReview ? null : price(item.estimatedPrice);
    if (value === null) missing++;
    else { cents += Math.round(value * 100); priced++; }
  }
  const budget = price(maximum), total = cents / 100;
  return {total, missing, priced, complete: missing === 0,
    budget, remaining: missing === 0 && budget !== null ? (Math.round(budget * 100) - cents) / 100 : null,
    overBudget: budget !== null && total > budget};
}
