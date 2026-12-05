# Registro di sviluppo - Sito del matrimonio

**Sito del matrimonio di Fabrizia & Rosaria**
**Data**: Mercoledì 30 Dicembre 2026
**Dominio**: da definire

---

## Dati dell'evento

Tutti i dati stanno in un solo file: `packages/fe/src/lib/matrimonio.ts`.

- **Cerimonia**: ore 11:00, Sala Giunta, Comune di Bacoli, Piazza Guglielmo Marconi, Via Roma 188, 80070 Bacoli (NA)
- **Ricevimento**: ore 18:00, Lido Tibidabo, Via Miliscola 57, 80070 Monte di Procida (NA)
- **Termine per la conferma**: 23 Dicembre 2026
- **Lingua**: solo italiano

## Stile (ripreso dall'invito)

Definito in `packages/tailwind-config/tailwind.config.cjs` e `packages/fe/src/app.postcss`.

| Colore   | Valore                                        | Uso                       |
| -------- | --------------------------------------------- | ------------------------- |
| `verde`  | `#12261C` (chiaro `#1D3A2B`, scuro `#0A1710`) | sfondo                    |
| `pino`   | `#2F5A40`                                     | rametti                   |
| `oro`    | `#D8B66A` (chiaro `#F0DCA4`, scuro `#A8873F`) | titoli, cornici, pulsanti |
| `bacca`  | `#B8232C`                                     | bacche rosse              |
| `avorio` | `#F6F0E1`                                     | testi                     |

- **Nomi e titoli**: Pinyon Script (`font-nomi`)
- **Testi**: Lora (`font-serif`)
- **Decorazioni**: `Rametto.svelte` (rami di pino con bacche), `Divisore.svelte` (filo dorato con cuori), `Scintille.svelte` (pulviscolo dorato e neve), classe `.cornice` (riquadro dorato a doppio filo)

## Pagine

| Indirizzo           | File                                   | Contenuto                               |
| ------------------- | -------------------------------------- | --------------------------------------- |
| `/`                 | `routes/+page.svelte`                  | nomi, data, conto alla rovescia, luoghi |
| `/la-nostra-storia` | `routes/la-nostra-storia/+page.svelte` | tappe della storia, animate con GSAP    |
| `/informazioni`     | `routes/informazioni/+page.svelte`     | quando, dove (con mappe)                |
| `/conferma`         | `routes/conferma/+page.svelte`         | modulo Tally di conferma presenza       |

## Tecnologie

SvelteKit 2 + Svelte 5, Tailwind CSS 3, GSAP (ScrollTrigger), Lenis, dayjs, Tally per il modulo, Cloudinary per le foto.

## Da fare

- [ ] Tally: inserire l'identificativo del modulo in `tallyModuloId` (`matrimonio.ts`)
- [ ] Cloudinary: inserire il nome dell'account in `cloudinaryNome` (`matrimonio.ts`); nelle tappe basta poi indicare l'identificativo pubblico della foto nel campo `immagine`
- [ ] Scrivere date e racconti veri nelle tappe di `la-nostra-storia`
- [ ] Scegliere il dominio e pubblicare

## Avvio

```bash
cd packages/fe
yarn vite        # sviluppo, su http://localhost:5173
yarn build:prod  # compilazione finale
```
