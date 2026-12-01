const engine=document.querySelector('#solver').textContent;
const workerSrc=URL.createObjectURL(new Blob([engine,"\nonmessage=e=>{try{let {a,b,w,h,R,demo}=e.data;postMessage(demo?phantom():solve(a,b,w,h,{R}))}catch(e){postMessage({error:e.message})}}"],{type:'text/javascript'}));
const calc=d=>new Promise((yes,no)=>{let w=new Worker(workerSrc);w.onmessage=e=>{w.terminate();e.data.error?no(Error(e.data.error)):yes(e.data)};w.onerror=e=>{w.terminate();no(Error(e.message))};w.postMessage(d)});
const brief=j=>({id:j.id,title:j.title,revision:j.revision,created:j.created,state:j.state});
const idb=new Promise((yes,no)=>{const r=indexedDB.open('strainfield-lab-v1',2);r.onupgradeneeded=()=>{const db=r.result;const runs=db.objectStoreNames.contains('runs')?r.transaction.objectStore('runs'):db.createObjectStore('runs',{keyPath:'id'});const idx=db.createObjectStore('summaries',{keyPath:'id'});runs.openCursor().onsuccess=e=>{const c=e.target.result;if(c){idx.put(brief(c.value.j));c.continue()}}};r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)});idb.catch(()=>{});
async function tx(mode,op){const db=await idb;return new Promise((yes,no)=>{const t=db.transaction(['runs','summaries'],mode),s=t.objectStore('runs');let out,err;const done=x=>out=x;const fail=e=>{err=e;t.abort()};t.oncomplete=()=>yes(out);t.onabort=()=>no(err||t.error);t.onerror=()=>{};op(s,done,fail,t.objectStore('summaries'))})}
const listLocal=()=>tx('readonly',(s,d,_,idx)=>{idx.getAll().onsuccess=e=>d(e.target.result)});
const getLocal=id=>tx('readonly',(s,d)=>{s.get(id).onsuccess=e=>d(e.target.result)});
const change=(id,revision,fn)=>tx('readwrite',(s,d,fail,idx)=>{s.get(id).onsuccess=e=>{try{const r=e.target.result;if(!r||r.j.revision!==revision)throw Error('Record changed. Refresh and try again.');fn(r.j);s.put(r);idx.put(brief(r.j));d(r.j)}catch(ex){fail(ex)}}});
let locked=false;
async function pumpLocal(){if(locked)return;locked=true;try{await navigator.locks.request('strainfield-lab-scheduler',{ifAvailable:true},async lock=>{if(!lock)return;for(const j of await listLocal())if(j.state==='running')await change(j.id,j.revision,x=>move(x,'failed',{reason:'Browser closed during computation.'}));
for(;;){const j=(await listLocal()).filter(x=>x.state==='queued').sort((a,b)=>a.created.localeCompare(b.created))[0];if(!j)break;const r=await getLocal(j.id);await change(j.id,j.revision,x=>{x.attempts++;move(x,'running')});try{let field=await calc({a:r.a,b:r.b,...r.j.config});const now=(await getLocal(j.id)).j;await finish(now,field);await change(j.id,now.revision-1,x=>Object.assign(x,now))}catch(ex){const now=(await getLocal(j.id)).j;if(now.state==='running')await change(j.id,now.revision,x=>move(x,'failed',{reason:ex.message}))}}})}finally{locked=false}}
const local={
list:listLocal,get:async id=>(await getLocal(id)).j,
async submit(a,b,w,h,R,title){const j=await makeRun(a,b,w,h,R,title);await tx('readwrite',(s,d,_,idx)=>{s.get(j.id).onsuccess=e=>{if(!e.target.result){s.add({id:j.id,j,a,b});idx.put(brief(j))}d(j.id)}});return j.id},
async action(j,act,data){await change(j.id,j.revision,x=>act==='retry'?move(x,'queued'):decide(x,data.choice,data.who,data.note))}};
function b64(b){let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)}
async function api(path,body){const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const data=await r.json();if(!r.ok)throw Error(data.error||r.statusText);return data}
const station={list:()=>api('runs'),get:id=>api('runs/'+id),submit:async(a,b,w,h,R,title)=>(await api('runs',{a:b64(a),b:b64(b),w,h,R,title})).id,action:(j,act,data)=>api('runs/'+j.id+'/'+act,{...data,revision:j.revision})};
