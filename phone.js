'use strict';
const portraits={Настя:'ndate',Камила:'kamila',Эдгар:'friends',Белла:'bella',Амина:'stop',Аделина:'stop2'};
const avatar=name=>!Object.hasOwn(portraits,name)?`<span aria-hidden="true" class="avatar initial">${name[0]}</span>`:`<img class="avatar" src="avatars/${portraits[name]}.webp" alt="">`;
const threadName=(s,state,i)=>typeof s.thread==='function'?s.thread(state,i):s.thread;
function bubble({who,text}){
  return `<div class="bubble ${who==='Амир'?'me':''}"><b>${who}</b>${text}</div>`;
}
// Resolve each line at its own position, not with the flags at the end of the run.
// A thought may be on screen between messages but is never part of a thread.
function conversations(){
  const threads=new Map(),state={};
  function append(name,who,text,date){
    const messages=threads.get(name)||[];
    messages.push({who,text,date});
    threads.delete(name);threads.set(name,messages);
  }
  for(const [index,entry] of data.trail.entries()){
    // Only explicitly sent answers, and only after leaving the choice.
    const [prev,lineIndex]=data.trail[index-1]||[],prior=scenes[prev];
    if(prior?.sendChoice&&entry[2]!==undefined&&lineIndex===prior.lines.length-1){
      const choice=entry[2];
      const answer=prior.sendChoice===true?prior.next[choice]?.[0].slice(1,-1):prior.sendChoice[choice];
      if(answer)append(threadName(prior,state,lineIndex),'Амир',answer,prior.date);
    }
    visit(state,entry);
    const [id,i]=entry,s=scenes[id],name=threadName(s,state,i);
    const line=s.lines[i];
    if(!line)continue; // ending card
    const mail=resolve(line.mail,state);
    if(!mail&&!name)continue;
    const [recipient,...messages]=mail||[name,...linesAtStep(line)];
    for(const [who,text,,mode] of messages){
      if(who==='Амир'&&resolve(mode,state)!=='message')continue;
      append(recipient,who==='Она'?recipient:who,resolve(text,state),s.date);
    }
  }
  return threads;
}
function transcript(messages){
  let date='';
  return messages.map(m=>{
    const day=m.date!==date?`<small>${m.date}</small>`:'';
    date=m.date;
    return day+bubble(m);
  }).join('');
}
function reviewing(feed){return feed.scrollHeight-feed.clientHeight-feed.scrollTop>6}
// Rotation, a loaded font or a change in text size can reflow all the bubbles
// before the browser delivers resize/scroll. That is not a swipe into history.
function feedSize(feed){return [feed.clientWidth,feed.clientHeight,feed.scrollHeight].join(':')}
function pinnedBeforeReflow(feed){return feed.dataset.pinned==='true'&&feed.dataset.size!==feedSize(feed)}
function latest(){
  const feed=$('.feed');
  feed.scrollTop=feed.scrollHeight;
  feed.focus({preventScroll:true});
  feed.onscroll();
}
function renderChat(name,options,foot,aside){
  const old=$('.feed');
  const keep=old?.dataset.thread===name&&!pinnedBeforeReflow(old)&&reviewing(old);
  const offset=keep?old.scrollTop:0;
  const messages=conversations().get(name)||[];
  const thought=aside?`<div class="thought"><em>${aside}</em></div>`:'';
  page.innerHTML=`<div class="chat liveChat"><span class="chatTitle">${name}</span>
    <div class="feed" tabindex="0" data-thread="${name}" aria-label="Переписка: ${name}" role="log">
      <div class="chat stream">${transcript(messages)}${thought}</div>
    </div>${options}${foot}</div>`;
  const feed=$('.feed'),jumpButton=$('.latest');
  feed.onscroll=()=>{
    if(pinnedBeforeReflow(feed))feed.scrollTop=feed.scrollHeight;
    jumpButton.hidden=!reviewing(feed);
    feed.dataset.pinned=String(jumpButton.hidden);
    feed.dataset.size=feedSize(feed);
  };
  feed.scrollTop=keep?offset:feed.scrollHeight;
  feed.onscroll();
}
function reflowFeed(){document.querySelector('.feed')?.onscroll()}
window.addEventListener('resize',reflowFeed);
document.fonts.addEventListener('loadingdone',reflowFeed);
function phone(){
  const [id,i]=current(), s=scenes[id];
  const list=[...conversations()].reverse().map(([name,msgs])=>{
    const last=msgs.at(-1);
    return button('thread:'+name,`${avatar(name)}<span>${name}<small>${last.who==='Амир'?'Вы: ':last.who!==name?last.who+': ':''}${last.text}</small></span>${icon('right')}`,'contact');
  }).join('');
  const compose=(id==='inbox'||id==='saturday')&&i===s.lines.length-1;
  show('Телефон Амира',button('calendar',icon('calendar')+s.date+' · Календарь','ghost')+
    `<h3>Переписки</h3>${list||'<p>Здесь появятся сообщения из истории.</p>'}`+
    (compose?`<h3>Написать первым</h3>${contacts(s)}`:''));
}
function contacts(s){return s.next.map(([name],i)=>button('pick'+i,(name==='Остаться дома'?icon('book'):avatar(name))+name+icon('right'),'contact')).join('')}
function thread(name){
  const messages=conversations().get(name);
  if(!messages)return phone();
  show(name,`<div class="chat log" role="region" aria-labelledby="title" tabindex="0">${transcript(messages)}</div>`+button('phone',icon('back')+'Переписки'));
  const log=panel.querySelector('.log');
  log.scrollTop=log.scrollHeight;
}
function calendar(){
  const [id]=current(),today=parseInt(scenes[id].date,10), f=flags();
  const finished=scene=>data.trail.some(([key,line])=>key===scene&&line===scenes[scene].lines.length-1);
  const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс','Пн'];
  const agenda=['Объявление олимпиады',f.mandarin?'Обед в столовой · свободный вечер':'Свободный вечер',finished('print')?'Копицентр с Настей':finished('cake')?'Кофейня с Камилой':finished('duo')?'Прогулка с Эдгаром':'После пар',
    'Вечер дома','Остановка в Затоне',f.meet?'Библиотека с Аделиной':f.ride?'Выходной':'Планы на выходные',f.workshop?'Общий разбор':f.cheatSheet?'Шпаргалка для своих':f.breakTime?'Перерыв с друзьями':'Накануне теста',f.wakeCall||f.dawn?'Подъём · 06:47, тест · 08:45':'Олимпиада · 08:45'];
  const plans=finished('tree')?'Ёлочный базар с Настей':finished('reserve')?'Кофейня с Камилой':finished('club')?'Клуб с Эдгаром':finished('honest')?'Каток с Аделиной':'';
  const r=outing(f);
  if(r&&finished(r.invite))agenda[5]+='<small>'+r.name+' · '+r.place+'</small>';
  if(f.stayIn)agenda[5]+='<small>Вечер дома</small>';
  if(finished('admit'))agenda.push([16,'Ср','Пересдача · 08:45']);
  if(finished('results'))agenda.push([21,'Пн','Практический этап · 08:45']);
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
