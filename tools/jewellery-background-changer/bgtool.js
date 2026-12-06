/* Jewellery Background Changer - runs fully in the browser. Cut-out: ISNet (Apache-2.0) via onnxruntime-web (MIT). */
(function(){
"use strict";
var BASE="/tools/jewellery-background-changer/";
var MODEL=BASE+"isnet-q8.onnx", MODEL_MB=44, CACHE="jsbg-model-v1";
var $=function(id){return document.getElementById(id)};
var MAXSRC=1800, WA="919029872736";

/* ---------- state ---------- */
var S={src:null,cut:null,bbox:null,concept:"velvet",fmt:"1:1",scale:1,dx:0,dy:0,shadow:true,tool:"move",brush:46,hist:[],session:null,busy:false,bgCache:{}};
var stage=$("stage"),sx=stage.getContext("2d");
var SIZES={"1:1":[1080,1080],"4:5":[1080,1350],"9:16":[1080,1920]};

/* ---------- helpers ---------- */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function lerp(a,b,t){return a+(b-a)*t}
function smooth(t){return t*t*(3-2*t)}
function mkNoise(seed){var r=rng(seed),P=new Float32Array(256*256);for(var i=0;i<P.length;i++)P[i]=r();
 function n(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=smooth(x-xi),yf=smooth(y-yi);
  function g(a,b){return P[((b&255)<<8)+(a&255)]}
  return lerp(lerp(g(xi,yi),g(xi+1,yi),xf),lerp(g(xi,yi+1),g(xi+1,yi+1),xf),yf)}
 n.fbm=function(x,y,o){var s=0,a=.5,f=1;for(var i=0;i<(o||4);i++){s+=a*n(x*f,y*f);f*=2;a*=.5}return s};
 return n}
function cv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
function setStatus(t,p){$("status").textContent=t;var b=$("bar");if(p==null){b.hidden=true}else{b.hidden=false;b.firstElementChild.style.width=Math.round(p*100)+"%"}}
function show(id,on){$(id).hidden=!on}

/* ---------- backgrounds (procedural, drawn once per concept and size) ---------- */
function pixBG(W,H,fn){var w=Math.ceil(W/2),h=Math.ceil(H/2),c=cv(w,h),x=c.getContext("2d"),d=x.createImageData(w,h),o=d.data;
 for(var j=0;j<h;j++)for(var i=0;i<w;i++){var k=(j*w+i)*4,v=fn(i*2/W,j*2/H,i*2,j*2);o[k]=v[0];o[k+1]=v[1];o[k+2]=v[2];o[k+3]=255}
 x.putImageData(d,0,0);var out=cv(W,H),ox=out.getContext("2d");ox.imageSmoothingQuality="high";ox.drawImage(c,0,0,W,H);return out}
function glow(x,cx,cy,r,col,a,sy){x.save();x.translate(cx,cy);if(sy)x.scale(1,sy);var g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(1,"rgba("+col+",0)");x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore()}
function vignette(x,W,H,a){var g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.62);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,"+a+")");x.fillStyle=g;x.fillRect(0,0,W,H)}
function sparkle(x,px,py,r,col,a){x.save();x.translate(px,py);x.globalAlpha=a;x.fillStyle=col;x.beginPath();x.moveTo(0,-r);x.quadraticCurveTo(0,0,r,0);x.quadraticCurveTo(0,0,0,r);x.quadraticCurveTo(0,0,-r,0);x.quadraticCurveTo(0,0,0,-r);x.fill();x.restore()}

var BG={
 velvet:function(W,H){var n=mkNoise(11);return pixBG(W,H,function(u,v,px,py){
   var fold=Math.sin(u*14+n.fbm(u*2.2,v*1.6,3)*7)*.5+.5,cx=u-.5,cy=v-.42,l=1-Math.min(1,Math.hypot(cx,cy)*1.35),
   b=.55+fold*.45,g=(n(px*.9,py*.9)-.5)*10,k=Math.pow(l,1.2)*.9+.18;
   return[Math.max(0,Math.min(255,(86+60*k)*b+g)),Math.max(0,Math.min(255,(12+14*k)*b+g*.5)),Math.max(0,Math.min(255,(34+22*k)*b+g*.5))]})},
 marble:function(W,H){var n=mkNoise(23),m=mkNoise(5);return pixBG(W,H,function(u,v,px,py){
   var t=n.fbm(u*2.2,v*2.2,5),a=Math.abs(Math.sin((u*1.7+v*1.1+t*2.6)*Math.PI)),vein=Math.pow(1-a,7)*15,
   t2=m.fbm(u*5+3,v*5,5),a2=Math.abs(Math.sin((v*2.4-u*.8+t2*3.2)*Math.PI)),vein2=Math.pow(1-a2,9)*7,
   cloud=n.fbm(u*1.3+9,v*1.3,4)*30,g=(m(px*.8,py*.8)-.5)*4,d=vein+vein2+cloud*.9;
   return[248-d+g,247-d+g,245-d*.9+g]})},
 diwali:function(W,H){var c=cv(W,H),x=c.getContext("2d"),r=rng(31),g=x.createLinearGradient(0,0,0,H);
   g.addColorStop(0,"#1c0504");g.addColorStop(.55,"#4a1306");g.addColorStop(1,"#7a2a08");x.fillStyle=g;x.fillRect(0,0,W,H);
   glow(x,W*.5,H*.78,W*.75,"255,170,60",.5,.7);glow(x,W*.5,H*.35,W*.6,"255,120,40",.18,.8);
   for(var i=0;i<70;i++){var rr=8+r()*r()*70,col=r()<.6?"255,196,92":"255,140,60";glow(x,r()*W,r()*H,rr,col,.10+r()*.28)}
   for(i=0;i<110;i++){sparkle(x,r()*W,r()*H*.85,2+r()*5,"#ffe2a0",.25+r()*.6)}
   vignette(x,W,H,.55);return c},
 wedding:function(W,H){var c=cv(W,H),x=c.getContext("2d"),r=rng(47),g=x.createRadialGradient(W/2,H*.45,0,W/2,H*.45,Math.hypot(W,H)*.6);
   g.addColorStop(0,"#a3162b");g.addColorStop(.6,"#6e0c1c");g.addColorStop(1,"#310510");x.fillStyle=g;x.fillRect(0,0,W,H);
   x.strokeStyle="rgba(232,194,110,.10)";x.lineWidth=2;for(var i=1;i<=9;i++){x.beginPath();x.arc(W/2,H*.5,i*W*.085,0,7);x.stroke()}
   for(i=0;i<16;i++){x.save();x.translate(W/2,H*.5);x.rotate(i/16*Math.PI*2);x.beginPath();x.moveTo(0,0);x.lineTo(W*.75,0);x.stroke();x.restore()}
   glow(x,W/2,H*.5,W*.5,"255,205,110",.14);
   for(i=0;i<520;i++){x.fillStyle="rgba(240,205,120,"+(.15+r()*.6)+")";var s=.8+r()*2.4;x.fillRect(r()*W,r()*H,s,s)}
   for(i=0;i<34;i++)sparkle(x,r()*W,r()*H,5+r()*11,"#f6dc9a",.35+r()*.5);
   vignette(x,W,H,.5);return c},
 studio:function(W,H){var c=cv(W,H),x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,H);
   g.addColorStop(0,"#e9e4dc");g.addColorStop(.6,"#ded8cf");g.addColorStop(.62,"#d2cbc0");g.addColorStop(1,"#bdb5a8");x.fillStyle=g;x.fillRect(0,0,W,H);
   glow(x,W*.5,H*.38,W*.8,"255,255,255",.55,.85);var h=x.createLinearGradient(0,H*.5,0,H*.74);h.addColorStop(0,"rgba(255,255,255,0)");h.addColorStop(.5,"rgba(255,255,255,.22)");h.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=h;x.fillRect(0,H*.5,W,H*.24);
   vignette(x,W,H,.18);return c},
 floral:function(W,H){var c=cv(W,H),x=c.getContext("2d"),r=rng(71),g=x.createLinearGradient(0,0,W,H);
   g.addColorStop(0,"#fbf3ee");g.addColorStop(1,"#f2dcd9");x.fillStyle=g;x.fillRect(0,0,W,H);
   var cols=["246,190,196","251,224,226","238,160,176","255,244,236","214,226,196"];
   for(var i=0;i<46;i++){var side=r(),px,py;if(side<.5){px=(r()<.5?r()*.3:.7+r()*.3)*W;py=r()*H}else{px=r()*W;py=(r()<.5?r()*.25:.75+r()*.25)*H}
    var rad=40+r()*110,col=cols[Math.floor(r()*cols.length)];x.save();x.translate(px,py);x.rotate(r()*6.28);x.scale(1,.55+r()*.3);
    var gg=x.createRadialGradient(0,0,0,0,0,rad);gg.addColorStop(0,"rgba("+col+",.85)");gg.addColorStop(.7,"rgba("+col+",.45)");gg.addColorStop(1,"rgba("+col+",0)");x.fillStyle=gg;x.beginPath();x.arc(0,0,rad,0,7);x.fill();x.restore()}
   glow(x,W/2,H/2,W*.5,"255,255,255",.5);return c},
 luxury:function(W,H){var c=cv(W,H),x=c.getContext("2d"),r=rng(91);x.fillStyle="#0d0a0b";x.fillRect(0,0,W,H);
   glow(x,W*.5,H*.42,W*.78,"92,66,42",.75,.9);glow(x,W*.5,H*.4,W*.38,"255,214,150",.22,.9);
   var g=x.createLinearGradient(0,H*.7,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.6)");x.fillStyle=g;x.fillRect(0,H*.7,W,H*.3);
   for(var i=0;i<170;i++){x.fillStyle="rgba(240,206,140,"+(.1+r()*.45)+")";var s=.7+r()*2.2;x.beginPath();x.arc(r()*W,r()*H,s,0,7);x.fill()}
   vignette(x,W,H,.5);return c},
 sage:function(W,H){var n=mkNoise(61);return pixBG(W,H,function(u,v,px,py){
   var t=(u*.6+v*.9),l=1-Math.min(1,Math.hypot(u-.45,v-.38)*1.3),g=(n(px*.7,py*.7)-.5)*9,s=n.fbm(u*2,v*2,3)*10;
   return[154+l*40-t*20+g+s*.4,160+l*40-t*20+g+s*.4,118+l*34-t*16+g+s*.3]})}
};
var CONCEPTS=[["velvet","Royal velvet","#7a1834"],["marble","White marble","#ece9e5"],["diwali","Diwali glow","#c4571a"],["wedding","Wedding red and gold","#8c1424"],["studio","Minimal studio","#d9d3c9"],["floral","Soft floral","#f1d6d6"],["luxury","Dark luxury","#2a1f1c"],["sage","Sage green","#9aa27a"]];
function bgFor(id,W,H){var k=id+W+"x"+H;if(!S.bgCache[k]){var keys=Object.keys(S.bgCache);if(keys.length>9)delete S.bgCache[keys[0]];S.bgCache[k]=BG[id](W,H)}return S.bgCache[k]}

