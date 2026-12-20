/**
 * Small formatting helpers shared by the results page and the OG image.
 * Kept as pure functions so they are easy to test.
 */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Formats a dollar amount with no cents, e.g. 1234.5 -> "$1,235". */
export function formatUSD(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatUSD expects a finite number, got ${amount}`);
  }
  return usd.format(amount);
}

/** Turns a monthly figure into an annual one. */
export function toAnnual(monthly: number): number {
  return monthly * 12;
}
