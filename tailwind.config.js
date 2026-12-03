export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: '#050607',
        graphite: '#0E1013',
        panel: '#14171C',
        alabaster: '#F3F2EE',
        ivory: '#FAFAF8',
        mist: '#8B9099',
        crimson: {
          DEFAULT: '#E11D48',
          soft: '#FB7185',
        },
        bio: {
          DEFAULT: '#10B981',
          soft: '#34D399',
        },
      },
    },
  },
  plugins: [],
};
