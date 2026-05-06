import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const githubPagesBasePath = "/Etmam/";
const isGithubPagesDeploy = process.env.npm_lifecycle_event === "predeploy";

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  base: process.env.VITE_BASE_PATH || (isGithubPagesDeploy ? githubPagesBasePath : "/"),
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
})
