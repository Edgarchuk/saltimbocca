'use strict';
const portraits={Милана:'milana',Гузель:'guzel',Комендантша:'warden','Зоя Павловна':'zoya',Замдекана:'dean','Дядя Миша':'misha',Лиза:'liza',Настя:'ndate',Камила:'kamila',Эдгар:'friends',Белла:'bella',Амина:'stop',Аделина:'stop2'};
const avatar=name=>!Object.hasOwn(portraits,name)?`<span aria-hidden="true" class="avatar initial">${name[0]}</span>`:`<img class="avatar" src="avatars/${portraits[name]}.webp" alt="">`;
const threadName=(s,state,i)=>typeof s.thread==='function'?s.thread(state,i):s.thread;
function bubble({who,text,optional}){
  const image=attachments[text];
  const media=image?`<img class="${text.startsWith('Фото:')?'snapshot':'sticker'}" alt="" src="pocket/${image}.webp">`:'';
  return `<div class="bubble${who==='Амир'?' me':''}${optional?' sideMail':''}"><b>${who}</b>${media}${text}</div>`;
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
  const same=old?.dataset.thread===name;
  if(!same)page.innerHTML=`<div class="chat liveChat"><span class="chatTitle">${name}</span>
    <div class="feed" tabindex="0" data-thread="${name}" aria-label="Переписка: ${name}" role="region">
      <div class="chat stream"></div>
    </div></div>`;
  const feed=$('.feed'),stream=feed.firstElementChild;
  // Retain the reader's actual scroller and the common message prefix.
  stream.querySelector('.incoming')?.classList.remove('incoming');
  const before=stream.querySelectorAll('.bubble').length;
  const template=document.createElement('template');
  template.innerHTML=transcript(messages)+thought;
  let count=0;
  for(const node of [...template.content.children]){
    if(!node.isEqualNode(stream.children[count]||null))break;
    node.remove();count++;
  }
  while(stream.children.length>count)stream.lastElementChild.remove();
  if(!keep&&messages.length>before){
    const last=template.content.querySelector('.bubble:last-child');
    last?.classList.add('incoming');
  }
  stream.append(template.content);
  while(feed.nextSibling)feed.nextSibling.remove();
  feed.insertAdjacentHTML('afterend',options+foot);
  const jumpButton=$('.latest');
  feed.onscroll=()=>{
    if(pinnedBeforeReflow(feed))feed.scrollTop=feed.scrollHeight;
    jumpButton.hidden=!reviewing(feed);
    if(reader.mode&&!jumpButton.hidden)pauseReader();
    feed.dataset.pinned=String(jumpButton.hidden);
    feed.dataset.size=feedSize(feed);
  };
  feed.scrollTop=keep?offset:feed.scrollHeight;
  feed.onscroll();
}
function reflowFeed(){document.querySelector('.feed')?.onscroll()}
window.addEventListener('resize',reflowFeed);
document.fonts.addEventListener('loadingdone',reflowFeed);
function contacts(s){return s.next.map(([name],i)=>button('pick'+i,(name==='Остаться дома'?icon('book'):avatar(name))+name+icon('right'),'contact')).join('')}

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
    data.trail=occupied.slice();playing=true;dismiss();render();setSound(true);
  }else{
    data.slots[n]=data.trail.slice();save();
    slots(canSave?`Слот ${n+1} сохранён.`:'Сохранение доступно только до закрытия страницы.');
  }
}
