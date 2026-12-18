'use strict';
// One streaming music element. Foley is synthesised locally, only after a gesture.
const tracks={december:'Декабрь в Затоне',lunch:'Большая перемена',lights:'Под гирляндами',paper:'Сто вопросов'};
const cues={
  lunch:'twoMinutes token lastDesk tin confidence assistant goodLuck unwrap bench rollCall mission wakeCall soloAlarm spin storage sundayChat workshop cheatSheet breakTime attendance neighbor arrivals buffet seven congratulate corridor mandarin lunch print copies notice cards duo walkHome brothers cashier club gameNight doubles together stayIn openHouse apron onion develop noticeboard',
  lights:'drawing aigul cafe more crumbs ride scarf meet honest aWalk dWalk draw skate cat tea trees star table forks vestibule pickup shift margin firstCopy circulation listen turntable encore keepTwo batch rideAlong oneEar transfer studio firstPrint piano sideB cinema credits kitchen doorbell loopLine recording',
  paper:'variant split noDeal four writeSolo results halfTruth trust forwarded comeClean night call saved exam key admit lie alone'
};
function theme(id){return Object.keys(cues).find(k=>cues[k].split(' ').includes(id))||'december'}
let fxContext,noiseBuffer,fxBus,fadeTimer,activeTrack='december',requestedTrack='december';
let soundStarted=false;
const effectsOn=()=>data.effects??data.music;
function startEffects(){
  if(!effectsOn()||!window.AudioContext)return;
  if(!fxContext){
    fxContext=new AudioContext();fxBus=fxContext.createGain();fxBus.connect(fxContext.destination);
    noiseBuffer=fxContext.createBuffer(1,fxContext.sampleRate*4,fxContext.sampleRate);
    const samples=noiseBuffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  if(fxContext.state!=='running')fxContext.resume().catch(()=>{});
}
function envelope(source,input,delay,duration,level,attack){
  const t=fxContext.currentTime+delay, gain=fxContext.createGain();
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(level,t+attack);
  gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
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
function playTrack(){
  if(!data.music||document.hidden||!soundStarted)return;
  music.play().catch(e=>{
    if(e.name!=='AbortError'&&data.music&&!document.hidden&&music.paused){
      data.music=false;setSound();save();
    }
  });
}
function score(id){
  const next=theme(id);
  if(next===requestedTrack)return;
  requestedTrack=next;
  clearInterval(fadeTimer);
  function switchTrack(){
    if(activeTrack!==next){
      activeTrack=next;music.src=next==='december'?'december.mp3':`sound/${next}.mp3`;
    }
    music.volume=.42;playTrack();
  }
  if(!data.music||music.paused||activeTrack===next)return switchTrack();
  // Don't rely on writable volume on iOS. The swap always happens after eight ticks.
  let tick=0;
  fadeTimer=setInterval(()=>{
    tick++;music.volume=.42*(1-tick/8);
    if(tick===8){clearInterval(fadeTimer);switchTrack()}
  },35);
}
function setSound(gesture=false){
  if(gesture){soundStarted=true;startEffects()}
  $('#music').innerHTML=icon(data.music?'music':'mute');
  $('#music').setAttribute('aria-pressed',String(data.music));
  if(fxContext){
    fxBus.gain.value=effectsOn()&&!document.hidden?1:0;
    if(!effectsOn()||document.hidden)fxContext.suspend().catch(()=>{});
    else if(soundStarted)fxContext.resume().catch(()=>{});
  }
  if(!data.music||document.hidden){music.pause();return}
  music.volume=.42;playTrack();
}
function soundMenu(){
  show('Звук и движение',`<span class="quiet">Сейчас: «${tracks[requestedTrack]}»</span>`+
    [['track','Музыка',data.music],['effects','Звуки окружения',effectsOn()],['motion','Анимация',data.motion],['snow','Снег',data.snow]].map(([key,title,on])=>
      `<button class="ghost setting" data-action="${key}" aria-pressed="${on}">${title}<span>${on?'Вкл':'Выкл'}</span></button>`).join('')+
    (matchMedia('(prefers-reduced-motion: reduce)').matches?'<p>Системная настройка уменьшения движения отключает анимацию и снег.</p>':'')+
    button('menu',icon('back')+'Меню'));
}
