export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Geist', 'system-ui', 'sans-serif'],
        condensed: ['"Barlow Condensed"', 'Geist', 'system-ui', 'sans-serif'],
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        porcelain: '#F5F5F2',
        paper: '#FFFFFF',
        stone: '#ECECE8',
        ink: '#0B0C0E',
        graphite: '#3A3D42',
        mute: '#6E7178',
        giemsa: '#B3245F',
        bio: '#0F8A5F',
      },
    },
  },
  plugins: [],
};
