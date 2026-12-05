/** @type {import('tailwindcss').Config} */
const config = {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				// Colori presi dall'invito: verde bosco, oro, rosso bacca, avorio
				verde: {
					DEFAULT: '#12261C',
					chiaro: '#1D3A2B',
					scuro: '#0A1710',
				},
				pino: {
					DEFAULT: '#2F5A40',
					chiaro: '#3F7353',
				},
				oro: {
					DEFAULT: '#D8B66A',
					chiaro: '#F0DCA4',
					scuro: '#A8873F',
				},
				bacca: {
					DEFAULT: '#B8232C',
					scuro: '#8C1820',
				},
				avorio: {
					DEFAULT: '#F6F0E1',
					scuro: '#CFC8B4',
				},
			},
			fontFamily: {
				// Corsivo calligrafico per i nomi, serif classico per tutto il resto
				nomi: ['Pinyon Script', 'cursive'],
				serif: ['Lora', 'Georgia', 'serif'],
				sans: ['Lora', 'Georgia', 'serif'],
			},
			spacing: {
				sezione: '6rem',
				'sezione-piccola': '3rem',
			},
			animation: {
				comparsa: 'comparsa 1.2s ease-in-out both',
				salita: 'salita 0.9s ease-out both',
			},
			keyframes: {
				comparsa: {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' },
				},
				salita: {
					'0%': { transform: 'translateY(20px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
			},
		},
	},
	plugins: [],
};

module.exports = config;
