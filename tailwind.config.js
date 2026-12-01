/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
        },
        warning: '#F59E0B',
        dashboard: {
          page: '#F9F9FF',
          ink: '#141B2B',
          muted: '#434655',
          soft: '#F1F3FF',
          line: '#E9EDFF',
          deep: '#004AC6',
          available: '#A6B9F7',
        },
        status: {
          'confirmed-bg': '#ECFDF5',
          'confirmed-text': '#047857',
          'pending-bg': '#FFFBEB',
          'pending-text': '#B45309',
          'checkin-bg': '#E9EDFF',
          'checkin-text': '#004AC6',
          'cancelled-bg': '#FEF2F2',
          'cancelled-text': '#B91C1C',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