/* ---------- placement and render ---------- */
function layout(){var W=stage.width,H=stage.height,b=S.bbox;if(!b)return null;
 var s0=Math.min(W*.76/b.w,H*(W===H?.66:.5)/b.h),s=s0*S.scale;
 return{s:s,x:W/2+S.dx-b.w*s/2,y:H*.5+S.dy-b.h*s/2}}
var raf=0;function render(){if(!raf)raf=requestAnimationFrame(function(){raf=0;draw(false)})}
function draw(forExport){var W=stage.width,H=stage.height;sx.clearRect(0,0,W,H);sx.drawImage(bgFor(S.concept,W,H),0,0);
 var L=layout();if(!L||!S.cut)return;var b=S.bbox;
 if(S.shadow){sx.save();sx.shadowColor="rgba(0,0,0,.42)";sx.shadowBlur=34*(L.s>.4?1:.6);sx.shadowOffsetY=26;sx.shadowOffsetX=8;sx.drawImage(S.cut,b.x,b.y,b.w,b.h,L.x,L.y,b.w*L.s,b.h*L.s);sx.restore();
  sx.save();sx.shadowColor="rgba(0,0,0,.5)";sx.shadowBlur=7;sx.shadowOffsetY=6;sx.drawImage(S.cut,b.x,b.y,b.w,b.h,L.x,L.y,b.w*L.s,b.h*L.s);sx.restore()}
 sx.imageSmoothingQuality="high";sx.drawImage(S.cut,b.x,b.y,b.w,b.h,L.x,L.y,b.w*L.s,b.h*L.s);
 if(forExport){sx.save();sx.font="600 "+Math.round(W*.022)+"px system-ui,Segoe UI,Arial,sans-serif";sx.textAlign="right";sx.fillStyle="rgba(255,255,255,.78)";sx.shadowColor="rgba(0,0,0,.55)";sx.shadowBlur=6;sx.fillText("jewellerstudio.com",W-W*.03,H-H*.025);sx.restore()}}

