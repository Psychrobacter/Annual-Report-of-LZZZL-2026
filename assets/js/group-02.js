(()=>{
 'use strict';
 const $=id=>document.getElementById(id),deck=document.querySelector('body>main');
 if(!deck||!Element.prototype.animate)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mobileLayout=matchMedia('(max-width:820px),(hover:none) and (pointer:coarse)');
 const sections=[...deck.querySelectorAll(':scope>section')];
 const names=['旅梦封面','入境车票','消息温泉','同行旅客','汽水便利店','午夜观景台','年度群历','回忆照相馆','回声广场','返程明信片'];
 const effects=['ticket','steam','photo','soda','stars','photo','film','orbit','letter'];
 const marquee=deck.querySelector('.v-marquee');
 const footer=document.querySelector('body>.v-footer');if(footer)sections.at(-1).append(footer);
 deck.id='pageDeck';deck.classList.add('v-page-deck');
 const pages=sections.map((section,i)=>{const page=document.createElement('div');page.className='v-page';page.dataset.page=i;page.setAttribute('aria-label',names[i]+'，第 '+(i+1)+' 页，共 '+sections.length+' 页');page.tabIndex=-1;deck.append(page);page.append(section);page.hidden=i!==0;page.inert=i!==0;return page;});
 if(marquee)pages[0].append(marquee);
 for(const i of [0,5,9]){
  const section=sections[i],backdrop=document.createElement('div');
  pages[i].dataset.scenery=section.id;
  backdrop.className='v-slide-backdrop '+(i===0?'v-hero':i===5?'v-night-section':'v-finale');backdrop.setAttribute('aria-hidden','true');
  const decoration=section.querySelector(':scope > .v-hero-sky,:scope > .v-night-stars');if(decoration)backdrop.append(decoration.cloneNode(true));
  if(i===5){const sky=backdrop.querySelector('.v-night-stars');for(let n=0;n<26;n++){const star=document.createElement('span');star.className='v-sky-star';star.textContent=n%3===0?'✦':'✧';star.style.left=(3+(n*37.3)%93)+'%';star.style.top=(4+(n*23.7)%90)+'%';star.style.fontSize=(n%4===0?22:12)+'px';sky.append(star);}}
  pages[i].append(backdrop);
 }
 const rail=document.createElement('nav');rail.className='v-page-rail';rail.setAttribute('aria-label','逐页导航');rail.innerHTML=names.map((name,i)=>`<button type="button" data-page-go="${i}" aria-label="第 ${i+1} 页：${name}" aria-current="${i===0?'page':'false'}"><i></i><span>${name}</span></button>`).join('');document.body.append(rail);
 const art=document.createElement('div');art.className='v-page-transition';art.setAttribute('aria-hidden','true');art.innerHTML='<div class="v-transition-particles"></div><div class="v-transition-film"><i></i><i></i></div><div class="v-transition-orbit"></div>';deck.append(art);
 const announce=document.createElement('div');announce.className='v-sr-only';announce.setAttribute('role','status');announce.setAttribute('aria-live','polite');document.body.append(announce);
 document.documentElement.classList.add('v-paged','v-step-paged');document.documentElement.classList.remove('v-scroll-paged');
 let index=0,state=null,pendingTarget=null,wheelTimer=0,touch=null,fitFrame=0;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const metrics=pages.map((_,i)=>({start:i*innerHeight,read:0,hold:0,turn:0}));
 const dispatch=(name,extra={})=>document.dispatchEvent(new CustomEvent(name,{detail:{index,id:sections[index].id,name:names[index],total:pages.length,...extra}}));
 function update(){
  $('readProgress').style.width=((index+1)/pages.length*100)+'%';
  rail.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-current',i===index?'page':'false'));
  const wide=innerWidth>=900&&innerWidth/innerHeight>=1.2;
  document.documentElement.dataset.slideLayout=wide?'wide':'compact';
  const top=document.querySelector('.v-nav').getBoundingClientRect().height;
  const bottom=mobileLayout.matches?0:wide?24:Math.max(100,document.querySelector('.v-travel-dock').getBoundingClientRect().height+30);
  document.documentElement.style.setProperty('--page-nav-height',top+'px');
  document.documentElement.style.setProperty('--page-fit-height',Math.max(180,innerHeight-top-bottom)+'px');
  document.documentElement.style.setProperty('--page-fit-width',Math.max(180,innerWidth-24)+'px');
 }
 function fitPages(){
  fitFrame=0;if(state)return;update();
  pages.forEach(page=>{
   const section=page.firstElementChild;if(!section)return;
   const pageWasHidden=page.hidden,wasMeasuring=page.classList.contains('is-measuring');page.hidden=false;page.classList.add('is-measuring');
   section.style.zoom='1';
   const wide=document.documentElement.dataset.slideLayout==='wide';
   const bounds=section.getBoundingClientRect();
   // Decorative rings/clouds and the moving marquee must not shrink the composition.
   const width=bounds.width;
   const height=wide?bounds.height:Math.max(section.scrollHeight,bounds.height);
   const pageStyle=getComputedStyle(page);
   const availableWidth=innerWidth-(wide?0:mobileLayout.matches?0:24),availableHeight=page.clientHeight-parseFloat(pageStyle.paddingTop)-parseFloat(pageStyle.paddingBottom)-4;
   let scale=Math.min(availableWidth/Math.max(1,width),availableHeight/Math.max(1,height),wide?3:1);
   // Text can wrap differently after CSS zoom; verify the actual painted box too.
   for(let attempt=0;attempt<4;attempt++){
    section.style.zoom=String(scale);
    const fitted=section.getBoundingClientRect();
    const footer=section.id==='home'?section.querySelector('.v-hero-bottom'):null;
    const fittedHeight=footer?Math.max(fitted.height,footer.getBoundingClientRect().bottom-fitted.top):fitted.height;
    const correction=Math.min(1,availableWidth/Math.max(1,fitted.width),availableHeight/Math.max(1,fittedHeight));
    if(correction>=.999)break;
    scale*=correction*.998;
   }
   section.style.zoom=String(scale);
   page.dataset.fitScale=scale.toFixed(3);
   if(!wasMeasuring)page.classList.remove('is-measuring');page.hidden=pageWasHidden;
  });
 }
 function scheduleFit(){if(!fitFrame)fitFrame=requestAnimationFrame(fitPages);}
 function clearArt(){art.classList.remove('is-running');art.querySelector('.v-transition-particles').replaceChildren();}
 function finish(target){
  if(!state)return;const previous=index;state.animations.forEach(animation=>animation.cancel());state=null;
  pages.forEach((page,i)=>{page.classList.remove('is-entering','is-leaving');page.hidden=i!==target;page.inert=i!==target;page.scrollTop=0;});
  clearArt();document.documentElement.classList.remove('v-is-turning');index=target;
  history.replaceState(null,'','#'+sections[index].id);announce.textContent='第 '+(index+1)+' 页，共 '+pages.length+' 页：'+names[index];update();scheduleFit();
  if(previous!==index)dispatch('travelpagechange');
  if(pendingTarget!==null){const next=pendingTarget;pendingTarget=null;if(next!==index)go(next,'queued');}
 }
 function addAnimation(element,keyframes,animations,delay=0,easing='cubic-bezier(.22,.72,.2,1)'){
  const animation=element.animate(keyframes,{duration:reduced.matches?180:920,delay:reduced.matches?0:delay,easing,fill:'both'});animations.push(animation);return animation;
 }
 function particles(effect,animations){
  art.dataset.effect=effect;
  const box=art.querySelector('.v-transition-particles');
  const count=effect==='steam'?9:effect==='soda'?18:effect==='stars'||effect==='orbit'?22:0;
  for(let i=0;i<count;i++){
   const particle=document.createElement('i');particle.style.setProperty('--particle-x',(i*37.9%100)+'%');particle.style.setProperty('--particle-size',(effect==='steam'?150+i%3*100:effect==='soda'?12+i%5*14:5+i%4*5)+'px');
   if(effect==='stars'||effect==='orbit'){particle.textContent=i%4===0?'✧':'✦';particle.style.top=(i*23.7%100)+'%';}
   box.append(particle);
   const frames=effect==='steam'?[{opacity:0,transform:'translateY(70vh) scale(.5)'},{opacity:.72,offset:.4},{opacity:0,transform:'translateY(-55vh) scale(2)'}]:effect==='soda'?[{opacity:0,transform:'translateY(105vh) scale(.5)'},{opacity:.85,offset:.25},{opacity:0,transform:'translateY(-20vh) scale(1.4)'}]:[{opacity:0,transform:'scale(.1) rotate(-40deg)'},{opacity:1,transform:'scale(1.7)',offset:.4},{opacity:0,transform:'scale(.2) rotate(60deg)'}];
   addAnimation(particle,frames,animations,i%7*18,'linear');
  }
  if(effect==='film')addAnimation(art.querySelector('.v-transition-film'),[{transform:'translateX(-115%) rotate(-8deg)'},{transform:'translateX(0) rotate(-8deg)',offset:.45},{transform:'translateX(115%) rotate(-8deg)'}],animations,0,'linear');
  if(effect==='orbit')addAnimation(art.querySelector('.v-transition-orbit'),[{opacity:0,transform:'translate(-50%,-50%) scale(.1) rotate(-35deg)'},{opacity:.75,offset:.4},{opacity:0,transform:'translate(-50%,-50%) scale(3.5) rotate(65deg)'}],animations,0,'linear');
 }
 function transitionFrames(effect,direction){
  const d=direction;
  switch(effect){
   case 'ticket':return {
    out:[{opacity:1,transform:'perspective(1400px) rotateY(0deg)'},{opacity:.1,transform:`perspective(1400px) translateX(${-d*12}%) rotateY(${-d*65}deg)`,filter:'brightness(.75)'}],
    into:[{opacity:0,transform:`perspective(1400px) translateX(${d*18}%) rotateY(${d*65}deg)`,filter:'brightness(.8)'},{opacity:1,transform:'perspective(1400px) translateX(0) rotateY(0deg)',filter:'brightness(1)'}]
   };
   case 'steam':return {
    out:[{opacity:1,filter:'blur(0px)',transform:'scale(1)'},{opacity:0,filter:'blur(12px)',transform:'scale(1.045)'}],
    into:[{opacity:.2,clipPath:'circle(0% at 62% 56%)',filter:'blur(7px)',transform:'scale(.97)'},{opacity:1,clipPath:'circle(150% at 62% 56%)',filter:'blur(0px)',transform:'scale(1)'}]
   };
   case 'photo':return {
    out:[{opacity:1,transform:'translateX(0) rotate(0) scale(1)'},{opacity:0,transform:`translateX(${-d*35}%) rotate(${-d*12}deg) scale(.82)`}],
    into:[{opacity:0,transform:`translateX(${d*43}%) translateY(9%) rotate(${d*10}deg) scale(.86)`},{opacity:1,transform:'translateX(0) translateY(0) rotate(0) scale(1)'}]
   };
   case 'soda':return {
    out:[{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:`translateY(${-d*12}%) scale(1.025)`}],
    into:[{opacity:.1,clipPath:'ellipse(75% 0% at 50% 100%)',transform:`translateY(${d*10}%)`},{opacity:1,clipPath:'ellipse(150% 160% at 50% 100%)',transform:'translateY(0)'}]
   };
   case 'stars':return {
    out:[{opacity:1,filter:'brightness(1)',transform:'scale(1)'},{opacity:0,filter:'brightness(.25)',transform:'scale(1.05)'}],
    into:[{opacity:.4,clipPath:'circle(0% at 76% 38%)',filter:'brightness(.4)'},{opacity:1,clipPath:'circle(145% at 76% 38%)',filter:'brightness(1)'}]
   };
   case 'film':return {
    out:[{opacity:1,transform:'translateX(0)',filter:'sepia(0)'},{opacity:.2,transform:`translateX(${-d*65}%)`,filter:'sepia(.5)'}],
    into:[{opacity:.5,clipPath:d>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:`translateX(${d*12}%)`},{opacity:1,clipPath:'inset(0 0 0 0)',transform:'translateX(0)'}]
   };
   case 'orbit':return {
    out:[{opacity:1,transform:'rotate(0) scale(1)',filter:'blur(0px)'},{opacity:0,transform:`rotate(${-d*5}deg) scale(.88)`,filter:'blur(4px)'}],
    into:[{opacity:0,transform:`rotate(${d*6}deg) scale(1.12)`,clipPath:'circle(0% at 50% 50%)'},{opacity:1,transform:'rotate(0) scale(1)',clipPath:'circle(145% at 50% 50%)'}]
   };
   case 'letter':return {
    out:[{opacity:1,transform:'perspective(1600px) rotateX(0deg)'},{opacity:0,transform:`perspective(1600px) translateY(${-d*17}%) rotateX(${d*27}deg)`,filter:'brightness(.8)'}],
    into:[{opacity:.2,transform:`perspective(1600px) translateY(${d*22}%) rotateX(${-d*38}deg) scale(.92)`,clipPath:'inset(45% 0 45% 0)'},{opacity:1,transform:'perspective(1600px) translateY(0) rotateX(0deg) scale(1)',clipPath:'inset(0 0 0 0)'}]
   };
  }
 }
 function go(target,source='button'){
  target=clamp(Number(target),0,pages.length-1);if(!Number.isInteger(target))return false;
  if(state){pendingTarget=target;return true;}
  if(target===index)return true;
  const from=index,direction=target>from?1:-1,effect=effects[Math.min(from,target)],out=pages[from],into=pages[target],animations=[];
  pages.forEach((page,i)=>{page.hidden=i!==from&&i!==target;page.inert=true;});
  out.classList.add('is-leaving');into.classList.add('is-entering');
  document.documentElement.classList.add('v-is-turning');deck.dataset.transition=effect;
  const frames=reduced.matches?{out:[{opacity:1},{opacity:0}],into:[{opacity:0},{opacity:1}]}:transitionFrames(effect,direction);
  addAnimation(out,frames.out,animations);addAnimation(into,frames.into,animations,50);
  if(!reduced.matches){art.classList.add('is-running');particles(effect,animations);}
  state={from,to:target,animations};dispatch('travelpagestart',{from,to:target,source});
  Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{if(state?.to===target)finish(target);});
  return true;
 }
 function nestedScroll(target,delta){
  for(let element=target instanceof Element?target:null;element&&element!==deck;element=element.parentElement){
   if(element.classList.contains('v-page'))continue;
   if(element.scrollHeight>element.clientHeight+3&&/(auto|scroll)/.test(getComputedStyle(element).overflowY)){
    if(delta>0&&element.scrollTop+element.clientHeight<element.scrollHeight-2||delta<0&&element.scrollTop>2)return true;
   }
  }return false;
 }
 document.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey||document.querySelector('dialog[open]')||event.target.closest('#chatLines')||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
  if(Math.abs(delta)<12||nestedScroll(event.target,delta))return;
  event.preventDefault();if(state)return;
  clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>go(index+(delta>0?1:-1),'wheel'),65);
 },{passive:false});
 const horizontalControls='.chart,.tbl-wrap,.v-route-map,.v-month-chart,.v-memory-tabs,.v-board-tabs,.v-stamps,#chatLines';
 deck.addEventListener('touchstart',event=>{if(event.touches.length!==1||document.querySelector('dialog[open]')||event.target.closest(horizontalControls+' ,input,textarea,select,svg,[contenteditable="true"]')){touch=null;return;}const point=event.touches[0];touch={x:point.clientX,y:point.clientY,dx:0,dy:0};},{passive:true});
 deck.addEventListener('touchmove',event=>{if(!touch||event.touches.length!==1)return;const point=event.touches[0];touch.dx=point.clientX-touch.x;touch.dy=point.clientY-touch.y;if(Math.abs(touch.dy)>10&&Math.abs(touch.dy)>Math.abs(touch.dx)*1.25)event.preventDefault();},{passive:false});
 deck.addEventListener('touchend',()=>{if(touch&&Math.abs(touch.dy)>55&&Math.abs(touch.dy)>Math.abs(touch.dx)*1.25&&!state)go(index+(touch.dy<0?1:-1),'touch');touch=null;},{passive:true});deck.addEventListener('touchcancel',()=>touch=null,{passive:true});
 document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]')||event.altKey||event.ctrlKey||event.metaKey||event.target.closest('input,textarea,select,[contenteditable="true"],svg [role="button"],#chatLines'))return;
  if(event.target.closest('button,a')&&(event.key===' '||event.key==='Enter'))return;
  let target=null;if(event.key==='ArrowDown'||event.key==='PageDown'||event.key===' '&&!event.shiftKey)target=index+1;else if(event.key==='ArrowUp'||event.key==='PageUp'||event.key===' '&&event.shiftKey)target=index-1;else if(event.key==='Home')target=0;else if(event.key==='End')target=pages.length-1;else if(event.key==='ArrowRight')target=index+1;else if(event.key==='ArrowLeft')target=index-1;
  if(target!==null){event.preventDefault();go(target,'keyboard');}
 });
 document.addEventListener('click',event=>{
  if(event.defaultPrevented)return;const button=event.target.closest('[data-page-go]');if(button){go(button.dataset.pageGo);return;}
  const anchor=event.target.closest('a[href^="#"]');if(!anchor||anchor.closest('dialog'))return;const target=sections.findIndex(section=>section.id===anchor.getAttribute('href').slice(1));if(target>=0){event.preventDefault();go(target,'link');}
 });
 window.addEventListener('resize',scheduleFit);document.fonts?.ready.then(scheduleFit);
 const contentObserver=new MutationObserver(scheduleFit);
 for(const id of ['memberDeck','ranking','chronicleDescription','sceneDescription','wordDescription']){const element=$(id);if(element)contentObserver.observe(element,{childList:true,subtree:true,characterData:true});}
 window.TravelPager={go,get index(){return index;},get busy(){return !!state;},get page(){return pages[index];},get transition(){return state?{from:state.from,to:state.to,progress:Math.min(1,state.animations[0]?.currentTime/(reduced.matches?180:920)||0)}:null;},get metrics(){return pages.map((_,i)=>({start:i*innerHeight,read:0,hold:0,turn:0}));},names,effects,update};
 scheduleFit();
 const initial=sections.findIndex(section=>section.id===location.hash.slice(1));if(initial>0){pages.forEach((page,i)=>{page.hidden=i!==initial;page.inert=i!==initial;});index=initial;update();scheduleFit();}
 history.replaceState(null,'','#'+sections[index].id);dispatch('travelpagechange');
})();

