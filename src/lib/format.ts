const compact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });

/** ₦13.8M */
export const naira = (n: number) => '₦' + compact.format(n);
/** ₦13,800,000 */
export const nairaFull = (n: number) => '₦' + whole.format(n);
export const times = (n: number) => (n >= 10 ? n.toFixed(0) : n.toFixed(1)) + '×';

/** What a regular monthly amount grows to, compounding monthly. */
export function monthlyFuture(monthly: number, years: number, ratePercent: number): number {
	const r = ratePercent / 100 / 12;
	const n = years * 12;
	return r === 0 ? monthly * n : monthly * ((Math.pow(1 + r, n) - 1) / r);
}
