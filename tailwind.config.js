/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-container': '#ffbf00',
        'on-primary': '#402d00',
        'on-background': '#e2e2e2',
        'on-surface-variant': '#d4c5ab',
        'surface': '#131313',
        'surface-container': '#1f1f1f',
        'surface-container-highest': '#353535',
        'outline': '#9c8f78',
      },
      borderWidth: {
        'border-width-standard': '4px',
        'border-width-thick': '8px',
      },
      spacing: {
        'touch-target-min': '96px',
        'gutter': '16px',
        'margin-page': '24px',
      },
      fontFamily: {
        'body-md': ['Atkinson Hyperlegible Next'],
        'body-lg': ['Atkinson Hyperlegible Next'],
        'headline-md': ['Atkinson Hyperlegible Next'],
        'headline-lg': ['Atkinson Hyperlegible Next'],
        'label-lg': ['Atkinson Hyperlegible Next'],
        'display-lg': ['Atkinson Hyperlegible Next'],
      },
      fontSize: {
        'body-md': ['24px', { lineHeight: '1.5', fontWeight: '500' }],
        'body-lg': ['32px', { lineHeight: '1.4', fontWeight: '600' }],
        'headline-md': ['40px', { lineHeight: '1.2', fontWeight: '700' }],
        'headline-lg': ['48px', { lineHeight: '1.2', letterSpacing: '0.01em', fontWeight: '700' }],
        'label-lg': ['24px', { lineHeight: '1.2', fontWeight: '700' }],
        'display-lg': ['56px', { lineHeight: '1.1', letterSpacing: '-0.01em', fontWeight: '800' }],
      },
    },
  },
  plugins: [],
}
