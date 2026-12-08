/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#4A2E1B',
          hover: '#3A2314',
          soft: '#F1E8DF',
        },
        accent: '#C5A059',
        tertiary: '#9B6B43',
        surface: {
          page: '#FDFBF7',
          DEFAULT: '#FFFFFF',
          field: '#EFEDEA',
        },
        ink: '#2A1E15',
        muted: '#6B625A',
        line: '#D9D4CE',
        danger: '#8E4B3D',
        warning: '#F59E0B',
        dashboard: {
          page: '#FDFBF7',
          ink: '#2A1E15',
          muted: '#6B625A',
          soft: '#F1E8DF',
          line: '#D9D4CE',
          deep: '#4A2E1B',
          available: '#C5A059',
        },
        status: {
          'confirmed-bg': '#E9EEE7',
          'confirmed-text': '#52674F',
          'pending-bg': '#F2EBDD',
          'pending-text': '#7A612D',
          'checkin-bg': '#F1E8DF',
          'checkin-text': '#4A2E1B',
          'cancelled-bg': '#F2E4DF',
          'cancelled-text': '#8E4B3D',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        display: ['"Playfair Display"', 'serif'],
      },
    },
  },
  plugins: [],
}