/* ---------- model ---------- */
function loadModel(){
 if(S.session)return Promise.resolve(S.session);
 ort.env.wasm.wasmPaths=BASE+"ort/";
 ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||2):1;
 return fetchModel().then(function(buf){setStatus("Starting the cut-out engine...",null);return ort.InferenceSession.create(buf,{executionProviders:["wasm"],graphOptimizationLevel:"all"})}).then(function(s){S.session=s;return s})}
function fetchModel(){
 var cache=self.caches?caches.open(CACHE):Promise.resolve(null);
 return cache.then(function(c){
  var hit=c?c.match(MODEL):Promise.resolve(null);
  return hit.then(function(r){
   if(r)return r.arrayBuffer();
   setStatus("Downloading the cut-out model ("+MODEL_MB+" MB, only the first time)...",0);
   return fetch(MODEL).then(function(res){
    if(!res.ok)throw new Error("model "+res.status);
    var total=+res.headers.get("content-length")||MODEL_MB*1048576*1.05,got=0,parts=[],rd=res.body.getReader();
    function pump(){return rd.read().then(function(o){if(o.done)return;parts.push(o.value);got+=o.value.length;setStatus("Downloading the cut-out model ("+MODEL_MB+" MB, only the first time)... "+Math.min(99,Math.round(got/total*100))+"%",Math.min(.99,got/total));return pump()})}
    return pump().then(function(){var blob=new Blob(parts);if(c){try{c.put(MODEL,new Response(blob))}catch(e){}}return blob.arrayBuffer()})})})})}

