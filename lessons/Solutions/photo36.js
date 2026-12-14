// Photographic context paired with the original live scientific model.
(()=>{
const svg=$('visual'), wrap=document.createElement('div');wrap.className='visual36';svg.before(wrap);
const figure=document.createElement('figure');figure.className='photo36';const image=document.createElement('img');const caption=document.createElement('figcaption');figure.append(image,caption);wrap.append(figure,svg);
const names=['','Brass, carbonated water and a gas sample','Oil and water','Salt crystals and a water molecule model','Brushes and solvent bottles','Dilute and concentrated coloured solutions','Digital balance and measured water','Undissolved crystals in a solution','Heating and cooling apparatus','Crystal growing on a suspended thread','Cold and warm water samples','Solubility graph and samples','Suspension and filtration apparatus','Light scattering comparison','Everyday colloid examples','Carbonated drink','Chapter revision materials'];
const old=load;load=function(){old();wrap.classList.toggle('paired36',i!==0);figure.hidden=i===0;if(i!==0){image.src='photo36/'+i+'.jpg';image.alt=names[i];caption.textContent=names[i]+' · illustrative laboratory image';}else image.removeAttribute('src');};
})();
