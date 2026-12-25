const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const labels={home:"MAIN MENU // WELCOME",maps:"MAPS // FACILITY DIRECTORY",logs:"LOGS // ARCHIVE RECORDS",moon:"MOON.EXE // AUXILIARY PROGRAM"};
const messages={home:"Good day. I am Mr. Helpful. How may I assist you today?",maps:"The map directory is currently empty. Please check back later.",logs:"Welcome to the archive. There is one message available. More records may be added as they are verified.",moon:"Moon.exe is an auxiliary program. Its archive interface is not yet available."};

let soundEnabled=true;
let audioContext=null;
function audio(){
 if(!soundEnabled)return null;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)return null;
 if(!audioContext)audioContext=new AudioCtx();
 if(audioContext.state==="suspended")audioContext.resume();
 return audioContext;
}
function tone(freq,duration,volume=0.035,type="sine",delay=0){
 const ctx=audio();if(!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,ctx.currentTime+delay);
 gain.gain.setValueAtTime(0.0001,ctx.currentTime+delay);
 gain.gain.exponentialRampToValueAtTime(volume,ctx.currentTime+delay+0.012);
 gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+delay+duration);
 osc.connect(gain);gain.connect(ctx.destination);
 osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+duration+0.02);
}
function clickSfx(){tone(740,.045,.018,"square");tone(520,.055,.012,"sine",.035);}
function pageSfx(){tone(180,.12,.035,"triangle");tone(95,.16,.025,"sine",.045);tone(620,.06,.012,"square",.13);}
function speak(text){
 if(!soundEnabled||!("speechSynthesis" in window))return;
 const synth=window.speechSynthesis;
 synth.cancel();
 const utterance=new SpeechSynthesisUtterance(text);
 const voices=synth.getVoices();
 const british=voices.filter(v=>/^en-GB/i.test(v.lang));
 const preferred=british.find(v=>/microsoft.*ryan.*natural/i.test(v.name))
  ||british.find(v=>/microsoft.*(natural|online)/i.test(v.name)&&/male|ryan|daniel/i.test(v.name))
  ||british.find(v=>/natural|neural|online/i.test(v.name))
  ||british.find(v=>/ryan|daniel|george|arthur|oliver/i.test(v.name))
  ||british[0]
  ||voices.find(v=>/^en/i.test(v.lang)&&/natural|neural|online/i.test(v.name))
  ||voices.find(v=>/^en/i.test(v.lang));
 if(preferred)utterance.voice=preferred;
 utterance.lang=preferred?.lang||"en-GB";
 utterance.rate=.94;
 utterance.pitch=.98;
 utterance.volume=.9;
 utterance.onstart=()=>document.body.classList.add("assistant-speaking");
 utterance.onend=()=>document.body.classList.remove("assistant-speaking");
 utterance.onerror=()=>document.body.classList.remove("assistant-speaking");
 synth.speak(utterance);
}
function openPage(id){
 if(!labels[id])return;
 $$(".view").forEach(v=>v.classList.toggle("active",v.id===id));
 $("#path").textContent=labels[id];
 $("#speech").textContent=messages[id].toUpperCase();
 pageSfx();
 speak(messages[id]);
}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page)));
function tick(){const d=new Date();$("#clock").textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,"0")).join(":")}
tick();setInterval(tick,1000);
$("#moon-start").addEventListener("click",()=>{
 $("#moon-output").textContent="MOON.EXE // INITIALISATION REQUEST RECEIVED\n\nPROGRAM DATA NOT FOUND.\nTHIS FEATURE WILL BE AVAILABLE IN A FUTURE ARCHIVE UPDATE.";
 $("#moon-start").textContent="PROGRAM UNAVAILABLE";$("#moon-start").disabled=true;
 clickSfx();speak("I'm sorry. This program is not available at this time.");
});
$("#sound-toggle").addEventListener("click",()=>{
 soundEnabled=!soundEnabled;
 $("#sound-toggle").textContent=soundEnabled?"SOUND: ON":"SOUND: OFF";
 $("#sound-toggle").setAttribute("aria-pressed",String(soundEnabled));
 if(!soundEnabled&&"speechSynthesis" in window)window.speechSynthesis.cancel();
 else{clickSfx();speak("Audio assistance is now active.");}
});
$("#repeat-voice").addEventListener("click",()=>{clickSfx();speak(messages[$(".view.active")?.id||"home"]);});
$$("button").forEach(b=>{if(!["sound-toggle","repeat-voice","moon-start"].includes(b.id)&&!b.hasAttribute("data-page"))b.addEventListener("click",()=>{if(soundEnabled)clickSfx();});});


