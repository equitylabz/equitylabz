/** Classroom arithmetic only; undefined for a non-positive earnings basis. */
export function priceEarnings(price: number, eps: number) {
  return Number.isFinite(price) && Number.isFinite(eps) && price >= 0 && eps > 0
    ? price / eps
    : undefined;
}
export function equityMarketCap(price: number, shares: number) {
  return price * shares;
}
export function frankedExample(profit: number, taxRate: number) {
  const tax = profit * taxRate;
  return { profit, tax, cash: profit - tax, credit: tax };
}
export const FRANKING_EXAMPLE = frankedExample(100, 0.3);
export const PE_EXAMPLE = priceEarnings(45, 3) ?? 0;
