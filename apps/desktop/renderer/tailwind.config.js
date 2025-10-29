/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      boxShadow: {
        'genesis': '0 10px 30px rgba(0,0,0,.06)',
      },
      colors: {
        // Optional: tiny tweaks to stay faithful to Genesis look
        surface: {
          light: '#FFFFFF',
          dark: '#12151B',
        },
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
};

