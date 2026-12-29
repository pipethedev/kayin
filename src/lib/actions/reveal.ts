/**
 * Fades an element in the first time it enters the viewport.
 * Pair with a `data-reveal` attribute; styles live in app.css.
 * Pass a delay in ms to stagger siblings.
 */
let observer: IntersectionObserver | undefined;

function getObserver() {
	observer ??= new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add('in');
				observer!.unobserve(entry.target);
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
	);
	return observer;
}

export function reveal(node: HTMLElement, delay = 0) {
	node.setAttribute('data-reveal', '');
	if (delay) node.style.setProperty('--d', `${delay}ms`);
	getObserver().observe(node);
	return {
		destroy() {
			observer?.unobserve(node);
		}
	};
}

/** Adds a `seen` class the first time the element is on screen, and nothing else. */
export function seen(node: Element) {
	const watcher = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				node.classList.add('seen');
				watcher.disconnect();
			}
		},
		{ rootMargin: '0px 0px -10% 0px' }
	);
	watcher.observe(node);
	return { destroy: () => watcher.disconnect() };
}
