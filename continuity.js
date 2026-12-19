'use strict';
// A chapter break is a step in the active trail, not a lookup in the album.
// Capture this list before any later episodes register their own endings.
const volumeOne=Object.keys(endings);
const partners={draw:'Амина',firstPrint:'Амина',skate:'Аделина',sideB:'Аделина',
  star:'Настя',credits:'Настя',forks:'Камила',doorbell:'Камила',shift:'Белла',recording:'Белла'};
function weekAhead(s){
  const from=volumeOne.find(id=>s[id]);
  if(!from)return null;
  // Confessing to friends or to Bella did not withdraw a result at the dean's office.
  const exam=s.admit?'retake':s.own?'pass':'listed';
  const score=s.own?soloScore(s):s.four?96:null;
  const told=s.admit?'faculty':s.apology?'both':s.lie&&s.group?'friends':s.lie?'caught':s.halfTruth?'partial':'own';
  const previous=promises.find(p=>s[p.flag]);
  const cancelled=previous&&s['cancel_'+previous.flag]?previous.name:null;
  const pending=previous&&!cancelled&&(s.priorities||s.shift)?previous.flag:null;
  const turnedDown=s.declineDate||s.rainCheck||s.quietCar?outing(s)?.name:null;
  return {from,exam,score,told,partner:partners[from]||null,cancelled,pending,turnedDown,
    // An unanswered question on the quay and tickets left unused are not dates.
    inviteSaturday:!!s.draw,rink:!!(s.sideB||s.tea||s.honest&&s.keynote),
    cinema:!!s.star,writeFirst:!!s.shift};
}