(()=>{
const $=id=>document.getElementById(id), fmt=n=>Number(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stops=[
 {id:'journey',name:'入境车票',icon:'✈'}, {id:'messages',name:'消息温泉',icon:'♨'},
 {id:'companions',name:'同行旅客',icon:'✳'}, {id:'words',name:'汽水便利店',icon:'♧'},
 {id:'night',name:'午夜观景台',icon:'☾'}, {id:'chronicle',name:'年度群历',icon:'▦'}, {id:'memories',name:'回忆照相馆',icon:'▧'},
 {id:'connections',name:'回声广场',icon:'✦'}, {id:'postcard',name:'返程明信片',icon:'♡'}
];
let earned=new Set(),currentStop=0,toastTimer,activeMember=0,activeBoard=0,monthMode='msg',activeMonth=0,activeScene=0,replayTimers=[];
try{const raw=localStorage.getItem('tdyt:2026:stamps:chronicle');let stored;if(raw!==null)stored=JSON.parse(raw);else{const legacy=JSON.parse(localStorage.getItem('tdyt:2026:stamps')||'[]');stored=Array.isArray(legacy)?legacy.filter(x=>Number.isInteger(x)&&x>=0&&x<8).map(x=>x>=5?x+1:x):[];}if(Array.isArray(stored))earned=new Set(stored.filter(x=>Number.isInteger(x)&&x>=0&&x<stops.length));}catch{}
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').classList.add('is-visible');toastTimer=setTimeout(()=>$('toast').classList.remove('is-visible'),2700);}
function openDialog(id){const d=$(id);if(!d.open)d.showModal();}
function closeDialog(id){$(id).close();}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeDialog(b.dataset.close)));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
function travelTo(i){document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(window.TravelPager)return window.TravelPager.go(i+1);$(stops[i].id).scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});}
let ticketStampTimer=0,ticketStampPending=false;
function syncTicketStamp(){
 const stamped=earned.has(0)&&!ticketStampPending;
 $('checkIn').classList.toggle('is-stamped',stamped);
 $('checkInLabel').textContent='已检票 · 2026';
 $('checkIn').setAttribute('aria-label',stamped?'已检票，点击前往消息温泉':'等待盖章，点击前往消息温泉');
}
function prepareTicketStamp(){clearTimeout(ticketStampTimer);ticketStampPending=true;syncTicketStamp();}
function revealTicketStamp(){
 prepareTicketStamp();ticketStampTimer=setTimeout(()=>{
  if(window.TravelPager&&(window.TravelPager.busy||window.TravelPager.index!==1))return;
  ticketStampPending=false;earn(0,false);syncTicketStamp();
 },450);
}
document.addEventListener('travelpagestart',event=>{if(event.detail.to===1)prepareTicketStamp();});
document.addEventListener('travelpagechange',event=>{
 if(event.detail.id==='journey')revealTicketStamp();
 else{clearTimeout(ticketStampTimer);ticketStampPending=false;syncTicketStamp();}
});
if(window.TravelPager?.index===1&&!window.TravelPager.busy)revealTicketStamp();


