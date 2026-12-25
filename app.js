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
