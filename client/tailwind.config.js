/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: '#f6f4ef',
        aqua: '#7dd3c6',
        ink: '#0f172a',
        coral: '#ff8c61',
        mist: '#e5efff',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        floating: '0 24px 48px rgba(15, 23, 42, 0.14)',
      },
    },
  },
  plugins: [],
}