const diverMessages={
 home:messages.home,
 maps:messages.maps,
 logs:messages.logs,
 moon:messages.moon,
 diver:"Ah. A Data Diver. Interesting. It appears to need a little attention before it can be used."
};
messages.diver=diverMessages.diver;
labels.diver="DATA DIVER // DEVICE RECOVERY";
const diverArrow=$("#diver-arrow");
const monitor=$(".monitor");
let lookActive=false;
function setLook(active){if(lookActive===active)return;lookActive=active;document.body.classList.toggle("looking-right",active);}
if(diverArrow){
 document.addEventListener("pointermove",e=>{
  const r=diverArrow.getBoundingClientRect();
  const near=e.clientX>=r.left-85&&e.clientX<=r.right+85&&e.clientY>=r.top-70&&e.clientY<=r.bottom+70;
  setLook(near);
 });
 diverArrow.addEventListener("pointerenter",()=>setLook(true));
 diverArrow.addEventListener("pointerleave",()=>setLook(false));
 diverArrow.addEventListener("click",()=>{setLook(false);openPage("diver");});
}
const diverStoreKey="helper-data-diver-v1";
let diverState={started:false,stage:0,extractUntil:0,complete:false};
try{const saved=JSON.parse(localStorage.getItem(diverStoreKey)||"null");if(saved&&typeof saved==="object")diverState={...diverState,...saved};}catch(e){}
const tasks=[
 {title:"01 // FREQUENCY CALIBRATION",copy:"The Data Diver is receiving a weak carrier signal. Select the stable frequency shown by the diagnostic trace.",hint:"TRACE READOUT: 360 HZ ± 5. Which channel is stable?",type:"choices",choices:["340 HZ","360 HZ","380 HZ"],answer:"360 HZ"},
 {title:"02 // MEMORY PACKET",copy:"A short access packet flashed across the device. Enter the digits in the correct order to reconstruct the packet.",hint:"PACKET: 4  •  1  •  7  •  2",type:"input",placeholder:"ENTER 4 DIGITS",answer:"4172"},
 {title:"03 // CHECKSUM REPAIR",copy:"One archive block failed its checksum. Recalculate the missing total before the device can continue.",hint:"CHECKSUM: 12 + 9 + 5 = ?",type:"input",placeholder:"ENTER CHECKSUM",answer:"26"},
 {title:"04 // ROUTE THE SIGNAL",copy:"The recovery signal has reached the routing board. Follow the instruction and enter the correct output channel.",hint:"INPUT: WEST  /  ROTATION: 90° CLOCKWISE  /  OUTPUT: ?",type:"input",placeholder:"ENTER DIRECTION",answer:"NORTH"}
];
function saveDiver(){try{localStorage.setItem(diverStoreKey,JSON.stringify(diverState));}catch(e){}}
function updateRank(){
 const rank=diverState.complete?"JUNIOR TECHNICIAN":"VISITOR";
 const a=$("#access-level"),b=$("#diver-rank");
 if(a)a.textContent=rank;if(b)b.textContent="CURRENT RANK: "+rank;
 const log=$("#promotion-log"),paper=$("#promotion-paper"),count=$("#log-count");
 if(log)log.hidden=!diverState.complete;if(paper&&!diverState.complete)paper.hidden=true;
 if(count)count.textContent=diverState.complete?"02":"01";
}
function progressDiver(){
 const n=diverState.complete?4:diverState.stage;
 $("#diver-progress-text").textContent=n+" / 4";
 $("#diver-progress-fill").style.width=(n/4*100)+"%";
}
function renderTask(){
 updateRank();progressDiver();
 const title=$("#puzzle-title"),copy=$("#puzzle-copy"),hint=$("#puzzle-hint"),controls=$("#puzzle-controls"),feedback=$("#puzzle-feedback");
 if(diverState.complete){
  title.textContent="FIRMWARE UPGRADE COMPLETE";
  copy.textContent="The Data Diver has been upgraded successfully. Your personnel record has been updated.";
  hint.textContent="NEW ACCESS RANK: JUNIOR TECHNICIAN";
  controls.innerHTML='<button class="terminal-button" id="open-promotion-log">VIEW NEW PERSONNEL LOG</button>';
  $("#open-promotion-log").addEventListener("click",()=>{openPage("logs");showPromotionLog();});
  feedback.textContent="DEVICE STATUS: OPTIMAL // ARCHIVE ACCESS EXPANDED";
  $("#diver-clock").textContent="UPGRADE INSTALLED";
  return;
 }
 if(!diverState.started){
  title.textContent="INITIALISE DEVICE";
  copy.textContent="A portable data recovery unit has been left connected to this terminal. Complete four diagnostic tasks and four short data extraction cycles to install its first firmware upgrade.";
  hint.textContent="FOUR RECOVERY TASKS // APPROX. 2 MINUTES";
  controls.innerHTML='<button class="terminal-button" id="puzzle-start">BEGIN DIAGNOSTICS</button>';
  $("#puzzle-start").addEventListener("click",()=>{diverState.started=true;saveDiver();renderTask();clickSfx();});
  feedback.textContent="AWAITING OPERATOR INPUT";
  $("#diver-clock").textContent="CALIBRATION NOT STARTED";
  return;
 }
 if(diverState.extractUntil>Date.now()){
  title.textContent="DATA EXTRACTION IN PROGRESS";
  copy.textContent="Correct response accepted. The Data Diver is recovering a firmware block. Keep the device connected until extraction is complete.";
  hint.textContent="PLEASE WAIT FOR THE TRANSFER TO FINISH";
  controls.innerHTML='<div class="extract-progress"><i id="extract-fill"></i></div><div id="extract-countdown" class="puzzle-feedback"></div>';
  feedback.textContent="TRANSFER ACTIVE // DO NOT DISCONNECT";
  runExtractionTimer();return;
 }
 const task=tasks[diverState.stage];
 title.textContent=task.title;copy.textContent=task.copy;hint.textContent=task.hint;
 feedback.textContent="TASK "+(diverState.stage+1)+" OF 4 // AWAITING RESPONSE";
 if(task.type==="choices"){
  controls.innerHTML='<div class="puzzle-controls">'+task.choices.map(v=>'<button class="puzzle-choice" data-answer="'+v+'">'+v+'</button>').join("")+'</div>';
  controls.querySelectorAll("[data-answer]").forEach(btn=>btn.addEventListener("click",()=>checkAnswer(btn.dataset.answer)));
 }else{
  controls.innerHTML='<div class="puzzle-controls"><input class="puzzle-input" id="puzzle-answer" autocomplete="off" spellcheck="false" placeholder="'+task.placeholder+'"><button class="terminal-button" id="puzzle-submit">SUBMIT</button></div>';
  $("#puzzle-submit").addEventListener("click",()=>checkAnswer($("#puzzle-answer").value));
  $("#puzzle-answer").addEventListener("keydown",e=>{if(e.key==="Enter")checkAnswer(e.currentTarget.value);});
 }
 $("#diver-clock").textContent="TASK "+(diverState.stage+1)+" / 4";
}
let extractionInterval=null;
function runExtractionTimer(){
 if(extractionInterval)clearInterval(extractionInterval);
 const end=diverState.extractUntil;
 const tick=()=>{
  const left=Math.max(0,end-Date.now());
  const elapsed=30000-left;
  const fill=$("#extract-fill"),count=$("#extract-countdown");
  if(fill)fill.style.width=(elapsed/30000*100)+"%";
  if(count)count.textContent="TRANSFER "+Math.ceil(left/1000)+" SECONDS";
  $("#diver-clock").textContent="EXTRACTING // "+Math.ceil(left/1000)+"S";
  if(left<=0){
   clearInterval(extractionInterval);extractionInterval=null;
   diverState.stage++;diverState.extractUntil=0;
   if(diverState.stage>=4){diverState.complete=true;$("#speech").textContent="CONGRATULATIONS. YOUR ACCESS LEVEL HAS BEEN UPDATED.".toUpperCase();speak("Congratulations. Your access level has been updated. You are now a junior technician.");}
   saveDiver();renderTask();pageSfx();
  }
 };
 tick();extractionInterval=setInterval(tick,250);
}
function checkAnswer(value){
 const task=tasks[diverState.stage];if(!task)return;
 const answer=String(value).trim().toUpperCase().replace(/\s+/g," ");
 if(answer!==task.answer){
  $("#puzzle-feedback").textContent="INCORRECT RESPONSE. CHECK THE DIAGNOSTIC AND TRY AGAIN.";
  if(soundEnabled)tone(130,.16,.025,"sawtooth");
  return;
 }
 diverState.extractUntil=Date.now()+30000;saveDiver();
 $("#puzzle-feedback").textContent="CORRECT. STARTING 30 SECOND DATA EXTRACTION.";
 clickSfx();renderTask();
}
function showPromotionLog(){
 const first=$$(".log-paper")[0],second=$("#promotion-paper");
 if(first)first.hidden=true;if(second)second.hidden=false;
 $$(".log-entry").forEach(e=>e.classList.remove("active"));
 $("#promotion-log")?.classList.add("active");
}
$("#promotion-log")?.addEventListener("click",showPromotionLog);
$$(".log-entry").forEach(entry=>{if(entry.id!=="promotion-log")entry.addEventListener("click",()=>{
 const first=$$(".log-paper")[0],second=$("#promotion-paper");
 if(first)first.hidden=false;if(second)second.hidden=true;
 $$(".log-entry").forEach(e=>e.classList.remove("active"));entry.classList.add("active");
});});
const originalOpenPage=openPage;
function showDataDiver(){
 document.body.classList.add("in-diver-scene");
 $("#diver-scene").hidden=false;
 setLook(false);
 renderTask();
 pageSfx();
}
function returnToTerminal(){
 $("#diver-scene").hidden=true;
 document.body.classList.remove("in-diver-scene");
 originalOpenPage("home");
}
openPage=function(id){
 if(id==="diver"){showDataDiver();return;}
 $("#diver-scene").hidden=true;
 document.body.classList.remove("in-diver-scene");
 originalOpenPage(id);
 if(id==="logs"&&!diverState.complete){const first=$(".log-paper")[0];if(first)first.hidden=false;}
};
$("#return-terminal")?.addEventListener("click",returnToTerminal);
updateRank();progressDiver();
if(diverState.started&&!diverState.complete&&diverState.extractUntil>Date.now())runExtractionTimer();
