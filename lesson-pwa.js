/* V15.4: scoped Safari selection guard, stable fullscreen fallback and independent Magic Pen. */
(()=>{
 const home=()=>location.replace(window.LUMERA_PWA_HOME);
 function check(){try{if(!navigator.onLine||sessionStorage.getItem('lumipad:access')!=='yes')home()}catch(e){home()}}
 check();addEventListener('offline',home);addEventListener('pageshow',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 document.addEventListener('DOMContentLoaded',()=>{
  const $=id=>document.getElementById(id),body=document.body,root=document.documentElement;
  const editable=e=>e.target instanceof Element&&!!e.target.closest('input,textarea,select,[contenteditable=true]');
  const work=$('workspace')||document.querySelector('main');
  const ink=$('inkCanvas')||$('drawingCanvas'),container=$('sceneContainer');
  const drawing=()=>!!ink?.classList.contains('drawing');
  // V15.4: advance the inner lesson viewport after each reveal, including its controls.
  // Drive scrollTop directly; WebKit smooth scrolling can be interrupted by layout/ink events.
  const scene=$('scene');
  const contacts=new Set();
  let autoFrame=0;
  function stopAutoScroll(){if(autoFrame)cancelAnimationFrame(autoFrame);autoFrame=0;}
  function clearContact(e){contacts.delete(e.pointerId)}
  ink?.addEventListener('pointerdown',e=>{if(!drawing())return;contacts.add(e.pointerId);stopAutoScroll()},{capture:true,passive:true});
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,clearContact,{capture:true,passive:true});
  ink?.addEventListener('lostpointercapture',clearContact,{capture:true,passive:true});
  window.addEventListener('blur',()=>{contacts.clear();stopAutoScroll()});
  scene?.addEventListener('pointerdown',stopAutoScroll,{capture:true,passive:true});
  scene?.addEventListener('wheel',stopAutoScroll,{passive:true});
  function destination(target,action){
   const v=scene.getBoundingClientRect(),r=target.getBoundingClientRect();
   const top=v.top+scene.clientTop, h=scene.clientHeight, margin=16;
   if(h<=0)return scene.scrollTop;
   // Keep the newly revealed item AND the next reveal action on screen.
   let bottom=r.bottom;
   if(action&&scene.contains(action)&&action.getClientRects().length){
    const q=action.getBoundingClientRect();
    if(q.bottom-r.top<=h-2*margin)bottom=Math.max(bottom,q.bottom);
   }
   const upper=r.top-top-margin;
   const lower=bottom-top-(h-Math.max(margin,Math.round(h*.18)));
   // Bring the action above the bottom edge even if the card alone is already visible.
   let delta=Math.max(0,lower);
   if(r.top<top+margin)delta=upper;
   else if(r.height>h-2*margin)delta=upper;
   else if(delta>upper)delta=Math.max(0,upper);
   return Math.max(0,Math.min(scene.scrollHeight-h,scene.scrollTop+delta));
  }
  window.LumeraRevealScroll=(target,action)=>{
   if(!scene||!target||!scene.contains(target)||contacts.size)return;
   stopAutoScroll();
   // Wait for layout and button-label changes before measuring.
   autoFrame=requestAnimationFrame(()=>{autoFrame=requestAnimationFrame(()=>{
    autoFrame=0;
    if(contacts.size||!target.isConnected||!scene.contains(target))return;
    const from=scene.scrollTop,to=destination(target,action);
    if(Math.abs(to-from)<1)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){scene.scrollTop=to;return;}
    const start=performance.now();
    function move(now){
     autoFrame=0;if(contacts.size||!target.isConnected||!scene.contains(target))return;
     const t=Math.max(0,Math.min(1,(now-start)/260));
     scene.scrollTop=from+(to-from)*(1-Math.pow(1-t,3));
     if(t<1)autoFrame=requestAnimationFrame(move);
     else scene.scrollTop=destination(target,action);
    }
    autoFrame=requestAnimationFrame(move);
   })});
  };
  window.LumeraCancelRevealScroll=stopAutoScroll;

  const selection=()=>window.getSelection?.();
  const isEditable=node=>!!(node?.nodeType===1?node:node?.parentElement)?.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])');
  function clearSelection(force=false){
   const sel=selection();if(!sel||sel.isCollapsed||!sel.rangeCount||isEditable(document.activeElement)||isEditable(sel.anchorNode)||isEditable(sel.focusNode))return;
   const area=container||work;let overlaps=false;try{overlaps=!!area&&sel.getRangeAt(0).intersectsNode(area)}catch{}
   if(force||overlaps)sel.removeAllRanges();
  }
  const cancelSelection=e=>{if(!editable(e)&&e.cancelable){e.preventDefault();clearSelection(drawing())}};
  // Restrict selection and long-press handling to the lesson surface, not UI controls.
  for(const type of ['selectstart','dragstart','contextmenu'])work?.addEventListener(type,cancelSelection,{capture:true});
  if(ink){
   const shield=e=>{if(!drawing())return;if(e.cancelable)e.preventDefault();};
   // iPad Safari can initiate native selection from touch events after pointerdown.
   // No stopPropagation, no synthetic strokes, no document-wide touch interception.
   for(const type of ['touchstart','touchmove','touchend'])ink.addEventListener(type,shield,{passive:false});
   for(const type of ['selectstart','dragstart','contextmenu'])ink.addEventListener(type,cancelSelection,{capture:true});
   ink.addEventListener('pointerdown',()=>{if(drawing())clearSelection(true)},{capture:true});
   const syncInk=()=>{body.classList.toggle('ipad-ink-active',drawing());if(drawing())clearSelection(true)};
   new MutationObserver(syncInk).observe(ink,{attributes:true,attributeFilter:['class']});syncInk();
   document.addEventListener('selectionchange',()=>{if(drawing())clearSelection(true);else clearSelection(false)});
  }
  const original=$('fullscreenBtn')||$('full');
  const fullElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
  const active=()=>!!fullElement()||body.classList.contains('ipad-focus');
  const head=document.querySelector('.lum-head');
  let quick=null,busy=false,wanted=false,explicitExit=false;
  const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  const originalLabel=original?.textContent.trim()||'Full screen';
  function sync(){const native=!!fullElement();body.classList.toggle('ipad-native-full',native);if(native)body.classList.remove('ipad-focus');if(original){original.textContent=active()?'Exit full screen':originalLabel;original.setAttribute('aria-pressed',String(active()))}if(quick){quick.textContent=active()?'↙':'⛶';quick.title=active()?'Exit full screen':'Full screen';quick.setAttribute('aria-label',quick.title);quick.setAttribute('aria-pressed',String(active()))}}
  async function toggle(){
   if(busy)return;busy=true;
   try{
    if(active()){
     wanted=false;explicitExit=true;body.classList.remove('ipad-focus');
     if(fullElement()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document)}
    }else{
     wanted=true;explicitExit=false;clearSelection(true);
     // An installed PWA already has no Safari toolbar; avoid its native exit overlay.
     if(standalone()){body.classList.add('ipad-focus');return}
     const request=root.requestFullscreen||root.webkitRequestFullscreen;
     try{if(!request)throw Error('unsupported');await request.call(root);if(!fullElement()){await new Promise(r=>setTimeout(r,100));if(!fullElement()&&wanted)body.classList.add('ipad-focus')}}catch{if(wanted)body.classList.add('ipad-focus')}
    }
   }finally{busy=false;sync()}
  }
  function onFullscreenChange(){
   // Browser/OS may end native fullscreen. Do not request it again without a tap.
   if(!fullElement()&&wanted&&!explicitExit)body.classList.add('ipad-focus');
   sync();
  }
  if(original){
   // Dedicated button in the existing compact header, no extra overlapping exit overlay.
   if(head){quick=document.createElement('button');quick.id='ipadFullQuick';quick.type='button';head.append(quick);quick.addEventListener('click',toggle)}
   original.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();toggle()},{capture:true});
   document.addEventListener('keydown',e=>{if(editable(e)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.toLowerCase()==='f'){e.preventDefault();e.stopImmediatePropagation();toggle()}else if(e.key==='Escape'&&body.classList.contains('ipad-focus')){wanted=false;explicitExit=true;body.classList.remove('ipad-focus');sync()}},{capture:true});
   for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,onFullscreenChange);sync();
  }
  const magicButton=$('laserBtn')||document.querySelector('[data-tool=laser]');
  if(!ink||!container||!magicButton)return;
  magicButton.textContent='✦ Magic Pen';magicButton.title='Temporary glowing ink';magicButton.setAttribute('aria-label','Magic Pen');
  const layer=document.createElement('canvas');layer.id='magicInkCanvas';layer.setAttribute('aria-hidden','true');container.append(layer);
  const ctx=layer.getContext('2d');if(!ctx)return;
  let strokes=[],stroke=null,frame=0,timer=0;
  const isMagic=()=>magicButton.classList.contains('active');
  const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
  function size(){const r=ink.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}return r}
  const point=(e,r)=>[(e.clientX-r.left)/Math.max(1,r.width),(e.clientY-r.top)/Math.max(1,r.height)];
  function draw(s,alpha){const p=s.points;if(!p.length)return;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=s.color;ctx.lineWidth=s.width*layer.width/Math.max(1,layer.clientWidth);ctx.shadowColor=s.color;ctx.shadowBlur=ctx.lineWidth*1.1;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(p[0][0]*layer.width,p[0][1]*layer.height);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0]*layer.width,p[i][1]*layer.height);if(p.length===1)ctx.lineTo(p[0][0]*layer.width+.1,p[0][1]*layer.height+.1);ctx.stroke();ctx.restore()}
  function render(now){frame=0;clearTimeout(timer);timer=0;strokes=strokes.filter(s=>!s.end||now-s.end<3000);if(!strokes.length){layer.style.display='none';return}layer.style.display='block';size();ctx.clearRect(0,0,layer.width,layer.height);let fade=false,next=Infinity;for(const s of strokes){const age=s.end?now-s.end:0;draw(s,age<=2000?1:Math.max(0,1-(age-2000)/1000));if(s.end){if(age>=2000)fade=true;else next=Math.min(next,2000-age)}}if(fade)request();else if(next!==Infinity)timer=setTimeout(request,Math.max(1,next))}
  function request(){if(!frame)frame=requestAnimationFrame(render)}
  function clear(){stroke=null;strokes=[];if(frame)cancelAnimationFrame(frame);if(timer)clearTimeout(timer);frame=timer=0;ctx.clearRect(0,0,layer.width,layer.height);layer.style.display='none'}
  // Only the original ink canvas sees Magic Pen pointer interception; all other pen modes are untouched.
  ink.addEventListener('pointerdown',e=>{if(!isMagic())return;stop(e);if(stroke||(e.pointerType==='mouse'&&e.button!==0))return;let r=size();stroke={id:e.pointerId,points:[point(e,r)],color:$('penColor')?.value||'#ff5878',width:Math.max(3,Number($('penWidth')?.value)||4),end:0};strokes.push(stroke);try{ink.setPointerCapture(e.pointerId)}catch{}request()},{capture:true,passive:false});
  ink.addEventListener('pointermove',e=>{if(!isMagic()&&stroke?.id!==e.pointerId)return;stop(e);if(stroke?.id!==e.pointerId)return;const r=ink.getBoundingClientRect();let events=e.getCoalescedEvents?.();if(!events?.length)events=[e];for(const s of events)stroke.points.push(point(s,r));request()},{capture:true,passive:false});
  function finish(e){if(stroke?.id!==e.pointerId)return;stop(e);if(e.type==='pointerup')stroke.points.push(point(e,ink.getBoundingClientRect()));stroke.end=performance.now();stroke=null;try{if(ink.hasPointerCapture(e.pointerId))ink.releasePointerCapture(e.pointerId)}catch{}request()}
  for(const type of ['pointerup','pointercancel','lostpointercapture'])ink.addEventListener(type,finish,{capture:true,passive:false});
  const toolbar=$('toolbar');toolbar?.addEventListener('click',e=>{const b=e.target.closest?.('.colour-dot');if(b&&isMagic()&&$('penColor')&&b.dataset.color){stop(e);$('penColor').value=b.dataset.color}},true);
  document.addEventListener('click',e=>{if(e.target.closest?.('#prevBtn,#nextBtn,#topicList button,#blankBtn,#restoreBtn,#clearBtn'))clear()},true);
  if($('sceneNumber'))new MutationObserver(clear).observe($('sceneNumber'),{childList:true,characterData:true,subtree:true});
  addEventListener('resize',()=>{if(strokes.length)request()});addEventListener('blur',()=>{if(stroke){stroke.end=performance.now();stroke=null;request()}});
 });
})();
