import {createRequire} from 'node:module';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const {build}=require('esbuild');
const dir=await mkdtemp(join(tmpdir(),'sukoaa-system-design-'));
try {
  const outfile=join(dir,'tests.cjs');
  await build({stdin:{contents:"import './tests/system-design.test';import './tests/system-design-visual.test';",resolveDir:process.cwd(),loader:'tsx'},bundle:true,platform:'node',format:'cjs',outfile,jsx:'automatic'});
  const result=spawnSync(process.execPath,['--test',outfile],{stdio:'inherit'});
  process.exitCode=result.status??1;
} finally {await rm(dir,{recursive:true,force:true});}
