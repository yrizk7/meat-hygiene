'use strict';
const $=id=>document.getElementById(id),V=document.querySelector('video'),drawer=$('drawer'),body=$('content');
const reels=window.REELS.map(r=>({
 ...r,group:'Lecture '+r.id[0],part:Number(r.id[1]),thumb:'l'+r.id[0],reviewAt:r.cues.notes[0]
})).concat(window.EXTRA_REELS||[]);
const groups=new Map();
for(const reel of reels){
 if(!groups.has(reel.group))groups.set(reel.group,[]);
 groups.get(reel.group).push(reel);
}
$('total').textContent=reels.length+' reels';
const shapes={feed:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',save:'<path d="M6 21V5a2 2 0 012-2h8a2 2 0 012 2v16l-6-4z"/>',shuffle:'<path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5m4-5C15.5 7 17 6 19 6h2m-3-3 3 3-3 3"/>',search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',list:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',book:'<path d="M12 6Q9 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14"/>',quiz:'<path d="M9 9a3 3 0 116 0c0 2-3 2-3 4m0 3v.25M5 3h14a2 2 0 012 2v12a2 2 0 01-2 2h-5l-4 3v-3H5a2 2 0 01-2-2V5a2 2 0 012-2Z"/>',share:'<path d="m14 3 8 8-8 8v-5c-5 0-9 1-12 6 1-9 5-12 12-12z"/>',next:'<path d="m6 5 10 7-10 7zM19 5v14"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',play:'<path d="M6 4v16l14-8Z"/>',pause:'<path d="M6 5h3v14H6zm9 0h3v14h-3z"/>',sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',loop:'<path d="m16 2 3 3-3 3M4 12V9a4 4 0 014-4h11m-11 17-3-3 3-3m12-4v3a4 4 0 01-4 4H5"/>',expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',check:'<path d="m4 12 5 5L20 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+shapes[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const read=()=>{try{return JSON.parse(localStorage.getItem('mh-reels-v1'))||{}}catch{return {}}};
const state={saved:[],done:[],scores:{},...read()};const persist=()=>{try{localStorage.setItem('mh-reels-v1',JSON.stringify(state))}catch{}};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s)%60).padStart(2,'0');
const partLabel=(r,short=false)=>(short?r.group.replace('Lecture ','L'):r.group)+' · Part '+r.part;
const stamp=(r,p)=>esc(partLabel(r,true))+' · '+(r.reviewAt==null?'PDF pp. ':'PDF p. ')+esc(r.id==='22'?p-12:p);
const ids=reels.map(r=>r.id),current=()=>reels[pos],curId=()=>current().id;
for(const key of ['saved','done'])state[key]=[...new Set(state[key])].filter(id=>ids.includes(id));
let pos=0,rate=1,autoResume=false,loop=false,shuffle=false,timer=0,lastWheel=0,order=[...ids],touched=false;
function say(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,1850)}
function label(id,text){$(id).setAttribute('aria-label',text);$(id).title=text}
function soundUI(){$('sound').innerHTML=icon(V.muted?'mute':'sound');label('sound',V.muted?'Unmute narration':'Mute narration')}
function playUI(){let paused=V.paused;$('paused').hidden=!paused||V.error;$('paused').innerHTML=icon('play');$('play').innerHTML=icon(paused?'play':'pause');label('play',paused?'Play':'Pause');label('hit',paused?'Play video':'Pause video')}
function resume(){if(drawer.open)return;V.play().catch(e=>{if(e.name==='NotAllowedError'&&!V.muted){V.muted=true;soundUI();V.play().catch(playUI)}else playUI()})}
function toggle(){if(V.paused)resume();else V.pause()}
function nav(reveal=false){
 $('courses').innerHTML=Array.from(groups.values(),parts=>{
  const r=parts[0],active=current().group===r.group,done=parts.every(p=>state.done.includes(p.id));
  const buttons=active?'<div class="parts">'+parts.map(p=>{
   const selected=p.id===curId();
   return '<button class="'+(selected?'active':'')+'" data-go="'+p.id+'">'+(selected?icon('play'):'')+'Part '+p.part+'</button>';
  }).join('')+'</div>':'';
  return '<div class="courseRow '+(active?'current':'')+'"><button class="course" data-go="'+r.id+'"><img src="'+r.thumb+'.webp" alt=""><span><small>'+esc(r.group)+'</small>'+esc(r.topic)+'</span>'+(done?icon('check'):'')+'</button>'+buttons+'</div>';
 }).join('');
 if(reveal)$('courses').querySelector('.current')?.scrollIntoView({block:'nearest'});
 $('watched').textContent=state.done.length+' / '+ids.length;$('bars').innerHTML=ids.map(k=>'<i class="'+(state.done.includes(k)?'done':'')+'"></i>').join('');
 const saved=state.saved.includes(curId());$('save').setAttribute('aria-pressed',saved);$('save').querySelector('span').textContent=saved?'Saved':'Save';label('save',saved?'Remove from saved':'Save reel');$('count').hidden=!state.saved.length;$('count').textContent=state.saved.length;
 $('shuffle').setAttribute('aria-pressed',shuffle);$('feed').classList.toggle('selected',!shuffle);$('shuffle').classList.toggle('selected',shuffle);
}
function markWatched(){if(!state.done.includes(curId())){state.done.push(curId());persist();nav()}}
function tick(){
 const t=V.currentTime||0,r=current(),d=r.cues.duration;
 $('screen').classList.toggle('reading',r.reviewAt!=null&&t>=r.reviewAt-.04);
 $('time').textContent=clock(t)+' / '+clock(Math.round(d));$('seek').max=d;$('seek').value=t;
 $('seek').style.setProperty('--played',t/d*100+'%');$('seek').setAttribute('aria-valuetext',clock(t)+' of '+clock(d));
 if(!V.paused&&t>=(r.reviewAt!=null?r.reviewAt-.25:d-1))markWatched();
}
function select(id,t=0,autoplay=true){
 if(!ids.includes(id))return;autoResume=false;if(drawer.open)drawer.close();pos=ids.indexOf(id);let r=current();
 try{history.replaceState(null,'','#'+id)}catch{}document.title=r.title+' · Meat Hygiene';
 $('title').textContent=r.title;$('ident').textContent=partLabel(r,true);$('counter').textContent=(order.indexOf(id)+1)+' / '+ids.length;
 $('retry').hidden=true;V.pause();V.autoplay=autoplay;V.poster=id+'.webp';V.setAttribute('aria-label',r.title+' with open captions');V.src=id+'.mp4';V.load();V.playbackRate=rate;V.currentTime=t;
 V.onloadedmetadata=()=>{V.playbackRate=rate;if(t)V.currentTime=t;if(!autoplay||drawer.open)V.pause();tick()};
 if(autoplay)resume();else V.pause();tick();nav(true);playUI();soundUI();if(t===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('screen').animate([{opacity:.55,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:190})}
function step(delta){select(order[(order.indexOf(curId())+delta+order.length)%order.length])}
function randomize(){shuffle=!shuffle;order=[...ids];if(shuffle){order=ids.filter(id=>id!==curId());for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}order.unshift(curId());step(1)}else{$('counter').textContent=(pos+1)+' / '+ids.length;nav()}say(shuffle?'Shuffle on':'Lecture order restored')}
function save(){let s=state.saved;if(s.includes(curId())){s.splice(s.indexOf(curId()),1);say('Removed from saved')}else{s.push(curId());say('Reel saved')}persist();nav()}
function show(title,html){if(!drawer.open){autoResume=!V.paused&&!V.ended;V.pause();drawer.showModal()}$('panelTitle').textContent=title;body.innerHTML=html;drawer.scrollTop=0;$('close').focus({preventScroll:true})}
function item(id){
 const r=reels[ids.indexOf(id)],score=id in state.scores?' · Quiz '+state.scores[id]+'/'+r.quiz.length:'';
 return '<button class="reelItem '+(curId()===id?'active':'')+'" data-go="'+id+'"><img alt="" src="'+r.thumb+'.webp"><span><small>'+esc(partLabel(r))+' · '+clock(Math.round(r.cues.duration))+score+'</small>'+esc(r.title)+'</span>'+icon(state.done.includes(id)?'check':'play')+'</button>';
}
function library(saved=false){const list=saved?[...state.saved].reverse():ids;show(saved?'Saved reels':'All lectures',(!saved?'<div class="flex"><small>'+state.done.length+' of '+ids.length+' reels watched</small><button class="flat" id="details">About these reels</button></div><p></p>':'')+(list.length?list.map(item).join(''):'<p>Save a reel with the bookmark button to keep it here for revision.</p><button class="secondary" id="browse">Browse all reels</button>'))}
function note(r,i,mode='notes'){
 const ref=mode==='notes'?r.notes:r.scenes,[p,title,txt]=ref[i],t=r.cues[mode][i];
 const pause=mode==='notes'&&r.reviewAt!=null;
 return '<article class="item"><div class="noteHead"><small>'+stamp(r,p)+'</small><button data-jump="'+r.id+'" data-at="'+t+'" data-mode="'+(pause?'card':'play')+'">'+icon(pause?'clock':'play')+clock(t)+'</button></div><h3>'+esc(title)+'</h3><p dir="auto">'+esc(txt)+'</p></article>';
}
function notes(mode='notes'){
 const r=current(),isNotes=mode==='notes',file=r.group.replaceAll(' ','-')+'-Part-'+r.part+'.mp4';
 const hint=isNotes&&r.reviewAt!=null?'Tap a time to pause on that review card.':'Tap a time to play from that scene.';
 show(r.title,'<div class="flex"><small>'+esc(partLabel(r))+'</small><a class="download" href="'+r.id+'.mp4" download="'+file+'">Get MP4</a></div>'+
  '<div class="tabs"><button data-tab="notes" class="'+(isNotes?'active':'')+'">Study notes</button><button data-tab="chapters" class="'+(!isNotes?'active':'')+'">Transcript</button></div>'+
  '<small>'+hint+'</small><p></p>'+(isNotes?r.notes:r.scenes).map((_,i)=>note(r,i,mode)).join(''));
}
function search(){
 show('Find a study note','<input type="search" class="find" aria-label="Search all notes" placeholder="Try lairage, tapeworms or TB" id="query"><div id="result"></div>');
 const field=$('query');
 function results(){
  const q=field.value.trim().toLowerCase(),found=[];
  if(!q){$('result').innerHTML='<small>Search all '+ids.length+' reels or choose one below.</small><p></p>'+ids.map(item).join('');return}
  for(const r of reels){
   const match=[r.title,r.topic,r.group].some(s=>s.toLowerCase().includes(q));
   if(match)found.push(item(r.id));
   r.notes.forEach(([,h,t],i)=>{if((h+' '+t).toLowerCase().includes(q))found.push(note(r,i))});
  }
  $('result').innerHTML='<p>'+found.length+(found.length===1?' result':' results')+'</p>'+found.join('');
 }
 field.oninput=results;field.focus();results();
}
function quiz(k=0,score=0){const r=current();if(k===r.quiz.length){state.scores[r.id]=score;persist();show('Quiz complete','<small>'+esc(r.title)+'</small><h2 class="quizQ">'+score+' out of '+k+' correct</h2><button id="advance" class="primary">Next reel</button><button class="secondary" id="redo">Try again</button><button class="secondary" id="again">Replay reel</button>');return}
 const [question,answers,correct,why]=r.quiz[k];show('Quick quiz','<small>'+esc(partLabel(r))+' · Question '+(k+1)+' of '+r.quiz.length+'</small><h3 class="quizQ">'+esc(question)+'</h3>'+answers.map((a,i)=>'<button class="answer"><b>'+String.fromCharCode(65+i)+'</b>'+esc(a)+'</button>').join('')+'<div class="feedback" id="explain"></div>'+(V.ended?'<button id="advance" class="secondary">Skip to next reel</button><button id="again" class="secondary">Replay reel</button>':''));
 const buttons=[...body.querySelectorAll('.answer')];buttons.forEach((btn,i)=>btn.onclick=()=>{buttons.forEach(b=>b.disabled=true);const right=i===correct;buttons[correct].classList.add('correct');if(!right)btn.classList.add('wrong');$('explain').innerHTML=(right?'<b class="good">Correct</b>':'<b class="miss">The answer is '+String.fromCharCode(65+correct)+'.</b>')+'<p>'+esc(why)+'</p><button class="primary" id="proceed">'+(k===r.quiz.length-1?'See results':'Next question')+'</button>';$('proceed').onclick=()=>quiz(k+1,score+Number(right));$('proceed').focus();})}
function about(){
 show('About these reels','<h3>Meat Hygiene</h3><p>These '+ids.length+' narrated reels cover lectures 1–9, parasites, postmortem inspection and bacterial diseases. Each topic has two parts.</p><p>Swipe up or down, scroll or use the arrow keys to change reels. Press space to pause, M for sound and / to search. Open Notes for the transcript, study notes and MP4 download.</p><p>Time buttons open the review cards in lectures 1–6 and play the matching scenes in the other reels. Page numbers include each PDF cover. A page range refers to the whole reel. Lecture 2 uses two separate handouts.</p><p>Finish the narration to mark a reel as watched. Quizzes open at the end unless you turn on looping. This browser stores progress, quiz scores and bookmarks.</p><p>These summaries are for revision. Check inspection decisions and certification rules with your instructor and the relevant veterinary authority.</p>');
}
async function share(){const url=location.protocol==='file:'?'https://yrizk7.github.io/meat-hygiene/#'+curId():location.href;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:document.title,url});else {await navigator.clipboard.writeText(url);say('Reel link copied')}}catch(e){if(e.name!=='AbortError'){show('Share this reel','<input id="link" class="find" readonly aria-label="Reel link">');$('link').value=url;$('link').select()}}}
$('close').onclick=()=>drawer.close();drawer.addEventListener('close',()=>{if(autoResume&&!drawer.open)resume();autoResume=false});drawer.addEventListener('click',e=>{if(e.target===drawer){const a=drawer.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)drawer.close()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.go)return select(d.go);if(d.jump)return select(d.jump,+d.at+(d.mode==='card' ? 0.12 : 0),d.mode==='play');if(d.tab)return notes(d.tab);const cb={home:()=>select('11'),feed:()=>{if(shuffle)randomize();else library()},mobileList:()=>library(),which:()=>library(),saved:()=>library(true),browse:()=>library(),search,shuffle:randomize,save,quiz:()=>quiz(),redo:()=>quiz(),about,details:about,notes:()=>notes(),share,play:toggle,hit:()=>{if(!touched)toggle()},up:()=>step(-1),down:()=>step(1),next:()=>step(1),advance:()=>step(1),again:()=>select(curId()),retry:()=>select(curId()),sound:()=>{V.muted=!V.muted;soundUI();if(!V.muted&&V.paused)resume()},speed:()=>{rate=({1:1.25,1.25:1.5,1.5:2,2:1})[rate];V.playbackRate=rate;$('speed').textContent=rate+'×';$('speed').classList.toggle('on',rate!==1)},loop:()=>{loop=!loop;V.loop=loop;$('loop').setAttribute('aria-pressed',loop);say(loop?'Loop on':'Quiz after each reel')},expand:()=>{if(document.fullscreenElement)document.exitFullscreen();else if($('screen').requestFullscreen)$('screen').requestFullscreen().catch(()=>say('Full screen unavailable'));else if(V.webkitEnterFullscreen)V.webkitEnterFullscreen()}}[b.id];if(cb)cb()});
$('seek').oninput=e=>{V.currentTime=+e.target.value;tick()};V.ontimeupdate=tick;V.onplay=V.onpause=playUI;V.onended=()=>{markWatched();if(!loop&&!drawer.open)quiz()};V.onerror=()=>{$('retry').hidden=false;playUI()};V.onvolumechange=soundUI;
let start=null;$('view').addEventListener('touchstart',e=>{touched=false;start=e.touches.length===1&&!e.target.closest('.controls,.tools,.now')?e.touches[0]:null},{passive:true});$('view').addEventListener('touchend',e=>{if(!start)return;let q=e.changedTouches[0],dy=start.clientY-q.clientY,dx=start.clientX-q.clientX;start=null;if(Math.abs(dy)>42&&Math.abs(dy)>Math.abs(dx)){if(e.cancelable)e.preventDefault();touched=true;step(Math.sign(dy));setTimeout(()=>touched=false,350)}},{passive:false});
$('view').addEventListener('wheel',e=>{if(drawer.open||e.ctrlKey||Math.abs(e.deltaY)<14||e.target.closest('input'))return;e.preventDefault();if(performance.now()-lastWheel>570){step(Math.sign(e.deltaY));lastWheel=performance.now()}},{passive:false});
document.addEventListener('keydown',e=>{if(drawer.open||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT')return;if(e.key===' '&&e.target.tagName==='BUTTON'&&e.target!==$('hit'))return;let f={ArrowDown:()=>step(1),ArrowUp:()=>step(-1),ArrowLeft:()=>V.currentTime=Math.max(0,V.currentTime-5),ArrowRight:()=>V.currentTime=Math.min(V.duration||0,V.currentTime+5),' ':toggle,m:()=>$('sound').click(),'/':search,s:save,n:()=>notes(),q:()=>quiz()}[e.key];if(f){e.preventDefault();f()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)V.pause()});window.addEventListener('hashchange',()=>select(location.hash.slice(1)));V.muted=true;select(ids.includes(location.hash.slice(1))?location.hash.slice(1):'11');

