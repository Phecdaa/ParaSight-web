export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paper: '#F6F8F9',
        stage: '#FFFFFF',
        deep: '#0B252C',
        wash: '#EAF0F3',
        hairline: '#DCE4E8',
        ink: '#0F1D22',
        muted: '#445860',
        clinical: {
          DEFAULT: '#0E7490',
          hover: '#0A5B71',
        },
      },
    },
  },
  plugins: [],
};
