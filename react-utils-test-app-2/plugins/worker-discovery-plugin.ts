import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { loadEnv } from 'vite';

export function workerDiscoveryPlugin(): Plugin {
  let env: Record<string, string> = {};

  return {
    name: 'worker-discovery-plugin',

    configResolved(config) {
      env = loadEnv(config.mode, config.root, '');
    },

    resolveId(id) {
      if (id === 'virtual:workers') {
        return id;
      }
    },

    load(id) {
      if (id !== 'virtual:workers') return;

      const workersDir = path.resolve(
        process.cwd(),
        `public/${env.VITE_APP_NAME}/workers`
      );

      // No workers directory -> export an empty array
      if (!fs.existsSync(workersDir)) {
        return `
          export const workers = [];
        `;
      }

      const files = fs
        .readdirSync(workersDir)
        .filter((f) => /\.(js|ts)$/.test(f))
        .filter(
          (f) =>
            f !== 'worker-processor.js' &&
            f !== 'worker-processor.ts'
        );

      return `
        export const workers = ${JSON.stringify(files)};
      `;
    },
  };
}