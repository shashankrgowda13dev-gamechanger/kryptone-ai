import { build } from 'vite';
import { resolve } from 'node:path';
import { copyFileSync, existsSync } from 'node:fs';
const sibling=resolve('../Kryptone Assistant');
const desktop=existsSync(sibling)?sibling:resolve('character-build');
await build({configFile:false,build:{outDir:desktop,emptyOutDir:false,lib:{entry:resolve('character.js'),name:'KryptoneCharacter',formats:['iife'],fileName:()=> 'character.bundle.js'},minify:true}});
copyFileSync(resolve('character.css'),resolve(desktop,'character.css'));
