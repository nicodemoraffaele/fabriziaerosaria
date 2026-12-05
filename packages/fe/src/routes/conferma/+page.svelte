<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { matrimonio } from '$lib/matrimonio';

	const indirizzoModulo = matrimonio.tallyModuloId
		? `https://tally.so/embed/${matrimonio.tallyModuloId}?hideTitle=1&dynamicHeight=1`
		: '';

	// Carica lo script di Tally, che adatta l'altezza del modulo al contenuto.
	// Se lo script non si carica, il modulo viene mostrato comunque ad altezza fissa.
	onMount(() => {
		if (!indirizzoModulo) return;

		const mostraModuli = () => {
			const tally = (window as unknown as { Tally?: { loadEmbeds: () => void } }).Tally;
			if (tally) {
				tally.loadEmbeds();
				return;
			}
			document
				.querySelectorAll<HTMLIFrameElement>('iframe[data-tally-src]:not([src])')
				.forEach((modulo) => (modulo.src = modulo.dataset.tallySrc ?? ''));
		};

		const sorgente = 'https://tally.so/widgets/embed.js';
		if (document.querySelector(`script[src="${sorgente}"]`)) {
			mostraModuli();
			return;
		}

		const script = document.createElement('script');
		script.src = sorgente;
		script.onload = mostraModuli;
		script.onerror = mostraModuli;
		document.body.appendChild(script);
	});
</script>

<svelte:head>
	<title>Conferma Presenza - {matrimonio.nomi}</title>
</svelte:head>

<div class="min-h-screen">
	<div class="container mx-auto px-4 py-sezione">
		<header class="mb-12 text-center">
			<h1 class="titolo-pagina mb-6">Conferma Presenza</h1>
			<p class="mx-auto mb-4 max-w-2xl text-lg text-avorio/85">
				Ci farebbe davvero piacere averti con noi!
			</p>
			<p class="text-sm text-avorio/70">
				Ti chiediamo di confermare la tua presenza entro il
				<strong class="text-oro-chiaro">{matrimonio.scadenzaConferma}</strong>
			</p>
			<Divisore class="mt-8" />
		</header>

		<div class="mx-auto max-w-3xl">
			{#if indirizzoModulo}
				<!-- Il modulo sta su fondo avorio, così resta leggibile con i colori standard di Tally -->
				<div class="rounded-sm border border-oro/60 bg-avorio p-4 shadow-lg shadow-black/30 md:p-8">
					<iframe
						data-tally-src={indirizzoModulo}
						loading="lazy"
						width="100%"
						height="600"
						frameborder="0"
						title="Modulo di conferma presenza"
					></iframe>
				</div>
			{:else}
				<div class="scheda p-8 py-16 text-center">
					<p class="text-lg text-avorio/85">Il modulo di conferma sarà disponibile a breve.</p>
				</div>
			{/if}

			<div class="mt-8 text-center">
				<a href="{base}/informazioni" class="text-oro underline underline-offset-4 hover:text-oro-chiaro">
					← Torna alle informazioni
				</a>
			</div>
		</div>
	</div>
</div>
