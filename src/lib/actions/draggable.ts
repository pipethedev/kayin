/**
 * Pick-up-and-throw dragging for stickers.
 *
 * Track phase: the element follows the pointer 1:1 (direct transform writes, no easing).
 * Release phase: it glides on the velocity it left the finger with, then settles.
 * Tilt and lift are springs, so they stay interruptible if it is caught mid-flight.
 */

export interface DraggableOptions {
	/** Resting rotation in degrees. */
	rotate?: number;
}

let topZ = 10;

const STIFFNESS = 220;
const DAMPING = 20;
const FRICTION = 4.2; // higher stops a throw sooner
const EDGE_PULL = 90; // spring that brings a sticker back onto the page
const MAX_TILT = 14;

export function draggable(node: HTMLElement, options: DraggableOptions = {}) {
	let rest = options.rotate ?? 0;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

	// position (px offset from the CSS-placed home)
	let x = 0;
	let y = 0;
	let vx = 0;
	let vy = 0;

	// springs
	let tilt = 0;
	let tiltV = 0;
	let lift = 0; // 0 resting, 1 picked up
	let liftV = 0;

	let dragging = false;
	let homing = false;
	let pointerId: number | null = null;
	let lastX = 0;
	let lastY = 0;
	let lastT = 0;
	let frame = 0;
	let prev = 0;

	node.style.touchAction = 'none';
	node.style.cursor = 'grab';
	node.style.userSelect = 'none';
	node.style.willChange = 'transform';
	render();

	function render() {
		const scale = 1 + lift * 0.05;
		node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(rest + tilt).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
		node.style.setProperty('--lift', lift.toFixed(3));
	}

	/** How far off the page the element sits on each axis (0 when on it). Stickers roam the whole page. */
	function overflow() {
		const p = document.documentElement.getBoundingClientRect();
		const r = node.getBoundingClientRect();
		const pad = 8;
		let ox = 0;
		let oy = 0;
		if (r.left < p.left + pad) ox = r.left - (p.left + pad);
		else if (r.right > p.right - pad) ox = r.right - (p.right - pad);
		if (r.top < p.top + pad) oy = r.top - (p.top + pad);
		else if (r.bottom > p.bottom - pad) oy = r.bottom - (p.bottom - pad);
		return { ox, oy };
	}

	function tick(now: number) {
		const dt = Math.min((now - prev) / 1000, 1 / 30);
		prev = now;

		const liftTarget = dragging ? 1 : 0;
		liftV += ((liftTarget - lift) * STIFFNESS - liftV * DAMPING) * dt;
		lift += liftV * dt;

		// tilt leans into the direction of travel, like paper dragging behind a finger
		const tiltTarget = Math.max(-MAX_TILT, Math.min(MAX_TILT, vx * 0.012));
		tiltV += ((tiltTarget - tilt) * STIFFNESS - tiltV * DAMPING) * dt;
		tilt += tiltV * dt;

		if (!dragging) {
			if (homing) {
				vx += (-x * 120 - vx * 16) * dt;
				vy += (-y * 120 - vy * 16) * dt;
			} else {
				const { ox, oy } = overflow();
				vx += (-ox * EDGE_PULL - vx * (ox ? 14 : FRICTION)) * dt;
				vy += (-oy * EDGE_PULL - vy * (oy ? 14 : FRICTION)) * dt;
			}
			x += vx * dt;
			y += vy * dt;
		} else {
			// bleed velocity while held still so tilt relaxes under a paused finger
			vx *= 1 - Math.min(1, dt * 10);
			vy *= 1 - Math.min(1, dt * 10);
		}

		render();

		const moving =
			dragging ||
			Math.abs(vx) + Math.abs(vy) > 4 ||
			Math.abs(tilt) > 0.05 ||
			Math.abs(tiltV) > 0.5 ||
			Math.abs(lift - liftTarget) > 0.004 ||
			(homing && Math.abs(x) + Math.abs(y) > 0.5);

		if (moving) {
			frame = requestAnimationFrame(tick);
		} else {
			frame = 0;
			if (homing) {
				x = 0;
				y = 0;
				homing = false;
			}
			vx = vy = tilt = tiltV = 0;
			lift = liftTarget;
			render();
		}
	}

	function wake() {
		if (frame) return;
		prev = performance.now();
		frame = requestAnimationFrame(tick);
	}

	function down(e: PointerEvent) {
		// one finger at a time, primary button only
		if (dragging || (e.pointerType === 'mouse' && e.button !== 0)) return;
		dragging = true;
		homing = false;
		pointerId = e.pointerId;
		node.setPointerCapture(e.pointerId);
		node.style.zIndex = String(++topZ);
		node.style.cursor = 'grabbing';
		node.dataset.dragging = '';
		lastX = e.clientX;
		lastY = e.clientY;
		lastT = e.timeStamp;
		vx = vy = 0;
		wake();
	}

	function move(e: PointerEvent) {
		if (!dragging || e.pointerId !== pointerId) return;
		const dx = e.clientX - lastX;
		const dy = e.clientY - lastY;
		const dt = Math.max(1, e.timeStamp - lastT) / 1000;
		x += dx;
		y += dy;
		// smoothed velocity in px/s
		vx = vx * 0.6 + (dx / dt) * 0.4;
		vy = vy * 0.6 + (dy / dt) * 0.4;
		lastX = e.clientX;
		lastY = e.clientY;
		lastT = e.timeStamp;
		render();
	}

	function up(e: PointerEvent) {
		if (!dragging || e.pointerId !== pointerId) return;
		dragging = false;
		pointerId = null;
		node.style.cursor = 'grab';
		delete node.dataset.dragging;
		if (reduced.matches) vx = vy = 0;
		else {
			vx = Math.max(-2400, Math.min(2400, vx));
			vy = Math.max(-2400, Math.min(2400, vy));
		}
		wake();
	}

	function key(e: KeyboardEvent) {
		const step = e.shiftKey ? 40 : 12;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, -step],
			ArrowDown: [0, step]
		};
		const delta = moves[e.key];
		if (!delta) return;
		e.preventDefault();
		// keyboard moves are instant: no animation on key-driven actions
		x += delta[0];
		y += delta[1];
		render();
	}

	function tidy() {
		if (reduced.matches) {
			x = y = vx = vy = 0;
			render();
			return;
		}
		homing = true;
		wake();
	}

	node.addEventListener('pointerdown', down);
	node.addEventListener('pointermove', move);
	node.addEventListener('pointerup', up);
	node.addEventListener('pointercancel', up);
	node.addEventListener('keydown', key);
	node.addEventListener('tidy', tidy);

	return {
		update(next: DraggableOptions) {
			rest = next.rotate ?? 0;
			render();
		},
		destroy() {
			cancelAnimationFrame(frame);
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerup', up);
			node.removeEventListener('pointercancel', up);
			node.removeEventListener('keydown', key);
			node.removeEventListener('tidy', tidy);
		}
	};
}
