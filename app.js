'use strict';
const $=id=>document.getElementById(id),V=document.querySelector('video'),drawer=$('drawer'),body=$('content');
const isScope=document.documentElement.dataset.subject==='scope';
const courseTitle=isScope?'Endoscopy & Ultrasound':'Meat Hygiene';
const storageName=isScope?'endo-reels-v1':'mh-reels-v1';
const reels=isScope?window.SCOPE_REELS:window.REELS.map(r=>({
 ...r,group:'Lecture '+r.id[0],part:Number(r.id[1]),thumb:'l'+r.id[0],reviewAt:r.cues.notes[0]
})).concat(window.EXTRA_REELS, window.MORE_REELS);
const groups=new Map();
for(const reel of reels){
 if(!groups.has(reel.group))groups.set(reel.group,[]);
 groups.get(reel.group).push(reel);
}
const shapes={feed:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',save:'<path d="M6 21V5a2 2 0 012-2h8a2 2 0 012 2v16l-6-4z"/>',shuffle:'<path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5m4-5C15.5 7 17 6 19 6h2m-3-3 3 3-3 3"/>',search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',list:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',book:'<path d="M12 6Q9 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14"/>',quiz:'<path d="M9 9a3 3 0 116 0c0 2-3 2-3 4m0 3v.25M5 3h14a2 2 0 012 2v12a2 2 0 01-2 2h-5l-4 3v-3H5a2 2 0 01-2-2V5a2 2 0 012-2Z"/>',share:'<path d="m14 3 8 8-8 8v-5c-5 0-9 1-12 6 1-9 5-12 12-12z"/>',next:'<path d="m6 5 10 7-10 7zM19 5v14"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',play:'<path d="M6 4v16l14-8Z"/>',pause:'<path d="M6 5h3v14H6zm9 0h3v14h-3z"/>',sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',loop:'<path d="m16 2 3 3-3 3M4 12V9a4 4 0 014-4h11m-11 17-3-3 3-3m12-4v3a4 4 0 01-4 4H5"/>',expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',check:'<path d="m4 12 5 5L20 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'};

Object.assign(shapes,{
 swap:'<path d="M3 7h17l-4-4M21 17H4l4 4"/>',
 photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m3 18 6-5 4 3 3-4 5 5"/>',
 zoom:'<circle cx="10" cy="10" r="7.4"/><path d="M15 15l6 6M6.5 10h7M10 6.5v7"/>',
 home:'<path d="M2 10 12 2l10 8v11h-7v-7H9v7H2z"/>',
 heart:'<path d="M12 21C9 19 1.7 14 1.7 7.9 1.7 2.4 8.3.6 12 5.3 15.7.6 22.3 2.4 22.3 7.9 22.3 14 15 19 12 21Z"/>',
 people:'<circle cx="9" cy="7.6" r="4.2"/><path d="M1.4 21a7.6 7.6 0 0 1 15.2 0zM16 4a4.1 4.1 0 0 1 0 7.9M18.5 14.5a7.6 7.6 0 0 1 4 6.5h-3"/>',
 profile:'<circle cx="12" cy="7.2" r="4.6"/><path d="M3.6 21a8.4 7.3 0 0 1 16.8 0z"/>',
 explore:'<circle cx="12" cy="12" r="9.7"/><path d="m16.7 7.3-2.6 6.8-6.8 2.6 2.6-6.8z"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
 notes:'<path fill-rule="evenodd" d="M12 1.8C5.8 1.8 1 5.9 1 11.2S5.6 20 11.2 20l-.1 2.8C18 20.4 23 16.6 23 10.9 23 5.6 18.3 1.8 12 1.8ZM5.6 10.8a1.45 1.45 0 1 0 2.9 0 1.45 1.45 0 1 0-2.9 0Zm5 0a1.45 1.45 0 1 0 2.9 0 1.45 1.45 0 1 0-2.9 0Zm5 0a1.45 1.45 0 1 0 2.9 0 1.45 1.45 0 1 0-2.9 0Z"/>',
 more:'<path d="M5 12h.01m7 0h.01m7 0h.01" stroke-width="3.9"/>',
 plus:'<path d="M5 12h14M12 5v14" stroke-width="3.2"/>',
 quiz:'<path d="m1.5 8.5 10.5-5 10.5 5L12 14zM5 13v4q7 5 14 0v-4m3-4v7"/>',
 right:'<path d="m9 5 7 7-7 7"/>'
});
const ambient={"11":["#665119","#684c18","#382d0c"],"12":["#665420","#604e1f","#2d2611"],"21":["#2e5653","#2d524f","#152626"],"22":["#325953","#30544e","#162827"],"31":["#2f5061","#334d5a","#16242f"],"32":["#2f4f61","#334d5a","#17252f"],"41":["#4b425b","#473f55","#1e1d2f"],"42":["#4a425b","#473f55","#1f1d2f"],"51":["#694237","#633e34","#2d1e1c"],"52":["#694237","#633e34","#2c1e1b"],"61":["#663f48","#603a43","#2c1c22"],"62":["#674048","#613c44","#2b1c22"],"r01":["#496052","#515643","#27312a"],"r02":["#655549","#5f5146","#322d26"],"r03":["#50574f","#4d5549","#262e2b"],"r04":["#625847","#5c5645","#322f24"],"r05":["#495b50","#4e5343","#27322b"],"r06":["#61594b","#5d5447","#312c25"],"r07":["#485e58","#4b564c","#262f2d"],"r08":["#615545","#60563c","#312e24"],"r09":["#496052","#525a41","#27312a"],"r10":["#665649","#605246","#322d26"],"r11":["#4d5855","#4b574b","#26302d"],"r12":["#5d5b48","#5f553b","#333025"],"r13":["#4c5b4f","#495843","#252f28"],"r14":["#60564a","#61503e","#322d25"],"r15":["#495a54","#4f5249","#27302d"],"r16":["#5d5646","#5d503b","#302e24"],"r17":["#4d5a50","#4a5a4a","#26302a"],"r18":["#605649","#5f503b","#312c25"],"r19":["#435c53","#4c5446","#252e2b"],"r20":["#5e5644","#604f38","#312e23"],"r21":["#4c594c","#4c5942","#27312a"],"r22":["#605348","#60503a","#322c25"],"r23":["#4b5752","#4f5348","#262f2c"],"r24":["#5d5a45","#60533b","#333024"],"r25":["#4e5c4b","#515644","#27312a"],"r26":["#605549","#614e3f","#312c25"],"r27":["#4a5b54","#4d5144","#262f2c"],"r28":["#605645","#5f523b","#332f24"],"r29":["#4c5b4f","#4b5943","#263029"],"r30":["#5d5247","#5f4d3d","#312c25"],"r31":["#50544d","#4a5445","#252e2a"],"r32":["#5c5744","#5e503b","#333024"],"r33":["#486052","#505843","#263029"],"r34":["#5b5848","#60503d","#332d26"]};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+shapes[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const read=()=>{try{return JSON.parse(localStorage.getItem(storageName))||{}}catch{return {}}};

const state={saved:[],liked:[],following:[],done:[],scores:{},end:'next',...read()};
let memoryOnly=false;
function persist(){
 try{localStorage.setItem(storageName,JSON.stringify(state))}
 catch{if(!memoryOnly)say('Changes will last until this page closes');memoryOnly=true}
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s)%60).padStart(2,'0');
const partLabel=(r,short=false)=>(short?r.group.replace('Lecture ','L'):r.group)+' · Part '+r.part;
const stamp=(r,p)=>esc(partLabel(r,true))+' · '+(isScope?scopePage(r,p):(r.reviewAt==null?'PDF pp. ':'PDF p. ')+esc(r.id==='22'?p-12:p));
const ids=reels.map(r=>r.id),current=()=>reels[pos],curId=()=>current().id;

const byId=new Map(reels.map(r=>[r.id,r])), topics=[...groups.values()].map(a=>a[0]);
for(const key of ['saved','liked','done','following']){
 const allowed=key==='following'?topics.map(r=>r.thumb):ids;
 state[key]=[...new Set(Array.isArray(state[key])?state[key]:[])].filter(k=>allowed.includes(k));
}
const isFollowing=r=>state.following.includes(r.thumb);
const isDone=r=>state.done.includes(r.id);
// Keep the running feed stable. On a new visit, prioritize unseen reels from preferred topics.
const priorities=new Set([...state.following,...state.liked.map(k=>byId.get(k).thumb)]);
const rank=r=>Number(isDone(r))*2-Number(priorities.has(r.thumb));
// The endoscopy storyline and the anatomical sequence follow lecture order.
const forYou=isScope?[...ids]:[...reels].sort((a,b)=>rank(a)-rank(b)).map(r=>r.id);
let pos=0,mode='all',order=forYou,rate=1,autoResume=false,shuffle=false,timer,lastWheel=-1000;
let generation=0,loadTimer,likeTimer,tapTimer,recoverPlay=false,tipTime=-1;
const nearby=new Image();nearby.decoding='async';nearby.fetchPriority='low';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const all=s=>Array.from(document.querySelectorAll(s));
function say(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,1650)}
function label(b,t){b.setAttribute('aria-label',t);b.title=t}
function press(b,value){b.setAttribute('aria-pressed',String(value))}
function toggleValue(key,value){const a=state[key],i=a.indexOf(value);if(i===-1)a.push(value);else a.splice(i,1);persist();return i===-1}
function soundUI(){for(const b of all('[data-action="sound"]')){b.innerHTML=icon(V.muted?'mute':'sound');label(b,V.muted?'Unmute narration':'Mute narration')}}
function loading(wait){clearTimeout(loadTimer);$('spinner').hidden=true;if(wait)loadTimer=setTimeout(()=>{$('spinner').hidden=V.paused||!!V.error||V.readyState>=3},450)}
function playUI(){
 const paused=V.paused;
 $('stage').classList.toggle('paused',paused);
 $('paused').hidden=!paused||!!V.error||drawer.open;
 $('paused').innerHTML=icon('play');$('play').innerHTML=icon(paused?'play':'pause');
 label($('play'),paused?'Play':'Pause');label($('hit'),paused?'Play video':'Pause video');
 if(paused)loading(false);
}
function resume(){
 if(drawer.open)return;
 if(document.hidden){recoverPlay=true;return}
 const g=generation;
 V.play().catch(e=>{
  if(g!==generation||e.name==='AbortError'||drawer.open)return;
  if(e.name==='NotAllowedError'&&!V.muted){V.muted=true;soundUI();V.play().catch(playUI)}else playUI();
 });
}
function toggle(){if(V.paused)resume();else V.pause()}
function showTopics(){
 $('topicList').innerHTML=topics.map(r=>'<button data-topic="'+r.id+'"><img loading="lazy" alt="" src="'+r.thumb+'.webp" width="35" height="35"><span>'+(isScope?'<small>L'+r.lecture+'</small> ':'')+esc(r.topic)+'</span></button>').join('');
}
function sync(){
 const r=current(),following=isFollowing(r);
 for(const b of all('[data-feed]')){if(b.dataset.feed===mode)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 for(const b of all('#topicList button')){
  const topic=byId.get(b.dataset.topic);
  b.classList.toggle('active',topic.group===r.group);
  b.classList.toggle('subscribed',isFollowing(topic));
 }
 $('counter').textContent=(order.indexOf(r.id)+1)+' / '+order.length;
 for(const [id,key,off,on] of [['like','liked','Like','Liked'],['save','saved','Save','Saved']]){
  const b=$(id),active=state[key].includes(r.id);press(b,active);b.querySelector('span').textContent=active?on:off;
  label(b,id==='like'?(active?'Unlike reel':'Like reel'):(active?'Remove from saved':'Save reel'));
 }
 for(const b of [$('follow'),$('badge')]){press(b,following);label(b,(following?'Unfollow ':'Follow ')+(b.id==='badge'?'topic ':'')+r.topic)}
 $('follow').textContent=following?'Following':'Follow';$('badge').innerHTML=icon(following?'check':'plus');
 $('notes').title=r.notes.length+' study notes';
}
function markWatched(){if(!isDone(current())){state.done.push(curId());persist()}}
function tick(){
 const t=V.currentTime||0,r=current(),d=r.cues.duration;
 const reading=r.reviewAt!=null&&t>=r.reviewAt-.04;
 $('screen').classList.toggle('reading',reading);
 $('stage').classList.toggle('review',reading);
 if(!seeking&&tipTime!==Math.floor(t)){
  tipTime=Math.floor(t);$('time').textContent=clock(t)+' / '+clock(Math.round(d));
  $('seek').setAttribute('aria-valuetext',clock(t)+' of '+clock(d));
 }
 if(!seeking){$('seek').value=t;$('seek').style.setProperty('--played',Math.min(t/d,1)*100+'%')}
 if(!V.paused&&t>=(r.reviewAt!=null?r.reviewAt-.25:d-1))markWatched();
}
function listFor(feed){return feed==='all'?forYou:reels.filter(isFollowing).map(r=>r.id)}
function mix(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function reorder(){const list=listFor(mode);order=shuffle?mix([...list]):list}
function neighbor(delta){return order[(order.indexOf(curId())+delta+order.length)%order.length]}
function select(id,t=0,autoplay=true,dir=0){
 if(!byId.has(id))return;
 clearTimeout(tapTimer);pendingTap=null;drag=null;seeking=false;recoverPlay=false;
 autoResume=false;if(drawer.open)drawer.close();
 if(!order.includes(id)){mode='all';reorder()}
 const g=++generation;
 pos=ids.indexOf(id);const r=current();
 try{history.replaceState(null,'','#'+id)}catch{}
 document.title=r.title+' • '+courseTitle;
 $('title').textContent=r.title;$('part').textContent=(isScope?'L'+r.lecture+' · ':'')+'Part '+r.part;
 $('topicName').textContent=r.topic;$('avatar').src=r.thumb+'.webp';
 label($('topicAvatar'),'Browse '+r.topic);
 for(const [i,side] of ['left','right','bottom'].entries())$('view').style.setProperty('--'+side,(isScope?r.ambient:ambient[id])[i]);
 resetSlide();edges.hidden=true;$('love').hidden=true;$('retry').hidden=true;loading(false);
 V.pause();V.poster=id+'.webp';V.setAttribute('aria-label',r.title+' with open captions');
 V.src=id+'.mp4';V.playbackRate=rate;V.loop=state.end==='loop';
 $('seek').max=r.cues.duration;tipTime=-1;
 V.onloadedmetadata=()=>{if(g!==generation)return;V.playbackRate=rate;if(t)V.currentTime=t;if(!autoplay||drawer.open)V.pause();tick()};
 if(t)V.currentTime=t;
 if(autoplay){loading(true);resume()}else V.pause();
 tick();sync();playUI();soundUI();
 if(dir&&!reduced.matches)$('frame').animate([{transform:'translateY('+dir*56+'px)',opacity:.66},{transform:'none',opacity:1}],{duration:175,easing:'ease-out'});
}
function step(delta){select(neighbor(delta),0,true,delta)}
function setFeed(feed){
 if(feed==='following'&&!state.following.length){topicPicker();return}
 if(mode===feed&&!shuffle){if(drawer.open)drawer.close();return}
 mode=feed;shuffle=false;reorder();
 if(!order.includes(curId()))select(order[0]);else{if(drawer.open)drawer.close();sync()}
}
function follow(r){
 const yes=toggleValue('following',r.thumb);
 if(mode==='following'){
  if(!state.following.length)mode='all';
  reorder();if(!order.includes(curId()))select(order[0]);
 }
 sync();if(!drawer.open)say(yes?'Following '+r.topic:'Unfollowed '+r.topic);
}
function like(double=false){
 if(!double||!state.liked.includes(curId()))toggleValue('liked',curId());
 if(state.liked.includes(curId())){clearTimeout(likeTimer);$('love').hidden=false;likeTimer=setTimeout(()=>$('love').hidden=true,600)}
 sync();
}
function save(){say(toggleValue('saved',curId())?'Saved for review':'Removed from saved');sync()}

function show(title,html){
 clearTimeout(tapTimer);pendingTap=null;
 if(!drawer.open){autoResume=!V.paused&&!V.ended;V.pause();drawer.showModal()}
 $('panelTitle').textContent=title;body.innerHTML=html;body.scrollTop=0;$('close').focus({preventScroll:true});
}
function item(id){
 const r=reels[ids.indexOf(id)],score=id in state.scores?' · Quiz '+state.scores[id]+'/'+r.quiz.length:'';
 return '<button class="reelItem '+(curId()===id?'active':'')+'" data-go="'+id+'"><img loading="lazy" alt="" src="'+(isScope?'host-'+r.actor:r.thumb)+'.webp"><span><small>'+esc(partLabel(r))+' · '+clock(Math.round(r.cues.duration))+(isScope?' · '+esc(r.host):'')+score+'</small>'+esc(r.title)+'</span>'+icon(state.done.includes(id)?'check':'play')+'</button>';
}

function library(key){
 const saved=key==='saved',list=[...state[key]].reverse();
 show(saved?'Saved reels':'Liked reels',list.length?list.map(item).join(''):
 '<div class="empty">'+icon(saved?'save':'heart')+'<h3>'+(saved?'Keep a reel for review':'Your favorite reels')+'</h3><p>'+(saved?'Tap the bookmark to save a reel here.':'Tap the heart or double-tap a video to add it here.')+'</p><button class="primary" data-action="explore">Explore reels</button></div>');
}
function row(r){
 const sub=isFollowing(r);
 return '<div class="topicRow"><button data-topic="'+r.id+'"><img alt="" loading="lazy" src="'+r.thumb+'.webp"><span>'+esc(r.topic)+'<small>'+esc(r.group)+' · '+groups.get(r.group).length+' reels</small></span></button>'+
 '<button class="follow" data-track="'+r.id+'" aria-pressed="'+sub+'">'+(sub?'Following':'Follow')+'</button></div>';
}
function topicPicker(){
 show('Following','<h3>Choose topics to follow</h3><p>Only reels from topics you follow will appear in this feed.</p><div class="picker">'+topics.map(row).join('')+'</div><div class="fixedBottom"><button class="primary" id="openFollowing" data-feed="following" '+(state.following.length?'':'disabled')+'>Watch Following</button></div>');
}
function topic(r){
 const parts=groups.get(r.group);
 show(r.group,row(parts[0])+'<div class="divider"></div>'+parts.map(a=>item(a.id)).join('')+(isScope?scopeGroup(r):''));
}
function explore(tab='topics'){
 if(isScope)return scopeExplore(tab);
 const tabs=[['topics','Topics'],['new','New reels'],['all','All '+ids.length]];
 const list=tab==='new'?window.MORE_REELS.map(r=>r.id):ids;
 show('Explore','<div class="tabs first">'+tabs.map(([id,t])=>'<button data-explore="'+id+'" class="'+(id===tab?'active':'')+'">'+t+'</button>').join('')+'</div>'+
 (tab==='topics'?topics.map(row).join(''):list.map(item).join(''))+subjectButton());
}
function profile(){
 const scores=reels.filter(r=>Number.isInteger(state.scores[r.id])),pts=scores.reduce((n,r)=>n+state.scores[r.id],0);
 const menu=[['subjects','swap','Switch subject',''],['manage','people','Following',state.following.length],['liked','heart','Liked reels',state.liked.length],['saved','save','Saved reels',state.saved.length],['watched','check','Watched',state.done.length],['settings','more','Playback options',''],['about','info','About these reels','']];
 show('My progress','<div class="profile"><img alt="" width="60" height="60" src="'+(isScope?'et0.webp':'icon.png')+'"><h3>'+state.done.length+' of '+ids.length+' reels watched</h3><progress value="'+state.done.length+'" max="'+ids.length+'"></progress><p>'+(scores.length?scores.length+' quizzes taken · '+pts+' of '+scores.length*3+' correct':'Finish a quiz to see your score here.')+'</p></div>'+
 menu.map(([a,i,t,n])=>'<button class="menu" data-action="'+a+'">'+icon(i)+t+'<span class="spacer"></span><small>'+n+'</small>'+icon('right')+'</button>').join('')+'<p class="hint">Your activity is private to this browser.</p>');
}
function settings(){
 const opts=[['next','Play next'],['loop','Repeat'],['quiz','Start quiz']];
 show('Playback options','<h3>Playback speed</h3><div class="tabs">'+[.75,1,1.25,1.5,2].map(n=>'<button class="'+(rate===n?'active':'')+'" data-rate="'+n+'">'+n+'×</button>').join('')+'</div><h3>When a reel ends</h3><div class="tabs">'+opts.map(([k,n])=>'<button class="'+(state.end===k?'active':'')+'" data-end="'+k+'">'+n+'</button>').join('')+'</div>'+
 '<button class="menu" data-action="shuffle">'+icon('shuffle')+'Shuffle feed<span class="spacer"></span><small>'+(shuffle?'On':'Off')+'</small></button><button class="menu" data-action="about">'+icon('info')+'About these reels</button>'+subjectButton());
}
function setRate(n){rate=n;V.playbackRate=rate;$('speed').textContent=rate+'×'}
function randomize(){shuffle=!shuffle;reorder();if(drawer.open)drawer.close();if(shuffle)select(order.find(k=>k!==curId())||curId());else sync();say(shuffle?'Shuffle on':'Shuffle off')}
function note(r,i,mode='notes'){
 const ref=mode==='notes'?r.notes:r.scenes,[p,title,txt]=ref[i],t=r.cues[mode][i];
 const pause=mode==='notes'&&r.reviewAt!=null;
 return '<article class="item"><div class="noteHead"><small>'+stamp(r,p)+'</small><button data-jump="'+r.id+'" data-at="'+t+'" data-mode="'+(pause?'card':'play')+'">'+icon(pause?'clock':'play')+clock(t)+'</button></div><h3>'+esc(title)+'</h3><p dir="auto">'+esc(txt)+'</p></article>';
}
function notes(mode='notes'){
 if(isScope)return scopeNotes(mode);
 const r=current(),isNotes=mode==='notes',file=r.group.replaceAll(' ','-')+'-Part-'+r.part+'.mp4';
 const hint=isNotes&&r.reviewAt!=null?'Tap a time to pause on that review card.':'Tap a time to play from that scene.';
 show(r.title,'<div class="flex"><small>'+esc(partLabel(r))+'</small><a class="download" href="'+r.id+'.mp4" download="'+file+'">Get MP4</a></div>'+
  '<div class="tabs"><button data-tab="notes" class="'+(isNotes?'active':'')+'">Study notes</button><button data-tab="chapters" class="'+(!isNotes?'active':'')+'">Transcript</button></div>'+
  '<small>'+hint+'</small><p></p>'+(isNotes?r.notes:r.scenes).map((_,i)=>note(r,i,mode)).join(''));
}
function search(){
 show('Find a study note','<input type="search" class="find" aria-label="Search all notes" placeholder="'+(isScope?'Try retroflexion, stones or side lobe':'Try lairage, tapeworms or TB')+'" id="query"><div id="result"></div>');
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
 let searchTimer;field.oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{if(field.isConnected)results()},110)};field.focus();results();
}
function quiz(k=0,score=0){const r=current();if(k===r.quiz.length){state.scores[r.id]=score;persist();show('Quiz complete','<small>'+esc(r.title)+'</small><h2 class="quizQ">'+score+' out of '+k+' correct</h2><button id="advance" class="primary">Next reel</button><button class="secondary" id="redo">Try again</button><button class="secondary" id="again">Replay reel</button>');return}
 const [question,answers,correct,why]=r.quiz[k];show('Quick quiz','<small>'+esc(partLabel(r))+' · Question '+(k+1)+' of '+r.quiz.length+'</small><h3 class="quizQ">'+esc(question)+'</h3>'+answers.map((a,i)=>'<button class="answer"><b>'+String.fromCharCode(65+i)+'</b>'+esc(a)+'</button>').join('')+'<div class="feedback" id="explain"></div>'+(V.ended?'<button id="advance" class="secondary">Skip to next reel</button><button id="again" class="secondary">Replay reel</button>':''));
 const buttons=[...body.querySelectorAll('.answer')];buttons.forEach((btn,i)=>btn.onclick=()=>{buttons.forEach(b=>b.disabled=true);const right=i===correct;buttons[correct].classList.add('correct');if(!right)btn.classList.add('wrong');$('explain').innerHTML=(right?'<b class="good">Correct</b>':'<b class="miss">The answer is '+String.fromCharCode(65+correct)+'.</b>')+'<p>'+esc(why)+'</p><button class="primary" id="proceed">'+(k===r.quiz.length-1?'See results':'Next question')+'</button>';$('proceed').onclick=()=>quiz(k+1,score+Number(right));$('proceed').focus();})}

