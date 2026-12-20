const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY="studyverse-v1";
let S={goal:120,theme:"auto",style:"gentle",sessions:[],tasks:[],subject:""};
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dkey=d=>{d=new Date(d);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const mins=ms=>Math.round(ms/60000);

/* Navigation */
function show(v){$$(".view").forEach(e=>e.classList.toggle("on",e.id==="v-"+v));$$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));render()}
$$("#nav button").forEach(b=>b.onclick=()=>show(b.dataset.v));
$$("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));

/* Rotating backgrounds: gradients with captions (no remote images) */
let scenes=[
 ["linear-gradient(135deg,#2b1d12,#6b4a2b 60%,#c79a5a)","The library","A reader lives a thousand lives before he dies. — George R.R. Martin"],
 ["linear-gradient(160deg,#0b1026,#1d2b5e 55%,#6a4c93)","The night sky","Galileo’s telescope revealed four moons of Jupiter in 1610."],
 ["linear-gradient(135deg,#17261F,#3c5a46 60%,#9bb08a)","Old quad","Oxford has taught students since at least the year 1096."],
 ["linear-gradient(150deg,#3a1c1c,#8a4b3a 55%,#e0a96d)","Sunset over the city","Small daily effort compounds into extraordinary results."],
 ["linear-gradient(135deg,#102a33,#1f5f6b 55%,#7cc2c4)","Distant shores","Dream about your future. Plan for it. Work towards it."],
 ["linear-gradient(135deg,#2a2a2e,#55565c 60%,#b8b2a3)","The scholar’s desk","Marie Curie won Nobel Prizes in two different sciences."]
];
let bi=0,bpaused=false,bt;
const bg=$("#bg");function buildBg(){bg.innerHTML="";scenes.forEach(s=>{const d=document.createElement("div");d.style.background=s[0];bg.appendChild(d)})}buildBg();
function setBg(i){bi=(i+scenes.length)%scenes.length;[...bg.children].forEach((d,k)=>d.classList.toggle("on",k===bi));$("#cap").innerHTML="<b>"+scenes[bi][1]+"</b> · "+scenes[bi][2]}
function bgLoop(){clearInterval(bt);bt=setInterval(()=>{if(!bpaused&&!document.body.classList.contains("focus"))setBg(bi+1)},5000)}
$("#bgPause").onclick=e=>{bpaused=!bpaused;e.target.textContent=bpaused?"Resume":"Pause"};
$("#bgSkip").onclick=()=>{setBg(bi+1);bgLoop()};
setBg(0);bgLoop();

/* Stats helpers */
const todayMin=()=>S.sessions.filter(s=>s.date===dkey(Date.now())).reduce((a,s)=>a+s.min,0);
function streaks(){
  const days=new Set(S.sessions.map(s=>s.date));let cur=0,d=new Date();
  if(!days.has(dkey(d)))d.setDate(d.getDate()-1);
  while(days.has(dkey(d))){cur++;d.setDate(d.getDate()-1)}
  const all=[...days].sort();let best=0,run=0,prev=null;
  all.forEach(k=>{const t=new Date(k+"T00:00:00");run=(prev&&Math.round((t-prev)/864e5)===1)?run+1:1;best=Math.max(best,run);prev=t});
  return{cur,best,days};
}
function message(){
  const n=S.sessions.filter(s=>s.date===dkey(Date.now())).length,st=streaks().cur,open=S.tasks.filter(t=>!t.done).length;
  const m={
   gentle:["Whenever you’re ready, one short session is a good start.","You’ve completed "+n+" session"+(n===1?"":"s")+" today. Your consistency is becoming your advantage.","You’re on a "+st+"-day streak. Steady progress counts."],
   bold:["Pick the hardest task and give it 25 focused minutes.","That’s "+n+" session"+(n===1?"":"s")+" today. Raise the bar for the next one.","A "+st+"-day streak. Protect it."],
   short:["Start one session.",n+" done today. Keep going.","Streak: "+st+" days."]}[S.style];
  const last=S.sessions.length?S.sessions[S.sessions.length-1].date:null;if(last&&n===0&&(Date.now()-new Date(last+"T00:00:00"))/864e5>=3)return "Welcome back. There’s nothing to catch up on: start with one 10-minute session.";let s=n===0?m[0]:(st>=3?m[2]:m[1]);
  if(open&&n===0&&S.style==="gentle")s+=" You have "+open+" open task"+(open===1?"":"s")+".";
  return s;
}

/* Rendering */
function render(){
  const h=new Date().getHours();
  $("#greet").textContent=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+" — "+new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
  $("#msg").textContent=message();
  const t=todayMin(),pct=Math.min(100,Math.round(t/S.goal*100)),st=streaks();
  $("#hToday").textContent=t+" min";$("#hGoal").textContent=pct+"% of your "+S.goal+" minute goal";$("#hBar").style.width=pct+"%";
  $("#hStreak").textContent=st.cur+" day"+(st.cur===1?"":"s");$("#hLong").textContent="Longest: "+st.best;
  $("#hDots").innerHTML=Array.from({length:28},(_,i)=>{const d=new Date();d.setDate(d.getDate()-27+i);return '<b class="'+(st.days.has(dkey(d))?"on":"")+'" title="'+dkey(d)+'"></b>'}).join("");
  $("#hTasks").textContent=S.tasks.filter(x=>!x.done).length;
  $("#subs").innerHTML=[...new Set(S.sessions.map(s=>s.subject).concat(S.tasks.map(x=>x.subject)).filter(Boolean))].map(x=>"<option value=\""+esc(x)+"\">").join("");
  const L=[...S.tasks].sort((a,b)=>a.done-b.done||a.pri-b.pri||(a.due||"9").localeCompare(b.due||"9"));
  $("#tList").innerHTML=L.length?L.map(x=>'<li class="'+(x.done?"done":"")+'"><input type="checkbox" '+(x.done?"checked":"")+' data-t="'+x.id+'" aria-label="Done"><span>'+esc(x.title)+(x.subject?' <em class="mute">· '+esc(x.subject)+'</em>':"")+(x.due?' <em class="mute">· due '+x.due+'</em>':"")+'</span><button class="x" data-d="'+x.id+'" aria-label="Delete">✕</button></li>').join(""):'<li class="mute">No tasks yet. Add one above to plan your day.</li>';
  const tot=S.sessions.reduce((a,s)=>a+s.min,0);
  $("#sSum").textContent=S.sessions.length+" sessions · "+(tot/60).toFixed(1)+" hours in total";
  $("#sList").innerHTML=S.sessions.length?[...S.sessions].reverse().slice(0,50).map(s=>"<li><span><b>"+s.min+" min</b> "+esc(s.subject||"General")+(s.note?' <em class="mute">— '+esc(s.note)+"</em>":"")+'</span><span class="mute" style="flex:none">'+s.date+(s.focus?" · focus "+s.focus+"/5":"")+"</span></li>").join(""):'<li class="mute">No sessions yet. Start one in the Focus Room.</li>';
  $("#goal").value=S.goal;$("#theme").value=S.theme;$("#style").value=S.style;extra();
}
$("#tList").onclick=e=>{const c=e.target.dataset;if(c.t){const x=S.tasks.find(t=>t.id==c.t);x.done=!x.done}else if(c.d){S.tasks=S.tasks.filter(t=>t.id!=c.d)}else return;save();render()};

/* Planner */
function addTask(title,sub,due,pri){if(!title)return;S.tasks.push({id:Date.now()+Math.random(),title,subject:sub,due,pri:+pri,done:false})}
$("#tAdd").onclick=()=>{addTask($("#tTitle").value.trim(),$("#tSub").value.trim(),$("#tDue").value,$("#tPri").value);$("#tTitle").value="";save();render()};
$("#tBreak").onclick=()=>{const t=$("#tTitle").value.trim();if(!t)return;
  ["Review the lesson","Memorize key points","Solve practice exercises","Correct mistakes","Test your understanding"].forEach(s=>addTask(t+": "+s,$("#tSub").value.trim(),$("#tDue").value,$("#tPri").value));
  $("#tTitle").value="";save();render()};

/* Timer (timestamp based) */
const T={run:false,start:0,acc:0};
const len=()=>(+$("#custom").value||+$("#preset").value)*60000;
const el=()=>T.acc+(T.run?Date.now()-T.start:0);
const fmt=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+":"+String(m).padStart(2,"0"):String(m).padStart(2,"0"))+":"+String(s%60).padStart(2,"0")};
function tick(){
  const down=$("#mode").value==="down",e=el(),shown=down?len()-e:e;
  const txt=fmt(shown);$("#clock").textContent=txt;$("#fmClock").textContent=txt;
  $("#fmBar").style.width=(down?Math.min(100,e/len()*100):0)+"%";
  document.title=T.run?txt+" · Studyverse":"Studyverse";
  $("#go").textContent=T.run?"Pause":(e?"Resume":"Start");$("#fmGo").textContent=T.run?"Pause":"Resume";
  msgCheck(e);if(T.run&&down&&e>=len())finish();
}
setInterval(tick,250);
function toggle(){if(T.run){T.acc+=Date.now()-T.start;T.run=false}else{T.start=Date.now();if(!T.acc)onStart();T.run=true;S.subject=$("#subject").value}tick()}
$("#go").onclick=()=>(T.run||el())?toggle():openRit(false);$("#fmGo").onclick=toggle;
function reset(){T.run=false;T.acc=0;tick()}
$("#rst").onclick=reset;
["mode","preset","custom"].forEach(i=>$("#"+i).onchange=()=>{if(!T.run)tick()});
let pending=0;
function finish(){
  const e=el();T.run=false;T.acc=0;tick();if(phase!=="focus"){setPhase("focus");return}
  pending=Math.max(1,mins(e));if(e<30000){pending=0;return}playEv("end");
  try{new AudioContext().close()}catch(x){}
  $("#rSum").textContent=pending+" minutes of "+($("#subject").value||"general study")+". Take a short break soon.";
  document.body.classList.remove("focus");$("#refl").showModal();
}
$("#fin").onclick=finish;
$("#rSave").onclick=()=>{
  if(pending)S.sessions.push({date:dkey(Date.now()),min:pending,subject:$("#subject").value.trim(),focus:+$("#rFocus").value,note:$("#rNote").value.trim()});
  pending=0;$("#rNote").value="";$("#refl").close();save();render();showNext($("#subject").value.trim())};

