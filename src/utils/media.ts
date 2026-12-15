import type { MachineryItem } from '../types';

export function isStudioCutout(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/assets/catalog/') &&
    !/\/(field-|yard-|tractor-field-|tractor-tb-field)/.test(url)
  );
}

export function isPriceOnRequest(item: Pick<MachineryItem, 'priceBWP' | 'isPriceOnRequest'>): boolean {
  return Boolean(item.isPriceOnRequest) || !item.priceBWP || item.priceBWP <= 0;
}

export function formatMachineryPrice(
  item: Pick<MachineryItem, 'priceBWP' | 'isPriceOnRequest'>,
  fallback = 'Price on Request (BWP)'
): string {
  if (isPriceOnRequest(item)) return fallback;
  return `P ${item.priceBWP.toLocaleString('en-US')}`;
}
