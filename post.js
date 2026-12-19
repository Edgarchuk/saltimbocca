'use strict';
// Short exchanges outside the required choices. The first line is always Amir's.
// A reply commits a photo, not a promise to meet. Only story time closes a window.
const letters={
  Лиза:{
    start:'Лиз, на лестнице ёлку поставили. Ты бабушке уже показывала, где мы её печенье съели?',
    ask:'она как раз спрашивала, почему я ей одну пустую банку привезла… пришлёшь ёлку? покажу хоть куда ездила',
    now:'ой, а у тебя в окне отражение. Я бабушке сказала, что это ты. Сразу спросила, с корицей любишь или без)',
    late:'я ей вчера на пальцах объясняла, какая у нас ёлка… она теперь просит, чтобы я на следующий год и ей такую маленькую нашла',
    missed:'я бабушке так и показала пустую банку. Она говорит, что всё поняла. В следующий раз даст две',
    echo:'Амир, мне теперь в каждую поездку к бабушке брать с собой твой отзыв о печенье. Она велела записать дословно',
    sticker:'вижу!',actor:'liza'
  },
  Эдгар:{
    start:'брат, а где ты обычно в универе фоткаешься, чтобы мама верила, что ты учишься',
    ask:'У расписания. Сейчас нужен праздничный вариант. Кинешь мне нашу ёлку с лестницы? Я себя сам добавлю',
    now:'Мама спрашивает, почему я в июльских шортах. Как у нас в корпусе с отоплением?',
    late:'За сутки я научился вставлять себя в ёлку. Сейчас научусь перед ней',
    missed:'Снялся у расписания. Мама увеличила и нашла у меня в пятницу ещё одну пару. Зря я на тебя положился',
    echo:'Мама сохранила. Сказала, что рядом с ёлкой я наконец похож на человека',sticker:'Годится',actor:'edgar'
  },
  Амина:{
    start:'Амин, я вчера фонарь снял. На фото снег розовый, а я же помню, он синий был',
    ask:'ой, а можешь прислать? я этот снег уже второй раз закрашиваю, теперь у меня там дырка)',
    now:'Амир, он синий) розовый только под фонарём. Я туда как раз палец приложила, чтобы дырку закрыть',
    late:'а я уже бумагу поменяла. Слушай, можно я по твоей фотографии попробую ещё раз?',
    missed:'я вчера весь вечер телефон переворачивала, вдруг ты уже скинул. Нарисовала без снега. Похоже на сентябрь)',
    echo:'я всё-таки оставила дырку. Если на лампу смотреть через неё, фонарь горит)',
    close:'я туда ещё нас с тобой поставила. Спросишь, почему мы за руки держимся, скажу, что скользко)',
    jealous:'а ты один там был? я уже с краю вторую тень нарисовала и сижу думаю, чей там шарф должен быть',
    sticker:'ой!',actor:'amina'
  },
  Аделина:{
    start:'Адель, ты бы узнала наш берег по одному фонарю?',
    ask:'если ты его домой не унёс, узнаю. Покажи',
    now:'лавочка слева. У меня там варежка примёрзла в восьмом классе. Ты бы хоть лавочку обрезал)',
    late:'я со вчерашнего дня уже все фонари пересчитала. Третий от спуска, да?',
    missed:'пока ждала подсказку, дошла до моста и обратно. Теперь твоя очередь угадывать, куда я убрала телефон',
    echo:'нашла дома фотографию с той же лавочкой. Мне на ней восемь лет и я ещё достаю ногами до снега только если раскачаться',
    close:'попробовала сыграть под твою фотографию. На повороте не остановилась. А ты бы там вступил?',
    jealous:'я догадалась, где ты был. А с кем, мне тоже по фонарю угадывать?',sticker:'слушаю',actor:'adelina'
  },
  Настя:{
    start:'Насть, у меня нашёлся кадр без доски. Хочешь вместо расписания на заставку?',
    ask:'подожди, я проверю, а то у меня там до сих пор ноябрь. Ой, точно ноябрь) пришли, пожалуйста',
    now:'поставила) погоди, а куда я теперь расписание дела',
    late:'ой, я вчера уже декабрь поставила. Ладно, пусть будет фонарь. Дни я примерно помню)',
    missed:'я ведь правда каждые пять минут экран включала. В следующий раз сначала пришли, потом спрашивай, ладно?',
    echo:'сегодня три раза телефон доставала посмотреть который час. Понятия не имею, который час)',
    close:'я теперь телефон на парте экраном вниз оставлю. Хотя нет, тогда нашу полоску видно. Амир, какой стороной класть?)',
    jealous:'а ты ещё кому-нибудь такую заставку предложил? а то мы как-то с Лизой уже взяли одинаковые чехлы. Я потом с её телефоном уехала',
    sticker:'записала',actor:'nastya'
  },
  Камила:{
    start:'Камиль, я нашёл, где ты тогда зимой варежку в снегу оставила. Помнишь, спорили?',
    ask:'У фонаря, у лавки. Ты мне не рассказывай, ты покажи',
    now:'Ну? Лавка. С тебя варежка. Левая',late:'Вчера вторую нашла. Кстати, правая пропала. С тебя теперь пара',
    missed:'И где? Я вчера даже маму спросила. Теперь у меня две новые варежки и один старый вопрос к тебе',
    echo:'А помнишь, как ты мне свою отдал, а сам до дома руку в рукав втягивал? Я помню',
    close:'Придумала, как больше варежки не терять. Держи меня за руку. Я сейчас серьёзно',
    jealous:'Ты всех теперь к нашей лавке водишь? Ладно. Всё, я два своих вопроса потратила',sticker:'Моё!',actor:'kamila'
  },
  Белла:{
    start:'Белл, я вчера у реки сфоткал, как снег идёт. У тебя там хоть окно есть?',
    ask:'Есть. В соседний кабинет. Покажешь, как у вас на улице?',
    now:'Увеличила. Дала посмотреть девочкам. Полсмены стоит у твоего окна',
    late:'Спасибо. Вчера я бы там и осталась. Сегодня уже можно просто посмотреть',
    missed:'Зря я всем сказала, что сейчас покажу Затон. В итоге нам санитарка показала свой огород',
    echo:'Если ещё будешь там, запиши, как хрустит снег. Здесь весь день подошвы скрипят',
    close:'Я к твоей фотографии нашла звук. У меня на записи мы как раз поворачиваем и ты смеёшься',
    jealous:'Смешно. Я сначала увеличила, чтобы увидеть снег. Потом ещё раз, посмотреть, кто рядом с тобой',sticker:'Тише…',actor:'bella'
  }
};
const attachments={
  'Фото: ёлка на лестнице':'tree','Фото: фонарь в Затоне':'light','Фото: кот в шарфе · «Академик»':'academic',
  'Фото: ответы 51–100':'answers','Фото: мой бланк':'form','Фото: вход в кинотеатр':'door',
  'Стикер: кот':'cat','Стикер: улыбающийся кот':'purr',
  ...Object.fromEntries(Object.values(letters).map(l=>['Стикер: '+l.sticker,l.actor]))
};
const windowsOfTime={
  inbox:{names:['Лиза','Эдгар'],photo:'Фото: ёлка на лестнице',until:'до четверга',limit:10},
  saturday:{names:outings.map(r=>r.name),photo:'Фото: фонарь в Затоне',until:'до вечера воскресенья',limit:13}
};
function stamp([id,i]){
  const s=scenes[id];
  if(s.chime!=null&&i>=s.chime)return '23:59';
  if(id==='firstQuestion'&&i>=5)return '19:17';
  if(id==='inside'&&i>=3)return '09:03';
  if(id==='atTheDoor'&&i>=4)return '08:45';
  if(id==='secondPaper'&&i>=3)return '09:46';
  if(id==='callLater'&&i>=2)return '20:46';
  if(id==='emptyHall'&&i>=4)return '07:20';
  if(id==='stayIn'&&i>=1)return '20:00';
  if(id==='call'&&i>=2)return '23:04';
  if(id==='workshop'&&i>=9)return '15:40';
  return s.place.match(/\d\d:\d\d/)?.[0]||'';
}
function placeAt(entry){
  const s=scenes[entry[0]];
  if(s.chime!=null&&entry[1]>=s.chime)return 'За минуту до полуночи · 23:59';
  return s.place.replace(/\d\d:\d\d/,stamp(entry));
}
// Replay at each event's own prefix, including optional actions on that same
// line. Never derive an earlier message from current flags or the global album.
function mailbox(){
  const threads=new Map(),unread=new Map(),jobs=new Map(),state={};
  const {booked}=spending();
  const replies={onDuty:8,stop:10,congratulate:12};
  let entry,sceneTime,day;
  function append(name,who,text,visible=false,optional=false){
    const messages=threads.get(name)||[];
    messages.push({who,text,date:sceneTime.date,time:stamp(entry),scene:entry[0],optional});
    threads.delete(name);threads.set(name,messages);
    if(visible||who==='Амир')unread.delete(name);
    else unread.set(name,(unread.get(name)||0)+1);
  }
  function action(event){
    if(typeof event!=='string')return;
    const [kind,name]=event.split(':');
    if(kind==='read'){unread.delete(name);return}
    const [id]=entry,window=windowsOfTime[id],l=letters[name],job=jobs.get(name);
    if(kind==='write'&&window?.names.includes(name)&&!job){
      jobs.set(name,{window,day,status:'waiting'});
      append(name,'Амир',l.start,true,true);append(name,name,l.ask,true,true);
    }else if(job&&['waiting','later'].includes(job.status)){
      if(kind==='later')job.status='later';
      if(kind==='reply'){
        job.status=day===job.day?'now':'late';
        append(name,'Амир',job.window.photo,true,true);append(name,name,l[job.status],true,true);
        append(name,name,'Стикер: '+l.sticker,true,true);
      }
    }
  }
  for(const [index,row] of data.trail.entries()){
    const priorEntry=data.trail[index-1],prior=scenes[priorEntry?.[0]];
    if(prior?.sendChoice&&row[2]!=null&&priorEntry[1]===prior.lines.length-1){
      const choice=row[2];
      const answer=prior.sendChoice===true?prior.next[choice]?.[0].slice(1,-1):prior.sendChoice[choice];
      if(answer)append(threadName(prior,state,priorEntry[1]),'Амир',answer);
    }
    entry=row;
    const [id,i,,events]=entry;
    sceneTime=scenes[id];day=parseInt(sceneTime.date,10);
    visit(state,entry);
    const name=threadName(sceneTime,state,i),line=sceneTime.lines[i];
    const gift=i===0&&booked.get(replies[id]);
    if(gift&&gift.index<index&&state[gift.after])append(gift.name,gift.name,gift.reply,false,true);
    // A due message may be in the very DM opening on this step (Камила).
    // Put it before the scripted line: the active chat consumes the receipt.
    for(const [person,job] of jobs){
      const due=job.window.limit;
      if(job.closed||day<due||(due===13&&day===13&&id!=='night'))continue;
      job.closed=true;
      if(['waiting','later'].includes(job.status))job.status='missed';
      const r=outings.find(r=>r.name===person);
      const result=job.status==='missed'?'missed':r&&state[r.close]?'close':r&&state['note_'+r.invite]?'jealous':'echo';
      job.result=result;
      append(person,person,letters[person][result],false,true);
    }
    if(line&&name)unread.delete(name);
    const mail=line&&resolve(line.mail,state);
    if(line&&(mail||name)){
      const [recipient,...messages]=mail||[name,...linesAtStep(line)];
      for(const [who,text,,mode] of messages){
        if(who==='Амир'&&resolve(mode,state)!=='message')continue;
        append(recipient,who==='Она'?recipient:who,resolve(text,state),recipient===name);
      }
    }
    if(Array.isArray(events))events.forEach(action);
  }
  const count=[...unread.values()].reduce((sum,n)=>sum+n,0);
  const latest=[...threads.keys()].reverse().find(name=>unread.has(name));
  const pending=[...jobs.keys()].filter(name=>['waiting','later'].includes(jobs.get(name).status));
  return {threads,unread,count,latest,jobs,pending};
}
function conversations(){return mailbox().threads}
// Slots share immutable trail prefixes. Replace the tuple and its event list;
// null in the optional third field is not a story answer.
function recordPost(event){
  const [id,i,choice,events=[]]=current();
  data.trail[data.trail.length-1]=[id,i,choice??null,[...events,event]];
  save();updateNotice();
}
