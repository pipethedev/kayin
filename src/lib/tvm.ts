/** Time-value-of-money maths, the way a financial calculator does it (payments at period end). */

export type TvmKey = 'N' | 'IY' | 'PV' | 'PMT' | 'FV';
export type Tvm = Record<TvmKey, number>;

export const emptyTvm = (): Tvm => ({ N: 0, IY: 0, PV: 0, PMT: 0, FV: 0 });

/** Net value of all cash flows at the end; zero when the five registers agree. */
function balance(n: number, i: number, pv: number, pmt: number, fv: number): number {
	if (i === 0) return pv + pmt * n + fv;
	const growth = Math.pow(1 + i, n);
	return pv * growth + (pmt * (growth - 1)) / i + fv;
}

/** Solves for one register from the other four. Returns NaN when there is no answer. */
export function solve(key: TvmKey, t: Tvm): number {
	const i = t.IY / 100;
	const n = t.N;
	const growth = Math.pow(1 + i, n);
	const annuity = i === 0 ? n : (growth - 1) / i;

	switch (key) {
		case 'FV':
			return -(t.PV * growth + t.PMT * annuity);
		case 'PV':
			return -(t.FV + t.PMT * annuity) / growth;
		case 'PMT':
			return annuity === 0 ? NaN : -(t.FV + t.PV * growth) / annuity;
		case 'N': {
			if (i === 0) return t.PMT === 0 ? NaN : -(t.PV + t.FV) / t.PMT;
			const ratio = (t.PMT - t.FV * i) / (t.PMT + t.PV * i);
			return ratio > 0 ? Math.log(ratio) / Math.log(1 + i) : NaN;
		}
		case 'IY': {
			// no closed form: bisect between -99% and 1000% a period
			let lo = -0.99;
			let hi = 10;
			let flo = balance(n, lo, t.PV, t.PMT, t.FV);
			const fhi = balance(n, hi, t.PV, t.PMT, t.FV);
			if (!Number.isFinite(flo) || !Number.isFinite(fhi) || flo * fhi > 0) return NaN;
			for (let step = 0; step < 200; step++) {
				const mid = (lo + hi) / 2;
				const fmid = balance(n, mid, t.PV, t.PMT, t.FV);
				if (flo * fmid <= 0) hi = mid;
				else {
					lo = mid;
					flo = fmid;
				}
			}
			return ((lo + hi) / 2) * 100;
		}
	}
}
