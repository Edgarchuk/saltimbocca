'use strict';
const tracks={
  december:'Декабрь в Затоне',lunch:'Большая перемена',lights:'Под гирляндами',paper:'Сто вопросов',
  watercolour:'Акварельный декабрь',flip:'Сторона Б',detour:'Не по расписанию',forks:'Две вилки',
  terminus:'Последний трамвай',exhibit:'Согласно предоставленным материалам'
};
// Events, not speakers: the sketchbook, record shop, photo strip, supper,
// tram ride and Edgar's increasingly dubious supporting evidence.
const cues={
  watercolour:'paperCity snowCat littleBell snowPage returnBook saturdayFive lastMinute listenThrough callLater heldDoor firstListener draw margin firstCopy circulation studio firstPrint',
  flip:'oneSeat eyesShut fourHands duetForTwo leftSkate simulator oneWatch swapStool listen turntable encore piano sideB',
  detour:'takeSeven firstWord behindCamera outtake fifthTicket noFlash windowSeat teaAgain develop keepTwo noticeboard trees star cinema credits',
  forks:'guestList formalGuest goFirst houseKey cakeTomorrow twoCrumbs keptWord unsteadyChair cafe more crumbs table forks apron onion batch kitchen doorbell',
  terminus:'routeHome anotherStop answerTone oneWay facultyCall onTheLanding runningWater askMilana tellNow stillHere trackTwo twoStops writeAsPromised rideAlong oneEar transfer loopLine recording',
  exhibit:'firstQuestion familyReel turnip twoChairs otherChair clubTomorrow loan practiceDoor eleventh sixthPlace assistant walkHome brothers cashier gameNight doubles',
  lunch:'theLastBell lostGlove oralExam noExam twoMinutes token lastDesk tin confidence goodLuck unwrap bench rollCall mission wakeCall soloAlarm spin storage sundayChat workshop cheatSheet breakTime attendance neighbor arrivals buffet seven congratulate corridor mandarin lunch print copies notice cards duo club together stayIn openHouse',
  lights:'getTogether longTable tuneIn radioRoom afterCredits drawing aigul ride scarf meet honest aWalk dWalk skate cat tea vestibule pickup shift',
  paper:'windowPact acceptMark returnMark writtenAgain thirdLine keepSeat giveSeat paperAgain secondPaper candidate ownUp lateNote inside readBoth byHeart fiveNames variant split noDeal four writeSolo results halfTruth trust forwarded comeClean night call saved exam key admit lie alone'
};
function theme(id){return Object.keys(cues).find(k=>cues[k].split(' ').includes(id))||'december'}
function ambience(id,i){
  if(['windowPact','firstQuestion','lostGlove','oralExam','noExam','corridor','token','bench','congratulate','landing','key','halfTruth','admit'].includes(id))return 'hallway';
  if(['guestList','formalGuest','goFirst','routeHome','anotherStop','answerTone','oneWay','paperCity','snowCat','littleBell','snowPage','toStop','stop','free','aWalk','dWalk'].includes(id))return 'flurry';
  if(['ride','scarf','quiz','cat','rideAlong','transfer','oneEar'].includes(id))return 'wheels';
  if(['theLastBell','cafe','more','crumbs','table','forks'].includes(id))return 'cups';
  // September, heard only while Kamila remembers getting caught in the rain.
  if(id==='kitchen'&&i===2)return 'glass';
  return '';
}
const periods={watercolour:45,flip:48,detour:48,forks:48,terminus:60,exhibit:45,
  hallway:16,flurry:16,wheels:16,cups:16,glass:16};
