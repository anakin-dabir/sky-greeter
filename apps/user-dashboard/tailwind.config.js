/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",               
    "./src/**/*.{js,ts,jsx,tsx}",  
    "../../apps/another-app/src/**/*.{js,ts,jsx,tsx}",  
    "../../packages/shared-components/src/**/*.{js,ts,jsx,tsx}" 
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
