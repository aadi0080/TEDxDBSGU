/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'ted-red': '#EB0028',
        'btn-red': '#E8192C',
        ink: '#0E0E0E',
        maroon: '#370D0D',
        'dark-maroon': '#2B0A0A',
        deep: '#0E0100',
        cream: '#F5E6D8',
        taupe: '#A18C84',
        line: '#3D0E0E',
        accent: '#862424',
      },
      fontFamily: {
        display: ['Marcellus', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