function runModel(img,rx,ry,rw,rh,flip){
 var N=1024,c=cv(N,N),x=c.getContext("2d");x.imageSmoothingQuality="high";
 if(flip){x.translate(N,0);x.scale(-1,1)}
 x.drawImage(img,rx,ry,rw,rh,0,0,N,N);var d=x.getImageData(0,0,N,N).data,n=N*N,f=new Float32Array(3*n),mx=1,i;
 for(i=0;i<n*4;i+=4){if(d[i]>mx)mx=d[i];if(d[i+1]>mx)mx=d[i+1];if(d[i+2]>mx)mx=d[i+2]}
 for(i=0;i<n;i++){f[i]=d[i*4]/mx-.5;f[n+i]=d[i*4+1]/mx-.5;f[2*n+i]=d[i*4+2]/mx-.5}
 var s=S.session,feeds={};feeds[s.inputNames[0]]=new ort.Tensor("float32",f,[1,3,N,N]);
 return s.run(feeds).then(function(o){var out=o[s.outputNames[0]].data,mn=1e9,mxv=-1e9,k;
  for(k=0;k<n;k++){var v=out[k];if(v<mn)mn=v;if(v>mxv)mxv=v}
  var m=new Float32Array(n),r=mxv-mn||1;for(k=0;k<n;k++)m[k]=(out[k]-mn)/r;
  if(flip){for(var yy=0;yy<N;yy++){var row=yy*N;for(var xx=0;xx<N>>1;xx++){var t=m[row+xx];m[row+xx]=m[row+N-1-xx];m[row+N-1-xx]=t}}}
  return m})}

