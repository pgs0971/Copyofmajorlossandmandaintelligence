import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // The 'define' option is used to statically replace variables in your code during build time.
  // This is the standard way to expose your VITE_ prefixed environment variables to your client-side code.
  define: {
    // We are telling Vite to find all occurrences of `process.env.API_KEY` in our app's source code
    // and replace it with the value of `process.env.VITE_API_KEY`.
    //
    // Vite automatically loads variables from a `.env` file in your project root
    // if they are prefixed with `VITE_`.
    // So, for this to work, you must create a file named `.env` in your project's root directory
    // and add the following line (replace the placeholder with your actual key):
    // VITE_API_KEY="AIzaSy...your...key"
    'process.env.API_KEY': JSON.stringify(process.env.VITE_API_KEY)
  }
});
