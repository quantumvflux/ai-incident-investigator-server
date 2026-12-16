import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd(), 'src/generated/prisma');
const pattern = /(from\s*['"])(\.{1,2}\/[^'"]+?)(['"])/g;

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (!entry.name.endsWith('.ts')) continue;

    const source = readFileSync(fullPath, 'utf8');
    const updated = source.replace(pattern, (match, before, specifier, after) =>
      specifier.endsWith('.js') ? match : `${before}${specifier}.js${after}`,
    );
    if (updated !== source) writeFileSync(fullPath, updated);
  }
}

walk(root);
