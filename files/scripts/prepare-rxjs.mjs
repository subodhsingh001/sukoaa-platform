import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
await mkdir('public/runtime/rxjs',{recursive:true});
await build({entryPoints:['lib/rxjs/worker.ts'],bundle:true,platform:'browser',format:'iife',minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'},outfile:'public/runtime/rxjs/runner.js'});
await copyFile(require.resolve('rxjs/package.json').replace('package.json','LICENSE.txt'),'public/runtime/rxjs/LICENSE.txt');
await copyFile(require.resolve('typescript/package.json').replace('package.json','LICENSE.txt'),'public/runtime/rxjs/TypeScript-LICENSE.txt');
console.log('Prepared self-hosted RxJS 7.8.2 playground worker.');
