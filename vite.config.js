import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The 'base' property is crucial for setting the base public path
  // when deploying to a sub-directory or for serving static files.
  // We'll set it to './' to ensure relative paths for all assets.
  base: './',
  server: {
    proxy: {
      // Proxy all requests starting with /api
      '/api': {
        // Correctly target your deployed backend URL.
        target: 'https://pipelineremarks-ddbwdcbkgweecpfu.northeurope-01.azurewebsites.net',
        changeOrigin: true,
        secure: false, // For development, if backend is HTTP
        rewrite: (path) => path.replace(/^\/api/, '/api'), 
      },
    },
  },
  build: {
    // We explicitly tell Vite to build to the 'dist' folder.
    outDir: 'dist',
  },
});
