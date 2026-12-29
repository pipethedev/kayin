/**
 * "The gold is real." A short shower of coins from a point on screen.
 * Reserved for rare moments (finishing the gut check, a calculator story),
 * so it stays a treat. Skipped entirely for reduced motion.
 */
export function coinBurst(origin: Element, count = 14): void {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const box = origin.getBoundingClientRect();
	const startX = box.left + box.width / 2;
	const startY = box.top + box.height / 2;

	for (let i = 0; i < count; i++) {
		const coin = document.createElement('span');
		const size = 10 + Math.random() * 10;
		coin.style.cssText = `
			position: fixed; left: ${startX}px; top: ${startY}px; z-index: 80;
			width: ${size}px; height: ${size}px; margin: ${-size / 2}px; border-radius: 999px;
			pointer-events: none; will-change: transform, opacity;
			background: radial-gradient(circle at 35% 30%, #fff4c2, #f1cf63 45%, #c99a2a);
			box-shadow: 0 0 0 1px #a97c1c, 0 2px 4px rgb(0 0 0 / 0.25);`;
		document.body.appendChild(coin);

		// thrown up and out, then gravity takes over
		const dx = (Math.random() - 0.5) * 260;
		const up = 70 + Math.random() * 120;
		const fall = 220 + Math.random() * 160;
		const spin = (Math.random() - 0.5) * 900;

		coin
			.animate(
				[
					{ transform: 'translate(0, 0) rotate(0deg) scale(0.6)', opacity: 1 },
					{
						transform: `translate(${dx * 0.55}px, ${-up}px) rotate(${spin * 0.4}deg) scale(1)`,
						opacity: 1,
						offset: 0.35,
						easing: 'cubic-bezier(0.33, 0, 0.67, 0)'
					},
					{
						transform: `translate(${dx}px, ${fall}px) rotate(${spin}deg) scale(0.9)`,
						opacity: 0
					}
				],
				{
					duration: 1100 + Math.random() * 500,
					delay: i * 18,
					easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
					fill: 'both'
				}
			)
			.finished.finally(() => coin.remove());
	}
}
