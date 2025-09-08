const { withUt } = require("uploadthing/tw")

/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      screens: {
        'xs': '475px',
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        'rabbit-primary': "hsl(var(--rabbit-primary))",
        'rabbit-secondary': "hsl(var(--rabbit-secondary))",
        'rabbit-accent': "hsl(var(--rabbit-accent))",
        'rabbit-neutral': "hsl(var(--rabbit-neutral))",
        'rabbit-success': "hsl(var(--rabbit-success))",
        'rabbit-warning': "hsl(var(--rabbit-warning))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    function({ addUtilities, theme }) {
      addUtilities({
        // Base pixel styles
        '.pixel-crisp': {
          'image-rendering': 'pixelated',
          'image-rendering': '-moz-crisp-edges',
          'image-rendering': 'crisp-edges',
        },
        
        // Modern pixel borders
        '.pixel-border': {
          'border': '1px solid hsl(var(--border))',
          'border-radius': '3px',
        },
        '.pixel-border-thick': {
          'border': '2px solid hsl(var(--border))',
          'border-radius': '4px',
        },
        
        // Hover effects
        '.pixel-hover': {
          'transition': 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          'cursor': 'pointer',
        },
        '.pixel-hover:hover': {
          'transform': 'translateY(-1px)',
          'box-shadow': '0 4px 12px hsl(var(--rabbit-primary) / 0.15)',
        },
        
        // Modern buttons
        '.btn-pixel': {
          'display': 'inline-flex',
          'align-items': 'center',
          'justify-content': 'center',
          'padding': '0.5rem 1rem',
          'background': 'hsl(var(--rabbit-primary))',
          'color': 'hsl(var(--primary-foreground))',
          'border': '1px solid hsl(var(--rabbit-primary))',
          'border-radius': '4px',
          'font-weight': '500',
          'transition': 'all 0.15s ease',
          'cursor': 'pointer',
        },
        '.btn-pixel:hover': {
          'background': 'hsl(var(--rabbit-primary) / 0.9)',
          'transform': 'translateY(-1px)',
          'box-shadow': '0 4px 12px hsl(var(--rabbit-primary) / 0.25)',
        },
        '.btn-pixel:active': {
          'transform': 'translateY(0)',
        },
        
        // Secondary button
        '.btn-pixel-secondary': {
          'display': 'inline-flex',
          'align-items': 'center',
          'justify-content': 'center',
          'padding': '0.5rem 1rem',
          'background': 'transparent',
          'color': 'hsl(var(--rabbit-primary))',
          'border': '1px solid hsl(var(--rabbit-primary))',
          'border-radius': '4px',
          'font-weight': '500',
          'transition': 'all 0.15s ease',
          'cursor': 'pointer',
        },
        '.btn-pixel-secondary:hover': {
          'background': 'hsl(var(--rabbit-accent))',
          'transform': 'translateY(-1px)',
        },
        
        // Cards
        '.card-pixel': {
          'background': 'hsl(var(--card))',
          'border': '1px solid hsl(var(--border))',
          'border-radius': '6px',
          'padding': '1.5rem',
          'transition': 'all 0.15s ease',
        },
        '.card-pixel:hover': {
          'border-color': 'hsl(var(--rabbit-primary) / 0.3)',
          'transform': 'translateY(-2px)',
          'box-shadow': '0 8px 25px hsl(var(--rabbit-primary) / 0.1)',
        },
        
        // Rabbit themed elements
        '.rabbit-gradient': {
          'background': 'linear-gradient(135deg, hsl(var(--rabbit-primary)), hsl(var(--rabbit-secondary)))',
        },
        '.rabbit-gradient-text': {
          'background': 'linear-gradient(135deg, hsl(var(--rabbit-primary)), hsl(var(--rabbit-secondary)))',
          'background-clip': 'text',
          'color': 'transparent',
        },
        '.rabbit-glow': {
          'box-shadow': '0 0 20px hsl(var(--rabbit-primary) / 0.3)',
        },
        
        // Status indicators  
        '.status-success': {
          'background': 'hsl(var(--rabbit-success) / 0.1)',
          'color': 'hsl(var(--rabbit-success))',
          'border': '1px solid hsl(var(--rabbit-success) / 0.3)',
          'border-radius': '4px',
          'padding': '0.25rem 0.5rem',
          'font-size': '0.875rem',
          'font-weight': '500',
        },
        
        // Theme toggle specific
        '.theme-toggle': {
          'position': 'relative',
          'background': 'hsl(var(--card))',
          'border': '1px solid hsl(var(--border))',
          'border-radius': '6px',
          'padding': '0.5rem',
          'transition': 'all 0.15s ease',
        },
        '.theme-toggle:hover': {
          'border-color': 'hsl(var(--rabbit-primary))',
          'box-shadow': '0 2px 8px hsl(var(--rabbit-primary) / 0.15)',
        },
        
        // Focus styles
        '.pixel-focus': {
          'outline': 'none',
        },
        '.pixel-focus:focus': {
          'outline': '2px solid hsl(var(--rabbit-primary))',
          'outline-offset': '2px',
        },
        
        // Icon buttons
        '.btn-icon-pixel': {
          'display': 'inline-flex',
          'align-items': 'center',
          'justify-content': 'center',
          'width': '2.5rem',
          'height': '2.5rem',
          'background': 'hsl(var(--background))',
          'color': 'hsl(var(--foreground))',
          'border': '2px solid hsl(var(--border))',
          'border-radius': '0.5rem',
          'transition': 'all 0.2s ease',
          'cursor': 'pointer',
        },
        '.btn-icon-pixel:hover': {
          'border-color': 'hsl(var(--accent))',
          'background': 'hsl(var(--secondary) / 0.5)',
          'transform': 'scale(0.95)',
        },
        
        '.btn-icon-pixel-sm': {
          'display': 'inline-flex',
          'align-items': 'center',
          'justify-content': 'center',
          'width': '2rem',
          'height': '2rem',
          'background': 'hsl(var(--background))',
          'color': 'hsl(var(--foreground))',
          'border': '1px solid hsl(var(--border))',
          'border-radius': '0.375rem',
          'transition': 'all 0.2s ease',
          'cursor': 'pointer',
        },
        '.btn-icon-pixel-sm:hover': {
          'border-color': 'hsl(var(--accent))',
          'background': 'hsl(var(--secondary) / 0.5)',
          'transform': 'scale(0.95)',
        },
        
        // Disabled states
        '.btn-pixel:disabled': {
          'opacity': '0.5',
          'cursor': 'not-allowed',
          'transform': 'none',
        },
        '.btn-pixel-secondary:disabled': {
          'opacity': '0.5',
          'cursor': 'not-allowed',
          'transform': 'none',
        },
        
        // Loading states
        '.loading-pulse': {
          'animation': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        },
      })
    }
  ],
}

module.exports = withUt(config)