'use strict';
const $=q=>document.querySelector(q);
const main=$('main'), page=$('#page'), modal=$('dialog'), panel=$('#panel'), music=$('audio');
const paths={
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
let data={trail:[],photos:[],ends:[],music:false,snow:true};
let playing=false,canSave=true;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.trail?.every(([id,i])=>scenes[id]?.lines[i]||endings[id]))Object.assign(data,saved)}catch{canSave=false}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{canSave=false}}
const current=()=>data.trail.at(-1);
const flags=()=>Object.fromEntries(data.trail.map(([id])=>[id,true]));
const resolve=(x,state)=>typeof x==='function'?x(state):x;
const remember=(list,item)=>{if(!list.includes(item))list.push(item)};
function paint(art){
  const box=$('#picture');
  if(box.dataset.art!==art){
    box.dataset.art=art;
    const img=new Image();img.alt='';img.src=`art/${art}.webp`;
    img.onload=()=>{if(box.dataset.art===art)box.replaceChildren(img)};
  }
  $('#flakes').hidden=!data.snow||!['poster','snow','adate','ddate','stop'].includes(art);
}
for(let i=0;i<38;i++){
  const snow=document.createElement('i');const r=1+Math.random()*3;
  snow.style.cssText=`width:${r}px;height:${r}px;left:${Math.random()*110}%;opacity:${Math.random()*.6+.22};animation-duration:${8+Math.random()*11}s;animation-delay:-${Math.random()*20}s`;
  $('#flakes').append(snow);
}
function setSound(){
  $('#music').innerHTML=icon(data.music?'music':'mute');
  $('#music').setAttribute('aria-pressed',String(data.music));
  if(!data.music||document.hidden){music.pause();return}
  music.volume=.42;
  music.play().catch(e=>{if(e.name!=='AbortError'){data.music=false;setSound();save()}});
}
$('#music').onclick=()=>{data.music=!data.music;setSound();save()};
$('#menu').innerHTML=icon('menu');$('#menu').onclick=menu;
document.addEventListener('visibilitychange',setSound);
function render(){
  main.classList.toggle('reading',playing);
  if(!playing){
    paint('poster');
    $('#when').innerHTML=`${icon('pin')} Уфа`;
    page.innerHTML=`<div class="home"><div class="kicker">Эпизод 01</div><h1>Сальтимбокка</h1>
    <svg class="flourish" viewBox="0 0 295 30" aria-hidden="true"><path d="M4 23 Q95 2 225 10 Q240 12 249 19 C232 0 253 -1 255 12 C265 -7 278 0 250 23 Q269 13 291 15"/></svg>
    <p class="subtitle">Три тысячи вопросов</p>
    ${button('play',(current()?'Продолжить':'Начать историю')+icon('arrow'),'primary')}
    <div class="row">${button('album',icon('album')+'Альбом <span class="count">'+data.photos.length+'/9</span>')}${button(current()?'restart':'info',current()?icon('repeat')+'Заново':icon('book')+'Об игре')}</div></div>`;
  }else renderStory();
  page.scrollTop=0;save();
}
function renderStory(){
  const [id,i]=current(),s=scenes[id],state=flags();
  paint(s.art);remember(data.photos,s.art);
  $('#when').innerHTML=`<button class="round" data-action="home" aria-label="На главный экран">${icon('back')}</button><div>${s.date}<small>${s.place}</small></div>`;
  if(i===s.lines.length){
    remember(data.ends,id);
    page.innerHTML=`<div class="ending"><div class="kicker">Финал · ${data.ends.length} из 6</div><h1>${endings[id]}</h1>${button('rewind',icon('repeat')+'К развилке','primary')}${button('album',icon('album')+'Альбом')}${button('home','На главный экран','plain')}</div>`;
    return;
  }
  const [who,line]=s.lines[i];
  const choices=i===s.lines.length-1&&Array.isArray(s.next);
  const options=choices?`<div class="choice">${s.next.map(([label],idx)=>button('pick'+idx,label+icon('right'),'opt')).join('')}</div>`:'';
  const foot=`<div class="foot">${data.trail.length>1?button('back',icon('back')+'Назад','plain'):''}${choices?'<span>Выбор за тобой</span>':button('next',(endings[id]&&i===s.lines.length-1?'Финал':'Дальше')+icon('arrow'),'next')}</div>`;
  const text=resolve(line,state);
  if(s.place.startsWith('Сообщения')){
    const messages=s.lines.slice(Math.max(0,i-1),i+1).map(([n,t])=>`<div class="bubble ${n==='Амир'?'me':''}"><b>${n}</b>${resolve(t,state)}</div>`).join('');
    page.innerHTML=`<div class="chat" aria-live="polite">${messages}${options}${foot}</div>`;
  }else page.innerHTML=`<div class="story" aria-live="polite"><h1 data-name="${who}">${who}</h1><p>${text}</p>${options}${foot}</div>`;
  const dest=i===s.lines.length-1?s.next:null;
  const preload=Array.isArray(dest)?dest.map(a=>a[1]):[dest];
  for(const target of preload){const next=scenes[resolve(target,state)];if(next&&next.art!==s.art)new Image().src=`art/${next.art}.webp`}
}
function step(index){
  const [id,i]=current(),s=scenes[id];
  if(i>=s.lines.length)return;
  if(i+1<s.lines.length||!s.next)data.trail.push([id,i+1]);
  else{
    const to=Array.isArray(s.next)?s.next[index]?.[1]:s.next;
    if(!to)return;
    data.trail.push([resolve(to,flags()),0]);
  }
  render();
}
function show(title,html){
  panel.innerHTML=`<div class="paneltop"><h2 id="title">${title}</h2><button class="round" aria-label="Закрыть" data-action="close">${icon('close')}</button></div>`+html;
  if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function menu(){show('Меню',button('album',icon('album')+'Альбом и финалы')+button('snow',data.snow?'Выключить снег':'Включить снег')+button('info','Об игре')+(playing?button('home','На главный экран'):'')+(current()?button('restart','Начать заново'):'')+`<span class="quiet">${canSave?'Прогресс сохраняется в этом браузере.':'Сохранение недоступно. Не закрывай вкладку.'}</span>`)}
function gallery(){
  const pics=Object.entries(album).map(([id,title])=>data.photos.includes(id)?button('view:'+id,`<img src="art/${id}.webp" alt="${title}">`,'thumb'):`<button disabled class="thumb" aria-label="Снимок не открыт">${icon('lock')}</button>`).join('');
  const ends=Object.entries(endings).map(([id,title],i)=>data.ends.includes(id)?`<div class="unlocked">${icon('heart')}${title}</div>`:`<div class="unlocked locked">${icon('lock')}Финал ${i+1}</div>`).join('');
  show(`Альбом · ${data.photos.length}/9`,`<div class="grid">${pics}</div><h3>Финалы · ${data.ends.length}/6</h3>${ends}`);
}
function act(a){
  if(a==='menu')return menu();
  if(a==='snow'){data.snow=!data.snow;save();paint($('#picture').dataset.art);return menu()}
  if(a==='album')return gallery();
  if(a.startsWith('view:')){const id=a.slice(5);return show(album[id],`<img class="full" src="art/${id}.webp" alt="${album[id]}">`+button('album','Назад в альбом'))}
  if(a==='info')return show('Сальтимбокка','<p>Уфа, декабрь. Ты — Амир, студент третьего курса Башмеда. До олимпиады неделя. С кем её провести и что рассказать друзьям, решать тебе.</p><p>Касайся иллюстрации, чтобы читать дальше. В моменты выбора нажми на свой ответ. Кнопка «Назад» отменяет ход.</p><p>По первому тому ранобэ Амицу Кавусаро «Почему моя обычная студенческая жизнь превратилась в Сальтимбокку?». Свидания и финалы — альтернативные события.</p><p>Иллюстрации на основе обложки тома · Nano Banana 2. Музыка — «Декабрь в Затоне».</p>'+button('close','Понятно','primary'));
  if(a==='restart')return show('Сначала?',`<p>Текущее прохождение сбросится. Иллюстрации и финалы останутся в альбоме.</p>${button('new','Начать заново','primary')}${button('close','Отмена')}`);
  modal.close();
  if(a==='close')return;
  if(a==='home')playing=false;
  if(a==='play'||a==='new'){playing=true;if(a==='new'||!current())data.trail=[['start',0]];if(data.music)setSound()}
  if(a==='next')return step();
  if(a.startsWith('pick'))return step(Number(a.at(-1)));
  if(a==='back'&&data.trail.length>1)data.trail.pop();
  if(a==='rewind'){
    while(data.trail.length>1){data.trail.pop();const [id,i]=current();if(Array.isArray(scenes[id].next)&&i===scenes[id].lines.length-1)break}
  }
  render();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(b){if(b.dataset.action)act(b.dataset.action);return}
  if(!modal.open&&playing&&!e.target.closest('header')&&$('.next'))step();
});
document.addEventListener('keydown',e=>{
  if(modal.open||!playing||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.key==='ArrowLeft')act('back');
  if(e.key==='ArrowRight'&&$('.next'))act('next');
  if(e.key==='Escape')menu();
});
$('#music').innerHTML=icon(data.music?'music':'mute');$('#music').setAttribute('aria-pressed',String(data.music));render();
