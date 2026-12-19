'use strict';
// The Sunday cutaways and the epilogue belong to other narrators. Only
// explicitly forwarded mail from those scenes reaches Amir (see mailbox).
const elsewhere=new Set('margins drawing spin movie storage confidence assistant goodLuck aigul'.split(' '));
function notebook(){
  const steps=new Map(data.trail.map(([id,i])=>[id,i]));
  const at=(id,i=0)=>steps.get(id)>=i;
  const done=id=>at(id,scenes[id].lines.length-1);
  return {at,done,f:flags(),today:parseInt(scenes[current()[0]].date,10)};
}
function lessons({at,done,f}){
  const items=[];
  if(at('start',2))items.push(['ФТМ','У Насти три тысячи прошлогодних вопросов.']);
  if(at('assembly',9))items.push(['14 декабря · 08:45','Лекционный зал. Сто заданий. Для допуска нужно хотя бы 60 баллов.']);
  else if(at('rules'))items.push(['Проверить','Настя слышала про порог в шестьдесят. Надо уточнить.']);
  if(at('assembly',10))items.push(['Второй этап · 21 декабря','Пройдёт первая десятка. Пять отличных оценок автоматом.']);
  if(done('cards'))items.push(['Копицентр','Нарезал двести карточек. Ответы сзади.']);
  if(at('study'))items.push(['Вечер дома','Разобрал сорок вопросов.']);
  if(at('rollCall'))items.push(['Общий чат','Разослал файл с портала. Правильные ответы жирным.']);
  if(at('revise'))items.push(['Повторение','Дошёл до сорокового. Дальше подсказывает сосед за стеной.']);
  if(done('workshop'))items.push(['Созвон','Сначала проверить, нет ли в вопросе «не». Стрелки Насти я теперь и сам могу нарисовать.']);
  if(at('cheatSheet',1))items.push(['Шпаргалка','Наш короткий конспект на девятнадцати страницах.']);
  if(at('results',11))items.push(['Практика · 21 декабря, 08:45','Тем, кто прошёл, надо повторить оборудование.']);
  if(at('own',1))items.push(['Мой бланк',`${soloScore(f)} из 100. Писал сам. Допуск есть.`]);
  if(at('results',3)&&f.four)items.push(['Оглашение результатов','У меня 96 из 100. Писал с ответами Беллы.']);
  if(done('admit'))items.push(['Пересдача · 16 декабря','Вернулся из деканата с направлением.']);
  else if(at('admit'))items.push(['У выхода','Иду на кафедру, просить вычеркнуть меня из списка.']);
  if(at('keepSeat',1))items.push(['Практикум','Подтвердил участие. В четверг дают час на знакомство с оборудованием.']);
  if(at('giveSeat',4))items.push(['16 декабря · 09:00','Освободил место и записался на пересдачу.']);
  if(at('secondPaper',5))items.push(['Пересдача',`${f.myChair?82:76} из ста. Теперь допуск мой.`]);
  if(done('oneWatch')||done('swapStool'))items.push(['Тренажёр','На чтение дают полминуты из общих девяноста секунд.']);
  if(at('lateNote'))items.push(['Кафедра',at('facultyCall',1)?'Снялся перед практикой. Перезвонили, назначили пересдачу.':'Снялся перед началом практики. Жду звонка насчёт пересдачи.']);
  if(at('fifthLine'))items.push(['Пятое место','Увидел своё имя под четвёртой строчкой.']);
  if(at('sixthPlace'))items.push(['Шестое место','Экзамен будем сдавать вместе с Эдгаром.']);
  if(at('returnMark',2))items.push(['Объяснительная','Рассказал на кафедре про ответы. От пятёрки отказался.']);
  if(at('acceptMark'))items.push(['Автомат','Расписался за пятёрку. Олег знает, откуда у меня девяносто шесть.']);
  if(at('facultyCall',1)||done('returnMark'))items.push(['22 декабря · 09:00',at('writtenAgain',1)?'79 из ста. В пятницу сдаю со всеми.':'Ещё один тест. Нужно набрать шестьдесят.']);
  if(at('oralExam',2))items.push(['Экзамен · 25 декабря',done('oralExam')?'Четвёрка. За подписью пришлось вернуться.':'Сдал на четыре. Теперь найти своих.']);
  return items.reverse();
}
const appointments=[
  ['print','Настя','Копицентр','copies',9],['cake','Камила','Кофейня','cafe',9],['duo','Эдгар','После пар','walkHome',9],
  ['tree','Настя','За ёлкой','trees',14],['reserve','Камила','Столик у окна','table',14],
  ['club','Эдгар','Клуб','doubles',14],['honest','Аделина','Каток','dWalk',14]
];
// Agenda and diary use the same ledger. Being invited isn't accepting;
// cancelling another plan happens only once that message is actually sent.
function meetings({at,done,f,today}){
  const rows=[],r=outing(f),accepted=r&&(f[r.date]||promises.some(p=>f['cancel_'+p.flag]));
  // The tickets have already changed when the message arrives, before Amir replies.
  const rinkMoved=f.honest&&at('keynote');
  for(const [flag,name,label,visit,day] of appointments){
    if(!done(flag)||(flag==='honest'&&rinkMoved))continue;
    let status='Договорились';
    const movedVisit={tree:'treeTomorrow',reserve:'cakeTomorrow',club:'clubTomorrow'}[flag];
    if(f[visit]||day===14&&(f.mondayAfter||f.shift&&f[movedVisit]))status='Встретились';
    else if(f['cancel_'+flag])status='Я отменил встречу';
    else if(day===14&&f.shift)status='Перенесли на 15 декабря';
    else if(day===14&&r?.name===name&&accepted)status='Изменили планы вдвоём';
    else if(day===14&&flag==='club'&&f.gameNight&&f.group)status='Вместо клуба позвал всех домой';
    // Only evening scenes settle a missed Monday plan. «Приоритеты» ends at 13:18.
    else if(today>day||day===14&&(f.group||f.alone||f.eveningOff))status='Не сложилось';
    rows.push({day:day===14&&f.shift?15:day,name,label,status});
  }
  if(r&&done(r.invite))rows.push({day:12,name:r.name,label:r.place,status:f[r.answer]?'Встретились':'Договорились'});
  if(accepted){
    const times={studio:'18:00',piano:'18:00',cinema:'17:00',kitchen:'18:00',loopLine:'16:00'};
    rows.push({day:14,name:r.name,label:'Свидание · '+times[r.date],status:f[r.date]?'Встретились':'Договорились'});
  }
  if(r&&(f['pass_'+r.invite]||at('rainCheck',1)||at('quietCar',1)))rows.push({day:14,name:r.name,label:'Свидание',status:f['pass_'+r.invite]?'Я отказался':'Не сегодня'});
  if(f.vestibule)rows.push({day:14,name:'Белла',label:'После смены',status:'Встретились'});
  if(done('shift'))rows.push({day:18,name:'Белла',label:'Свидание в шесть',status:f.twoStops?'Встретились':at('writeAsPromised')?'Я написал первым':'Я напишу первым'});
  if(f.aWalk)rows.push({day:14,name:'Амина',label:'Набережная',status:'Встретились'});
  const rinkConfirmed=at('sideB',8);
  if(rinkMoved||rinkConfirmed||done('tea'))rows.push({day:19,name:'Аделина',label:'Каток',
    status:f.leftSkate?'Встретились':f.tea?'Оставили билеты':rinkConfirmed?'Договорились':'Перенесли с 14 декабря'});
  if(at('star',1))rows.push({day:15,name:'Настя',label:'Кино вдвоём',status:f.fifthTicket?'Встретились':'Договорились'});
  if(f.trackTwo)rows.push({day:18,name:'Белла',label:'Кино вдвоём',status:'Встретились'});
  if(f.twoCrumbs)rows.push({day:19,name:'Камила',label:'Кофейня',status:'Встретились'});
  if(f.noFlash)rows.push({day:19,name:'Настя',label:'У фотобудки',status:'Встретились'});
  if(f.firstPrint&&f.returnBook)rows.push({day:19,name:'Амина',label:'Передать книжку',status:'Встретились'});
  if(done('saturdayFive'))rows.push({day:19,name:'Амина',label:'Набережная · 17:00',status:f.returnBook?'Встретились':'Договорились'});
  const name=herName(f);
  if(name&&f.sayYes)rows.push({day:31,name,label:holidayTime[name],status:f[newYearDate(f)]?'Встретились':'Договорились'});
  if(name&&at('askEverybody',2))rows.push({day:31,name,label:'До прихода друзей · 20:00',status:f.getTogether?'Встретились':'Договорились'});
  if(name&&at('myOwnPlans',4))rows.push({day:31,name,label:'Позвонить в полночь',status:'Встретимся 1 января'});
  return rows;
}
function agenda(book,focusToday=false){
  const {today,at,done,f}=book,days=new Map();
  const add=(day,text)=>days.set(day,[...(days.get(day)||[]),text]);
  for(const [id] of data.trail){
    const s=scenes[id],day=parseInt(s.date,10);
    if(!days.has(day)&&!elsewhere.has(id))add(day,id==='meet'?s.place+' · Аделина':s.place);
  }
  if(!days.has(today))add(today,'Сегодня');
  if(at('assembly',9))add(14,'Олимпиада · 08:45');
  if(at('assembly',10))add(21,done('results')?'Практический этап · 08:45':'Второй этап олимпиады');
  if(at('mission',8))add(14,`${f.wakeCall?'Подъём · 06:47. ':''}${at('emptyHall',1)?'Занял места':'Занять места'}`);
  if(f.stayIn)add(12,'Вечер дома');
  if(f.workshop||f.cheatSheet||f.breakTime)add(13,f.workshop?'Общий разбор':f.cheatSheet?'Шпаргалка для своих':'Перерыв с друзьями');
  if(done('admit')||at('giveSeat',4))add(16,at('secondPaper',5)?'Пересдача · допуск получен':at('tuesdayPlans',1)||at('giveSeat',4)?'Пересдача · 09:00':'Пересдача');
  if(at('keepSeat',1)||done('joinedAgain'))add(17,'Практикум · после 16:00');
  if(f.lateNote)add(21,at('facultyCall',1)?'Перезвонили с кафедры':'Жду звонка с кафедры');
  if(at('facultyCall',1)||done('returnMark'))add(22,at('writtenAgain',1)?'Пересдача · 79 баллов':'Пересдача · 09:00');
  if(f.acceptMark)add(21,'Пятёрка автоматом');
  if(f.sixthPlace||f.firstListener||f.heldDoor||at('writtenAgain',1))add(25,at('oralExam',2)?'Экзамен · 4':'Экзамен по ФТМ');
  if(f.getTogether||done('askEverybody'))add(31,'У меня дома · 21:00');
  if(f.atHome||done('myOwnPlans'))add(31,'Тихий вечер дома');
  for(const {day,label,name,status} of meetings(book))add(day,`${label} · ${name}<small>${status}</small>`);
  const sorted=[...days].sort(([a],[b])=>a-b);
  const list=entries=>entries.map(([day,rows])=>`<li ${day===today?'aria-current="date"':''}><b>${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][day%7]} ${day}</b><span>${rows.join('<br>')}</span></li>`).join('');
  if(!focusToday)return list(sorted);
  const past=list(sorted.filter(([d])=>d<today));
  const upcoming=list(sorted.filter(([d])=>d>=today));
  return upcoming+(past?`<li class="pastDays"><details><summary>Прошедшие дни</summary><ol class="agenda">${past}</ol></details></li>`:'');
}
const firstNotes={
  Олег:'Я бы на его месте всё время смотрел, кто там передо мной десятый.',
  Настя:'Ещё глаза не открыл, а мы с Настей уже что-то делим. Спросить бы сначала, что именно.',
  Амина:'Проверяю карманы. С Аминой я иногда последний узнаю, что у меня там лежит.',
  Камила:'С Камилой мы и на лестнице успеваем наговорить на целую пару.',
  Эдгар:'Сижу рядом с Эдгаром. Если я вдруг начну смеяться на лекции, знаю, на кого показать.',
  Лиза:'Хочу научиться у Лизы замечать мелочи. Для начала хотя бы на доске.',
  Аделина:'Пока я пытаюсь вспомнить начало разговора, Аделина уже знает, что мы пропустили.',
  Милана:'Вижу Милану и чуть не сворачиваю к своим в 2А. Долго ещё буду путаться?',
  Белла:'С Беллой у меня совершенно дурацкая привычка вспоминать про неё перед экзаменами.',
  Гузель:'Хорошо, что Гузель попросила меня занять ей место. Сразу стало ясно, чем я займусь в понедельник.',
  Комендантша:'С ней я теперь поосторожнее буду говорить, сколько у меня до пары.',
  'Зоя Павловна':'Иногда мне кажется, в гардеробе про меня знают больше, чем я сам.',
  Замдекана:'Когда она смотрит в нашу сторону, мне сразу хочется проверить, на месте ли вся группа.',
  'Дядя Миша':'Я бы всё-таки спросил у него, где тут можно достать конфет.'
};
// Personal notes unlock on a specific line, never just on entering a scene.
const memories=[
  ['Олег','windowPact',5,'Я ему предложил ещё раз пройти. Даже не подумал, что первого раза у него не было.'],
  ['Олег','noExam',5,'Вместо рукопожатия мне досталась куртка. А я и этого боялся.'],
  ['Олег','firstQuestion',5,'Всё-таки дозвонился. Сижу и разбираю его почерк на просвет.'],
  ['Амина','snowPage',6,'Амина оставила страницу пустой. Буду знать, где искать нас двоих.'],
  ['Аделина','duetForTwo',6,'Если бы я знал, что будет, когда захлопаю, я бы ещё и на руки сел.'],
  ['Настя','outtake',5,'Она уже знала, что я скажу. А я вот до сих пор не придумал.'],
  ['Камила','houseKey',6,'Надо было мне самому выйти знакомиться. Хотя тогда бы мы не поели вдвоём в коридоре.'],
  ['Белла','oneWay',4,'Теперь знаю, чем Белла во втором классе запирала свой стол. До остальных ключей ещё дойдём.'],
  ['Эдгар','turnip',6,'Пятилетний Эдгар вытянул утренник без меня. Хорошо, что мы его досняли.'],
  ['Настя','corridor',3,'Узнал свой конспект по серёжкам профессора. Хорошо, что Настя ещё не видела второй том.'],
  ['Амина','token',17,'Когда Амина снова протянула мне сумку, я снял оба наушника.'],
  ['Камила','token',16,'Чуть не женился, пока слушал музыку. Камиле я теперь на автомате не киваю.'],
  ['Лиза','tin',9,'Сижу с Лизиной бумажкой. А что бы я сам хотел услышать после теста?'],
  ['Амина','mandarin',4,'Я ей мандарин испортил, а она заметила, какую половину я отдал.'],
  ['Аделина','lunch',4,'Я уже забыл, что не завтракал. А она помнила. Надо и мне в следующий раз взять два пирожка.'],
  ['Настя','notice',3,'Двести рублей, чтобы постоять рядом в очереди. Я бы ещё заплатил.'],
  ['Камила','more',0,'Хорошо, что я тогда не отшутился про «просто друзей». Ей это «просто» тоже мешает.'],
  ['Эдгар','walkHome',2,'Мне бы теперь не перепутать, кто из нас мама. Хотелось в клуб, а попал на семейный совет.'],
  ['Белла','checkIn',4,'Спросил, как она доберётся. Белла по привычке предложила что-нибудь скинуть. Вот до чего я её довёл.'],
  ['Амина','scarf',2,'Не знаю, что она там сняла в автобусе. Спросить про кота куда проще, чем попросить свою фотографию.'],
  ['Аделина','wifi',1,'Надо было ответить про какао. Пароль я и так знал.'],
  ['Аделина','honest',1,'Увидел два билета и сразу разлюбил субботу за то, что она так далеко от понедельника.'],
  ['Амина','firstCopy',6,'У меня дома есть рисунок наших рук. Я его с чека даже отцеплять не стал.'],
  ['Амина','circulation',0,'Я уже раздавал её книжку направо и налево, а она ещё не решила, кому показать две страницы.'],
  ['Аделина','turntable',6,'Западает фа. А я всё думаю про то, что она ещё вчера ходила проверять.'],
  ['Аделина','encore',0,'Уж лучше бы я тогда помолчал и дослушал. Ей ведь и в тот раз не дали доиграть.'],
  ['Настя','keepTwo',5,'Теперь каждый раз, когда переворачиваю телефон, читаю Настино «Пожалуйста».'],
  ['Настя','noticeboard',2,'Ну зачем я про стенгазету? Я и сам на четвёртом кадре вижу, куда смотрю.'],
  ['Камила','batch',4,'Пока я мыл руки, она сидела и ждала с растопыренными пальцами. Я б так и просидел с ней до утра.'],
  ['Камила','onion',0,'Зря я потянулся за телефоном. У нас и без мамы разговор трудный.'],
  ['Белла','oneEar',5,'Дала послушать, как у них дома пьют чай. Я даже дышал потише.'],
  ['Белла','transfer',0,'Снова спросил про тест. А ведь на этот раз мог бы просто ехать рядом.'],
  ['Настя','writeSolo',1,'«Ты мне тоже слово дал». Я так и не придумал, что на это ответить.','promise'],
  ['Милана','four',1,'Я послал ей больше, чем мы договаривались. А откуда у меня столько ответов, не сказал.','split'],
  ['Эдгар','seven',3,'Проиграл ему чай на одном-единственном слове. «Нормально».','cheatSheet'],
  ['Лиза','seven',2,'Я бы ещё полчаса вылавливал лимон. Лиза просто поменяла стаканы местами.'],
  ['Камила','lie',1,'Она спросила у самой Миланы. Я открыл чат, прочёл и закрыл. И что теперь ей сказать?'],
  ['Белла','comeClean',4,'Я ведь знал, о чём она спрашивает. А ответил только про Амину с Аделиной.'],
  ['Милана','apology',0,'Когда она спросила, зачем я вообще ей писал, я так и не ответил.'],
  ['Амина','draw',0,'Оказывается, нас на этом свидании всё-таки двое.'],
  ['Аделина','skate',3,'Я всё ещё боюсь спросить, с какого именно места «взаимно».'],
  ['Камила','forks',2,'С первого курса. Сколько же я сам об этом думал, пока она писала свои черновики?'],
  ['Настя','trees',2,'Я всё думал, напомнить ей про ёлку или нет. Она принесла мне звезду.','tree'],
  ['Аделина','dWalk',0,'В этот раз я даже раньше пришёл. И всё равно она первая.','honest'],
  ['Камила','table',0,'Я пришёл к нашему столику, а Камила отдала мне верх медовика. Третий год ждал.','reserve'],
  ['Белла','shift',0,'Я стоял с телефоном, а она держала мой чай в варежке. Давно я так никуда не хотел спешить.'],
  ['Настя','cancel_tree',1,'Я сам просил оставить вечер свободным. Она уже и Лизе из-за меня отказала.'],
  ['Камила','cancel_reserve',1,'Обещал ей две вилки, а теперь она пойдёт одна. Знаю я эту её скидку.'],
  ['Аделина','cancel_honest',1,'В субботу я опоздал, сегодня вообще не приду. А она даже не спросила почему.'],
  ['Эдгар','cancel_club',1,'Первый раз мне совсем не смешно про нашу с ним семью. Хорошо, что Лиза его выручит.'],
  ['Амина','firstPrint',7,'У нас с Аминой одна книжка на двоих. Хорошо, что я не настоял на большом тираже.'],
  ['Аделина','sideB',2,'Я с сентября придумывал, о чём бы её спросить, а она специально растягивала объяснения. Сколько же времени мы на это убили.'],
  ['Настя','credits',4,'Мы с Настей встречаемся. Запишу сам, хоть раз ей не придётся мне напоминать.'],
  ['Камила','doorbell',8,'Я теперь всякий раз, как зазвонит домофон, буду вспоминать, как мы поцеловались.'],
  ['Белла','recording',8,'Хорошо, что она не стёрла наш смех. Мне эта версия тоже нравится больше.'],
  ['Эдгар','doubles',1,'На детсадовском выпускном Эдгара я теперь репка. Надо будет попросить копию.']
];
// First appearances and meetings without a spoken line by that character.
const present={
  twoMinutes:{10:['Амина','Камила']},token:{17:['Эдгар']},lastDesk:{0:['Лиза','Эдгар']},
  onDuty:{0:['Белла']},mission:{2:['Гузель']},toStop:{1:['Амина','Камила'],15:['Аделина']},
  copies:{0:['Настя']},dWalk:{0:['Аделина']},rivals:{0:['Белла']},trees:{0:['Настя']},table:{0:['Камила']},
  arrivals:{0:['Настя','Эдгар','Аделина','Амина','Лиза']},together:{1:['Настя','Эдгар','Аделина','Амина','Лиза','Камила']}
};
function diary(){
  const book=notebook(),{at,f}=book,people=new Map(),mail=mailbox(),state={};
  function meet(name,where,quote=''){
    if(name==='Гардеробщица')name='Зоя Павловна';
    if(!Object.hasOwn(firstNotes,name))return;
    if(!people.has(name))people.set(name,{note:firstNotes[name],words:[]});
    Object.assign(people.get(name),{where,quote});
  }
  for(const entry of data.trail){
    const [id,i]=entry,s=scenes[id];visit(state,entry);
    if(elsewhere.has(id)||!s.lines[i])continue;
    const where=s.date+' · '+placeAt(entry);
    for(const person of present[id]?.[i]||[])meet(person,where);
    if(threadName(s,state,i))continue;
    const channel=s.call?s.date+' · Звонок':where;
    for(const [name,text] of linesAtStep(s.lines[i]))meet(name,channel,resolve(text,state));
    if(id==='dawn'&&i===1&&f.wakeCall)meet('Настя',s.date+' · Контрольный звонок');
    const r=outing(state);
    if(r&&[r.answer,r.date,'slowDown'].includes(id)&&i===0&&!people.get(r.name)?.where.endsWith(s.place))meet(r.name,where);
  }
  for(const [name,id,index,text,requires] of memories){
    if(at(id,index)&&(!requires||f[requires])&&people.has(name))people.get(name).note=text;
  }
  function word(name,text){people.get(name)?.words.push(text)}
  for(const m of meetings(book))word(m.name,`${m.label} · ${m.day} декабря. ${m.status}.`);
  if(at('myOwnPlans',3))word(herName(f),'На первое января место выбираю я.');
  if(at('answerTone',3))word('Белла','Обещал забрать её в восемь утра первого января.');
  if(f.promise)word('Настя',f.variant||f.writeSolo?'Обещал поделиться. Своим ответы к тесту так и не отправил.':at('night',2)?'Обещал прислать ответы. А Белла просит их никому не давать.':f.rollCall?'Общий файл переслал. Обещал делиться и дальше.':'Обещал скинуть ответы всем, если получу первым.');
  if(f.plan)word('Настя',f.workshop?'Собрались на созвоне, как я обещал.':f.cheatSheet?'Вместо встречи собрали шпаргалку.':f.breakTime?'Разбор я так и не устроил.':'Предложил собраться и разобраться вместе.');
  if(at('excuse',3))word('Комендантша',at('emptyHall',3)?'Вернул ключ.':'Сразу принести ключ обратно.');
  if(at('mission',2))word('Гузель',at('missing',1)?'Место показал.':at('emptyHall',1)?'Занял парту.':'Просила оставить место.');
  if(at('mission',8))for(const name of ['Лиза','Амина','Камила','Эдгар','Настя','Аделина'])word(name,at('emptyHall',1)?'Занял места для наших.':'Встать пораньше и занять нам места.');
  if(f.wakeCall)word('Настя',at('dawn',1)?'Позвонила ровно в 06:47.':'Договорились о контрольном звонке.');
  if(at('recording',4))word('Белла',f.trackTwo?'Даже на обратной дороге из кино спорили про эти ключи.':'Позвал её в кино. Она согласилась.');
  if(at('mondayAfter',1))word('Белла',f.tellNow?'В этот раз я ответил прямо. Милана удалила снимок.':'Опять узнала всё от Миланы раньше, чем от меня.');
  if(at('herName',4))word('Милана','Извинился и написал в 2А, что всё выдумал.');
  if(at('twoCrumbs',5))word('Камила','Теперь можно говорить, что мы встречаемся. Девочки, оказывается, уже знают.');
  if(at('listenThrough',6))word('Амина','Вчера бы подсказал. А сегодня дождался, пока она сама вспомнит.');
  if(at('assembly',4))word('Милана','Обещал как-нибудь сесть с ними. Пока не сел.');
  if(at('split',1))word('Милана',at('four',1)?'Обменялись бланками.':'Договорились поделить тест пополам.');
  if(at('night',2))word('Белла',at('four',1)&&f.split?'Подвёл её. Файл не пересылал, но Милане отправил свой бланк.':f.writeSolo||at('four',5)?'Сдержал слово. Ответов никому не дал.':'Никому не пересылать варианты.');
  if(at('comeClean',3))word('Белла',at('together',2)?'Написал, что мы удалили снимки.':'Обещал удалить снимки и попросить Милану о том же.');
  if(at('firstCopy',5))word('Амина',at('studio',5)?'Читаю первым, как договорились.':'Обещал первым прочитать книжку.');
  for(const r of outings){
    const person=people.get(r.name);
    if(!person)continue;
    const replies=mail.threads.get(r.name)?.filter(m=>m.who===r.name)||[];
    const note=replies.findLast(m=>m.scene==='note_'+r.invite&&!m.optional);
    const refusal=replies.find(m=>['rainCheck','quietCar'].includes(m.scene));
    if(note&&!f[r.date])person.echo='Я перечитал это дважды: «'+note.text+'»';
    if(refusal)person.echo='Я позвал её на свидание. Она ответила: «'+refusal.text+'»';
  }
  for(const p of promises)if(at('cancel_'+p.flag,1)&&people.has(p.name))people.get(p.name).echo='На моё «не приду» пришло: «'+p.answer+'»';
  if(f.asFriends&&people.has('Амина'))people.get('Амина').note='Я сказал, что мне с ней хорошо и так, по-дружески. Пришлось отдать варежку коту.';
  if(f.group&&f.table&&people.has('Камила'))people.get('Камила').note='Сказал Камиле, что хочу остаться друзьями. Я и сам за это «просто» цеплялся, а теперь вот как вышло.';
  for(const [name,job] of mail.jobs){
    const phrase={waiting:'Надо ответить насчёт снимка',later:'Отложил ответ',now:'Отправил снимок в тот же день.',late:'Отправил снимок на следующий день.',missed:'Так и не прислал фотографию.'}[job.status];
    word(name,phrase+(mail.pending.includes(name)?' · '+job.window.until+'.':''));
    if(job.result)word(name,`Потом я получил ответ: «${letters[name][job.result]}»`);
  }
  return people;
}