/* Focus Mode */
const quotes=["One thing at a time.","Begin. The rest follows.","Deep work, quietly done.","Small steps still arrive."];
$("#enter").onclick=()=>{document.body.classList.add("focus");$("#fmSub").textContent=($("#subject").value||"Focus session");$("#fmMsg").textContent=quotes[Math.floor(Math.random()*quotes.length)];if(!T.run){if(el()){toggle()}else{openRit(true);return}}
  try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()}catch(e){}};
$("#fmExit").onclick=()=>{document.body.classList.remove("focus");try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}};
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.body.classList.remove("focus")});

/* Settings */
function applyTheme(){const r=document.documentElement;S.theme==="auto"?r.removeAttribute("data-theme"):r.setAttribute("data-theme",S.theme)}
$("#goal").onchange=e=>{S.goal=Math.max(10,+e.target.value||120);save();render()};
$("#theme").onchange=e=>{S.theme=e.target.value;applyTheme();save()};
$("#style").onchange=e=>{S.style=e.target.value;save();render()};
let armed=false;
$("#wipe").onclick=()=>{if(!armed){armed=true;$("#wipeNote").textContent="Click again to confirm. This cannot be undone.";return}
  S={goal:120,theme:"auto",style:"gentle",sessions:[],tasks:[],subject:""};clips.forEach(c=>dbDel(c.id));clips=[];save();armed=false;$("#wipeNote").textContent="All data deleted.";applyTheme();render()};
