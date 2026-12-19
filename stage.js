'use strict';
// Snow is scenery: never put it in front of a portrait or a finished illustration.
const outdoor=new Set(['glassStop','homeLights','shiftGate','snow','backGate','quay','rink']);
const castNames={
  Амина:'amina',Аделина:'adelina',Настя:'nastya',Камила:'kamila',Белла:'bella',Эдгар:'edgar',Лиза:'liza',
  Милана:'milana',Гузель:'guzel',Комендантша:'warden','Зоя Павловна':'zoya',Гардеробщица:'zoya',
  Замдекана:'dean',Охранник:'cadet',Ординатор:'resident',Олег:'oleg',Кассир:'cashier','Дядя Миша':'misha'
};
// First line of each shot (1-based), left-to-right cast, optional location.
// A cutaway with no cast uses the original illustration unless specified.
const shots={
  satPlan:[[1,'','noon']],revise:[[1,'','noon']],apology:[[1,'','noon']],
  tree:[[1,'','noon']],reserve:[[1,'','noon']],club:[[1,'','noon']],
  corridor:[[1,'nastya']],mandarin:[[1,'amina']],lunch:[[1,'adelina']],landing:[[1,'kamila']],
  vestibule:[[1,'bella']],neighbor:[[1,'kamila']],buffet:[[1,'','teaRoom'],[2,'adelina','teaRoom']],key:[[1,'kamila']],
  twoMinutes:[[1,''],[3,'warden zoya'],[11,'']],token:[[1,'amina kamila']],
  lastDesk:[[1,'liza edgar nastya'],[5,'adelina amina'],[11,'dean'],[15,'kamila']],
  assembly:[[1,'milana','campus'],[4,'liza edgar amina','campus'],[9,''],[13,'nastya','campus']],
  bench:[[1,'amina adelina kamila']],
  tin:[[1,'','lastRow'],[2,'liza edgar','lastRow'],[6,'adelina amina nastya','lastRow'],[9,'edgar liza','lastRow'],[11,''],[13,'kamila','lastRow'],[14,''],[17,'edgar liza','lastRow']],
  mission:[[1,'adelina nastya liza'],[8,'kamila nastya edgar']],soloAlarm:[[1,'edgar']],
  toStop:[[1,'','backGate'],[2,'kamilaCoat aminaCoat','backGate'],[16,'kamilaCoat aminaCoat adelinaCoat','backGate']],
  movie:[[1,'liza'],[4,'liza oleg'],[16,'liza']],checkpoint:[[1,'cadet','cloaks'],[3,'']],
  rivals:[[1,'bella']],missing:[[1,'guzel'],[5,'']],arrivals:[[1,'edgar amina adelina']],
  exam:[[1,'nastya','campus'],[3,'']],four:[[1,''],[4,'resident','campus'],[6,'']],
  own:[[1,'kamila']],admit:[[1,'nastya']],
  seven:[[1,'amina liza nastya','teaRoom'],[7,'amina kamila edgar','teaRoom'],[10,'liza nastya','teaRoom']],
  unwrap:[[1,'','landingArch'],[2,'nastya edgar liza','landingArch'],[6,''],[9,'nastya edgar liza','landingArch'],[13,''],[15,'kamila','landingArch'],[16,''],[18,'amina edgar','landingArch']],
  results:[[1,''],[6,'amina kamila','campus'],[10,'']],
  congratulate:[[1,'kamila amina nastya'],[5,'liza amina'],[7,'edgar adelina amina']],
  halfTruth:[[1,'kamila liza'],[6,'nastya amina']],together:[[1,'nastya kamila edgar']],
  aWalk:[[1,'aminaCoat']],dWalk:[[1,'adelinaCoat']],tea:[[1,'adelinaCoat']],
  margin:[[1,''],[9,'cashier','shop'],[10,'']],piano:[[1,'zoya','cloaks'],[4,'']],
  sideB:[[1,''],[5,'zoya','wings'],[8,'','wings'],[9,'']],cinema:[[1,''],[5,'misha','cinemaHall'],[7,'']]
};
function frame(id,i){
  const scene=scenes[id];
  if(!scene)return {art:'poster',cast:[],speaker:''};
  const shot=shots[id]?.findLast(([start])=>start<=i+1);
  const art=shot?.[2]||scene.art;
  const cast=art==='lecture'?['lecture']:shot?.[1]?shot[1].split(' '):[];
  const who=scene.lines[i]?.[0];
  const speaker=cast.find(actor=>(actor==='lecture'?'nastya':actor.replace(/Coat$/,''))===castNames[who])||'';
  return {art,cast,speaker};
}
function refreshMotion(){
  main.classList.toggle('still',!data.motion);
  $('#flakes').hidden=!data.snow||!outdoor.has($('#picture .set')?.dataset.art);
}
// Two whole paintings changed under their 0.5.3 filenames.
const bodyURL=actor=>'cast/'+actor+'.webp'+(['amina','aminaCoat'].includes(actor)?'?v=60b':'');
function seat(n,count){return (50+(n-(count-1)/2)*(count===2?43:32))+'%'}
function direct(set,speaker){
  for(const el of set.querySelectorAll('.figure')){
    el.classList.toggle('listening',!!speaker&&el.dataset.actor!==speaker);
  }
}
let pending;
async function paint({art,cast,speaker}){
  const box=$('#picture'),key=art+':'+cast.join(' ');
  box.dataset.art=art;box.dataset.key=key;
  refreshMotion();
  if(pending?.key===key){pending.speaker=speaker;return}
  pending=null;
  if(box.firstElementChild.dataset.key===key)return direct(box.firstElementChild,speaker);

  // Build offstage. A rapid turn can supersede a decode, never expose a
  // half-built group, blend faces, or steal the next line's speaker.
  const ticket=pending={key,speaker};
  const set=document.createElement('div');set.className='set';
  Object.assign(set.dataset,{art,key,count:cast.length});
  const base=new Image();base.className='location';base.alt='';base.src='art/'+art+'.webp';
  if(art!=='lecture')set.append(base);
  cast.forEach((actor,n)=>{
    const el=document.createElement('div');el.className='figure';el.dataset.actor=actor;
    el.classList.toggle('turned',actor==='amina'&&cast.length>1&&n===cast.length-1);
    el.style.setProperty('--seat',seat(n,cast.length));
    const image=actor==='lecture'?base:new Image();
    if(image!==base){image.alt='';image.src=bodyURL(actor)}
    el.append(image);set.append(el);
  });
  const images=[...set.querySelectorAll('img')];
  await Promise.allSettled(images.map(img=>img.decode()));
  if(ticket!==pending)return;
  pending=null;
  if(images.some(img=>!img.naturalWidth))return;
  direct(set,ticket.speaker);
  if(art==='lecture')set.append($('#flakes'));
  else base.after($('#flakes'));
  box.replaceChildren(set);
  refreshMotion();
}
function preloadShot(id,i=0){
  const {art,cast}=frame(id,i);
  if(art!==$('#picture').dataset.art)new Image().src='art/'+art+'.webp';
  for(const actor of cast)if(actor!=='lecture')new Image().src=bodyURL(actor);
}
