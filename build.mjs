import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),file=p=>path.join(root,p),read=p=>fs.readFileSync(file(p),'utf8');
const html=read('src/page.html').replace('ENGINE_SLOT',()=>read('src/solver.js')).replace('UI_SLOT',()=>read('src/ui.js'));fs.writeFileSync(file('index.html'),html);
fs.mkdirSync(file('ui/dist'),{recursive:true});fs.writeFileSync(file('ui/dist/index.mjs'),"import {createElement} from 'react';\nconst page="+JSON.stringify(html)+";\nexport default function Strainfield(){return createElement('iframe',{title:'Strainfield optical extensometer',srcDoc:page,style:{width:'100%',minHeight:'80vh',height:'100%',border:0}})}\n");

