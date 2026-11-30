/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // `touch:` = puntero grueso (dedo), sin importar el ancho: un teléfono en horizontal supera 640 px y
      // `sm:` dejaría de aplicar los 16 px (anti-zoom de iOS) y los objetivos de 44 px. Va al final de los
      // breakpoints, así sus utilidades ganan sobre las de ancho. Fuente: MDN @media (pointer).
      screens: {
        touch: { raw: '(pointer: coarse)' },
      },
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        }
      }
    },
  },
  plugins: [],
}
