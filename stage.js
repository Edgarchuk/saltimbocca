'use strict';
// All face layers use the same registration as the original 768 × 1376 portrait.
// Move the entire portrait, never the individual eyes or glasses.
const actors={token:'amina',corridor:'nastya',mandarin:'amina',lunch:'adelina',landing:'kamila',vestibule:'bella',
  bench:'amina',neighbor:'kamila',buffet:'adelina',congratulate:'amina',key:'kamila',halfTruth:'kamila'};
const outdoor=new Set(['poster','snow','adate','ddate','stop','ndate','bella','friends','platform']);
const lectureFaces={start:['','happy','happy','',''],slippers:['happy','happy'],rules:['','','shy'],plan:['happy']};
function pose(id,i){
  const s=scenes[id];
  if(s?.art==='lecture')return ['lecture',lectureFaces[id]?.[i]||''];
  return [actors[id]||'',s?.lines[i]?.[2]||''];
}
function layer(src,cls){
  const img=new Image();img.className=cls;img.alt='';img.src=src;
  return img;
}
function refreshMotion(){
  main.classList.toggle('still',!data.motion);
  $('#flakes').hidden=!data.snow||!outdoor.has($('#picture').dataset.art);
}
function paint(art,id='',i=0){
  const box=$('#picture'),[actor,mood]=pose(id,i);
  const sceneKey=art+':'+actor;
  box.dataset.art=art;
  refreshMotion();
  if(box.dataset.key===sceneKey){
    box.dataset.mood=mood;
    if(box.firstElementChild?.dataset.key===sceneKey)box.firstElementChild.dataset.mood=mood;
    return;
  }
  box.dataset.key=sceneKey;box.dataset.mood=mood;
  const set=document.createElement('div');set.className='set';set.dataset.key=sceneKey;
  const base=layer('art/'+art+'.webp','location');
  const ready=[base];
  if(actor!=='lecture')set.append(base);
  if(actor){
    const figure=document.createElement('div');figure.className='figure';figure.dataset.actor=actor;
    const body=actor==='lecture'?base:layer('cast/'+actor+'.webp','body');
    if(actor!=='lecture')ready.push(body);
    figure.append(body);
    for(const face of ['happy','shy','blink'])figure.append(layer(`cast/${actor}-${face}.webp`,face));
    set.append(figure);
  }
  // Wait for the new backdrop and figure together; a fast tap may change the mood meanwhile.
  Promise.allSettled(ready.map(img=>img.decode())).then(()=>{
    if(box.dataset.key!==sceneKey)return;
    set.dataset.mood=box.dataset.mood;
    box.replaceChildren(set);
  });
}
