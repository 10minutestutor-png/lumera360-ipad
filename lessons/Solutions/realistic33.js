// V34: independently composited photographic apparatus and continuous motion.
const originalBench33=bench21;
bench21=function(){
 const k=motion21?motion21.k:-1,t=motion21?clamp21(motion21.t/durations21[k]):1;
 const lift=k===0?ease21((t-.12)/.22)*(1-ease21((t-.78)/.22)):0;
 const open=n>0?1:k===0?ease21(t/.15):0;
 const water=n>=1?1:k===0?ease21((t-.34)/.42):0;
 const y=348-130*water, bx=207+165*lift,by=94+8*lift, angle=100*lift;
 const jarOpen=n>=2?1:k===1?ease21(t/.18):0;
 const img=(name,transform='')=>`<image href="${name}34.png" width="800" height="450" transform="${transform}"/>`;
 let s=`<defs><clipPath id="cup34"><path d="M342 125H521V342Q432 362 342 342Z"/></clipPath><linearGradient id="liquid34" x2="0" y2="1"><stop stop-color="#c9edff" stop-opacity=".12"/><stop offset="1" stop-color="#85c9e7" stop-opacity=".48"/></linearGradient></defs><image href="clean35.jpg" width="800" height="450"/>`;
 s+=`<image href="beaker35.png" width="800" height="450"/><image href="jar35.png" width="800" height="450"/>`;
 s+=img('bottle',`translate(${bx} ${by}) rotate(${angle}) translate(-207 -94)`)+img('cap',`translate(${-80*open} ${260*open})`)+img('jarcap',`translate(${54*jarOpen} ${210*jarOpen})`);
 if(water)s+=`<g clip-path="url(#cup34)"><path d="M342 ${y}Q432 ${y+10} 521 ${y}V355H342Z" fill="url(#liquid34)"/><ellipse cx="432" cy="${y}" rx="88" ry="7" fill="#d4efff" fill-opacity=".35" stroke="#d4efff" stroke-opacity=".7"/></g>`;
 if(k===0&&t>.34&&t<.76)s+=`<path d="M${bx} ${by} Q${bx+75} ${by+8} 420 ${y}" fill="none" stroke="#d9f6ff" stroke-opacity=".8" stroke-width="7" stroke-linecap="round"/>`;
 let scoop=k===1?ease21((t-.18)/.22)*(1-ease21((t-.8)/.2)):0;
 s+=img('spoon',`translate(${100*scoop} ${-265*scoop}) rotate(${-8*scoop} 400 380)`);
 if(n===2||k===1||k===2){let d=k===2?ease21(t):0;for(let j=0;j<32;j++){let f=k===1?clamp21((t-.43-j*.005)/.25):1;if(!f)continue;s+=`<rect x="${mix21(432,355+j*31%150,f)}" y="${mix21(140,340-j%4*3,f)-d*(j%8)*10}" width="3" height="3" fill="#fff" opacity="${1-d}"/>`;}}
 if(k===2){let a=Math.sin(t*30)*10;s+=`<g transform="translate(432 100) rotate(${a})"><path d="M0 0V235" stroke="#e0f4ff" stroke-opacity=".65" stroke-width="7" stroke-linecap="round"/></g><ellipse cx="432" cy="${y}" rx="${55+Math.sin(t*30)*12}" ry="7" fill="none" stroke="#e3f5ff" opacity=".6"/>`;}
 s+=`<rect y="405" width="800" height="45" fill="#071422" opacity=".85"/>`+txt(400,434,['Empty beaker','Water · solvent','Salt crystals + water','Salt solution · homogeneous mixture'][n],19);
 [[125,55,165,300,0],[565,120,150,235,1],[320,355,230,45,2]].forEach(([x,y,w,h,j])=>{if(j===n&&!motion21)s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" data-action="${j}" role="button" tabindex="0" aria-label="${experiments[0][j]}" style="cursor:pointer"/>`;});
 $('visual').innerHTML=s;$('visual').setAttribute('viewBox','0 0 800 450');$('visual').style.width='100%';$('visual').style.setProperty('max-width','none','important');$('visual').style.setProperty('height','clamp(260px,48vh,540px)','important');$('visual').style.maxWidth='none';$('visual').style.maxHeight='none';$('status').textContent=motion21?'IN PROGRESS':n===3?'✓ EXPERIMENT COMPLETE':`STEP ${n} / 3`;
 $('visual').querySelectorAll('[data-action]').forEach(g=>{g.onclick=()=>$('actions').children[+g.dataset.action].click();g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}});
};
const render34=render;render=function(){if(i!==0||micro){['width','maxWidth','height','maxHeight'].forEach(p=>$('visual').style[p]='')}render34()};
