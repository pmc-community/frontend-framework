#!/usr/bin/env node
import { fileURLToPath } from 'url';
import path from 'path';
import { spawnSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function run(scriptRelPath, args) {
    const scriptPath = path.join(__dirname, scriptRelPath);
    const result = spawnSync(process.execPath, [scriptPath, ...args], {
        stdio: 'inherit'
    });

    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

function main() {
    const args = process.argv.slice(2); // e.g. ["worker-4", "--force"]

    if (!args[0]) {
        console.error('Usage: node scripts/scaffold-worker.mjs <workerName> [--force]');
        process.exit(1);
    }

    console.log('--- Creating worker file ---');
    run('create-worker.mjs', args);

    console.log('--- Creating worker class file ---');
    run('create-worker-class.mjs', args);

    console.log('✔ Worker + class scaffolding complete.');
}

main();