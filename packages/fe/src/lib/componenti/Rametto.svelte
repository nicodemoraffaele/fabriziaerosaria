<script lang="ts">
	// Rametto di pino dorato con bacche rosse, come negli angoli dell'invito.
	let { class: classe = '' }: { class?: string } = $props();

	type Ago = { x1: number; y1: number; x2: number; y2: number; oro: boolean };

	const p0 = [8, 8];
	const p1 = [90, 40];
	const p2 = [190, 150];
	const passi = 34;
	const arrotonda = (n: number) => Math.round(n * 10) / 10;

	const aghi: Ago[] = [];
	for (let i = 2; i <= passi; i++) {
		const t = i / passi;
		const u = 1 - t;
		const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
		const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
		const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
		const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
		const angolo = Math.atan2(dy, dx);
		const lunghezza = 38 - 20 * t;

		for (const lato of [-1, 1]) {
			const a = angolo + lato * 0.55;
			aghi.push({
				x1: arrotonda(x),
				y1: arrotonda(y),
				x2: arrotonda(x + Math.cos(a) * lunghezza),
				y2: arrotonda(y + Math.sin(a) * lunghezza),
				oro: i % 3 !== 0,
			});
		}
	}

	const bacche = [
		{ x: 38, y: 54 },
		{ x: 55, y: 45 },
		{ x: 51, y: 66 },
	];
</script>

<svg class={classe} viewBox="0 0 230 200" fill="none" aria-hidden="true" overflow="visible">
	<!-- Ramo verde sullo sfondo -->
	<g transform="rotate(-30 8 8) scale(0.85)" stroke="#2F5A40" stroke-linecap="round" stroke-width="1.6">
		<path d="M8 8 Q90 40 190 150" />
		{#each aghi as ago}
			<line x1={ago.x1} y1={ago.y1} x2={ago.x2} y2={ago.y2} />
		{/each}
	</g>
	<g transform="rotate(26 8 8) scale(0.7)" stroke="#2F5A40" stroke-linecap="round" stroke-width="1.6">
		<path d="M8 8 Q90 40 190 150" />
		{#each aghi as ago}
			<line x1={ago.x1} y1={ago.y1} x2={ago.x2} y2={ago.y2} />
		{/each}
	</g>

	<!-- Ramo dorato in primo piano -->
	<g stroke-linecap="round" stroke-width="1.4">
		<path d="M8 8 Q90 40 190 150" stroke="#A8873F" />
		{#each aghi as ago}
			<line
				x1={ago.x1}
				y1={ago.y1}
				x2={ago.x2}
				y2={ago.y2}
				stroke={ago.oro ? '#D8B66A' : '#F0DCA4'}
				opacity={ago.oro ? 0.9 : 0.6}
			/>
		{/each}
	</g>

	<!-- Bacche -->
	{#each bacche as bacca}
		<circle cx={bacca.x} cy={bacca.y} r="7.5" fill="#B8232C" />
		<circle cx={bacca.x - 2.4} cy={bacca.y - 2.6} r="2" fill="#F6F0E1" opacity="0.55" />
	{/each}
</svg>