$("#exp").onclick=()=>{const a=document.createElement("a");a.href="data:application/json;charset=utf-8,"+encodeURIComponent(JSON.stringify(S,null,2));a.download="studyverse-history.json";a.click()};

/* ---- v2: audio, ritual, next step, environments ---- */
const A=()=>S.audio||(S.audio={on:true,every:30,order:"random",vol:65,from:"",start:"",end:"",duck:true,log:[]});
let clips=[],msgN=0,silentUntil=0,aud,obj="",wantF=false,AC,rainG,rainSrc;
const idb=new Promise(r=>{try{const q=indexedDB.open("sv-audio",1);q.onupgradeneeded=()=>q.result.createObjectStore("clips",{keyPath:"id"});q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
async function dbAll(){const d=await idb;return d?new Promise(r=>{const q=d.transaction("clips").objectStore("clips").getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])}):[]}
async function dbPut(c){const d=await idb;return d&&new Promise(r=>{const t=d.transaction("clips","readwrite");t.objectStore("clips").put(c);t.oncomplete=r;t.onerror=r})}
async function dbDel(id){const d=await idb;if(d)d.transaction("clips","readwrite").objectStore("clips").delete(id)}
dbAll().then(r=>{clips=r;extra()});
function play(c,pre){if(aud)aud.pause();const url=URL.createObjectURL(c.blob),vc=$("#vc");aud=new Audio(url);aud.volume=A().vol/100;vc.textContent="♪ "+c.name+" · "+c.col;vc.classList.add("on");if(rainG&&A().duck)rainG.gain.value=.03;
  const done=()=>{vc.classList.remove("on");if(rainG)rainG.gain.value=.12;URL.revokeObjectURL(url)};aud.onended=done;vc.onclick=()=>{aud.pause();done()};aud.play().catch(done);
  if(!pre){const a=A();a.log.unshift(c.name+" · "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}));a.log.length=Math.min(a.log.length,15);save();extra()}}
