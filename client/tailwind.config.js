/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: '#f9fafb',
        surface: '#fff',
        primary: '#6366f1',
        secondary: '#f1f5f9',
        accent: '#6366f1',
        muted: '#e5e7eb',
        text: '#18181b',
        subtle: '#64748b',
      },
    },
  },
  plugins: [],
};