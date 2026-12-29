<script lang="ts">
	import { reveal } from '#lib/actions/reveal.ts';
	// a few fixed stars for the night version
	const stars = [
		[60, 122], [140, 148], [230, 116], [310, 160], [395, 130], [470, 112], [560, 144],
		[640, 120], [735, 152], [800, 108], [905, 140], [960, 114], [180, 176], [690, 180]
	];
</script>

<!--
	Sundown over the water: a skiff heading out, a lighthouse, marsh grass.
	Turns to moonlight when the site is in night mode.
-->
<footer class="mt-28 sm:mt-36">
	<div use:reveal class="scene" aria-hidden="true">
		<svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" class="sky-1" />
					<stop offset="0.45" class="sky-2" />
					<stop offset="0.78" class="sky-3" />
					<stop offset="1" class="sky-4" />
				</linearGradient>
				<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="852" y1="0" x2="690" y2="0">
					<stop offset="0" stop-color="#fff3c4" stop-opacity="0.55" />
					<stop offset="1" stop-color="#fff3c4" stop-opacity="0" />
				</linearGradient>
				<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" class="sea-1" />
					<stop offset="1" class="sea-2" />
				</linearGradient>
			</defs>

			<rect width="1000" height="210" fill="url(#sky)" />

			<g class="stars">
				{#each stars as [cx, cy], i (i)}
					<circle {cx} {cy} r={i % 3 ? 1 : 1.6} />
				{/each}
			</g>

			<!-- sun by day, moon by night -->
			<circle cx="500" cy="196" r="46" class="sun" />
			<path d="M632 158a26 26 0 1 1-30-26 21 21 0 0 0 30 26Z" class="moon" />

			<!-- far shore with the lighthouse -->
			<path d="M690 210c40-10 90-14 150-12s110 6 160 12Z" class="land" />
			<g class="land">
				<path d="M842 198l5-58h10l5 58Z" />
				<rect x="844" y="131" width="16" height="9" rx="1" />
				<path d="M846 131l6-8 6 8Z" />
			</g>
			<!-- the lamp turns: seen side-on, the beam swings out, narrows, and swings out the other way -->
			<g class="lamp">
				<g class="sweep">
					<path d="M852 135 690 108v54Z" fill="url(#beam)" />
				</g>
				<circle cx="852" cy="135" r="9" class="glow" />
			</g>

			<rect y="208" width="1000" height="92" fill="url(#sea)" />
			<!-- the sun's road on the water -->
			<path d="M470 212h60l34 88H436Z" class="glint" />

			<g class="waves">
				<path d="M-200 232q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" />
				<path d="M-200 256q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" class="slow" />
				<path d="M-200 280q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" />
			</g>

			<!-- a skiff, two aboard, heading for the horizon -->
			<g class="boat">
				<path d="M286 228h74l-9 13h-56Z" class="hull" />
				<path d="M352 228l10-7v7Z" class="hull" />
				<circle cx="312" cy="216" r="4.500" class="hull" />
				<path d="M307 228v-6a5 5 0 0 1 10 0v6Z" class="hull" />
				<circle cx="334" cy="215" r="4.500" class="hull" />
				<path d="M329 228v-7a5 5 0 0 1 10 0v7Z" class="hull" />
			</g>

			<!-- marsh grass in the foreground -->
			<g class="grass">
				<path d="M0 300V250c6 12 8 28 9 50ZM14 300c0-30 4-52 12-70-2 26-3 48-2 70ZM30 300c2-26 8-44 18-58-6 22-8 40-8 58ZM52 300c0-18 3-32 9-44-1 16-1 30 0 44ZM70 300c3-22 10-38 20-48-7 18-10 32-10 48ZM96 300c0-14 2-24 7-34-1 12-1 22 0 34ZM112 300c2-16 7-28 14-36-4 14-6 24-6 36Z" />
				<path d="M1000 300v-56c-6 14-9 32-10 56ZM984 300c0-28-4-48-11-64 1 24 2 44 2 64ZM966 300c-2-22-7-38-15-50 5 18 7 34 7 50ZM944 300c0-16-3-28-8-38 1 14 1 26 0 38ZM926 300c-2-18-8-30-16-38 5 14 8 26 8 38Z" />
			</g>
		</svg>

		<p class="postcard font-display">
			paradise on earth
		</p>
	</div>
</footer>

<style>
	.scene {
		position: relative;
		height: clamp(11rem, 26vw, 19rem);
		overflow: hidden;
		/* the sky fades up into the page */
		-webkit-mask-image: linear-gradient(transparent, #000 34%);
		mask-image: linear-gradient(transparent, #000 34%);

		--sky-1: #2c7f89;
		--sky-2: #8ec3ac;
		--sky-3: #f6cf7a;
		--sky-4: #f0864a;
		--sea-1: #c9553f;
		--sea-2: #3b2a45;
		--land: #2b2238;
		--sun: #fff1c4;
		--wave: rgb(255 240 200 / 0.4);
	}
	:global([data-theme='dark']) .scene {
		--sky-1: #0e0e0f;
		--sky-2: #141518;
		--sky-3: #1b1d24;
		--sky-4: #262a36;
		--sea-1: #17191f;
		--sea-2: #09090a;
		--land: #040405;
		--sun: #f3f3f1;
		--wave: rgb(243 243 241 / 0.2);
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.sky-1 { stop-color: var(--sky-1); }
	.sky-2 { stop-color: var(--sky-2); }
	.sky-3 { stop-color: var(--sky-3); }
	.sky-4 { stop-color: var(--sky-4); }
	.sea-1 { stop-color: var(--sea-1); }
	.sea-2 { stop-color: var(--sea-2); }
	stop {
		transition: stop-color 700ms ease;
	}

	.sun {
		fill: var(--sun);
		transition:
			transform 900ms var(--ease-in-out),
			opacity 500ms ease;
	}
	.moon {
		fill: var(--sun);
		opacity: 0;
		transform: translateY(60px);
		transition:
			transform 900ms var(--ease-in-out),
			opacity 500ms ease;
	}
	.stars circle {
		fill: #fff;
		opacity: 0;
		transition: opacity 700ms ease;
	}
	/* only lit at night */
	.lamp {
		opacity: 0;
		transition: opacity 700ms ease;
	}
	.sweep {
		transform-box: view-box;
		transform-origin: 852px 135px;
		/* eight even steps of a cosine, so the turn is steady like a real lamp */
		animation: sweep 7s linear infinite;
	}
	@keyframes sweep {
		0%,
		100% {
			transform: scaleX(1);
		}
		12.5% {
			transform: scaleX(0.707);
		}
		25% {
			transform: scaleX(0);
		}
		37.5% {
			transform: scaleX(-0.707);
		}
		50% {
			transform: scaleX(-1);
		}
		62.5% {
			transform: scaleX(-0.707);
		}
		75% {
			transform: scaleX(0);
		}
		87.5% {
			transform: scaleX(0.707);
		}
	}
	/* the lamp flares as the beam passes across the viewer */
	.glow {
		fill: #fff3c4;
		transform-box: fill-box;
		transform-origin: center;
		animation: flare 7s linear infinite;
	}
	@keyframes flare {
		0%,
		12.5%,
		37.5%,
		100% {
			opacity: 0.35;
			transform: scale(0.6);
		}
		25% {
			opacity: 1;
			transform: scale(1.5);
		}
	}
	.glint {
		fill: var(--sun);
		opacity: 0.22;
	}
	:global([data-theme='dark']) .sun {
		transform: translateY(70px);
		opacity: 0;
	}
	:global([data-theme='dark']) .moon {
		opacity: 1;
		transform: none;
	}
	:global([data-theme='dark']) .stars circle {
		opacity: 0.8;
	}
	:global([data-theme='dark']) .lamp {
		opacity: 1;
	}
	:global([data-theme='dark']) .glint {
		opacity: 0.08;
	}

	.land,
	.grass,
	.hull {
		fill: var(--land);
		transition: fill 700ms ease;
	}

	.waves path {
		fill: none;
		stroke: var(--wave);
		stroke-width: 1.5;
		stroke-linecap: round;
		animation: drift 7s linear infinite;
	}
	.waves .slow {
		animation-duration: 11s;
		animation-direction: reverse;
	}
	@keyframes drift {
		to {
			transform: translateX(100px);
		}
	}
	.boat {
		transform-origin: 323px 236px;
		animation: bob 4.5s ease-in-out infinite;
	}
	@keyframes bob {
		0%,
		100% {
			transform: translateY(0) rotate(-1.5deg);
		}
		50% {
			transform: translateY(2.5px) rotate(1.5deg);
		}
	}

	.postcard {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 12%;
		text-align: center;
		font-size: clamp(1.25rem, 3.4vw, 2.4rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		color: #fff7e2;
		text-shadow: 0 1px 12px rgb(0 0 0 / 0.35);
	}
	.postcard span {
		font-weight: 400;
		opacity: 0.85;
	}

	@media (prefers-reduced-motion: reduce) {
		.waves path,
		.boat,
		.sweep,
		.glow {
			animation: none;
		}
	}
</style>
