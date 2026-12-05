<script lang="ts">
	import { base } from '$app/paths';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { linkMappa, matrimonio } from '$lib/matrimonio';

	const luoghi = [
		{ titolo: 'Cerimonia', ...matrimonio.cerimonia },
		{ titolo: 'Ricevimento', ...matrimonio.ricevimento },
	];
</script>

<svelte:head>
	<title>Informazioni - {matrimonio.nomi}</title>
</svelte:head>

<div class="min-h-screen">
	<div class="container mx-auto px-4 py-sezione">
		<header class="mb-16 text-center">
			<h1 class="titolo-pagina mb-6">Informazioni</h1>
			<p class="mx-auto max-w-2xl text-lg text-avorio/85">
				Tutte le informazioni utili per la giornata del matrimonio.
			</p>
			<Divisore class="mt-8" />
		</header>

		<div class="mx-auto max-w-4xl space-y-10">
			<!-- Quando -->
			<section class="scheda p-8 md:p-10">
				<h2 class="titolo-sezione mb-6">Quando</h2>
				<p class="mb-5 text-2xl text-oro-chiaro">{matrimonio.giornoTesto}</p>
				<div class="space-y-2 text-lg text-avorio/85">
					<p><strong class="text-oro">{matrimonio.cerimonia.ora}</strong> - Cerimonia</p>
					<p><strong class="text-oro">{matrimonio.ricevimento.ora}</strong> - Ricevimento</p>
				</div>
			</section>

			<!-- Dove -->
			<section class="scheda p-8 md:p-10">
				<h2 class="titolo-sezione mb-6">Dove</h2>
				<div class="grid gap-10 md:grid-cols-2">
					{#each luoghi as luogo}
						<div>
							<h3 class="mb-1 text-sm uppercase tracking-widest text-oro">
								{luogo.titolo} · Ore {luogo.ora}
							</h3>
							<p class="mb-2 text-2xl text-oro-chiaro">{luogo.nome}</p>
							<address class="not-italic leading-relaxed text-avorio/85">
								{#each luogo.righe as riga}
									{riga}<br />
								{/each}
							</address>
							<a
								href={linkMappa(luogo.mappa)}
								target="_blank"
								rel="noopener noreferrer"
								class="mt-4 inline-block text-oro underline underline-offset-4 hover:text-oro-chiaro"
							>
								Apri la mappa →
							</a>
						</div>
					{/each}
				</div>
			</section>

			<!-- Abbigliamento -->
			<section class="scheda p-8 md:p-10">
				<h2 class="titolo-sezione mb-6">Abbigliamento</h2>
				<p class="text-lg text-avorio/85">Elegante</p>
			</section>

			<!-- Conferma -->
			<section class="cornice p-10 text-center">
				<h2 class="mb-4 font-nomi text-5xl text-oro">Conferma la tua presenza</h2>
				<p class="mb-8 text-avorio/85">
					Ti chiediamo di confermare entro il <strong class="text-oro-chiaro">{matrimonio.scadenzaConferma}</strong>
				</p>
				<a href="{base}/conferma" class="bottone-oro">Conferma Presenza</a>
			</section>
		</div>
	</div>
</div>