/* find the jewellery box in a first-pass mask (ignores a few stray pixels) */
function maskBox(m,N,thr){
 var cx=new Float32Array(N),cy=new Float32Array(N),tot=0,i,x,y;
 for(i=0;i<N*N;i++){if(m[i]>thr){cx[i%N]++;cy[(i/N)|0]++;tot++}}
 if(!tot)return null;var lo=tot*.004,hi=tot*.996,a=0,x0=0,x1=N-1,y0=0,y1=N-1;
 for(x=0;x<N;x++){a+=cx[x];if(a>=lo){x0=x;break}}a=0;for(x=0;x<N;x++){a+=cx[x];if(a>=hi){x1=x;break}}
 a=0;for(y=0;y<N;y++){a+=cy[y];if(a>=lo){y0=y;break}}a=0;for(y=0;y<N;y++){a+=cy[y];if(a>=hi){y1=y;break}}
 return{x0:x0/N,x1:(x1+1)/N,y0:y0/N,y1:(y1+1)/N}}

/* pass 1 finds the jewellery, pass 2 re-reads just that area at full detail (normal + mirrored, averaged) */
function segment(src){
 var W=src.width,H=src.height,res={rect:{x:0,y:0,w:W,h:H}};
 setStatus("Step 1 of 3: finding the jewellery...",null);
 return new Promise(function(r){setTimeout(r,60)}).then(function(){return runModel(src,0,0,W,H,false)}).then(function(p1){
  var b=maskBox(p1,1024,.25);
  if(!b||(b.x1-b.x0)*(b.y1-b.y0)>.8){res.m=p1;return res}
  var bw=(b.x1-b.x0)*W,bh=(b.y1-b.y0)*H,pad=.07*Math.max(bw,bh),
   x0=Math.max(0,Math.floor(b.x0*W-pad)),y0=Math.max(0,Math.floor(b.y0*H-pad)),x1=Math.min(W,Math.ceil(b.x1*W+pad)),y1=Math.min(H,Math.ceil(b.y1*H+pad));
  res.rect={x:x0,y:y0,w:x1-x0,h:y1-y0};
  setStatus("Step 2 of 3: cutting out the edges in detail...",null);
  return runModel(src,x0,y0,x1-x0,y1-y0,false).then(function(a){
   setStatus("Step 3 of 3: checking the other side...",null);
   return runModel(src,x0,y0,x1-x0,y1-y0,true).then(function(c){
    for(var i=0;i<a.length;i++)a[i]=(a[i]+c[i])*.5;res.m=a;return res})})})}

