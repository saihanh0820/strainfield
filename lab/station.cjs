/* Run with Node 22.13+; bind only on this computer. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const D=require('./domain.cjs'),{solve}=require('../src/solver.js');
if(!isMainThread){const {a,b,w,h,R}=workerData;parentPort.postMessage(solve(a,b,w,h,{R}));}else{
const {DatabaseSync}=require('node:sqlite'),dir=process.env.STRAINFIELD_DATA||path.join(os.homedir(),'.strainfield-lab');fs.mkdirSync(dir,{recursive:true});
const db=new DatabaseSync(path.join(dir,'station.sqlite'));db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, record TEXT NOT NULL, a BLOB NOT NULL, b BLOB NOT NULL)');
const read=id=>{const r=db.prepare('SELECT record FROM runs WHERE id=?').get(id);if(!r)throw Error('Unknown run.');return JSON.parse(r.record)},save=j=>db.prepare('UPDATE runs SET record=? WHERE id=?').run(JSON.stringify(j),j.id);
function all(){return db.prepare('SELECT record FROM runs ORDER BY rowid DESC').all().map(r=>JSON.parse(r.record))}
for(const j of all())if(j.state==='running'){D.move(j,'failed',{reason:'Station stopped during computation.'});save(j)}
let active=false;
async function pump(){if(active)return;active=true;try{for(;;){const row=db.prepare("SELECT * FROM runs WHERE json_extract(record,'$.state')='queued' ORDER BY rowid LIMIT 1").get();if(!row)break;let j=JSON.parse(row.record);j.attempts++;D.move(j,'running');save(j);
try{const pts=await new Promise((resolve,reject)=>{const w=new Worker(__filename,{workerData:{a:row.a,b:row.b,...j.config}});w.once('message',resolve);w.once('error',reject);w.once('exit',code=>{if(code)reject(Error('Worker exited.'))})});await D.finish(j,pts)}catch(e){D.move(j,'failed',{reason:String(e.message).slice(0,160)})}save(j)}}finally{active=false}}
const port=Number(process.env.STRAINFIELD_PORT||8068),origin='http://127.0.0.1:'+port;
http.createServer(async(req,res)=>{const send=(s,obj)=>{res.writeHead(s,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))};
try{if(req.headers.host!==new URL(origin).host||(req.headers.origin&&req.headers.origin!==origin))return send(403,{error:'Use the local station origin.'});const p=req.url.split('?')[0];if(p==='/'||p==='/lab.html'||p==='/index.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(__dirname,'..',p==='/index.html'?'index.html':'lab.html')))}
if(p==='/api/station')return send(200,{station:true});if(p==='/api/runs'&&req.method==='GET')return send(200,db.prepare("SELECT id, json_extract(record,'$.title') title,json_extract(record,'$.state') state,json_extract(record,'$.created') created,json_extract(record,'$.revision') revision FROM runs ORDER BY rowid DESC").all());
if(req.method==='GET'&&/^\/api\/runs\/[0-9a-f]{64}$/.test(p))return send(200,read(p.split('/').pop()));
if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers.origin!==origin)return send(403,{error:'Same-origin JSON required.'});
let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>4200000)return send(413,{error:'Image pair too large.'});chunks.push(c)}const b=JSON.parse(Buffer.concat(chunks).toString());
if(p==='/api/runs'){const a=Buffer.from(b.a,'base64'),bb=Buffer.from(b.b,'base64'),j=await D.makeRun(a,bb,b.w,b.h,b.R,b.title);
db.prepare('INSERT OR IGNORE INTO runs VALUES(?,?,?,?)').run(j.id,JSON.stringify(j),a,bb);setImmediate(pump);return send(200,{id:j.id})}
if(!/^\/api\/runs\/[0-9a-f]{64}\/(review|retry)$/.test(p))return send(404,{error:'Unknown route.'});const [, , ,id,action]=p.split('/'),j=read(id);if(j.revision!==b.revision)return send(409,{error:'Record changed. Refresh and review again.'});if(action==='review')D.decide(j,b.choice,b.who,b.note);else D.move(j,'queued');save(j);setImmediate(pump);return send(200,{id});
}catch(e){send(400,{error:e.message})}}).listen(port,'127.0.0.1',()=>{console.log('Strainfield lab station: '+origin);pump()});
}
