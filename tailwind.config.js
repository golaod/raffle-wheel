/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{svelte,js}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--rw-ink)',
        panel: 'var(--rw-panel)',
        gold: 'var(--rw-gold)',
        goldDim: 'var(--rw-gold-dim)',
        flagRed: 'var(--rw-flag-red)',
        paper: 'var(--rw-paper)',
        muted: 'var(--rw-muted)',
        line: 'var(--rw-line)',
        btnBg: 'var(--rw-btn-bg)',
        btnBgHover: 'var(--rw-btn-bg-hover)',
        dangerBg: 'var(--rw-danger-bg)',
        dangerBgHover: 'var(--rw-danger-bg-hover)',
        dangerBorder: 'var(--rw-danger-border)',
        dangerText: 'var(--rw-danger-text)',
        warn: 'var(--rw-warn)'
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      boxShadow: {
        ticket: '0 20px 50px -20px rgba(0,0,0,0.6)'
      }
    }
  },
  plugins: []
};
