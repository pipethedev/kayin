<script lang="ts">
	import { coinBurst } from '#lib/coins.ts';
	import { emptyTvm, solve, type TvmKey } from '#lib/tvm.ts';

	type Op = '+' | '-' | '*' | '/';

	interface Preset {
		label: string;
		keys: string[];
		note: (result: number) => string;
	}

	const naira = (n: number) =>
		'₦' + Math.abs(n).toLocaleString('en-NG', { maximumFractionDigits: 0 });

	const presets: Preset[] = [
		{
			label: '₦100k, left alone for 10 years',
			keys: ['1', '0', 'N', '1', '5', 'IY', '1', '0', '0', '0', '0', '0', 'NEG', 'PV', 'CPT', 'FV'],
			note: (r) => `${naira(r)}. you only ever put in ₦100,000.`
		},
		{
			label: '₦600k every year, for 10 years',
			keys: ['1', '0', 'N', '1', '5', 'IY', '0', 'PV', '6', '0', '0', '0', '0', '0', 'NEG', 'PMT', 'CPT', 'FV'],
			note: (r) => `${naira(r)}, from ₦6m of your own money.`
		},
		{
			label: 'same, but you started 10 years earlier',
			keys: ['2', '0', 'N', '1', '5', 'IY', '0', 'PV', '6', '0', '0', '0', '0', '0', 'NEG', 'PMT', 'CPT', 'FV'],
			note: (r) => `${naira(r)}. twice the money in, five times out. start early.`
		}
	];

	const tvmKeys: { id: TvmKey; label: string }[] = [
		{ id: 'N', label: 'N' },
		{ id: 'IY', label: 'I/Y' },
		{ id: 'PV', label: 'PV' },
		{ id: 'PMT', label: 'PMT' },
		{ id: 'FV', label: 'FV' }
	];

	const pad: { id: string; label: string; kind: 'num' | 'op' | 'cpt' | 'fn'; wide?: boolean }[] = [
		{ id: 'CPT', label: 'CPT', kind: 'cpt' },
		{ id: 'NEG', label: '+/−', kind: 'fn' },
		{ id: 'C', label: 'C', kind: 'fn' },
		{ id: '/', label: '÷', kind: 'op' },
		{ id: '7', label: '7', kind: 'num' },
		{ id: '8', label: '8', kind: 'num' },
		{ id: '9', label: '9', kind: 'num' },
		{ id: '*', label: '×', kind: 'op' },
		{ id: '4', label: '4', kind: 'num' },
		{ id: '5', label: '5', kind: 'num' },
		{ id: '6', label: '6', kind: 'num' },
		{ id: '-', label: '−', kind: 'op' },
		{ id: '1', label: '1', kind: 'num' },
		{ id: '2', label: '2', kind: 'num' },
		{ id: '3', label: '3', kind: 'num' },
		{ id: '+', label: '+', kind: 'op' },
		{ id: '0', label: '0', kind: 'num', wide: true },
		{ id: '.', label: '.', kind: 'num' },
		{ id: '=', label: '=', kind: 'op' }
	];

	// ---- machine state
	let entry = $state('0'); // what is being typed
	let value = $state(0); // what the display holds
	let typing = $state(false);
	let registers = $state(emptyTvm());
	let pending = $state<{ acc: number; op: Op } | null>(null);
	let armed = $state(false); // CPT pressed, waiting for a TVM key
	let indicator = $state('');
	let error = $state(false);

	// ---- presentation state
	let down = $state<string | null>(null);
	let running = $state<number | null>(null);
	let note = $state('');
	let run = 0;
	let glass = $state<HTMLElement>();

	const current = () => (typing ? Number(entry) : value);

	const shown = $derived.by(() => {
		if (error) return 'Error';
		if (typing) return entry;
		if (!Number.isFinite(value)) return 'Error';
		const abs = Math.abs(value);
		if (abs >= 1e10) return value.toExponential(4).replace('+', '');
		// up to ten digits on the glass, two decimals when there is room
		const whole = Math.trunc(abs).toString().length;
		return value.toFixed(Math.max(0, Math.min(2, 10 - whole)));
	});

	function apply(a: number, b: number, op: Op): number {
		if (op === '+') return a + b;
		if (op === '-') return a - b;
		if (op === '*') return a * b;
		return b === 0 ? NaN : a / b;
	}

	function settle(result: number) {
		value = result;
		typing = false;
		error = !Number.isFinite(result);
	}

	function press(id: string) {
		if (error && id !== 'C') return;

		if (/^[0-9]$/.test(id)) {
			if (!typing) {
				entry = id;
				typing = true;
			} else if (entry.replace(/[-.]/g, '').length < 10) {
				entry = entry === '0' ? id : entry + id;
			}
			indicator = '';
			armed = false;
			return;
		}

		switch (id) {
			case '.':
				if (!typing) {
					entry = '0.';
					typing = true;
				} else if (!entry.includes('.')) entry += '.';
				return;
			case 'NEG':
				if (typing) entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
				else value = -value;
				return;
			case 'C':
				// one press clears the glass; a second clears the registers too
				if (!typing && value === 0 && !pending) registers = emptyTvm();
				entry = '0';
				value = 0;
				typing = false;
				pending = null;
				armed = false;
				error = false;
				indicator = '';
				note = '';
				return;
			case 'CPT':
				armed = true;
				indicator = 'CPT';
				return;
			case '=':
				if (pending) {
					settle(apply(pending.acc, current(), pending.op));
					pending = null;
				} else settle(current());
				indicator = '';
				return;
			case '+':
			case '-':
			case '*':
			case '/': {
				const acc = pending ? apply(pending.acc, current(), pending.op) : current();
				settle(acc);
				pending = { acc, op: id };
				indicator = '';
				return;
			}
			case 'N':
			case 'IY':
			case 'PV':
			case 'PMT':
			case 'FV': {
				const label = tvmKeys.find((k) => k.id === id)!.label;
				if (armed) {
					const result = solve(id, registers);
					if (Number.isFinite(result)) registers[id] = result;
					settle(result);
					armed = false;
				} else {
					registers[id] = current();
					settle(current());
				}
				indicator = `${label} =`;
				return;
			}
		}
	}

	function tap(id: string) {
		// a real finger cancels any demo that is typing
		run += 1;
		running = null;
		note = '';
		press(id);
	}

	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	async function play(index: number) {
		const mine = ++run;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		running = index;
		note = '';
		registers = emptyTvm();
		press('C');
		for (const key of presets[index].keys) {
			if (mine !== run) return;
			if (reduced) {
				press(key);
				continue;
			}
			down = key;
			press(key);
			await wait(95);
			if (mine !== run) return;
			down = null;
			await wait(/^[0-9]$/.test(key) ? 55 : 190);
		}
		if (mine !== run) return;
		down = null;
		running = null;
		note = presets[index].note(value);
		if (glass) coinBurst(glass, 10);
	}

	function onkeydown(event: KeyboardEvent) {
		const map: Record<string, string> = { Enter: '=', Escape: 'C', Backspace: 'C', x: '*' };
		const id = map[event.key] ?? event.key;
		if (/^[0-9.+\-*/=]$/.test(id) || id === 'C') {
			event.preventDefault();
			tap(id);
		}
	}
