/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'agro-green': '#2F855A',
                'agro-light': '#F0FFF4',
            }
        },
    },
    plugins: [],
}
