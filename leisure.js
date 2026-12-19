'use strict';
// These are optional errands between scenes, not extra story steps. Prices
// come from the script; a save contains only a choice in its original slot.
const spareMoney=160;
const tuesdayErrands={
  print:{title:'Завтра с Настей в копицентр',name:'Настя',after:'copies',options:[
    ['tabs','Цветные закладки',80,'Настя наклеила первую на мой рукав. Говорит, с этой страницы и начнём.'],
    ['index','Составить указатель по темам',0,'Настя дописала в мой указатель «Амир — см. у принтера».']
  ]},
  cake:{title:'Завтра с Камилой за столиком у окна',name:'Камила',after:'cafe',options:[
    ['pencil','Карандаш с ластиком',80,'Камила поднесла ластик к моей подписи на столе. Я чуть чай не разлил.'],
    ['sketch','Нарисовать план нашего столика',0,'На моём плане Камила подписала стул у окна: «Собственность Камилы. Амиру можно».']
  ]},
  duo:{title:'У Эдгара завтра операция «Подарок»',name:'Эдгар',after:'walkHome',options:[
    ['bag','Подарочный пакет',80,'Эдгар сказал, что с упаковкой я угадал. И тут же спрятал от меня пакет за спину.'],
    ['card','Сделать открытку без имени',0,'Эдгар прочитал моё «Нужное подчеркнуть», подчеркнул «нужное» и вернул мне открытку.']
  ]}
};
const fridayBreak={title:'Завтра на последней паре',name:'Лиза',after:'mission',options:[
  ['cookies','Заказать к перемене печенье с корицей',100,'Лиза сразу заметила, что я выбрал с корицей. Сказала, бабушке про магазин пока не расскажет.'],
  ['fold','Сложить закладки из обрезков',0,'Лиза забрала закладку с кусочком моего конспекта. Оказалось, там как раз конец определения, которое она не успела записать.']
]};
const examBreak={title:'На утро перед олимпиадой',name:'Амина',after:'arrivals',options:[
  ['oranges','Найти Амине мандарин с листиком',70,'Амина достала из пенала карандаш. В этот раз я держал мандарин за листик, а большой палец на всякий случай спрятал в кулак.'],
  ['leaf','Сложить Амине мандарин из бумаги',0,'Амина попробовала развернуть мой мандарин. Сама же спохватилась: «Ой, а я тебе тогда что сказала?»'],
  ['flask','Отмыть термос для чая',0,'Утром я всё-таки заварил чай. Эдгар нашёл в рюкзаке ещё две крышки от термосов. Где он их берёт?']
]};
// Deliver a follow-up only after the actual meeting, never while a gift
// is merely planned. The event belongs to this playthrough, not the album.
const thankYou={
  tabs:'Амир, давай завтра проверим, сколько закладок у тебя осталось на куртке. У меня получилось на две меньше)',
  index:'я твоим указателем уже три раза воспользовалась. А «см. у принтера» один раз. Не нашла тебя там)',
  pencil:'Ты мне теперь карандаш каждый раз приноси. Я под твоей подписью дату поставила',
  sketch:'Скинь мне наш план. Я маме покажу, где у меня в Уфе недвижимость',
  bag:'Пакет у меня. Ты в следующий раз ценник отклей, а то я теперь должен подарок дороже пакета найти',
  card:'Проверил. Без имени открытка подходит ещё и маме. Придётся подписать, пока я не передумал',
  cookies:'Амир, я всё-таки показала бабушке пачку. Она просит сфотографировать состав покрупнее',
  fold:'Смотри, у меня на закладке твоё определение заканчивается. А на обороте мой почерк. Ты когда у меня это списал?',
  oranges:'Амир, я дорисовала. Там у тебя кулак получился больше мандарина. Ты так есть хотел?))',
  leaf:'Я его на подоконник поставила. Айгуль поливать собралась)',
  flask:'Я нашёл твой термос. Крышку опиши'
};
function freePeriod(id,i){
  if(i!==scenes[id].lines.length-1)return;
  if(Object.hasOwn(tuesdayErrands,id))return {...tuesdayErrands[id],day:8,time:'18:40–19:00'};
  if(id==='study'||id==='checkIn')return {...fridayBreak,day:10,time:id==='study'?'23:50–00:00':'22:00–22:15'};
  // The bus route jumps from Friday straight to Saturday afternoon.
  // Plan the same break in advance instead of inventing a Saturday morning.
  if(['revise','tree','reserve','club','honest','wifi','scarf','quiz'].includes(id)){
    const early=id==='scarf'||id==='quiz';
    return {...examBreak,day:12,time:'13:10–13:30',early};
  }
}
function spending(){
  let left=spareMoney;
  const booked=new Map();
  for(const [index,[id,i,,events]] of data.trail.entries()){
    if(!Array.isArray(events))continue;
    const period=freePeriod(id,i);
    if(!period||booked.has(period.day))continue;
    for(const [offset,event] of events.entries()){
      const option=period.options.find(([key])=>event==='plan:'+key);
      if(!option||option[2]>left)continue;
      const [key,label,cost,memory]=option;
      const name=key==='flask'?'Эдгар':period.name;
      left-=cost;
      booked.set(period.day,{...period,index,offset,name,label,cost,memory,reply:thankYou[key]});break;
    }
  }
  return {left,booked};
}
function spareSlot(){
  const slot=current()&&freePeriod(...current());
  return slot&&!spending().booked.has(slot.day)?slot:null;
}
function markFreeTime(){
  const date=$('#when .date');if(!date)return;
  const open=!!spareSlot();date.classList.toggle('hasTime',open);
  date.querySelector('.freeCue')?.remove();
  if(open)date.firstElementChild.insertAdjacentHTML('beforeend','<small class="freeCue">Есть время ›</small>');
  date.title=open?'Планы · есть свободное время':'Планы';
  date.setAttribute('aria-label',date.innerText.replaceAll('\n',' · ')+' · '+date.title);
}
function planCost(n){return n?n+' ₽':'Бесплатно'}
function weekPlans(book){
  const {left,booked}=spending(),slot=spareSlot();
  if(!slot&&!booked.size)return {summary:'',history:''};
  let html=`<div class="spare"><div class="purse">На мелочи <b>${left} ₽</b></div>`;
  if(slot){
    html+=`<h3>${slot.early?'Завтра, 12 декабря':'Свободно'} · ${slot.time}</h3><p>${slot.title}</p>`;
    for(const [key,label,cost] of slot.options){
      const short=cost>left;
      html+=`<button class="errand" data-action="app:plan:${key}" ${short?'disabled':''}><span>${label}</span><small>${planCost(cost)}${short?` · не хватает ${cost-left} ₽`:''}</small></button>`;
    }
    html+='<small>Успею что-то одно. Можно просто читать дальше.</small>';
  }
  const today=booked.get(book.today)||(book.today===11&&booked.get(12));
  if(today)html+=`<div class="receipt" role="status"><small>В планах · ${today.day} декабря · ${today.time}</small><p>${today.label} · ${planCost(today.cost)}</p>${button(`review:${today.index}:${today.offset}`,'Изменить решение','plain')}</div>`;
  const summary=html+'</div>';
  html='';
  for(const item of [...booked.values()].reverse()){
    if(item===today)continue;
    const happened=book.done(item.after);
    html+=`<div class="receipt"><small>${item.day} декабря · ${item.time}</small><p>${item.label} · ${planCost(item.cost)}</p>`+
      (happened?`<p>${item.memory}</p>`:`<small>${item.title}</small>`)+
      button(`review:${item.index}:${item.offset}`,'Изменить решение','plain')+'</div>';
  }
  return {summary,history:html?'<div class="spare"><h3>Мои записи</h3>'+html+'</div>':''};
}
function planErrand(key,confirm){
  const slot=spareSlot(),option=slot?.options.find(([k])=>k===key);
  if(!option||option[2]>spending().left)return calendar();
  const [,label,cost]=option;
  if(!confirm)return device('Свободное время',`<div class="journal"><small>${slot.day} декабря · ${slot.time}</small><h3>${label}</h3><p>${slot.title}</p><p>${planCost(cost)} · останется ${spending().left-cost} ₽</p>`+
    button('app:book:'+key,cost?'Отложить '+cost+' ₽':'Запланировать','primary')+'</div>','calendar','Назад в планы');
  recordPost('plan:'+key);reader.boundary=false;markFreeTime();calendar();
}
