#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

function loadEnv(envPath) {
    const env = {};
    if (!fs.existsSync(envPath)) return env;
    const content = fs.readFileSync(envPath, 'utf8');
    content.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) return;
        const key = trimmed.slice(0, eqIdx).trim();
        let value = trimmed.slice(eqIdx + 1).trim();
        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        ) {
            value = value.slice(1, -1);
        }
        env[key] = value;
    });
    return env;
}

function main() {
    const workerName = process.argv[2];

    if (!workerName) {
        console.error('Usage: node scripts/create-worker.mjs <workerFileName>');
        process.exit(1);
    }

    // .env can override via a real env var too (e.g. in CI)
    const env = { ...loadEnv(path.join(projectRoot, '.env')), ...process.env };

    const appName = env.VITE_APP_NAME;
    if (!appName) {
        console.error('VITE_APP_NAME not found in .env or process.env. Aborting.');
        process.exit(1);
    }

    const templatePath = path.join(__dirname, 'templates', 'worker.template.js');
    if (!fs.existsSync(templatePath)) {
        console.error(`Template not found at ${templatePath}`);
        process.exit(1);
    }

    const targetDir = path.join(projectRoot, 'public', appName, 'workers');
    // recursive:true creates it if missing, and is a safe no-op if it already exists
    fs.mkdirSync(targetDir, { recursive: true });

    const safeName = workerName.replace(/\.js$/i, '');
    const targetFile = path.join(targetDir, `${safeName}.js`);

    if (fs.existsSync(targetFile)) {
        console.error(`Worker already exists at ${targetFile}. Choose a different name or delete it first.`);
        process.exit(1);
    }

    let templateContent = fs.readFileSync(templatePath, 'utf8');
    templateContent = templateContent
        .replace(/__WORKER_NAME__/g, safeName)
        .replace(/__WORKER_LABEL__/g, safeName.toUpperCase());

    fs.writeFileSync(targetFile, templateContent, 'utf8');
    console.log(`✔ Worker created: ${path.relative(projectRoot, targetFile)}`);
}

main();