</script>

<div class="grid max-w-[40rem] items-start gap-8 sm:grid-cols-[17rem_1fr] sm:gap-9">
	<!-- the calculator -->
	<div
		class="calc mx-auto w-[17rem] sm:mx-0"
		role="group"
		aria-label="Financial calculator"
		tabindex="-1"
		{onkeydown}
	>
		<div class="flex items-baseline justify-between px-1 pb-2.5">
			<span class="font-sans text-[10px] font-semibold tracking-[0.02em] text-white/85">
				OB <span class="font-normal text-white/50">II Plus</span>
			</span>
			<span class="font-mono text-[8px] tracking-[0.12em] text-white/35 uppercase">
				Professional
			</span>
		</div>

		<div class="glass" bind:this={glass} aria-live="polite" aria-atomic="true">
			<span class="indicator">{indicator}</span>
			<span class="digits">
				<span class="ghost" aria-hidden="true">8888888888</span>
				<span class="lit" class:text={error}>{shown}</span>
			</span>
		</div>

		<div class="mt-3.5 grid grid-cols-5 gap-1.5">
			{#each tvmKeys as key (key.id)}
				<button
					type="button"
					class="key tvm"
					class:down={down === key.id}
					onclick={() => tap(key.id)}
				>
					{key.label}
				</button>
			{/each}
		</div>

		<div class="mt-2.5 grid grid-cols-4 gap-1.5">
			{#each pad as key (key.id)}
				<button
					type="button"
					class="key {key.kind}"
					class:wide={key.wide}
					class:down={down === key.id}
					aria-label={key.id === 'NEG' ? 'Change sign' : key.id === 'C' ? 'Clear' : undefined}
					onclick={() => tap(key.id)}
				>
					{key.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- what to try -->
	<div>
		<p class="label">or do it properly</p>
		<p class="mt-2 text-ink">It works. Go on, press things.</p>
		<p class="mt-1">
			Or let me drive. Each of these keys in a little story about compounding at 15% a year.
		</p>

		<ul class="mt-4 -ml-2">
			{#each presets as preset, i (i)}
				<li>
					<button type="button" class="preset" class:on={running === i} onclick={() => play(i)}>
						<svg viewBox="0 0 10 10" class="size-2 shrink-0" fill="currentColor" aria-hidden="true">
							<path d="M2 1.2v7.600a.5.5 0 0 0 .76.43l6.200-3.800a.5.5 0 0 0 0-.86L2.760.77A.5.5 0 0 0 2 1.200Z" />
						</svg>
						{preset.label}
					</button>
				</li>
			{/each}
		</ul>

		<!-- fixed height so the note arriving never pushes the page -->
		<p class="note mt-3 min-h-[3.25rem] font-medium text-pen" class:show={note}>
			{#if note}
				<span aria-hidden="true">=&nbsp;</span>{#each note.split('₦') as piece, i (i)}{#if i}<span
							class="naira">₦</span
						>{/if}{piece}{/each}
			{/if}
		</p>
	</div>
</div>

<style>
	.calc {
		padding: 0.9rem 0.85rem 1rem;
		border-radius: 20px;
		background: linear-gradient(180deg, #34343a 0%, #232327 38%, #1b1b1e 100%);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.16),
			inset 0 -2px 0 rgb(0 0 0 / 0.5),
			inset 0 0 0 1px rgb(255 255 255 / 0.04),
			0 1px 2px rgb(0 0 0 / 0.25),
			0 18px 30px -14px rgb(0 0 0 / 0.45),
			0 40px 60px -30px rgb(0 0 0 / 0.3);
		outline: none;
		user-select: none;
	}

	.glass {
		position: relative;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		height: 3.6rem;
		padding: 0 0.7rem 0.55rem;
		border-radius: 8px;
		background: linear-gradient(180deg, #b9c4ad 0%, #c8d2bb 100%);
		box-shadow:
			inset 0 2px 5px rgb(0 0 0 / 0.35),
			inset 0 0 0 1px rgb(0 0 0 / 0.35),
			0 1px 0 rgb(255 255 255 / 0.08);
		color: #1d2417;
		overflow: hidden;
	}
	.indicator {
		position: absolute;
		top: 0.4rem;
		left: 0.7rem;
		font-family: var(--font-mono);
		font-size: 9px;
		letter-spacing: 0.06em;
		opacity: 0.75;
	}
	.digits {
		position: relative;
		margin-left: auto;
		font-family: var(--font-lcd);
		font-size: 1.5rem;
		line-height: 1;
		white-space: nowrap;
	}
	.ghost {
		opacity: 0.07;
	}
	.lit {
		position: absolute;
		right: 0;
		bottom: 0;
	}
	.lit.text {
		font-family: var(--font-mono);
		font-size: 1.1rem;
	}

	/* keys: a cap that sits on a darker base and sinks 2px when pressed */
	.key {
		position: relative;
		height: 2.15rem;
		border-radius: 7px;
		font-family: var(--font-sans);
		font-size: 12px;
		font-weight: 500;
		color: #f1f1f1;
		background: linear-gradient(180deg, #4c4c53, #3a3a40);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.18),
			0 2px 0 #121214,
			0 3px 3px rgb(0 0 0 / 0.35);
		transition:
			transform 80ms var(--ease-out),
			box-shadow 80ms var(--ease-out);
		touch-action: manipulation;
	}
	.key:active,
	.key.down {
		transform: translateY(2px);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.1),
			0 0 0 #121214,
			0 1px 1px rgb(0 0 0 / 0.3);
	}
	.key.wide {
		grid-column: span 2;
	}
	.key.tvm {
		height: 1.9rem;
		font-size: 10.5px;
		letter-spacing: 0.02em;
		color: #1b1b1e;
		background: linear-gradient(180deg, #f4f2ec, #d9d6cd);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.9),
			0 2px 0 #7d7a72,
			0 3px 3px rgb(0 0 0 / 0.35);
	}
	.key.tvm:active,
	.key.tvm.down {
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.6),
			0 0 0 #7d7a72,
			0 1px 1px rgb(0 0 0 / 0.3);
	}
	.key.op,
	.key.fn {
		background: linear-gradient(180deg, #2e2e33, #232327);
		color: #d6d6d6;
	}
	.key.cpt {
		color: #1b1b1e;
		font-size: 10.5px;
		letter-spacing: 0.02em;
		background: linear-gradient(180deg, #ffe76a, #f2cf3a);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.7),
			0 2px 0 #8a7310,
			0 3px 3px rgb(0 0 0 / 0.35);
	}
	.key.cpt:active,
	.key.cpt.down {
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.4),
			0 0 0 #8a7310,
			0 1px 1px rgb(0 0 0 / 0.3);
	}
	.key:focus-visible {
		outline: 2px solid #fff;
		outline-offset: 1px;
	}

	.preset {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		width: 100%;
		min-height: 2.25rem;
		padding: 0.3rem 0.5rem;
		border-radius: 8px;
		text-align: left;
		color: var(--color-ink);
		transition:
			background-color 150ms ease,
			transform 160ms var(--ease-out);
	}
	.preset svg {
		color: var(--color-faint);
		transition: color 150ms ease;
	}
	.preset.on {
		background: rgb(0 0 0 / 0.04);
	}
	.preset.on svg {
		color: var(--color-pen);
	}
	.preset:active {
		transform: scale(0.985);
	}
	@media (hover: hover) and (pointer: fine) {
		.preset:hover {
			background: rgb(0 0 0 / 0.04);
		}
		.preset:hover svg {
			color: var(--color-ink);
		}
	}

	/* the pen font has no naira sign, so borrow one */
	.naira {
		font-family: var(--font-sans);
	}

	.note {
		opacity: 0;
		transform: translateY(4px);
	}
	.note.show {
		opacity: 1;
		transform: none;
		transition:
			opacity 300ms var(--ease-out),
			transform 300ms var(--ease-out);
	}
	@media (prefers-reduced-motion: reduce) {
		.note,
		.note.show {
			transform: none;
		}
	}
</style>
