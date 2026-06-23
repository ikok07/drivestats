/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './hooks/**/*.{js,jsx,ts,tsx}',
    './contexts/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Design system — direct values (no CSS var indirection for React Native)
        background: '#FFFFFF',
        foreground: '#0A0A0A',
        surface: '#F5F5F5',
        muted: '#6B7280',       // gray secondary text  (text-muted)
        subtle: '#9CA3AF',      // placeholder, tertiary text
        border: '#E5E7EB',
        // Green — CTA ONLY
        green: '#2FA084',
        'green-light': '#6FCF97',
        'green-dark': '#1F6F5F',
        // Dark onboarding hero
        hero: '#0F172A',
        // Destructive
        destructive: '#EF4444',
        // Aliases
        white: '#FFFFFF',
        card: '#FFFFFF',
      },
      borderRadius: {
        xl: 12,
        '2xl': 16,
        '3xl': 24,
      },
    },
  },
  plugins: [],
};
