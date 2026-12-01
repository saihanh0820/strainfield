/* Translation-only planar DIC, dependency-free. Arrays are native image pixels. */
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const quant=(xs,f)=>{if(!xs.length)return null;const a=[...xs].sort((a,b)=>a-b),i=(a.length-1)*f,t=i%1;return a[Math.floor(i)]*(1-t)+a[Math.ceil(i)]*t};
function cubic(a,b,c,d,t){return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}
function sub(im,w,x,y){const i=Math.floor(x),j=Math.floor(y),t=x-i,s=y-j,k=j*w+i;
const row=o=>cubic(im[k+o-1],im[k+o],im[k+o+1],im[k+o+2],t);
return cubic(row(-w),row(0),row(w),row(2*w),s)}
function find(A,B,w,h,x,y,r,R){
 if(x<r+R+3||y<r+R+3||x>=w-r-R-3||y>=h-r-R-3)return {reason:'edge'};
 let vals=[],offs=[],s=0,ss=0;
 for(let j=-r;j<=r;j+=3)for(let i=-r;i<=r;i+=3){const o=(y+j)*w+x+i,v=A[o];vals.push(v);offs.push(o);s+=v;ss+=v*v}
 const n=vals.length,mu=s/n,va=ss-s*mu;if(va/n<49)return {reason:'low texture'};
 for(let i=0;i<n;i++)vals[i]-=mu;
 let best=-2,bx=0,by=0,sc=[];
 for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){
 let t=0,tt=0,prod=0;const d=j*w+i;for(let k=0;k<n;k++){const v=B[offs[k]+d];t+=v;tt+=v*v;prod+=vals[k]*v}
 const c=prod/Math.sqrt(va*Math.max(1e-6,tt-t*t/n));sc.push(c);if(c>best){best=c;bx=i;by=j}}
 if(best<.72)return {reason:'weak match'};if(Math.abs(bx)===R||Math.abs(by)===R)return {reason:'search limit'};
 let alt=-2;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(Math.max(Math.abs(i-bx),Math.abs(j-by))>2)alt=Math.max(alt,sc[(j+R)*(2*R+1)+i+R]);
 if(best-alt<.055)return {reason:'ambiguous'};
 const pts=[],ref=[],gx=[],gy=[];for(let j=-r;j<=r;j+=2)for(let i=-r;i<=r;i+=2){let k=(y+j)*w+x+i;pts.push([x+i,y+j]);ref.push(A[k]);gx.push((A[k+1]-A[k-1])/2);gy.push((A[k+w]-A[k-w])/2)}
 const ar=mean(ref),ax=mean(gx),ay=mean(gy);let xx=0,xy=0,yy=0,rr=0;for(let i=0;i<ref.length;i++){ref[i]-=ar;rr+=ref[i]**2;gx[i]-=ax;gy[i]-=ay;xx+=gx[i]**2;xy+=gx[i]*gy[i];yy+=gy[i]**2}
 const det=xx*yy-xy*xy;if(det<1e-6||det/(xx+yy)**2<.012)return {reason:'one-axis texture'};
 let u=bx,v=by,score=best,conv=false;
 for(let it=0;it<20;it++){const g=pts.map(([px,py])=>sub(B,w,px+u,py+v)),ag=mean(g);let gg=0,rg=0;for(let i=0;i<g.length;i++){g[i]-=ag;gg+=g[i]*g[i];rg+=ref[i]*g[i]}score=rg/Math.sqrt(Math.max(1e-12,rr*gg));const gain=Math.sqrt(rr/Math.max(1e-6,gg));let ex=0,ey=0;
 for(let i=0;i<g.length;i++){let e=g[i]*gain-ref[i];ex+=e*gx[i];ey+=e*gy[i]}const du=(yy*ex-xy*ey)/det,dv=(xx*ey-xy*ex)/det;if(!Number.isFinite(du+dv)||Math.hypot(du,dv)>2)return {reason:'unstable refinement'};if(Math.hypot(du,dv)<.015){conv=true;break}u-=du;v-=dv;if(Math.abs(u)>=R||Math.abs(v)>=R)return {reason:'search limit'}}
 if(!conv||score<.85)return {reason:'poor convergence'};return {u,v,score};
}
function solve(A,B,w,h,opt={}){
 const R=opt.R??8,r=opt.r??12,step=opt.step??16,margin=r+R+6,pts=[],grid=new Map();
 for(let y=margin;y<h-margin;y+=step)for(let x=margin;x<w-margin;x+=step){
 const a=find(A,B,w,h,x,y,r,R),pt={x,y,ok:false,reason:a.reason||''};if(!a.reason){
 const bx=Math.round(x+a.u),by=Math.round(y+a.v);const b=find(B,A,w,h,bx,by,r,R);
 if(b.reason)pt.reason='reverse: '+b.reason;else{const fb=Math.hypot(a.u+b.u,a.v+b.v);if(fb>.4)pt.reason='round-trip mismatch';else Object.assign(pt,a,{ok:true,fb})}}
 pts.push(pt);grid.set(x+','+y,pt);}
 // Centered least-squares gradient: full 3x3 neighborhood required (no gap bridging).
 for(const p of pts){if(!p.ok)continue;const n=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let a=grid.get((p.x+i*step)+','+(p.y+j*step));if(a?.ok)n.push([i,j,a])}if(n.length!==9)continue;
 let ux=0,uy=0,vx=0,vy=0;for(const [i,j,a] of n){ux+=i*a.u;uy+=j*a.u;vx+=i*a.v;vy+=j*a.v}const den=6*step;p.exx=ux/den;p.eyy=vy/den;p.gxy=(uy+vx)/den;}
 return pts
}
function phantom(w=352,h=224,u=2.4,v=-1.65,slope=.008,seed=31){
 let z=seed;const rnd=()=>((z=(Math.imul(1664525,z)+1013904223)>>>0)/4294967296);
 const ext=24,W=w+ext*2,H=h+ext*2,noise=Float32Array.from({length:W*H},()=>rnd()*230);let a=noise,b=new Float32Array(W*H);
 for(let k=0;k<2;k++){for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const q=j*W+i;b[q]=(4*a[q]+a[q-1]+a[q+1]+a[q-W]+a[q+W])/8}[a,b]=[b,a]}
 const A=new Uint8Array(w*h),B=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let q=j*w+i;A[q]=a[(j+ext)*W+i+ext];const sy=(j-v+slope*h/2)/(1+slope);B[q]=Math.max(0,Math.min(255,1.09*sub(a,W,i-u+ext,sy+ext)+6+(rnd()-.5)*2))}return {A,B,w,h}
}
if(typeof module!=='undefined')module.exports={solve,find,phantom,quant};

