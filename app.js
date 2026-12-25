const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const labels={home:"MAIN MENU // WELCOME",maps:"MAPS // FACILITY DIRECTORY",logs:"LOGS // ARCHIVE RECORDS",moon:"MOON.EXE // AUXILIARY PROGRAM"};
const messages={home:"GOOD DAY. I AM MR. HELPFUL. HOW MAY I ASSIST YOU TODAY?",maps:"THE MAP DIRECTORY IS CURRENTLY EMPTY. PLEASE CHECK BACK LATER.",logs:"WELCOME TO THE ARCHIVE. THERE IS ONE MESSAGE AVAILABLE. MORE RECORDS MAY BE ADDED AS THEY ARE VERIFIED.",moon:"MOON.EXE IS AN AUXILIARY PROGRAM. ITS ARCHIVE INTERFACE IS NOT YET AVAILABLE."};
function openPage(id){if(!labels[id])return;$$(".view").forEach(v=>v.classList.toggle("active",v.id===id));$("#path").textContent=labels[id];$("#speech").textContent=messages[id];}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page)));
function tick(){const d=new Date();$("#clock").textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,"0")).join(":")}
tick();setInterval(tick,1000);
$("#moon-start").addEventListener("click",()=>{$("#moon-output").textContent="MOON.EXE // INITIALISATION REQUEST RECEIVED\n\nPROGRAM DATA NOT FOUND.\nTHIS FEATURE WILL BE AVAILABLE IN A FUTURE ARCHIVE UPDATE.";$("#moon-start").textContent="PROGRAM UNAVAILABLE";$("#moon-start").disabled=true;});
