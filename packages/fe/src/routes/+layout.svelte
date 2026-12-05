<script lang="ts">
	import { onMount } from 'svelte';
	import { setLocale } from '$lib/i18n/i18n-svelte';
	import { page } from '$app/stores';
	import { base } from '$app/paths';
	import type { Snippet } from 'svelte';
	import '../app.postcss';
	import type { LayoutData } from './$types';
	import Lenis from 'lenis';
	import Scintille from '$lib/componenti/Scintille.svelte';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { matrimonio } from '$lib/matrimonio';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	setLocale(data.locale);

	const [primaIniziale, secondaIniziale] = matrimonio.iniziali.split(' & ');

	let menuAperto = $state(false);

	const voci = [
		{ href: '/', etichetta: 'Inizio' },
		{ href: '/la-nostra-storia', etichetta: 'La Nostra Storia' },
		{ href: '/informazioni', etichetta: 'Informazioni' },
		{ href: '/conferma', etichetta: 'Conferma Presenza' },
		{ href: '/foto', etichetta: 'Foto' },
	];

	function attiva(href: string): boolean {
		const senzaBarra = (percorso: string) => percorso.replace(/\/+$/, '');
		return senzaBarra($page.url.pathname) === senzaBarra(base + href);
	}

	// Scorrimento morbido della pagina
	onMount(() => {
		const lenis = new Lenis({
			duration: 1.2,
			easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
			orientation: 'vertical',
			gestureOrientation: 'vertical',
			smoothWheel: true,
			wheelMultiplier: 1,
			touchMultiplier: 2,
		});

		let fotogramma: number;
		function ciclo(tempo: number) {
			lenis.raf(tempo);
			fotogramma = requestAnimationFrame(ciclo);
		}

		fotogramma = requestAnimationFrame(ciclo);

		return () => {
			cancelAnimationFrame(fotogramma);
			lenis.destroy();
		};
	});
</script>

<svelte:head>
	<meta
		name="description"
		content="{matrimonio.nomi} si sposano il {matrimonio.dataTesto} a {matrimonio.luogoTesto}."
	/>
	<meta property="og:title" content="{matrimonio.nomi} — {matrimonio.dataTesto}" />
	<meta property="og:image" content="{matrimonio.sito}/invito.jpg" />
</svelte:head>

<Scintille />

<!-- Barra di navigazione -->
<nav class="fixed top-0 z-50 w-full border-b border-oro/25 bg-verde-scuro/90 backdrop-blur-sm">
	<div class="container mx-auto px-4">
		<div class="flex h-16 items-center justify-between">
			<!-- Iniziali -->
			<a href="{base}/" class="font-nomi text-4xl text-oro transition-colors hover:text-oro-chiaro">
				{primaIniziale}<span class="mx-[0.45em] font-serif text-[0.55em] italic">&amp;</span>{secondaIniziale}
			</a>

			<!-- Menu per schermi grandi -->
			<div class="hidden items-center space-x-8 md:flex">
				{#each voci as voce}
					<a
						href="{base}{voce.href}"
						aria-current={attiva(voce.href) ? 'page' : undefined}
						class="text-sm uppercase tracking-widest transition-colors {attiva(voce.href)
							? 'text-oro'
							: 'text-avorio/80 hover:text-oro-chiaro'}"
					>
						{voce.etichetta}
					</a>
				{/each}
			</div>

			<!-- Pulsante del menu per telefoni -->
			<button
				class="p-2 md:hidden"
				onclick={() => (menuAperto = !menuAperto)}
				aria-label={menuAperto ? 'Chiudi il menu' : 'Apri il menu'}
				aria-expanded={menuAperto}
			>
				<svg class="h-6 w-6 text-oro" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					{#if menuAperto}
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					{:else}
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 6h16M4 12h16M4 18h16"
						/>
					{/if}
				</svg>
			</button>
		</div>
	</div>

	<!-- Menu per telefoni -->
	{#if menuAperto}
		<div class="border-t border-oro/20 bg-verde-scuro md:hidden">
			<div class="container mx-auto space-y-4 px-4 py-5">
				{#each voci as voce}
					<a
						href="{base}{voce.href}"
						aria-current={attiva(voce.href) ? 'page' : undefined}
						class="block text-base uppercase tracking-widest transition-colors {attiva(voce.href)
							? 'text-oro'
							: 'text-avorio/80 hover:text-oro-chiaro'}"
						onclick={() => (menuAperto = false)}
					>
						{voce.etichetta}
					</a>
				{/each}
			</div>
		</div>
	{/if}
</nav>

<!-- Contenuto (con spazio in alto per la barra fissa) -->
<main class="relative z-10 pt-16">
	{@render children()}
</main>

<!-- Piè di pagina -->
<footer class="relative z-10 border-t border-oro/25 bg-verde-scuro/80 py-12">
	<div class="container mx-auto px-4 text-center">
		<p class="mb-4 font-nomi text-5xl text-oro">
			{primaIniziale}<span class="mx-[0.45em] font-serif text-[0.55em] italic">&amp;</span>{secondaIniziale}
		</p>
		<Divisore class="mb-4" />
		<p class="text-sm tracking-wide text-avorio/70">
			{matrimonio.dataTesto} • {matrimonio.luogoTesto}
		</p>
		<p class="mt-3 italic text-avorio/80">Vi aspettiamo!</p>
	</div>
</footer>
