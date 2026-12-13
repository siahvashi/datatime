import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
const production = 'gen-lang-client-0768244465';
const raw = process.env.VITE_SHELFGUARD_STAGING_CONFIG;
const key = process.env.VITE_SHELFGUARD_VAPID_KEY;
const config = JSON.parse(raw || '{}');
if (!config.projectId || config.projectId === production || !config.apiKey || !config.appId || !config.authDomain || !config.messagingSenderId || !key) {
  throw new Error('A separate staging config and public VAPID key are required. No production deployment.');
}
const env = {...process.env,VITE_SHELFGUARD_STAGING_PUSH:'true'};
const result = spawnSync(process.execPath,['node_modules/vite/bin/vite.js','build'],{stdio:'inherit',env});
if (result.status !== 0) process.exit(result.status ?? 1);
await build({entryPoints:['src/push-worker.ts'],bundle:true,format:'iife',platform:'browser',target:'es2022',outfile:'dist/shelfguard-notifications-sw.js',define:{
  'import.meta.env.VITE_SHELFGUARD_STAGING_CONFIG':JSON.stringify(raw),
  'import.meta.env.VITE_SHELFGUARD_STAGING_PUSH':JSON.stringify('true'),
  'import.meta.env.VITE_SHELFGUARD_VAPID_KEY':JSON.stringify(key)
}});
await build({entryPoints:['functions-staging/src/index.mjs'],bundle:true,platform:'node',target:'node22',format:'cjs',packages:'external',outfile:'functions-staging/lib/index.cjs'});