const passportMedals = [{"number":1,"src":"./assets/media/924743d66e8bc046ee95.png","left":29.76167,"top":31.39535,"width":12.08159,"height":26.27907},{"number":2,"src":"./assets/media/dbe62250f9ab62e7347e.png","left":79.13466,"top":20.93023,"width":19.13809,"height":41.62791},{"number":3,"src":"./assets/media/bc43bde97c02427cf18c.png","left":50.6876,"top":54.65116,"width":12.08159,"height":26.27907},{"number":4,"src":"./assets/media/ed800b16c3b9c6743676.png","left":57.90009,"top":20.93023,"width":19.13809,"height":41.62791},{"number":5,"src":"./assets/media/c6a3455afc3cc31c7cfd.png","left":68.45565,"top":55.81395,"width":19.13809,"height":41.62791},{"number":6,"src":"./assets/media/a2061dd817de5e629429.png","left":43.89748,"top":31.39535,"width":12.08159,"height":26.27907},{"number":7,"src":"./assets/media/66fcbe5adeb15ed9201d.png","left":2.23081,"top":58.13953,"width":12.08159,"height":26.27907},{"number":8,"src":"./assets/media/842a8de6de24f20e68b1.png","left":36.86044,"top":54.65116,"width":12.08159,"height":26.27907},{"number":9,"src":"./assets/media/d59310c8d1802d440b8b.png","left":16.36515,"top":50.69767,"width":19.24501,"height":41.86047},{"number":10,"src":"./assets/media/0b7242a6f8ffc746067f.png","left":1.24466,"top":2.32558,"width":27.26376,"height":59.30233}];
function renderPassport(){
 const collected=stops.filter((_,i)=>earned.has(i)).length;
 const complete=collected===stops.length;
 $('stampCount').textContent=(collected+(complete?1:0))+'/10';
 $('passportProgress').textContent='旅途章 '+collected+' / '+stops.length+' · 奖励章 '+(complete?'1':'0')+' / 1';
 $('passportDescription').textContent=complete?'九站足迹已集齐，「粉色旅梦」为你点亮。':'每到一站，收下一枚蚀刻章，留下这一年的足迹。';
 $('rewardStatus').textContent=complete?'「粉色旅梦」大章已解锁 · 旅梦圆满':'再收集 '+(stops.length-collected)+' 枚旅途章，解锁「粉色旅梦」大章';
 $('medalDetail').textContent='点击旅途章，回到那一站。';
 $('stampGrid').innerHTML=passportMedals.map(m=>{
  const reward=m.number===10,index=m.number-1;
  const unlocked=reward?complete:earned.has(index);
  const name=reward?'粉色旅梦':stops[index].name;
  const state=unlocked?'已获得':reward?'未解锁，集齐九枚旅途章后获得':'未获得';
  const label=name+' · '+state;
  return `<button type="button" class="v-medal-button ${unlocked?'is-earned':''} ${reward?'is-reward':''}" ${reward?'data-medal-reward data-protected-art="pink-sheep" aria-disabled="true"':`data-stop="${index}"`} style="left:${m.left}%;top:${m.top}%;width:${m.width}%;height:${m.height}%" aria-label="${esc(label)}" title="${esc(label)}"><img ${reward?'data-protected-art="pink-sheep"':''} class="v-medal-art" src="${m.src}" alt="" aria-hidden="true" draggable="false"><span class="v-sr-only">${esc(label)}</span></button>`;
 }).join('');
 document.querySelectorAll('#routeMap a,#dialogRoutes a').forEach(a=>a.classList.toggle('is-visited',earned.has(Number(a.dataset.stop))));
 syncTicketStamp();
}
['pointerover','focusin'].forEach(type=>$('stampGrid').addEventListener(type,event=>{
 const medal=event.target.closest('.v-medal-button');
 if(medal)$('medalDetail').textContent=medal.getAttribute('aria-label');
}));
$('stampGrid').addEventListener('pointerleave',()=>{$('medalDetail').textContent='点击旅途章，回到那一站。';});
const medalNoticeQueue=[];
let medalNoticeTimer=0,medalNoticeBusy=false;
function clearMedalNotices(){
 clearTimeout(medalNoticeTimer);medalNoticeTimer=0;
 medalNoticeQueue.length=0;medalNoticeBusy=false;
 $('medalNotice').classList.remove('is-visible');
 $('medalNotice').classList.remove('has-other-medals');
 $('medalNoticeOther').hidden=true;
 $('medalNoticeName').textContent='';
 $('medalNotice').removeAttribute('data-medal-number');
}
function showMedalNotice(number,otherCount=0){
 medalNoticeQueue.push({number,otherCount});
 if(!medalNoticeBusy)playNextMedalNotice();
}
function playNextMedalNotice(){
 if(!medalNoticeQueue.length){medalNoticeBusy=false;return;}
 medalNoticeBusy=true;
 const {number,otherCount}=medalNoticeQueue.shift();
 const medal=passportMedals.find(m=>m.number===number);
 const name=number===10?'粉色旅梦':stops[number-1].name;
 const notice=$('medalNotice');
 $('medalNoticeIcon').src=medal.src;
 if(number===10){notice.setAttribute('data-protected-art','pink-sheep');$('medalNoticeIcon').setAttribute('data-protected-art','pink-sheep');}else{notice.removeAttribute('data-protected-art');$('medalNoticeIcon').removeAttribute('data-protected-art');}
 $('medalNoticeName').textContent='“'+name+'”';
 $('medalNoticeOther').hidden=otherCount===0;
 $('medalNoticeOtherCount').textContent=String(otherCount);
 notice.classList.toggle('has-other-medals',otherCount>0);
 notice.dataset.medalNumber=String(number);
 notice.classList.add('is-visible');
 medalNoticeTimer=setTimeout(()=>{
  notice.classList.remove('is-visible');
  medalNoticeTimer=setTimeout(playNextMedalNotice,480);
 },3400);
}
function earn(i,notify=true){
 if(earned.has(i))return;
 earned.add(i);
 try{localStorage.setItem('tdyt:2026:stamps:chronicle',JSON.stringify([...earned]));}catch{}
 renderPassport();
 if(notify){
  if(earned.size===stops.length)showMedalNotice(10,1);
  else showMedalNotice(i+1);
 }
}

