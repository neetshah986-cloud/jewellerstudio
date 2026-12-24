(function(){
var f=document.getElementById("calc");if(!f)return;
var kind=f.getAttribute("data-kind");
var $=function(i){return document.getElementById(i)};
function n(v){v=parseFloat(String(v).replace(/,/g,""));return isFinite(v)&&v>=0?v:NaN}
function val(id,d){var e=$(id);if(!e)return d;return n(e.value===""?d:e.value)}
function inr(x){var c=Math.round(x*100)%100!==0;return"₹"+x.toLocaleString("en-IN",{minimumFractionDigits:c?2:0,maximumFractionDigits:2})}
function fx(x,d){return(+x.toFixed(d)).toLocaleString("en-IN",{maximumFractionDigits:d})}
function row(a,b,c){return'<div class="cl'+(c?" "+c:"")+'"><span>'+a+'</span><b>'+b+'</b></div>'}
var last="";
function show(lines,label,value,share,err){
 $("er").hidden=!err;$("er").textContent=err||"";
 $("lines").innerHTML=err?"":lines;$("vl").textContent=label;$("vt").textContent=err?"–":value;
 last=share?share+"\n\nCalculated at jewellerstudio.com":"";
 $("wa").href="https://wa.me/?text="+encodeURIComponent(last);
}

/* ---------- Ring size ---------- */
function usCirc(s){return Math.PI*(11.63+0.8128*s)}
function ukLabel(i){var w=Math.floor(i+1e-9),h=i-w>0.25;return String.fromCharCode(65+w)+(h?"½":"")}
var US=[];for(var s=3;s<=13.001;s+=.5)US.push(s);
function ringFill(){
 var sys=$("sys").value,sz=$("sz"),mm=$("mmw");
 var isMm=sys==="circ"||sys==="dia";
 sz.parentNode.parentNode.hidden=isMm;mm.hidden=!isMm;
 if(isMm){$("mml").textContent=sys==="circ"?"Inner circumference (mm)":"Inner diameter (mm)";if(!$("mmv").value)$("mmv").value=sys==="circ"?"54.4":"17.3";return}
 var o="";
 US.forEach(function(u){var c=usCirc(u),v,t;
  if(sys==="us"){v=u;t=String(u).replace(".5","½")}
  else if(sys==="uk"){var i=2*u-.5;v=u;t=ukLabel(i)}
  else if(sys==="in"){v=u;t=String(Math.round(c-40))}
  else{v=u;t=String(Math.round(c))}
  o+='<option value="'+v+'"'+(u===7?" selected":"")+'>'+t+'</option>'});
 if(sys==="in"||sys==="eu"){var seen={},p="";US.forEach(function(u){var c=usCirc(u),t=String(Math.round(c-(sys==="in"?40:0)));if(seen[t])return;seen[t]=1;p+='<option value="'+u+'"'+(u===7?" selected":"")+'>'+t+'</option>'});o=p}
 sz.innerHTML=o;
}
function ring(){
 var sys=$("sys").value,c;
 if(sys==="circ"||sys==="dia"){var m=val("mmv");if(isNaN(m)||m<=0)return show("","","","","Enter your measurement in millimetres.");
  c=sys==="circ"?m:m*Math.PI;
  if(c<36||c>75)return show("","","","","That is outside the usual ring size range (about 36 to 75 mm circumference).")}
 else c=usCirc(parseFloat($("sz").value));
 var d=c/Math.PI,us=Math.round(((d-11.63)/.8128)*4)/4;
 var ukI=2*us-.5,ukR=Math.round(ukI*2)/2;
 var uk=ukR<0||ukR>25.5?"out of range":ukLabel(ukR);
 var ind=Math.round(c-40),eu=Math.round(c);
 var us_t=String(us).replace(".25","¼").replace(".75","¾").replace(".5","½");
 var h=row("US / Canada",us_t)+row("UK / Australia",uk)+row("India",String(ind))+row("Europe (ISO)",String(eu))+row("Inner diameter",fx(d,1)+" mm");
 show(h,"Inner circumference",fx(c,1)+" mm","Ring size\nUS "+us_t+", UK "+uk+", India "+ind+", EU "+eu+"\nInner circumference "+fx(c,1)+" mm, diameter "+fx(d,1)+" mm");
}

/* ---------- Karat ---------- */
var KT={24:999,23:958,22:916,21:875,20:833,18:750,14:585,9:375};
function karat(){
 var w=val("wt");if(isNaN(w)||w<=0)return show("","","","","Enter the weight of the jewellery in grams.");
 var k=$("kt").value,fn=KT[k],pure=w*fn/1000,alloy=w-pure;
 var h=row("Karat",k+"K")+row("Hallmark (fineness)",String(fn))+row("Purity",fx(fn/10,1)+"%")+row("Pure gold in "+fx(w,3)+" g",fx(pure,3)+" g")+row("Other metals (alloy)",fx(alloy,3)+" g");
 show(h,"Pure gold",fx(pure,3)+" g",k+"K gold, "+fx(w,3)+" g\nHallmark "+fn+" ("+fx(fn/10,1)+"% pure)\nPure gold: "+fx(pure,3)+" g, other metals: "+fx(alloy,3)+" g");
}

/* ---------- Weight ---------- */
var U=[["g","Gram",1,"g"],["kg","Kilogram",1000,"kg"],["mg","Milligram",.001,"mg"],["tola","Tola",11.6638038,"tola"],["oz","Troy ounce",31.1034768,"oz t"],["pav","Pavan (sovereign)",8,"pavan"],["ct","Carat (metric)",.2,"ct"]];
function weight(){
 var v=val("v");if(isNaN(v))return show("","","","","Enter the weight you want to convert.");
 var u=$("u").value,g=0;U.forEach(function(x){if(x[0]===u)g=v*x[2]});
 var h="",s="Weight conversion\n";
 U.forEach(function(x){if(x[0]===u)return;var r=g/x[2];var d=x[0]==="mg"?1:(x[0]==="kg"?5:4);h+=row(x[1],fx(r,d)+" "+x[3]);s+=x[1]+": "+fx(r,d)+" "+x[3]+"\n"});
 var from="";U.forEach(function(x){if(x[0]===u)from=x[1]});
 show(h,"In grams",fx(g,4)+" g",fx(v,4)+" "+from.toLowerCase()+" =\n"+s.replace("Weight conversion\n",""));
}

/* ---------- Making charge + wastage ---------- */
function making(){
 var w=val("wt"),r=val("rt"),mv=val("mv",0),wa=val("wa",0),st=val("st",0),gs=val("gs",3),mt=$("mt").value;
 if(isNaN(w)||isNaN(r)||isNaN(mv)||isNaN(wa)||isNaN(st)||isNaN(gs)||w<=0||r<=0)return show("","","","","Enter the weight and the gold rate. Other fields can be left empty.");
 var gold=w*r,wast=gold*wa/100,mk=mt==="pct"?gold*mv/100:(mt==="pg"?w*mv:mv);
 var sub=gold+wast+mk+st,gst=sub*gs/100,tot=sub+gst,real=wast+mk;
 var h=row("Gold value ("+fx(w,3)+" g × "+inr(r)+")",inr(gold));
 if(wa>0)h+=row("Wastage ("+fx(wa,2)+"% = "+fx(w*wa/100,3)+" g)",inr(wast));
 h+=row("Making charges",inr(mk));
 if(st>0)h+=row("Stones and other charges",inr(st));
 h+=row("Subtotal",inr(sub))+row("GST ("+fx(gs,2)+"%)",inr(gst));
 h+=row("Real making cost (making + wastage)",inr(real),"cok")+row("As a share of gold value",fx(real/gold*100,2)+"%","cok")+row("Real making cost per gram",inr(real/w),"cok");
 show(h,"Total bill",inr(tot),"Jewellery cost\nGold value "+inr(gold)+(wa>0?"\nWastage "+inr(wast):"")+"\nMaking "+inr(mk)+(st>0?"\nStones/other "+inr(st):"")+"\nGST "+inr(gst)+"\nTotal "+inr(tot)+"\nReal making cost: "+inr(real)+" ("+fx(real/gold*100,2)+"% of gold value)");
}
function makingLabel(){var t=$("mt").value;$("mvl").textContent=t==="pct"?"Making charge (% of gold value)":(t==="pg"?"Making charge (₹ per gram)":"Making charge (flat ₹ for the piece)");$("mvu").textContent=t==="pct"?"%":"₹";}

/* ---------- GST split ---------- */
function gst(){
 var md=$("md").value,sc=$("sc").value,rate=val("gs",3);
 if(isNaN(rate))return show("","","","","Enter the GST rate.");
 var mr=sc==="two"?5:rate; // rate on making
 var gold,mk,oth,tax,tot,h="";
 if(md==="parts"){
  gold=val("g1",0);mk=val("m1",0);oth=val("o1",0);
  if([gold,mk,oth].some(isNaN))return show("","","","","Please enter amounts as numbers.");
  if(gold+mk+oth<=0)return show("","","","","Enter at least the gold value.");
  tax=(gold+oth)*rate/100+mk*mr/100;tot=gold+mk+oth+tax;
 }else{
  var bill=val("b1"),mp=val("p1",0);
  if(isNaN(bill)||bill<=0||isNaN(mp))return show("","","","","Enter the final bill amount (GST included).");
  var gk=1+rate/100,mk_k=1+mr/100;
  gold=bill/(gk+mp/100*mk_k);mk=gold*mp/100;oth=0;tax=bill-gold-mk;tot=bill;
 }
 var half=tax/2;
 h+=row("Gold value",inr(gold))+row("Making charges",inr(mk));
 if(oth>0)h+=row("Stones and other charges",inr(oth));
 h+=row("Taxable value",inr(gold+mk+oth));
 if(sc==="two"){var gt=(gold+oth)*rate/100,mt=mk*mr/100;h+=row("GST on gold ("+fx(rate,2)+"%)",inr(gt))+row("GST on making ("+fx(mr,2)+"%)",inr(mt))}
 h+=row("Total GST",inr(tax))+row("CGST + SGST (same state)",inr(half)+" + "+inr(half),"cok")+row("IGST (other state)",inr(tax),"cok");
 show(h,"Final bill",inr(tot),"Jewellery bill split\nGold "+inr(gold)+"\nMaking "+inr(mk)+(oth>0?"\nOther "+inr(oth):"")+"\nGST "+inr(tax)+" (CGST "+inr(half)+" + SGST "+inr(half)+")\nTotal "+inr(tot));
}
function gstMode(){var b=$("md").value==="bill";$("pa").hidden=b;$("pb").hidden=!b}

/* ---------- Diamond size ---------- */
var SH={round:["Round",6.5,6.5],princess:["Princess",5.5,5.5],oval:["Oval",7.7,5.7],pear:["Pear",8.5,5.5],emerald:["Emerald",7,5],cushion:["Cushion",5.5,5.5],marquise:["Marquise",10,5]};
function shapeSvg(k,L,W){
 var s=3.78,pad=10,w=W*s,l=L*s,vw=Math.max(w,l)+pad*2,vh=vw,cx=vw/2,cy=vh/2,p="";
 var fill='fill="url(#dg)" stroke="#B48A3C" stroke-width="1.5"';
 if(k==="round")p='<circle cx="'+cx+'" cy="'+cy+'" r="'+w/2+'" '+fill+'/>';
 else if(k==="oval")p='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+w/2+'" ry="'+l/2+'" '+fill+'/>';
 else if(k==="princess"||k==="emerald"||k==="cushion"){var rx=k==="emerald"?w*.14:(k==="cushion"?w*.22:1.5);p='<rect x="'+(cx-w/2)+'" y="'+(cy-l/2)+'" width="'+w+'" height="'+l+'" rx="'+rx+'" '+fill+'/>'}
 else if(k==="marquise"){p='<path d="M'+cx+' '+(cy-l/2)+' Q'+(cx+w*.95)+' '+cy+' '+cx+' '+(cy+l/2)+' Q'+(cx-w*.95)+' '+cy+' '+cx+' '+(cy-l/2)+'Z" '+fill+'/>'}
 else{var t=cy-l/2,b=cy+l/2,r=w/2;p='<path d="M'+cx+' '+t+' C'+(cx+r*.5)+' '+(t+l*.3)+' '+(cx+r)+' '+(t+l*.55)+' '+(cx+r)+' '+(b-r)+' A'+r+' '+r+' 0 0 1 '+(cx-r)+' '+(b-r)+' C'+(cx-r)+' '+(t+l*.55)+' '+(cx-r*.5)+' '+(t+l*.3)+' '+cx+' '+t+'Z" '+fill+'/>'}
 return'<svg viewBox="0 0 '+vw+' '+vh+'" width="'+vw+'" height="'+vh+'" role="img" aria-label="Approximate outline of the diamond"><defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E9DFC8"/></linearGradient></defs>'+p+'</svg>';
}
function diamond(){
 var ct=val("ct"),k=$("sh").value;
 if(isNaN(ct)||ct<=0)return show("","","","","Enter the carat weight, for example 0.5 or 1.");
 if(ct>15)return show("","","","","Please enter a carat weight up to 15.");
 var d=SH[k],q=Math.cbrt(ct),L=d[1]*q,W=d[2]*q;
 var sq=Math.abs(d[1]-d[2])<.01;
 var size=sq?fx(L,1)+" mm":fx(L,1)+" × "+fx(W,1)+" mm";
 var h=row("Shape",d[0])+row("Carat weight",fx(ct,2)+" ct")+row(k==="round"?"Diameter":"Length × width",size);
 if(k==="princess"||k==="cushion")h=row("Shape",d[0])+row("Carat weight",fx(ct,2)+" ct")+row("Side (length × width)",fx(L,1)+" × "+fx(W,1)+" mm");
 $("vis").innerHTML=shapeSvg(k,L,W);
 show(h,"Approx. size",size,d[0]+" diamond, "+fx(ct,2)+" ct\nApprox. size: "+size);
}

var map={ring:ring,karat:karat,weight:weight,making:making,gst:gst,diamond:diamond};
if(kind==="ring"){$("sys").addEventListener("change",function(){ringFill();ring()});ringFill()}
if(kind==="making"){$("mt").addEventListener("change",makingLabel);makingLabel()}
if(kind==="gst"){$("md").addEventListener("change",gstMode);gstMode()}
f.addEventListener("input",map[kind]);f.addEventListener("change",map[kind]);
f.addEventListener("submit",function(e){e.preventDefault()});
$("cp").onclick=function(){var b=$("cp");function ok(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy summary"},1600)}
 try{navigator.clipboard.writeText(last).then(ok,function(){b.textContent="Press Ctrl+C to copy"})}catch(e){b.textContent="Press Ctrl+C to copy"}};
map[kind]();
})();
