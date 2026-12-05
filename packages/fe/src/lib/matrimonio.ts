import { base } from '$app/paths';

// Tutti i dati del matrimonio in un unico posto: le pagine leggono da qui.

export const matrimonio = {
	nomi: 'Fabrizia & Rosaria',
	iniziali: 'F & R',

	// Indirizzo definitivo del sito
	sito: 'https://fabriziaerosaria.it',

	// Data e ora della cerimonia (ora italiana)
	data: '2026-12-30T11:00:00+01:00',
	dataTesto: '30 Dicembre 2026',
	giornoTesto: 'Mercoledì 30 Dicembre 2026',
	luogoTesto: 'Bacoli, Napoli',

	// Termine entro cui confermare la presenza
	scadenzaConferma: '23 Dicembre 2026',

	cerimonia: {
		ora: '11:00',
		nome: 'Sala Giunta',
		righe: ['Comune di Bacoli', 'Piazza Guglielmo Marconi', 'Via Roma 188', '80070 Bacoli (NA)'],
		mappa: 'Comune di Bacoli, Via Roma 188, 80070 Bacoli NA',
	},

	ricevimento: {
		ora: '18:00',
		nome: 'Lido Tibidabo',
		righe: ['Via Miliscola 57', '80070 Monte di Procida (NA)'],
		mappa: 'Lido Tibidabo, Via Miliscola 57, 80070 Monte di Procida NA',
	},

	// Regalo: se l'IBAN è vuoto, la sezione "Regalo" non viene mostrata.
	// DA SOSTITUIRE: questi sono dati di esempio (IBAN volutamente non valido)
	regalo: {
		intestatario: 'Fabrizia e Rosaria (esempio)',
		iban: 'IT00X0000000000000000000000',
	},

	// Tally: l'identificativo del modulo è l'ultima parte del link (tally.so/r/XXXXXX → 'XXXXXX')
	tallyModuloId: 'OQ5Wb8',

	// Cloudinary: il "cloud name" dell'account
	cloudinaryNome: 'vlv5tp1i',

	// Cloudinary: nome dell'"upload preset" di tipo "Unsigned", serve agli invitati per caricare le foto.
	// Se è vuoto, la pagina "Foto" mostra solo un avviso.
	cloudinaryPreset: 'fabriziaerosaria',

	// Prefisso dato ai file degli invitati (la cartella mostrata su Cloudinary è quella scelta nel preset)
	cloudinaryCartella: 'foto-invitati',
};

export function linkMappa(indirizzo: string): string {
	return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(indirizzo)}`;
}

/**
 * Restituisce l'indirizzo di una foto.
 * - percorso locale ("/immagini/foto.webp") o indirizzo completo: usato così com'è
 * - altrimenti è l'identificativo pubblico di Cloudinary, servito già ottimizzato
 */
export function foto(sorgente: string, larghezza = 900): string {
	if (sorgente.startsWith('http')) return sorgente;
	if (sorgente.startsWith('/')) return base + sorgente;
	if (!matrimonio.cloudinaryNome) return '';
	return `https://res.cloudinary.com/${matrimonio.cloudinaryNome}/image/upload/f_auto,q_auto,w_${larghezza}/${sorgente}`;
}
