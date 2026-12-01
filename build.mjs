import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),file=p=>path.join(root,p),read=p=>fs.readFileSync(file(p),'utf8');
const lab=read('lab/screen.html').replace('ENGINE_SLOT',()=>read('src/solver.js')).replace('DOMAIN_SLOT',()=>read('lab/domain.cjs')).replace('BROWSER_SLOT',()=>read('lab/browser.js')).replace('VIEW_SLOT',()=>read('lab/view.js'));fs.writeFileSync(file('lab.html'),lab);
const html=read('src/page.html').replace('ENGINE_SLOT',()=>read('src/solver.js')).replace('UI_SLOT',()=>read('src/ui.js'));fs.writeFileSync(file('index.html'),html);
const assist="<script>const ledgerLink=document.querySelector('a[href=\"lab.html\"]');ledgerLink.href=URL.createObjectURL(new Blob([Uint8Array.from(atob('"+Buffer.from(lab).toString('base64')+"'),x=>x.charCodeAt(0))],{type:'text/html'}));ledgerLink.target='_blank';ledgerLink.rel='noopener';</script>";
const embedded=html.replace('</body>',()=>assist+'</body>');
fs.mkdirSync(file('ui/dist'),{recursive:true});fs.writeFileSync(file('ui/dist/index.mjs'),"import {createElement} from 'react';\nconst page="+JSON.stringify(embedded)+";\nexport default function Strainfield(){return createElement('iframe',{title:'Strainfield optical extensometer',srcDoc:page,style:{width:'100%',minHeight:'80vh',height:'100%',border:0}})}\n");

