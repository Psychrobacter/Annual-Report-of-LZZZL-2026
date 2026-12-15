(function playOpening(){
 const opening=document.getElementById('terra-opening');if(!opening)return;
 const runner=opening.querySelector('.terra-opening-sheep'),image=runner.querySelector('img');
 const fabric=document.getElementById('terra-opening-fabric'),rim=document.getElementById('terra-opening-rim');
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,timer=0,finished=false;
 function block(event){
  if(event.type==='keydown'&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();finish();return;}
  if(event.type==='keydown'&&event.key==='Tab'){event.preventDefault();event.stopImmediatePropagation();opening.querySelector('button').focus({preventScroll:true});return;}
  if(event.type==='keydown'&&event.target===document.getElementById('terra-opening-skip')&&(event.key==='Enter'||event.key===' '))return;
  if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();
 }
 function finish(){
  if(finished)return;finished=true;cancelAnimationFrame(frame);clearTimeout(timer);
  window.removeEventListener('keydown',block,true);window.removeEventListener('wheel',block,true);window.removeEventListener('touchmove',block,true);
  window.removeEventListener('load',start);window.removeEventListener('pagehide',finish);
  window.removeEventListener('resize',resize);reducedMotion.removeEventListener('change',finish);
  const restoreFocus=opening.contains(document.activeElement);opening.remove();document.getElementById('terra-opening-style')?.remove();
  if(restoreFocus){const target=document.querySelector('main')||document.body;const tab=target.getAttribute('tabindex');target.setAttribute('tabindex','-1');target.focus({preventScroll:true});if(tab==null)target.removeAttribute('tabindex');else target.setAttribute('tabindex',tab);}
 }
 function drawPull(progress){
  const width=opening.clientWidth,height=opening.clientHeight,mid=height/2,margin=runner.offsetWidth*0.56;
  const travel=progress/0.82,x=width+margin-(width+2*margin)*travel;
  const tip=Math.min(width,x),reach=width-tip,spread=mid*0.91*(reach/width);
  const tail=Math.max(0,Math.min(1,(progress-0.68)/0.32)),lift=(mid+6)*tail*tail*(3-2*tail);
  const near=tip+reach*0.29,far=tip+reach*0.62,upper=mid-lift,lower=mid+lift;
  const edge=`M ${width} ${upper-spread} C ${far} ${upper-spread*0.91} ${near} ${upper-spread*0.14} ${tip} ${upper} V ${lower} C ${near} ${lower+spread*0.14} ${far} ${lower+spread*0.91} ${width} ${lower+spread}`;
  fabric.setAttribute('d',`${edge} V ${height+2} H ${Math.min(0,tip)-2} V -2 H ${width} Z`);rim.setAttribute('d',edge);
  const bob=Math.sin(travel*Math.PI*8);
  runner.style.transform=`translate3d(${x}px, ${bob*4}px, 0) translate(-50%, -50%) rotate(${bob*3}deg)`;
 }
 let progress=0,started=false;
 function resize(){if(!finished)drawPull(progress);}
 async function start(){
  if(started||finished)return;started=true;
  try{
   await image.decode();if(finished)return;
   runner.style.visibility='visible';drawPull(0);
   const baseDuration=opening.clientWidth<=760?1760:2060;
   // Integrate speed 1 + 0.5 * smoothstep(t). Mean speed is 1.25x,
   // so shorten duration to keep the original physical starting speed.
   // Acceleration is zero at both ends; there is no abrupt speed change.
   const duration=baseDuration/1.25,startTime=performance.now();
   function advance(now){
    if(finished)return;
    try{
     const t=Math.max(0,Math.min(1,(now-startTime)/duration));
     progress=(t+0.5*(t*t*t-0.5*t*t*t*t))/1.25;
     drawPull(progress);if(t<1&&!reducedMotion.matches)frame=requestAnimationFrame(advance);else finish();
    }catch{finish();}
   }
   frame=requestAnimationFrame(advance);
  }catch{finish();}
 }
 if(reducedMotion.matches){finish();return;}
 opening.querySelector('button').addEventListener('click',finish);
 window.addEventListener('keydown',block,true);window.addEventListener('wheel',block,{capture:true,passive:false});window.addEventListener('touchmove',block,{capture:true,passive:false});
 window.addEventListener('pagehide',finish);window.addEventListener('resize',resize);reducedMotion.addEventListener('change',finish);
 // A failed image/load must never leave the report covered.
 timer=setTimeout(finish,12000);
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();