(()=>{
'use strict';
const dialog=document.getElementById('crestDialog');
document.querySelectorAll('[data-crest-open]').forEach(button=>button.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();}));
document.getElementById('crestClose').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
})();
