'use strict';
const outdoor=new Set(['poster','snow','adate','ddate','stop','ndate','bella','friends','platform','quay','rink']);
const lectureFaces={start:['','happy','happy','',''],slippers:['happy','happy'],rules:['','','shy'],plan:['happy']};
const animated=new Set(['lecture','amina','adelina','nastya','kamila','bella']);
const castNames={
  Амина:'amina',Аделина:'adelina',Настя:'nastya',Камила:'kamila',Белла:'bella',Эдгар:'edgar',Лиза:'liza',
  Милана:'milana',Гузель:'guzel',Комендантша:'warden','Зоя Павловна':'zoya',Гардеробщица:'zoya',
  Замдекана:'dean',Охранник:'cadet',Ординатор:'resident',Олег:'oleg',Кассир:'cashier','Дядя Миша':'misha'
};
// First line of each shot (1-based), left-to-right cast, optional location.
// A cutaway with no cast uses the original illustration unless specified.
const shots={
  corridor:[[1,'nastya']],mandarin:[[1,'amina']],lunch:[[1,'adelina']],landing:[[1,'kamila']],
  vestibule:[[1,'bella']],neighbor:[[1,'kamila']],buffet:[[1,'adelina']],key:[[1,'kamila']],
  twoMinutes:[[1,''],[3,'warden zoya'],[11,'']],token:[[1,'amina kamila']],
  lastDesk:[[1,'liza edgar nastya'],[5,'adelina amina'],[11,'dean'],[15,'kamila']],
  assembly:[[1,'milana','campus'],[4,'liza edgar amina','campus'],[9,''],[13,'nastya','campus']],
  bench:[[1,'amina adelina kamila']],
  tin:[[1,''],[2,'liza edgar','campus'],[6,'adelina amina nastya','campus'],[9,'edgar liza','campus'],[11,''],[13,'kamila','campus'],[14,''],[17,'edgar liza','campus']],
  mission:[[1,'adelina nastya liza'],[8,'kamila nastya edgar']],soloAlarm:[[1,'edgar']],
  toStop:[[1,'kamilaCoat aminaCoat'],[16,'kamilaCoat aminaCoat adelinaCoat']],
  movie:[[1,'liza'],[4,'liza oleg'],[16,'liza']],checkpoint:[[1,'cadet','cloaks'],[3,'']],
  rivals:[[1,'bella']],missing:[[1,'guzel'],[5,'']],arrivals:[[1,'edgar amina adelina']],
  exam:[[1,'nastya','campus'],[3,'']],four:[[1,''],[4,'resident','campus'],[6,'']],
  own:[[1,'kamila']],admit:[[1,'nastya']],
  seven:[[1,'amina liza nastya'],[7,'amina kamila edgar'],[10,'liza nastya']],
  unwrap:[[1,''],[2,'nastya edgar liza','campus'],[6,''],[9,'nastya edgar liza','campus'],[13,''],[15,'kamila','campus'],[16,''],[18,'amina edgar','campus']],
  results:[[1,''],[6,'amina kamila','campus'],[10,'']],
  congratulate:[[1,'kamila amina nastya'],[5,'liza amina'],[7,'edgar adelina amina']],
  halfTruth:[[1,'kamila liza'],[6,'nastya amina']],together:[[1,'nastya kamila edgar']],
  aWalk:[[1,'aminaCoat']],dWalk:[[1,'adelinaCoat']],tea:[[1,'adelinaCoat']],
  margin:[[1,''],[9,'cashier','shop'],[10,'']],piano:[[1,'zoya','cloaks'],[4,'']],
  sideB:[[1,''],[5,'zoya','hall'],[8,'']],cinema:[[1,''],[5,'misha','cinemaHall'],[7,'']]
};
function frame(id,i){
  const scene=scenes[id];
  if(!scene)return {art:'poster',cast:[],speaker:'',mood:''};
  const shot=shots[id]?.findLast(([start])=>start<=i+1);
  const art=shot?.[2]||scene.art;
  if(art==='lecture')return {art,cast:['lecture'],speaker:'lecture',mood:lectureFaces[id]?.[i]||''};
  const cast=shot?.[1]?shot[1].split(' '):[];
  const [name,,emotion]=scene.lines[i]||[];
  const speaker=cast.find(actor=>actor===castNames[name]||actor===castNames[name]+'Coat')||'';
  return {art,cast,speaker,mood:emotion||''};
}
function layer(src,cls){
  const img=new Image();img.className=cls;img.alt='';img.src=src;
  return img;
}
function refreshMotion(){
  main.classList.toggle('still',!data.motion);
  $('#flakes').hidden=!data.snow||!outdoor.has($('#picture').dataset.art);
}
function focusCast(set,{speaker,mood}){
  for(const figure of set.querySelectorAll('.figure')){
    const active=figure.dataset.actor===speaker;
    figure.classList.toggle('listening',!!speaker&&!active);
    figure.dataset.mood=active?mood:'';
  }
}
let pendingSet;
function paint({art,cast,speaker,mood}){
  const box=$('#picture'),key=art+':'+cast.join(' ');
  const state={speaker,mood};
  box.dataset.art=art;box.dataset.key=key;refreshMotion();
  const visible=box.firstElementChild;
  if(visible?.dataset.key===key){pendingSet=null;focusCast(visible,state);return}
  if(pendingSet?.dataset.key===key){focusCast(pendingSet,state);return}
  const set=document.createElement('div');set.className='set';set.dataset.key=key;
  set.dataset.count=cast.length;
  if(visible?.dataset.art===art)set.classList.add('same-location');
  set.dataset.art=art;pendingSet=set;
  const base=layer('art/'+art+'.webp','location');
  const ready=[base];
  if(art!=='lecture')set.append(base);
  cast.forEach((actor,n)=>{
    const figure=document.createElement('div');figure.className='figure';figure.dataset.actor=actor;
    const body=actor==='lecture'?base:layer('cast/'+actor+'.webp','body');
    if(actor!=='lecture')ready.push(body);
    figure.append(body);
    if(animated.has(actor)){
      for(const face of ['happy','shy','blink'])figure.append(layer(`cast/${actor}-${face}.webp`,face));
    }
    if(cast.length>1){
      figure.style.setProperty('--seat',`${50+(n-(cast.length-1)/2)*(cast.length===2?43:32)}%`);
      figure.style.setProperty('--delay',`${-1.6*n}s`);
    }
    set.append(figure);
  });
  focusCast(set,state);
  // Decode the entire shot before replacing the visible one, even when skipping or rewinding.
  Promise.allSettled(ready.map(img=>img.decode())).then(()=>{
    if(pendingSet!==set)return;
    pendingSet=null;box.replaceChildren(set);
  });
}
function preloadShot(id,i=0){
  const {art,cast}=frame(id,i);
  if(art!==$('#picture').dataset.art)new Image().src=`art/${art}.webp`;
  for(const actor of cast)if(actor!=='lecture')new Image().src=`cast/${actor}.webp`;
}
