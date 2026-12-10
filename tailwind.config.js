export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        condensed: ['"Barlow Condensed"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        porcelain: '#F5F5F2',
        paper: '#FFFFFF',
        stone: '#ECECE8',
        ink: '#0B0C0E',
        graphite: '#3A3D42',
        mute: '#595C63',
        giemsa: '#B3245F',
        bio: '#0F8A5F',
      },
    },
  },
  plugins: [],
};
