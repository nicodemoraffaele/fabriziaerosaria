import type { Handle } from '@sveltejs/kit';

// Il sito è solo in italiano: niente rilevamento della lingua del browser.
export const handle = (async ({ event, resolve }) => {
	event.locals.locale = 'it';

	return resolve(event);
}) satisfies Handle;
