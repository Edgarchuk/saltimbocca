'use strict';
const apps=[['app:chats','chats','Чаты'],['app:photos','album','Галерея'],['calendar','calendar','Планы'],['app:friends','people','Друзья'],['app:study','book','Учёба'],['app:music','music','Музыка']];
const badge=n=>n?`<span class="unread" aria-label="Непрочитанных: ${n}">${n}</span>`:'';
let lastNotice=0,noticeLine;
function updateNotice(){
  const el=$('#inboxAlert');if(!el)return;
  const {count,latest,pending}=mailbox();
  el.innerHTML=(latest&&latest!==squad?avatar(latest):icon('chats'))+badge(count);
  if(count>lastNotice&&noticeLine&&noticeLine===data.trail.at(-2))el.querySelector('.unread')?.classList.add('delivered');
  lastNotice=count;noticeLine=current();
  el.classList.toggle('due',!count&&pending.length>0);
  el.setAttribute('aria-label',latest?`Открыть: ${latest}. Непрочитанных: ${count}`:pending.length?'Чаты · есть отложенный ответ':'Чаты');
}
function alerts(){
  const {latest}=mailbox();
  if(latest)thread(latest);else chats();
}
function phoneDate(){
  const entry=data.trail.findLast(([id])=>!scenes[id].extra)||current(),s=scenes[entry[0]];
  return {time:stamp(entry),date:s.date,weekday:weekdays[parseInt(s.date,10)-7]};
}
function device(title,html,back='phone',label='На экран телефона',kind=''){
  const {time,date}=phoneDate();
  const clock=kind==='wall'?'':`<small>${date} · ${time}</small>`;
  show(title+clock,`<div class="device ${kind}" tabindex="0" role="region" aria-labelledby="title">${html}</div>`+
    button(back,icon(back==='close'?'book':'back')+label,'dock'));
}
function contactList(box){
  const {threads,unread,pending}=box;
  const names=[...threads.keys()].reverse();
  const rank=name=>unread.has(name)?2:pending.includes(name)?1:0;
  names.sort((a,b)=>rank(b)-rank(a));
  return names.map(name=>{
    const msg=threads.get(name).at(-1);
    const prefix=msg.who==='Амир'?'Вы: ':msg.who!==name?msg.who+': ':'';
    const due=pending.includes(name)?'<small class="dueText">Ответить позже</small>':'';
    return button('thread:'+name,`${avatar(name)}<span>${name}<small>${prefix}${msg.text}</small>${due}</span>${badge(unread.get(name))||icon('right')}`,'contact');
  }).join('');
}
function compose(box){
  const [id,i]=current(),s=scenes[id],window=windowsOfTime[id];
  if(!window)return '';
  const options=window.names.filter(name=>!box.jobs.has(name)).map(name=>button('app:write:'+name,
    `${avatar(name)}<span>${name}<small>${letters[name].start}</small></span>${icon('arrow')}`,'contact outgoing')).join('');
  const picks=i===s.lines.length-1?`<h3>${id==='inbox'?'После пар · выбор в истории':'Сегодня вечером · выбор в истории'}</h3>${contacts(s)}`:'';
  return (options?`<h3>Написать первым</h3><small>Свободная минутка · касание отправит сообщение</small>${options}`:'')+picks;
}
function chats(writeFirst=false){
  const box=mailbox(),suggestions=compose(box);
  device('Чаты',(!writeFirst&&(box.pending.length||box.count)?contactList(box)+suggestions:suggestions+contactList(box))||'<p>Пока тихо. После пар загляну ещё раз.</p>');
}
function phone(){
  if(panel.querySelector('.playlist'))score(current()[0]);
  const box=mailbox(),{time,date,weekday}=phoneDate();
  const grid=apps.map(([a,k,title])=>button(a,`<span>${icon(k)}${k==='chats'?badge(box.count):''}</span>${title}`,'appIcon')).join('');
  const list=contactList(box);
  const canWrite=windowsOfTime[current()[0]]?.names.some(n=>!box.jobs.has(n));
  const free=spareSlot();
  const quick=free?button('calendar',(free.early?'Завтра':'Свободно')+' · '+free.time+icon('right'),'writeNow'):
    canWrite?button('app:writeNow','Написать первым'+icon('right'),'writeNow'):'';
  const widgets=box.count?'Непрочитанные':box.pending.length?'Ждут ответа':list?'Недавние чаты':'Сообщений пока нет';
  device('Телефон Амира',`<div class="face"><div class="clock"><strong>${time}</strong>${weekday}, ${date}<small>${icon('pin')} Уфа · Затон</small></div>
    <div class="souvenir"><img alt="" src="pocket/peel.webp">не забыть чай!</div></div>
    <div class="apps">${grid}</div><div class="widgets">${quick}<h3>${widgets}</h3>${list}${compose(box)}</div>`,'close','К чтению','wall');
}
// At most one deliberate send can own the typing indicator. Resizing,
// leaving the app or reducing motion must never leave a hidden reply.
let completePost;
function finishTyping(){completePost?.()}
function thread(name,typing=false){
  const box=mailbox(),messages=box.threads.get(name);
  const old=modal.open&&panel.querySelector('.dm');
  const offset=old&&old.dataset.name===name&&reviewing(old)?old.scrollTop:null;
  if(!messages)return chats();
  if(box.unread.has(name))recordPost('read:'+name);
  const job=box.jobs.get(name),pending=box.pending.includes(name);
  const actions=pending?`<div class="reply"><span>${job.window.photo} · ${job.window.until}</span>`+
    button('app:reply:'+name,'Отправить фото','sendPhoto')+(job.status==='waiting'?button('app:later:'+name,'Отложить','postpone'):'')+'</div>':'';
  const last=messages.at(-1);
  const heading=`${name}<small>${last.date} · ${last.time}</small>`;
  show(heading,`<div class="chat log dm" role="region" aria-labelledby="title" tabindex="0">${transcript(messages)}</div>`+
    actions+button('phone',icon('phone')+'Домой','dock')+`<div class="dmBack">${button('app:chats',icon('back')+'Чаты','dock')}</div>`);
  const log=panel.querySelector('.log');
  log.dataset.name=name;
  if(typing&&data.motion&&!reduced.matches){
    // Cosmetic pause only on a deliberate send, never on replay or restoration.
    const tail=Array.from(log.querySelectorAll('.bubble')).slice(last.text.startsWith('Стикер:')?-2:-1);
    const reply=panel.querySelector('.reply');
    if(reply){reply.inert=true;reply.style.visibility='hidden'}
    const label=document.createElement('span');label.setAttribute('role','status');label.className='typing';
    label.textContent=name+' печатает…';log.append(label);
    for(const bubble of tail)bubble.hidden=true;
    const timer=setTimeout(()=>completePost(true),610);
    completePost=animate=>{
      clearTimeout(timer);completePost=null;
      if(!log.isConnected)return;
      const pinned=!reviewing(log);
      if(reply){reply.inert=false;reply.style.visibility=''}
      label.remove();
      for(const bubble of tail){
        bubble.hidden=false;
        if(animate&&pinned)bubble.classList.add('incoming');
      }
      if(pinned)log.scrollTop=log.scrollHeight;
    };
  }
  log.scrollTop=offset??log.scrollHeight;
  log.dataset.latest=reviewing(log)?'no':'yes';
  log.onscroll=()=>{log.dataset.latest=reviewing(log)?'no':'yes'};
}
window.addEventListener('resize',()=>{
  const log=panel.querySelector('.dm');
  if(log?.dataset.latest==='yes')log.scrollTop=log.scrollHeight;
  const focus=document.activeElement;
  if(document.querySelector('dialog[open]')&&focus.matches('.device button'))focus.scrollIntoView({block:'nearest'});
});
function sendPost(kind,name){
  const box=mailbox(),job=box.jobs.get(name);
  if(kind==='write'){
    if(job||!windowsOfTime[current()[0]]?.names.includes(name))return chats();
  }else if(!box.pending.includes(name)||kind==='later'&&job.status==='later')return chats();
  recordPost(kind+':'+name);
  if(kind==='later')return chats();
  // If the current story is also a DM with this person, keep its feed in sync.
  const feed=page.querySelector('.feed');
  if(feed?.dataset.thread===name){
    const stream=feed.querySelector('.stream'),aside=stream.querySelector('.thought');
    const pinned=!reviewing(feed),top=feed.scrollTop;
    stream.innerHTML=transcript(conversations().get(name));
    if(aside)stream.append(aside);
    feed.scrollTop=pinned?feed.scrollHeight:top;feed.onscroll();
  }
  thread(name,true);
}
function calendar(){
  const book=notebook(),{summary,history}=weekPlans(book);
  device('Планы',summary+`<ol class="agenda">${agenda(book,!!summary)}</ol>`+history);
  if(summary)panel.querySelector('.device').scrollTop=0;
  else panel.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
function photographs(){
  const pics=new Map();
  for(const [id,i] of data.trail){
    if(elsewhere.has(id))continue;
    const {art}=frame(id,i);
    if(album[art])pics.set('art/'+art,scenes[id].date+' · '+scenes[id].place);
  }
  const sent=new Map();
  for(const messages of conversations().values())for(const {text} of messages){
    if(text.startsWith('Фото:')&&attachments[text])sent.set('pocket/'+attachments[text],text.slice(6));
  }
  return {sent,pics};
}
function photos(src){
  const {sent,pics}=photographs();
  const title=sent.get(src)||pics.get(src);
  if(title)return device('Снимок',`<img class="full" src="${src}.webp" alt="${title}"><p>${title}</p>`,'app:photos','В галерею');
  const grid=map=>`<div class="grid">`+[...map].reverse().map(([k,text])=>button('app:photo:'+k,`<img src="${k}.webp" alt="${text}">`,'thumb')).join('')+'</div>';
  device('Галерея',(sent.size?'<h3>Из чатов</h3>'+grid(sent):'')+'<h3>Моя неделя</h3>'+grid(pics));
}
function friends(name){
  const people=diary(),person=people.get(name);
  if(!person)return device('Друзья','<h3>Мой дневник</h3>'+[...people].sort(([a],[b])=>Number(!!letters[b])-Number(!!letters[a])).map(([n,p])=>button('app:friend:'+n,
    `${avatar(n)}<span>${n}<small>${p.where}</small></span>${icon('right')}`,'contact')).join(''));
  const {note,where,quote,words,echo}=person;
  const book=notebook();
  const memories=[...spending().booked.values()].filter(item=>item.name===name&&book.done(item.after));
  const line=conversations().get(name)?.at(-1);
  device(name,`<div class="journal"><div class="portrait">${avatar(name)}<p>${note}</p></div>
    <h3>Что запомнилось</h3><small>${where}</small>${quote?`<p>«${quote}»</p>`:''}
    ${memories.map(item=>`<p>${item.memory}</p>`).join('')}
    ${echo?`<p>${echo}</p>`:''}<h3>Что я обещал</h3>${words.length?words.map(w=>`<p>${w}</p>`).join(''):'<p>Пока ни о чём не договаривались.</p>'}
    ${line?button('thread:'+name,icon('chats')+'Переписка') :''}</div>`,'app:friends','К друзьям');
}
function studyNotes(){
  const rows=lessons(notebook()).map(([title,desc])=>`<h3>${title}</h3><p>${desc}</p>`).join('');
  device('Учёба',`<div class="journal">${rows||'<p>Первая пара. Ещё даже тетрадь не открыл.</p>'}</div>`);
}
function updatePlayer(){
  const row=panel.querySelector(`.playlist [data-action="app:listen:${requestedTrack}"]`);
  if(!row)return;
  const state=music.failed?'Недоступно · повторить':!data.music?'Включить':music.paused?'Загрузка…':'Пауза';
  row.querySelector('small').textContent=state+(requestedTrack===theme(current()[0])?' · тема сцены':'');
  row.setAttribute('aria-pressed',String(data.music&&!music.failed));
  if(music.failed)row.querySelector('svg').outerHTML=icon('repeat');
}
function player(id){
  const here=theme(current()[0]);
  if(id&&Object.hasOwn(tracks,id)){
    data.music=!data.music||id!==requestedTrack||music.failed;
    if(music.failed)music.select('');
    score(current()[0],id);setSound(true);save();
  }
  const rows=Object.entries(tracks).map(([k,name])=>{
    const on=k===requestedTrack&&data.music;
    return `<button class="contact" aria-pressed="${on}" data-action="app:listen:${k}">${icon(on?'pause':'play')}<span>${name}<small>${on?'Пауза':'Включить'}${k===here?' · тема сцены':''}</small></span></button>`;
  }).join('');
  device('Музыка','<div class="record">'+icon('music')+'</div><p>Закроешь плеер — вернётся тема сцены. Пауза сохранится.</p>'+rows,'phone','К телефону · музыка сцены','playlist');
  updatePlayer();
  if(id)panel.querySelector(`[data-action="app:listen:${id}"]`)?.focus();
}
function pocketAction(action){
  const [,app,arg]=action.split(':');
  switch(app){
    case 'plan':case 'book':return planErrand(arg,app==='book');
    case 'chats':return chats();
    case 'writeNow':return chats(true);
    case 'photos':case 'photo':return photos(arg);
    case 'friends':case 'friend':return friends(arg);
    case 'study':return studyNotes();
    case 'music':case 'listen':return player(arg);
    case 'write':case 'later':case 'reply':return sendPost(app,arg);
  }
}
document.querySelector('dialog').addEventListener('close',()=>{
  if(!modal.open)finishTyping();
  if(!modal.open&&panel.querySelector('.device,.dm'))score(playing?current()[0]:'');
});
