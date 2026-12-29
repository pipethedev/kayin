export interface FieldDef {
	key: string;
	label: string;
	type?: 'text' | 'textarea' | 'markdown' | 'select' | 'color' | 'image' | 'url' | 'date';
	options?: { value: string; label: string }[];
	hint?: string;
	/** Spans the full width of the form grid. */
	wide?: boolean;
}

/** POSTs to a form action on /admin and returns its data, or throws its message. */
export async function callAction<T>(action: string, body: FormData, path = '/admin'): Promise<T> {
	const { deserialize } = await import('$app/forms');
	const response = await fetch(`${path}?/${action}`, {
		method: 'POST',
		body,
		headers: { 'x-sveltekit-action': 'true' }
	});
	const result = deserialize(await response.text());
	if (result.type === 'success') return result.data as T;
	if (result.type === 'failure') {
		throw new Error(String(result.data?.message ?? 'Something went wrong.'));
	}
	if (result.type === 'redirect') {
		window.location.href = result.location;
		throw new Error('Signed out.');
	}
	throw new Error('Something went wrong.');
}
