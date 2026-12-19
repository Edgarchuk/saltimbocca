'use strict';
const $=q=>document.querySelector(q);
const main=$('main'), page=$('#page'), modal=$('dialog'), panel=$('#panel'), music=$('audio');
const paths={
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
// 0.5.3 keeps the 0.5.2 step indices. This is the trail format, not the app version.
const data={script:52,trail:[],slots:[null,null,null],photos:[],ends:[],music:false,snow:true,motion:true,effects:null};
let playing=false,canSave=true;
function validTrail(t){return Array.isArray(t)&&t.length>0&&t.every(entry=>{
  if(!Array.isArray(entry))return false;
  const [id,i]=entry,s=scenes[id];
  return s?.lines&&Number.isInteger(i)&&i>=0&&(i<s.lines.length||(i===s.lines.length&&!!endings[id]));
})}
try{
  const saved=JSON.parse(localStorage.getItem(key));
  data.trail=importTrail(saved?.trail,saved?.script)||[];
  data.slots=data.slots.map((_,n)=>importTrail(saved?.slots?.[n],saved?.script));
  data.photos=Object.keys(album).filter(k=>saved?.photos?.includes(k));
  data.ends=Object.keys(endings).filter(k=>saved?.ends?.includes(k));
  data.music=saved?.music===true;data.snow=saved?.snow!==false;
  data.motion=saved?.motion!==false;
  if(typeof saved?.effects==='boolean')data.effects=saved.effects;
}catch{canSave=false}
const photoCount=Object.keys(album).length;
const secretEnds=new Set(['shift','recording','eveningOff']);
const visibleEnds=()=>Object.keys(endings).filter(id=>!secretEnds.has(id)||data.ends.includes(id));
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
$('#music').onclick=()=>{data.music=!data.music;setSound(true);save()};
$('#menu').innerHTML=icon('menu');$('#menu').onclick=menu;
document.addEventListener('visibilitychange',()=>setSound());
function render(){
  main.classList.toggle('reading',playing);
  if(!playing){
    paint(frame('',0));score('');
    $('#when').innerHTML=`${icon('pin')} Уфа`;
    page.innerHTML=`<div class="home"><div class="kicker">Эпизод 01</div><h1>Сальтимбокка</h1>
    <svg class="flourish" viewBox="0 0 295 30" aria-hidden="true"><path d="M4 23 Q95 2 225 10 Q240 12 249 19 C232 0 253 -1 255 12 C265 -7 278 0 250 23 Q269 13 291 15"/></svg>
    <p class="subtitle">Три тысячи вопросов</p>
    ${button('play',(current()?'Продолжить':'Начать историю')+icon('arrow'),'primary')}
    <div class="row">${button('album',icon('album')+'Альбом <span class="count">'+data.photos.length+'/'+photoCount+'</span>')}${button(current()?'restart':'info',current()?icon('repeat')+'Заново':icon('book')+'Об игре')}</div></div>`;
  }else renderStory();
  page.scrollTop=0;save();
}
function renderStory(){
  const [id,i]=current(),s=scenes[id],state=flags();
  const shot=frame(id,i);
  paint(shot);score(id);remember(data.photos,shot.art);
  $('#when').innerHTML=`<button class="round" data-action="phone" aria-label="Телефон Амира и календарь">${icon('phone')}</button><button class="date" data-action="calendar"><span>${s.date}<small>${s.place}</small></span></button>`;
  if(i===s.lines.length){
    remember(data.ends,id);
    page.innerHTML=`<div class="ending"><div class="kicker">${secretEnds.has(id)?'Секретный финал':'Финал · '+data.ends.length+' из '+visibleEnds().length}</div><h1>${endings[id]}</h1>${button('extra',icon('book')+'История Амины','primary')}${button('rewind',icon('repeat')+'К развилке')}${button('album',icon('album')+'Альбом')}${button('home','На главный экран','plain')}</div>`;
    return;
  }
  const [who,line,,mode]=s.lines[i];
  const choices=i===s.lines.length-1&&Array.isArray(s.next);
  const picker=id==='inbox'||id==='saturday';
  const options=choices?`<div class="choice">${picker?contacts(s):s.next.map(([label],idx)=>button('pick'+idx,label+icon('right'),'opt')).join('')}</div>`:'';
  const channel=threadName(s,state,i);
  const jump=channel?'<button class="latest" data-action="latest" hidden>К новым ↓</button>':'';
  const foot=`<div class="foot">${data.trail.length>1?button('back',icon('back')+'Назад','plain'):''}${jump}${choices?'<span>Выбор за тобой</span>':button('next',(i===s.lines.length-1&&s.extra?'К финалу':endings[id]&&i===s.lines.length-1?'Финал':'Дальше')+icon('arrow'),'next')}</div>`;
  const text=resolve(line,state);
  if(channel)renderChat(channel,options,foot,resolve(mode,state)==='thought'?text:'');
  else{
    const thought=resolve(mode,state)==='thought';
    page.innerHTML=`<div class="story" aria-live="polite"><h1 data-name="${who}">${who}${thought?'<small>про себя</small>':''}</h1><p>${thought?'<em>'+text+'</em>':text}</p>${options}${foot}</div>`;
  }
  if(choices&&picker)page.querySelector('.story').classList.add('inbox',id);
  const dest=i===s.lines.length-1?s.next:null;
  const preload=Array.isArray(dest)?dest.map(a=>a[1]):[dest];
  if(shots[id]?.some(([start])=>start===i+2))preloadShot(id,i+1);
  for(const target of preload){const next=resolve(target,state);if(scenes[next])preloadShot(next)}
}
function step(index){
  const [id,i]=current(),s=scenes[id];
  if(i>=s.lines.length)return;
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
  render();
  if(current()&&current()[0]!==id)effect(current()[0]);
}
function show(title,html){
  panel.innerHTML=`<div class="paneltop"><h2 id="title">${title}</h2><button class="round" aria-label="Закрыть" data-action="close">${icon('close')}</button></div>`+html;
  if(!modal.open)modal.showModal();
  else panel.querySelector('.round').focus({preventScroll:true});
  modal.scrollTop=0;
}
function menu(){show('Меню',(playing?button('phone',icon('phone')+'Телефон и календарь')+button('choices',icon('repeat')+'Мои решения'):'')+(current()||data.slots.some(Boolean)?button('slots','Сохранения'):'')+button('album',icon('album')+'Альбом и финалы')+button('settings','Звук и движение')+button('info','Об игре')+(playing?button('home','На главный экран'):'')+(current()?button('restart','Начать заново'):'')+`<span class="quiet">${canSave?'Прогресс сохраняется в этом браузере.':'Сохранение недоступно. Не закрывай вкладку.'}</span>`)}
// Rebuild the choices from the active slot only. Older saves can skip scenes
// added later: if the target has changed, show the place rather than guess.
function decisions(){
  const state={},list=[];
  data.trail.forEach(([id,line],index)=>{
    visit(state,data.trail[index]);
    const s=scenes[id],nextId=data.trail[index+1]?.[0];
    if(!nextId||!Array.isArray(s.next)||line!==s.lines.length-1)return;
    const selected=data.trail[index+1][2];
    const match=s.next.filter(([,to],j)=>(selected===undefined||selected===j)&&resolve(to,state)===nextId);
    list.push({index,date:s.date,place:s.place,label:match.length===1?match[0][0]:'Вернуться к выбору'});
  });
  return list.reverse();
}
function choiceLog(){
  const rows=decisions().map(({index,date,place,label})=>button('review:'+index,
    `<span><small>${date} · ${place}</small>${label}</span>${icon('right')}`,'decision')).join('');
  show('Мои решения',rows||'<p>Здесь появятся твои решения. К каждому можно будет вернуться.</p>');
}
function revisit(action,index){
  const decision=decisions().find(item=>item.index===index);
  if(!decision)return choiceLog();
  if(action==='review'){
    show('Изменить решение?',`<p>${decision.date} · ${decision.place}</p><p>Все ходы после этого выбора отменятся. Слоты, иллюстрации и финалы сохранятся.</p>`+
      button('choices','Отмена')+button('jump:'+index,'Вернуться к выбору','primary'));
    panel.querySelector('[data-action=choices]').focus();return;
  }
  data.trail=data.trail.slice(0,index+1);modal.close();render();
  page.querySelector('.choice button').focus();
}
function gallery(){
  const pics=Object.entries(album).map(([id,title])=>data.photos.includes(id)?button('view:'+id,`<img src="art/${id}.webp" alt="${title}">`,'thumb'):`<button disabled class="thumb" aria-label="Снимок не открыт">${icon('lock')}</button>`).join('');
  const ends=visibleEnds().map((id,i)=>data.ends.includes(id)?`<div class="unlocked">${icon('heart')}${endings[id]}</div>`:`<div class="unlocked locked">${icon('lock')}Финал ${i+1}</div>`).join('');
  show(`Альбом · ${data.photos.length}/${photoCount}`,`<div class="grid">${pics}</div><h3>Финалы · ${data.ends.length}/${visibleEnds().length}</h3>${ends}`);
}
function act(a){
  if(a==='menu')return menu();
  if(a==='choices')return choiceLog();
  if(/^(review|jump):\d+$/.test(a)){
    const [action,index]=a.split(':');return revisit(action,Number(index));
  }
  if(a==='slots')return slots();
  if(a==='latest')return latest();
  if(a==='phone')return phone();
  if(a==='calendar')return calendar();
  if(a.startsWith('thread:'))return thread(a.slice(7));
  if(/^(store|storeNow|load|restore):[012]$/.test(a))return slotAction(a.split(':')[0],Number(a.at(-1)));
  if(a==='settings')return soundMenu();
  if(['snow','motion','track','effects'].includes(a)){
    if(a==='track'){data.music=!data.music;setSound(true)}
    else if(a==='effects'){data.effects=!effectsOn();setSound(true);if(data.effects)effect('night')}
    else {data[a]=!data[a];refreshMotion()}
    save();soundMenu();panel.querySelector('[data-action='+a+']').focus({preventScroll:true});return;
  }
  if(a==='album')return gallery();
  if(a.startsWith('view:')){const id=a.slice(5);return show(album[id],`<img class="full" src="art/${id}.webp" alt="${album[id]}">`+button('album','Назад в альбом'))}
  if(a==='info')return show('Сальтимбокка · 0.5.3','<p>Уфа, декабрь. Ты — Амир, студент третьего курса Башмеда. До олимпиады неделя. С кем её провести и что рассказать друзьям, решать тебе.</p><p>Касайся иллюстрации, чтобы читать дальше. В переписке листай сообщения пальцем и нажимай «Дальше». Курсивом выделены мысли Амира, они остаются при нём. В моменты выбора нажми на свой ответ. Кнопка «Назад» отменяет ход. Коснись даты, чтобы увидеть планы, или телефона, чтобы перечитать переписку. В субботу вечером можно написать кому-нибудь или остаться дома. От предыдущих встреч и твоих поступков зависит, кто захочет увидеться снова. В меню есть три слота сохранения. Через «Мои решения» можно вернуться к любому сделанному выбору.</p><p>По первому тому ранобэ Амицу Кавусаро «Почему моя обычная студенческая жизнь превратилась в Сальтимбокку?». «Приоритеты» — финал по книге. Свидания и остальные финалы — альтернативные события. После любого финала можно прочитать короткую историю Амины «Когда ты в меня веришь».</p><p>Иллюстрации на основе обложки тома · Nano Banana 2. Оригинальная музыка: «Декабрь в Затоне», «Большая перемена», «Под гирляндами», «Сто вопросов».</p>'+button('close','Понятно','primary'));
  if(a==='restart')return show('Сначала?',`<p>Текущее прохождение сбросится. Иллюстрации и финалы останутся в альбоме.</p>${button('new','Начать заново','primary')}${button('close','Отмена')}`);
  modal.close();
  if(a==='close')return;
  if(a==='home')playing=false;
  if(a==='play'||a==='new'){playing=true;if(a==='new'||!current())data.trail=[['start',0]];setSound(true)}
  if(a==='extra'&&current()&&endings[current()[0]])data.trail.push(['aigul',0]);
  if(a==='next')return step();
  if(a.startsWith('pick'))return step(Number(a.at(-1)));
  if(a==='back'&&data.trail.length>1)data.trail.pop();
  if(a==='rewind'){
    while(data.trail.length>1){data.trail.pop();const [id,i]=current();if(Array.isArray(scenes[id].next)&&i===scenes[id].lines.length-1)break}
  }
  render();
}
// A horizontal drag may still synthesize a click, even in a vertical scroller.
let press,dragged=false;
document.addEventListener('pointerdown',e=>{press=e;dragged=false});
function trackDrag(e){
  if(press?.pointerId===e.pointerId&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)>9)dragged=true;
}
document.addEventListener('pointermove',trackDrag);
document.addEventListener('pointerup',e=>{trackDrag(e);press=null});
document.addEventListener('pointercancel',()=>{press=null;dragged=true});
document.addEventListener('click',e=>{
  if(e.detail&&dragged)return;
  const b=e.target.closest('button');if(b){if(b.dataset.action)act(b.dataset.action);return}
  if(!modal.open&&playing&&!e.target.closest('header,.liveChat')&&$('.next'))step();
});
document.addEventListener('keydown',e=>{
  if(modal.open||!playing||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.key==='ArrowLeft')act('back');
  if(e.key==='ArrowRight'&&$('.next'))act('next');
  if(e.key==='Escape')menu();
});
$('#music').innerHTML=icon(data.music?'music':'mute');$('#music').setAttribute('aria-pressed',String(data.music));render();