function cleanMask(m,N){
 var n=N*N,i,k;for(i=0;i<n;i++){var v=m[i];v=v<.1?0:v>.7?1:smooth((v-.1)/.6);m[i]=v}
 /* components: drop small blobs */
 var lab=new Int32Array(n),areas=[0],id=0,stack=new Int32Array(n),total=0;
 for(i=0;i<n;i++){if(m[i]>.3&&!lab[i]){id++;var sp=0,a=0;stack[sp++]=i;lab[i]=id;
   while(sp){var p=stack[--sp];a++;var px=p%N;
    if(px>0&&m[p-1]>.3&&!lab[p-1]){lab[p-1]=id;stack[sp++]=p-1}
    if(px<N-1&&m[p+1]>.3&&!lab[p+1]){lab[p+1]=id;stack[sp++]=p+1}
    if(p>=N&&m[p-N]>.3&&!lab[p-N]){lab[p-N]=id;stack[sp++]=p-N}
    if(p<n-N&&m[p+N]>.3&&!lab[p+N]){lab[p+N]=id;stack[sp++]=p+N}}
   areas[id]=a;total+=a}}
 var minA=total*.004;
 for(i=0;i<n;i++){if(lab[i]&&areas[lab[i]]<minA)m[i]=0;else if(!lab[i]&&m[i]>0){var ok=false,px2=i%N;
   if(px2>0&&lab[i-1]&&areas[lab[i-1]]>=minA)ok=true;else if(px2<N-1&&lab[i+1]&&areas[lab[i+1]]>=minA)ok=true;else if(i>=N&&lab[i-N]&&areas[lab[i-N]]>=minA)ok=true;else if(i<n-N&&lab[i+N]&&areas[lab[i+N]]>=minA)ok=true;
   if(!ok)m[i]=0}}
 /* fill holes: any small see-through patch completely surrounded by jewellery is a stone or glass, not background */
 var out=new Uint8Array(n),sp2=0;
 function push(p){if(!out[p]&&m[p]<.5){out[p]=1;stack[sp2++]=p}}
 for(i=0;i<N;i++){push(i);push(n-N+i);push(i*N);push(i*N+N-1)}
 while(sp2){var q=stack[--sp2],qx=q%N;if(qx>0)push(q-1);if(qx<N-1)push(q+1);if(q>=N)push(q-N);if(q<n-N)push(q+N)}
 var seen=new Uint8Array(n);
 for(i=0;i<n;i++){if(!out[i]&&m[i]<.5&&!seen[i]){var h=[],sp3=0;stack[sp3++]=i;seen[i]=1;
   while(sp3){var r=stack[--sp3];h.push(r);var rx=r%N;
    if(rx>0&&!out[r-1]&&m[r-1]<.5&&!seen[r-1]){seen[r-1]=1;stack[sp3++]=r-1}
    if(rx<N-1&&!out[r+1]&&m[r+1]<.5&&!seen[r+1]){seen[r+1]=1;stack[sp3++]=r+1}
    if(r>=N&&!out[r-N]&&m[r-N]<.5&&!seen[r-N]){seen[r-N]=1;stack[sp3++]=r-N}
    if(r<n-N&&!out[r+N]&&m[r+N]<.5&&!seen[r+N]){seen[r+N]=1;stack[sp3++]=r+N}}
   if(h.length<total*.02)for(k=0;k<h.length;k++)m[h[k]]=1}}
 /* tighten the edge by about one pixel so no cream/green fringe is left */
 var e=new Float32Array(n);
 for(i=0;i<n;i++){var xx=i%N,mn=m[i];if(mn>0){if(xx>0&&m[i-1]<mn)mn=m[i-1];if(xx<N-1&&m[i+1]<mn)mn=m[i+1];if(i>=N&&m[i-N]<mn)mn=m[i-N];if(i<n-N&&m[i+N]<mn)mn=m[i+N]}e[i]=.4*m[i]+.6*mn}
 return e}

function buildCut(m,N,R){
 var W=S.src.width,H=S.src.height,mc=cv(N,N),mx=mc.getContext("2d"),id=mx.createImageData(N,N),o=id.data,i,minx=N,miny=N,maxx=0,maxy=0;
 for(i=0;i<N*N;i++){o[i*4]=o[i*4+1]=o[i*4+2]=255;var a=m[i];o[i*4+3]=Math.round(a*255);if(a>.1){var x=i%N,y=(i/N)|0;if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y}}
 mx.putImageData(id,0,0);
 var cut=cv(W,H),cx=cut.getContext("2d");cx.drawImage(S.src,0,0);cx.globalCompositeOperation="destination-in";cx.imageSmoothingQuality="high";cx.drawImage(mc,R.x,R.y,R.w,R.h);
 S.cut=cut;if(maxx<=minx||maxy<=miny)return false;
 var pad=8,bx0=R.x+minx/N*R.w,by0=R.y+miny/N*R.h,bx1=R.x+(maxx+1)/N*R.w,by1=R.y+(maxy+1)/N*R.h;S.bbox={x:Math.max(0,Math.floor(bx0)-pad),y:Math.max(0,Math.floor(by0)-pad)};
 S.bbox.w=Math.min(W-S.bbox.x,Math.ceil(bx1)+pad-S.bbox.x);S.bbox.h=Math.min(H-S.bbox.y,Math.ceil(by1)+pad-S.bbox.y);return true}

