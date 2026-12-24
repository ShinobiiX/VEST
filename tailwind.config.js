/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: '#020408',
        obsidian: '#040812',
        'deep-navy': '#061126',
        'midnight-blue': '#0A1C3C',
        'royal-blue': '#0F326A',
        'electric-blue': '#0A6CFF',
        'neon-blue': '#00B8FF',
        'ice-blue': '#8ED8FF',
        'ice-white': '#F4F7FF',
        'muted-text': '#7E8FA8',
        rule: 'rgba(142, 216, 255, 0.14)',
        'rule-strong': 'rgba(0, 184, 255, 0.38)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
