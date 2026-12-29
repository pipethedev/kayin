<script lang="ts">
	import { callAction, type FieldDef } from './fields.ts';

	let { field, value = $bindable() }: { field: FieldDef; value: string } = $props();

	let uploading = $state(false);
	let error = $state('');

	async function upload(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		uploading = true;
		error = '';
		try {
			const body = new FormData();
			body.set('file', file);
			value = (await callAction<{ url: string }>('upload', body)).url;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Upload failed.';
		} finally {
			uploading = false;
			input.value = '';
		}
	}

	// 16px inputs so iOS does not zoom the page on focus
	const control =
		'w-full rounded-xl border border-line bg-sheet px-3.5 text-base text-ink outline-none placeholder:text-muted focus:border-ink';
</script>

<label class="block {field.wide || field.type === 'textarea' || field.type === 'markdown' || field.type === 'image' ? 'sm:col-span-2' : ''}">
	<span class="mb-1.5 block text-sm text-soft">{field.label}</span>

	{#if field.type === 'textarea'}
		<textarea bind:value rows="3" class="{control} resize-y py-2.5 leading-normal"></textarea>
	{:else if field.type === 'markdown'}
		<textarea bind:value rows="18" spellcheck="true" class="{control} resize-y py-3 font-mono text-[0.95rem] leading-[1.6]"></textarea>
	{:else if field.type === 'date'}
		<input type="date" bind:value class="{control} h-11" />
	{:else if field.type === 'select'}
		<select bind:value class="{control} h-11 appearance-none">
			{#each field.options ?? [] as option (option.value)}
				<option value={option.value}>{option.label}</option>
			{/each}
		</select>
	{:else if field.type === 'color'}
		<span class="flex items-center gap-3">
			<input
				type="color"
				bind:value
				class="size-11 shrink-0 cursor-pointer rounded-xl border border-line bg-sheet p-1"
			/>
			<input type="text" bind:value class="{control} h-11 font-mono" />
		</span>
	{:else if field.type === 'image'}
		<span class="flex items-center gap-4">
			<span
				class="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-sheet text-xs text-muted"
			>
				{#if value}
					<img src={value} alt="" class="size-full object-cover" />
				{:else}
					None
				{/if}
			</span>
			<span class="flex flex-wrap items-center gap-2">
				<span
					class="press inline-flex h-10 cursor-pointer items-center rounded-full border border-line bg-sheet px-4 text-sm font-medium"
				>
					{uploading ? 'Uploading…' : value ? 'Replace' : 'Upload image'}
					<input type="file" accept="image/*" class="sr-only" onchange={upload} disabled={uploading} />
				</span>
				{#if value}
					<button
						type="button"
						class="h-10 px-2 text-sm text-muted hover:text-ink"
						onclick={(e) => {
							e.preventDefault();
							value = '';
						}}
					>
						Remove
					</button>
				{/if}
			</span>
		</span>
		{#if error}<span class="mt-1.5 block text-sm text-accent">{error}</span>{/if}
	{:else}
		<input
			type={field.type === 'url' ? 'url' : 'text'}
			bind:value
			placeholder={field.type === 'url' ? 'https://' : ''}
			class="{control} h-11"
		/>
	{/if}

	{#if field.hint}<span class="mt-1.5 block text-xs text-muted">{field.hint}</span>{/if}
</label>