/* ---------- upload flow ---------- */
function loadImage(file){
 return(window.createImageBitmap?createImageBitmap(file):Promise.reject()).catch(function(){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){res(im)};im.onerror=rej;im.src=u})})}
function handleFile(file){
 if(!file||S.busy)return;
 if(!/^image\//.test(file.type)){setStatus("Please choose a photo (JPG, PNG or WebP).",null);show("statusbox",true);return}
 if(file.size>25*1048576){setStatus("That photo is very large. Please use one under 25 MB.",null);show("statusbox",true);return}
 if(typeof ort==="undefined"||typeof WebAssembly==="undefined"){setStatus("This browser cannot run the tool. Please open this page in Chrome, Edge, Safari or Firefox (recent version).",null);show("statusbox",true);return}
 S.busy=true;show("statusbox",true);show("drop",false);show("editor",false);setStatus("Reading your photo...",null);
 loadImage(file).then(function(img){
  var w=img.width,h=img.height,k=Math.min(1,MAXSRC/Math.max(w,h));S.src=cv(Math.round(w*k),Math.round(h*k));S.src.getContext("2d").drawImage(img,0,0,S.src.width,S.src.height);
  return loadModel()}).then(function(){
  return segment(S.src)}).then(function(r){
  var N=1024,m=cleanMask(r.m,N);if(!buildCut(m,N,r.rect))throw new Error("empty");
  S.hist=[];S.scale=1;S.dx=0;S.dy=0;S.busy=false;show("statusbox",false);show("editor",true);setFormat(S.fmt);
  $("editor").scrollIntoView({behavior:"smooth",block:"start"})}).catch(function(e){
  S.busy=false;show("drop",true);setStatus("Sorry, that photo could not be processed. Try another photo, or a plain-background photo. ("+(e&&e.message?e.message:"error")+")",null);console.error(e)})}

/* ---------- controls ---------- */
function setFormat(f){S.fmt=f;var z=SIZES[f];stage.width=z[0];stage.height=z[1];
 [].forEach.call(document.querySelectorAll("[data-fmt]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-fmt")===f?"true":"false")});draw(false)}
function setConcept(id){S.concept=id;[].forEach.call(document.querySelectorAll("[data-concept]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-concept")===id?"true":"false")});render()}
function setTool(t){S.tool=t;[].forEach.call(document.querySelectorAll("[data-tool]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-tool")===t?"true":"false")});stage.style.cursor=t==="move"?"grab":"crosshair";show("brushrow",t!=="move")}
function pushHist(){var c=cv(S.cut.width,S.cut.height);c.getContext("2d").drawImage(S.cut,0,0);S.hist.push(c);if(S.hist.length>6)S.hist.shift();$("undo").disabled=false}
function undo(){var c=S.hist.pop();if(!c)return;var x=S.cut.getContext("2d");x.globalCompositeOperation="source-over";x.clearRect(0,0,S.cut.width,S.cut.height);x.drawImage(c,0,0);if(!S.hist.length)$("undo").disabled=true;render()}

