<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import gsap from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { foto, matrimonio } from '$lib/matrimonio';

	interface Tappa {
		id: number;
		data: string;
		titolo: string;
		descrizione: string;
		// Percorso locale ("/immagini/foto.webp") oppure identificativo pubblico di Cloudinary
		immagine?: string;
		lato: 'sinistra' | 'destra';
	}

	// DA COMPLETARE: date e racconti veri di Fabrizia e Rosaria
	const tappe: Tappa[] = [
		{
			id: 1,
			data: 'Data da inserire',
			titolo: 'Il Primo Incontro',
			descrizione: 'Ci siamo conosciute per la prima volta... [inserire la vostra storia]',
			lato: 'sinistra',
		},
		{
			id: 2,
			data: 'Data da inserire',
			titolo: 'La Prima Vacanza Insieme',
			descrizione: 'Il nostro primo viaggio insieme... [inserire i dettagli]',
			lato: 'destra',
		},
		{
			id: 3,
			data: 'Data da inserire',
			titolo: 'Un Momento Speciale',
			descrizione: 'Un ricordo importante del nostro percorso... [inserire i dettagli]',
			lato: 'sinistra',
		},
		{
			id: 4,
			data: 'Data da inserire',
			titolo: 'La Proposta',
			descrizione: 'Il giorno in cui abbiamo deciso di sposarci... [inserire la storia]',
			lato: 'destra',
		},
		{
			id: 5,
			data: matrimonio.dataTesto,
			titolo: 'Il Nostro Matrimonio',
			descrizione: 'Celebreremo il nostro amore a Bacoli, circondate dalle persone a noi care.',
			lato: 'sinistra',
		},
	];

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger);

		// Intestazione
		gsap.from('.intestazione-storia', {
			opacity: 0,
			y: -50,
			duration: 1,
			ease: 'power3.out',
		});

		// Tappe: entrano da sinistra o da destra durante lo scorrimento
		const elementi = document.querySelectorAll('.tappa');

		elementi.forEach((elemento, indice) => {
			const daSinistra = tappe[indice].lato === 'sinistra';

			gsap.from(elemento, {
				scrollTrigger: {
					trigger: elemento,
					start: 'top 85%',
					end: 'top 50%',
					toggleActions: 'play none none reverse',
				},
				opacity: 0,
				x: daSinistra ? -100 : 100,
				duration: 0.8,
				ease: 'power2.out',
			});

			// Il cerchio compare subito dopo, con un piccolo rimbalzo
			const cerchio = elemento.querySelector('.cerchio-tappa');
			if (cerchio) {
				gsap.from(cerchio, {
					scrollTrigger: {
						trigger: elemento,
						start: 'top 85%',
						toggleActions: 'play none none reverse',
					},
					scale: 0,
					duration: 0.5,
					ease: 'back.out(1.7)',
					delay: 0.3,
				});
			}
		});

		// La linea verticale si allunga seguendo lo scorrimento
		gsap.to('.linea-storia', {
			scrollTrigger: {
				trigger: '.contenitore-storia',
				start: 'top center',
				end: 'bottom bottom',
				scrub: 1,
			},
			scaleY: 1,
			transformOrigin: 'top center',
			ease: 'none',
		});

		// Invito finale
		gsap.from('.invito-finale', {
			scrollTrigger: {
				trigger: '.invito-finale',
				start: 'top 90%',
				toggleActions: 'play none none reverse',
			},
			opacity: 0,
			y: 30,
			duration: 0.8,
			ease: 'power2.out',
		});

		return () => {
			ScrollTrigger.getAll().forEach((attivatore) => attivatore.kill());
		};
	});
</script>

<svelte:head>
	<title>La Nostra Storia - {matrimonio.nomi}</title>
</svelte:head>

