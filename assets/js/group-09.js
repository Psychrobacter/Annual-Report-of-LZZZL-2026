(()=>{
 'use strict';
 const open=document.getElementById('viewLongReport'),dialog=document.getElementById('longReportDialog'),viewport=document.getElementById('longReportViewport'),image=document.getElementById('longReportImage'),save=document.getElementById('saveLongReport'),status=document.getElementById('longReportStatus');
 let imageUrl='';
 let localDownloadReady=null;
 save.addEventListener('click',event=>{
  if(location.protocol!=='file:')return;
  event.preventDefault();
  if(!localDownloadReady)localDownloadReady=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='./assets/js/long-report-download.js';script.onload=resolve;script.onerror=()=>reject(Error('长图下载素材加载失败'));document.head.append(script);
  });
  localDownloadReady.then(()=>{
   const binary=atob(window.TERRA_LONG_REPORT_PNG),bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
   const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'})),link=document.createElement('a');link.href=url;link.download=save.download;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }).catch(()=>{localDownloadReady=null;status.hidden=false;status.textContent='长图素材未找到，请确认 assets 文件夹与首页一起保留。';});
 });

 function prepareImage(){
  if(imageUrl)return;
  imageUrl=new URL('./assets/images/long-report.png',document.baseURI).href;
  
  
  save.href=imageUrl;image.src=imageUrl;
 }
 image.addEventListener('load',()=>{status.hidden=true;image.hidden=false;});
 image.addEventListener('error',()=>{status.hidden=false;status.textContent='图片暂时无法显示，可以点击右上角保存长图后查看。';});
 open.addEventListener('click',()=>{
  prepareImage();
  if(!dialog.open)dialog.showModal();
  document.documentElement.classList.add('v-long-report-open');
  viewport.scrollTop=0;viewport.scrollLeft=0;
 });
 document.getElementById('closeLongReport').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{document.documentElement.classList.remove('v-long-report-open');open.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
 ['wheel','touchstart','touchmove','touchend','keydown'].forEach(type=>dialog.addEventListener(type,event=>event.stopPropagation(),{passive:type!=='keydown'}));
})();