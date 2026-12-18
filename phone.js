'use strict';
const portraits={Настя:'ndate',Камила:'kamila',Эдгар:'friends',Белла:'bella',Амина:'stop',Аделина:'stop2'};
const avatar=name=>!Object.hasOwn(portraits,name)?`<span aria-hidden="true" class="avatar initial">${name[0]}</span>`:`<img class="avatar" src="avatars/${portraits[name]}.webp" alt="">`;
// Only these lines are actual messages. Amir's narration is never sent.
const outgoing={print:'Настя',cake:'Камила',duo:'Эдгар',checkIn:'Белла',tree:'Настя',reserve:'Камила',club:'Эдгар',publicFile:'Белла',split:'Милана',trust:'Белла',comeClean:'Белла'};
function contact(id,who){return scenes[id].thread||(who==='Амир'?outgoing[id]:who)}
function bubble(id,who,line){
  if(!contact(id,who))return `<div class="thought">${line}</div>`;
  return `<div class="bubble ${who==='Амир'?'me':''}"><b>${who}</b>${line}</div>`;
}
function conversations(){
  const threads=new Map(), state={};
  for(const [id,i] of data.trail){
    state[id]=true;
    const scene=scenes[id];
    if(!scene.place.startsWith('Сообщения'))continue;
    const [who,line]=scene.lines[i], name=contact(id,who);
    if(!name)continue;
    const messages=threads.get(name)||[];
    messages.push({who,text:resolve(line,state),date:scene.date,id});
    threads.delete(name);threads.set(name,messages);
  }
  return threads;
}
function phone(){
  const [id,i]=current(), s=scenes[id];
  const list=[...conversations()].reverse().map(([name,msgs])=>{
    const last=msgs.at(-1);
    return button('thread:'+name,`${avatar(name)}<span>${name}<small>${last.who==='Амир'?'Вы: ':name===squad?last.who+': ':''}${last.text}</small></span>${icon('right')}`,'contact');
  }).join('');
  const compose=(id==='inbox'||id==='saturday')&&i===s.lines.length-1;
  show('Телефон Амира',button('calendar',icon('calendar')+s.date+' · Календарь','ghost')+
    `<h3>Переписки</h3>${list||'<p>Здесь появятся сообщения из истории.</p>'}`+
    (compose?`<h3>Написать первым</h3>${contacts(s)}`:''));
}
function contacts(s){return s.next.map(([name],i)=>button('pick'+i,(name==='Остаться дома'?icon('book'):avatar(name))+name+icon('right'),'contact')).join('')}
function thread(name){
  let date='';
  const messages=conversations().get(name).map(m=>{
    const day=m.date!==date?`<small>${m.date}</small>`:'';
    date=m.date;
    return day+bubble(m.id,m.who,m.text);
  });
  show(name,`<div class="chat log">${messages.join('')}</div>`+button('phone',icon('back')+'Переписки'));
}
function calendar(){
  const [id]=current(),today=parseInt(scenes[id].date,10), f=flags();
  const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс','Пн'];
  const agenda=['Объявление олимпиады',f.mandarin?'Обед в столовой · свободный вечер':'Свободный вечер',f.print?'Копицентр с Настей':f.cake?'Кофейня с Камилой':f.duo?'Прогулка с Эдгаром':'После пар',
    'Вечер дома','Остановка в Затоне',f.meet?'Библиотека с Аделиной':f.ride?'Выходной':'Планы на выходные',f.workshop?'Общий разбор':f.cheatSheet?'Шпаргалка для своих':f.breakTime?'Перерыв с друзьями':'Накануне теста',f.mission?'Подъём · 06:47, тест · 08:45':'Олимпиада · 08:45'];
  const plans=f.tree?'Ёлочный базар с Настей':f.reserve?'Кофейня с Камилой':f.club?'Клуб с Эдгаром':f.honest?'Каток с Аделиной':'';
  const r=outing(f);
  if(r)agenda[5]+='<small>'+r.name+' · '+r.place+'</small>';
  if(f.stayIn)agenda[5]+='<small>Вечер дома</small>';
  if(f.admit)agenda.push([16,'Ср','Пересдача · 08:45']);
  if(f.results)agenda.push([21,'Пн','Практический этап · 08:45']);
  if(r&&(f[r.date]||promises.some(p=>f['cancel_'+p.flag])))agenda[7]+='<small>Свидание · '+r.name+'</small>';
  else if(plans&&!f.halfTruth&&!f.lie&&(!r||changedPlan(f)||!(f.declineDate||f.rainCheck)))agenda[7]+=`<small>${plans}${f.shift?' · перенесено':''}</small>`;
  const rows=agenda.map((item,i)=>{
    const [day,weekday,label]=Array.isArray(item)?item:[i+7,days[i],item];
    return `<li ${day===today?'aria-current="date"':''}><b>${weekday} ${day}</b><span>${label}</span></li>`;
  }).join('');
  show('Декабрь',`<ol class="agenda">${rows}</ol>`+button('phone',icon('back')+'Переписки'));
}

// Snapshots own their history; the album and preferences belong to the player.
function slots(note=''){
  const rows=[0,1,2].map(n=>{
    const trail=data.slots[n], end=trail?.at(-1);
    const s=end&&scenes[end[0]];
    const caption=s?`${s.date} · ${s.place}`:'Пусто';
    return `<section class="slot"><h3>Слот ${n+1}</h3><span>${caption}</span><div class="row">`+
      (current()?button('store:'+n,s?'Заменить':'Сохранить'):'')+(s?button('load:'+n,'Загрузить'):'')+'</div></section>';
  });
  show('Сохранения',`<span class="quiet" role="status">${note||'Автосохранение работает отдельно от слотов.'}</span>${rows.join('')}`);
}
function slotAction(action,n){
  const occupied=data.slots[n];
  if(action==='load'||(action==='store'&&occupied)){
    const loading=action==='load';
    show(`Слот ${n+1}`,`<p>${loading?'Текущий ход заменится сохранённым. Открытия в альбоме останутся.':'Заменить сохранение в этом слоте текущим ходом?'}</p>`+
      button('slots','Отмена')+button((loading?'restore:':'storeNow:')+n,loading?'Загрузить':'Заменить','primary'));
    return;
  }
  if(action==='restore'){
    data.trail=occupied.slice();playing=true;modal.close();render();setSound(true);
  }else{
    data.slots[n]=data.trail.slice();save();
    slots(canSave?`Слот ${n+1} сохранён.`:'Сохранение доступно только до закрытия страницы.');
  }
}
