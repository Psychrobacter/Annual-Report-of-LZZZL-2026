(()=>{
'use strict';
const events=[{"date":"01.01","month":"JANUARY","day":"01","short":"群创建日","title":"这一天，泰拉大雅堂诞生了。","description":"2026 年 1 月 1 日，泰拉大雅堂正式创建。建群当天留下了 615 条消息，现存记录中的第一条发于 00:23。我们的共同旅程，就从这一天开始。","main":"615","mainLabel":"条消息 · 建群当天","secondary":"00:23","secondaryLabel":"当天首条聊天记录","note":"从建群当天到本次统计截止，363 天里每天都有消息。","sticker":"WHERE OUR STORY BEGAN","icon":"✦","tone":"rose"},{"date":"01.14","month":"JANUARY","day":"14","short":"直播间来客","title":"从直播间，聊到了同一个群里。","description":"1 月 14 日，群友聊起自己从直播间来到这里的经历。「直播」出现在当天 42 条消息里；31 位群友共留下 3,840 条消息。屏幕另一端的相遇，也在这个聊天框里延续。","main":"42","mainLabel":"条消息提到「直播」· 当天","secondary":"31","secondaryLabel":"位发言者 · 当天","note":"从直播间延续的熟悉，慢慢变成了群里的日常。","sticker":"FROM STREAM TO OUR STREET","icon":"✳","tone":"teal"},{"date":"01.28","month":"JANUARY","day":"28","short":"开年纪录","title":"一月的热闹，在这一天攀上高点。","description":"1 月 28 日，34 位群友发出了 6,117 条消息，是本次记录中 1 月消息量最高的一天。整个 1 月累计 77,320 条消息，这一天的份额是 7.9%。一来一回的接话，让开年的日常留下了清晰的回声。","main":"6,117","mainLabel":"条消息 · 1 月 28 日","secondary":"34","secondaryLabel":"位发言者 · 当天","note":"一来一回的接话，汇成了开年的回声。","sticker":"JANUARY IN FULL VOICE","icon":"≋","tone":"gold"},{"date":"02.17","month":"FEBRUARY","day":"17","short":"新春问候","title":"新年快乐，日常也慢了下来。","description":"春节这天，群里刷起了新年祝福。把视线放到整个月，2 月一共留下 23,096 条消息，是本次统计中消息量最低的完整月份。","main":"23,096","mainLabel":"条消息 · 整个 2 月","secondary":"02.17","secondaryLabel":"春节 · 2026","note":"节日的问候，和少一点消息的日常，都留在这里。","sticker":"HAPPY NEW YEAR","icon":"✧","tone":"rose"},{"date":"03.24","month":"MARCH","day":"24","short":"新话题","title":"「终极模拟」，第一次被提起。","description":"这个词在 3 月 24 日首次出现在记录里，3 月共有 64 条消息提到它，4 月增加到 181 条。到了 11 月，它又随赛季回到大家的聊天框里。","main":"64","mainLabel":"条消息提到 · 3 月","secondary":"181","secondaryLabel":"条消息提到 · 4 月","note":"3 月 28 日的群聊里，还发生过一次大家熟悉的集体接话。","sticker":"A NEW CONVERSATION","icon":"♧","tone":"teal"},{"date":"04 月","month":"APRIL","day":"04","short":"迎新高峰","title":"四月，这条街又热闹了一点。","description":"这一月迎来 73 位新成员，是已完整覆盖月份中进群人数最多的月份。同时，有 122 位群友在 4 月发过言，也是已完整覆盖月份中单月发言人数的最高值。","main":"73","mainLabel":"位新成员 · 4 月","secondary":"122","secondaryLabel":"位发言者 · 当月","note":"新名字与熟面孔，在同一条时间线上相遇。","sticker":"MORE FELLOW TRAVELERS","icon":"✳","tone":"gold"},{"date":"07.06","month":"JULY","day":"06","short":"同时在场","title":"那个夏夜，好多人都在。","description":"7 月 6 日 21:40 附近，原报告的 10 分钟滑动窗口记录到 31 位发言者。这是全年「同时在场」指标的最高值。","main":"31","mainLabel":"位发言者 · 10 分钟窗口","secondary":"21:40","secondaryLabel":"峰值记录时间","note":"「同时在场」按 10 分钟窗口统计，不表示所有人在同一秒发言。","sticker":"WE WERE ALL HERE","icon":"☾","tone":"teal"},{"date":"08.16","month":"AUGUST","day":"16","short":"夏日回声","title":"那一天的热闹，留在了八月。","description":"8 月 16 日，48 位群友发出了 5,284 条消息。整个 8 月累计 67,749 条消息，比 7 月增加 82.9%，也是已覆盖月份中消息量第二高的月份。","main":"5,284","mainLabel":"条消息 · 8 月 16 日","secondary":"48","secondaryLabel":"位发言者 · 当天","note":"有些夏天的热闹，翻到记录，就能再听见。","sticker":"SUMMER TO REMEMBER","icon":"☀","tone":"rose"},{"date":"11.08","month":"NOVEMBER","day":"08","short":"赛季回归","title":"约好的那一天，大家又开始组队了。","description":"11 月 8 日，群里从等待开场聊到组队邀请。「卫戍协议」出现在当天 37 条消息中，「终极模拟」被 3 条消息提到；49 位群友共发出 1,782 条消息。整个 11 月，两词分别被提到 396 次和 306 次，均达到各自的全年月度峰值。","main":"37","mainLabel":"条消息提到「卫戍协议」· 当天","secondary":"3","secondaryLabel":"条消息提到「终极模拟」· 当天","note":"从等开场到发邀请，熟悉的组队声又回到了聊天框。","sticker":"WELCOME BACK, SEASON","icon":"♧","tone":"gold"},{"date":"12.29","month":"DECEMBER","day":"29","short":"回忆封存","title":"记录暂时到站，日常还在继续。","description":"这份年报的数据统计到 12 月 29 日。363 天、460,216 条有效消息、288 位发言者，被收进了这次年度旅梦；截止日期之后的消息不在本次统计范围内。","main":"363","mainLabel":"天 · 本次统计覆盖","secondary":"460,216","secondaryLabel":"条有效消息 · 截至 12 月 29 日","note":"12 月只统计到 29 日，不能与其他完整月份直接比较。","sticker":"MEMORIES, SAFELY KEPT","icon":"♡","tone":"teal"}];
const $=id=>document.getElementById(id),page=$('chronicle'),index=$('chronicleIndex');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let current=0;
index.innerHTML=events.map((event,i)=>`<button type="button" class="v-chronicle-date" data-chronicle-event="${i}" tabindex="${i===0?0:-1}" aria-pressed="${i===0}" aria-label="第 ${i+1} 件，${event.date}，${event.short}"><span class="v-chronicle-dot" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><time>${event.date}</time><small>${event.short}</small></button>`).join('');
function selectEvent(i,animate=true){
 i=Math.max(0,Math.min(events.length-1,i));const changed=i!==current;current=i;const event=events[i],number=String(i+1).padStart(2,'0')+' / '+events.length;
 page.dataset.event=i;$('chronicleCard').dataset.tone=event.tone;
 const fields={chronicleMonth:event.month,chronicleDay:event.day,chronicleDateLabel:'2026 · '+event.date,chronicleCalendarCaption:event.short,chronicleIcon:event.icon,chronicleSticker:event.sticker,chronicleNumber:number,chronicleEventTitle:event.title,chronicleDescription:event.description,chronicleMain:event.main,chronicleMainLabel:event.mainLabel,chronicleSecondary:event.secondary,chronicleSecondaryLabel:event.secondaryLabel,chronicleNote:event.note,chronicleProgressLabel:number};
 Object.entries(fields).forEach(([id,text])=>$(id).textContent=text);
 $('chronicleDay').classList.toggle('is-range',event.day.length>2);
 index.querySelectorAll('[data-chronicle-event]').forEach((button,n)=>{button.setAttribute('aria-pressed',n===i?'true':'false');button.tabIndex=n===i?0:-1;});
 $('chroniclePrevious').disabled=i===0;$('chronicleNext').disabled=i===events.length-1;$('chronicleProgress').style.width=(i+1)/events.length*100+'%';
 const live=page.querySelector('.v-chronicle-live');live.classList.remove('is-changing');if(changed&&animate&&!reduced.matches){void live.offsetWidth;live.classList.add('is-changing');}
}
index.addEventListener('click',event=>{const button=event.target.closest('[data-chronicle-event]');if(button)selectEvent(Number(button.dataset.chronicleEvent));});
$('chroniclePrevious').addEventListener('click',()=>selectEvent(current-1));$('chronicleNext').addEventListener('click',()=>selectEvent(current+1));
page.addEventListener('keydown',event=>{if(!event.target.closest('[data-chronicle-event],#chroniclePrevious,#chronicleNext'))return;if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const next=event.key==='Home'?0:event.key==='End'?events.length-1:current+(event.key==='ArrowRight'?1:-1);selectEvent(next);index.querySelector(`[data-chronicle-event="${current}"]`).focus({preventScroll:true});});
selectEvent(0,false);
})();

