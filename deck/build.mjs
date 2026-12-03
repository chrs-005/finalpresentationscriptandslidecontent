import * as esbuild from 'esbuild'; import fs from 'fs';
const entry=process.argv[2], out=process.argv[3], html=process.argv[4];
await esbuild.build({entryPoints:[entry],bundle:true,minify:true,format:'esm',outfile:'/tmp/bundle.js',target:'es2022',loader:{'.woff2':'dataurl'}});
const A={};
const CH=(process.env.CHARS||'multidao_01,multidao_02,multidao_04,multidao_05,multidao_06,multidao_08,multidao_09,multidao_11,multidao_13,multidao_15,multidao_17,multidao_20,lu,cody').split(',').filter(Boolean);for(const n of CH)A[n]=fs.readFileSync(`assets/c2/${n}.glb`).toString('base64');

let tpl=fs.readFileSync(html,'utf8');
const js=fs.readFileSync('/tmp/bundle.js','utf8');
const EDITS=fs.existsSync('edits.json')?fs.readFileSync('edits.json','utf8'):'{}';
tpl=tpl.replace('/*ASSETS*/',()=> 'window.DECK_EDITS='+EDITS+';window.ASSETS='+JSON.stringify(A)+';window.CHARS='+JSON.stringify(CH)+';').replace('/*BUNDLE*/',()=>js);
fs.writeFileSync(out,tpl); console.log(out,(fs.statSync(out).size/1e6).toFixed(2)+'MB');
