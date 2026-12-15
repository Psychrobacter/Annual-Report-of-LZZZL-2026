
(()=>{
 'use strict';
 const selector='[data-protected-art="pink-sheep"]';
 const protectedTarget=target=>target instanceof Element&&!!target.closest(selector);
 for(const name of ['contextmenu','dragstart','selectstart']){
  document.addEventListener(name,event=>{if(protectedTarget(event.target))event.preventDefault();},true);
 }
 for(const name of ['copy','cut']){
  document.addEventListener(name,event=>{
   const selection=window.getSelection();
   if(protectedTarget(event.target)){event.preventDefault();return;}
   if(!selection||!selection.rangeCount)return;
   const ranges=Array.from({length:selection.rangeCount},(_,i)=>selection.getRangeAt(i));
   const protectedNodes=[...document.querySelectorAll(selector)];
   const touchesArt=ranges.some(range=>protectedNodes.some(node=>{try{return range.intersectsNode(node);}catch{return false;}}));
   if(!touchesArt)return;
   event.preventDefault();
   if(!event.clipboardData)return;
   const safe=document.createElement('div');
   ranges.forEach(range=>safe.append(range.cloneContents()));
   safe.querySelectorAll(selector).forEach(node=>node.remove());
   event.clipboardData.setData('text/plain',safe.textContent||'');
   event.clipboardData.setData('text/html',safe.innerHTML);
  },true);
 }
})();
