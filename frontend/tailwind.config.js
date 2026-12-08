/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#070b16',
          900: '#0c1222',
          800: '#131c33',
        },
      },
      boxShadow: {
        'teal-glow': '0 0 30px -5px rgba(20, 184, 166, 0.35)',
        'violet-glow': '0 0 35px -5px rgba(139, 92, 246, 0.30)',
      },
    },
  },
  plugins: [],
};