const routeHtml=stops.map((s,i)=>`<a href="#${s.id}" data-stop="${i}"><span class="v-route-dot">${String(i+1).padStart(2,'0')}</span><span>${s.name}</span></a>`).join('');
 $('routeMap').innerHTML=routeHtml;$('dialogRoutes').innerHTML=stops.map((s,i)=>`<a href="#${s.id}" data-stop="${i}"><span>${String(i+1).padStart(2,'0')}</span>${s.name}</a>`).join('');
 document.querySelectorAll('#routeMap,#dialogRoutes,#stampGrid').forEach(n=>n.addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(b){e.preventDefault();travelTo(Number(b.dataset.stop));}}));
 $('passportOpen').addEventListener('click',()=>openDialog('passportDialog'));
 $('finalPassport').addEventListener('click',()=>openDialog('passportDialog'));
 $('continueTrip').addEventListener('click',()=>{const i=stops.findIndex((_,i)=>!earned.has(i));travelTo(i<0?stops.length-1:i);});
 $('checkIn').addEventListener('click',()=>{earn(0);setTimeout(()=>travelTo(1),reduced?0:350);});
 $('routeOpen').addEventListener('click',()=>openDialog('routeDialog'));
 $('nextStop').addEventListener('click',()=>window.TravelPager?window.TravelPager.go(window.TravelPager.index>=stops.length?0:window.TravelPager.index+1):travelTo(currentStop>=stops.length-1?0:currentStop+1));
 $('previousStop')?.addEventListener('click',()=>window.TravelPager?.go(window.TravelPager.busy?window.TravelPager.index:window.TravelPager.index-1));
 renderPassport();
