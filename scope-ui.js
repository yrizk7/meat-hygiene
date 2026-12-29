'use strict';
// This file only loads for the veterinary imaging course.
window.ENDO_VISUALS={};
const plateLoads=new Map();
function scopePage(r,p){
 const ref=String(p);
 if(/^Scan /.test(ref))return 'Scan p. '+esc(ref.slice(5));
 if(r.lecture===5||r.lecture===6)return esc(ref.replace(/\b([AB])(?=\d)/g,(_,id)=>'Pt '+(id==='A'?'1':'2')+' p. '));
 if(r.lecture===1)return esc(ref.replace(/\b([AB])(?=\d)/g,'$1 p. '));
 return 'PDF '+(ref.match(/[,–]/)?'pp. ':'p. ')+esc(ref);
}
function scopeGroup(r){
 const link=lecturePics(r.lecture).length?'<button class="menu" data-gallery="'+r.lecture+'">'+icon('photo')+'Study lecture images<span class="spacer"></span>'+icon('right')+'</button>':'';
 const message={1:'A and B mark the two versions of the introductory handout.',2:'The new scan supplies the eight esophagus pictures in Part 2.',5:'Page numbers refer to the two separate PDF parts.',6:'Both ultrasound handouts also carry the heading Section 7.'};
 return '<div class="divider"></div>'+link+(message[r.lecture]?'<p class="hint">'+message[r.lecture]+'</p>':'');
}
function lecturePics(n){
 const seen=new Set(),pictures=[];
 for(const r of reels){
  if(r.lecture!==+n)continue;
  r.plates.forEach((p,i)=>{
   if(p.source==='Drawing'||seen.has(p.key))return;
   seen.add(p.key);pictures.push({r,p,index:i});
  });
 }
 return pictures;
}
function scopeExplore(tab){
 const options=[['topics','Lectures'],['all','All '+reels.length],['images','Pictures']];
 const nav='<div class="tabs first">'+options.map(([k,label])=>'<button data-explore="'+k+'" aria-pressed="'+(k===tab)+'">'+label+'</button>').join('')+'</div>';
 let content='';
 if(tab==='images'){
  const count=new Set(reels.flatMap(r=>r.plates.filter(p=>p.source!=='Drawing').map(p=>p.key))).size;
  content='<h3>Read the image</h3><p class="hint">'+count+' selected lecture images. Pick a lecture, open a picture and try naming the finding before you reveal the explanation.</p>';
  for(const r of topics){
   const num=lecturePics(r.lecture).length;
   if(num)content+='<button class="reelItem" data-gallery="'+r.lecture+'"><img alt="" src="'+r.thumb+'.webp"><span><small>'+esc(r.group)+' · '+num+(num===1?' picture':' pictures')+'</small>'+esc(r.topic)+'</span>'+icon('right')+'</button>';
  }
 }else if(tab==='topics'){
  content=topics.map(row).join('')+'<p class="hint">Section 7 appears in the Lecture 6 handouts. Its material is in the four parts of Lecture 6.</p>';
 }else content=ids.map(item).join('');
 show('Endoscopy & Ultrasound',nav+content+subjectButton());
}
function getPlateSet(n){
 if(window.ENDO_VISUALS[n])return Promise.resolve(window.ENDO_VISUALS[n]);
 if(plateLoads.has(n))return plateLoads.get(n);
 // Load only the requested lecture. Script tags also work when opened locally.
 const ready=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const fail=()=>{script.remove();plateLoads.delete(n);reject(new Error('Image collection unavailable'))};
  script.src='plates-'+Number(n)+'.js?v=76h';script.onerror=fail;
  script.onload=()=>{if(window.ENDO_VISUALS[n])resolve(window.ENDO_VISUALS[n]);else fail()};
  document.head.append(script);
 });
 plateLoads.set(n,ready);return ready;
}
async function fillPictures(n){
 const area=$('pictureArea');if(!area)return;
 try{
  const pics=await getPlateSet(n);if(!area.isConnected)return;
  for(const i of area.querySelectorAll('[data-fig]')){
   const url=pics[i.dataset.fig];if(!url)throw Error('Missing image');i.src=url;
  }
  area.classList.remove('waiting');
 }catch{
  if(area.isConnected)area.innerHTML='<p>Couldn’t load the pictures for this lecture.</p><button class="secondary" data-picretry="'+n+'">Try again</button>';
 }
}
function picItems(n,items,study=false){
 const list=items.map(({r,p,index},j)=>{
  const title=study?'Picture '+(j+1):p.label;
  return '<button class="studyThumb" data-plate="'+r.id+'" data-figindex="'+index+'" data-drill="'+Number(study)+'"><span class="imgWrap"><img alt="" loading="lazy" decoding="async" data-fig="'+p.key+'"></span><strong>'+esc(title)+'</strong><small>'+(study?esc(p.source):clock(p.at)+' · '+(p.source==='Drawing'?'Drawing':'Handout'))+'</small></button>';
 }).join('');
 return '<div id="pictureArea" class="pictureGrid waiting">'+list+'</div>';
}
function picGallery(n,backTo=null){
 const items=lecturePics(n);if(!items.length)return;
 show('Lecture '+n+' pictures','<div class="flex"><button class="flat back" data-explore="images">'+icon('right')+'All lectures</button><small>'+items.length+' from the handouts</small></div><p class="hint">Pick a picture to zoom in, reveal its label or replay the matching scene.</p>'+picItems(n,items,true));
 fillPictures(n);restoreImageFocus(backTo);
}
function restoreImageFocus(backTo){
 if(!backTo)return;
 const keep=body.querySelector('[data-plate="'+backTo.r.id+'"][data-figindex="'+backTo.index+'"]');
 if(keep){keep.focus({preventScroll:true});keep.scrollIntoView({block:'nearest'})}
}
let currentPic=null;
function showPicture(id,index,drill,known=false){
 const r=byId.get(id);if(!r)return;
 const p=r.plates[index],set=drill?lecturePics(r.lecture):r.plates.map((p,i)=>({r,p,index:i}));
 const i=set.findIndex(z=>z.r.id===r.id&&z.index===index);if(i<0)return;
 const knownNow=!drill||known;
 currentPic={r,p,index,drill,set,i,known:knownNow};
 const ref=r.notes[p.note],alt=knownNow?p.label+(p.info?'. '+p.info:''):'Unlabeled study image '+(i+1);
 const info='<div class="picInfo" id="picAnswer"'+(knownNow?'':' hidden')+'><h3>'+esc(p.label)+'</h3><p>'+esc(p.info||ref[2])+'</p><div class="flex"><small>'+esc(ref[1])+'</small><button class="flat" data-jump="'+r.id+'" data-mode="play" data-at="'+p.at+'">'+icon('play')+clock(p.at)+'</button></div></div>';
 const zoom='<button class="flat" data-enlarge="1" aria-pressed="false">'+icon('zoom')+'Zoom in</button>';
 const nav='<div class="picNav"><button data-picmove="-1" aria-label="Previous picture" '+(set.length===1?'disabled':'')+'>'+icon('right')+'</button><span>'+esc(p.source==='Drawing'?partLabel(r,true)+' · Drawing':p.source)+'</span><button data-picmove="1" aria-label="Next picture" '+(set.length===1?'disabled':'')+'>'+icon('right')+'</button></div>';
 show('Picture '+(i+1)+' of '+set.length,'<div class="flex"><button class="flat back" data-picback="1">'+icon('right')+'All pictures</button>'+zoom+'</div><div id="pictureArea" class="bigPlate waiting" tabindex="0"><img decoding="async" alt="'+esc(alt).replaceAll('"','&quot;')+'" data-fig="'+p.key+'"></div>'+nav+(knownNow?'':'<button class="primary" data-reveal="1">Reveal explanation</button>')+info);
 fillPictures(r.lecture);
}
function shiftPicture(delta){
 const a=currentPic;if(!a)return;const dest=a.set[(a.i+delta+a.set.length)%a.set.length];showPicture(dest.r.id,dest.index,a.drill);
}
function scopeNotes(mode='notes',backTo=null){
 const r=current(),isNotes=mode==='notes',pictures=mode==='pictures';
 const filename='Endoscopy-L'+r.lecture+'-Part-'+r.part+'.mp4';
 const head='<div class="flex"><small>'+esc(partLabel(r))+' · '+esc(r.host)+'</small><a class="download" href="'+r.id+'.mp4" download="'+filename+'">Get MP4</a></div>';
 const tabs='<div class="tabs">'+[['notes','Study notes'],['pictures','Pictures'],['chapters','Transcript']].map(([token,label])=>'<button data-tab="'+token+'" class="'+(token===mode?'active':'')+'" aria-pressed="'+(token===mode)+'">'+label+'</button>').join('')+'</div>';
 let content;
 if(pictures){
  content='<p class="hint">Tap to enlarge any image or revisit the scene where it appears.</p>'+picItems(r.lecture,r.plates.map((p,index)=>({r,p,index})))+scopeGroup(r);
 }else{
  const hint=isNotes?'Tap a time to replay the explanation. Page counts include the cover.':'Tap a time to hear that scene. The three animated presenters use AI voices.';
  const blurb=isNotes&&r.lecture===1?' A and B refer to the two introductory handouts.':'';
  content='<p class="hint">'+hint+blurb+'</p>'+(isNotes?r.notes:r.scenes).map((_,i)=>note(r,i,mode)).join('');
 }
 show(r.title,head+tabs+content);
 if(pictures){fillPictures(r.lecture);restoreImageFocus(backTo)}
}
function scopeAction(d,b){
 if(d.gallery){picGallery(+d.gallery);return true}
 if(d.plate){showPicture(d.plate,+d.figindex,d.drill==='1');return true}
 if(d.picmove){shiftPicture(+d.picmove);return true}
 if(d.picback){const a=currentPic;if(a.drill)picGallery(a.r.lecture,a);else scopeNotes('pictures',a);return true}
 if(d.enlarge){const area=$('pictureArea');if(!area)return true;const on=area.classList.toggle('isZoomed');press(b,on);b.innerHTML=icon('zoom')+(on?'Fit picture':'Zoom in');area.scrollTo((area.scrollWidth-area.clientWidth)/2,(area.scrollHeight-area.clientHeight)/2);return true}
 if(d.reveal){
  const a=currentPic;a.known=true;b.hidden=true;$('picAnswer').hidden=false;
  const img=$('pictureArea').querySelector('img');if(img)img.alt=a.p.label;
  $('picAnswer').scrollIntoView({block:'nearest'});return true;
 }
 if(d.picretry){const a=currentPic;if($('pictureArea').classList.contains('bigPlate')&&a)showPicture(a.r.id,a.index,a.drill,a.known);else if(body.querySelector('[data-tab]'))scopeNotes('pictures');else picGallery(+d.picretry);return true}
 return false;
}
document.addEventListener('keydown',e=>{
 if(!document.getElementById('drawer')?.open||!document.querySelector('.bigPlate')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.target.classList.contains('isZoomed'))return;e.preventDefault();shiftPicture(e.key==='ArrowRight'?1:-1)}
});
function scopeAbout(){
 const n=reels.reduce((a,r)=>a+r.notes.length,0);
 show('About this course','<h3>Endoscopy &amp; Ultrasound</h3><p>30 short lessons, '+n+' notes and 90 questions cover 12 supplied handouts. The two versions of Lecture 1 are combined. The esophagoscopy scan adds an eight-picture plate to Lecture 2. Lectures 5 and 6 each use two files. Both parts of Lecture 6 also say Section 7. There was no separate Lecture 7 file.</p><p>Swipe vertically or use the arrow keys to change reels. Tap to pause. Tap the speaker for sound. For You follows lecture order. Follow a lecture to add it to Following.</p><p>Dr. Pip, Byte and Stella are fictional presenters with AI voices. Their short opening stories are memory aids. Clinical pictures and scans come from the handouts. Colored drawings simplify the anatomy and are not to scale.</p><p>Use Notes for the transcript, pictures, page references and video download. Under Explore, open Pictures to test yourself. The PDF page counts include the cover. A and B mark the two introductions in Lecture 1.</p><p>Use Space to pause, M for sound, N for notes, Q for a quiz, S to save, L to like or / to search. Votes, saves, follows and quiz results stay in this browser, separately for each subject.</p><p>For exam revision. Some handouts mix human and veterinary examples or differ on dates and measurements. Check clinical decisions with a qualified veterinarian.</p>'+subjectButton());
}
