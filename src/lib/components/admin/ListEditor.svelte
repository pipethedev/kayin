<script lang="ts" generics="T extends object | string">
	import Field from './Field.svelte';
	import type { FieldDef } from './fields.ts';

	let {
		items = $bindable(),
		fields,
		blank,
		noun,
		title,
		fold = false,
		newest = false
	}: {
		items: T[];
		/** Omit for a plain list of strings. */
		fields?: FieldDef[];
		blank: () => T;
		noun: string;
		title?: (item: T) => string;
		/** Collapse each item to its title; one is open at a time. */
		fold?: boolean;
		/** Add new items at the top instead of the bottom. */
		newest?: boolean;
	} = $props();

	let open = $state<number | null>(null);

	function add() {
		if (newest) {
			items = [blank(), ...items];
			open = 0;
		} else {
			items = [...items, blank()];
			open = items.length - 1;
		}
	}

	const plain: FieldDef = { key: 'value', label: '', type: 'textarea' };

	function move(index: number, by: number) {
		const to = index + by;
		if (to < 0 || to >= items.length) return;
		const next = [...items];
		[next[index], next[to]] = [next[to], next[index]];
		items = next;
		if (open === index) open = to;
		else if (open === to) open = index;
	}

	function remove(index: number) {
		items = items.filter((_, i) => i !== index);
		open = null;
	}

	const tool =
		'grid size-9 place-items-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-30';
</script>

<ul class="space-y-3">
	{#each items as item, i (i)}
		<li class="rounded-2xl border border-line bg-sheet/60 p-4 sm:p-5">
			<div class="flex items-center justify-between gap-3" class:mb-3={!fold || open === i}>
				{#if fold}
					<button type="button" class="min-w-0 flex-1 truncate text-left text-sm font-medium text-ink" aria-expanded={open === i} onclick={() => (open = open === i ? null : i)}>
						<span class="mr-1.5 inline-block w-3 text-muted">{open === i ? '−' : '+'}</span>
						{title && typeof item !== 'string' ? title(item) || `New ${noun}` : ''}
					</button>
				{:else}
					<p class="min-w-0 truncate text-sm font-medium">
						<span class="tabular mr-1.5 font-mono text-xs text-muted">
							{String(i + 1).padStart(2, '0')}
						</span>
						{title && typeof item !== 'string' ? title(item) || `New ${noun}` : ''}
					</p>
				{/if}
				<div class="flex shrink-0 items-center">
					<button type="button" class={tool} disabled={i === 0} onclick={() => move(i, -1)} aria-label="Move up">
						<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3m0 0L4 7m4-4 4 4" /></svg>
					</button>
					<button type="button" class={tool} disabled={i === items.length - 1} onclick={() => move(i, 1)} aria-label="Move down">
						<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v10m0 0 4-4m-4 4L4 9" /></svg>
					</button>
					<button type="button" class={tool} onclick={() => remove(i)} aria-label="Remove {noun}">
						<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m4 4 8 8m0-8-8 8" /></svg>
					</button>
				</div>
			</div>

			{#if fold && open !== i}
				<!-- folded -->
			{:else if fields}
				<div class="grid gap-4 sm:grid-cols-2">
					{#each fields as field (field.key)}
						<Field {field} bind:value={(items[i] as unknown as Record<string, string>)[field.key]} />
					{/each}
				</div>
			{:else}
				<Field field={plain} bind:value={items[i] as unknown as string} />
			{/if}
		</li>
	{/each}
</ul>

<button
	type="button"
	onclick={add}
	class="press mt-3 inline-flex h-10 items-center gap-2 rounded-full border border-dashed border-ink/25 px-4 text-sm font-medium text-soft hover:border-ink/50 hover:text-ink"
>
	<svg viewBox="0 0 12 12" class="size-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 1v10M1 6h10" /></svg>
	Add {noun}
</button>
