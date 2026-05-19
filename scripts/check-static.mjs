import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const files = [];

async function walk(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (['assets', 'node_modules'].includes(item.name)) continue;
    const path = join(dir, item.name);
    if (item.isDirectory()) await walk(path);
    else if (/\.(html|js|css)$/.test(item.name)) files.push(path);
  }
}

await walk(root);

const htmlFiles = files.filter((file) => file.endsWith('.html'));
let failed = false;
for (const file of htmlFiles) {
  const text = await readFile(file, 'utf8');
  if (text.includes('../config.js')) {
    console.error(`Bad config path in ${file}`);
    failed = true;
  }
  if (!text.includes('api-compat.js')) {
    console.error(`Missing api-compat.js in ${file}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(`Checked ${files.length} static files. Original files use local config and API compatibility layer.`);
