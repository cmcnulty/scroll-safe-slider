// Stencil writes the type declarations' relative imports without file extensions ("./types/components"), which
// TypeScript can't follow under Node16 or NodeNext module resolution. Add them: "./types/components.js", and
// "./types/index.js" for a folder.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;

function declarations(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return declarations(path);
        return entry.name.endsWith('.d.ts') ? [path] : [];
    });
}

for (const file of declarations(dist)) {
    const source = readFileSync(file, 'utf8');
    const fixed = source.replace(/(from\s+['"])(\.{1,2}\/[^'"]*?)(['"])/g, (match, before, specifier, after) => {
        if (/\.js$/.test(specifier)) return match;
        const base = join(dirname(file), specifier);
        if (existsSync(`${base}.d.ts`)) return `${before}${specifier}.js${after}`;
        if (existsSync(join(base, 'index.d.ts'))) return `${before}${specifier}/index.js${after}`;
        throw new Error(`${file}: can't resolve ${specifier}`);
    });
    if (fixed !== source) writeFileSync(file, fixed);
}
