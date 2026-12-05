<script lang="ts">
	import { base } from '$app/paths';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { linkMappa, matrimonio } from '$lib/matrimonio';

	// IBAN mostrato a gruppi di quattro caratteri, copiato senza spazi
	const iban = matrimonio.regalo.iban.replace(/\s+/g, '').toUpperCase();
	const ibanLeggibile = iban.replace(/(.{4})/g, '$1 ').trim();

	let copiato = $state(false);
	let nonCopiato = $state(false);
	let attesa: ReturnType<typeof setTimeout>;

	async function copiaIban() {
		copiato = false;
		nonCopiato = false;

		try {
			await navigator.clipboard.writeText(iban);
			copiato = true;
		} catch {
			// Negli appunti non si può scrivere (browser vecchio o permesso negato)
			nonCopiato = true;
		}

		clearTimeout(attesa);
		attesa = setTimeout(() => {
			copiato = false;
			nonCopiato = false;
		}, 3000);
	}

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
			<section class="scheda p-8 text-center md:p-10">
				<h2 class="titolo-sezione mb-6">Quando</h2>
				<p class="mb-5 text-2xl text-oro-chiaro">{matrimonio.giornoTesto}</p>
				<div class="space-y-2 text-lg text-avorio/85">
					<p><strong class="text-oro">{matrimonio.cerimonia.ora}</strong> - Cerimonia</p>
					<p><strong class="text-oro">{matrimonio.ricevimento.ora}</strong> - Ricevimento</p>
				</div>
			</section>

			<!-- Dove -->
			<section class="scheda p-8 text-center md:p-10">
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

			<!-- Regalo -->
			{#if iban}
				<section class="scheda p-8 text-center md:p-10">
					<h2 class="titolo-sezione mb-6">Regalo</h2>
					<p class="mx-auto mb-8 max-w-xl text-lg leading-relaxed text-avorio/85">
						La vostra presenza è il regalo più bello. Se desiderate farci un pensiero, potete contribuire ai
						nostri progetti insieme.
					</p>

					{#if matrimonio.regalo.intestatario}
						<p class="text-sm uppercase tracking-widest text-oro">Intestato a</p>
						<p class="mb-6 mt-1 text-xl text-oro-chiaro">{matrimonio.regalo.intestatario}</p>
					{/if}

					<p class="text-sm uppercase tracking-widest text-oro">IBAN</p>
					<p class="mt-1 break-words text-lg tabular-nums tracking-wide text-avorio md:text-xl">
						{ibanLeggibile}
					</p>

					<button type="button" class="bottone-oro mt-6" onclick={copiaIban}>
						{copiato ? 'IBAN copiato!' : 'Copia IBAN'}
					</button>
					<p class="mt-3 min-h-[1.25rem] text-sm text-avorio/70" aria-live="polite">
						{#if nonCopiato}
							Copia non riuscita: tieni premuto sull'IBAN per selezionarlo.
						{/if}
					</p>
				</section>
			{/if}

			<!-- Conferma -->
			<section class="cornice p-10 text-center">
				<h2 class="mb-4 font-nomi text-5xl text-oro">Conferma la tua presenza</h2>
				<p class="mb-8 text-avorio/85">
					Ti chiediamo di confermare entro il <strong class="text-oro-chiaro"
						>{matrimonio.scadenzaConferma}</strong
					>
				</p>
				<a href="{base}/conferma" class="bottone-oro">Conferma Presenza</a>
			</section>
		</div>
	</div>
</div>
