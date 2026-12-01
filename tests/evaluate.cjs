const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');
const {phantom,solve,quant}=require('../src/solver.js');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function summary(e){return {count:e.length,median:quant(e,.5),p95:quant(e,.95),rmse:e.length?Math.sqrt(e.reduce((a,v)=>a+v*v,0)/e.length):null}}
const runs=[];for(const [seed,u,v,slope] of [[31,2.4,-1.65,.008],[53,.35,.75,0],[61,-3.6,2.25,0],[73,0,0,0]]){
 const {A,B,w,h}=phantom(352,224,u,v,slope,seed),pts=solve(A,B,w,h),valid=pts.filter(p=>p.ok);
 const err=valid.map(p=>Math.hypot(p.u-u,p.v-v-slope*(p.y-h/2)));const stats=summary(err);assert(valid.length>=.85*pts.length);assert(stats.p95<.20);
 runs.push({seed,u,v,slope,attempted:pts.length,valid:valid.length,endpoint_px:stats,strain_eyy:quant(valid.filter(p=>p.eyy!=null).map(p=>p.eyy),.5)})}
const flat=new Uint8Array(160*160).fill(120);assert(solve(flat,flat,160,160).every(p=>!p.ok));
const {A,B,w,h}=phantom(180,160);const bad=B.slice();for(let j=28;j<127;j++)for(let i=35;i<150;i++)bad[j*w+i]=120;
const inside=solve(A,bad,w,h).filter(p=>p.x>=50&&p.x<=134&&p.y>=43&&p.y<=111);assert(inside.length>0&&inside.every(p=>!p.ok));
const self=solve(A,A,w,h).filter(p=>p.ok);assert(self.length>0&&self.every(p=>Math.hypot(p.u,p.v)<1e-8));
const out={synthetic:runs,guards:{flat:'all rejected',occlusion:inside.length+' interior sites rejected',identity:self.length+' stationary sites'}};
if(process.argv[2]){
 const dir=process.argv[2],files=['oht_cfrp_0.bmp','oht_cfrp_4.bmp','oht_cfrp_4_fftcc_icgn1_r16.csv'];const [a,b,c]=files.map(f=>fs.readFileSync(path.join(dir,f)));
 function bmp(buf){const w=buf.readInt32LE(18),h=buf.readInt32LE(22),offset=buf.readInt32LE(10),stride=Math.ceil(w/4)*4;assert(buf.readUInt16LE(28)===8&&h>0);const out=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const l=buf[offset+(h-j-1)*stride+i];out[j*w+i]=buf[54+l*4]}return {out,w,h}}
 const a0=bmp(a),b4=bmp(b);const pts=solve(a0.out,b4.out,a0.w,a0.h),ref=new Map(c.toString().trim().split(/\r?\n/).slice(1).map(l=>{const [x,y,u,v,,,score]=l.split(',').map(Number);return [x+','+y,{u,v,score}]}));
 const overlap=pts.filter(p=>ref.get(p.x+','+p.y)?.score>=.95),both=overlap.filter(p=>p.ok);const stats=summary(both.map(p=>{let r=ref.get(p.x+','+p.y);return Math.hypot(p.u-r.u,p.v-r.v)}));assert(both.length>100&&both.length>=.75*overlap.length&&stats.p95<.25);out.opencorr={commit:'01d8a2f629aa8734df9dd2cc79f073875d5989ac',image:[a0.w,a0.h],files:Object.fromEntries(files.map((f,i)=>[f,digest([a,b,c][i])])),attempted:pts.length,valid:pts.filter(p=>p.ok).length,reference_sites_zncc_ge_095:overlap.length,paired_sites:both.length,endpoint_disagreement_px:stats,interpretation:'Agreement with reference software, not physical ground truth.'}}
console.log(JSON.stringify(out,null,2));

