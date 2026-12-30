/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        bg: '#0B0B0C',
        surface: '#111315',
        card: '#16181D',
        border: '#27272A',
        text: { DEFAULT: '#F5F5F5', muted: '#A1A1AA' },
        accent: { DEFAULT: '#2563EB', hover: '#1D4ED8' },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      borderRadius: { lg: '10px' },
      boxShadow: { soft: '0 1px 2px rgba(0,0,0,0.4), 0 1px 1px rgba(0,0,0,0.2)' },
    },
  },
  plugins: [],
};
