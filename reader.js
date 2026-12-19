'use strict';
// Resolve with the flags at this exact point in the trail. The same index can
// be a different reply, a thought instead of speech, or even another chat.
function passage([id,i],state){
  const s=scenes[id],line=s.lines[i];
  if(!line)return null;
  const chat=threadName(s,state,i);
  const call=(s.call&&line[3]!=='thought')||id==='workshop'||(id==='dawn'&&state.wakeCall&&i>0)||(id==='call'&&i===1);
  const channel=call?'Звонок':chat?'Чат · '+chat:'';
  const mail=chat&&resolve(line.mail,state);
  const rows=(mail?[...mail.slice(1),line]:linesAtStep(line)).map(([who,text,,mode])=>({
    who:who==='Она'?chat:who,text:resolve(text,state),thought:resolve(mode,state)==='thought'
  }));
  return {rows,channel,signature:JSON.stringify([id,i,channel,rows])};
}
function historyPanel(){
  const state={},rows=[],answers=new Map(decisions().map(d=>[d.index,d.label]));
  let previous='';
  data.trail.forEach((entry,index)=>{
    const s=scenes[entry[0]],part=passage(entry,visit(state,entry));
    if(!part)return;
    const heading=[s.date,placeAt(entry),part.channel].filter(Boolean).join(' · ');
    if(heading!==previous)rows.push(`<h3>${heading}</h3>`);
    previous=heading;
    for(const {who,text,thought} of part.rows){
      rows.push(`<p><b>${who}${thought?' · про себя':''}</b>${thought?`<em>${text}</em>`:text}</p>`);
    }
    if(answers.has(index)){
      const choice=data.trail[index+1][2],answer=answers.get(index);
      const sent=Array.isArray(s.sendChoice)&&s.sendChoice[choice];
      if(sent)rows.push(`<p><b>Амир</b>${sent}</p>`);
      else if(answer!=='Вернуться к выбору')rows.push(`<p class="answer">Выбор: ${answer}</p>`);
    }
  });
  show('История диалогов',`<div class="log history" role="region" tabindex="0" aria-labelledby="title">${rows.join('')}</div>`+button('close','К чтению','primary'));
  const log=$('.history');log.scrollTop=log.scrollHeight;
}

const speeds={instant:'Сразу',fast:'Быстро',normal:'Обычно',slow:'Медленно'};
const interval={instant:0,fast:14,normal:28,slow:54};
// Time per visible character. Printing and reading run concurrently.
const tempos={brisk:35,regular:46,leisurely:58};
const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ru',{granularity:'grapheme'}):null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const canPrint=()=>data.motion&&!reduced.matches&&graphemes&&window.CSS?.highlights&&typeof Highlight==='function';
function speedControl(){
  return `<fieldset><legend>Появление текста</legend><div class="speeds">${Object.entries(speeds).map(([v,title])=>
    `<label><input type="radio" name="speed" value="${v}" ${data.speed===v?'checked':''}>${title}</label>`).join('')}</div></fieldset>`+
    (!canPrint()?'<span class="quiet">Сейчас текст появляется сразу: анимация отключена или недоступна.</span>':'')+
    '<fieldset><legend>Темп авточтения</legend><div class="speeds tempo">'+
    [['leisurely','Медленно'],['regular','Обычно'],['brisk','Быстро']].map(([value,label])=>
      `<label><input type="radio" name="tempo" value="${value}" ${data.tempo===value?'checked':''}>${label}</label>`).join('')+'</div></fieldset>';
}
function readingMenu(){
  const skip=canAdvance()&&seen.has(reader.signature);
  show('Чтение',speedControl()+button('history',icon('book')+'История диалогов')+button('art',icon('album')+'Только иллюстрация')+
    (canAdvance()?button('auto',icon('play')+'Авточтение','primary')+
      `<button class="ghost" data-action="skip" ${skip?'':'disabled'}>${icon('skip')}Пропуск прочитанного</button>`+
      `<span class="quiet">${skip?'До нового текста или выбора.':'Эту реплику ты ещё не проходил.'} Чтобы остановиться, коснись экрана или нажми пробел.</span>`:
      spareSlot()?button('calendar',icon('calendar')+'Есть время · открыть планы','primary'):
      '<span class="quiet">На развилках и в финале авточтение и пропуск недоступны.</span>')+
    '<span class="quiet">История — H, иллюстрация — I. Касание или Esc вернёт текст.</span>');
}
function cleanArt(on){
  dismiss();pauseReader();
  main.classList.toggle('clean',on);
  $('#returnArt').hidden=!on;
  (on?$('#returnArt'):$('.foot .readTools')||$('.ending .primary')).focus({preventScroll:true});
}

