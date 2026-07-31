import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {workerDiscoveryPlugin} from './plugins/worker-discovery-plugin'

export default defineConfig({
  
  server: {
    host: '0.0.0.0' //dev server accessible in local net
  },
  base: './',
  plugins: [
    workerDiscoveryPlugin(), // <-- must be before react()
    react() 
  ],
  //logLevel: 'warn', // warnings + errors, remove or comment this line for all messages during npm run dev or npm run build
  resolve: {
    dedupe: ['react', 'react-dom'],
  },

});