(()=>{
const row=document.getElementById('routeMap');if(!row)return;let drag=null;
row.addEventListener('touchstart',event=>{if(event.touches.length!==1){drag=null;return;}const p=event.touches[0];drag={x:p.clientX,y:p.clientY,left:row.scrollLeft,top:window.scrollY,axis:null};},{passive:true});
row.addEventListener('touchmove',event=>{if(!drag||event.touches.length!==1){drag=null;return;}const dx=event.touches[0].clientX-drag.x,dy=event.touches[0].clientY-drag.y;if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>8)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';if(!drag.axis)return;event.preventDefault();event.stopPropagation();if(drag.axis==='x')row.scrollLeft=drag.left-dx;else window.scrollTo({top:drag.top-dy,behavior:'instant'});},{passive:false});
row.addEventListener('touchend',()=>drag=null,{passive:true});row.addEventListener('touchcancel',()=>drag=null,{passive:true});
})();

(()=>{
 'use strict';
 const section=document.getElementById('messages');
 const card=section?.querySelector('.v-pool-card');
 const number=card?.querySelector('.v-big-number');
 const water=card?.querySelector('.v-water');
 const steam=water?.querySelector('span');
 const eyebrow=card?.querySelector('.v-pool-eyebrow');
 const unit=card?.querySelector('.v-pool-unit');
 if(!card||!number||!water||!steam)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const finalText=number.textContent;
 const total=Number(number.dataset.count);
 const format=new Intl.NumberFormat('en-US');
 let active=false,frame=0,animations=[];

 function stop(){
  cancelAnimationFrame(frame);frame=0;
  animations.forEach(animation=>animation.cancel());animations=[];
  number.textContent=finalText;
 }
 function animate(element,keyframes,options,name){
  const animation=element.animate(keyframes,{easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards',...options});
  animation.id='message-spring-'+name;animations.push(animation);
 }
 function play(){
  stop();
  section.classList.remove('v-spring-pending');
  if(reduced.matches||document.hidden||!Element.prototype.animate)return;
  animate(eyebrow,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:600,delay:140},'eyebrow');
  animate(unit,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,delay:280},'unit');
  animate(number,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,delay:220},'number');
  animate(water,[{opacity:0,transform:'translateY(10px) scaleX(.55)'},{opacity:1,transform:'translateY(0) scaleX(1)'}],{duration:1100,delay:320},'ripples');
  const opacity=getComputedStyle(steam).opacity;
  animate(steam,[{opacity:0,transform:'translateY(18px) scale(.8)'},{opacity,transform:'translateY(0) scale(1)'}],{duration:1000,delay:430},'steam');
  const start=performance.now()+220;
  number.textContent='0';
  function count(time){
   const progress=Math.max(0,Math.min(1,(time-start)/1250));
   number.textContent=format.format(Math.round(total*(1-Math.pow(1-progress,3))));
   if(progress<1)frame=requestAnimationFrame(count);
   else{number.textContent=finalText;frame=0;}
  }
  frame=requestAnimationFrame(count);
 }
 function enter(isCurrent){
  if(isCurrent===active)return;
  active=isCurrent;
  if(active)play();else stop();
 }
 document.addEventListener('travelpagechange',event=>{enter(event.detail.id==='messages');if(event.detail.id!=='messages')section.classList.add('v-spring-pending');});
 document.addEventListener('travelpagestart',event=>{enter(false);if(event.detail.to===2)section.classList.add('v-spring-pending');});
 reduced.addEventListener('change',()=>{if(active)play();else stop();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(active)play();});
 section.classList.add('v-spring-pending');
 if(window.TravelPager)enter(!TravelPager.busy&&TravelPager.page?.contains(section));
 else if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>enter(entries[0].isIntersecting),{threshold:.35});
  observer.observe(card);
 }
})();

