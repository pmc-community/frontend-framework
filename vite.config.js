import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    
    return {
        server: {
            host: '0.0.0.0' //dev server accessible in local net
        },
        base: './',
        plugins: [react()],
        build: {
            chunkSizeWarningLimit: 1500,
            outDir: 'dist',
            minify: 'esbuild',
            cssMinify: true, 
            sourcemap: false,
            rollupOptions: {
                output: {
                    codeSplitting: false,
                    // Single JS bundle – mirrors the CRA build that copies one JS file
                    // Fixed names to be easy to include them in external apps
                    manualChunks: undefined,
                    entryFileNames: 'assets/index.js',
                    chunkFileNames: 'assets/[name].js',
                    assetFileNames: 'assets/[name].[ext]',
                },
            },
        },
    };
});
