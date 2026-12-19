'use strict';
const $=q=>document.querySelector(q);
const main=$('main'), page=$('#page'), modal=$('dialog'), panel=$('#panel');
const paths={
  play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14',skip:'M4 5v14l9-7ZM18 5v14',
  chats:'M21 11a9 8 0 0 1-9 8 11 11 0 0 1-4-.8L3 21l1.5-5.5A9 8 0 1 1 21 11M8 10h8M8 14h5',
  people:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21a8 7 0 0 1 16 0M18 5a4 4 0 0 1 0 7M19 15q3 1 3 5',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4M16 3v4',
  music:'M9 18V5l12-2v13M9 9l12-2M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0M21 16a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
  mute:'M9 18V7m3-2 9-2v13M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0M3 3l18 18',
  menu:'M4 6h16M4 12h16M4 18h11',close:'M6 6l12 12M6 18 18 6',back:'M14 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  arrow:'M4 12h16m-7-7 7 7-7 7',album:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M3 16l5-5 5 5 3-3 5 5M15 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  heart:'M12 21S2 15 2 8.5C2 3 9 1 12 6c3-5 10-3 10 2.5C22 15 12 21 12 21Z',lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 0 1 8 0v3',
  repeat:'M3 11a9 9 0 1 1 2 7M3 4v7h7', pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const button=(act,html,cls='ghost')=>`<button class="${cls}" data-action="${act}">${html}</button>`;
const key='salt.episode1.v1';
// 0.5.2 split a few messages into bursts. Keep the equivalent line (especially
// a pending choice) in both the active trail and older slot snapshots.
const splitLines={rollCall:{5:2},sundayChat:{6:3},cheatSheet:{4:1,6:3},breakTime:{2:1,7:2},attendance:{3:1},aTalk:{1:1},edition:{3:1}};
function importTrail(trail,version){
  if(!validTrail(trail))return null;
  if(version===52)return trail;
  const migrated=trail.flatMap(([id,i])=>{
    const added=splitLines[id]||{};
    let offset=0;
    for(const n of Object.keys(added))if(+n<i)offset+=added[n];
    return Array.from({length:1+(added[i]||0)},(_,j)=>[id,i+offset+j]);
  });
  return validTrail(migrated)?migrated:null;
}
// 0.6 keeps the 0.5.2 step indices. This is the trail format, not the app version.
const data={script:52,trail:[],slots:[null,null,null],photos:[],ends:[],music:false,snow:true,motion:true,effects:false,speed:'normal',tempo:'regular',read:[]};
let playing=false,canSave=true;
function validTrail(t){return Array.isArray(t)&&t.length>0&&t.every(entry=>{
  if(!Array.isArray(entry))return false;
  const [id,i]=entry,s=scenes[id];
  return s?.lines&&Number.isInteger(i)&&i>=0&&(i<s.lines.length||(i===s.lines.length&&!!endings[id]));
})}
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved)data.speed=Object.hasOwn(speeds,saved.speed)?saved.speed:'instant';
  if(Object.hasOwn(tempos,saved?.tempo))data.tempo=saved.tempo;
  if(Array.isArray(saved?.read))data.read=saved.read.filter(s=>typeof s==='string');
  data.trail=importTrail(saved?.trail,saved?.script)||[];
  data.slots=data.slots.map((_,n)=>importTrail(saved?.slots?.[n],saved?.script));
  data.photos=Object.keys(album).filter(k=>saved?.photos?.includes(k));
  data.ends=Object.keys(endings).filter(k=>saved?.ends?.includes(k));
  // Default only new players to music. An existing mute is a preference,
  // even when we cannot distinguish it from the old silent default.
  data.music=saved?.music!==false;data.snow=saved?.snow!==false;
  data.motion=saved?.motion!==false;
  data.effects=typeof saved?.effects==='boolean'?saved.effects:saved?.music===true;
}catch{canSave=false}
const seen=new Set(data.read);
const photoCount=Object.keys(album).length;
const secretEnds=new Set(['shift','recording','eveningOff','turnip','radioRoom']);
function visibleEnds(){
  const chapter=Math.max(scenes[current()?.[0]]?.episode||1,...data.ends.map(id=>scenes[id].episode||1));
  return Object.keys(endings).filter(id=>(scenes[id].episode||1)<=chapter&&(!secretEnds.has(id)||data.ends.includes(id)));
}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{canSave=false}}
const current=()=>data.trail.at(-1);
// Keep the chosen option when two answers lead to the same scene. Older
// snapshots have only the destination, so never guess which answer was given.
function visit(state,[id,,choice]){
  state[id]=true;
  if(id==='cat'&&choice===1)state.asFriends=true;
  if(id==='cat'&&choice===0)state.askedOut=true;
  if(id==='tea'&&choice===0)state.offeredHand=true;
  return state;
}
const flags=()=>data.trail.reduce(visit,{});
const resolve=(x,state)=>typeof x==='function'?x(state):x;
const remember=(list,item)=>{if(!list.includes(item))list.push(item)};
for(let i=0;i<38;i++){
  const snow=document.createElement('i');const r=1+Math.random()*3;
  snow.style.cssText=`width:${r}px;height:${r}px;left:${Math.random()*110}%;opacity:${Math.random()*.6+.22};animation-duration:${8+Math.random()*11}s;animation-delay:-${Math.random()*20}s`;
  $('#flakes').append(snow);
}
$('#music').onclick=()=>{
  // A restored preference is not a running audio context. The first tap
  // must start playback, not silently turn the preference off.
  data.music=!musicEngaged();
  setSound(true);save();
};
$('#menu').innerHTML=icon('menu');$('#menu').onclick=menu;
document.addEventListener('visibilitychange',()=>setSound());
window.addEventListener('pagehide',()=>{if(master){master.gain.value=0;fxContext.suspend().catch(()=>{})}});
window.addEventListener('pageshow',()=>setSound());
const flourish='<svg class="flourish" viewBox="0 0 295 30" aria-hidden="true"><path d="M4 23 Q95 2 225 10 Q240 12 249 19 C232 0 253 -1 255 12 C265 -7 278 0 250 23 Q269 13 291 15"/></svg>';
const weekdays=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
function render(mode=''){
  const focused=usingKeys&&page.contains(document.activeElement)?document.activeElement:null;
  pauseReader();reader={};
  main.classList.toggle('reading',playing);
  main.classList.remove('chapter','finale');
  if(!playing){
    paint(frame('',0));score('');
    $('#announcement').textContent='';
    $('#when').innerHTML=`${icon('pin')} Уфа · Декабрь`;
    const resume=current()&&scenes[current()[0]];
    const place=resume?`${resume.date} · ${current()[1]===resume.lines.length?'Финал':placeAt(current())}`:'7 декабря · Башмед · 09:00';
    page.innerHTML=`<div class="home"><div class="masthead"><h1>Сальтимбокка</h1>${flourish}
      <p class="subtitle">Три тысячи вопросов</p></div>
      <div class="coverActions"><div class="kicker">${resume?.episode===3?'Эпизод 03 · На минуту раньше':resume?.episode===2?'Эпизод 02 · Пятая строчка':'Эпизод 01'}</div>
      ${button('play',`<span>${resume?'Продолжить':'Начать историю'}<small>${place}</small></span>${icon('arrow')}`,'primary')}
      <div class="row">${button('album',icon('album')+'Альбом <span class="count">'+data.photos.length+'/'+photoCount+'</span>')}${resume?button('restart',icon('repeat')+'Новая игра'):button('info',icon('book')+'Об игре')}</div></div></div>`;
  }else renderStory(mode);
  page.scrollTop=0;
  if(focused&&!focused.isConnected)(page.querySelector('.next,.reveal:not([hidden]),.choice:not([inert]) button,.primary'))?.focus({preventScroll:true});
  save();
}
function renderStory(readMode){
  const [id,i]=current(),s=scenes[id],state=flags();
  const shot=frame(id,i);
  paint(shot);score(id);remember(data.photos,shot.art);
  const previous=data.trail.at(-2);
  const chapter=i===0&&(!previous||scenes[previous[0]].date!==s.date);
  main.classList.toggle('chapter',chapter);
  const day=chapter?`<strong>${weekdays[parseInt(s.date,10)%7]}${flourish}</strong>`:'';
  $('#when').innerHTML=`<button class="round" data-action="phone" aria-label="Телефон Амира">${icon('phone')}</button><button class="date" data-action="calendar"><span>${day}${s.date}<small>${placeAt(current())}</small></span></button><button class="round" id="inboxAlert" data-action="alerts"></button>`;
  updateNotice();markFreeTime();
  if(i===s.lines.length){
    remember(data.ends,id);
    main.classList.add('finale');
    $('#announcement').textContent='Финал. '+endings[id];
    page.innerHTML=`<div class="ending"><div class="kicker">${secretEnds.has(id)?'Секретный финал':'Финал · '+data.ends.length+' из '+visibleEnds().length}</div><h1>${endings[id]}</h1>${flourish}
      ${s.episode===3?button('keepsake',icon('heart')+'Мой декабрь','primary'):s.episode===2?button('holiday','На минуту раньше'+icon('arrow'),'primary'):button('nextWeek','Дальше · Пятая строчка'+icon('arrow'),'primary')}
      <div class="row">${s.episode?button('reading',icon('book')+'Чтение'):button('extra',icon('book')+'История Амины')}${button('album',icon('album')+'Альбом')}</div>
      <div class="row">${button('rewind','К развилке','plain')}${s.episode?'':button('reading','Чтение','plain')}${button('home','На главную','plain')}</div></div>`;
    return;
  }
  const [who,line,,mode]=s.lines[i];
  const choices=i===s.lines.length-1&&Array.isArray(s.next);
  const picker=id==='inbox'||id==='saturday';
  const options=choices?`<div class="choice" tabindex="-1">${picker?contacts(s):s.next.map(([label],idx)=>button('pick'+idx,label+icon('right'),'opt')).join('')}</div>`:'';
  const channel=threadName(s,state,i);
  const jump=channel?'<button class="latest" data-action="latest" hidden>К новым ↓</button>':'';
  const forward=choices?'<span class="prompt">Твой ход</span><button hidden class="reveal" data-action="reveal">Раскрыть</button>':button('next',(i===s.lines.length-1&&s.extra?'К финалу':endings[id]&&i===s.lines.length-1?'Финал':'Дальше')+icon('arrow'),'next');
  const foot=`<div class="foot">${data.trail.length>1?button('back',icon('back')+'Назад','plain'):''}${jump}${button('reading','','readTools')}${forward}</div>`;
  const text=resolve(line,state);
  if(channel)renderChat(channel,options,foot,resolve(mode,state)==='thought'?text:'');
  else{
    const thought=resolve(mode,state)==='thought';
    page.innerHTML=`<div class="story"><h1 data-name="${who}">${who}${thought?'<small>про себя</small>':''}</h1><p>${thought?'<em>'+text+'</em>':text}</p>${options}${foot}</div>`;
  }
  if(choices&&picker)page.querySelector('.story').classList.add('inbox',id);
  beginLine(passage(current(),state),!!spareSlot()||choices||(i===s.lines.length-1&&(endings[id]||s.extra)),readMode);
  const dest=i===s.lines.length-1?s.next:null;
  const preload=Array.isArray(dest)?dest.map(a=>a[1]):[dest];
  if(shots[id]?.some(([start])=>start===i+2))preloadShot(id,i+1);
  for(const target of preload){const next=resolve(target,state);if(scenes[next])preloadShot(next)}
}
function step(index,mode=''){
  const [id,i]=current(),s=scenes[id];
  if(i>=s.lines.length)return;
  if(reader.printing)return finishPrint();
  if(i===s.lines.length-1&&Array.isArray(s.next)&&!s.next[index])return;
  markRead();
  if(s.extra&&i===s.lines.length-1){
    while(data.trail.length&&scenes[current()[0]].extra)data.trail.pop();
    if(!current())playing=false;
  }else if(i+1<s.lines.length||!s.next)data.trail.push([id,i+1]);
  else{
    const to=Array.isArray(s.next)?s.next[index]?.[1]:s.next;
    if(!to)return;
    const entry=[resolve(to,flags()),0];
    if(Array.isArray(s.next))entry.push(index);
    data.trail.push(entry);
  }
  render(mode);
  if(index!=null)page.querySelector('.foot')?.classList.add('confirmed');
  if(current()&&mode!=='skip'){
    const [next,line]=current();
    if(next!==id)effect(next);
    if(scenes[next].episode===3)ringBell(next,line);
  }
}
// Navigation is synchronous. Only the newly inserted surface moves. Keep
// return positions within one visit, not across slot changes or rewinds.
const positions=new Map();
function dismiss(fade=false){
  if(!modal.open)return;
  finishTyping();
  modal.classList.toggle('instant',!fade);
  modal.close();
  // The top layer can still be painted during its short exit. Retire the
  // controls immediately; the next show() builds a fresh, focusable panel.
  panel.inert=true;
  for(const button of panel.querySelectorAll('[data-action]'))delete button.dataset.action;
}
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss(true)});
function show(title,html){
  pauseReader();finishTyping();
  const open=modal.open,old=panel.querySelector('.device,.log');
  const previous=panel.dataset.view;
  if(!open)positions.clear();
  else positions.set(previous,{top:(old||modal).scrollTop,action:document.activeElement.dataset.action});
  panel.inert=false;
  panel.innerHTML=`<div class="paneltop"><h2 id="title">${title}</h2><button class="round" aria-label="Закрыть" data-action="close">${icon('close')}</button></div>`+html;
  const surface=panel.querySelector('.device,.log');
  const view=panel.dataset.view=panel.querySelector('#title').firstChild.textContent+':'+(surface?.className||'');
  const saved=positions.get(view);
  if(!open){modal.classList.remove('instant');modal.showModal()}
  else{
    if(previous!==view){
      const back=surface?.classList.contains('wall')||old?.classList.contains('dm')&&!surface?.classList.contains('dm')||
        old?.querySelector('.journal .portrait,img.full')||(!surface&&saved);
      // Leave the close button and phone dock in place, even mid-transition.
      // Plain menus have no inner scroller; fade their new content as a unit.
      if(surface)surface.classList.add(back?'returning':'entering');
      else panel.querySelector('.paneltop').classList.add('swapped');
    }
    const origin=saved?.action&&[...panel.querySelectorAll('button')].find(b=>b.dataset.action===saved.action);
    (origin||panel.querySelector('.round')).focus({preventScroll:true});
  }
  (surface||modal).scrollTop=saved?.top||0;
}
function menu(){show('Меню',(playing?button('reading',icon('book')+'Чтение и история')+button('phone',icon('phone')+'Телефон и календарь')+button('choices',icon('repeat')+'Мои решения'):'')+(current()||data.slots.some(Boolean)?button('slots','Сохранения'):'')+button('album',icon('album')+'Альбом и финалы')+button('settings','Текст, звук и движение')+button('info','Об игре')+(playing?button('home','На главный экран'):'')+(current()?button('restart','Начать заново'):'')+`<span class="quiet">${canSave?'Прогресс сохраняется в этом браузере.':'Сохранение недоступно. Не закрывай вкладку.'}</span>`)}
// Rebuild the choices from the active slot only. Older saves can skip scenes
// added later: if the target has changed, show the place rather than guess.
function decisions(){
  const state={},list=[];
  data.trail.forEach(([id,line],index)=>{
    visit(state,data.trail[index]);
    const s=scenes[id],nextId=data.trail[index+1]?.[0];
    if(!nextId||!Array.isArray(s.next)||line!==s.lines.length-1)return;
    const selected=data.trail[index+1][2];
    const match=s.next.filter(([,to],j)=>(selected==null||selected===j)&&resolve(to,state)===nextId);
    list.push({index,date:s.date,place:s.place,label:match.length===1?match[0][0]:'Вернуться к выбору'});
  });
  return list.reverse();
}
// Side decisions can share a story step. The event offset lets a revisit
// cut that tuple just before the chosen action, including after a reload.
function allDecisions(){
  const list=decisions();
  for(const plan of spending().booked.values()){
    const {index,offset,label,cost,time}=plan;
    list.push({index,offset,plan:true,date:scenes[data.trail[index][0]].date,place:'Планы · '+time,label:label+' · '+planCost(cost)});
  }
  const verbs={write:'Написать',later:'Отложить ответ',reply:'Отправить фото'};
  data.trail.forEach(([id,,,events],index)=>{
    if(!Array.isArray(events))return;
    events.forEach((event,offset)=>{
      if(typeof event!=='string')return;
      const [verb,name]=event.split(':');
      if(!Object.hasOwn(verbs,verb)||!Object.hasOwn(letters,name))return;
      list.push({index,offset,date:scenes[id].date,place:'Телефон',label:verbs[verb]+' · '+name});
    });
  });
  return list.sort((a,b)=>b.index-a.index||(b.offset??Number.MAX_SAFE_INTEGER)-(a.offset??Number.MAX_SAFE_INTEGER));
}
function choiceLog(){
  const rows=allDecisions().map(({index,offset,date,place,label})=>button('review:'+index+(offset==null?'':':'+offset),
    `<span><small>${date} · ${place}</small>${label}</span>${icon('right')}`,'decision')).join('');
  show('Мои решения',rows||'<p>Здесь появятся твои решения. К каждому можно будет вернуться.</p>');
}
function revisit(action,index,offset){
  const decision=allDecisions().find(item=>item.index===index&&item.offset===offset);
  if(!decision)return choiceLog();
  if(action==='review'){
    show('Изменить решение?',`<p>${decision.date} · ${decision.place}</p><p>Все ходы после этого выбора отменятся. Слоты, иллюстрации и финалы сохранятся.</p>`+
      button('choices','Отмена')+button('jump:'+index+(offset==null?'':':'+offset),'Вернуться к выбору','primary'));
    panel.querySelector('[data-action=choices]').focus();return;
  }
  data.trail=data.trail.slice(0,index+1);
  if(offset!=null){
    const [id,i,choice,events]=current();
    data.trail[index]=offset?[id,i,choice,events.slice(0,offset)]:choice==null?[id,i]:[id,i,choice];
    dismiss();render();return decision.plan?calendar():chats();
  }
  dismiss();render();
  page.querySelector(reader.printing?'.reveal':'.choice button').focus();
}
function gallery(){
  const pics=Object.entries(album).map(([id,title])=>data.photos.includes(id)?button('view:'+id,`<img loading="lazy" src="art/${id}.webp" alt="${title}">`,'thumb'):`<span class="thumb lockedPhoto" aria-hidden="true">${icon('lock')}</span>`).join('');
  const visible=visibleEnds();
  const chapters=['Три тысячи вопросов','Пятая строчка','На минуту раньше'];
  const groups=chapters.map((name,n)=>{
    const ids=visible.filter(id=>(scenes[id].episode||1)===n+1);
    if(!ids.length)return '';
    const rows=ids.map((id,i)=>({id,number:i+1,open:data.ends.includes(id)}))
      .sort((a,b)=>Number(b.open)-Number(a.open))
      .map(({id,number,open})=>open?`<div class="unlocked">${icon('heart')}${endings[id]}</div>`:`<div class="unlocked locked">${icon('lock')}Финал ${number}</div>`).join('');
    return `<h3>${name}</h3>${rows}`;
  });
  show(`Альбом · ${data.photos.length}/${photoCount}`,`<div class="log collection" tabindex="0" role="region" aria-labelledby="title">
    <details><summary>Финалы · ${data.ends.length}/${visible.length}</summary>${groups.join('')}</details>
    <h3>Иллюстрации</h3><div class="grid">${pics}</div></div>`);
}
function albumPicture(id){
  const ids=Object.keys(album).filter(key=>data.photos.includes(key));
  const at=ids.indexOf(id);
  if(at<0)return;
  const arrows=ids.length>1;
  const nav=(dir,caption)=>arrows?`<button class="round" aria-label="${caption}" data-action="view:${ids[(at+dir+ids.length)%ids.length]}">${icon(dir===1?'arrow':'back')}</button>`:'';
  const focused=document.activeElement.closest('.albumNav')&&document.activeElement.getAttribute('aria-label');
  show(album[id],`<img class="full" src="art/${id}.webp" alt="${album[id]}"><div class="albumNav">${nav(-1,'Предыдущий рисунок')}${button('album','В альбом · '+(at+1)+'/'+ids.length)}${nav(1,'Следующий рисунок')}</div>`);
  if(focused)panel.querySelector(`.albumNav [aria-label="${focused}"]`)?.focus({preventScroll:true});
}
function act(a){
  if(a==='reading')return reader.mode?pauseReader():readingMenu();
  if(a==='history')return historyPanel();
  if(a==='art'||a==='returnArt')return cleanArt(a==='art');
  if(a==='auto'||a==='skip')return startMode(a);
  if(a==='reveal'||(a==='next'&&reader.printing))return finishPrint();
  if(a==='menu')return menu();
  if(a==='choices')return choiceLog();
  if(/^(review|jump):\d+(:\d+)?$/.test(a)){
    const [action,index,offset]=a.split(':');return revisit(action,Number(index),offset==null?undefined:Number(offset));
  }
  if(a==='slots')return slots();
  if(a==='latest')return latest();
  if(a==='phone')return phone();
  if(a==='calendar')return calendar();
  if(a==='alerts')return alerts();
  if(a.startsWith('app:'))return pocketAction(a);
  if(a.startsWith('thread:'))return thread(a.slice(7));
  if(/^(store|storeNow|load|restore):[012]$/.test(a))return slotAction(a.split(':')[0],Number(a.at(-1)));
  if(a==='settings')return soundMenu();
  if(['snow','motion','track','effects'].includes(a)){
    if(a==='track'){data.music=!data.music;setSound(true)}
    else if(a==='effects'){data.effects=!effectsOn();setSound(true);if(data.effects)effect('night')}
    else {data[a]=!data[a];refreshMotion()}
    save();soundMenu();panel.querySelector('[data-action='+a+']').focus();return;
  }
  if(a==='album')return gallery();
  if(a.startsWith('view:'))return albumPicture(a.slice(5));
  if(a==='keepsake')return keepsake();
  if(a==='info')return show('Сальтимбокка · 1.0','<p>Уфа, декабрь. Ты — Амир, студент третьего курса Башмеда. До олимпиады неделя. С кем её провести и что рассказать друзьям, решать тебе.</p><p>Чтобы послушать музыку на обложке, нажми «Включить музыку». Во время игры звук переключается кнопкой с нотой вверху.</p><p>Коснись иллюстрации, чтобы раскрыть реплику. Ещё раз — чтобы читать дальше. Внизу, в «Чтении», можно менять скорость, включать авточтение, перечитывать диалог и убирать интерфейс. В переписке листай сообщения пальцем и нажимай «Дальше». Курсивом выделены мысли Амира, они остаются при нём. В моменты выбора нажми на свой ответ. Кнопка «Назад» отменяет ход. Коснись даты, чтобы увидеть планы. Если под ней появилась надпись «Есть время», можно выбрать одно дело или просто читать дальше. У Амира 160 ₽ на мелочи. На учёбу и свидания их тратить не нужно. Нажми на телефон, чтобы открыть приложения, или на значок чата рядом с датой, чтобы прочитать новые сообщения. Во вторник и субботу загляни в «Чаты»: можно написать первым. Чтобы вернуться к ответу позже, нажми «Отложить». Время идёт только вместе с историей. В субботу вечером можно написать кому-нибудь или остаться дома. От предыдущих встреч и твоих поступков зависит, кто захочет увидеться снова. В меню есть три слота сохранения. Через «Мои решения» можно вернуться к любому сделанному выбору.</p><p>По первому тому ранобэ Амицу Кавусаро «Почему моя обычная студенческая жизнь превратилась в Сальтимбокку?». «Приоритеты» — финал по книге. Свидания и остальные финалы — альтернативные события. После любого финала первого эпизода можно прочитать короткую историю Амины «Когда ты в меня веришь» или перейти к «Пятой строчке». Второй эпизод и новогодняя глава «На минуту раньше» продолжают историю за пределами первого тома. После олимпиады нажми «На минуту раньше», чтобы встретить Новый год. Решения первой недели останутся с тобой.</p><p>Иллюстрации на основе обложки тома · Nano Banana 2. Оригинальная музыка: '+Object.values(tracks).map(name=>'«'+name+'»').join(', ')+'.</p>'+button('close','Понятно','primary'));
  if(a==='restart')return show('Новая игра?',`<p>Новая история заменит автосохранение. Сохрани этот ход в слоте, если хочешь к нему вернуться. Слоты, иллюстрации и финалы останутся.</p>${button('slots','Сохранить в слоте','primary')}${button('close','Отмена')}${button('new','Начать заново','plain')}`);
  if(a==='close')return dismiss(true);
  dismiss();
  if(a==='home')playing=false;
  if(a==='play'||a==='new'){playing=true;if(a==='new'||!current())data.trail=[['start',0]];score(current()[0]);setSound(true)}
  if(a==='holiday'&&current()){
    const [id,i]=current();
    if(!Object.hasOwn(secondEndings,id)||i!==scenes[id].lines.length)return;
    data.trail.push([holidayOpening(flags()),0]);
  }
  if((a==='extra'||a==='nextWeek')&&current()){
    const [id,i]=current();
    if(!volumeOne.includes(id)||i!==scenes[id].lines.length)return;
    data.trail.push([a==='extra'?'aigul':secondOpening(flags()),0]);
  }
  if(a==='next')return reader.mode?pauseReader():step();
  if(a.startsWith('pick'))return step(Number(a.at(-1)));
  if(a==='back'&&data.trail.length>1)data.trail.pop();
  if(a==='rewind'){
    while(data.trail.length>1){data.trail.pop();const [id,i]=current();if(Array.isArray(scenes[id].next)&&i===scenes[id].lines.length-1)break}
  }
  render();
}
// A horizontal drag may still synthesize a click, even in a vertical scroller.
let press,dragged=false,stopped=false,revealing,usingKeys=false;
document.addEventListener('change',e=>{
  const {name,value}=e.target;
  if(name==='speed'||name==='tempo'){pauseReader();data[name]=value;save()}
});
document.addEventListener('pointerdown',e=>{
  usingKeys=false;press=e;dragged=false;stopped=!!reader.mode&&!e.target.closest('header,[data-action=back]');
  revealing=reader.printing&&!e.target.closest('header,dialog,.readTools,[data-action=back],.latest')?reader:null;
  if(reader.mode)pauseReader();
});
function trackDrag(e){
  if(press?.pointerId===e.pointerId&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)>9)dragged=true;
}
document.addEventListener('pointermove',trackDrag);
document.addEventListener('pointerup',e=>{trackDrag(e);press=null});
document.addEventListener('pointercancel',()=>{press=null;dragged=true});
document.addEventListener('click',e=>{
  if(e.target.id==='dismissGuard'||modal.contains(e.target)!==modal.open)return;
  if(e.detail&&(dragged||stopped))return;
  // Printing can finish naturally between pointerdown and the synthesized click.
  if(e.detail&&revealing){if(revealing===reader)finishPrint();return}
  const b=e.composedPath().find(node=>node instanceof HTMLButtonElement);if(b){if(b.dataset.action)act(b.dataset.action);return}
  if(modal.open||!playing||e.target.closest('header'))return;
  if(reader.printing)return finishPrint();
  if(!e.target.closest('.liveChat')&&$('.next'))step();
});
document.addEventListener('keydown',e=>{
  usingKeys=true;
  if(modal.open||!playing||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.repeat){if(e.key==='Enter'||e.key===' ')e.preventDefault();return}
  if(main.classList.contains('clean')){
    if(e.code==='KeyI'||['Escape',' ','Enter'].includes(e.key)){e.preventDefault();cleanArt(false)}
    return;
  }
  if(reader.mode){
    pauseReader();
    if(['Escape',' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();return}
  }
  if(e.code==='KeyH')return historyPanel();
  if(e.code==='KeyI')return cleanArt(true);
  if(e.key==='ArrowLeft')act('back');
  if(e.key==='ArrowRight'||([' ','Enter'].includes(e.key)&&!e.target.closest('button,.feed'))){
    e.preventDefault();if(reader.printing)finishPrint();else if($('.next'))act('next');
  }
  if(e.key==='Escape'){e.preventDefault();menu()}
});
updateMusicButton();render();