function playEv(k){const c=clips.find(x=>x.id===A()[k]);if(c)play(c)}
function onStart(){msgN=0;if(phase==="focus")playEv("start")}
function msgCheck(e){const a=A();if(!T.run||phase!=="focus"||!a.on||Date.now()<silentUntil||!clips.length)return;const n=Math.floor(e/(a.every*60000));if(n>msgN){msgN=n;const p=clips.filter(c=>!a.from||c.col===a.from);if(!p.length)return;const c=a.order==="seq"?p[(a.seq||0)%p.length]:p[Math.floor(Math.random()*p.length)];a.seq=(a.seq||0)+1;play(c)}}
$("#sil").onclick=()=>{if(Date.now()<silentUntil){silentUntil=0;$("#sil").textContent="Silence messages 30 min"}else{silentUntil=Date.now()+18e5;if(aud){aud.pause();$("#vc").classList.remove("on")}$("#sil").textContent="Silenced · tap to resume"}};
$("#aFile").onchange=async e=>{for(const f of e.target.files){const c={id:Date.now()+"-"+Math.random(),name:f.name.replace(/\.[^.]+$/,""),col:$("#aCol").value,blob:f};await dbPut(c);clips.push(c)}e.target.value="";extra()};
$("#aList").onclick=e=>{const d=e.target.dataset;if(d.p)play(clips.find(c=>c.id===d.p),true);if(d.r){dbDel(d.r);clips=clips.filter(c=>c.id!==d.r);extra()}};
function readA(){const a=A();a.on=$("#aOn").checked;a.every=+$("#aEvery").value;a.order=$("#aOrder").value;a.from=$("#aFrom").value;a.vol=+$("#aVol").value;a.start=$("#aStartSel").value;a.end=$("#aEndSel").value;a.duck=$("#aDuck").checked;$("#aVolT").textContent=a.vol+"%";save()}
["aOn","aEvery","aOrder","aFrom","aVol","aStartSel","aEndSel","aDuck"].forEach(i=>{$("#"+i).addEventListener("change",readA);$("#"+i).addEventListener("input",readA)});
/* Ambient rain (generated noise) */
$("#amb").onclick=()=>{try{if(!rainSrc){AC=AC||new AudioContext();const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;rainSrc=AC.createBufferSource();rainSrc.buffer=b;rainSrc.loop=true;const f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=1400;rainG=AC.createGain();rainG.gain.value=.12;rainSrc.connect(f);f.connect(rainG);rainG.connect(AC.destination);rainSrc.start();AC.resume()}else{rainSrc.stop();rainSrc=null}}catch(e){}$("#amb").textContent="Rain: "+(rainSrc?"on":"off")};
/* Study ritual */
function openRit(f){wantF=f;$("#ritSub").value=$("#subject").value;$("#rit").showModal()}
$("#ritGo").onclick=()=>{const s=$("#ritSub").value.trim();obj=$("#ritObj").value.trim();$("#subject").value=s;$("#rit").close();$("#fmSub").textContent=[s||"Focus session",obj].filter(Boolean).join(" · ");if(wantF){document.body.classList.add("focus");try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()}catch(e){}}toggle()};
$("#ritNo").onclick=()=>$("#rit").close();
$("#rit").onclose=()=>{if(!T.run)document.body.classList.remove("focus")};
/* Next step assistant */
const STEPS=["Recall the definitions and key ideas without your notes","Solve practice exercises on this topic","Correct your mistakes and write down why they happened","Test yourself with a timed set of questions","Review the lesson once more and note what is still unclear"];
function showNext(sub){const n=S.sessions.filter(s=>s.subject===sub).length,st=STEPS[(n-1+5)%5];$("#next").innerHTML='<div class="card" style="margin-top:12px"><h3>Next step</h3><p>'+esc(st)+(sub?' <em class="mute">('+esc(sub)+')</em>':"")+'</p><button class="btn" id="nxAdd">Add to planner</button></div>';$("#nxAdd").onclick=()=>{addTask(st,sub,"","2");save();render();$("#next").innerHTML=""}}
/* Daily inspiration (historical facts) */
const PEOPLE=[["Marie Curie","1867–1934 · Physics and chemistry","The first woman to win a Nobel Prize, and the only person to win in two different sciences (Physics 1903, Chemistry 1911).","Years of careful, repetitive measurement lie behind famous discoveries."],["Ibn Sina","c. 980–1037 · Medicine and philosophy","His Canon of Medicine became a standard medical textbook in both the Islamic world and Europe for centuries.","Read widely, then organize what you know so others can use it."],["Ada Lovelace","1815–1852 · Mathematics","Her notes on Babbage’s Analytical Engine include an algorithm for Bernoulli numbers, often called the first published computer program.","Imagination works best when it is joined with rigor."],["Katherine Johnson","1918–2020 · Mathematics","A NASA mathematician whose trajectory calculations supported early US crewed spaceflight, including John Glenn’s 1962 orbit.","Check your work, especially when the stakes are high."],["Ibn al-Haytham","c. 965–c. 1040 · Optics","His Book of Optics stressed experiments for testing theories about light and vision.","Question what you are told, then test it."],["Albert Einstein","1879–1955 · Physics","In 1905 he published four landmark papers, and he received the 1921 Nobel Prize in Physics for explaining the photoelectric effect.","Stay curious about simple questions."]];
function extra(){
  const a=A(),pct=Math.min(100,Math.round(todayMin()/S.goal*100)),nt=S.tasks.filter(x=>!x.done).sort((x,y)=>x.pri-y.pri)[0],p=PEOPLE[Math.floor(Date.now()/864e5)%PEOPLE.length];
  $("#ring").style.background="conic-gradient(var(--gold) "+pct+"%,var(--line) 0)";$("#ringT").textContent=pct+"%";$("#hNext").textContent=nt?"Next: "+nt.title:"";
  $("#insp").innerHTML="<h3>"+p[0]+"</h3><div class='mute'>"+p[1]+"</div><p>"+p[2]+"</p><p class='serif' style='font-size:20px;font-style:italic'>Lesson: "+p[3]+"</p>";
  $("#aList").innerHTML=clips.length?clips.map(c=>'<li><span>'+esc(c.name)+' <em class="col">'+esc(c.col)+'</em></span><button class="btn ghost" data-p="'+c.id+'">Preview</button><button class="x" data-r="'+c.id+'" aria-label="Delete">✕</button></li>').join(""):'<li class="mute">No recordings yet. Upload an MP3 or WAV above.</li>';
  const o='<option value="">None</option>'+clips.map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join("");
  $("#aStartSel").innerHTML=o;$("#aEndSel").innerHTML=o;$("#aStartSel").value=a.start;$("#aEndSel").value=a.end;
  $("#aOn").checked=a.on;$("#aEvery").value=a.every;$("#aOrder").value=a.order;$("#aFrom").value=a.from;$("#aVol").value=a.vol;$("#aVolT").textContent=a.vol+"%";$("#aDuck").checked=a.duck;
  $("#aLog").innerHTML=a.log.length?a.log.map(x=>"<li>"+esc(x)+"</li>").join(""):'<li class="mute">Nothing has played yet.</li>';
}
/* Environments */
const ENVS={library:scenes,cafe:[["linear-gradient(160deg,#1c2833,#34495e 60%,#7f8c8d)","Rainy café","Rain on the glass, tea on the desk, one chapter at a time."],["linear-gradient(135deg,#2c2118,#5a4129 60%,#c08a4f)","Desk lamp","Warm light makes long reading feel shorter."],["linear-gradient(150deg,#14202b,#2b4257 60%,#6d8ba3)","Window seat","Ibn al-Haytham argued that ideas should be tested, not just trusted."]],study:[["linear-gradient(135deg,#1a1410,#3d2b1f 60%,#8b6b43)","The Private Study","Long sessions begin with a clear first page."],["linear-gradient(160deg,#241a12,#4b3322 60%,#a57c4a)","Leather and ink","Ada Lovelace saw that machines could work with symbols, not only numbers."]],obs:[["linear-gradient(170deg,#05070f,#111b3d 60%,#34286a)","The Observatory","Kepler showed that planets move in ellipses, not circles."],["linear-gradient(160deg,#070b1a,#162447 60%,#3b4b8a)","Clear night","Evening sessions: dim light, one task, steady pace."]]};
function setEnv(k){S.env=k;scenes=ENVS[k]||ENVS.library;buildBg();setBg(0);save()}
$("#env").onchange=e=>setEnv(e.target.value);
if(S.env&&ENVS[S.env]){$("#env").value=S.env;scenes=ENVS[S.env];buildBg();setBg(0)}
setInterval(()=>{$("#clk").textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"})},1000);
/* ---- v3: hard messages, phases, spotify ---- */
let phase="focus";
function setPhase(p){if(T.run||el()>0)return;phase=p;$("#mode").value="down";$("#custom").value=p==="short"?5:p==="long"?15:"";$$("#pills button").forEach(b=>b.className="btn"+(b.dataset.ph===p?"":" ghost"));tick()}
$("#pills").onclick=e=>{if(e.target.dataset.ph)setPhase(e.target.dataset.ph)};
const HARD=["Nobody is coming to study for you. Open the book.","Your exam doesn’t care about your mood.","Scrolling feels like rest. It isn’t. Put the phone away.","Stop planning. Start the timer.","Future you is paying for every hour you waste now.","Discipline is doing it when you don’t feel like it.","Ten minutes of real work beats two hours of getting ready.","You said ‘tomorrow’ yesterday. This is tomorrow.","Comfort is a bad teacher. Do the hard exercise.","The question you’re avoiding is the one on the exam.","Close the tab. Open the notes.","Average effort gets average results. Pick one.","Procrastination is a debt with interest. Pay it now.","Nobody remembers how motivated you felt. They see what you finished.","You don’t have to feel ready. You have to begin.","Every distraction is a vote against your dream university.","Wrong answers are free today. In the exam they cost marks.","Your excuses are well rehearsed. Your syllabus isn’t.","Rest is earned and scheduled. This block is for work.","Be hard on the excuses, never on yourself. Sleep, eat, then outwork them.","The person you want to become is not on your phone right now.","You don’t need more motivation. You need the next ten minutes."];
const SOFT=["Begin with one small step.","Progress counts, even when it’s slow.","You’ve done hard things before. Do one more page.","Breathe, then return to the task.","Steady beats perfect.","One focused block is enough to start."];
let mi=Math.floor(Math.random()*50);
function nextMsg(){const pool=(S.tone==="soft"?SOFT:HARD).concat(S.msgs||[]),h=$("#hm");h.style.opacity=0;setTimeout(()=>{h.textContent=pool[mi++%pool.length];h.style.opacity=1},600)}
nextMsg();setInterval(nextMsg,14000);
$("#tone").value=S.tone||"hard";$("#tone").onchange=e=>{S.tone=e.target.value;save();nextMsg()};
$("#mBtn").onclick=()=>{const v=$("#mAdd").value.trim();if(v){(S.msgs=S.msgs||[]).push(v);$("#mAdd").value="";save()}};
$("#mClr").onclick=()=>{S.msgs=[];save()};
const fx=$("#fx");for(let i=0;i<22;i++){const s=document.createElement("i");s.style.left=Math.random()*100+"%";s.style.animationDuration=(10+Math.random()*14)+"s";s.style.animationDelay=(-Math.random()*20)+"s";s.style.width=s.style.height=(3+Math.random()*5)+"px";fx.appendChild(s)}
$("#spSel").onchange=e=>{$("#spOpen").href="https://open.spotify.com/playlist/"+e.target.value};
$("#spGo").onclick=()=>{const m=$("#spLink").value.trim().match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]+)/),t=m?m[1]:"playlist",id=m?m[2]:$("#spSel").value;$("#spBox").innerHTML='<iframe title="Spotify player" style="border-radius:12px;border:0;width:100%;height:152px" src="https://open.spotify.com/embed/'+t+'/'+id+'?theme=0" allow="encrypted-media" loading="lazy"></iframe>';$("#spOpen").href="https://open.spotify.com/"+t+"/"+id};
applyTheme();render();tick();