// Only the active page owns a reveal frame or a single advance timeout.
// Closing a panel never resumes automatic advancement in the background.
let reader={};
function canAdvance(){return !!reader.signature&&!reader.boundary}
function pauseReader(){
  clearTimeout(reader.timer);reader.timer=null;
  if(reader.mode){reader.mode='';updateTools()}
  finishPrint();
}
function updateTools(){
  const tools=$('.readTools');
  if(!tools)return;
  const mode=reader.mode;
  tools.innerHTML=mode?icon('pause')+(mode==='auto'?'Авто':'Пропуск'):icon('book')+'Чтение';
  tools.setAttribute('aria-label',mode?'Остановить '+(mode==='auto'?'авточтение':'пропуск'):'Чтение');
  tools.classList.toggle('active',!!mode);
}
function finishPrint(){
  if(!reader.printing)return;
  cancelAnimationFrame(reader.frame);reader.printing=false;
  CSS.highlights.delete('unread');
  for(const el of page.querySelectorAll('.waiting'))el.classList.remove('waiting');
  const choices=$('.choice');
  if(choices){
    choices.inert=false;
    if(document.activeElement===$('.reveal'))choices.focus({preventScroll:true});
    $('.reveal').hidden=true;$('.prompt').hidden=false;
  }
  scheduleAdvance();
}
// Reading starts with the first visible character, not the last one.
// Keep a full beat after even the slowest reveal; never race to catch up.
function autoHold(length,revealedMs=0){return 1050+Math.max(0,length*tempos[data.tempo]-revealedMs)}
function scheduleAdvance(){
  if(!reader.mode||reader.printing)return;
  const line=reader;
  const delay=line.mode==='skip'?210:autoHold(line.length,line.revealedMs);
  line.timer=setTimeout(()=>{
    if(line!==reader||!line.mode)return;
    if(document.hidden||modal.open||press||!canAdvance()||($('.feed')&&reviewing($('.feed'))))return pauseReader();
    step(undefined,line.mode);
  },delay);
}
function startMode(mode){
  pauseReader();
  if(!canAdvance()||document.hidden||(mode==='skip'&&!seen.has(reader.signature)))return;
  dismiss();
  if($('.feed'))latest();
  reader.mode=mode;updateTools();scheduleAdvance();
  $('.readTools').focus({preventScroll:true});
}
function beginLine(part,boundary,mode){
  const {signature,rows,channel}=part;
  const known=seen.has(signature);
  if(boundary||(mode==='skip'&&!known))mode='';
  reader={signature,boundary,mode,length:rows.reduce((n,r)=>n+r.text.length,0)};
  updateTools();
  $('#announcement').textContent=[channel,...rows.map(r=>`${r.who}${r.thought?', про себя':''}: ${r.text}`)].filter(Boolean).join('. ');
  if(!canPrint()||!interval[data.speed]||mode==='skip'||document.hidden||modal.open)return scheduleAdvance();

  // Mask a suffix of the original text node. Line breaks, italics, kerning,
  // chat scroll positions and the accessible text all stay unchanged.
  const nodes=Array.from(page.querySelectorAll('.stream .bubble:not(.sideMail),.thought em,.story p em,.story p:not(:has(em))')).slice(-rows.length);
  const offsets=[],ranges=[];
  for(const el of nodes){
    const node=el.lastChild;
    if(node?.nodeType!==Node.TEXT_NODE)return scheduleAdvance();
    const range=document.createRange();range.selectNodeContents(node);
    ranges.push(range);
    if(nodes.length>1)node.parentElement.closest('.thought,.bubble').classList.add('waiting');
    for(const {index,segment} of graphemes.segment(node.data))offsets.push([range,node,index+segment.length]);
  }
  if(!offsets.length)return scheduleAdvance();
  CSS.highlights.set('unread',new Highlight(...ranges));
  const choices=$('.choice');
  if(choices){choices.inert=true;$('.reveal').hidden=false;$('.prompt').hidden=true}
  const line=reader,start=performance.now();let count=0;
  line.printing=true;
  function tick(now){
    if(reader!==line||!line.printing)return;
    const end=Math.min(offsets.length,1+Math.floor((now-start)/interval[data.speed]));
    while(count<end){
      const [range,node,offset]=offsets[count++];
      if(!range.startOffset&&nodes.length>1)node.parentElement.closest('.thought,.bubble').classList.remove('waiting');
      range.setStart(node,offset);
    }
    if(count===offsets.length){
      if(line.mode==='auto')line.revealedMs=Math.min(now-start,offsets.length*interval[data.speed]);
      finishPrint();
    }
    else line.frame=requestAnimationFrame(tick);
  }
  tick(start);
}
function markRead(){
  if(reader.signature&&!reader.printing&&!seen.has(reader.signature)&&!($('.feed')&&reviewing($('.feed')))){
    seen.add(reader.signature);data.read.push(reader.signature);
  }
}
reduced.addEventListener('change',()=>{pauseReader();finishTyping()});
document.addEventListener('visibilitychange',pauseReader);
window.addEventListener('pagehide',pauseReader);
