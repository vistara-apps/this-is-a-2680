/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(220 80% 50%)',
        accent: 'hsl(170 70% 45%)',
        bg: 'hsl(225 10% 5%)',
        surface: 'hsl(220 15% 10%)',
        'text-primary': 'hsl(220 15% 95%)',
        'text-secondary': 'hsl(220 15% 65%)',
        border: 'hsl(220 15% 20%)',
        success: 'hsl(130 60% 50%)',
        warning: 'hsl(33 90% 50%)',
        danger: 'hsl(0 80% 50%)',
      },
      borderRadius: {
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
        'xl': '24px',
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '20px',
        'xl': '32px',
      },
      boxShadow: {
        'card': '0 2px 8px hsla(0, 0%, 0%, 0.3)',
        'modal': '0 12px 28px hsla(0,0%,0%,0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}