import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
    loadEnv(mode, process.cwd(), "");

    return {
        server: {
            host: "0.0.0.0",
        },

        base: "./",

        plugins: [react()],

        build: {
            outDir: "dist",
            chunkSizeWarningLimit: 1000,

            minify: "esbuild",
            cssMinify: true,
            sourcemap: false,

            rollupOptions: {
                output: {
                    entryFileNames: "assets/index.js",
                    chunkFileNames: "assets/chunks/[name]-[hash].js",
                    assetFileNames: "assets/[name]-[hash].[ext]",

                    manualChunks(id) {

                        if (id.includes("@mui/x-data-grid")) {
                            return "mui-datagrid";
                        }

                        if (id.includes("@mui/material")) {
                            return "mui";
                        }

                        if (id.includes("@emotion")) {
                            return "emotion";
                        }

                        if (id.includes("node_modules")) {
                            return "vendor";
                        }
                    }
                }
            }        
        },
    };
});