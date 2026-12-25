const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const titles={home:"TERMINAL HOME",archive:"ARCHIVE LOGS",index:"LORE INDEX",about:"ABOUT THIS PROJECT"};
function openPage(id){if(!titles[id])return;$$(".page").forEach(p=>p.classList.toggle("active",p.id===id));$$("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===id));$("#crumb").textContent=titles[id];$("#speech").textContent=({home:"Welcome. How may I help you today?",archive:"The archive is ready. Only the welcome notice is currently available.",index:"The subject index has not been populated yet.",about:"This terminal contains information about the fan archive."})[id];window.scrollTo({top:0,behavior:"smooth"});}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page)));
function updateClock(){const d=new Date();$("#clock").textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,"0")).join(":")}
updateClock();setInterval(updateClock,1000);