const stationTimers=new Map();
if(!window.TravelPager&&'IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{for(const e of entries){const i=Number(e.target.dataset.station);if(e.isIntersecting){if(!stationTimers.has(i)&&!earned.has(i)){stationTimers.set(i,setTimeout(()=>{stationTimers.delete(i);if(!document.querySelector('dialog[open]'))earn(i);},900));}}else if(stationTimers.has(i)){clearTimeout(stationTimers.get(i));stationTimers.delete(i);}}},{rootMargin:'-12% 0px -30% 0px',threshold:0});document.querySelectorAll('[data-station]').forEach(s=>io.observe(s));}
let scrolling=false;
function updateScroll(){if(window.TravelPager){const p=window.TravelPager,current=p.index;currentStop=Math.max(0,current-1);$('travelDock').classList.add('is-visible');$('dockNumber').textContent=current?String(current).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0'):'封面 / '+String(stops.length).padStart(2,'0')+' 站';$('dockTitle').textContent=p.names[current];$('nextStop').innerHTML=current===stops.length?'再走一次 <span>↺</span>':'下一页 <span>→</span>';if($('previousStop'))$('previousStop').disabled=current===0&&!p.busy;p.update();return;}const y=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;$('readProgress').style.width=(max?y/max*100:0)+'%';$('travelDock').classList.toggle('is-visible',y>300);let cur=0;stops.forEach((s,i)=>{if($(s.id).getBoundingClientRect().top<innerHeight*.42)cur=i;});if(cur!==currentStop){currentStop=cur;$('dockNumber').textContent=String(cur+1).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0');$('dockTitle').textContent=stops[cur].name;$('nextStop').innerHTML=cur===stops.length-1?'再走一次 <span>↺</span>':'下一站 <span>→</span>';}scrolling=false;}
window.addEventListener('scroll',()=>{if(!scrolling){requestAnimationFrame(updateScroll);scrolling=true;}},{passive:true});updateScroll();
let pageStampTimer,resetStampPage=-1;
$('resetProgress').addEventListener('click',()=>{
 clearMedalNotices();
 clearTimeout(pageStampTimer);
 clearTimeout(ticketStampTimer);ticketStampPending=false;
 stationTimers.forEach(timer=>clearTimeout(timer));stationTimers.clear();
 earned.clear();
 // Closing the handbook must not immediately re-award the page being reset.
 resetStampPage=window.TravelPager?.index??-1;
 try{
  localStorage.setItem('tdyt:2026:stamps:chronicle','[]');
  localStorage.setItem('tdyt:2026:stamps','[]');
 }catch{}
 renderPassport();
 toast('集章进度已重置，可以重新收集旅途纪念章。');
});

