#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

/**
 * Strips everything that is illegal in a JS identifier, and makes sure
 * the result doesn't start with a digit (since "C" + name must be a valid
 * class identifier: C123Worker would already be valid because of the "C"
 * prefix, but we sanitize defensively anyway).
 */
function toClassNamePart(rawName) {
    // keep letters, digits, $ and _ only
    let cleaned = rawName.replace(/[^a-zA-Z0-9_$]/g, '');

    // if nothing usable is left, fall back to a generic name
    if (!cleaned) cleaned = 'Worker';

    // capitalize first letter for conventional PascalCase (e.g. "myWorker" -> "MyWorker")
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

    return cleaned;
}

/**
 * Sanitizes the raw name for safe use as a filesystem file name
 * (different rules than JS identifiers: dashes/underscores are fine,
 * only things illegal on disk / confusing get removed).
 */
function toFileNamePart(rawName) {
    return rawName
        .trim()
        .replace(/[\\/:*?"<>|\s]+/g, '_'); // strip path separators, wildcards, whitespace, etc.
}

function main() {
    const rawName = process.argv[2];
    const force = process.argv.includes('--force');

    if (!rawName) {
        console.error('Usage: node scripts/create-worker-class.mjs <workerName> [--force]');
        process.exit(1);
    }

    const templatePath = path.join(__dirname, 'templates', 'worker-class.template.js');
    if (!fs.existsSync(templatePath)) {
        console.error(`Template not found at ${templatePath}`);
        process.exit(1);
    }

    const targetDir = path.join(projectRoot, 'src', 'lib');
    fs.mkdirSync(targetDir, { recursive: true });

    const fileNamePart = toFileNamePart(rawName);
    const targetFile = path.join(targetDir, `${fileNamePart}-class.js`);

    if (fs.existsSync(targetFile) && !force) {
        console.error(`Class file already exists at ${targetFile}. Use --force to overwrite, or choose a different name.`);
        process.exit(1);
    }

    const classNamePart = toClassNamePart(rawName);

    let templateContent = fs.readFileSync(templatePath, 'utf8');
    templateContent = templateContent.replace(/__WORKER_CLASS_NAME__/g, classNamePart);

    fs.writeFileSync(targetFile, templateContent, 'utf8');
    console.log(`✔ Class created: ${path.relative(projectRoot, targetFile)}  (class C${classNamePart})`);
}

main();