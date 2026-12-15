
(function(){
var NS='http://www.w3.org/2000/svg';
var D=window.__D;
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
function ti(s){var t=document.createElementNS(NS,'title');t.textContent=s;return t;}
function cellTip(svg){
  var host=svg.parentNode;
  if(!host||!host.appendChild) return;
  var d=document.createElement('div'); d.className='ctip'; host.appendChild(d);
  var titles=[];
  (function walk(n){
    var ch=n.childNodes||[];
    for(var i=0;i<ch.length;i++){
      var c=ch[i]; var nm=(c.nodeName||'').toLowerCase();
      if(nm==='title') titles.push(c); else walk(c);
    }
  })(svg);
  titles.forEach(function(t){
    var pa=t.parentNode;
    if(pa&&pa.setAttribute) pa.setAttribute('data-tip',t.textContent);
    if(pa&&pa.removeChild) pa.removeChild(t);
  });
  svg.addEventListener('pointermove',function(e){
    var tx='', el2=e.target;
    if(el2&&el2.getAttribute) tx=el2.getAttribute('data-tip')||'';
    if(!tx){ d.style.opacity=0; return; }
    var r=host.getBoundingClientRect();
    d.textContent=tx; d.style.opacity=1;
    var x=e.clientX-r.left+14, y=e.clientY-r.top+14;
    if(x>r.width-170) x=r.width-170;
    if(y>r.height-40) y=e.clientY-r.top-34;
    d.style.left=x+'px'; d.style.top=y+'px';
  });
  svg.addEventListener('pointerdown',function(e){
    var tx='', el2=e.target;
    if(el2&&el2.getAttribute) tx=el2.getAttribute('data-tip')||'';
    if(!tx) return;
    var r=host.getBoundingClientRect();
    d.textContent=tx; d.style.opacity=1;
    var x=e.clientX-r.left+14, y=e.clientY-r.top+14;
    if(x>r.width-170) x=r.width-170;
    d.style.left=x+'px'; d.style.top=y+'px';
  });
  svg.addEventListener('pointerleave',function(){ d.style.opacity=0; });
}
function fmt(n){return Number(n).toLocaleString('en-US');}
var CO={mint:'#ae5071',blue:'#3e756e',amber:'#a77a31',pink:'#b86f8a',purple:'#74618f',green:'#66816c',sky:'#4e8491',sand:'#a5854d'};
var TCOL=['#B4392A','#1F6B63','#C8841A','#B24A6E','#6E3F6B','#6B8A3E','#2E7C8E','#A9762C','#6F5644'];

function frame(host,o){
  o=o||{};var w=o.w||900,h=o.h||300,pl=o.pl||54,pt=o.pt||24,pr=o.pr||26,pb=o.pb||38;
  host.innerHTML='';
  var s=el('svg',{viewBox:'0 0 '+w+' '+h,class:'ch-svg',preserveAspectRatio:'xMidYMid meet'});
  host.appendChild(s);
  return {s:s,w:w,h:h,pl:pl,pt:pt,pr:pr,pb:pb,iw:w-pl-pr,ih:h-pt-pb};
}
function txt(g,x,y,str,o){o=o||{};var t=el('text',{x:x,y:y,fill:o.fill||'#7d8ca3','font-size':o.size||11,'text-anchor':o.anchor||'start','font-weight':o.weight||400},g.s);t.textContent=str;return t;}
function grad(g,id,c1,c2){
  var d=el('defs',{},g.s);var lg=el('linearGradient',{id:id,x1:0,y1:0,x2:0,y2:1},d);
  el('stop',{offset:'0%','stop-color':c1,'stop-opacity':.95},lg);
  el('stop',{offset:'100%','stop-color':c2,'stop-opacity':.18},lg);
}
function grid(g,max,n){
  for(var i=0;i<=n;i++){var y=g.pt+g.ih-i/n*g.ih;
    el('line',{x1:g.pl,y1:y,x2:g.pl+g.iw,y2:y,stroke:'rgba(44,30,25,.06)','stroke-width':1},g.s);
    txt(g,g.pl-10,y+4,fmt(Math.round(max*i/n)),{anchor:'end',size:10});
  }
}
function markY(g,max,min){
  g.s.setAttribute('data-ymax',max);
  g.s.setAttribute('data-ymin',min||0);
  g.s.setAttribute('data-yp',g.pt);
  g.s.setAttribute('data-yh',g.ih);
  g.s.setAttribute('data-xp',g.pl);
}
function installCross(svg){
  if(!svg||svg.__cross) return;
  if(svg.getAttribute('nocross')) return;
  svg.__cross=1;
  var vbRaw=(svg.getAttribute('viewBox')||svg.getAttribute('viewbox')||'').replace(/^ +| +$/g,'');
  var vb=vbRaw?vbRaw.split(' ').map(Number):[];
  var W=vb[2]||0, H=vb[3]||0;
  var texts=[].slice.call(svg.querySelectorAll('text'));
  if(!W||!H){
    texts.forEach(function(t){
      var x=+t.getAttribute('x'), y=+t.getAttribute('y');
      if(isFinite(x)&&x>W) W=x; if(isFinite(y)&&y>H) H=y;
    });
    W=W+40; H=H+26;
  }
  function parseN(str){
    var t=String(str==null?'':str).split(',').join('');
    t=t.replace(/^ +| +$/g,'');
    if(!t) return null;
    var i=0, neg=false, num='';
    if(t.charAt(0)==='-'){ neg=true; i=1; }
    while(i<t.length && '0123456789.'.indexOf(t.charAt(i))>=0){ num+=t.charAt(i); i++; }
    if(!num || num==='.') return null;
    var v=parseFloat(num);
    if(!isFinite(v)) return null;
    if(neg) v=-v;
    var suf='';
    var low=t.toLowerCase();
    if(low.indexOf('k')>=0){ v*=1000; suf='k'; }
    else if(t.indexOf('万')>=0){ v*=10000; suf='万'; }
    if(t.indexOf('%')>=0) suf='%';
    return {v:v,suf:suf};
  }
  var ticks=[], cat=[];
  texts.forEach(function(t){
    var x=+t.getAttribute('x'), y=+t.getAttribute('y');
    if(!isFinite(x)||!isFinite(y)) return;
    if(t.getAttribute('text-anchor')!=='end') return;
    if(x>W*0.32||y<8||y>H-14) return;
    var p=parseN(t.textContent);
    if(p) ticks.push({x:x,y:y,v:p.v,suf:p.suf});
    else if(t.textContent && t.textContent.length<=14) cat.push({x:x,y:y,name:t.textContent});
  });
  if(ticks.length<2 && svg.getAttribute('data-ymax')){
    var ymx=+svg.getAttribute('data-ymax'), ymn=+(svg.getAttribute('data-ymin')||0);
    var yp=+svg.getAttribute('data-yp'), yh=+svg.getAttribute('data-yh');
    ticks=[{y:yp+yh,v:ymn,suf:'',x:+(svg.getAttribute('data-xp')||54)},{y:yp,v:ymx,suf:'',x:+(svg.getAttribute('data-xp')||54)}];
  }
  var mode = ticks.length>=2 ? 'num' : null;
  if(!mode) return;
  svg.setAttribute('data-cross',mode);
  var list=(mode==='num'?ticks:cat).slice().sort(function(a,b){return a.y-b.y;});
  var top=list[0].y, bot=list[list.length-1].y;
  if(bot-top<20) return;
  var pl=0; list.forEach(function(t){ if(t.x>pl) pl=t.x; }); pl+=10; if(pl<40) pl=54;
  var line=el('line',{x1:pl,y1:top,x2:W-18,y2:top,stroke:'rgba(180,57,42,.5)','stroke-width':1,'stroke-dasharray':'4 4',opacity:0},svg);
  var bx=el('rect',{x:2,y:0,width:Math.max(28,pl-10),height:17,rx:4,fill:'rgba(180,57,42,.13)',stroke:'rgba(180,57,42,.4)','stroke-width':1,opacity:0},svg);
  var tx=el('text',{x:pl-8,y:0,'text-anchor':'end','font-size':'10','font-weight':600,fill:'#7a2a1c',opacity:0},svg);
  function hide(){
    line.setAttribute('opacity','0'); bx.setAttribute('opacity','0'); tx.setAttribute('opacity','0');
  }
  function show(e){
    var r=svg.getBoundingClientRect();
    if(!r.height) return;
    var y=(e.clientY-r.top)/r.height*H;
    if(y<top-2||y>bot+2){ hide(); return; }
    var label='', yy=y;
    if(mode==='num'){
      var i=0;
      while(i<list.length-2 && y>list[i+1].y) i++;
      var a=list[i], b=list[i+1];
      var k=(y-a.y)/Math.max(0.001,(b.y-a.y));
      k=Math.max(0,Math.min(1,k));
      var v=a.v+(b.v-a.v)*k;
      var suf=a.suf||b.suf||'';
      if(suf==='%') label=v.toFixed(1)+'%';
      else if(suf==='万') label=(v/10000).toFixed(2)+'万';
      else if(suf==='k') label=(v/1000).toFixed(1)+'k';
      else label=fmt(Math.round(v));
    } else {
      var best=list[0], bd=1e9;
      list.forEach(function(t){ var d=Math.abs(t.y-y); if(d<bd){ bd=d; best=t; } });
      label=best.name; yy=best.y;
    }
    line.setAttribute('y1',yy.toFixed(1)); line.setAttribute('y2',yy.toFixed(1));
    bx.setAttribute('y',(yy-8.5).toFixed(1)); tx.setAttribute('y',(yy+3.4).toFixed(1));
    tx.textContent=label;
    line.setAttribute('opacity','1'); bx.setAttribute('opacity','1'); tx.setAttribute('opacity','1');
  }
  svg.addEventListener('pointermove',show);
  svg.addEventListener('pointerleave',hide);
}

function xlabels(g,labels,step){
  var n=labels.length,bw=g.iw/n;
  labels.forEach(function(l,i){ if(i%step===0) txt(g,g.pl+i*bw+bw/2,g.pt+g.ih+16,l,{anchor:'middle',size:10}); });
}

function chartTrend(host){
  var g=frame(host,{h:340}),max=Math.max.apply(null,D.msg),umax=Math.max.apply(null,D.users);
  g.s.setAttribute('nocross','1');
  grad(g,'g1',CO.mint,'#EDDCC4');
  grid(g,max,4);
  var bw=g.iw/12;
  D.msg.forEach(function(v,i){
    var hh=v/max*g.ih,x=g.pl+i*bw+bw*.2,w=bw*.6;
    var r=el('rect',{x:x,y:g.pt+g.ih-hh,width:w,height:hh,rx:3,fill:'url(#g1)'},g.s);
    r.appendChild(ti(D.months[i]+'：'+fmt(v)+' 条'));
  });
  xlabels(g,D.months,1);
  var pts=D.users.map(function(v,i){return [g.pl+i*bw+bw/2,g.pt+g.ih-v/umax*g.ih];});
  el('path',{d:'M'+pts.map(function(p){return p[0]+' '+p[1];}).join('L'),fill:'none',stroke:CO.amber,'stroke-width':2,'stroke-linejoin':'round'},g.s);
  pts.forEach(function(p,i){var c=el('circle',{cx:p[0],cy:p[1],r:3.5,fill:'#F8ECDA',stroke:CO.amber,'stroke-width':2},g.s);c.appendChild(ti(D.months[i]+'：'+D.users[i]+' 人发言'));});
  var last=pts[pts.length-1];
  txt(g,last[0]-4,last[1]-10,umax+' 人',{anchor:'end',size:10,fill:CO.amber});
}

function chartDaily(host){
  var g=frame(host,{h:240}),max=Math.max.apply(null,D.daily);
  g.s.setAttribute('nocross','1');
  markY(g,max);
  grad(g,'g2',CO.blue,'#FBEBD2');
  var n=D.daily.length,bw=g.iw/n;
  D.daily.forEach(function(v,i){
    var hh=Math.max(1,v/max*g.ih);
    var r=el('rect',{x:g.pl+i*bw,y:g.pt+g.ih-hh,width:Math.max(1,bw-.4),height:hh,rx:1,fill:'url(#g2)'},g.s);
    r.appendChild(ti(D.days[i]+'：'+fmt(v)+' 条'));
  });
  var mi=D.daily.indexOf(Math.max.apply(null,D.daily));
  el('line',{x1:g.pl+mi*bw,y1:g.pt+6,x2:g.pl+mi*bw,y2:g.pt+g.ih,stroke:CO.amber,'stroke-dasharray':'3 3','stroke-width':1},g.s);
  txt(g,g.pl+mi*bw-6,g.pt+12,fmt(max),{anchor:'end',size:10,fill:CO.amber});
  [0,2,4,6,8,10,11].forEach(function(i){
    txt(g,g.pl+i*(g.iw/11),g.pt+g.ih+16,D.months[i],{anchor:'middle',size:10});
  });
}

function hbar(host,data,o){
  o=o||{};var n=data.length,rowH=o.rowH||26,h=n*rowH+40;
  var g=frame(host,{h:h+30,pl:o.pl||150,pr:70,pb:26});
  g.s.setAttribute('nocross','1');
  var max=data[0][1];
  data.forEach(function(d,i){
    var y=g.pt+i*rowH,ww=d[1]/max*g.iw;
    var bar=el('rect',{x:g.pl,y:y,width:Math.max(2,ww),height:rowH*.62,rx:3,fill:o.color||CO.mint,opacity:i===0?1:.82},g.s);
    bar.appendChild(ti(d[0]+'：'+fmt(d[1])));
    txt(g,g.pl-10,y+rowH*.62/2+4,d[0],{anchor:'end',size:11.5,fill:'#4A3527'});
    txt(g,g.pl+Math.max(2,ww)+8,y+rowH*.62/2+4,fmt(d[1]),{size:10.5,fill:'#7A6150'});
  });
}

function chartWords(host){ hbar(host,D.words,{rowH:24,color:CO.mint}); }

function chartWordLines(host){
  var g=frame(host,{h:320,pr:150});
  var max=0;D.wordLines.forEach(function(w){w.v.forEach(function(v){if(v>max)max=v;});});
  grid(g,max,4);
  var n=12,bw=g.iw/n;
  D.wordLines.forEach(function(w,wi){
    var pts=w.v.map(function(v,i){return [g.pl+i*bw+bw/2,g.pt+g.ih-v/max*g.ih];});
    el('path',{d:'M'+pts.map(function(p){return p[0]+' '+p[1];}).join('L'),fill:'none',stroke:TCOL[wi],'stroke-width':2},g.s);
    var ly=g.pt+10+wi*22;
    el('line',{x1:g.pl+g.iw+12,y1:ly-4,x2:g.pl+g.iw+28,y2:ly-4,stroke:TCOL[wi],'stroke-width':2},g.s);
    txt(g,g.pl+g.iw+34,ly,w.n,{size:10.5,fill:'#4A3527'});
  });
  xlabels(g,D.months,2);
}

function chartLife(host){
  var g=frame(host,{h:280,pl:46}),max=Math.max.apply(null,D.life.map(function(x){return x[1];}));
  g.s.setAttribute('nocross','1');
  markY(g,max);
  grad(g,'g3',CO.pink,'#F3D3BE');
  var n=D.life.length,bw=g.iw/n;
  D.life.forEach(function(d,i){
    var hh=d[1]/max*g.ih,x=g.pl+i*bw+bw*.22,w=bw*.56;
    var r=el('rect',{x:x,y:g.pt+g.ih-hh,width:w,height:hh,rx:4,fill:'url(#g3)'},g.s);
    r.appendChild(ti(d[0]+'：'+d[1]+' 人'));
    txt(g,x+w/2,g.pt+g.ih-hh-8,d[1],{anchor:'middle',size:11,fill:'#2C1E19'});
    txt(g,x+w/2,g.pt+g.ih+16,d[0],{anchor:'middle',size:10.5});
  });
}

function chartHist(host){
  var g=frame(host,{h:280,pl:46}),max=Math.max.apply(null,D.hist);
  g.s.setAttribute('nocross','1');
  markY(g,max);
  grad(g,'g4',CO.purple,'#EED9C6');
  var n=D.hist.length,bw=g.iw/n;
  D.hist.forEach(function(v,i){
    var hh=v/max*g.ih,x=g.pl+i*bw+bw*.2,w=bw*.6;
    el('rect',{x:x,y:g.pt+g.ih-hh,width:w,height:hh,rx:4,fill:'url(#g4)'},g.s).appendChild(ti(D.bins[i]+'：'+v+' 人'));
    txt(g,x+w/2,g.pt+g.ih-hh-8,v,{anchor:'middle',size:11,fill:'#2C1E19'});
    txt(g,x+w/2,g.pt+g.ih+16,D.bins[i],{anchor:'middle',size:10});
  });
}

function chartHours(host){
  var g=frame(host,{h:320}),max=Math.max.apply(null,D.hours);
  g.s.setAttribute('nocross','1');
  markY(g,max);
  grad(g,'g5',CO.mint,'#F6E0C4');
  var n=24,bw=g.iw/n;
  var segCol=[CO.purple,CO.sky,CO.blue,CO.pink,CO.green,CO.mint,CO.amber];
  D.hours.forEach(function(v,i){
    var hh=v/max*g.ih,x=g.pl+i*bw+bw*.14,w=bw*.72;
    var seg=segOf(i);
    el('rect',{x:x,y:g.pt+g.ih-hh,width:w,height:hh,rx:2,fill:seg,opacity:.55+(v/max)*.45},g.s).appendChild(ti(i+' 点：'+fmt(v)+' 条'));
    if(i%3===0) txt(g,x+w/2,g.pt+g.ih+16,i,{anchor:'middle',size:10});
  });
  var mi=D.hours.indexOf(max);
  txt(g,g.pl+mi*bw+bw/2,g.pt+g.ih-max/max*g.ih-8,fmt(max),{anchor:'middle',size:10,fill:CO.amber});
}
function segOf(h){ if(h<6)return CO.purple; if(h<9)return CO.sky; if(h<12)return CO.blue; if(h<14)return CO.pink; if(h<18)return CO.green; if(h<22)return CO.mint; return CO.amber; }

function lerp(a,b,t){
  var pa=hex(a),pb=hex(b);
  return 'rgb('+Math.round(pa[0]+(pb[0]-pa[0])*t)+','+Math.round(pa[1]+(pb[1]-pa[1])*t)+','+Math.round(pa[2]+(pb[2]-pa[2])*t)+')';
}
function hex(s){ return [parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]; }

function chartHeat(host){
  var g=frame(host,{h:300,pl:96,pb:30,pr:20});
  var data=D.wdHour,max=0;data.forEach(function(r){r.forEach(function(v){if(v>max)max=v;});});
  var cw=g.iw/24,chh=g.ih/7;
  for(var d=0;d<7;d++)for(var h=0;h<24;h++){
    var v=data[d][h],t=Math.pow(v/max,.55);
    el('rect',{x:g.pl+h*cw+1,y:g.pt+d*chh+1,width:cw-2,height:chh-2,rx:2,fill:lerp('#FAEFD9','#B4392A',t)},g.s).appendChild(ti(D.wd[d]+' '+h+' 点：'+fmt(v)+' 条'));
  }
  D.wd.forEach(function(w,i){ txt(g,g.pl-10,g.pt+i*chh+chh/2+4,w,{anchor:'end',size:10.5}); });
  for(var h2=0;h2<24;h2+=3) txt(g,g.pl+h2*cw+cw/2,g.pt+g.ih+16,h2,{anchor:'middle',size:10});
  cellTip(g.s);
}

function chartJoin(host){
  var g=frame(host,{h:280,pl:46}),max=Math.max.apply(null,D.join);
  g.s.setAttribute('nocross','1');
  markY(g,max);
  grad(g,'g6',CO.amber,'#F7E3C2');
  var n=12,bw=g.iw/n;
  D.join.forEach(function(v,i){
    var hh=v/max*g.ih,x=g.pl+i*bw+bw*.24,w=bw*.52;
    el('rect',{x:x,y:g.pt+g.ih-hh,width:w,height:hh,rx:3,fill:'url(#g6)'},g.s).appendChild(ti(D.months[i]+'：'+v+' 人'));
    txt(g,x+w/2,g.pt+g.ih-hh-7,v,{anchor:'middle',size:10.5,fill:'#7a2a1c'});
    txt(g,x+w/2,g.pt+g.ih+16,D.months[i],{anchor:'middle',size:10});
  });
}

function chartCohort(host){
  var g=frame(host,{h:360,pl:64,pb:34});
  g.s.setAttribute('nocross','1');
  var cols=['M+1','M+2','M+3','M+6'],rows=D.cohort;
  var cw=g.iw/4,chh=g.ih/rows.length;
  rows.forEach(function(r,ri){
    txt(g,g.pl-10,g.pt+ri*chh+chh/2+4,r.mo+'（'+r.n+'）',{anchor:'end',size:10});
    cols.forEach(function(c,ci){
      var v=r.r['m'+(ci+1)];
      if(v==null){ el('rect',{x:g.pl+ci*cw+2,y:g.pt+ri*chh+2,width:cw-4,height:chh-4,rx:2,fill:'#FAEFD9'},g.s); return; }
      var t=Math.pow(v/100,.8);
      el('rect',{x:g.pl+ci*cw+2,y:g.pt+ri*chh+2,width:cw-4,height:chh-4,rx:2,fill:lerp('#F6E6CE','#B4392A',t)},g.s).appendChild(ti(r.mo+' '+c+'：'+v+'%'));
    });
  });
  cols.forEach(function(c,ci){ txt(g,g.pl+ci*cw+cw/2,g.pt-8,c,{anchor:'middle',size:10,fill:'#7A6150'}); });
  cellTip(g.s);
}

function chartTopics(host){
  var g=frame(host,{h:360,pr:160}),S=D.topics,n=12,bw=g.iw/n;
  var tot=[];for(var i=0;i<n;i++){var s=0;S.forEach(function(t){s+=t.v[i];});tot.push(s);}
  var max=Math.max.apply(null,tot);
  var base=[];for(var i2=0;i2<n;i2++)base.push(g.pt+g.ih);
  S.forEach(function(t,si){
    var up=[],dn=[];
    for(var i=0;i<n;i++){
      var y0=g.pt+g.ih-base[i]+g.pt+g.ih;
      var h0=t.v[i]/max*g.ih;
      y0=base[i]; var y1=base[i]-h0;
      up.push([g.pl+i*bw+bw/2,y1]); dn.unshift([g.pl+i*bw+bw/2,base[i]]);
      base[i]=y1;
    }
    var d='M'+up.map(function(p){return p[0]+' '+p[1];}).join('L')+'L'+dn.map(function(p){return p[0]+' '+p[1];}).join('L')+'Z';
    el('path',{d:d,fill:TCOL[si],opacity:.62,stroke:TCOL[si],'stroke-width':1},g.s);
    var ly=g.pt+10+si*22;
    el('rect',{x:g.pl+g.iw+12,y:ly-8,width:9,height:9,rx:2,fill:TCOL[si]},g.s);
    txt(g,g.pl+g.iw+26,ly,t.n,{size:10.5,fill:'#4A3527'});
  });
  for(var i3=0;i3<=4;i3++){var y=g.pt+g.ih-i3/4*g.ih;txt(g,g.pl-10,y+4,fmt(Math.round(max*i3/4)),{anchor:'end',size:10});}
  xlabels(g,D.months,2);
}

function chartTopicShare(host){
  var g=frame(host,{h:260,pl:46}),max=Math.max.apply(null,D.topicShare)*1.25;
  grid(g,Math.round(max),4);
  var pts=D.topicShare.map(function(v,i){return [g.pl+i*(g.iw/12)+g.iw/24,g.pt+g.ih-v/max*g.ih];});
  el('path',{d:'M'+pts.map(function(p){return p[0]+' '+p[1];}).join('L'),fill:'none',stroke:CO.pink,'stroke-width':2},g.s);
  pts.forEach(function(p,i){el('circle',{cx:p[0],cy:p[1],r:3,fill:CO.pink},g.s).appendChild(ti(D.months[i]+'：'+D.topicShare[i]+'%'));});
  xlabels(g,D.months,2);
  txt(g,g.pl,g.pt-8,'% 的消息在聊具体的事',{size:10,fill:'#7A6150'});
}

function chartScatter(host){
  var g=frame(host,{h:420,pl:60,pr:30});
  var P=D.points,maxY=Math.max.apply(null,P.map(function(p){return p[1];})),maxX=Math.max.apply(null,P.map(function(p){return p[0];}));
  var lg=Math.log10(maxY||10);
  for(var i=0;i<=4;i++){
    var y=g.pt+g.ih-i/4*g.ih;
    el('line',{x1:g.pl,y1:y,x2:g.pl+g.iw,y2:y,stroke:'rgba(44,30,25,.06)'},g.s);
    txt(g,g.pl-8,y+4,fmt(Math.round(Math.pow(10,lg*i/4))),{anchor:'end',size:10});
  }
  var mx=D.mx,my=D.my;
  var mxs=g.pl+mx/maxX*g.iw, mys=g.pt+g.ih-Math.log10(my)/lg*g.ih;
  el('line',{x1:mxs,y1:g.pt,x2:mxs,y2:g.pt+g.ih,stroke:'rgba(180,57,42,.45)','stroke-dasharray':'4 4'},g.s);
  el('line',{x1:g.pl,y1:mys,x2:g.pl+g.iw,y2:mys,stroke:'rgba(180,57,42,.45)','stroke-dasharray':'4 4'},g.s);
  P.forEach(function(p){
    var x=g.pl+p[0]/maxX*g.iw, y=g.pt+g.ih-Math.log10(Math.max(1,p[1]))/lg*g.ih;
    var q=(p[1]>=my?0:2)+(p[0]>=mx?0:1);
    var col=[CO.mint,CO.amber,CO.blue,'#8A7259'][q];
    el('circle',{cx:x,cy:y,r:p[1]>5000?5:3,fill:col,opacity:.78},g.s).appendChild(ti(p[0]+' 天 · '+fmt(p[1])+' 条'));
  });
  txt(g,mxs+6,g.pt+12,'中位天数 '+mx,{size:10,fill:CO.mint});
  txt(g,g.pl+8,mys-8,'中位条数 '+my,{size:10,fill:CO.mint});
  txt(g,g.pl+g.iw,g.pt+g.ih+16,'活跃天数 →',{anchor:'end',size:10});
}

function chartPairs(host){
  var data=D.pairs.map(function(p){return [p[0]+' ↔ '+p[1],p[2]];});
  hbar(host,data,{rowH:30,pl:230,color:CO.blue});
}

﻿function chartMatrix(host){
  var net=D.net||{nodes:[],edges:[]};
  var N=Math.min(20,net.nodes.length);
  var nodes=net.nodes.slice().sort(function(a,b){return b.degree-a.degree;}).slice(0,N);
  var idx={}; nodes.forEach(function(n,i){ idx[n.q]=i; });
  var w=[],mx=1;
  for(var i=0;i<N;i++){ w.push(new Array(N).fill(0)); }
  net.edges.forEach(function(e){
    var a=idx[e.a], b=idx[e.b];
    if(a===undefined||b===undefined) return;
    w[a][b]=e.w; w[b][a]=e.w;
    if(e.w>mx) mx=e.w;
  });
  var W=900,H=660;
  var g=frame(host,{w:W,h:H,pl:132,pt:118,pr:64,pb:52});
  g.s.setAttribute('nocross','1');
  host.style.height='auto';
  host.style.aspectRatio='900 / 660';
  g.s.style.height='100%';
  g.s.style.overflow='hidden';
  var svg=g.s;
  var cell=Math.min(26,(H-g.pt-g.pb)/N);
  cell=Math.min(cell,(W-g.pl-g.pr)/N);
  var mw=N*cell;
  var x0=g.pl+Math.max(0,(g.iw-mw)/2), y0=g.pt;
  function mix(c1,c2,t){
    function h2(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
    var a=h2(c1),b=h2(c2);
    return 'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')';
  }
  for(var r=0;r<N;r++){
    for(var c=0;c<N;c++){
      var v=w[r][c];
      if(r===c){ el('rect',{x:(x0+c*cell).toFixed(1),y:(y0+r*cell).toFixed(1),width:(cell-2).toFixed(1),height:(cell-2).toFixed(1),
        rx:2.5,fill:'rgba(44,30,25,.02)'},svg); continue; }
      var t=Math.pow(v/mx,0.55);
      var col=v?mix('#F5E1C8','#B4392A',t):'rgba(44,30,25,.035)';
      var rc=el('rect',{x:(x0+c*cell).toFixed(1),y:(y0+r*cell).toFixed(1),width:(cell-2).toFixed(1),height:(cell-2).toFixed(1),
        rx:2.5,fill:col},svg);
      var tt=ti(nodes[r].name+' ↔ '+nodes[c].name+' · 共 '+fmt(v)+' 次');
      rc.appendChild(tt);
    }
  }
  // 按「4 个中文字宽」截断：中文 1 宽、其他 0.55 宽，纯英文昵称可以更长
  function fitName(nm,maxW){
    var chars=Array.from(nm), w=0;
    function cw(ch){ return /[⺀-鿿＀-￯]/.test(ch)?1:0.55; }
    for(var i=0;i<chars.length;i++){ w+=cw(chars[i]); }
    if(w<=maxW) return nm;
    var out='', acc=0;
    for(var k=0;k<chars.length;k++){
      var c=cw(chars[k]);
      if(acc+c>maxW-1) break;
      acc+=c; out+=chars[k];
    }
    return out+'...';
  }
  nodes.forEach(function(n,i){
    // 纵轴：横排，右对齐
    var ly=y0+i*cell+cell/2+3.4;
    var lab=el('text',{x:(x0-10).toFixed(1),y:ly.toFixed(1),fill:'#6F5644','font-size':'10','text-anchor':'end'},svg);
    lab.textContent=fitName(n.name,4);
    lab.appendChild(ti(n.name));
    // 横轴：竖排，旋转 90°，从轴上方向下伸出
    var lx=x0+i*cell+cell/2+3, ly2=y0-10;
    var lab2=el('text',{x:lx.toFixed(1),y:ly2.toFixed(1),fill:'#7A6150','font-size':'9.4','text-anchor':'end',
      transform:'rotate(90 '+lx.toFixed(1)+' '+ly2.toFixed(1)+')'},svg);
    lab2.textContent=fitName(n.name,4);
    lab2.appendChild(ti(n.name));
  });
  // 图例
  var defs=el('defs',{},svg);
  var lg=el('linearGradient',{id:'mxg',x1:0,y1:0,x2:1,y2:0},defs);
  el('stop',{offset:'0%','stop-color':'#F5E1C8'},lg);
  el('stop',{offset:'100%','stop-color':'#B4392A'},lg);
  var lw=130, ly3=H-24;
  var lxr=W-24;
  var tl=el('text',{x:lxr,y:ly3+4,fill:'#7d8ca3','font-size':'10','text-anchor':'end'},svg);
  tl.textContent='多（峰值 '+fmt(mx)+' 次）';
  var barEnd=lxr-118, barX=barEnd-lw;
  el('text',{x:(barX-10).toFixed(1),y:ly3+4,fill:'#7d8ca3','font-size':'10','text-anchor':'end'},svg).textContent='少';
  el('rect',{x:barX.toFixed(1),y:ly3-6,width:lw,height:9,rx:4.5,fill:'url(#mxg)'},svg);
  cellTip(svg);
}

function chartStar(host){
  var net=D.net||{nodes:[],edges:[]},N=net.nodes,E=net.edges;
  var W=900,H=600,i,j;
  var g=frame(host,{w:W,h:H,pl:0,pt:0,pr:0,pb:0});
  var svg=g.s;
  // 让 svg 与 900×600 严格同比例，避免留白或被撑高溢出卡片
  host.style.height='auto';
  host.style.aspectRatio='3 / 2';
  svg.style.height='100%';
  svg.style.overflow='hidden';
  var defs=el('defs',{},svg);
  var rg=el('radialGradient',{id:'stbg',cx:'50%',cy:'46%',r:'66%'},defs);
  el('stop',{offset:'0%','stop-color':'#F4E4CB','stop-opacity':'1'},rg);
  el('stop',{offset:'62%','stop-color':'#F7EBD7','stop-opacity':'1'},rg);
  el('stop',{offset:'100%','stop-color':'#F9EFDD','stop-opacity':'1'},rg);
  el('rect',{x:0,y:0,width:W,height:H,rx:14,fill:'url(#stbg)'},svg);
  var seed=20260101;
  function rnd(){ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; }
  for(i=0;i<220;i++){
    el('circle',{cx:(rnd()*W).toFixed(1),cy:(rnd()*H).toFixed(1),r:(0.3+rnd()*1.1).toFixed(2),
      fill:'#bfeee9','fill-opacity':(0.04+rnd()*0.13).toFixed(2)},svg);
  }
  var WORLD=el('g',{},svg);
  if(!N.length) return;

  var cx=W/2, cy=H/2-2;
  var maxDeg=1, maxW=1;
  N.forEach(function(n){ if(n.degree>maxDeg) maxDeg=n.degree; });
  E.forEach(function(e){ if(e.w>maxW) maxW=e.w; });

  // 星图布局：按连接度分三层轨道（1 / 5 / 10 / 14 人），再用斥力松弛避免重叠
  var RX=[0,150,262,366], RY=[0,96,164,226], CNT=[1,5,10,14];
  var nodes=[], nk=0;
  CNT.forEach(function(cnt,ring){
    for(var c=0;c<cnt;c++,nk++){
      var nn=N[nk], ang=(c/cnt)*Math.PI*2+(ring===2?0.5:ring===3?0.22:0);
      nodes.push({q:nn.q,name:nn.name,deg:nn.degree,msgs:nn.msgs,ring:ring,
        x:cx+Math.cos(ang)*RX[ring], y:cy+Math.sin(ang)*RY[ring]});
    }
  });
  var idx={}; nodes.forEach(function(n,k){ idx[n.q]=k; });
  var links=[];
  E.forEach(function(e){ if(idx[e.a]!==undefined && idx[e.b]!==undefined) links.push({s:idx[e.a],t:idx[e.b],w:e.w,mutual:e.mutual}); });

  for(var it=0; it<300; it++){
    for(i=0;i<nodes.length;i++){
      for(j=i+1;j<nodes.length;j++){
        var pa=nodes[i],pb=nodes[j],dx=pb.x-pa.x,dy=pb.y-pa.y,d2=dx*dx+dy*dy+30,d=Math.sqrt(d2);
        var f=Math.min(5,7000/d2), fx=dx/d*f, fy=dy/d*f;
        pa.x-=fx; pa.y-=fy; pb.x+=fx; pb.y+=fy;
      }
    }
    nodes.forEach(function(n){
      var a0=Math.atan2(n.y-cy,n.x-cx);
      n.x+=(cx+Math.cos(a0)*RX[n.ring]-n.x)*0.03;
      n.y+=(cy+Math.sin(a0)*RY[n.ring]-n.y)*0.03;
      n.x=Math.max(46,Math.min(W-46,n.x));
      n.y=Math.max(44,Math.min(H-40,n.y));
    });
  }

  // 轨道：三条虚线椭圆，给「星图」一点坐标感
  [1,2,3].forEach(function(r){
    el('ellipse',{cx:cx,cy:cy,rx:RX[r],ry:RY[r],fill:'none',stroke:'rgba(180,57,42,.06)','stroke-width':'1','stroke-dasharray':'2 8'},WORLD);
  });

  var gE=el('g',{},WORLD), gN=el('g',{},WORLD);
  var edgeEls=[], edgeOp=[], edgeW=[];
  links.forEach(function(l,ei){
    var a=nodes[l.s],b=nodes[l.t];
    var mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1;
    var bend=(ei%2?1:-1)*(8+Math.min(24,d*0.06));
    var qx=mx-dy/d*bend, qy=my+dx/d*bend;
    var lw=0.5+2.3*Math.pow(l.w/maxW,0.55);
    var op=0.05+0.30*Math.pow(l.w/maxW,0.45);
    var col=l.mutual?'#B4392A':'#1F6B63';
    var path=el('path',{
      d:'M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' Q'+qx.toFixed(1)+' '+qy.toFixed(1)+' '+b.x.toFixed(1)+' '+b.y.toFixed(1),
      fill:'none',stroke:col,'stroke-opacity':op.toFixed(2),'stroke-width':lw.toFixed(2),'stroke-linecap':'round'},gE);
    path.setAttribute('data-op',op.toFixed(2));
    path.setAttribute('data-w',lw.toFixed(2));
    path.setAttribute('data-col',col);
    edgeEls.push(path); edgeOp.push(op); edgeW.push(lw);
  });

  var nodeEls=[];
  g.s=WORLD;
  nodes.forEach(function(n,ni){
    var r=3.4+7.6*Math.pow(n.deg/maxDeg,0.62);
    n.r=r;
    var col=n.deg>=maxDeg*0.72?'#B4392A':(n.deg>=maxDeg*0.46?'#1F6B63':'#7A6150');
    el('circle',{cx:n.x.toFixed(1),cy:n.y.toFixed(1),r:(r*3.5).toFixed(1),fill:col,'fill-opacity':'0.07','data-ni':ni},gN);
    el('circle',{cx:n.x.toFixed(1),cy:n.y.toFixed(1),r:(r*1.85).toFixed(1),fill:col,'fill-opacity':'0.12','data-ni':ni},gN);
    var c=el('circle',{cx:n.x.toFixed(1),cy:n.y.toFixed(1),r:r.toFixed(1),fill:col,'fill-opacity':'0.95',
      stroke:'#7a2a1c','stroke-opacity':'0.5','stroke-width':'0.8','data-ni':ni},gN);
    var t=ti(n.name+' · 与 '+n.deg+' 人互动 · '+fmt(n.msgs)+' 条消息');
    c.appendChild(t);
    nodeEls.push({el:c,r:r,ni:ni});
  });

  g.s=svg;

  function focus(ni){
    edgeEls.forEach(function(p,ei){
      var l=links[ei];
      if(ni<0){ p.setAttribute('stroke-opacity',edgeOp[ei].toFixed(2)); p.setAttribute('stroke-width',edgeW[ei].toFixed(2)); p.setAttribute('stroke',p.getAttribute('data-col')); return; }
      var on=(l.s===ni||l.t===ni);
      p.setAttribute('stroke-opacity',on?'0.95':'0.03');
      p.setAttribute('stroke-width',on?Math.max(1.1,edgeW[ei]).toFixed(2):edgeW[ei].toFixed(2));
      p.setAttribute('stroke',on?'#C8841A':p.getAttribute('data-col'));
    });
  }
  var hoverNi=-1;
  function setHover(ni){
    if(ni===hoverNi) return;
    hoverNi=ni;
    focus(ni);
  }
  svg.addEventListener('pointermove',function(e){
    if(drag) return;
    var t=e.target, raw=t&&t.getAttribute?t.getAttribute('data-ni'):null;
    setHover(raw===null||raw===undefined?-1:parseInt(raw,10));
  });
  svg.addEventListener('pointerleave',function(){ setHover(-1); });
  svg.addEventListener('mouseleave',function(){ setHover(-1); });

  var lgx=26, lgy=H-40;
  el('circle',{cx:lgx+6,cy:lgy-4,r:3.2,fill:'#7A6150','fill-opacity':'0.9'},svg);
  el('circle',{cx:lgx+30,cy:lgy-4,r:6,fill:'#1F6B63','fill-opacity':'0.95'},svg);
  el('circle',{cx:lgx+58,cy:lgy-4,r:9,fill:'#B4392A','fill-opacity':'0.95'},svg);
  var l1=el('text',{x:lgx+76,y:lgy,fill:'#7d8ca3','font-size':'10.5'},svg);
  l1.textContent='点 = 一个人，越大连接越广（'+Math.min.apply(null,nodes.map(function(n){return n.deg;}))+'–'+maxDeg+' 人）';
  var l2=el('text',{x:W-lgx,y:lgy,fill:'#7d8ca3','font-size':'10.5','text-anchor':'end'},svg);
  l2.textContent='线 = @ 或引用关系，青 = 互回，蓝 = 单向；悬停可看某人的边';

  // 昵称：画在固定层（不随缩放变大），每次变换后重排避免重叠
  var gL=el('g',{'pointer-events':'none'},svg);
  var labels=nodes.map(function(n,ni){
    var big=ni<15;
    var t=el('text',{x:0,y:0,fill:big?'#7a2a1c':'#4A3527','font-size':big?10.4:9.6,
      'text-anchor':'start','font-weight':big?600:500},gL);
    t.textContent=n.name.length>10?n.name.slice(0,10)+'…':n.name;
    var chars=Math.min(10,n.name.length)+1;
    return {n:n,t:t,w:chars*(big?10.4:9.6)*0.92};
  });
  function layoutLabels(){
    var boxes=[];
    labels.slice().sort(function(a,b){ return b.n.deg-a.n.deg; }).forEach(function(o){
      var sx=o.n.x*k+tx, sy=o.n.y*k+ty, r=o.n.r*k;
      var cands=[[r+5,3.5,'start'],[-(r+5),3.5,'end'],[0,-(r+7),'middle'],[0,r+14,'middle'],
                 [r*0.72+4,-(r*0.72+4),'start'],[-(r*0.72+4),-(r*0.72+4),'end'],
                 [r*0.72+4,r*0.72+9,'start'],[-(r*0.72+4),r*0.72+9,'end']];
      var best=null, bestOv=1e9;
      for(var c=0;c<cands.length;c++){
        var dx=cands[c][0], dy=cands[c][1], an=cands[c][2];
        var x=sx+dx, y=sy+dy;
        var x0 = an==='start'?x:(an==='end'?x-o.w:x-o.w/2);
        var box={x0:x0, x1:x0+o.w, y0:y-9.5, y1:y+2.5};
        if(box.x0<4 || box.x1>W-4 || box.y0<8 || box.y1>H-26) continue;
        var ov=0;
        for(var b=0;b<boxes.length;b++){
          var q=boxes[b];
          var ix=Math.min(box.x1,q.x1)-Math.max(box.x0,q.x0);
          var iy=Math.min(box.y1,q.y1)-Math.max(box.y0,q.y0);
          if(ix>0 && iy>0) ov+=ix*iy;
        }
        if(ov<bestOv){ bestOv=ov; best={x:x,y:y,an:an,box:box}; }
        if(ov===0) break;
      }
      if(!best){
        var y2=sy+14, w=o.w;
        best={x:sx,y:y2,an:'middle',box:{x0:sx-w/2,x1:sx+w/2,y0:y2-9.5,y1:y2+2.5},an:'middle'};
        best.an='middle';
      }
      o.t.setAttribute('x',best.x.toFixed(1));
      o.t.setAttribute('y',best.y.toFixed(1));
      o.t.setAttribute('text-anchor',best.an);
      boxes.push(best.box);
    });
  }

  // ---- 缩放 / 平移：即时生效，滚轮到头即停 ----
  var k=1, tx=0, ty=0, KMAX=12, active=false;
  svg.setAttribute('class','ch-svg st-zoom');
  svg.style.touchAction='none';
  svg.style.cursor='grab';
  function clamp(){
    if(k<=1.001){ k=1; tx=0; ty=0; return; }
    tx=Math.max(W*(1-k),Math.min(0,tx));
    ty=Math.max(H*(1-k),Math.min(0,ty));
  }
  function apply(){
    WORLD.setAttribute('transform','translate('+tx.toFixed(2)+' '+ty.toFixed(2)+') scale('+k.toFixed(4)+')');
    layoutLabels();
  }
  function zoomAt(px,py,sc){
    var nk=Math.max(1,Math.min(KMAX,k*sc));
    if(Math.abs(nk-k)<1e-4) return;
    var r=nk/k;
    tx=px-(px-tx)*r;
    ty=py-(py-ty)*r;
    k=nk; clamp(); apply();
  }

  var ctl=document.createElement('div'); ctl.className='st-ctl'; host.appendChild(ctl);
  function mkbtn(label,fn,title){
    var b=document.createElement('button');
    b.type='button'; b.className='st-btn'; b.textContent=label;
    if(title) b.title=title;
    b.addEventListener('click',function(ev){ ev.stopPropagation(); fn(); });
    ctl.appendChild(b);
  }
  mkbtn('＋',function(){ zoomAt(W/2,H/2,1.35); },'放大');
  mkbtn('－',function(){ zoomAt(W/2,H/2,1/1.35); },'缩小');
  mkbtn('⟲',function(){ k=1; tx=0; ty=0; apply(); },'还原');
  var tip=document.createElement('div'); tip.className='st-tip';
  tip.textContent='滚轮缩放 · 拖动平移 · 双击放大 · ⟲ 还原';
  host.appendChild(tip);

  var drag=null;
  svg.addEventListener('pointerdown',function(e){
    if(e.button!==undefined && e.button!==0 && e.button!==2) return;
    active=true; svg.classList.add('st-active');
    drag={x:e.clientX,y:e.clientY,tx:tx,ty:ty};
    svg.style.cursor='grabbing';
    try{ svg.setPointerCapture(e.pointerId); }catch(err){}
  });
  svg.addEventListener('pointermove',function(e){
    if(!drag) return;
    var r=svg.getBoundingClientRect();
    var ux=W/Math.max(1,r.width), uy=H/Math.max(1,r.height);
    tx=drag.tx+(e.clientX-drag.x)*ux;
    ty=drag.ty+(e.clientY-drag.y)*uy;
    clamp(); apply();
  });
  function endDrag(){ if(!drag) return; drag=null; svg.style.cursor='grab'; }
  svg.addEventListener('pointerup',endDrag);
  svg.addEventListener('pointercancel',endDrag);
  svg.addEventListener('contextmenu',function(e){ e.preventDefault(); });
  svg.addEventListener('dragstart',function(e){ e.preventDefault(); });
  svg.addEventListener('wheel',function(e){
    e.preventDefault();
    active=true; svg.classList.add('st-active');
    var r=svg.getBoundingClientRect();
    var px=(e.clientX-r.left)/Math.max(1,r.width)*W;
    var py=(e.clientY-r.top)/Math.max(1,r.height)*H;
    zoomAt(px,py, e.deltaY<0?1.16:1/1.16);
  },{passive:false});
  svg.addEventListener('dblclick',function(e){
    var r=svg.getBoundingClientRect();
    var px=(e.clientX-r.left)/Math.max(1,r.width)*W;
    var py=(e.clientY-r.top)/Math.max(1,r.height)*H;
    if(k>3){ k=1; tx=0; ty=0; apply(); } else zoomAt(px,py,1.6);
  });
  document.addEventListener('pointerdown',function(e){
    if(!host.contains(e.target)){ active=false; svg.classList.remove('st-active'); }
  });
  apply();
}

var R={trend:chartTrend,daily:chartDaily,words:chartWords,wordlines:chartWordLines,life:chartLife,hist:chartHist,hours:chartHours,heat:chartHeat,join:chartJoin,cohort:chartCohort,topics:chartTopics,topicShare:chartTopicShare,scatter:chartScatter,pairs:chartPairs,star:chartStar,matrix:chartMatrix};
window.__charts=R;window.__installCross=installCross;

})();