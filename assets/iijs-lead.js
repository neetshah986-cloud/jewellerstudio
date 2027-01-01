(function(){
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var STEPS=[[-70,'Brief and stall plan','Share the stall size, hall and goals. We agree the layout and the list of items.'],
[-56,'3D design approved','See the stall in 3D, make changes early and sign off the look.'],
[-42,'Photos, catalogue and video content','Product photos, catalogue pages, reels and screen videos are prepared.'],
[-35,'Print files final','Backdrop, standees, brochures and invitations go into production.'],
[-28,'Pre-show promotion starts','Invitations, WhatsApp creatives and social posts tell buyers where to find you.'],
[-14,'Reminder push and stall checks','Second round of invitations. Confirm that all materials are ready to ship.'],
[-3,'Materials at the venue','Everything delivered and checked before set-up.'],
[0,'Show opens','Your stall is live.'],
[7,'Post-show follow-up','Follow up every enquiry and post your best show content.']];
function p(d){var a=d.split('-');return new Date(Date.UTC(+a[0],+a[1]-1,+a[2]))}
function f(d){return DAY[d.getUTCDay()]+' '+d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear()}
function today(){var n=new Date(Date.now()+19800000);return new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()))}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var sel=document.getElementById('xl-show'),dt=document.getElementById('xl-date'),dl=document.getElementById('xl-dl'),tl=document.getElementById('xl-tl'),sum=document.getElementById('xl-sum');
function render(){
 if(!sel||!tl)return;
 var v=sel.value;dt.hidden=dl.hidden=(v!=='custom');
 if(v==='custom'&&!dt.value){sum.textContent='Pick your show start date to see the schedule.';tl.innerHTML='';return}
 var s=p(v==='custom'?dt.value:v),t=today(),left=Math.round((s-t)/864e5);
 sum.textContent=left>0?(left+' day'+(left===1?'':'s')+' to your show. Here is the suggested order of work.'):(left===0?'Your show starts today.':'This date has passed. Pick your next show.');
 if(left<0){tl.innerHTML='';return}
 var h='';
 STEPS.forEach(function(x){var d=new Date(s.getTime()+x[0]*864e5),past=d<t&&x[0]!==0;
  var w=x[0]===0?'Show day':(x[0]>0?x[0]+' days after':(Math.abs(x[0])%7===0?Math.abs(x[0])/7+' weeks before':Math.abs(x[0])+' days before'));
  h+='<li class="'+(past?'past ':'')+(x[0]===0?'show':'')+'"><div><span class="xl-d">'+f(d)+'</span><span class="xl-w">'+w+'</span></div><div><b>'+esc(x[1])+'</b><span class="xl-t">'+esc(x[2])+'</span></div></li>'});
 tl.innerHTML=h;
 if(left<70&&left>0){var n=document.createElement('li');n.className='';n.innerHTML='<div><span class="xl-d">Short on time?</span></div><div><b>Steps that are already past are greyed out</b><span class="xl-t">Message us with your date. We will tell you which items can still be done and how to combine steps.</span></div>';tl.appendChild(n)}
}
if(sel){sel.addEventListener('change',render);dt.addEventListener('change',render);render()}
var form=document.getElementById('xl-form'),msg=document.getElementById('xl-msg');
if(form){form.addEventListener('submit',function(e){e.preventDefault();
 var n=form.name.value.trim(),b=form.brand.value.trim();
 [form.name,form.brand].forEach(function(i){i.classList.toggle('bad',!i.value.trim())});
 if(!n||!b){msg.textContent='Please add your name and brand so we know who to reply to.';(n?form.brand:form.name).focus();return}
 var needs=[].slice.call(form.querySelectorAll('input[name=need]:checked')).map(function(i){return i.value});
 var L=['Hi Jeweller Studio, I am exhibiting at IIJS and need help with stall branding.','','Name: '+n,'Brand: '+b];
 if(form.city.value.trim())L.push('City: '+form.city.value.trim());
 L.push('Show: '+form.show.value);
 if(form.stall.value.trim())L.push('Stall: '+form.stall.value.trim());
 if(form.launch.value.trim())L.push('Showing or launching: '+form.launch.value.trim());
 L.push('Need: '+(needs.length?needs.join(', '):'Not sure yet, please suggest'));
 var url='https://wa.me/919029872736?text='+encodeURIComponent(L.join('\n'));
 try{if(window.gtag)window.gtag('event','generate_lead',{method:'whatsapp',form:'iijs_exhibitor_brief'})}catch(x){}
 var w=null;try{w=window.open(url,'_blank','noopener')}catch(x){}
 msg.innerHTML=w?'WhatsApp is opening with your brief. Press send there to reach us.':'Tap here to open WhatsApp with your brief: <a href="'+url+'" target="_blank" rel="noopener">Send on WhatsApp</a>';
})}
})();