var drag=null;
function pt(e){var r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)*stage.width/r.width,y:(e.clientY-r.top)*stage.height/r.height,k:stage.width/r.width}}
function brushAt(p){var L=layout(),b=S.bbox;if(!L)return;var cx=(p.x-L.x)/L.s+b.x,cy=(p.y-L.y)/L.s+b.y,r=S.brush*p.k/L.s*1.0,x=S.cut.getContext("2d");
 var g;
 if(S.tool==="erase"){x.save();x.globalCompositeOperation="destination-out";g=x.createRadialGradient(cx,cy,r*.35,cx,cy,r);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore()}
 else{var d=Math.ceil(r*2),t=cv(d,d),tx=t.getContext("2d");tx.drawImage(S.src,cx-r,cy-r,d,d,0,0,d,d);tx.globalCompositeOperation="destination-in";g=tx.createRadialGradient(r,r,r*.35,r,r,r);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");tx.fillStyle=g;tx.fillRect(0,0,d,d);x.drawImage(t,cx-r,cy-r)}
 /* grow bbox if restoring outside */
 if(S.tool==="restore"){var nx=Math.max(0,Math.floor(cx-r)),ny=Math.max(0,Math.floor(cy-r)),ex=Math.min(S.cut.width,Math.ceil(cx+r)),ey=Math.min(S.cut.height,Math.ceil(cy+r));
  var ox=Math.min(b.x,nx),oy=Math.min(b.y,ny);b.w=Math.max(b.x+b.w,ex)-ox;b.h=Math.max(b.y+b.h,ey)-oy;b.x=ox;b.y=oy}}
stage.addEventListener("pointerdown",function(e){if(!S.cut)return;stage.setPointerCapture(e.pointerId);var p=pt(e);
 if(S.tool==="move"){drag={x:p.x,y:p.y,dx:S.dx,dy:S.dy};stage.style.cursor="grabbing"}else{pushHist();drag={brush:true};brushAt(p);render()}e.preventDefault()});
stage.addEventListener("pointermove",function(e){if(!drag)return;var p=pt(e);if(drag.brush){brushAt(p);render()}else{S.dx=drag.dx+(p.x-drag.x);S.dy=drag.dy+(p.y-drag.y);render()}});
function endDrag(){drag=null;stage.style.cursor=S.tool==="move"?"grab":"crosshair"}
stage.addEventListener("pointerup",endDrag);stage.addEventListener("pointercancel",endDrag);

function download(){draw(true);stage.toBlob(function(b){draw(false);if(!b)return;var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="jewellery-"+S.concept+"-"+S.fmt.replace(":","x")+".jpg";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)},"image/jpeg",.93)}

function init(){
 var cc=$("concepts");CONCEPTS.forEach(function(c){var b=document.createElement("button");b.type="button";b.className="bg-chip";b.setAttribute("data-concept",c[0]);b.setAttribute("aria-pressed",c[0]===S.concept?"true":"false");b.innerHTML='<i style="background:'+c[2]+'"></i><span>'+c[1]+"</span>";b.addEventListener("click",function(){setConcept(c[0])});cc.appendChild(b)});
 [].forEach.call(document.querySelectorAll("[data-fmt]"),function(b){b.addEventListener("click",function(){setFormat(b.getAttribute("data-fmt"))})});
 [].forEach.call(document.querySelectorAll("[data-tool]"),function(b){b.addEventListener("click",function(){setTool(b.getAttribute("data-tool"))})});
 $("scale").addEventListener("input",function(){S.scale=+this.value;render()});
 $("brush").addEventListener("input",function(){S.brush=+this.value});
 $("shadow").addEventListener("change",function(){S.shadow=this.checked;render()});
 $("undo").addEventListener("click",undo);$("dl").addEventListener("click",download);
 $("again").addEventListener("click",function(){S.cut=null;S.src=null;show("editor",false);show("drop",true);show("statusbox",false);$("file").value=""});
 $("file").addEventListener("change",function(){handleFile(this.files[0])});
 var dz=$("drop");["dragenter","dragover"].forEach(function(t){dz.addEventListener(t,function(e){e.preventDefault();dz.classList.add("on")})});
 ["dragleave","drop"].forEach(function(t){dz.addEventListener(t,function(e){e.preventDefault();dz.classList.remove("on")})});
 dz.addEventListener("drop",function(e){handleFile(e.dataTransfer.files[0])});
 $("wa").href="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Jeweller Studio, I tried the jewellery background changer and would like help with my jewellery photos.");
 setTool("move");setFormat("1:1")}
init();
})();
