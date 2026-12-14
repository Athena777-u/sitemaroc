import { build } from 'esbuild';
import { cp, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const outputDirectory = join(root, 'assets');

await mkdir(outputDirectory, { recursive: true });

await build({
	entryPoints: [join(root, 'src', 'main.js')],
	outfile: join(outputDirectory, 'museum.js'),
	bundle: true,
	format: 'iife',
	minify: true,
	target: ['es2020'],
	sourcemap: false,
	legalComments: 'none'
});

await build({
	entryPoints: [join(root, 'src', 'style.css')],
	outfile: join(outputDirectory, 'museum.css'),
	bundle: true,
	minify: true
});

await cp(join(root, 'public', 'images'), join(root, 'images'), {
	recursive: true,
	force: true
});