function syncTravelPage(){updateScroll();clearTimeout(pageStampTimer);const i=window.TravelPager.index-1;if(window.TravelPager.index!==resetStampPage)resetStampPage=-1;if(i>=0&&!window.TravelPager.busy&&window.TravelPager.index!==resetStampPage)pageStampTimer=setTimeout(()=>{if(window.TravelPager.index===i+1&&!window.TravelPager.busy&&!document.querySelector('dialog[open]'))earn(i);},900);}
if(window.TravelPager){document.addEventListener('travelpagechange',syncTravelPage);document.addEventListener('travelpagestart',()=>{clearTimeout(pageStampTimer);updateScroll();});document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',syncTravelPage));syncTravelPage();}
function setTheme(night){document.documentElement.dataset.theme=night?'night':'day';$('themeIcon').textContent=night?'☀':'☾';$('themeToggle').setAttribute('aria-label',night?'切换为白天':'切换为夜晚');$('themeToggle').title=night?'切换为白天':'切换为夜晚';document.querySelector('meta[name="theme-color"]').content=night?'#232a3c':'#f7e7e4';try{localStorage.setItem('tdyt:2026:theme',night?'night':'day');}catch{}}
try{setTheme(localStorage.getItem('tdyt:2026:theme')==='night');}catch{setTheme(false);}
$('themeToggle').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme!=='night'));
let sheepClicks=0;$('heroSheep').addEventListener('click',()=>{const lines=['咩～这趟旅行，我陪你。',fmt(460216)+ ' 条消息里，有没有你的那一句？','别急，温泉和回忆都还温着。','翻开下一页，还有九枚印章等你。'];$('sheepTip').textContent=lines[sheepClicks++%lines.length];$('heroSheep').classList.remove('is-bouncing');void $('heroSheep').offsetWidth;$('heroSheep').classList.add('is-bouncing');});
function monthNote(i){return i>11?' · 未覆盖':i===11&&true?' · 截至 29 日':'';}
function renderMonths(){const values=REPORT.data[monthMode],max=Math.max(1,...values);$('monthChart').innerHTML=values.map((v,i)=>`<button class="v-month-house ${i===activeMonth?'is-active':''}" data-month="${i}" aria-pressed="${i===activeMonth}" aria-label="${i+1}月${monthNote(i)}，${monthMode==='msg'?'消息量':'发言人数'}${fmt(v)}"><span class="v-month-building" style="--height:${(v/max*100).toFixed(2)}%"></span><span class="v-month-label">${i+1}月${monthNote(i)?'<small>'+monthNote(i).slice(3)+'</small>':''}</span></button>`).join('');renderMonthDetail();}
function renderMonthDetail(){const d=REPORT.data;$('monthDetail').innerHTML=`<span>${activeMonth+1} 月${monthNote(activeMonth)}</span><strong>${activeMonth>11?'—':fmt(d[monthMode][activeMonth])}</strong>${monthMode==='msg'?'条消息':'位发言者'}<span> · ${monthMode==='msg'?d.users[activeMonth]+' 人发过言':'消息 '+fmt(d.msg[activeMonth])+' 条'}</span>`;}
document.querySelectorAll('[data-month-mode]').forEach(b=>b.addEventListener('click',()=>{monthMode=b.dataset.monthMode;document.querySelectorAll('[data-month-mode]').forEach(x=>{const active=x===b;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',active);});renderMonths();}));
$('monthChart').addEventListener('click',e=>{const b=e.target.closest('[data-month]');if(!b)return;activeMonth=Number(b.dataset.month);document.querySelectorAll('[data-month]').forEach(x=>{const active=x===b;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',active);});renderMonthDetail();});renderMonths();
function renderMember(){const m=REPORT.members[activeMember];$('memberDeck').innerHTML=`<article class="v-member-card"><div class="v-member-pass"><span>FELLOW TRAVELER</span><span>NO. ${String(activeMember+1).padStart(2,'0')}</span></div><div class="v-member-avatar" aria-hidden="true">${esc(Array.from(m.name)[0])}</div><h3>${esc(m.name)}</h3><span class="v-member-tag">${esc(m.tag)}</span><p>${esc(m.description)}</p><div class="v-member-stats">${m.stats.slice(0,2).map(x=>`<span><b>${esc(x.value)}</b>${esc(x.unit)}</span>`).join('')}</div></article><div class="v-member-controls"><button data-member-dir="-1" aria-label="上一位旅伴">‹</button><span>${String(activeMember+1).padStart(2,'0')} / ${REPORT.members.length}</span><button data-member-dir="1" aria-label="下一位旅伴">›</button></div>`;}
const memberCarouselDeck=$('memberDeck');
const memberCarouselDelay=3000;
let memberCarouselTimer=0;
memberCarouselDeck.setAttribute('role','group');
memberCarouselDeck.setAttribute('aria-roledescription','成员轮播');
memberCarouselDeck.setAttribute('aria-label','群友旅行档案，鼠标悬停或键盘聚焦时暂停轮播');
function stopMemberCarousel(){clearTimeout(memberCarouselTimer);memberCarouselTimer=0;}
function canRotateMember(){
 if(document.hidden||document.querySelector('dialog[open]')||memberCarouselDeck.matches(':hover')||memberCarouselDeck.querySelector(':focus-visible'))return false;
 if(window.TravelPager&&(window.TravelPager.busy||window.TravelPager.names[window.TravelPager.index]!=='同行旅客'))return false;
 const rect=memberCarouselDeck.getBoundingClientRect();return rect.width>0&&rect.height>0&&rect.bottom>100&&rect.top<innerHeight-45;
}
function scheduleMemberCarousel(){
 stopMemberCarousel();if(REPORT.members.length<2||!canRotateMember())return;
 memberCarouselTimer=setTimeout(()=>{memberCarouselTimer=0;if(!canRotateMember())return;changeMember(1);},memberCarouselDelay);
}
function changeMember(direction,focusDirection){
 stopMemberCarousel();activeMember=(activeMember+direction+REPORT.members.length)%REPORT.members.length;renderMember();memberCarouselDeck.querySelector('.v-member-card').classList.add('is-auto-turn');
 if(focusDirection!==undefined)memberCarouselDeck.querySelector('[data-member-dir="'+focusDirection+'"]').focus({preventScroll:true});
 scheduleMemberCarousel();
}
memberCarouselDeck.addEventListener('click',event=>{const card=event.target.closest('.v-member-card');if(card&&matchMedia('(hover:none),(pointer:coarse)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){card.classList.remove('is-mobile-shake');void card.offsetWidth;card.classList.add('is-mobile-shake');card.addEventListener('animationend',()=>card.classList.remove('is-mobile-shake'),{once:true});setTimeout(()=>card.classList.remove('is-mobile-shake'),850);}const button=event.target.closest('[data-member-dir]');if(button)changeMember(Number(button.dataset.memberDir),button.dataset.memberDir);});
for(const name of ['pointerenter','pointerdown','focusin'])memberCarouselDeck.addEventListener(name,stopMemberCarousel);
for(const name of ['pointerleave','pointerup','pointercancel','focusout'])memberCarouselDeck.addEventListener(name,()=>queueMicrotask(scheduleMemberCarousel));
document.addEventListener('travelpagestart',stopMemberCarousel);
document.addEventListener('travelpagechange',scheduleMemberCarousel);
document.addEventListener('visibilitychange',scheduleMemberCarousel);
window.addEventListener('scroll',scheduleMemberCarousel,{passive:true});
new MutationObserver(scheduleMemberCarousel).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
renderMember();scheduleMemberCarousel();

function renderBoard(){const b=REPORT.boards[activeBoard];$('boardTabs').innerHTML=REPORT.boards.map((x,i)=>`<button data-board="${i}" class="${i===activeBoard?'is-active':''}" aria-pressed="${i===activeBoard}">${esc(x.name)}</button>`).join('');$('ranking').innerHTML=b.rows.slice(0,5).map((r,i)=>`<li><span class="v-rank">${String(i+1).padStart(2,'0')}</span><span class="v-rank-name" title="${esc(r.name)}">${esc(r.name)}</span><span><b>${esc(r.value)}</b><small>${esc(r.unit)}</small></span></li>`).join('');}
$('boardTabs').addEventListener('click',e=>{const b=e.target.closest('[data-board]');if(b){activeBoard=Number(b.dataset.board);renderBoard();$('boardTabs').querySelector('[data-board="'+activeBoard+'"]').focus({preventScroll:true});}});renderBoard();
const bottleColors=['#ba6a87','#63948c','#d2a653','#8e83b6','#8d9c6a','#bd8363'];
$('sodaShelf').innerHTML=REPORT.words.slice(0,6).map((w,i)=>`<button class="v-soda-button ${i===0?'is-active':''}" data-word="${i}" aria-pressed="${i===0}" style="--bottle:${bottleColors[i]}" aria-label="${esc(w.name)}，${fmt(w.count)}条消息提到"><span class="v-bottle"><span class="v-bottle-label"><i>FLAVOR ${String(i+1).padStart(2,'0')}</i><b>${esc(w.name)}</b><small>小镇特调 · 2026</small></span></span><span>${fmt(w.count)} 次提及</span></button>`).join('');
function selectWord(i){const w=REPORT.words[i];$('wordRank').textContent='NO. '+String(i+1).padStart(2,'0');$('wordName').textContent=w.name;$('wordDescription').textContent=w.description;$('wordCount').textContent=fmt(w.count);$('wordSpeakers').textContent=w.speakers;document.querySelectorAll('[data-word]').forEach(b=>{const active=Number(b.dataset.word)===i;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',active);});}
$('sodaShelf').addEventListener('click',e=>{const b=e.target.closest('[data-word]');if(b)selectWord(Number(b.dataset.word));});if(REPORT.words.length)selectWord(0);else {$('wordName').textContent='暂无达标热词';$('wordCount').textContent='0';$('wordSpeakers').textContent='0';$('wordDescription').textContent='暂无符合统计门槛的关键词。';}
let selectedHour=18;function setHour(h){selectedHour=h;$('hourLabel').textContent=String(h).padStart(2,'0')+':00';$('hourValue').textContent=fmt(REPORT.data.hours[h]);$('hourClock').querySelectorAll('[data-hour]').forEach(b=>{const a=Number(b.dataset.hour)===h;b.classList.toggle('is-active',a);b.setAttribute('aria-pressed',a);});}
function renderClock(){const c=$('hourClock'),r=c.clientWidth/2-16,max=Math.max(...REPORT.data.hours);c.querySelectorAll('.v-hour-star').forEach(b=>b.remove());for(let h=0;h<24;h++){const angle=h*Math.PI/12-Math.PI/2,b=document.createElement('button');b.className='v-hour-star';b.dataset.hour=h;b.style.setProperty('--x',(Math.cos(angle)*r).toFixed(2)+'px');b.style.setProperty('--y',(Math.sin(angle)*r).toFixed(2)+'px');b.style.setProperty('--size',(4+8*REPORT.data.hours[h]/max).toFixed(2)+'px');b.setAttribute('aria-label',String(h).padStart(2,'0')+'点，全年'+fmt(REPORT.data.hours[h])+'条消息');b.innerHTML='<i></i>';c.append(b);}setHour(selectedHour);}
$('hourClock').addEventListener('click',e=>{const b=e.target.closest('[data-hour]');if(b)setHour(Number(b.dataset.hour));});renderClock();if('ResizeObserver' in window)new ResizeObserver(renderClock).observe($('hourClock'));
let replayFollowing=true;
const replayPane=$('chatLines');
replayPane.tabIndex=0;
replayPane.setAttribute('role','log');
replayPane.setAttribute('aria-label','聊天回放，可上下滚动查看');
replayPane.addEventListener('scroll',()=>{replayFollowing=replayPane.scrollTop+replayPane.clientHeight>=replayPane.scrollHeight-14;},{passive:true});
replayPane.addEventListener('wheel',event=>{if(event.deltaY<0)replayFollowing=false;},{passive:true});

const scenes=[
 {date:'JANUARY 03 · 14:16—14:19',title:'把自己，<br>关进了全群禁言。',description:'一句「好像所有权限我都有」之后，全群安静了 57 秒。最后，他借着机器人的账号，请群友把自己放了出来。',metric:'57',unit:'秒<br>全群禁言',lines:[['馋嘴猫','14:18','好像所有权限我都有'],['馋嘴猫','14:18','/开启全禁'],['小 Nap','14:18','已开启全体禁言'],['小 Nap','14:18','坏了把自己禁言了',true],['空梦°','14:18','我就知道'],[null,'','14:18:24 — 14:19:21 · 全群禁言 57 秒']]},
 {date:'MARCH 28 · 20:26',title:'说完「孤立我」，<br>就被全群接住了。',description:'「孤立我」之后的 12 秒里，两位群友外加一个机器人，接连 @ 了他，同一句话：「卫」。',metric:'12',unit:'秒内<br>接连被 @',lines:[['🍎','20:26','孤立我'],['立志成为萨尔贡糕手','20:26','@🍎 卫'],['一里酱','20:26','@🍎 卫'],['小 Nap','20:26','@🍎 卫'],['太空之梦','20:26','呆呆一个人孤立我们整个群',true]]},
 {date:'SEPTEMBER 06 · 19:12',title:'有些告别，<br>没有 @ 任何人。',description:'22 天，5,679 条消息。最后，一段没有点名任何人的长消息，和几句轻轻的回应，留在了这段旅途里。',metric:'22',unit:'天的停留<br>5,679 条消息',lines:[['睦子米ing.','19:12','我不知道该如何告别。'],['睦子米ing.','19:12','但我知道，群里的每个大佬，都曾是我很重要很重要的人，永远都不想忘记的人。',true],['睦子米ing.','19:12','谢谢陪伴过我的每一位大佬。'],['云城月汐','19:14','小猫…'],['加糖不好么','19:15','恭送小猫']]}
];
function addLine(line){const [name,time,text,key]=line,n=document.createElement('div');if(name){n.className='v-chat-line'+(key?' is-key':'');n.innerHTML=`<div class="v-chat-avatar" aria-hidden="true">${esc(Array.from(name)[0])}</div><div><span class="v-chat-name">${esc(name)} · ${esc(time)}</span><div class="v-chat-bubble">${esc(text)}</div></div>`;}else{n.className='v-chat-system';n.textContent=text;}$('chatLines').append(n);if(replayFollowing)replayPane.scrollTop=replayPane.scrollHeight;}
function replay(animate=false){replayFollowing=true;replayTimers.forEach(clearTimeout);replayTimers=[];$('chatLines').replaceChildren();const s=scenes[activeScene];if(!animate||reduced.matches){s.lines.forEach(addLine);$('replayState').textContent='对话节选 · 放映完毕';return;}$('replayState').textContent='正在重温…';s.lines.forEach((line,i)=>replayTimers.push(setTimeout(()=>{addLine(line);if(i===s.lines.length-1)$('replayState').textContent='对话节选 · 放映完毕';},i*650)));}
function selectScene(i,quiet){activeScene=i;const s=scenes[i];$('sceneDate').textContent=s.date;$('sceneTitle').innerHTML=s.title;$('sceneDescription').textContent=s.description;$('sceneMetric').textContent=s.metric;$('sceneMetricUnit').innerHTML=s.unit;document.querySelectorAll('[data-scene]').forEach(b=>{const active=Number(b.dataset.scene)===i;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',active);});replay(!quiet);}
$('memoryTabs').addEventListener('click',e=>{const b=e.target.closest('[data-scene]');if(b)selectScene(Number(b.dataset.scene));});$('replayButton').addEventListener('click',()=>replay(true));selectScene(0,true);
document.addEventListener('travelpagechange',function(e){if(e.detail&&e.detail.id==='memories'){setTimeout(function(){replay(true);},80);}});
document.addEventListener('travelpagestart',function(e){if(e.detail&&e.detail.id==='memories'){replayTimers.forEach(clearTimeout);replayTimers=[];}});
function renderConnections(){const svg=$('connectionSvg'),ns='http://www.w3.org/2000/svg',nodes=REPORT.data.net.nodes.slice(0,8),positions=nodes.map((_,i)=>i===0?[320,210]:[320+Math.cos((i-1)*2*Math.PI/7-Math.PI/2)*222,210+Math.sin((i-1)*2*Math.PI/7-Math.PI/2)*155]);const index=new Map(nodes.map((n,i)=>[n.q,i]));for(const e of REPORT.data.net.edges){if(!index.has(e.a)||!index.has(e.b))continue;const a=index.get(e.a),b=index.get(e.b),line=document.createElementNS(ns,'line');line.setAttribute('x1',positions[a][0]);line.setAttribute('y1',positions[a][1]);line.setAttribute('x2',positions[b][0]);line.setAttribute('y2',positions[b][1]);line.setAttribute('stroke-width',Math.min(4,Math.max(.6,e.w/700)));line.setAttribute('opacity','.2');line.dataset.a=a;line.dataset.b=b;svg.append(line);}nodes.forEach((n,i)=>{const g=document.createElementNS(ns,'g'),[x,y]=positions[i],r=17+n.degree/Math.max(1,...nodes.map(x=>x.degree))*14;g.setAttribute('class','v-net-node');g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',n.name+'，与'+n.degree+'人有过互动');g.setAttribute('aria-pressed','false');g.dataset.node=i;g.innerHTML=`<circle cx="${x}" cy="${y}" r="${r}"></circle><text x="${x}" y="${y+5}" text-anchor="middle" font-size="15" font-weight="700">${esc(Array.from(n.name)[0])}</text><text x="${x}" y="${y+r+19}" text-anchor="middle" font-size="10">${esc(n.name.length>12?n.name.slice(0,11)+'…':n.name)}</text>`;svg.append(g);});
function focusNode(i){const n=nodes[i];svg.querySelectorAll('[data-node]').forEach(g=>{const active=Number(g.dataset.node)===i;g.classList.toggle('is-active',active);g.setAttribute('aria-pressed',active);});svg.querySelectorAll('line').forEach(l=>l.setAttribute('opacity',Number(l.dataset.a)===i||Number(l.dataset.b)===i?'.64':'.08'));$('connectionDetail').innerHTML=`<b>${esc(n.name)}</b>与 ${n.degree} 人有过互动 · ${fmt(n.msgs)} 条消息`;}
svg.addEventListener('click',e=>{const n=e.target.closest('[data-node]');if(n)focusNode(Number(n.dataset.node));});svg.addEventListener('keydown',e=>{const n=e.target.closest('[data-node]');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();focusNode(Number(n.dataset.node));}});if(nodes.length)focusNode(0);else $('connectionDetail').textContent='暂无可识别互动关系';}
renderConnections();
let archiveReady=false,archiveTarget='p1';
$('archiveSelect').innerHTML=REPORT.archiveChapters.map(c=>`<option value="${c.id}">${esc(c.label)}</option>`).join('');
function jumpArchive(id){const d=$('archiveFrame').contentDocument;if(!d)return;d.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'});}
function openArchive(id){archiveTarget=id;$('archiveSelect').value=id;openDialog('archiveDialog');if(!archiveReady){$('archiveFrame').addEventListener('load',()=>{archiveReady=true;jumpArchive(archiveTarget);},{once:true});$('archiveFrame').srcdoc=ARCHIVE_HTML;}else requestAnimationFrame(()=>jumpArchive(id));}
document.querySelectorAll('[data-archive]').forEach(b=>b.addEventListener('click',()=>openArchive(b.dataset.archive)));
$('archiveSelect').addEventListener('change',()=>jumpArchive($('archiveSelect').value));
$('archiveFrame').addEventListener('load',()=>{const frame=$('archiveFrame');frame.contentDocument?.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDialog('archiveDialog');}});});
function wrapText(ctx,text,x,y,maxWidth,lineHeight){let line='';for(const char of Array.from(text)){if(ctx.measureText(line+char).width>maxWidth&&line){ctx.fillText(line,x,y);line=char;y+=lineHeight;}else line+=char;}if(line)ctx.fillText(line,x,y);return y;}
async function drawPostcardLettering(context,source,x,baseline,size,color){
 if(!source)throw new Error('Missing postcard lettering');
 const svg=source.cloneNode(true),box=source.viewBox.baseVal,scale=size/2048;
 svg.removeAttribute('class');svg.removeAttribute('style');
 svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
 svg.setAttribute('width',String(box.width*scale));svg.setAttribute('height',String(box.height*scale));
 svg.setAttribute('color',color);
 svg.querySelectorAll('[fill="currentColor"]').forEach(node=>node.setAttribute('fill',color));
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
 try{
  const image=new Image();
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});
  context.drawImage(image,x+box.x*scale,baseline+box.y*scale,box.width*scale,box.height*scale);
 }finally{URL.revokeObjectURL(url);}
}
async function savePostcard(){const button=$('savePostcard');button.disabled=true;$('saveNote').textContent='正在装好这一年的回忆…';try{await document.fonts.ready;const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1600;const c=canvas.getContext('2d');if(!c)throw new Error('canvas unavailable');const bg=c.createLinearGradient(0,0,1200,1000);bg.addColorStop(0,'#f3d5d8');bg.addColorStop(.6,'#efd1d1');bg.addColorStop(1,'#c8d9ce');c.fillStyle=bg;c.fillRect(0,0,1200,1600);c.fillStyle='#fcf6ed';c.fillRect(55,55,1090,1490);const sky=c.createLinearGradient(90,90,1100,850);sky.addColorStop(0,'#f0c6d2');sky.addColorStop(.7,'#f4d7cb');sky.addColorStop(1,'#bfd5cc');c.fillStyle=sky;c.fillRect(90,90,1020,740);c.fillStyle='#866479';await drawPostcardLettering(c,document.querySelector('.v-lettering-outline[data-lettering="Misty Memories"]'),140,185,55,'#866479');c.font='30px Georgia';c.fillStyle='#a97d35';c.fillText('✦',1000,170);const sheep=new Image();await new Promise((resolve,reject)=>{sheep.onload=resolve;sheep.onerror=reject;sheep.src=POSTCARD_IMAGES.sheep;});c.save();c.translate(600,430);c.rotate(-.09);c.drawImage(sheep,-340,-263,680,527);c.restore();c.fillStyle='#69465b';c.font='bold 46px "Microsoft YaHei",sans-serif';c.fillText('回忆，会替我们再热闹一次。',140,765);c.fillStyle='#84717a';c.font='18px "Microsoft YaHei",sans-serif';c.fillText('泰拉大雅堂 · 2026 年度群聊旅行手记',140,900);c.fillStyle='#483542';c.font='bold 62px "Microsoft YaHei",sans-serif';c.fillText('谢谢你，来过这一年。',140,1012);const stats=[[fmt(REPORT.summary.total),'条消息'],[String(REPORT.summary.speakers),'位旅伴'],[String(REPORT.summary.coverage),'天未断线']];stats.forEach(([n,l],i)=>{const x=140+i*325;c.font='56px Georgia';c.fillStyle='#a65473';c.fillText(n,x,1150);c.font='21px "Microsoft YaHei",sans-serif';c.fillStyle='#81717a';c.fillText(l,x,1195);});c.strokeStyle='#cfbdb7';c.setLineDash([4,7]);c.beginPath();c.moveTo(140,1250);c.lineTo(1060,1250);c.stroke();c.setLineDash([]);c.fillStyle='#75606d';c.font='25px "Microsoft YaHei",sans-serif';wrapText(c,'那些「哈哈哈」「确实」和「？」里，藏着我们一起度过的日常。',140,1315,900,43);await drawPostcardLettering(c,document.getElementById('postcard-closing-lettering').content.querySelector('svg'),140,1435,35,'#75606d');c.font='16px "Microsoft YaHei",sans-serif';c.fillStyle='#8d7c83';c.fillText('统计范围 '+REPORT.summary.start.replaceAll('-','.')+' — '+REPORT.summary.end.replaceAll('-','.')+' · 已剔除原报告标记的机器人',140,1492);const groupCrest=new Image();await new Promise((resolve,reject)=>{groupCrest.onload=resolve;groupCrest.onerror=reject;groupCrest.src=POSTCARD_IMAGES.crest;});c.save();c.translate(965,192);c.rotate(.065);c.drawImage(groupCrest,-112,-88,224,176);c.restore();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('empty image');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='泰拉大雅堂_2026_年度明信片.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('saveNote').textContent='明信片已生成，正在保存 PNG 图片。';toast('✦ 年度明信片已生成，愿回忆常在。');}catch(error){$('saveNote').textContent='暂时无法保存，请换用系统浏览器打开年报后重试。';toast('图片生成未完成，请在系统浏览器中重试。');console.error(error);}finally{button.disabled=false;}}
$('savePostcard').addEventListener('click',savePostcard);
// Animate only the headline integer once it becomes visible; original decimals stay exact.
if(!window.TravelPager&&!reduced&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;const n=e.target,target=Number(n.dataset.count),start=performance.now();function step(t){const k=Math.min(1,(t-start)/1050);n.textContent=fmt(Math.round(target*(1-(1-k)**3)));if(k<1)requestAnimationFrame(step);}requestAnimationFrame(step);io.unobserve(n);});},{threshold:.5});document.querySelectorAll('[data-count]').forEach(n=>io.observe(n));}
})();