{#snippet scheda(tappa: Tappa, grande: boolean)}
	<p class="mb-2 italic text-oro {grande ? 'text-lg' : 'text-base'}">{tappa.data}</p>
	<h3 class="text-oro-chiaro {grande ? 'mb-4 text-3xl' : 'mb-3 text-2xl'}">{tappa.titolo}</h3>
	<p class="text-left leading-relaxed text-avorio/85">{tappa.descrizione}</p>
	{#if tappa.immagine && foto(tappa.immagine)}
		<div class="mt-5 overflow-hidden rounded-sm border border-oro/30">
			<img
				src={foto(tappa.immagine)}
				alt={tappa.titolo}
				loading="lazy"
				class="w-full object-cover {grande ? 'h-64' : 'h-48'}"
			/>
		</div>
	{/if}
{/snippet}

<div class="min-h-screen overflow-x-hidden">
	<div class="container mx-auto px-4 py-sezione">
		<header class="intestazione-storia mb-16 text-center">
			<h1 class="titolo-pagina mb-6">La Nostra Storia</h1>
			<p class="mx-auto max-w-2xl text-lg text-avorio/85">
				Il viaggio che ci ha portate fino a qui, fatto di momenti indimenticabili e avventure insieme.
			</p>
			<Divisore class="mt-8" />
		</header>

		<div class="contenitore-storia relative mx-auto max-w-6xl">
			<!-- Linea verticale (schermi grandi) -->
			<div
				class="linea-storia absolute bottom-0 left-1/2 top-0 hidden w-px bg-oro/40 md:block"
				style="transform: scaleY(0);"
			></div>

			<div class="space-y-12 md:space-y-24">
				{#each tappe as tappa, indice (tappa.id)}
					<div class="tappa relative">
						<!-- Telefoni: tappe in colonna -->
						<div class="md:hidden">
							<div class="flex gap-4">
								<div class="flex flex-shrink-0 flex-col items-center">
									<div
										class="z-10 flex h-14 w-14 items-center justify-center rounded-full bg-oro text-lg font-semibold text-verde-scuro shadow-lg shadow-black/40"
									>
										{indice + 1}
									</div>
									{#if indice < tappe.length - 1}
										<div class="mt-2 h-full w-px bg-oro/40"></div>
									{/if}
								</div>

								<div class="flex-grow pb-8">
									<div class="scheda p-6">
										{@render scheda(tappa, false)}
									</div>
								</div>
							</div>
						</div>

						<!-- Schermi grandi: tappe alternate ai lati della linea -->
						<div class="hidden items-center md:grid md:grid-cols-2 md:gap-12">
							{#if tappa.lato === 'sinistra'}
								<div class="pr-8 text-right">
									<div class="scheda ml-auto inline-block max-w-md p-8">
										{@render scheda(tappa, true)}
									</div>
								</div>

								<div class="flex justify-start pl-8">
									<div
										class="cerchio-tappa relative z-10 -ml-[4.25rem] flex h-20 w-20 items-center justify-center rounded-full bg-oro text-xl font-semibold text-verde-scuro shadow-lg shadow-black/40"
									>
										{indice + 1}
									</div>
								</div>
							{:else}
								<div class="flex justify-end pr-8">
									<div
										class="cerchio-tappa relative z-10 -mr-[4.25rem] flex h-20 w-20 items-center justify-center rounded-full bg-oro text-xl font-semibold text-verde-scuro shadow-lg shadow-black/40"
									>
										{indice + 1}
									</div>
								</div>

								<div class="pl-8 text-left">
									<div class="scheda mr-auto inline-block max-w-md p-8">
										{@render scheda(tappa, true)}
									</div>
								</div>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="invito-finale mt-20 text-center">
			<p class="mb-6 text-2xl text-oro-chiaro">E ora... il prossimo capitolo insieme!</p>
			<a href="{base}/informazioni" class="bottone-oro">Scopri i Dettagli del Matrimonio →</a>
		</div>
	</div>
</div>
