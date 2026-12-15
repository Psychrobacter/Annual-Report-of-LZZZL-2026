(()=>{
 'use strict';
 const button=document.getElementById('musicToggle');
 const player=document.getElementById('backgroundMusic');
 const sources=[...document.getElementById('musicPlaylist').content.querySelectorAll('source')];
 if(!button||!player||sources.length!==2)return;
 const names=sources.map(source=>source.dataset.track),storageKey='tdyt:2026:music-muted';
 let index=0,muted=false,pending=null,failed=false;
 try{muted=localStorage.getItem(storageKey)==='true';}catch{}
 function update(){
  const waiting=player.paused;
  const action=muted?'开启背景音乐':waiting?'播放背景音乐':'静音背景音乐';
  button.dataset.muted=String(muted);
  button.dataset.state=failed?'error':waiting?'waiting':'playing';
  button.setAttribute('aria-pressed',String(muted));
  button.setAttribute('aria-label',action);
  button.title=failed?'音频暂时无法播放，点击重试':action+' · '+names[index]+' → '+names[1-index]+' 循环';
 }
 player.muted=muted;player.volume=.4;
 player.src=sources[0].src;player.dataset.track=names[0];
 function playCurrent(){
  if(pending)return pending;
  failed=false;
  // Call play directly inside a user gesture when autoplay is restricted.
  pending=player.play().then(()=>true).catch(error=>{
   failed=error.name!=='NotAllowedError'&&error.name!=='AbortError';
   return false;
  }).finally(()=>{pending=null;update();});
  update();return pending;
 }
 function setMuted(value){
  muted=value;player.muted=muted;
  try{localStorage.setItem(storageKey,String(muted));}catch{}
  update();
 }
 for(const name of ['playing','pause','volumechange'])player.addEventListener(name,update);
 player.addEventListener('ended',()=>{
  // Reuse the unlocked audio element so the next track can play on mobile too.
  index=(index+1)%sources.length;
  player.src=sources[index].src;player.dataset.track=names[index];
  playCurrent();
 });
 player.addEventListener('error',()=>{failed=true;update();});
 button.addEventListener('click',()=>{
  if(!player.paused||muted)setMuted(!muted);
  if(player.paused)playCurrent();
 });
 function unlock(event){
  if(event.target instanceof Element&&event.target.closest('#musicToggle'))return;
  if(event.type==='keydown'&&(event.ctrlKey||event.metaKey||event.altKey||['Tab','Escape','Shift','Control','Alt','Meta'].includes(event.key)))return;
  if(player.paused&&!failed)playCurrent();
 }
 document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
 document.addEventListener('touchend',unlock,{capture:true,passive:true});
 document.addEventListener('keydown',unlock,{capture:true});
 update();playCurrent();
})();
