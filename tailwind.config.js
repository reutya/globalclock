/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Mono', 'Consolas', 'monospace'],
      },
      colors: {
        accent:       '#3b82f6',
        'accent-dim': '#2563eb',
        success:      '#10b981',
        warn:         '#f59e0b',
        danger:       '#ef4444',
      },
      backdropBlur: {
        xs: '4px',
      },
    },
  },
  plugins: [],
}