let fxContext,fxBus,musicBus,master,noiseBuffer,soundStarted=false;
let activeTrack='',requestedTrack='december',room='',sceneId='';
const effectsOn=()=>data.effects;
const accents=new Set();
function hush(){
  for(const node of accents)node.stop();
  accents.clear();
}
function unlock(){
  if(!window.AudioContext)return;
  if(!fxContext){
    try{fxContext=new AudioContext({sampleRate:32000})}catch{fxContext=new AudioContext()}
    fxContext.addEventListener('statechange',updateMusicButton);
    master=fxContext.createGain();master.connect(fxContext.destination);
    musicBus=fxContext.createGain();musicBus.connect(master);
    fxBus=fxContext.createGain();fxBus.connect(master);
    noiseBuffer=fxContext.createBuffer(1,fxContext.sampleRate*4,fxContext.sampleRate);
    const samples=noiseBuffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  if(fxContext.state!=='running')fxContext.resume().catch(()=>{});
}
// One in-flight request and one decoded cycle per lane. Fade to silence before
// starting the next source, even if an earlier fetch finishes out of order.
class Loop {
  constructor(level){this.level=level;this.name='';this.until=0}
  get paused(){return !this.node}
  stop(immediate){
    this.request?.abort();clearTimeout(this.timeout);
    if(this.node){
      const now=fxContext.currentTime,end=now+(immediate?0:.14);
      const gain=this.gain.gain;
      const level=this.level*Math.max(0,Math.min(1,(now-this.start)/.32));
      gain.cancelScheduledValues(now);gain.setValueAtTime(level,now);
      gain.linearRampToValueAtTime(0,end);this.node.stop(end);
      this.until=Math.max(end,this.until);this.node=null;
    }
  }
  async select(name){
    if(name===this.name)return;
    this.stop(!name);this.name=name;this.failed=false;
    if(this===music)activeTrack='';
    if(!name)return;
    const request=this.request=new AbortController();
    const fail=()=>{
      if(this.request!==request||!this.name)return;
      request.abort();this.failed=true;
      if(this===music){updateMusicButton();updatePlayer()}
    };
    this.timeout=setTimeout(fail,9000);
    try{
      const url=name==='december'?'december.mp3':`sound/${name}.mp3`;
      const response=await fetch(url,{signal:request.signal});
      if(!response.ok)throw Error('audio');
      const buffer=await fxContext.decodeAudioData(await response.arrayBuffer());
      if(request.signal.aborted)return;
      const period=periods[name];
      if(period&&buffer.duration<period+.3)throw Error('short audio');
      const node=fxContext.createBufferSource(),gain=fxContext.createGain();
      node.buffer=buffer;node.loop=true;
      if(period){
        // Both margins are copies of the cycle. Blend the last 25 ms into
        // the matching preroll to remove even small lossy codec differences.
        const n=Math.round(buffer.sampleRate*period),a=Math.round((buffer.length-n)/2);
        const tail=Math.round(buffer.sampleRate*.025);
        for(let c=0;c<buffer.numberOfChannels;c++){
          const pcm=buffer.getChannelData(c);
          for(let k=1;k<=tail;k++)pcm[a+n-k]=pcm[a-k]+(pcm[a+n-k]-pcm[a-k])*(k-1)/tail;
        }
        node.loopStart=a/buffer.sampleRate;node.loopEnd=(a+n)/buffer.sampleRate;
      }
      node.connect(gain);gain.connect(this===music?musicBus:fxBus);
      this.start=Math.max(this.until,fxContext.currentTime);
      gain.gain.setValueAtTime(0,this.start);gain.gain.linearRampToValueAtTime(this.level,this.start+.32);
      node.start(this.start,node.loopStart);this.node=node;this.gain=gain;
      if(this===music){activeTrack=name;updateMusicButton();updatePlayer()}
    }catch{if(!request.signal.aborted)fail()}
    finally{if(request===this.request)clearTimeout(this.timeout)}
  }
}
const music=new Loop(.42),environment=new Loop(.23);
function score(id,next=theme(id)){
  if(sceneId!==id){hush();sceneId=id}
  requestedTrack=next;
  room=ambience(id,current()?.[1]);
  syncAudio();
}
function syncAudio(){
  if(!fxContext)return;
  const audible=!document.hidden&&soundStarted;
  musicBus.gain.value=audible&&data.music?1:0;
  fxBus.gain.value=audible&&effectsOn()?1:0;
  if(!audible||!effectsOn())hush();
  music.select(audible&&data.music?requestedTrack:'');
  environment.select(audible&&effectsOn()?room:'');
}
function musicEngaged(){
  return data.music&&soundStarted&&!music.failed&&fxContext?.state==='running';
}
function updateMusicButton(){
  const button=$('#music'),on=musicEngaged(),retry=data.music&&music.failed;
  const label=retry?'Повторить загрузку':on?'Выключить музыку':'Включить музыку';
  button.innerHTML=icon(retry?'repeat':on?'music':'mute')+'<span>'+label+'</span>';
  button.setAttribute('aria-label',label);
  button.title=label;
}
function setSound(gesture=false){
  if(gesture)soundStarted=true;
  const audible=soundStarted&&!document.hidden&&(data.music||effectsOn());
  if(audible){
    // Opt into media playback where the browser exposes an audio session.
    if(gesture&&data.music&&navigator.audioSession){
      try{navigator.audioSession.type='playback'}catch{}
    }
    try{unlock()}catch{updateMusicButton();return}
    if(gesture&&music.failed)music.select('');
  }
  if(fxContext){
    master.gain.value=audible?1:0;
    syncAudio();
    if(!audible)fxContext.suspend().catch(()=>{});
  }
  updateMusicButton();
}
function envelope(source,input,delay,duration,level,attack){
  const t=fxContext.currentTime+delay, gain=fxContext.createGain();
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(level,t+attack);
  gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
  accents.add(source);source.onended=()=>accents.delete(source);
  input.connect(gain);gain.connect(fxBus);source.start(t);source.stop(t+duration+.01);
}
function tone(freq,delay,duration,level,end=freq){
  const osc=fxContext.createOscillator(),t=fxContext.currentTime+delay;
  osc.frequency.setValueAtTime(freq,t);osc.frequency.linearRampToValueAtTime(end,t+duration);
  envelope(osc,osc,delay,duration,level,.014);
}
function rustle(freq,delay,duration,level,attack=.012){
  const noise=fxContext.createBufferSource(),filter=fxContext.createBiquadFilter();
  noise.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.75;
  noise.connect(filter);envelope(noise,filter,delay,duration,level,attack);
}
// One little brass bell, heard live or in the last voice message. Trigger
// only on a forward step, never on a repaint, a restore or the final card.
function ringBell(id,i){
  if(!soundStarted||!effectsOn()||!fxContext||document.hidden)return;
  if(i!==(scenes[id].chime??({longTable:2,radioRoom:2,afterCredits:0})[id]))return;
  const volume=id==='afterCredits' ? .48 : 1;
  for(const [hz,duration,level] of [[987,1.8,.038],[992,1.36,.017],[2345,.96,.012],[3720,.48,.006]]){
    tone(hz,0,duration,level*volume);
    tone(hz,.23,duration*.8,level*volume*.52);
  }
}
function effect(id){
  if(!fxContext||!effectsOn()||document.hidden)return;
  if(scenes[id]?.place.startsWith('Сообщения')){
    tone(740,0,.26,.042);tone(988,.072,.44,.037);
  }else if(['start','rules','copies','exam'].includes(id)){
    rustle(1700,0,.38,.065,.044);rustle(3800,.07,.29,.035,.065);
  }else if(['corridor','landing','vestibule','free','aWalk','dWalk'].includes(id)){
    for(let n=0;n<3;n++){
      const at=n*.38;tone(114,at,.12,.04,54);rustle(n===1?830:630,at,.28,.09);
      if(scenes[id].art==='snow')rustle(3020,at+.05,.34,.047,.045);
    }
  }else if(id==='stop'||id==='ride'){
    tone(64,0,3.8,.044,91);rustle(118,0,3.9,.26,.68);rustle(980,.4,1.3,.063,.17);
  }else if(['buffet','mandarin','cafe','table'].includes(id)){
    for(const f of [1320,2040,2830])tone(f,.09,.55,.013);
    rustle(330,0,2.1,.07,.2);
  }
}
function soundMenu(){
  show('Настройки',speedControl()+`<span class="quiet">Сейчас: «${tracks[requestedTrack]}»</span>`+
    [['track','Музыка',data.music],['effects','Звуки окружения',effectsOn()],['motion','Анимация',data.motion],['snow','Снег',data.snow]].map(([key,title,on])=>
      `<button class="ghost setting" data-action="${key}" aria-pressed="${on}">${title}<span>${on?'Вкл':'Выкл'}</span></button>`).join('')+
    (matchMedia('(prefers-reduced-motion: reduce)').matches?'<p>Системная настройка уменьшения движения отключает анимацию и снег.</p>':'')+
    button('menu',icon('back')+'Меню'));
}
