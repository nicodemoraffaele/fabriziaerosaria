import { loadLocaleAsync } from '$lib/i18n/i18n-util.async';

import type { LayoutLoad } from './$types';

// Tutte le pagine vengono generate come file statici
export const prerender = true;
export const trailingSlash = 'always';

export const load = (async (event) => {
	const { locale } = event.data;
	await loadLocaleAsync(locale);

	return event.data;
}) satisfies LayoutLoad;
