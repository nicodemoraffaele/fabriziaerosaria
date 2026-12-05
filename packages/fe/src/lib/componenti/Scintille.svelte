<script lang="ts">
	// Pulviscolo dorato e fiocchi di neve che scendono lentamente sullo sfondo.
	// I valori sono pseudo-casuali ma fissi, così server e browser disegnano la stessa cosa.
	let seme = 20261230;
	const casuale = () => {
		seme = (seme * 1664525 + 1013904223) % 4294967296;
		return seme / 4294967296;
	};

	const particelle = Array.from({ length: 42 }, (_, i) => ({
		id: i,
		sinistra: Math.round(casuale() * 1000) / 10,
		misura: 2 + Math.round(casuale() * 4),
		durata: 14 + Math.round(casuale() * 18),
		ritardo: -Math.round(casuale() * 30),
		opacita: 0.25 + Math.round(casuale() * 50) / 100,
		neve: casuale() > 0.65,
	}));
</script>

<div class="scintille" aria-hidden="true">
	{#each particelle as p (p.id)}
		<span
			class:neve={p.neve}
			style="left:{p.sinistra}%;width:{p.misura}px;height:{p.misura}px;--opacita:{p.opacita};animation-duration:{p.durata}s;animation-delay:{p.ritardo}s"
		></span>
	{/each}
</div>

<style>
	.scintille {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
	}

	span {
		position: absolute;
		top: -3vh;
		border-radius: 9999px;
		background: #f0dca4;
		box-shadow: 0 0 8px 1px rgba(216, 182, 106, 0.7);
		opacity: var(--opacita);
		animation-name: caduta;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}

	span.neve {
		background: #ffffff;
		box-shadow: 0 0 6px rgba(255, 255, 255, 0.6);
	}

	@keyframes caduta {
		from {
			transform: translate3d(0, 0, 0);
		}
		50% {
			transform: translate3d(18px, 53vh, 0);
		}
		to {
			transform: translate3d(-10px, 106vh, 0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		span {
			animation: none;
			top: auto;
		}
		span:nth-child(odd) {
			display: none;
		}
		span:nth-child(4n) {
			top: 20%;
		}
		span:nth-child(4n + 2) {
			top: 65%;
		}
	}
</style>
