/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx,mdx}', './components/**/*.{ts,tsx}', './content/**/*.mdx'],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        muted: '#4B5563',
        subtle: '#636975', // #6B7280 darkened slightly for AA contrast on #F5F5F5
        line: '#E5E7EB',
        soft: '#F5F5F5',
        hero: '#EFEFEF',
        accent: { DEFAULT: '#F26522', hover: '#E05A1A', ink: '#B9430B' },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-inter-tight)', 'var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: { site: '1440px' },
      borderRadius: { card: '16px' },
      transitionTimingFunction: {
        brand: 'cubic-bezier(.25,.1,.25,1)',
        sheet: 'cubic-bezier(.32,.72,0,1)',
      },
      fontSize: {
        label: ['0.8125rem', { lineHeight: '1.25rem' }],
      },
    },
  },
  plugins: [],
};