function about(){
 if(isScope)return scopeAbout();
 show('About these reels','<h3>Meat Hygiene</h3><p>46 narrated reels cover 14 topics from lectures 1–9, parasitology, postmortem inspection and bacterial diseases. Find the 18 newest reels under Explore.</p><p>Swipe up or down, scroll or use the arrow keys to change reels. Tap to pause, double-tap to like, or follow a topic to add it to Following. For You puts unwatched reels and favorite topics first on your next visit.</p><p>Open Notes to read the transcript, jump to a scene or download a reel. Time buttons pause on review cards for lectures 1–6. Page numbers include each PDF cover. A page range refers to the whole reel. Lecture 2 uses two handouts.</p><p>Press Space to pause, M for sound, L to like, S to save, N for notes, Q for a quiz or / to search. Playback options let you repeat a reel, play the next one or start a quiz after each reel.</p><p>Your browser stores follows, likes, bookmarks, completed reels and quiz scores on this device.</p><p>These summaries are for revision. Check inspection decisions and certification rules with your instructor and the relevant veterinary authority.</p>');
}
async function share(){const url='https://yrizk7.github.io/meat-hygiene/'+(isScope?'endoscopy.html':'')+'#'+curId();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:document.title,url});else {await navigator.clipboard.writeText(url);say('Reel link copied')}}catch(e){if(e.name!=='AbortError'){show('Share this reel','<input id="link" class="find" readonly aria-label="Reel link">');$('link').value=url;$('link').select()}}}

