import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltePreprocess } from 'svelte-preprocess';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://kit.svelte.dev/docs/integrations#preprocessors
	// for more information about preprocessors
	preprocess: [
		vitePreprocess(),
		sveltePreprocess({
			postcss: true,
		}),
	],

	kit: {
		// Sito statico per GitHub Pages
		adapter: adapter({ fallback: '404.html' }),
		paths: {
			// Su GitHub Pages il sito vive in una sottocartella (/nome-del-repo):
			// il flusso di pubblicazione la passa in BASE_PATH. Con un dominio proprio resta vuota.
			// @ts-expect-error - `process` esiste in Node, mancano solo le definizioni di tipo
			base: process.env.BASE_PATH ?? '',
		},
		alias: {
			$lib: './src/lib',
			$components: './src/components',
			$services: './src/services',
			$app: '../../node_modules/@sveltejs/kit/types',
			'$project/ui': '../ui/src/',
		},
	},
	vitePlugin: {
		inspector: {
			toggleKeyCombo: 'meta-shift',
			showToggleButton: 'never',
		},
	},
};

export default config;
