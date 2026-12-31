/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        house: '#140405', // the room with the lights down
        seat: '#2b090d',
        velvet: '#a8101f',
        screen: '#fbeee6',
        dim: '#cdb3aa',
        alarm: '#ffb4a8',
      },
      fontFamily: {
        sans: ['Schibsted Grotesk', 'Helvetica Neue', 'Arial', 'sans-serif'],
        marquee: ['Big Shoulders Display', 'Impact', 'Arial Narrow', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
