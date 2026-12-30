<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import Divisore from '$lib/componenti/Divisore.svelte';
	import { matrimonio } from '$lib/matrimonio';

	type Stato = 'attesa' | 'invio' | 'fatto' | 'errore';

	interface Caricamento {
		id: number;
		nome: string;
		stato: Stato;
		avanzamento: number;
		anteprima?: string;
		errore?: string;
		file: File;
	}

	const attivo = Boolean(matrimonio.cloudinaryNome && matrimonio.cloudinaryPreset);
	const indirizzo = `https://api.cloudinary.com/v1_1/${matrimonio.cloudinaryNome}/auto/upload`;

	let autore = $state('');
	let caricamenti = $state<Caricamento[]>([]);
	let inCorso = $state(false);
	let trascinamento = $state(false);
	let campoFile: HTMLInputElement | undefined = $state();
	let prossimoId = 0;

	// --- Galleria: le foto e i video caricati da tutti gli invitati ---

	interface Elemento {
		chiave: string;
		tipo: 'image' | 'video';
		miniatura: string;
		completo: string;
		autore?: string;
		data: string;
	}

	interface RisorsaCloudinary {
		public_id: string;
		version: number;
		format: string;
		created_at?: string;
		context?: { custom?: { autore?: string } };
	}

	const radice = `https://res.cloudinary.com/${matrimonio.cloudinaryNome}`;

	let galleria = $state<Elemento[]>([]);
	// Diventa vero solo se Cloudinary permette di leggere l'elenco: altrimenti la galleria resta nascosta
	let galleriaDisponibile = $state(false);

	function creaElemento(tipo: 'image' | 'video', risorsa: RisorsaCloudinary): Elemento {
		const percorso = `v${risorsa.version}/${risorsa.public_id}`;
		return {
			chiave: `${tipo}/${risorsa.public_id}`,
			tipo,
			miniatura:
				tipo === 'image'
					? `${radice}/image/upload/c_fill,w_400,h_400,f_auto,q_auto/${percorso}.${risorsa.format}`
					: `${radice}/video/upload/c_fill,w_400,h_400,so_0,q_auto/${percorso}.jpg`,
			completo:
				tipo === 'image'
					? `${radice}/image/upload/c_limit,w_1800,h_1800,f_auto,q_auto/${percorso}.${risorsa.format}`
					: `${radice}/video/upload/q_auto/${percorso}.mp4`,
			autore: risorsa.context?.custom?.autore,
			data: risorsa.created_at ?? new Date().toISOString(),
		};
	}

	async function leggiElenco(tipo: 'image' | 'video'): Promise<Elemento[] | null> {
		try {
			// Il numero di versione cambia ogni 20 secondi: senza, Cloudinary può restituire
			// per ore un elenco vecchio (o un errore vecchio) rimasto in memoria
			const versione = Math.floor(Date.now() / 20000) * 20;
			const risposta = await fetch(`${radice}/${tipo}/list/v${versione}/invitati.json`);
			// 404 = elenco leggibile ma ancora nessun file di questo tipo
			if (risposta.status === 404) return [];
			if (!risposta.ok) return null;
			const dati: { resources?: RisorsaCloudinary[] } = await risposta.json();
			return (dati.resources ?? []).map((risorsa) => creaElemento(tipo, risorsa));
		} catch {
			return null;
		}
	}

	onMount(async () => {
		if (!attivo) return;

		const [foto, video] = await Promise.all([leggiElenco('image'), leggiElenco('video')]);
		if (foto === null && video === null) return;

		const gia = new Set(galleria.map((elemento) => elemento.chiave));
		const letti = [...(foto ?? []), ...(video ?? [])].filter((elemento) => !gia.has(elemento.chiave));
		galleria = [...galleria, ...letti].sort((a, b) => b.data.localeCompare(a.data));
		galleriaDisponibile = true;
	});

	// --- Visualizzatore: la foto o il video si aprono dentro la pagina ---

	let aperto = $state<number | null>(null);
	const inVista = $derived(aperto === null ? undefined : galleria[aperto]);
	let pulsanteChiudi: HTMLButtonElement | undefined = $state();
	let ultimoFuoco: HTMLElement | null = null;

	function apri(indice: number) {
		ultimoFuoco = document.activeElement as HTMLElement | null;
		aperto = indice;
	}

	function chiudi() {
		aperto = null;
		ultimoFuoco?.focus();
	}

	function sposta(passo: number) {
		if (aperto === null || galleria.length < 2) return;
		aperto = (aperto + passo + galleria.length) % galleria.length;
	}

	function tasto(evento: KeyboardEvent) {
		if (aperto === null) return;
		if (evento.key === 'Escape') chiudi();
		if (evento.key === 'ArrowLeft') sposta(-1);
		if (evento.key === 'ArrowRight') sposta(1);
	}

	// Sposta il visualizzatore in fondo al <body>, così sta sopra a menu e piè di pagina
	function inPrimoPiano(nodo: HTMLElement) {
		document.body.appendChild(nodo);
		return {
			destroy() {
				nodo.remove();
			},
		};
	}

	// Su telefono si passa da una foto all'altra scorrendo con il dito.
	// Non vale mentre si ingrandisce con due dita o ci si sposta dentro una foto ingrandita:
	// in quei casi il dito serve a guardare la foto, non a cambiarla.
	function scorrimento(nodo: HTMLElement) {
		let inizioX = 0;
		let inizioY = 0;
		let piuDita = false;

		const ingrandita = () => (window.visualViewport?.scale ?? 1) > 1.05;

		const tocco = (evento: TouchEvent) => {
			if (evento.touches.length > 1) {
				piuDita = true;
				return;
			}
			piuDita = false;
			inizioX = evento.touches[0].clientX;
			inizioY = evento.touches[0].clientY;
		};
		const rilascio = (evento: TouchEvent) => {
			// Si decide solo quando tutte le dita sono state sollevate
			if (evento.touches.length > 0) return;
			if (piuDita || ingrandita()) return;

			const orizzontale = evento.changedTouches[0].clientX - inizioX;
			const verticale = evento.changedTouches[0].clientY - inizioY;
			if (Math.abs(orizzontale) > 60 && Math.abs(orizzontale) > Math.abs(verticale) * 1.5) {
				sposta(orizzontale > 0 ? -1 : 1);
			}
		};
		nodo.addEventListener('touchstart', tocco, { passive: true });
		nodo.addEventListener('touchend', rilascio, { passive: true });
		return {
			destroy() {
				nodo.removeEventListener('touchstart', tocco);
				nodo.removeEventListener('touchend', rilascio);
			},
		};
	}

	// Con il visualizzatore aperto la pagina sotto non deve scorrere
	$effect(() => {
		if (aperto === null) return;
		document.documentElement.style.overflow = 'hidden';
		pulsanteChiudi?.focus();
		return () => {
			document.documentElement.style.overflow = '';
		};
	});

	const completati = $derived(caricamenti.filter((c) => c.stato === 'fatto').length);
	const falliti = $derived(caricamenti.filter((c) => c.stato === 'errore').length);

	function aggiungi(elenco: FileList | null | undefined) {
		if (!elenco) return;

		for (const file of Array.from(elenco)) {
			const accettato = file.type.startsWith('image/') || file.type.startsWith('video/');
			caricamenti.push({
				id: prossimoId++,
				nome: file.name,
				stato: accettato ? 'attesa' : 'errore',
				avanzamento: 0,
				errore: accettato ? undefined : 'Si possono caricare solo foto e video.',
				file,
			});
		}

		if (campoFile) campoFile.value = '';
		void avvia();
	}

	// Carica un file alla volta, così anche con una connessione lenta non si blocca tutto
	async function avvia() {
		if (inCorso) return;
		inCorso = true;

		let prossimo: Caricamento | undefined;
		while ((prossimo = caricamenti.find((c) => c.stato === 'attesa'))) {
			await invia(prossimo);
		}

		inCorso = false;
	}

	// Le foto dei telefoni di oggi superano spesso i 10 MB, il massimo che Cloudinary accetta.
	// Prima di inviarle le rimpiccioliamo nel browser: restano ottime da guardare e si caricano prima.
	const LATO_MASSIMO = 3840;
	const PESO_DA_RIDURRE = 4 * 1024 * 1024;

	async function preparaFoto(file: File): Promise<File> {
		// Le GIF animate perderebbero l'animazione: restano come sono
		if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
		if (file.size <= PESO_DA_RIDURRE) return file;

		try {
			const immagine = await createImageBitmap(file);
			const scala = Math.min(1, LATO_MASSIMO / Math.max(immagine.width, immagine.height));
			const larghezza = Math.round(immagine.width * scala);
			const altezza = Math.round(immagine.height * scala);

			const tela = document.createElement('canvas');
			tela.width = larghezza;
			tela.height = altezza;
			const contesto = tela.getContext('2d');
			if (!contesto) return file;
			contesto.fillStyle = '#ffffff'; // le parti trasparenti diventano bianche, non nere
			contesto.fillRect(0, 0, larghezza, altezza);
			contesto.drawImage(immagine, 0, 0, larghezza, altezza);
			immagine.close();

			const ridotta = await new Promise<Blob | null>((risolvi) =>
				tela.toBlob(risolvi, 'image/jpeg', 0.88)
			);
			if (!ridotta || ridotta.size >= file.size) return file;

			const nome = file.name.replace(/\.[^.]+$/, '') + '.jpg';
			return new File([ridotta], nome, { type: 'image/jpeg', lastModified: file.lastModified });
		} catch {
			// Formato che il browser non sa leggere: proviamo a inviare l'originale
			return file;
		}
	}

	async function invia(caricamento: Caricamento): Promise<void> {
		caricamento.stato = 'invio';
		caricamento.avanzamento = 0;
		const file = await preparaFoto(caricamento.file);

		return new Promise((fine) => {
			const dati = new FormData();
			dati.append('file', file);
			dati.append('upload_preset', matrimonio.cloudinaryPreset);
			dati.append('folder', matrimonio.cloudinaryCartella);
			dati.append('tags', 'invitati');

			const nomeAutore = autore.trim().replace(/[|=]/g, ' ');
			if (nomeAutore) dati.append('context', `autore=${nomeAutore}`);

			const richiesta = new XMLHttpRequest();
			richiesta.open('POST', indirizzo);

			richiesta.upload.onprogress = (evento) => {
				if (evento.lengthComputable) {
					caricamento.avanzamento = Math.round((evento.loaded / evento.total) * 100);
				}
			};

			richiesta.onload = () => {
				let risposta: Partial<RisorsaCloudinary> & {
					secure_url?: string;
					resource_type?: string;
					error?: { message?: string };
				} = {};
				try {
					risposta = JSON.parse(richiesta.responseText);
				} catch {
					// risposta non leggibile: trattata come errore qui sotto
				}

				if (richiesta.status >= 200 && richiesta.status < 300 && risposta.secure_url) {
					caricamento.stato = 'fatto';
					caricamento.avanzamento = 100;
					if (risposta.resource_type === 'image') {
						caricamento.anteprima = risposta.secure_url.replace(
							'/upload/',
							'/upload/c_fill,w_200,h_200,f_auto,q_auto/'
						);
					}

					// La foto appena caricata compare subito in cima alla galleria
					const tipo = risposta.resource_type;
					if (
						(tipo === 'image' || tipo === 'video') &&
						risposta.public_id &&
						risposta.version &&
						risposta.format
					) {
						const nuovo = creaElemento(tipo, risposta as RisorsaCloudinary);
						galleria = [nuovo, ...galleria.filter((elemento) => elemento.chiave !== nuovo.chiave)];
					}
				} else {
					caricamento.stato = 'errore';
					caricamento.errore = messaggioErrore(risposta.error?.message ?? '', file);
				}
				fine();
			};

			richiesta.onerror = () => {
				caricamento.stato = 'errore';
				caricamento.errore = 'Connessione interrotta.';
				fine();
			};

			richiesta.send(dati);
		});
	}

	// Cloudinary risponde ad esempio "File size too large. Got 12345678. Maximum is 10485760."
	function messaggioErrore(messaggio: string, file: File): string {
		if (!/too large|file size/i.test(messaggio)) return 'Caricamento non riuscito.';
		const massimo = Number(/maximum is (\d+)/i.exec(messaggio)?.[1]);
		const tipo = file.type.startsWith('video/') ? 'Il video è troppo grande' : 'Il file è troppo grande';
		return massimo ? `${tipo} (massimo ${Math.round(massimo / 1024 / 1024)} MB).` : `${tipo}.`;
	}

	function riprova(caricamento: Caricamento) {
		caricamento.stato = 'attesa';
		caricamento.avanzamento = 0;
		caricamento.errore = undefined;
		void avvia();
	}

	function rilascia(evento: DragEvent) {
		evento.preventDefault();
		trascinamento = false;
		aggiungi(evento.dataTransfer?.files);
	}
