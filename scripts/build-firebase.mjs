import { build } from 'esbuild';

const task = process.argv[2] ?? 'all';
if (task === 'web' || task === 'all') {
  await build({
    entryPoints: ['src/push-worker.ts'],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    outfile: 'dist/shelfguard-notifications-sw.js'
  });
}
if (task === 'functions' || task === 'all') {
  await build({
    entryPoints: ['functions/src/index.mjs'],
    bundle: true,
    platform: 'node',
    target: 'node22',
    format: 'cjs',
    packages: 'external',
    outfile: 'functions/lib/index.cjs'
  });
}
if (!['web', 'functions', 'all'].includes(task)) throw new Error('Use web, functions, or all');
