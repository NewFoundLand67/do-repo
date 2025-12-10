/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: '#FF5C00',
                success: '#0BDA51',
                background: {
                    DEFAULT: 'hsl(var(--background))',
                },
                foreground: {
                    DEFAULT: 'hsl(var(--foreground))',
                },
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))',
                },
                border: 'hsl(var(--border))',
            },
            fontFamily: {
                sans: ['Space Grotesk', '-apple-system', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                sm: '6px',
                md: '8px',
                lg: '12px',
                xl: '16px',
            },
            animation: {
                'float': 'float 3s ease-in-out infinite',
                'breathe': 'breathe 5s ease-in-out infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                breathe: {
                    '0%, 100%': {
                        opacity: '0.3',
                        transform: 'scale(1)',
                    },
                    '50%': {
                        opacity: '0.8',
                        transform: 'scale(1.1)',
                    },
                },
            },
        },
    },
    plugins: [],
}