function expand(){
 const screen=$('screen');
 if(document.fullscreenElement)document.exitFullscreen();
 else if(screen.requestFullscreen)screen.requestFullscreen().catch(()=>say('Full screen unavailable'));
 else if(V.webkitEnterFullscreen)V.webkitEnterFullscreen();
 else say('Full screen unavailable');
}
function unmute(){V.muted=!V.muted;soundUI();if(!V.muted&&V.paused)resume()}
const actions={
 home:()=>{if(mode!=='all'||shuffle)setFeed('all');else select(forYou[0])},
 subjects,search,explore:()=>explore(),saved:()=>library('saved'),liked:()=>library('liked'),
 profile,manage:topicPicker,watched:()=>show('Watched',state.done.length?[...state.done].reverse().map(item).join(''):'<p>Finish the narration of a reel to see it here.</p>'),
 settings,about,topic:()=>topic(current()),follow:()=>follow(current()),like:()=>like(),save,share,
 quiz:()=>quiz(),redo:()=>quiz(),notes:()=>notes(),play:toggle,up:()=>step(-1),down:()=>step(1),
 advance:()=>step(1),again:()=>select(curId()),retry:()=>select(curId()),shuffle:randomize,
 sound:unmute,speed:()=>setRate(({.75:1,1:1.25,1.25:1.5,1.5:2,2:1})[rate]),expand,
 close:()=>drawer.close()
};
function dismiss(){if(autoResume&&!drawer.open&&!document.hidden)resume();autoResume=false;playUI()}
drawer.addEventListener('close',dismiss);
// Some browsers consume the first click while a long list is decelerating.
$('close').addEventListener('touchend',e=>{
 const t=e.changedTouches[0];
 if(e.cancelable&&!e.touches.length&&t&&document.elementFromPoint(t.clientX,t.clientY)===$('close')){
  e.preventDefault();drawer.close();
 }
},{passive:false});
drawer.addEventListener('click',e=>{if(e.target===drawer){const a=drawer.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)drawer.close()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(isScope&&scopeAction(d,b))return;
 if(d.go)return select(d.go);
 if(d.jump)return select(d.jump,+d.at+(d.mode==='card' ? 0.12 : 0),d.mode==='play');
 if(d.tab)return notes(d.tab);
 if(d.explore)return explore(d.explore);
 if(d.topic)return topic(byId.get(d.topic));
 if(d.feed)return setFeed(d.feed);
 if(d.track){
  const r=byId.get(d.track);follow(r);press(b,isFollowing(r));b.textContent=isFollowing(r)?'Following':'Follow';
  if($('openFollowing'))$('openFollowing').disabled=state.following.length===0;
  return;
 }
 if(d.rate){setRate(+d.rate);drawer.close();return}
 if(d.end){state.end=d.end;V.loop=d.end==='loop';persist();drawer.close();return}
 const action=actions[d.action||b.id];if(action)action();
});
// Media and gestures
let seeking=false,drag=null,pendingTap=null,noTapUntil=0;
const seek=$('seek'),hit=$('hit'),view=$('view'),film=$('film'),peek=$('peek');
// Extend just the outside pixels into the space left by a 9:16 lesson. Keep
// the original image uncropped and use the active decoder for both layers.
const edges=$('edges'),edgePaint=edges.getContext('2d',{alpha:false});
const portrait=matchMedia('(max-width:760px) and (orientation:portrait), (max-width:760px) and (min-height:541px)');
function paintEdges(){
 if(!portrait.matches||document.fullscreenElement||V.readyState<2||document.hidden)return;
 const w=V.videoWidth,h=V.videoHeight,x=edges.width,y=edges.height;
 if(!w||!h||!edgePaint)return;
 const offset=Math.round(y*V.offsetTop/film.clientHeight);
 if(V.clientWidth*h>V.clientHeight*w){
  edgePaint.drawImage(V,0,0,w,1,0,0,x,offset);
  edgePaint.drawImage(V,0,0,1,h,0,offset,x/2,y-offset);
  edgePaint.drawImage(V,w-1,0,1,h,x/2,offset,x/2,y-offset);
 }else{
  edgePaint.drawImage(V,0,0,w,1,0,0,x,y/2);
  edgePaint.drawImage(V,0,h-1,w,1,0,y/2,x,y/2);
 }
 edges.hidden=false;
}
for(const type of ['loadeddata','seeked','timeupdate'])V.addEventListener(type,paintEdges);
if(window.ResizeObserver)new ResizeObserver(paintEdges).observe(film);
let motion=null;
function resetSlide(){
 if(motion){motion.onfinish=null;motion.cancel();motion=null}
 film.style.transform='';peek.hidden=true;$('frame').classList.remove('moving');
}
function slideTo(delta){
 const id=neighbor(delta),g=generation;
 if(delta)V.pause();
 motion=film.animate([{transform:film.style.transform||'none'},{transform:'translateY('+(-delta*100)+'%)'}],{duration:150,easing:'cubic-bezier(.2,.68,.3,1)',fill:'forwards'});
 motion.onfinish=()=>{
  if(g!==generation)return;
  resetSlide();
  if(delta)select(id,0,!drawer.open);
 };
}
seek.oninput=()=>{
 seeking=true;seek.style.setProperty('--played',seek.value/seek.max*100+'%');
 $('time').textContent=clock(+seek.value)+' / '+clock(Math.round(+seek.max));
};
seek.onchange=()=>{seeking=false;V.currentTime=+seek.value;tipTime=-1;tick()};
seek.onpointercancel=()=>{seeking=false;tipTime=-1;tick()};
V.ontimeupdate=tick;V.onplay=V.onpause=playUI;V.onvolumechange=soundUI;
V.onplaying=()=>{
 loading(false);playUI();
 // Warm one lightweight still, and keep only the active MP4 connected to a decoder.
 if(!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||''))nearby.src=neighbor(1)+'.webp';
};
V.onwaiting=()=>loading(true);
V.onended=()=>{markWatched();if(drawer.open||document.hidden)return;if(state.end==='quiz')quiz();else if(state.end==='next')step(1)};
V.onerror=()=>{if(!V.error)return;loading(false);$('retry').hidden=false;playUI()};
document.addEventListener('fullscreenchange',()=>label($('expand'),document.fullscreenElement?'Exit full screen':'Full screen'));
hit.addEventListener('click',e=>{
 if(e.detail===0){toggle();return}
 const now=performance.now();if(now<noTapUntil)return;
 if(pendingTap&&now-pendingTap.time<280&&Math.hypot(e.clientX-pendingTap.x,e.clientY-pendingTap.y)<80){
  clearTimeout(tapTimer);pendingTap=null;like(true);return;
 }
 clearTimeout(tapTimer);pendingTap={time:now,x:e.clientX,y:e.clientY};
 tapTimer=setTimeout(()=>{pendingTap=null;toggle()},280);
});
function beginDrag(point,id){
 if(motion||drawer.open||point.target.closest('input'))return;
 drag={x:point.clientX,y:point.clientY,id,at:performance.now()};
}
function moveDrag(point){
 const dy=point.clientY-drag.y;
 if(!drag.sliding&&Math.abs(dy)>9&&Math.abs(dy)>Math.abs(point.clientX-drag.x)){
  drag.sliding=true;drag.height=film.clientHeight;clearTimeout(tapTimer);pendingTap=null;
 }
 if(drag.sliding&&!reduced.matches){
  const dir=dy<0?1:-1;
  if(drag.dir!==dir){
   drag.dir=dir;peek.src=neighbor(dir)+'.webp';peek.style.transform='translateY('+(dir*100)+'%)';
   peek.hidden=false;$('frame').classList.add('moving');
  }
  film.style.transform='translateY('+Math.max(-drag.height,Math.min(drag.height,dy))+'px)';
 }
}
function endDrag(point){
 const dy=point?drag.y-point.clientY:0,dx=point?drag.x-point.clientX:0,dt=performance.now()-drag.at;
 const move=Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>(dt<250?24:42);
 const handled=move||drag.sliding;
 if(handled)noTapUntil=performance.now()+250;
 const slide=drag.dir;drag=null;
 if(slide&&!reduced.matches&&(!move||slide===Math.sign(dy)))slideTo(move?slide:0);
 else if(move)step(Math.sign(dy));
 else resetSlide();
 return handled;
}
// Keep fingers on their original touch target. Moving implicit capture from
// a child button to the feed used to cancel the gesture before release.
const touchKey=t=>'touch-'+t.identifier;
view.addEventListener('touchstart',e=>{
 if(e.touches.length!==1){if(drag)endDrag(null);return}
 const t=e.touches[0];beginDrag(t,touchKey(t));
},{passive:true});
view.addEventListener('touchmove',e=>{
 const t=e.touches[0];if(!drag||e.touches.length!==1||drag.id!==touchKey(t))return;
 moveDrag(t);
 if(drag.sliding&&e.cancelable)e.preventDefault();
},{passive:false});
for(const type of ['touchend','touchcancel'])view.addEventListener(type,e=>{
 if(!drag)return;
 const t=Array.from(e.changedTouches).find(t=>touchKey(t)===drag.id);
 if(t&&endDrag(type==='touchend'?t:null)&&e.cancelable)e.preventDefault();
},{passive:false});
view.addEventListener('pointerdown',e=>{
 if((e.pointerType==='touch'&&'ontouchstart' in window)||!e.isPrimary||e.button!==0||e.target.closest('button:not(#hit),.actions,.controls,.mobileTop'))return;
 beginDrag(e,e.pointerId);
});
view.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 moveDrag(e);
 if(drag.sliding&&e.pointerType==='mouse'&&!view.hasPointerCapture(e.pointerId))view.setPointerCapture(e.pointerId);
},{passive:true});
for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,e=>{
 if(!drag||drag.id!==e.pointerId||(type==='lostpointercapture'&&e.target!==view))return;
 endDrag(type==='pointerup'?e:null);
});
view.addEventListener('wheel',e=>{
 if(drawer.open||e.ctrlKey||e.target.closest('input')||Math.abs(e.deltaY)<(e.deltaMode===0?10:1))return;
 e.preventDefault();const now=performance.now();if(now-lastWheel>460){step(Math.sign(e.deltaY));lastWheel=now}
},{passive:false});
document.addEventListener('keydown',e=>{
 if(drawer.open||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT')return;
 if(e.key===' '&&e.target.tagName==='BUTTON'&&e.target!==hit)return;
 const f={ArrowDown:()=>step(1),ArrowUp:()=>step(-1),ArrowLeft:()=>V.currentTime=Math.max(0,V.currentTime-5),ArrowRight:()=>V.currentTime=Math.min(V.duration||0,V.currentTime+5),' ':toggle,m:unmute,'/':search,s:save,l:()=>like(),n:()=>notes(),q:()=>quiz()}[e.key];
 if(f){e.preventDefault();f()}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){recoverPlay=!V.paused&&!drawer.open;V.pause()}
 else if(recoverPlay&&!drawer.open){recoverPlay=false;resume()}
});
window.addEventListener('hashchange',()=>select(location.hash.slice(1)));
// A subject has its own progress, plus a playback bookmark when switching subjects.
function subjectButton(){return '<button class="menu switchMenu" data-action="subjects">'+icon('swap')+'Switch subject<span class="spacer"></span>'+icon('right')+'</button>'}
function subjects(){
 const allSubjects=[['mh-reels-v1','Meat Hygiene','icon.png','index.html',46],['endo-reels-v1','Endoscopy & Ultrasound','et0.webp','endoscopy.html',30]];
 const rows=allSubjects.map(([key,name,img,path,n])=>{
  const active=key===storageName;
  let watched=0;
  try{const data=JSON.parse(localStorage.getItem(key));if(Array.isArray(data?.done))watched=Math.min(n,data.done.length)}catch{}
  const content='<img alt="" width="50" height="50" src="'+img+'"><span>'+esc(name)+'<small>'+watched+' / '+n+' reels watched</small></span>'+icon(active?'check':'right');
  return active?'<button class="courseLink active" data-action="close" aria-current="page">'+content+'</button>':'<a class="courseLink" href="'+path+'?resume=1&amp;v=76h">'+content+'</a>';
 });
 show('Choose a subject',rows.join('')+'<p class="hint">Each subject keeps its own saved reels, follows and quiz scores on this device.</p>');
}
const resumeKey=storageName+'-position';
function rememberPosition(){
 if(!V.currentSrc||V.error)return;
 try{localStorage.setItem(resumeKey,JSON.stringify([curId(),V.ended?0:V.currentTime]))}catch{}
}
window.addEventListener('pagehide',rememberPosition);
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberPosition()});
function initialReel(){
 const requested=location.hash.slice(1);
 if(ids.includes(requested))return select(requested);
 if(new URLSearchParams(location.search).has('resume')){
  try{const [id,at]=JSON.parse(localStorage.getItem(resumeKey));if(byId.has(id)&&Number.isFinite(at))return select(id,at>byId.get(id).cues.duration-1?0:Math.max(0,at))}catch{}
 }
 select(forYou[0]);
}
showTopics();V.muted=true;initialReel();