(()=>{
 'use strict';
 const section=document.getElementById('connections');
 const number=section?.querySelector('.v-pair-total b');
 if(!number)return;
 const finalText=number.textContent;
 const total=Number(finalText.replaceAll(',',''));
 const format=new Intl.NumberFormat('en-US');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=false,frame=0,animation=null;
 function stop(){
  cancelAnimationFrame(frame);frame=0;
  animation?.cancel();animation=null;
  number.textContent=finalText;
 }
 function play(){
  stop();
  if(reduced.matches||document.hidden)return;
  if(number.animate){
   animation=number.animate([{opacity:0},{opacity:1}],{duration:650,delay:80,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'});
   animation.id='interaction-count-entry';
  }
  const start=performance.now()+80;
  number.textContent='0';
  function count(time){
   const progress=Math.max(0,Math.min(1,(time-start)/1250));
   number.textContent=format.format(Math.round(total*(1-Math.pow(1-progress,3))));
   if(progress<1)frame=requestAnimationFrame(count);
   else{number.textContent=finalText;frame=0;}
  }
  frame=requestAnimationFrame(count);
 }
 function enter(isCurrent){
  if(active===isCurrent)return;
  active=isCurrent;
  if(active)play();else stop();
 }
 document.addEventListener('travelpagechange',event=>enter(event.detail.id==='connections'));
 document.addEventListener('travelpagestart',()=>enter(false));
 reduced.addEventListener('change',()=>{if(active)play();else stop();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(active)play();});
 if(window.TravelPager)enter(!TravelPager.busy&&TravelPager.page?.contains(section));
 else if('IntersectionObserver'in window)new IntersectionObserver(entries=>enter(entries[0].isIntersecting),{threshold:.35}).observe(number);
})();

(()=>{
 'use strict';
 const frame=document.getElementById('archiveFrame');
 const select=document.getElementById('archiveSelect');
 const dialog=document.getElementById('archiveDialog');
 if(!frame||!select||!dialog)return;
 let currentDoc=null,currentWindow=null,sections=[],queued=0,sizeObserver=null;
 function syncTheme(){
  const root=frame.contentDocument?.documentElement;
  if(root)root.dataset.theme=document.documentElement.dataset.theme==='night'?'night':'day';
 }
 function syncChapter(){
  queued=0;if(!dialog.open||!currentDoc||!sections.length)return;
  const view=currentWindow,height=view.innerHeight;
  const boundary=Math.min(120,height*.18);
  let chapter=sections[0];
  for(const section of sections){if(section.getBoundingClientRect().top<=boundary)chapter=section;else break;}
  const scrolling=currentDoc.scrollingElement;
  if(scrolling&&scrolling.scrollTop>0&&scrolling.scrollTop+height>=scrolling.scrollHeight-3)chapter=sections.at(-1);
  if(select.value!==chapter.id)select.value=chapter.id;
 }
 function scheduleChapter(){if(!queued)queued=requestAnimationFrame(syncChapter);}
 function connect(){
  if(currentDoc)currentDoc.removeEventListener('scroll',scheduleChapter);
  if(currentWindow)currentWindow.removeEventListener('resize',scheduleChapter);
  sizeObserver?.disconnect();
  currentDoc=frame.contentDocument;currentWindow=frame.contentWindow;
  if(!currentDoc||!currentDoc.querySelector('main .chapter'))return;
  sections=[...currentDoc.querySelectorAll('main > .chapter')].filter(section=>[...select.options].some(option=>option.value===section.id));
  syncTheme();
  currentDoc.addEventListener('scroll',scheduleChapter,{passive:true});
  currentWindow.addEventListener('resize',scheduleChapter);
  if('ResizeObserver'in window){sizeObserver=new ResizeObserver(scheduleChapter);sizeObserver.observe(currentDoc.body);}
  currentDoc.fonts?.ready.then(scheduleChapter);scheduleChapter();
 }
 frame.addEventListener('load',connect);
 new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 new MutationObserver(()=>{if(dialog.open){syncTheme();scheduleChapter();}}).observe(dialog,{attributes:true,attributeFilter:['open']});
 if(frame.contentDocument?.querySelector('main .chapter'))connect();
})();
