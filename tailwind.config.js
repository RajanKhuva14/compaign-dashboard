/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef3f2',
          100: '#fee5e2',
          200: '#fecfca',
          300: '#fcafa5',
          400: '#f88171',
          500: '#ef5844',
          600: '#dc3a26',
          700: '#b92e1c',
          800: '#99291b',
          900: '#7f271d',
        },
        dark: {
          50: '#f6f6f7',
          100: '#e1e3e5',
          200: '#c3c6cb',
          300: '#9ea2aa',
          400: '#787e89',
          500: '#5f636e',
          600: '#4a4d56',
          700: '#3d3f46',
          800: '#2a2c31',
          900: '#1a1b1f',
          950: '#0f1012',
        }
      },
      fontFamily: {
        sans: ['Instrument Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
