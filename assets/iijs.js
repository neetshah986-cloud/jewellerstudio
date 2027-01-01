(function () {
  'use strict';
  var TZ = '+05:30';
  var SHOW_START = new Date('2027-01-07T10:00:00' + TZ).getTime();
  var SHOW_END = new Date('2027-01-11T18:00:00' + TZ).getTime();
  var NEXT = new Date('2027-08-04T00:00:00' + TZ).getTime();
  var NEXT_END = new Date('2027-08-09T23:59:00' + TZ).getTime();
  function $(id) { return document.getElementById(id); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function istDate(ms) { return new Date(ms + 19800000).toISOString().slice(0, 10); }
  function set(id, v) { var e = $(id); if (e && e.textContent !== v) e.textContent = v; }
  var mark = '';
  function tick() {
    var now = Date.now(), target, title, note;
    if (now < SHOW_START) {
      target = SHOW_START; title = 'IIJS Signature 2027 opens in';
      note = 'Thursday 7 January 2027, 10:00 AM at JWCC, BKC, Mumbai';
    } else if (now <= SHOW_END) {
      var box = $('cd'); if (box) box.setAttribute('data-live', '1');
      title = 'IIJS Signature 2027 is on now'; note = 'Open until Monday 11 January. See today\u2019s venue timings below.';
      set('cd-t', title); set('cd-n', note);
      ['d', 'h', 'm', 's'].forEach(function (k) { set('cd-' + k, '0'); });
      var d = $('cd-d'); if (d) { d.textContent = 'LIVE'; }
      highlight(istDate(now)); return;
    } else if (now < NEXT) {
      target = NEXT; title = 'IIJS Premiere 2027 starts in'; note = '4 to 9 August 2027, Mumbai. Check GJEPC for the latest details.';
    } else if (now <= NEXT_END) {
      set('cd-t', 'IIJS Premiere 2027 is on now'); set('cd-n', '4 to 9 August 2027, Mumbai'); set('cd-d', 'LIVE'); return;
    } else {
      set('cd-t', 'IIJS Signature 2027 has ended'); set('cd-n', 'See the GJEPC website for the next IIJS show.');
      ['d', 'h', 'm', 's'].forEach(function (k) { set('cd-' + k, '0'); }); return;
    }
    var left = Math.max(0, target - now), s = Math.floor(left / 1000);
    set('cd-t', title); set('cd-n', note);
    set('cd-d', String(Math.floor(s / 86400))); set('cd-h', p2(Math.floor(s % 86400 / 3600)));
    set('cd-m', p2(Math.floor(s % 3600 / 60))); set('cd-s', p2(s % 60));
  }
  function highlight(day) {
    if (mark === day) return; mark = day;
    var cards = document.querySelectorAll('.dcard');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-d') === day;
      cards[i].classList.toggle('today', on);
    }
  }
  function init() {
    tick(); highlight(istDate(Date.now()));
    setInterval(tick, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
(function(){
var g=document.querySelector('.bgrid');if(!g)return;
var rm=window.matchMedia('(prefers-reduced-motion: reduce)'),narrow=window.matchMedia('(max-width:1100px)');
var dir=1,last=0,pause=0,pos=0,raf=0,held=false,idle=0;
function step(t){raf=requestAnimationFrame(step);var dt=Math.min(t-(last||t),50);last=t;
 if(!narrow.matches||rm.matches||held||t<pause)return;
 var max=g.scrollWidth-g.clientWidth;if(max<=0)return;
 if(Math.abs(g.scrollLeft-pos)>2)pos=g.scrollLeft;
 pos+=dir*dt*0.03;
 if(pos>=max){pos=max;dir=-1;pause=t+1500}else if(pos<=0){pos=0;dir=1;pause=t+1500}
 g.scrollLeft=pos}
function hold(){held=true;clearTimeout(idle)}
function rel(){clearTimeout(idle);idle=setTimeout(function(){held=false;pos=g.scrollLeft},3500)}
['touchstart','pointerdown','wheel','mouseenter','focusin'].forEach(function(e){g.addEventListener(e,hold,{passive:true})});
['touchend','touchcancel','pointerup','mouseleave','focusout'].forEach(function(e){g.addEventListener(e,rel,{passive:true})});
g.addEventListener('scroll',function(){if(!held)return;pos=g.scrollLeft},{passive:true});
raf=requestAnimationFrame(step);
})();
