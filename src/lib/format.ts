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

const usdCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Like formatUSD, but keeps cents under $100, so small bills don't all show as
 * "$0" or "$3". E.g. 3.456 -> "$3.46", 1234.5 -> "$1,235".
 */
export function formatCost(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatCost expects a finite number, got ${amount}`);
  }
  return Math.abs(amount) < 100 ? usdCents.format(amount) : usd.format(amount);
}
