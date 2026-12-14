/* Lumera 360 V15 classroom controller. Native WebKit fullscreen is intentionally not used. */
(()=>{
 const home=()=>location.replace(window.LUMERA_PWA_HOME);
 function check(){try{if(!navigator.onLine||sessionStorage.getItem('lumipad:access')!=='yes')home()}catch(e){home()}}
 check();addEventListener('offline',home);addEventListener('pageshow',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 document.documentElement.classList.add('ipad-lesson');
 const editable=e=>e.target instanceof Element&&!!e.target.closest('input,textarea,select,[contenteditable=true]');
 const cancel=e=>{if(!editable(e)&&e.cancelable)e.preventDefault()};
 ['selectstart','dragstart','contextmenu','gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,cancel,{capture:true,passive:false}));
 const clearSelection=()=>{const s=window.getSelection?.();if(s&&!s.isCollapsed&&!document.activeElement?.matches('input,textarea,[contenteditable=true]'))s.removeAllRanges()};
 document.addEventListener('selectionchange',clearSelection);
 document.addEventListener('DOMContentLoaded',()=>{
  const $=id=>document.getElementById(id), body=document.body;
  const host=$('appHeader')||document.querySelector('.lum-head')||document.querySelector('header');
  if(!host)return;
  const exit=document.createElement('button');exit.id='ipadFocusExit';exit.type='button';exit.textContent='Exit full screen';exit.setAttribute('aria-label','Exit classroom full screen');
  host.append(exit);
  const fullscreen=$('fullscreenBtn')||$('full');
  const original=fullscreen?.textContent;
  const focus=on=>{body.classList.toggle('ipad-focus',on);if(fullscreen){fullscreen.textContent=on?'Exit full screen':original;fullscreen.setAttribute('aria-pressed',String(on))}clearSelection();};
  document.addEventListener('click',e=>{let b=e.target.closest?.('#fullscreenBtn,#full,#ipadFocusExit');if(!b)return;e.preventDefault();e.stopImmediatePropagation();focus(b===exit?false:!body.classList.contains('ipad-focus'));},true);
  document.addEventListener('keydown',e=>{if(editable(e))return;if(e.key.toLowerCase()==='f'&&fullscreen){e.preventDefault();e.stopImmediatePropagation();focus(!body.classList.contains('ipad-focus'))}else if(e.key==='Escape'&&body.classList.contains('ipad-focus')){focus(false)}},true);
  const ink=$('inkCanvas')||$('drawingCanvas'), container=$('sceneContainer'), laser=$('laserBtn')||document.querySelector('[data-tool=laser]');
  if(!ink||!container||!laser)return;
  laser.textContent='✦ Magic Pen';laser.title='Temporary glowing ink • fades after 2 seconds';laser.setAttribute('aria-label','Magic Pen, temporary fading ink');
  const layer=document.createElement('canvas');layer.id='magicInkCanvas';layer.setAttribute('aria-hidden','true');container.append(layer);
  const ctx=layer.getContext('2d');let strokes=[],active=null,raf=0,penId=null,penUntil=0,touches=new Map();
  const magic=()=>laser.classList.contains('active');
  const drawMode=()=>ink.classList.contains('drawing');
  const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
  const resize=()=>{const r=container.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);layer.width=Math.max(1,Math.round(r.width*d));layer.height=Math.max(1,Math.round(r.height*d));render(performance.now());};
  const point=e=>{const r=layer.getBoundingClientRect();return [(e.clientX-r.left)/Math.max(1,r.width),(e.clientY-r.top)/Math.max(1,r.height)]};
  const paint=(s,alpha)=>{if(!s.points.length)return;ctx.save();ctx.globalAlpha=alpha;ctx.lineWidth=s.width*layer.width/Math.max(1,layer.clientWidth);ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.shadowColor=s.color;ctx.shadowBlur=ctx.lineWidth*1.8;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();s.points.forEach((p,i)=>i?ctx.lineTo(p[0]*layer.width,p[1]*layer.height):ctx.moveTo(p[0]*layer.width,p[1]*layer.height));if(s.points.length===1){let p=s.points[0];ctx.lineTo(p[0]*layer.width+.1,p[1]*layer.height+.1)}ctx.stroke();ctx.restore()};
  function render(now){ctx.clearRect(0,0,layer.width,layer.height);strokes=strokes.filter(s=>!s.end||now-s.end<3000);for(const s of strokes)paint(s,s.end?Math.max(0,Math.min(1,(3000-(now-s.end))/1000)):1);}
  const tick=now=>{raf=0;render(now);if(strokes.length)raf=requestAnimationFrame(tick)};
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  const clearMagic=()=>{active=null;strokes=[];if(raf)cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,layer.width,layer.height)};
  new ResizeObserver(resize).observe(container);resize();
  const isInk=e=>e.target===ink||e.target===layer;
  // Finger gestures scroll the inner lesson; Pencil and mouse retain drawing controls.
  // Ignore touch motion during a pen stroke and briefly afterwards (best-effort palm rejection).
  document.addEventListener('pointerdown',e=>{if(!isInk(e)||!drawMode())return;clearSelection();if(e.pointerType==='pen'){penId=e.pointerId;penUntil=Infinity;touches.clear()}
   if(e.pointerType==='touch'){stop(e);if(penId===null&&performance.now()>penUntil){touches.set(e.pointerId,e.clientY);try{ink.setPointerCapture(e.pointerId)}catch{}}return}
   if(!magic()||e.button!==0)return;stop(e);if(active)return;active={id:e.pointerId,points:[point(e)],color:$('penColor')?.value||'#ff405d',width:Math.max(4,Number($('penWidth')?.value)||4),end:0};strokes.push(active);try{ink.setPointerCapture(e.pointerId)}catch{}schedule();
  },{capture:true,passive:false});
  document.addEventListener('pointermove',e=>{if(!isInk(e)&&active?.id!==e.pointerId&&!touches.has(e.pointerId))return;if(!drawMode()&&!active&&!touches.has(e.pointerId))return;
   if(e.pointerType==='touch'){stop(e);if(touches.has(e.pointerId)){const y=touches.get(e.pointerId);touches.set(e.pointerId,e.clientY);if(penId===null&&performance.now()>penUntil){const scene=$('scene');if(scene)scene.scrollTop+=y-e.clientY;}}return}
   if(!magic()&&!active)return;stop(e);if(active?.id!==e.pointerId)return;let samples=e.getCoalescedEvents?.()||[];if(!samples.length)samples=[e];samples.forEach(s=>active.points.push(point(s)));schedule();
  },{capture:true,passive:false});
  function finish(e){if(e.pointerId===penId){penId=null;penUntil=performance.now()+350}if(touches.has(e.pointerId)){touches.delete(e.pointerId);stop(e);return}if(e.pointerType==='touch'&&isInk(e)&&drawMode()){stop(e);return}if(active?.id!==e.pointerId)return;stop(e);if(e.type==='pointerup')active.points.push(point(e));active.end=performance.now();active=null;try{if(ink.hasPointerCapture(e.pointerId))ink.releasePointerCapture(e.pointerId)}catch{}schedule()}
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>document.addEventListener(t,finish,{capture:true,passive:false}));
  document.addEventListener('click',e=>{if(e.target.closest?.('#prevBtn,#nextBtn,#topicList button,#blankBtn,#restoreBtn,#clearBtn'))clearMagic();},true);
  if($('sceneNumber'))new MutationObserver(clearMagic).observe($('sceneNumber'),{childList:true,characterData:true,subtree:true});
  // Palette changes should not switch the Magic Pen to permanent ink.
  document.addEventListener('click',e=>{const b=e.target.closest?.('.colour-dot');if(b&&magic()&&$('penColor')&&b.dataset.color){stop(e);$('penColor').value=b.dataset.color}},true);
  addEventListener('blur',()=>{if(active){active.end=performance.now();active=null;schedule()}penId=null;penUntil=0;touches.clear()});
 });
})();
