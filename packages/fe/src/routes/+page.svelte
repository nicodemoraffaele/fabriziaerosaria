<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import dayjs from 'dayjs';
	import Rametto from '$lib/componenti/Rametto.svelte';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { matrimonio } from '$lib/matrimonio';

	const [primoNome, secondoNome] = matrimonio.nomi.split(' & ');

	let giorni = $state(0);
	let ore = $state(0);
	let minuti = $state(0);
	let secondi = $state(0);
	let arrivato = $state(false);

	onMount(() => {
		const aggiorna = () => {
			const mancano = dayjs(matrimonio.data).diff(dayjs());

			if (mancano <= 0) {
				arrivato = true;
				return;
			}

			giorni = Math.floor(mancano / (1000 * 60 * 60 * 24));
			ore = Math.floor((mancano % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
			minuti = Math.floor((mancano % (1000 * 60 * 60)) / (1000 * 60));
			secondi = Math.floor((mancano % (1000 * 60)) / 1000);
		};

		aggiorna();
		const intervallo = setInterval(aggiorna, 1000);

		return () => clearInterval(intervallo);
	});

	const caselle = $derived([
		{ valore: giorni, etichetta: 'Giorni' },
		{ valore: ore, etichetta: 'Ore' },
		{ valore: minuti, etichetta: 'Minuti' },
		{ valore: secondi, etichetta: 'Secondi' },
	]);
</script>

<svelte:head>
	<title>{matrimonio.nomi} — {matrimonio.dataTesto}</title>
</svelte:head>

<!-- Apertura -->
<section class="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
	<!-- Rametti negli angoli -->
	<Rametto class="pointer-events-none absolute left-0 top-0 w-40 md:w-72" />
	<Rametto class="pointer-events-none absolute right-0 top-0 w-40 -scale-x-100 md:w-72" />
	<Rametto class="pointer-events-none absolute bottom-0 left-0 w-40 -scale-y-100 md:w-72" />
	<Rametto class="pointer-events-none absolute bottom-0 right-0 w-40 rotate-180 md:w-72" />

	<div class="cornice w-full max-w-3xl px-6 py-14 text-center md:px-16 md:py-20">
		<!-- Nomi -->
		<h1 class="animate-comparsa font-nomi text-7xl leading-[1.05] text-oro md:text-9xl">
			{primoNome}
			<span class="my-1 block font-serif text-4xl italic md:my-2 md:text-6xl">&amp;</span>
			{secondoNome}
		</h1>

		<!-- Data e luogo -->
		<p class="mt-10 animate-salita text-2xl text-oro-chiaro md:text-3xl" style="animation-delay: 0.2s;">
			{matrimonio.dataTesto}
		</p>
		<p class="mt-3 animate-salita text-lg md:text-xl" style="animation-delay: 0.35s;">
			Ore {matrimonio.cerimonia.ora} - {matrimonio.cerimonia.nome}, Comune di Bacoli
		</p>

		<Divisore class="my-10" />

		<!-- Conto alla rovescia -->
		{#if arrivato}
			<p class="font-nomi text-5xl text-oro md:text-6xl">Oggi spose!</p>
		{:else}
			<p class="mb-6 text-lg italic text-avorio/80">Mancano solo...</p>
			<div class="flex justify-center gap-3 md:gap-6">
				{#each caselle as casella}
					<div class="scheda min-w-[72px] px-3 py-4 md:min-w-[104px] md:px-5 md:py-6">
						<div class="text-3xl font-semibold tabular-nums text-oro md:text-5xl">{casella.valore}</div>
						<div class="mt-2 text-[0.65rem] uppercase tracking-widest text-avorio/70 md:text-xs">
							{casella.etichetta}
						</div>
					</div>
				{/each}
			</div>
		{/if}

		<!-- Pulsanti -->
		<div class="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
			<a href="{base}/la-nostra-storia" class="bottone-filo">La Nostra Storia</a>
			<a href="{base}/informazioni" class="bottone-filo">Informazioni</a>
			<a href="{base}/conferma" class="bottone-oro">Conferma Presenza</a>
		</div>

		<p class="mt-10 text-sm italic text-avorio/70">Gradito cenno di adesione</p>
	</div>
</section>

<!-- Le spose e il luogo -->
<section class="border-t border-oro/20 bg-verde-scuro/60 py-sezione">
	<div class="container mx-auto px-4">
		<div class="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-2 md:gap-16">
			<!-- Foto in cornice dorata -->
			<div class="cornice mx-auto w-full max-w-sm p-[7px]">
				<img
					src="{base}/immagini/spose.jpg"
					alt="{matrimonio.nomi} sorridenti sotto un arco di luci"
					width="900"
					height="1200"
					loading="lazy"
					class="block h-auto w-full"
				/>
			</div>

			<div class="text-center">
				<h2 class="titolo-pagina mb-6">{matrimonio.luogoTesto}</h2>
				<p class="mx-auto mb-10 max-w-md text-lg leading-relaxed text-avorio/85">
					Ci sposeremo nella {matrimonio.cerimonia.nome} del Comune di Bacoli e la sera festeggeremo insieme al
					{matrimonio.ricevimento.nome}, sul mare dei Campi Flegrei.
				</p>

				<div class="grid gap-6 sm:grid-cols-2">
					<div class="scheda p-6">
						<p class="text-sm uppercase tracking-widest text-oro">Cerimonia</p>
						<p class="mt-3 text-3xl text-oro-chiaro">Ore {matrimonio.cerimonia.ora}</p>
						<p class="mt-2">{matrimonio.cerimonia.nome}</p>
						<p class="text-sm text-avorio/70">Comune di Bacoli</p>
					</div>
					<div class="scheda p-6">
						<p class="text-sm uppercase tracking-widest text-oro">Ricevimento</p>
						<p class="mt-3 text-3xl text-oro-chiaro">Ore {matrimonio.ricevimento.ora}</p>
						<p class="mt-2">{matrimonio.ricevimento.nome}</p>
						<p class="text-sm text-avorio/70">Monte di Procida</p>
					</div>
				</div>

				<a
					href="{base}/informazioni"
					class="mt-10 inline-block text-oro underline underline-offset-4 hover:text-oro-chiaro"
				>
					Scopri di più →
				</a>
			</div>
		</div>
	</div>
</section>
