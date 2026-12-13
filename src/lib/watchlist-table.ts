/** Dollar change implied by a closing price and its percentage change from the previous close. */
export function dollarChange(price: number, changePercent: number): number {
  const previous = price / (1 + changePercent / 100);
  return Number.isFinite(previous) ? price - previous : 0;
}