</script>

<svelte:window onkeydown={tasto} />

<svelte:head>
	<title>Foto - {matrimonio.nomi}</title>
</svelte:head>

<div class="min-h-screen">
	<div class="container mx-auto px-4 py-sezione">
		<header class="mb-12 text-center">
			<h1 class="titolo-pagina mb-6">Le Vostre Foto</h1>
			<p class="mx-auto max-w-2xl text-lg text-avorio/85">
				Aiutateci a ricordare ogni momento: caricate qui le foto e i video che scatterete durante la giornata.
			</p>
			<Divisore class="mt-8" />
		</header>

		<div class="mx-auto max-w-2xl">
			{#if attivo}
				<div class="scheda p-6 md:p-10">
					<label class="block">
						<span class="text-sm uppercase tracking-widest text-oro">Il tuo nome (facoltativo)</span>
						<input
							type="text"
							bind:value={autore}
							maxlength="60"
							autocomplete="name"
							class="mt-2 w-full rounded-sm border border-oro/40 bg-verde-scuro/60 px-4 py-3 text-avorio placeholder:text-avorio/40 focus:border-oro focus:outline-none"
							placeholder="Così sapremo chi ringraziare"
						/>
					</label>

					<!-- Area di scelta: tocco per aprire la galleria, oppure trascinamento da computer -->
					<label
						class="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed px-6 py-12 text-center transition-colors {trascinamento
							? 'border-oro bg-oro/15'
							: 'border-oro/50 hover:bg-oro/10'}"
						ondragover={(evento) => {
							evento.preventDefault();
							trascinamento = true;
						}}
						ondragleave={() => (trascinamento = false)}
						ondrop={rilascia}
					>
						<svg
							class="mb-4 h-10 w-10 text-oro"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							aria-hidden="true"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="1.5"
								d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
							/>
						</svg>
						<span class="text-lg text-oro-chiaro">Scegli foto e video</span>
						<span class="mt-1 text-sm text-avorio/70">Puoi selezionarne più di uno alla volta</span>
						<span class="mt-1 text-sm text-avorio/70">Video fino a 100 MB circa (2–3 minuti)</span>
						<input
							bind:this={campoFile}
							type="file"
							accept="image/*,video/*"
							multiple
							class="sr-only"
							onchange={(evento) => aggiungi(evento.currentTarget.files)}
						/>
					</label>

					<p class="mt-4 text-center text-sm italic text-avorio/70">
						Le foto e i video caricati compaiono nella galleria dopo qualche minuto: non serve caricarli di
						nuovo.
					</p>

					{#if caricamenti.length > 0}
						<p class="mt-8 text-center text-avorio/85" aria-live="polite">
							{#if inCorso}
								Caricamento in corso: {completati} di {caricamenti.length}
							{:else if falliti > 0}
								{completati} caricati, {falliti} non riusciti
							{:else}
								Grazie! {completati === 1 ? 'File caricato' : `${completati} file caricati`}.
							{/if}
						</p>

						<ul class="mt-4 space-y-3">
							{#each caricamenti as caricamento (caricamento.id)}
								<li
									class="flex items-center gap-4 rounded-sm border border-oro/20 bg-verde-scuro/50 p-3"
								>
									<div
										class="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-sm bg-verde-chiaro text-oro"
									>
										{#if caricamento.anteprima}
											<img
												src={caricamento.anteprima}
												alt=""
												class="h-full w-full object-cover"
											/>
										{:else if caricamento.stato === 'fatto'}
											✓
										{:else if caricamento.stato === 'errore'}
											<span class="text-bacca">!</span>
										{:else}
											…
										{/if}
									</div>

									<div class="min-w-0 flex-grow">
										<p class="truncate text-sm">{caricamento.nome}</p>
										{#if caricamento.stato === 'errore'}
											<p class="text-sm text-[#F08A8F]">{caricamento.errore}</p>
										{:else if caricamento.stato === 'fatto'}
											<p class="text-sm text-oro">Caricato</p>
										{:else}
											<div class="mt-2 h-1 overflow-hidden rounded-full bg-avorio/15">
												<div
													class="h-full bg-oro transition-all"
													style="width: {caricamento.avanzamento}%"
												></div>
											</div>
										{/if}
									</div>

									{#if caricamento.stato === 'errore' && (caricamento.file.type.startsWith('image/') || caricamento.file.type.startsWith('video/'))}
										<button
											class="flex-shrink-0 text-sm text-oro underline underline-offset-4 hover:text-oro-chiaro"
											onclick={() => riprova(caricamento)}
										>
											Riprova
										</button>
									{/if}
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{:else}
				<div class="scheda p-8 py-16 text-center">
					<p class="text-lg text-avorio/85">Dal giorno del matrimonio potrete caricare qui le vostre foto.</p>
				</div>
			{/if}
		</div>

		<!-- Galleria -->
		{#if galleriaDisponibile || galleria.length > 0}
			<section class="mx-auto mt-16 max-w-5xl">
				<h2 class="titolo-sezione mb-3 text-center">La Galleria</h2>
				<p class="mb-8 text-center text-sm italic text-avorio/70">
					Le nuove foto possono impiegare qualche minuto a comparire qui.
				</p>

				{#if galleria.length === 0}
					<p class="text-center text-avorio/70">Ancora nessuna foto: la prima potrebbe essere la vostra!</p>
				{:else}
					<ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
						{#each galleria as elemento, indice (elemento.chiave)}
							<li>
								<button
									type="button"
									onclick={() => apri(indice)}
									class="group relative block aspect-square w-full overflow-hidden rounded-sm border border-oro/30 bg-verde-chiaro"
								>
									<img
										src={elemento.miniatura}
										alt={elemento.autore
											? `${elemento.tipo === 'video' ? 'Video' : 'Foto'} di ${elemento.autore}`
											: elemento.tipo === 'video'
												? 'Video di un invitato'
												: 'Foto di un invitato'}
										loading="lazy"
										class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
									/>
									{#if elemento.tipo === 'video'}
										<span
											class="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-verde-scuro/80 text-oro"
											aria-hidden="true"
										>
											▶
										</span>
									{/if}
									{#if elemento.autore}
										<span
											class="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-verde-scuro/90 to-transparent px-2 pb-1.5 pt-6 text-xs text-avorio"
										>
											{elemento.autore}
										</span>
									{/if}
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/if}

		<div class="mx-auto max-w-2xl">
			<div class="mt-10 text-center">
				<a href="{base}/" class="text-oro underline underline-offset-4 hover:text-oro-chiaro">
					← Torna all'inizio
				</a>
			</div>
		</div>
	</div>
</div>

{#if inVista}
	<div
		class="fixed inset-0 z-[100] flex flex-col bg-verde-scuro/95 backdrop-blur-sm"
		role="dialog"
		aria-modal="true"
		aria-label="Visualizzatore di foto e video"
		tabindex="-1"
		data-lenis-prevent
		use:inPrimoPiano
		use:scorrimento
	>
		<!-- Toccando lo sfondo il visualizzatore si chiude -->
		<button
			type="button"
			class="absolute inset-0 cursor-default"
			aria-label="Chiudi il visualizzatore"
			tabindex="-1"
			onclick={chiudi}
		></button>

		<div class="pointer-events-none relative flex items-center justify-between px-4 py-3">
			<p class="text-sm text-avorio/80">
				{(aperto ?? 0) + 1} di {galleria.length}{inVista.autore ? ` · ${inVista.autore}` : ''}
			</p>
			<button
				bind:this={pulsanteChiudi}
				type="button"
				class="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-oro/50 text-oro hover:bg-oro/15"
				aria-label="Chiudi"
				onclick={chiudi}
			>
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</div>

		<div class="pointer-events-none relative flex min-h-0 flex-grow items-center justify-center px-2 pb-4 md:px-16">
			{#key inVista.chiave}
				{#if inVista.tipo === 'video'}
					<!-- svelte-ignore a11y_media_has_caption -->
					<video
						src={inVista.completo}
						poster={inVista.miniatura}
						controls
						autoplay
						playsinline
						class="pointer-events-auto max-h-full max-w-full border border-oro/40"
					></video>
				{:else}
					<img
						src={inVista.completo}
						alt={inVista.autore ? `Foto di ${inVista.autore}` : 'Foto di un invitato'}
						class="pointer-events-auto max-h-full max-w-full border border-oro/40 object-contain"
					/>
				{/if}
			{/key}

			{#if galleria.length > 1}
				<button
					type="button"
					class="pointer-events-auto absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-oro/50 bg-verde-scuro/70 text-oro hover:bg-oro/15 md:left-4"
					aria-label="Precedente"
					onclick={() => sposta(-1)}
				>
					<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
					</svg>
				</button>
				<button
					type="button"
					class="pointer-events-auto absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-oro/50 bg-verde-scuro/70 text-oro hover:bg-oro/15 md:right-4"
					aria-label="Successiva"
					onclick={() => sposta(1)}
				>
					<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</button>
			{/if}
		</div>
	</div>
{/if}
