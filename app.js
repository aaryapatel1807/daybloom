"use strict";
/* DayBloom — original soft life planner. Data lives in localStorage. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,"0");
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayISO=()=>iso(new Date());
const parseISO=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addDays=(s,n)=>{const d=parseISO(s);d.setDate(d.getDate()+n);return iso(d)};
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const fmtDate=s=>{const d=parseISO(s);return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`};
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN");
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

const CAT_COLORS={Work:"#f6c9a0",Health:"#b9d69b",Family:"#f3c6c6",Study:"#a9cdea",Money:"#f2dd9b",Joy:"#cfc3e8",Personal:"#f8d8b8"};
const HABIT_DEFS=[
 {id:"water",name:"Drink water",icon:"💧",unit:"glasses",target:8,step:1,color:"#a9cdea"},
 {id:"gym",name:"Gym",icon:"🏋️",unit:"min",target:45,step:15,color:"#f6c9a0"},
 {id:"sleep",name:"Sleep",icon:"🌙",unit:"h",target:8,step:8,color:"#cfc3e8"},
 {id:"meditation",name:"Meditation",icon:"🧘",unit:"min",target:10,step:5,color:"#b9d69b"},
 {id:"read",name:"Read",icon:"📖",unit:"pages",target:20,step:10,color:"#f2dd9b"},
 {id:"deepwork",name:"Deep work",icon:"💻",unit:"min",target:120,step:30,color:"#f3c6c6"},
 {id:"skincareAM",name:"Skincare AM",icon:"☀️",unit:"done",target:1,step:1,color:"#f8d8b8"},
 {id:"skincarePM",name:"Skincare PM",icon:"🌙",unit:"done",target:1,step:1,color:"#b9cdea"},
];
function seed(){
  const t=todayISO();
  const hist={}; // consistency: past 84 days, gentle deterministic pattern
  for(let i=1;i<84;i++){const d=addDays(t,-i);hist[d]=((i*37)%10<7)?2:((i*37)%10<9?1:0)}
  const moodHist={};
  for(let i=1;i<28;i++)moodHist[addDays(t,-i)]=[3,4,4,5,3,4,2,4,5,4][i%10];
  return {
    name:"Aarya",theme:"marigold",lang:"en",evening:false,xp:640,waterDate:t,
    habits:{water:5,gym:0,sleep:7.7,meditation:10,read:10,deepwork:120,skincareAM:1,skincarePM:0},
    streaks:{water:12,gym:8,sleep:21,meditation:6,read:14,deepwork:9,skincareAM:11,skincarePM:11},
    sleepHours:7.7,history:hist,celebrated:"",
    events:[
      {id:uid(),title:"Morning pages + coffee",date:t,time:"07:30",cat:"Personal"},
      {id:uid(),title:"Deep work — DayBloom build",date:t,time:"10:00",cat:"Work"},
      {id:uid(),title:"Gym — push day",date:t,time:"18:00",cat:"Health"},
      {id:uid(),title:"Call family",date:t,time:"20:30",cat:"Family"},
      {id:uid(),title:"Team standup",date:addDays(t,1),time:"09:30",cat:"Work"},
      {id:uid(),title:"Dentist check-up",date:addDays(t,2),time:"11:00",cat:"Health"},
      {id:uid(),title:"Study — DSA practice",date:addDays(t,3),time:"17:00",cat:"Study"},
      {id:uid(),title:"Movie night with Sachi",date:addDays(t,4),time:"20:00",cat:"Joy"},
      {id:uid(),title:"Weekly review",date:addDays(t,5),time:"10:00",cat:"Personal"},
    ],
    inbox:[
      {id:uid(),title:"Renew passport documents",done:false},
      {id:uid(),title:"Book train tickets",done:false},
      {id:uid(),title:"Water the plants",done:true},
      {id:uid(),title:"Reply to internship email",done:false},
    ],
    daily:{[t]:{top3:["Finish DayBloom dashboard","Gym — push day","Read 20 pages"],
      todos:[{id:uid(),title:"Drink 8 glasses of water",done:false},{id:uid(),title:"Inbox zero",done:true},{id:uid(),title:"Plan tomorrow",done:false}],
      notes:"",gratitude:["Good coffee","A calm morning",""],mood:4}},
    goals:[
      {id:uid(),title:"Save for a new laptop",area:"Money",icon:"💰",current:42000,target:80000,unit:"₹",next:"Move ₹5,000 on salary day",color:"#b9d69b"},
      {id:uid(),title:"Run a half marathon",area:"Health",icon:"🏃",current:14,target:21,unit:"km",next:"Long run Sunday, 16 km",color:"#f6c9a0"},
      {id:uid(),title:"Read 24 books this year",area:"Joy",icon:"📚",current:17,target:24,unit:"books",next:"Finish current book this week",color:"#f2dd9b"},
      {id:uid(),title:"Sleep before midnight",area:"Rest",icon:"🌙",current:5,target:7,unit:"nights/wk",next:"Phone away at 23:30",color:"#cfc3e8"},
      {id:uid(),title:"Learn Spanish basics",area:"Growth",icon:"🗣️",current:18,target:50,unit:"hours",next:"15 min lesson today",color:"#a9cdea"},
      {id:uid(),title:"Calmer, tidier home",area:"Family",icon:"🏡",current:3,target:6,unit:"rooms",next:"Desk reset this Sunday",color:"#f3c6c6"},
    ],
    journal:{[t]:{mood:4,text:"",good:["","",""]}},moodHist,
    books:[
      {id:uid(),title:"The Midnight Library",author:"Matt Haig",page:214,total:312,color:"#7d9b6a",icon:"🌌"},
      {id:uid(),title:"Atomic Habits",author:"James Clear",page:320,total:320,color:"#e8a94e",icon:"⚛️"},
      {id:uid(),title:"Deep Work",author:"Cal Newport",page:96,total:304,color:"#6b8fc4",icon:"🎯"},
      {id:uid(),title:"Ikigai",author:"Héctor García",page:0,total:208,color:"#d68a8a",icon:"🌸"},
    ],
    budget:30000,
    tx:[
      {id:uid(),label:"Kirana groceries",cat:"Groceries/Kirana",amount:-1240,date:t,method:"UPI"},
      {id:uid(),label:"Freelance payout",cat:"Income",amount:8500,date:addDays(t,-2),method:"Bank"},
      {id:uid(),label:"Chai with a friend",cat:"Chai",amount:-60,date:addDays(t,-1),method:"UPI"},
      {id:uid(),label:"Auto to college",cat:"Auto/Rickshaw",amount:-80,date:t,method:"UPI"},
      {id:uid(),label:"Mobile recharge",cat:"Recharge",amount:-399,date:addDays(t,-5),method:"UPI"},
      {id:uid(),label:"Mess fees",cat:"Mess/Hostel",amount:-2500,date:addDays(t,-3),method:"Bank"},
    ],
    vision:[
      {id:uid(),title:"Trip to the mountains",icon:"🏔️",next:"Save ₹2,000 this month",progress:45,color:"#dcecf7"},
      {id:uid(),title:"Strong, healthy body",icon:"💪",next:"4 gym sessions this week",progress:62,color:"#fdeeda"},
      {id:uid(),title:"Dream workspace",icon:"🖥️",next:"New chair shortlist",progress:30,color:"#e6f0da"},
      {id:uid(),title:"Read every night",icon:"🌙",next:"20 pages before bed",progress:70,color:"#efe9fa"},
    ],
    notes:[
      {id:uid(),title:"Welcome to DayBloom",template:"lined",body:"This is your calm home for habits, plans and ideas.\n\nTap a habit tile and watch it bloom. Pour a glass of water. Use quick capture at the top — try typing: spent 250 on groceries, or gym tomorrow 6pm.\n\nEverything you write is saved on this device."},
      {id:uid(),title:"Project ideas",template:"project",body:"Goal:\n\nNext steps:\n- \n- \n\nNotes:\n"},
      {id:uid(),title:"Meeting notes",template:"meeting",body:"Attendees:\n\nDecisions:\n- \n\nAction items:\n- "},
    ],
    reset:{went:"",wait:"",next:"",blocks:[{id:uid(),title:"Gym 1h",day:"Monday"},{id:uid(),title:"Own project 3h",day:"Saturday"},{id:uid(),title:"Rest 2h",day:"Sunday"}]},
  };
}
let S;
try{S=JSON.parse(localStorage.getItem("daybloom-v1"))||seed()}catch(e){S=seed()}
if(S.waterDate!==todayISO()){ /* new day: keep streaks, fresh habits */ 
  if(S.waterDate){S.history[S.waterDate]=doneCount()>=6?2:doneCount()>=3?1:0}
  S.habits={water:0,gym:0,sleep:S.sleepHours||0,meditation:0,read:0,deepwork:0,skincareAM:0,skincarePM:0};
  S.waterDate=todayISO();
}
function save(){try{localStorage.setItem("daybloom-v1",JSON.stringify(S))}catch(e){}}
function habitDef(id){return HABIT_DEFS.find(h=>h.id===id)}
function doneCount(){return HABIT_DEFS.filter(h=>(S.habits[h.id]||0)>=h.target).length}
function level(){return Math.floor(S.xp/200)+1}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}

/* ---------- fx: bubble pops, petals, sparks ---------- */
function bubblePop(x,y,n=9){
  if(reduced)return;const fx=$("#fx");
  for(let i=0;i<n;i++){const b=document.createElement("span");b.className="pop-bubble";
    const size=8+Math.random()*22;b.style.cssText=`left:${x}px;top:${y}px;width:${size}px;height:${size}px;--dx:${(Math.random()-.5)*130}px;--dy:${-30-Math.random()*90}px`;
    fx.appendChild(b);setTimeout(()=>b.remove(),800)}
}
function sparkle(x,y){if(reduced)return;const fx=$("#fx");
  ["✦","✿","✧","❀"].forEach((g,i)=>{const s=document.createElement("span");s.className="spark";s.textContent=g;
    s.style.cssText=`left:${x}px;top:${y}px;color:${["#e8a94e","#d68a8a","#7d9b6a","#6b8fc4"][i]};--dx:${(Math.random()-.5)*150}px;--dy:${-40-Math.random()*80}px`;
    fx.appendChild(s);setTimeout(()=>s.remove(),950)})}
function petalRain(){if(reduced)return;const fx=$("#fx");const cols=["#f3c6c6","#f6c9a0","#f2dd9b","#b9d69b","#cfc3e8"];
  for(let i=0;i<70;i++){const p=document.createElement("span");p.className="petal";const sz=9+Math.random()*13;
    p.style.cssText=`left:${Math.random()*100}vw;width:${sz}px;height:${sz}px;background:${cols[i%5]};animation-duration:${2.6+Math.random()*2.4}s;animation-delay:${Math.random()*.9}s;opacity:.95`;
    fx.appendChild(p);setTimeout(()=>p.remove(),6200)}}
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest("button,.habit,.glass,.mood-btn,.spine,.event,.month-cell,.nav-btn");
  if(b)bubblePop(e.clientX,e.clientY,b.classList.contains("habit")?13:7);
});

/* ---------- navigation shell ---------- */
let view="dashboard", calMode="week", calCursor=todayISO(), dailyDate=todayISO(), noteId=null, editingGoal=null;
const NAV=[
 ["dashboard","Home",'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>'],
 ["calendar","Calendar",'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
 ["daily","Day",'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>'],
 ["goals","Goals",'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>'],
 ["journal","Journal",'<path d="M5 3h14a1 1 0 0 1 1 1v17l-4-3-4 3-4-3-4 3V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6"/>'],
 ["library","Library",'<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/>'],
 ["money","Money",'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1.3" fill="currentColor"/>'],
 ["vision","Vision",'<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M3 17l5-4 4 3 4-4 5 5"/>'],
 ["notes","Notes",'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h7M9 17h7"/>'],
 ["reset","Reset",'<path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5"/>'],
 ["settings","Settings",'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1"/>'],
];
const THEMES={sage:["#7d9b6a","#a8c686"],peach:["#d98a4e","#f6c9a0"],sky:["#5b8fc4","#a9cdea"],lavender:["#8a76c4","#cfc3e8"],rose:["#c4708a","#f3c6c6"]};
function applyTheme(){const[a,b]=THEMES[S.theme]||THEMES.sage;
  document.documentElement.style.setProperty("--accent",a);document.documentElement.style.setProperty("--accent2",b);
  document.body.classList.toggle("evening",!!S.evening)}
/* Liquid Glass Expandable Sidebar (approved mockup 23 Dec; pattern inspired by
   21st.dev, rebuilt in DayBloom vanilla JS/CSS) */
let railExpanded=true;
try{railExpanded=localStorage.getItem("daybloom-rail")!=="collapsed"}catch(e){}
const NAV_GROUPS=[
  ["groupPlan",["dashboard","calendar","daily","goals"]],
  ["groupLife",["journal","library","money","vision","notes"]],
  ["groupGrow",["study","focus","reset","settings"]],
];
function navBtn(id){
  const item=NAV.find(n=>n[0]===id);if(!item)return "";
  const[,label,path]=item;
  return `<button class="nav-btn ${view===id?"active":""}" data-act="nav" data-view="${id}" data-label="${label.toLowerCase()}" title="${label}" aria-label="${label}" ${view===id?'aria-current="page"':""}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg><span>${label}</span></button>`;
}
function render(){
  applyTheme();
  const bestStreak=Math.max(0,...Object.values(S.streaks||{}));
  const xpPct=Math.round((S.xp%200)/200*100);
  const rail=`<aside class="rail glass-sidebar ${railExpanded?"expanded":"collapsed"}" aria-label="Primary">
    <div class="glass-head">
      <button class="logo" data-act="rail-toggle" title="${railExpanded?"Close":"Open"} sidebar"
        aria-label="${railExpanded?"Close":"Open"} sidebar" aria-expanded="${railExpanded}">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 82V50M50 50c0-16 11-25 27-25 0 16-11 25-27 25zm0 9c0-13-10-21-24-21 0 13 10 21 24 21z" stroke="#fff8ec" stroke-width="7" fill="none" stroke-linecap="round"/></svg></button>
      <span class="brand serif" aria-hidden="true">DayBloom</span>
      <button class="rail-chevron" data-act="rail-toggle" title="${railExpanded?"Close":"Open"} sidebar" aria-label="${railExpanded?"Close":"Open"} sidebar" aria-expanded="${railExpanded}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button>
    </div>
    <button class="quick-add" data-act="focus-capture" title="Quick capture" aria-label="Quick capture">
      <span class="qa-plus" aria-hidden="true">+</span><span class="qa-label">${t("quickCapture")}</span></button>
    <button class="rail-open-btn" data-act="rail-toggle" title="${railExpanded?"Close":"Open"} sidebar"
      aria-label="${railExpanded?"Close":"Open"} sidebar" aria-expanded="${railExpanded}">
      <span class="ro-open" aria-hidden="true">»&nbsp;${t("openSidebar")}</span><span class="ro-close" aria-hidden="true">«&nbsp;${t("closeSidebar")}</span></button>
    <label class="rail-search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>
      <input id="rail-search-input" type="search" placeholder="${t("searchNav")}" aria-label="${t("searchNav")}" autocomplete="off">
      <kbd aria-hidden="true">⌘K</kbd>
    </label>
    <nav class="rail-nav" aria-label="DayBloom sections">
      ${NAV_GROUPS.map(([g,ids])=>`<div class="nav-group" data-group="${g}">
        <div class="nav-group-label" aria-hidden="true">${t(g)}</div>
        ${ids.map(navBtn).join("")}
      </div>`).join("")}
      <div class="nav-empty" hidden>${t("searchEmpty")}</div>
    </nav>
    <button class="account-card" data-act="nav" data-view="goals" title="${S.xp} XP — ${t("goals")}" aria-label="${esc(S.name||"Aarya")}, Lv. ${level()} ${t("blooming")}, ${bestStreak} ${t("dayStreak")}">
      <span class="avatar" aria-hidden="true">${esc((S.name||"A").trim().charAt(0).toUpperCase()||"A")}</span>
      <span class="account-meta">
        <b class="account-name">${esc(S.name||"Aarya")}</b>
        <span class="account-level">Lv. ${level()} ${t("blooming")}</span>
        <span class="account-bar" aria-hidden="true"><i style="width:${xpPct}%"></i></span>
      </span>
      <span class="account-streak" aria-hidden="true"><span class="flame">🔥</span><b>${bestStreak}</b><small>${t("dayStreak")}</small></span>
      <span class="level-badge-mini" aria-hidden="true">Lv. ${level()}</span>
    </button>
  </aside>`;
  const capture=`<div class="topbar">
    <form class="capture" id="capture-form"><span aria-hidden="true">✿</span>
      <input id="capture-input" placeholder="Quick capture — try “spent 250 on groceries”, “gym tomorrow 6pm”, “read 10 pages”…" autocomplete="off">
      <button class="btn small" type="submit">Add</button></form>
    <button class="btn ghost" data-act="toggle-evening">${S.evening?"☀️ Morning":"🌙 Evening"}</button>
  </div>`;
  $("#app").innerHTML=rail+`<main>${capture}<div class="view" id="view">${VIEWS[view]()}</div></main>`;
  afterRender();
}
function go(v){view=v;render();window.scrollTo({top:0,behavior:reduced?"auto":"smooth"})}

/* ---------- shared bits ---------- */
function head(title,sub,extra=""){return `<div class="view-head"><div><h1>${title}</h1><p>${sub}</p></div><div>${extra}</div></div>`}
function greeting(){const h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
function bannerPhoto(){
  const h=new Date().getHours();
  if(S.evening) return (h>=20||h<5)?"public/realistic/banner-night.webp":"public/realistic/banner-evening.webp";
  return "public/realistic/banner-morning.webp";
}
function bannerScene(){
  return `<img class="scene banner-photo" src="${bannerPhoto()}" alt="" aria-hidden="true" fetchpriority="high">
  <div class="banner-shade" aria-hidden="true"></div>`;
}
function habitTile(h){
  const v=S.habits[h.id]||0,pct=clamp(v/h.target*100,0,100),done=v>=h.target;
  const plant=pct>=100?"🌸":pct>=60?"🌿":pct>=25?"🌱":"·";
  const label=h.unit==="done"?(done?"Done":"Not yet"):h.id==="sleep"?`${v}h`:`${v} / ${h.target}${h.unit==="min"?"m":h.unit==="pages"?" pages":""}`;
  return `<button class="habit ${done?"done":""}" data-act="habit" data-id="${h.id}" data-habit="${h.id}"
    style="background:color-mix(in srgb,${h.color} 34%,var(--card))" title="Tap to log ${esc(h.name)}">
    <span class="fill" style="height:${pct}%;background:${h.color}"></span>
    <span class="check">✓</span>
    <span class="top"><span class="ico">${h.icon}</span><span class="streak">🔥 ${S.streaks[h.id]||0}</span></span>
    <span class="name" style="display:block">${h.name}</span><span class="prog">${label}</span>
    <span class="plant" style="transform:scale(${.65+pct/160})">${plant}</span></button>`;
}
function waterGlass(big=true){
  const v=S.habits.water||0,pct=clamp(v/8*100,0,100);
  const bubbles=Array.from({length:14},(_,i)=>`<span class="bubble" style="left:${8+(i*37)%82}%;bottom:${4+(i*13)%30}%;width:${4+(i%4)*2.4}px;height:${4+(i%4)*2.4}px;animation-duration:${2.2+(i%5)*.55}s;animation-delay:${-(i*.37)}s"></span>`).join("");
  return `<div class="glass" id="water-glass" data-act="water-add" role="button" tabindex="0" title="Tap to pour a glass" aria-label="Add a glass of water">
    <div class="vessel"><div class="water" style="height:${pct}%">${bubbles}</div>
    <span class="ice" style="left:22%;top:${clamp(88-pct,8,80)}%"></span>
    <span class="ice" style="left:56%;top:${clamp(96-pct,14,86)}%;animation-delay:-1.4s"></span></div></div>`;
}
function orchardSVG(){
  const fruits=clamp(doneCount()*2+Math.floor(level()/2),0,18);
  const pos=[[50,35],[33,44],[67,44],[41,27],[60,27],[26,56],[74,56],[50,51],[37,61],[64,61],[50,19],[29,33],[71,33],[44,40],[57,39],[34,71],[67,71],[50,67]];
  return `<div class="orchard-photo" role="img" aria-label="Your orchard with ${fruits} fruits ripe">
    <img src="public/realistic/orchard.webp" alt="" aria-hidden="true" loading="lazy">
    ${pos.slice(0,fruits).map((p,i)=>`<span class="fruit-dot" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${i*70}ms"></span>`).join("")}
  </div>`;
}
function consistencyHeat(){
  const cells=[];const t=todayISO();
  for(let i=83;i>=0;i--){const d=addDays(t,-i);
    const v=d===t?(doneCount()>=6?2:doneCount()>=3?1:0):(S.history[d]??0);
    cells.push(`<i title="${fmtDate(d)}" style="background:${v===2?"#7d9b6a":v===1?"#c4dda6":"var(--line)"}"></i>`)}
  return `<div class="heat">${cells.join("")}</div>`;
}
function lifeBalance(){
  const h=id=>clamp((S.habits[id]||0)/habitDef(id).target,0,1);
  const spent=S.tx.filter(x=>x.amount<0).reduce((a,x)=>a-x.amount,0);
  const rows=[["Health",(h("gym")+h("water")+h("sleep"))/3,"#a8c686"],["Family",.65,"#f3c6c6"],
    ["Work",h("deepwork"),"#a9cdea"],["Money",clamp(1-spent/Math.max(S.budget,1),0,1),"#f2dd9b"],
    ["Joy",(h("read")+h("meditation"))/2,"#cfc3e8"],["Rest",h("sleep"),"#b9cdea"]];
  return rows.map(([n,v,c])=>`<div class="balance-row"><span>${n}</span>
    <span class="bar"><i style="width:${Math.round(v*100)}%;background:${c}"></i></span><span>${Math.round(v*100)}%</span></div>`).join("");
}
let breathe={on:false,cycles:0,timer:null,phase:"ready"};
function viewDashboard(){
  const done=doneCount(),total=HABIT_DEFS.length,book=S.books.find(b=>b.page<b.total)||S.books[0];
  return `
  <section class="banner">${bannerScene()}
    <div class="day-toggle"><button data-act="set-evening" data-v="0" class="${S.evening?"":"active"}" title="Morning" aria-label="Morning mode">☀️</button>
    <button data-act="set-evening" data-v="1" class="${S.evening?"active":""}" title="Evening" aria-label="Evening mode">🌙</button></div>
    <div class="inner"><div class="kicker">✿ ${DAYS[new Date().getDay()]} vibes</div>
      <h1>${greeting()}, ${esc(S.name)}</h1><div class="date">📅 ${fmtDate(todayISO())}</div>
      <div class="bloom-pill">🪷 <b>${done} of ${total} blooming today</b> · ${S.xp} XP · Level ${level()}
        <div class="bar"><i style="width:${done/total*100}%"></i></div></div>
    </div></section>
  <div class="dash-top">
    <section class="card"><div class="card-head"><div><h2>Habits 🌿</h2><div class="sub">Small steps, blooming daily — tap a tile to log</div></div>
      <button class="btn ghost small" data-act="nav" data-view="daily" style="white-space:nowrap;flex-shrink:0">Today's page →</button></div>
      <div class="habit-grid">${HABIT_DEFS.map(habitTile).join("")}</div></section>
    <section class="card water-card"><div class="card-head"><h2>Drink water 💧</h2>
      <button class="icon-btn" data-act="water-minus" title="Remove a glass" aria-label="Remove a glass">−</button></div>
      <div class="glass-wrap">${waterGlass()}</div>
      <div class="water-count">${S.habits.water||0} <small>of 8</small></div><div class="sub">glasses</div>
      <div class="water-dots">${Array.from({length:8},(_,i)=>`<i class="${i<(S.habits.water||0)?"on":""}"></i>`).join("")}</div>
      <button class="btn" data-act="water-add">+ Add a glass</button></section>
  </div>
  <div class="dash-row">
    <section class="card mini hoverable"><div class="card-head"><div><h2>Library</h2><div class="sub">Currently reading</div></div>
      <button class="icon-btn" data-act="nav" data-view="library" aria-label="Open Library">→</button></div>
      <div class="art"><div class="shelf">${S.books.map((b,i)=>`<span class="spine" data-act="nav" data-view="library" title="${esc(b.title)}"
        style="height:${62+(i*9)%22}%;background:${b.color}"></span>`).join("")}</div></div>
      ${book?`<b class="book-title" title="${esc(book.title)}">${esc(book.title)}</b><div class="sub book-sub">${esc(book.author)} · ${book.page} of ${book.total} pages</div>
      <div class="bar" style="margin:8px 0"><i style="width:${book.total?book.page/book.total*100:0}%"></i></div>
      <button class="btn ghost small" data-act="log-pages" data-id="${book.id}">+10 pages</button>`:""}</section>
    <section class="card mini hoverable"><div class="card-head"><div><h2>Sleep</h2><div class="sub">Drag the moon</div></div><span>🌙</span></div>
      <div class="art"><div class="moon-track" id="moon-track">
        ${Array.from({length:9},(_,i)=>`<span class="star" style="left:${6+i*11}%;top:${8+(i*23)%38}%;animation-delay:${-i*.4}s">✦</span>`).join("")}
        <div class="moon" id="moon" style="left:${clamp((S.sleepHours-4)/6*100,0,86)}%;top:${44-clamp((S.sleepHours-4)/6,0,1)*36}px">🌙</div></div></div>
      <div class="water-count" id="sleep-label">${Math.floor(S.sleepHours)}h ${pad(Math.round(S.sleepHours%1*60))}m</div>
      <div class="sub">Goal 8h${S.sleepHours>=8?" · reached 🎉":` · ${(8-S.sleepHours).toFixed(1)}h to go`}</div><div class="bar" style="margin-top:8px"><i style="width:${clamp(S.sleepHours/8*100,0,100)}%;background:linear-gradient(90deg,#cfc3e8,#8a76c4)"></i></div></section>
    <section class="card mini hoverable"><div class="card-head"><div><h2>Breathe</h2><div class="sub">4s in · 6s out</div></div></div>
      <div class="art"><div class="breathe-circle" id="breathe-circle">🌱</div></div>
      <div class="sub" id="breathe-label" style="text-align:center;margin-bottom:10px">${breathe.on?breathe.phase:"One calm minute"}</div>
      <button class="btn" data-act="breathe" style="align-self:center">${breathe.on?"■ Stop":"▶ Begin"}</button></section>
    <section class="card mini hoverable"><div class="card-head"><div><h2>Life balance</h2><div class="sub">This week</div></div><span>🌿</span></div>
      <div class="balance-list">${lifeBalance()}</div></section>
    <section class="card mini hoverable"><div class="card-head"><div><h2>Consistency</h2><div class="sub">Last 12 weeks</div></div></div>
      <div class="heat-wrap">${consistencyHeat()}</div>
      <div class="sub mini-foot-note">🔥 ${localStats().consistencyPct}% active · ${localStats().bestStreak}d best</div></section>
    <section class="card mini hoverable"><div class="card-head"><div><h2>Orchard</h2><div class="sub">${clamp(doneCount()*2+Math.floor(level()/2),0,18)} fruits ripe</div></div>
      <button class="icon-btn" data-act="nav" data-view="goals" aria-label="Open Goals">→</button></div>
      <div class="art orchard-art">${orchardSVG()}</div>
      <div class="sub mini-foot-note">🌸 ${done}/${total} habits · Lv ${level()}</div></section>
  </div>`;
}

/* ---------- calendar + daily ---------- */
function eventsOn(d){return S.events.filter(e=>e.date===d).sort((a,b)=>a.time.localeCompare(b.time))}
function evChip(e){return `<div class="event" data-act="del-event" data-id="${e.id}" title="Tap to delete"
  style="background:color-mix(in srgb,${CAT_COLORS[e.cat]||"#f2dd9b"} 55%,var(--card))"><small>${e.time} · ${esc(e.cat)}</small>${esc(e.title)}</div>`}
function mondayOf(s){const d=parseISO(s);const off=(d.getDay()+6)%7;d.setDate(d.getDate()-off);return iso(d)}
function viewCalendar(){
  const cur=parseISO(calCursor);
  let body="";
  if(calMode==="week"){const mon=mondayOf(calCursor);
    body=`<div class="week-grid">${Array.from({length:7},(_,i)=>{const d=addDays(mon,i),dt=parseISO(d),evs=eventsOn(d);
      const last=evs[evs.length-1];
      const foot=evs.length?`${evs.length} event${evs.length>1?"s":""} · free after ${last.time}`:"No events · all day free";
      return `<div class="day-col ${d===todayISO()?"today":""}"><h4><button data-act="open-day" data-date="${d}" style="font:inherit;font-weight:900;padding:0">${DAYS[dt.getDay()].slice(0,3)} ${dt.getDate()}<small>${MONTHS[dt.getMonth()]}</small></button></h4>
      ${festivalsOn(d).map(f=>`<div class="fest-chip" title="Indian festival${f[3]?" (tentative, lunar)":""}">${f[2]} ${esc(f[1])}${f[3]?" ~":""}</div>`).join("")}
      ${evs.length?evs.map(evChip).join("")+`<button class="btn ghost small day-add" data-act="quick-event" data-date="${d}">+ Add</button>`
        :`<div class="day-empty"><span class="day-empty-ico">🌱</span><span>Open day 🌤️</span>
          <button class="btn ghost small" data-act="quick-event" data-date="${d}">+ Add</button></div>`}
      <div class="day-foot">${foot}</div></div>`}).join("")}</div>`;
  }else if(calMode==="month"){
    const first=new Date(cur.getFullYear(),cur.getMonth(),1),start=mondayOf(iso(first));
    body=`<div class="month-grid">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<div class="sub" style="text-align:center">${d}</div>`).join("")}
    ${Array.from({length:Math.ceil(((first.getDay()+6)%7+new Date(cur.getFullYear(),cur.getMonth()+1,0).getDate())/7)*7},(_,i)=>{const d=addDays(start,i),dt=parseISO(d),evs=eventsOn(d);
      return `<button class="month-cell ${dt.getMonth()!==cur.getMonth()?"other":""} ${d===todayISO()?"today":""}" data-act="open-day" data-date="${d}">
      <span class="dnum">${dt.getDate()}</span>
      ${festivalsOn(d).map(f=>`<span class="fest-chip">${f[2]} ${esc(f[1])}${f[3]?" ~":""}</span>`).join("")}
      ${evs.slice(0,3).map(e=>`<span class="dot-ev" style="background:color-mix(in srgb,${CAT_COLORS[e.cat]||"#f2dd9b"} 60%,var(--card))">${e.time} ${esc(e.title)}</span>`).join("")}
      ${evs.length>3?`<span class="sub">+${evs.length-3} more</span>`:""}</button>`}).join("")}</div>`;
  }else if(calMode==="year"){
    body=`<div class="year-grid">${MONTHS.map((m,mi)=>{const first=new Date(cur.getFullYear(),mi,1);
      const lead=(first.getDay()+6)%7,days=new Date(cur.getFullYear(),mi+1,0).getDate();
      return `<section class="card mini-month hoverable"><h3 data-act="open-month" data-month="${mi}">${m}</h3>
      <div class="mini-days">${["M","T","W","T","F","S","S"].map(x=>`<span>${x}</span>`).join("")}
      ${Array.from({length:lead},()=>"<span></span>").join("")}
      ${Array.from({length:days},(_,i)=>{const d=iso(new Date(cur.getFullYear(),mi,i+1));
        return `<button class="${d===todayISO()?"today":""} ${eventsOn(d).length?"has":""} ${festivalsOn(d).length?"fest":""}" title="${festivalsOn(d).map(f=>esc(f[1])).join(", ")}" data-act="open-day" data-date="${d}">${i+1}</button>`}).join("")}
      </div></section>`}).join("")}</div>`;
  }else{ // day — collapse consecutive empty hours into one slim free row
    const rows=[];let freeFrom=null;
    for(let hr=6;hr<=21;hr++){
      const evs=eventsOn(calCursor).filter(e=>parseInt(e.time)===hr);
      if(evs.length){
        if(freeFrom!==null){rows.push(`<div class="hour-row free-row"><span class="hr">${pad(freeFrom)}:00</span><span class="sub">🌤️ free until ${pad(hr)}:00</span></div>`);freeFrom=null}
        rows.push(`<div class="hour-row"><span class="hr">${pad(hr)}:00</span><div>${evs.map(evChip).join("")}</div></div>`);
      }else if(freeFrom===null)freeFrom=hr;
    }
    if(freeFrom!==null)rows.push(`<div class="hour-row free-row"><span class="hr">${pad(freeFrom)}:00</span><span class="sub">🌙 free for the rest of the day</span></div>`);
    body=`<div>${rows.join("")}</div>`;
  }
  const weekEvents=S.events.filter(e=>e.date>=mondayOf(todayISO())&&e.date<=addDays(mondayOf(todayISO()),6));
  return head("Calendar 📅",fmtDate(calCursor),`
    <div class="tabs">${["day","week","month","year"].map(m=>`<button class="${calMode===m?"active":""}" data-act="cal-mode" data-mode="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join("")}</div>`)
  +`<div class="topbar"><button class="icon-btn" data-act="cal-shift" data-n="-1" aria-label="Previous period">‹</button>
     <button class="btn ghost small" data-act="cal-today">Today</button>
     <button class="icon-btn" data-act="cal-shift" data-n="1" aria-label="Next period">›</button>
     <span class="chip">${MONTHS[cur.getMonth()]} ${cur.getFullYear()}</span></div>
  <div class="cal-layout cal-${calMode}"><div class="grid"><section class="card cal-card">${body}</section>
    <div class="cal-under"><!--fest-slot-->
    <section class="card"><h2>This week</h2><div class="sub" style="margin:8px 0">${weekEvents.length} events planned</div>
      ${Object.keys(CAT_COLORS).map(c=>{const n=weekEvents.filter(e=>e.cat===c).length;if(!n)return"";
        return `<div class="balance-row"><span>${c}</span><span class="bar"><i style="width:${n/Math.max(weekEvents.length,1)*100}%;background:${CAT_COLORS[c]}"></i></span><span>${n}</span></div>`}).join("")||'<div class="empty">Nothing planned yet 🌤️</div>'}
    </section></div></div>
  <div class="grid">
    <section class="card"><h2>Add event</h2><form id="event-form" class="grid" style="gap:10px;margin-top:12px">
      <div><label>Title</label><input name="title" required placeholder="Gym, meeting, birthday…"></div>
      <div class="form-row"><div><label>Date</label><input name="date" type="date" value="${calCursor}" required></div>
      <div><label>Time</label><input name="time" type="time" value="10:00" required></div></div>
      <div><label>Category</label><select name="cat">${Object.keys(CAT_COLORS).map(c=>`<option>${c}</option>`).join("")}</select></div>
      <button class="btn" type="submit">+ Add to calendar</button></form></section>
    <section class="card"><div class="card-head"><div><h2>Inbox 📥</h2><div class="sub">Unscheduled tasks</div></div></div>
      <div>${S.inbox.map(t=>`<div class="task-item ${t.done?"done":""}">
        <button class="checkbox ${t.done?"on":""}" data-act="inbox-toggle" data-id="${t.id}">${t.done?"✓":""}</button>
        <span class="grow">${esc(t.title)}</span>
        <button class="icon-btn" data-act="inbox-schedule" data-id="${t.id}" title="Schedule today">📅</button>
        <button class="icon-btn" data-act="inbox-del" data-id="${t.id}" title="Delete">×</button></div>`).join("")||'<div class="empty">Inbox zero 🎉</div>'}</div>
      <form id="inbox-form" class="form-row" style="margin-top:10px"><div><input name="title" placeholder="Add a task…" required></div>
      <button class="btn small" type="submit">Add</button></form></section>
  </div></div>`;
}
function dailyEntry(d){
  if(!S.daily[d])S.daily[d]={top3:["","",""],todos:[],notes:"",gratitude:["","",""],mood:0};
  return S.daily[d];
}
const MOODS=["","😣","😐","🙂","😊","🤩"];
function viewDaily(){
  const d=dailyDate,e=dailyEntry(d),evs=eventsOn(d);
  return head("Daily page ☀️",fmtDate(d),`
    <div style="display:flex;gap:8px"><button class="icon-btn" data-act="day-shift" data-n="-1">‹</button>
    <button class="btn ghost small" data-act="day-today">Today</button>
    <button class="icon-btn" data-act="day-shift" data-n="1">›</button></div>`)
  +`<div class="cols-2">
    <div class="grid">
      <section class="card"><h2>Top 3 today ⭐</h2><div class="grid" style="gap:10px;margin-top:12px">
        ${e.top3.map((t,i)=>`<input data-daily="top3" data-i="${i}" value="${esc(t)}" placeholder="Priority ${i+1}">`).join("")}</div></section>
      <section class="card"><h2>Schedule 🕐</h2><div style="margin-top:8px">
        ${evs.map(evChip).join("")||'<div class="empty">Nothing scheduled — an open day 🌤️</div>'}</div>
        <form id="event-form" class="form-row" style="margin-top:10px">
          <div style="flex:2"><input name="title" placeholder="Add to schedule…" required></div>
          <div><input name="time" type="time" value="10:00" required></div>
          <input type="hidden" name="date" value="${d}"><input type="hidden" name="cat" value="Personal">
          <button class="btn small" type="submit">Add</button></form></section>
      <section class="card"><h2>Habits & water</h2>
        <div class="habit-grid" style="grid-template-columns:repeat(2,1fr);margin-top:12px">${HABIT_DEFS.slice(0,4).map(habitTile).join("")}</div>
        <div style="display:flex;gap:10px;align-items:center;margin-top:14px"><button class="btn" data-act="water-add">💧 + Glass (${S.habits.water||0}/8)</button>
        <button class="btn ghost" data-act="nav" data-view="dashboard">All habits →</button></div></section>
    </div>
    <div class="grid">
      <section class="card"><h2>To-do ✓</h2><div style="margin-top:6px">
        ${e.todos.map(t=>`<div class="task-item ${t.done?"done":""}">
          <button class="checkbox ${t.done?"on":""}" data-act="todo-toggle" data-id="${t.id}">${t.done?"✓":""}</button>
          <span class="grow">${esc(t.title)}</span>
          <button class="icon-btn" data-act="todo-del" data-id="${t.id}">×</button></div>`).join("")||'<div class="empty">No to-dos yet</div>'}</div>
        <form id="todo-form" class="form-row" style="margin-top:10px"><div><input name="title" placeholder="Add a to-do…" required></div>
        <button class="btn small" type="submit">Add</button></form></section>
      <section class="card"><h2>Mood</h2><div class="mood-row" style="margin-top:12px">
        ${[1,2,3,4,5].map(m=>`<button class="mood-btn ${e.mood===m?"sel":""}" data-act="daily-mood" data-m="${m}">${MOODS[m]}</button>`).join("")}</div></section>
      <section class="card"><h2>Gratitude 🙏</h2><div class="grid" style="gap:10px;margin-top:12px">
        ${e.gratitude.map((g,i)=>`<input data-daily="gratitude" data-i="${i}" value="${esc(g)}" placeholder="Good thing ${i+1}">`).join("")}</div></section>
      <section class="card"><h2>Notes 📝</h2>
        <textarea data-daily="notes" rows="6" placeholder="Brain dump, ideas, anything…" style="margin-top:12px">${esc(e.notes)}</textarea></section>
    </div></div>`;
}

/* ---------- goals / journal / library / money / vision ---------- */
function ring(pct,color){const c=2*Math.PI*30;
  return `<svg class="ring" viewBox="0 0 74 74"><circle cx="37" cy="37" r="30" fill="none" stroke="var(--line)" stroke-width="8"/>
  <circle cx="37" cy="37" r="30" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
   stroke-dasharray="${c}" stroke-dashoffset="${c*(1-clamp(pct,0,1))}" transform="rotate(-90 37 37)"/>
  <text x="37" y="42" text-anchor="middle" font-weight="900" fill="var(--ink)" font-size="15">${Math.round(pct*100)}%</text></svg>`}
function viewGoals(){
  const avg=S.goals.length?S.goals.reduce((a,g)=>a+clamp(g.current/g.target,0,1),0)/S.goals.length:0;
  const g=editingGoal?S.goals.find(x=>x.id===editingGoal):null;
  return head("Goals 🎯","Life-area goals with a gentle next step",`<span class="chip">${S.goals.filter(x=>x.current>=x.target).length} done · ${S.goals.length} total</span>`)
  +`<section class="card" style="margin-bottom:16px"><div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">
      ${ring(avg,"#7d9b6a")}<div style="flex:1;min-width:220px"><h2>Overall progress</h2>
      <div class="sub" style="margin:6px 0 10px">Every small step moves the path 🌿</div>
      <div class="bar"><i style="width:${avg*100}%"></i></div></div>
      <div class="chip">⭐ ${S.xp} XP</div><div class="chip">🌱 Level ${level()}</div></div></section>
  <div class="cols-3">${S.goals.map(x=>{const pct=clamp(x.current/x.target,0,1);return `
    <section class="card goal-card hoverable" style="--gc:${x.color}">
      <div style="display:flex;gap:14px;align-items:center">${ring(pct,x.color)}
        <div><div class="chip">${x.icon} ${esc(x.area)}</div><h2 style="margin-top:7px">${esc(x.title)}</h2>
        <div class="sub">${x.unit==="₹"?money(x.current)+" of "+money(x.target):`${x.current} of ${x.target} ${esc(x.unit)}`}</div></div></div>
      <p style="font-weight:700;margin:14px 0">➡️ ${esc(x.next)}</p>
      <input type="range" min="0" max="${x.target}" step="${x.target>200?500:1}" value="${x.current}" data-goal-range="${x.id}" aria-label="Progress for ${esc(x.title)}">
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button class="btn small" data-act="goal-step" data-id="${x.id}">+ Step</button>
        <button class="btn ghost small" data-act="goal-edit" data-id="${x.id}">Edit</button>
        <button class="btn ghost small" data-act="goal-del" data-id="${x.id}">Delete</button></div>
    </section>`}).join("")}</div>
  <section class="card" style="margin-top:16px"><h2>${g?"Edit goal":"Add a goal"}</h2>
    <form id="goal-form" class="grid" style="gap:12px;margin-top:14px">
      <div class="form-row"><div style="flex:2"><label>Title</label><input name="title" required value="${g?esc(g.title):""}" placeholder="Run 10k, save for a trip…"></div>
      <div><label>Area</label><select name="area">${["Health","Money","Work","Family","Joy","Rest","Growth"].map(a=>`<option ${g&&g.area===a?"selected":""}>${a}</option>`).join("")}</select></div>
      <div><label>Icon</label><input name="icon" value="${g?esc(g.icon):"🌿"}" maxlength="4"></div></div>
      <div class="form-row"><div><label>Current</label><input name="current" type="number" step="any" value="${g?g.current:0}"></div>
      <div><label>Target</label><input name="target" type="number" step="any" value="${g?g.target:10}" required></div>
      <div><label>Unit</label><input name="unit" value="${g?esc(g.unit):"steps"}"></div>
      <div style="flex:2"><label>Next step</label><input name="next" value="${g?esc(g.next):""}" placeholder="The very next small action"></div></div>
      <div style="display:flex;gap:10px"><button class="btn" type="submit">${g?"Save goal":"🌱 Plant this goal"}</button>
      ${g?'<button class="btn ghost" type="button" data-act="goal-cancel">Cancel</button>':""}</div>
    </form></section>`;
}
function viewJournal(){
  const t=todayISO();if(!S.journal[t])S.journal[t]={mood:0,text:"",good:["","",""]};
  const j=S.journal[t],now=new Date(),y=now.getFullYear(),m=now.getMonth();
  const days=new Date(y,m+1,0).getDate(),lead=(new Date(y,m,1).getDay()+6)%7;
  return head("Journal 📔","Mood, diary and three good things")
  +`<div class="cols-2"><div class="grid">
    <section class="card"><h2>How does today feel?</h2><div class="mood-row" style="margin-top:14px">
      ${[1,2,3,4,5].map(x=>`<button class="mood-btn ${j.mood===x?"sel":""}" data-act="journal-mood" data-m="${x}">${MOODS[x]}</button>`).join("")}</div>
      <textarea id="journal-text" rows="9" placeholder="Dear diary…" style="margin-top:16px">${esc(j.text)}</textarea>
      <div class="sub" style="margin-top:8px">🔒 Saved only in your planner data.</div></section>
  </div>
  <div class="grid"><section class="card"><h2>${MONTHS[m]} mood garden</h2><div class="sub" style="margin-bottom:12px">A face for every day you checked in</div>
    <div class="mood-month">${["M","T","W","T","F","S","S"].map(x=>`<span class="sub">${x}</span>`).join("")}
    ${Array.from({length:lead},()=>"<span></span>").join("")}
    ${Array.from({length:days},(_,i)=>{const d=iso(new Date(y,m,i+1));
      const mood=d===t?j.mood:(S.moodHist[d]||0);
      return `<span class="cell" title="${fmtDate(d)}">${mood?MOODS[mood]:"·"}<br><small>${i+1}</small></span>`}).join("")}
    </div></section>
    <section class="card"><h2>Three good things ✨</h2><div class="grid" style="gap:10px;margin-top:12px">
      ${j.good.map((g,i)=>`<input data-good="${i}" value="${esc(g)}" placeholder="Good thing ${i+1}">`).join("")}</div></section></div></div>`;
}
function viewLibrary(){
  const read=S.books.filter(b=>b.page>=b.total).length;
  return head("Library 📚",`${read} finished · ${S.books.length} on the shelf`)
  +`<section class="card shelf-card" style="margin-bottom:16px"><div class="art shelf-art">
      <div class="shelf shelf-big">${S.books.map((b,i)=>`<span class="spine" title="${esc(b.title)}" style="height:${104+(i*23)%52}px;background:${b.color}"><i>${esc(b.icon||"📖")}</i></span>`).join("")||'<span class="sub">Your shelf is empty — add a book below 🌱</span>'}</div></div>
      <div class="shelf-stats"><span>📚 <b>${S.books.length}</b> on the shelf</span><span>🎉 <b>${read}</b> finished</span>
      <span>📖 <b>${S.books.reduce((a,b)=>a+b.page,0)}</b> pages read</span>
      <span>🌱 <b>${S.books.filter(b=>b.page>0&&b.page<b.total).length}</b> in progress</span></div></section>
  <div class="cols-2"><section class="card"><h2>Your books</h2>
    ${S.books.map(b=>`<div class="book-row"><div class="book-cover" style="background:${b.color}">${b.icon||"📖"}</div>
      <div style="flex:1;min-width:0"><b>${esc(b.title)}</b><div class="sub">${esc(b.author)} · ${b.page} of ${b.total} pages ${b.page>=b.total?"· finished 🎉":""}</div>
      <div class="bar" style="margin-top:7px"><i style="width:${b.total?clamp(b.page/b.total*100,0,100):0}%"></i></div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn ghost small" data-act="log-pages" data-id="${b.id}">+10 pages</button>
      <button class="icon-btn" data-act="book-del" data-id="${b.id}" title="Remove">×</button></div></div>`).join("")||'<div class="empty">No books yet</div>'}
    </section>
  <section class="card"><h2>Add a book</h2><form id="book-form" class="grid" style="gap:12px;margin-top:14px">
    <div><label>Title</label><input name="title" required placeholder="Book title"></div>
    <div><label>Author</label><input name="author" placeholder="Author"></div>
    <div class="form-row"><div><label>Total pages</label><input name="total" type="number" value="300" min="1"></div>
    <div><label>Current page</label><input name="page" type="number" value="0" min="0"></div>
    <div><label>Icon</label><input name="icon" value="📖" maxlength="4"></div></div>
    <button class="btn" type="submit">📚 Add to shelf</button></form></section></div>`;
}
function viewMoney(){
  const month=todayISO().slice(0,7);
  const monthTx=S.tx.filter(x=>(x.date||"").startsWith(month));
  const spent=monthTx.filter(x=>x.amount<0).reduce((a,x)=>a-x.amount,0);
  const income=monthTx.filter(x=>x.amount>0).reduce((a,x)=>a+x.amount,0);
  const remaining=S.budget+income-spent;
  const cats={};monthTx.filter(x=>x.amount<0).forEach(x=>cats[x.cat]=(cats[x.cat]||0)-x.amount);
  const maxCat=Math.max(1,...Object.values(cats));
  return head("Money 💰","A gentle look at the month")
  +`<div class="cols-2"><div class="grid">
    <section class="card"><div class="sub">Remaining this month</div>
      <div class="money-big">${money(remaining)}</div>
      <div class="sub" style="margin:8px 0">Budget ${money(S.budget)} · income ${money(income)} · spent ${money(spent)}</div>
      <div class="bar"><i style="width:${clamp(remaining/Math.max(S.budget+income,1)*100,0,100)}%"></i></div>
      <form id="budget-form" class="form-row" style="margin-top:16px"><div><label>Monthly budget (₹)</label>
        <input name="budget" type="number" value="${S.budget}" min="0"></div>
        <button class="btn ghost small" type="submit">Set</button></form></section>
    <section class="card"><h2>Where it went</h2><div style="margin-top:10px">
      ${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`
        <div class="balance-row" style="grid-template-columns:110px 1fr 74px"><span>${esc(c)}</span>
        <span class="bar"><i style="width:${v/maxCat*100}%;background:linear-gradient(90deg,#f6c9a0,#e8a94e)"></i></span><span>${money(v)}</span></div>`).join("")||'<div class="empty">No spending yet</div>'}
      </div></section></div>
  <section class="card"><h2>Add money in / out</h2><form id="tx-form" class="grid" style="gap:12px;margin-top:14px">
      <div><label>What</label><input name="label" required placeholder="Groceries, salary, cinema…"></div>
      <div class="form-row"><div><label>Amount (₹)</label><input name="amount" type="number" min="1" required placeholder="250"></div>
      <div><label>Type</label><select name="type"><option value="-1">Spent</option><option value="1">Received</option></select></div>
      <div><label>Category</label><select name="cat">${["Chai","Auto/Rickshaw","Recharge","Mess/Hostel","Groceries/Kirana","College fees","Books","Travel","Food & Drink","Bills","Joy","Health","Income","Other"].map(c=>`<option>${c}</option>`).join("")}</select></div>
      <div><label>Paid via</label><select name="method">${["UPI","Cash","Card","Bank"].map(c=>`<option>${c}</option>`).join("")}</select></div></div>
      <button class="btn" type="submit">+ Add</button></form>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        ${[["☕ Chai",20,"Chai"],["🛺 Auto",80,"Auto/Rickshaw"],["📱 Recharge",239,"Recharge"],["🛒 Kirana",500,"Groceries/Kirana"],["🍛 Mess",100,"Mess/Hostel"],["📚 Books",350,"Books"],["🚌 Travel",100,"Travel"],["🎓 College fees",1000,"College fees"]]
          .map(([l,a,c])=>`<button class="chip" data-act="tx-chip" data-label="${l.slice(2)}" data-amount="${a}" data-cat="${c}">${l} ${money(a)}</button>`).join("")}
      </div></section></div>
  <section class="card" style="margin-top:16px"><h2>Recent</h2><div class="tx-grid">
      ${[...S.tx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12).map(x=>`
        <div class="tx-row"><div><b>${esc(x.label)}</b><div class="sub">${esc(x.cat)} · ${esc(x.method||"UPI")} · ${fmtDate(x.date)}</div></div>
        <b style="color:${x.amount<0?"#c25e5e":"var(--accent)"}">${x.amount<0?"−":"+"}${money(Math.abs(x.amount))}</b>
        <button class="icon-btn" data-act="tx-del" data-id="${x.id}">×</button></div>`).join("")||'<div class="empty">Nothing yet</div>'}
    </div></section>`;
}
function viewVision(){
  return head("Vision board 🌈","Dreams with a next step attached")
  +`<div class="cols-3">${S.vision.map(v=>`
    <section class="card vision-card hoverable" style="background:linear-gradient(160deg,${v.color},var(--card) 78%)">
      <div class="emoji">${v.icon}</div><h2>${esc(v.title)}</h2>
      <div style="font-weight:700">➡️ ${esc(v.next)}</div>
      <div class="bar"><i style="width:${v.progress}%"></i></div><div class="sub">${v.progress}% there</div>
      <input type="range" min="0" max="100" value="${v.progress}" data-vision-range="${v.id}" aria-label="Progress">
      <div><button class="btn ghost small" data-act="vision-del" data-id="${v.id}">Remove</button></div>
    </section>`).join("")}
  <section class="card vision-add"><h2>Add a dream</h2>
    <form id="vision-form" class="form-row" style="margin-top:14px">
      <div style="flex:2"><label>Dream</label><input name="title" required placeholder="Travel, home, skill…"></div>
      <div style="flex:2"><label>Next step</label><input name="next" placeholder="One small step"></div>
      <div><label>Icon</label><input name="icon" value="✨" maxlength="4"></div>
      <button class="btn" type="submit">✨ Pin it</button></form></section></div>`;
}

/* ---------- notes / reset / settings ---------- */
const TEMPLATES={lined:"Lined",grid:"Dot grid",cornell:"Cornell",meeting:"Meeting",project:"Project"};
function viewNotes(){
  if(!noteId||!S.notes.find(n=>n.id===noteId))noteId=S.notes[0]?.id;
  const n=S.notes.find(x=>x.id===noteId);
  return head("Notes 📝","Templates that save as you type")
  +`<div style="display:grid;grid-template-columns:280px 1fr;gap:16px;align-items:start" class="notes-layout">
    <section class="card"><h2>New note</h2><div style="display:flex;gap:7px;flex-wrap:wrap;margin:12px 0">
      ${Object.entries(TEMPLATES).map(([k,v])=>`<button class="chip" data-act="note-new" data-template="${k}">+ ${v}</button>`).join("")}</div>
      <div class="note-list">${S.notes.map(x=>`<button class="${x.id===noteId?"active":""}" data-act="note-open" data-id="${x.id}">
        ${esc(x.title)}<br><small class="sub">${TEMPLATES[x.template]||x.template}</small></button>`).join("")||'<div class="empty">No notes</div>'}</div></section>
    ${n?`<section class="card"><div class="form-row"><div style="flex:3"><input id="note-title" value="${esc(n.title)}" style="font-family:Fraunces,serif;font-size:1.3rem;font-weight:600"></div>
      <span class="chip">${TEMPLATES[n.template]||n.template}</span>
      <button class="btn ghost small" data-act="note-del" data-id="${n.id}">Delete</button></div>
      <div class="note-paper ${n.template}" style="margin-top:14px">
      <textarea id="note-body" placeholder="Write here…">${esc(n.body)}</textarea></div></section>`
      :'<section class="card"><div class="empty">Create a note to begin 🌱</div></section>'}
  </div><style>@media(max-width:820px){.notes-layout{grid-template-columns:1fr!important}}</style>`;
}
function viewReset(){
  const r=S.reset;
  return head("Sunday reset 🌅","Close the week gently, plan the next one")
  +`<div class="cols-2"><section class="card"><h2>Reflect</h2><div class="grid" style="gap:14px;margin-top:14px">
      <div><label>What went well?</label><textarea data-reset="went" rows="3" placeholder="Wins, big and small…">${esc(r.went)}</textarea></div>
      <div><label>What can wait?</label><textarea data-reset="wait" rows="3" placeholder="Let it go for now…">${esc(r.wait)}</textarea></div>
      <div><label>What's next?</label><textarea data-reset="next" rows="3" placeholder="Top focus for next week…">${esc(r.next)}</textarea></div>
    </div></section>
  <section class="card"><h2>Plan next week</h2>
    <div style="margin-top:8px">${r.blocks.map(b=>`<div class="task-item"><span class="chip">${esc(b.day)}</span>
      <span class="grow">${esc(b.title)}</span><button class="icon-btn" data-act="block-del" data-id="${b.id}">×</button></div>`).join("")||'<div class="empty">No blocks yet</div>'}</div>
    <form id="block-form" class="form-row" style="margin-top:12px">
      <div style="flex:2"><input name="title" placeholder="Gym 1h, project 3h, rest…" required></div>
      <div><select name="day">${DAYS.slice(1).concat(DAYS[0]).map(d=>`<option>${d}</option>`).join("")}</select></div>
      <button class="btn small" type="submit">Add block</button></form>
    <button class="btn peach" data-act="reset-to-calendar" style="margin-top:16px">📅 Put blocks on calendar</button>
    <div class="sub" style="margin-top:8px">Adds each block as an event in the coming week.</div></section></div>`;
}
let serverStats=null, syncState="local";
function localStats(){
  const hist=Object.values(S.history);
  const active=hist.filter(v=>v>0).length;
  const month=todayISO().slice(0,7);
  const spent=S.tx.filter(x=>x.amount<0&&(x.date||"").startsWith(month)).reduce((a,x)=>a-x.amount,0);
  return {xp:S.xp,level:level(),habitsDoneToday:doneCount(),habitsTotal:HABIT_DEFS.length,
    consistencyPct:hist.length?Math.round(active/hist.length*100):0,
    bestStreak:Math.max(0,...Object.values(S.streaks)),
    goalsAvgPct:S.goals.length?Math.round(S.goals.reduce((a,g)=>a+clamp(g.current/g.target,0,1),0)/S.goals.length*100):0,
    booksFinished:S.books.filter(b=>b.page>=b.total).length,
    pagesRead:S.books.reduce((a,b)=>a+b.page,0),spentThisMonth:spent,
    eventsThisWeek:S.events.filter(e=>e.date>=mondayOf(todayISO())&&e.date<=addDays(mondayOf(todayISO()),6)).length};
}
function viewSettings(){
  const st=serverStats||localStats();
  const rows=[["⭐ XP / Level",`${st.xp} XP · Level ${st.level}`],["🌸 Habits today",`${st.habitsDoneToday} of ${st.habitsTotal}`],
    ["🔥 Best streak",`${st.bestStreak} days`],["🌿 Consistency (12 wks)",`${st.consistencyPct}% of days active`],
    ["🎯 Goals average",`${st.goalsAvgPct}%`],["📚 Books finished",st.booksFinished],
    ["📖 Pages read",st.pagesRead],["💰 Spent this month",money(st.spentThisMonth)],
    ["📅 Events this week",st.eventsThisWeek]];
  return head("Settings ⚙️","Themes, statistics and your data")
  +`<div class="cols-2"><div class="grid">
    <section class="card"><h2>Your name</h2><form id="name-form" class="form-row" style="margin-top:12px">
      <div><input name="name" value="${esc(S.name)}"></div><button class="btn small" type="submit">Save</button></form>
      <h2 style="margin-top:22px">Colour theme</h2><div class="theme-swatches" style="margin-top:14px">
      ${Object.entries(THEMES).map(([k,[a,b]])=>`<button class="swatch ${S.theme===k?"sel":""}" data-act="theme" data-theme="${k}"
        title="${k}" style="background:linear-gradient(145deg,${b},${a})"></button>`).join("")}</div>
      <h2 style="margin-top:22px">Evening mode</h2>
      <button class="btn ghost" data-act="toggle-evening" style="margin-top:12px">${S.evening?"☀️ Switch to morning":"🌙 Switch to evening"}</button></section>
    <section class="card"><h2>Your data</h2>
      <div class="sub" style="margin:8px 0 14px">Sync: <b>${syncState}</b>. Export anytime — your planner belongs to you.</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" data-act="export-json">⬇ Export JSON</button>
        <button class="btn ghost" data-act="export-csv">⬇ Export CSV</button>
        <button class="btn danger" data-act="reset-data">Reset all data</button></div></section>
    <!--lang-slot-->
  </div>
  <section class="card"><h2>Statistics 📊</h2><div class="sub" style="margin-bottom:10px">
      ${serverStats?"Computed by the DayBloom backend from your stored data.":"Computed from your stored data."}</div>
    ${rows.map(([k,v])=>`<div class="tx-row"><span style="font-weight:700">${k}</span><b>${v}</b></div>`).join("")}
    <h2 style="margin-top:20px">Consistency</h2><div style="margin-top:12px">${consistencyHeat()}</div>
    <h2 style="margin-top:20px">Life balance</h2><div style="margin-top:8px">${lifeBalance()}</div></section></div>`;
}
const VIEWS={dashboard:viewDashboard,calendar:viewCalendar,daily:viewDaily,goals:viewGoals,journal:viewJournal,
  library:viewLibrary,money:viewMoney,vision:viewVision,notes:viewNotes,reset:viewReset,settings:viewSettings};

/* ---------- habit / xp engine ---------- */
function addXP(n,x,y){
  S.xp+=n;
  if(x!=null&&!reduced){const f=document.createElement("span");f.className="xp-float";f.textContent=`+${n} XP`;
    f.style.cssText=`left:${x}px;top:${y}px;position:fixed;z-index:120`;$("#fx").appendChild(f);setTimeout(()=>f.remove(),1200)}
}
/* XP integrity: XP is paid once per new daily maximum per habit, and once
   per completed item per day — undo/redo tapping cannot farm XP. */
function xpOnce(key,n,x,y){
  const today=todayISO();
  if(!S.xpOnce||S.xpOnce.date!==today)S.xpOnce={date:today,keys:{}};
  if(S.xpOnce.keys[key])return false;
  S.xpOnce.keys[key]=1;addXP(n,x,y);return true;
}
function habitXp(id,before,after,target,x,y){
  const today=todayISO();
  if(!S.habitXp||S.habitXp.date!==today)S.habitXp={date:today,max:{}};
  const prevMax=S.habitXp.max[id]||0;
  if(after>before&&after>prevMax){
    S.habitXp.max[id]=after;
    addXP(after>=target&&prevMax<target?20:5,x,y);
  }
}
function logHabit(id,amount,ev){
  const h=habitDef(id),before=S.habits[id]||0;
  let after=amount!=null?amount:before+h.step;
  if(before>=h.target&&amount==null)after=0;               // tap again to undo
  after=clamp(after,0,h.target*1.5);
  S.habits[id]=after;
  const rect=ev?.target?.closest?.(".habit")?.getBoundingClientRect();
  const cx=rect?rect.left+rect.width/2:innerWidth/2, cy=rect?rect.top+30:200;
  if(after>before){habitXp(id,before,after,h.target,cx,cy);sparkle(cx,cy)}
  if(id==="read"&&after>before){const b=S.books.find(x=>x.page<x.total);if(b)b.page=clamp(b.page+(after-before),0,b.total)}
  if(id==="sleep")S.sleepHours=after;
  save();render();
  const tile=$(`.habit[data-id="${id}"]`);
  if(tile&&after>=h.target&&before<h.target)tile.classList.add("just-done");
  if(doneCount()===HABIT_DEFS.length&&S.celebrated!==todayISO()){
    S.celebrated=todayISO();save();petalRain();toast("🌸 Every habit blooming today — beautiful work!");
  }
}
function addWater(delta,ev){
  const before=S.habits.water||0,after=clamp(before+delta,0,12);
  S.habits.water=after;
  if(after>before){const r=$("#water-glass")?.getBoundingClientRect();
    habitXp("water",before,after,8,r?r.left+r.width/2:innerWidth/2,r?r.top+20:200);
    if(r)sparkle(r.left+r.width/2,r.top+30)}
  save();render();
  const g=$("#water-glass");if(g&&delta>0)g.classList.add("pouring");
  if(doneCount()===HABIT_DEFS.length&&S.celebrated!==todayISO()){S.celebrated=todayISO();save();petalRain();toast("🌸 Every habit blooming today!")}
}

/* ---------- quick capture (rule-based sorting) ---------- */
function quickCapture(raw){
  const text=raw.trim();if(!text)return;
  const low=text.toLowerCase();
  const amount=(text.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i)||text.match(/\b(?:spent|paid|bought|cost)\s+(?:₹\s*)?([\d,]+)/i)||[])[1];
  const date=low.includes("tomorrow")?addDays(todayISO(),1):todayISO();
  const timeM=low.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/)||low.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  let time=null;
  if(timeM){let hh=+timeM[1];const mm=timeM[2]?+timeM[2]:0;
    if(timeM[3]==="pm"&&hh<12)hh+=12;if(timeM[3]==="am"&&hh===12)hh=0;time=`${pad(hh)}:${pad(mm)}`}
  const num=(low.match(/(\d+(?:\.\d+)?)/)||[])[1];
  if(amount&&/(spent|paid|bought|cost|₹|rs)/.test(low)){
    const method=/\bupi\b|gpay|phonepe|paytm/.test(low)?"UPI":/\bcash\b/.test(low)?"Cash":/\bcard\b/.test(low)?"Card":/\bbank|neft|imps\b/.test(low)?"Bank":"UPI";
    const cat=/chai|tea|coffee/.test(low)?"Chai":/auto|rickshaw|cab|ola|uber/.test(low)?"Auto/Rickshaw":
      /recharge|mobile|jio|airtel|vi\b/.test(low)?"Recharge":/mess|hostel|canteen/.test(low)?"Mess/Hostel":
      /kirana|grocer|vegetable|milk/.test(low)?"Groceries/Kirana":/fees|college|tuition|exam fee/.test(low)?"College fees":
      /book|notebook|stationery/.test(low)?"Books":/train|bus|travel|ticket|petrol/.test(low)?"Travel":"Other";
    let label=text.replace(/^(spent|paid)\s+(₹\s*)?[\d,]+\s*(on|for)?\s*/i,"")
      .replace(/\b(via|using|by|through)\s+(upi|cash|card|bank|gpay|phonepe|paytm)\b/i,"").trim()||cat;
    S.tx.push({id:uid(),label:label[0].toUpperCase()+label.slice(1),cat,method,
      amount:-parseInt(amount.replace(/,/g,"")),date:todayISO()});
    save();render();toast(`💰 Sorted into Money: ${money(amount)} · ${cat} · ${method}`);return;
  }
  if(/water|glass/.test(low)){addWater(num?Math.min(+num,8):1);toast("💧 Sorted into Habits: water");return}
  if(/read|pages/.test(low)){logHabit("read",(S.habits.read||0)+(num?+num:10));toast("📖 Sorted into Habits: reading");return}
  if(/gym|workout|run/.test(low)&&!time){logHabit("gym",(S.habits.gym||0)+(num?+num:45));toast("🏋️ Sorted into Habits: gym");return}
  if(/meditat|breathe/.test(low)){logHabit("meditation",(S.habits.meditation||0)+(num?+num:10));toast("🧘 Sorted into Habits: meditation");return}
  if(time||low.includes("tomorrow")||/meeting|appointment|call|class|dentist/.test(low)){
    const title=text.replace(/\b(tomorrow|today)\b/i,"").replace(/\b\d{1,2}(:\d{2})?\s*(am|pm)\b/i,"").replace(/\s+/g," ").trim()||text;
    S.events.push({id:uid(),title:title[0].toUpperCase()+title.slice(1),date,time:time||"10:00",cat:"Personal"});
    save();render();toast(`📅 Sorted into Calendar: ${fmtDate(date)} ${time||"10:00"}`);return;
  }
  S.inbox.push({id:uid(),title:text[0].toUpperCase()+text.slice(1),done:false});
  save();render();toast("📥 Sorted into your task Inbox");
}

/* ---------- breathe + moon ---------- */
function stopBreathe(){breathe.on=false;clearTimeout(breathe.timer);breathe.phase="ready"}
function breatheCycle(){
  const circle=$("#breathe-circle"),label=$("#breathe-label");
  if(!breathe.on||!circle)return;
  breathe.phase="Breathe in… 🌿";if(label)label.textContent=breathe.phase;
  circle.style.transitionDuration=reduced?"0.01s":"4s";circle.style.transform="scale(1.45)";
  breathe.timer=setTimeout(()=>{if(!breathe.on)return;
    breathe.phase="Breathe out… 🍃";const l=$("#breathe-label");if(l)l.textContent=breathe.phase;
    const c=$("#breathe-circle");if(c){c.style.transitionDuration=reduced?"0.01s":"6s";c.style.transform="scale(1)"}
    breathe.timer=setTimeout(()=>{breathe.cycles++;
      if(breathe.cycles>=6){stopBreathe();logHabit("meditation",(S.habits.meditation||0)+1);
        toast("🧘 One calm minute complete +XP");return}
      breatheCycle()},reduced?60:6000);
  },reduced?60:4000);
}
function afterRender(){
  // moon drag
  const moon=$("#moon"),track=$("#moon-track");
  if(moon&&track){
    const setFromX=x=>{const r=track.getBoundingClientRect();
      const p=clamp((x-r.left)/r.width,0,1);S.sleepHours=Math.round((4+p*6)*2)/2;
      moon.style.left=`${p*86}%`;moon.style.top=`${44-p*36}px`;
      const l=$("#sleep-label");if(l)l.textContent=`${Math.floor(S.sleepHours)}h ${pad(Math.round(S.sleepHours%1*60))}m`};
    moon.addEventListener("pointerdown",e=>{moon.setPointerCapture(e.pointerId);
      const move=ev=>setFromX(ev.clientX);
      const up=()=>{moon.removeEventListener("pointermove",move);moon.removeEventListener("pointerup",up);
        S.habits.sleep=S.sleepHours;save();render();toast(`🌙 Sleep set to ${S.sleepHours}h`)};
      moon.addEventListener("pointermove",move);moon.addEventListener("pointerup",up)});
  }
  if(breathe.on&&view==="dashboard")breatheCycle();
}

/* ---------- actions ---------- */
document.addEventListener("click",e=>{
  const el=e.target.closest("[data-act]");if(!el)return;
  const act=el.dataset.act,id=el.dataset.id;
  const acts={
    "nav":()=>go(el.dataset.view),
    "rail-toggle":()=>{railExpanded=!railExpanded;
      try{localStorage.setItem("daybloom-rail",railExpanded?"expanded":"collapsed")}catch(e){}
      const rail=document.querySelector(".glass-sidebar");
      if(rail){rail.classList.toggle("expanded",railExpanded);rail.classList.toggle("collapsed",!railExpanded);
        rail.querySelectorAll("[aria-expanded]").forEach(b=>{
          b.setAttribute("aria-expanded",String(railExpanded));
          b.setAttribute("aria-label",(railExpanded?"Close":"Open")+" sidebar");
          b.setAttribute("title",(railExpanded?"Close":"Open")+" sidebar")})}},
    "focus-capture":()=>{$("#capture-input")?.focus();$("#capture-input")?.scrollIntoView({behavior:"smooth",block:"center"})},
    "toggle-evening":()=>{S.evening=!S.evening;save();render();toast(S.evening?"🌙 Evening mode":"☀️ Morning mode")},
    "set-evening":()=>{S.evening=el.dataset.v==="1";save();render()},
    "theme":()=>{S.theme=el.dataset.theme;save();render();toast("🎨 Theme updated")},
    "habit":()=>logHabit(id,null,e),
    "water-add":()=>addWater(1,e),
    "water-minus":()=>addWater(-1,e),
    "breathe":()=>{if(breathe.on){stopBreathe();render()}else{breathe.on=true;breathe.cycles=0;render()}},
    "log-pages":()=>{const b=S.books.find(x=>x.id===id);if(b){const beforePage=b.page;b.page=clamp(b.page+10,0,b.total);
      S.habits.read=clamp((S.habits.read||0)+10,0,40);
      if(b.page>beforePage)habitXp("book:"+id,beforePage,b.page,b.total,e.clientX,e.clientY);
      save();render();
      toast(b.page>=b.total?`🎉 Finished “${b.title}”!`:`📖 ${b.page} of ${b.total} pages`)}},
    "cal-mode":()=>{calMode=el.dataset.mode;render()},
    "cal-today":()=>{calCursor=todayISO();render()},
    "cal-shift":()=>{const n=+el.dataset.n,d=parseISO(calCursor);
      if(calMode==="month")d.setMonth(d.getMonth()+n);
      else if(calMode==="year")d.setFullYear(d.getFullYear()+n);
      else d.setDate(d.getDate()+n*(calMode==="week"?7:1));
      calCursor=iso(d);render()},
    "open-day":()=>{dailyDate=el.dataset.date;calCursor=dailyDate;go("daily")},
    "open-month":()=>{const d=parseISO(calCursor);calCursor=iso(new Date(d.getFullYear(),+el.dataset.month,1));calMode="month";render()},
    "quick-event":()=>{calCursor=el.dataset.date;calMode="day";render();toast("📅 Add it in the form →")},
    "del-event":()=>{S.events=S.events.filter(x=>x.id!==id);save();render();toast("Event removed")},
    "inbox-toggle":()=>{const t=S.inbox.find(x=>x.id===id);if(!t)return;t.done=!t.done;if(t.done)xpOnce("inbox:"+id,5,e.clientX,e.clientY);save();render()},
    "inbox-del":()=>{S.inbox=S.inbox.filter(x=>x.id!==id);save();render()},
    "inbox-schedule":()=>{const t=S.inbox.find(x=>x.id===id);
      S.events.push({id:uid(),title:t.title,date:todayISO(),time:"17:00",cat:"Personal"});
      S.inbox=S.inbox.filter(x=>x.id!==id);save();render();toast("📅 Scheduled for today 17:00")},
    "day-shift":()=>{dailyDate=addDays(dailyDate,+el.dataset.n);render()},
    "day-today":()=>{dailyDate=todayISO();render()},
    "todo-toggle":()=>{const t=dailyEntry(dailyDate).todos.find(x=>x.id===id);if(!t)return;t.done=!t.done;
      if(t.done){xpOnce("todo:"+dailyDate+":"+id,5,e.clientX,e.clientY);sparkle(e.clientX,e.clientY)}save();render()},
    "todo-del":()=>{const en=dailyEntry(dailyDate);en.todos=en.todos.filter(x=>x.id!==id);save();render()},
    "daily-mood":()=>{dailyEntry(dailyDate).mood=+el.dataset.m;save();render()},
    "journal-mood":()=>{const t=todayISO();if(!S.journal[t])S.journal[t]={mood:0,text:"",good:["","",""]};
      S.journal[t].mood=+el.dataset.m;S.moodHist[t]=+el.dataset.m;save();render()},
    "goal-step":()=>{const g=S.goals.find(x=>x.id===id);if(!g)return;
      const before=g.current;
      g.current=clamp(g.current+(g.target>200?1000:1),0,g.target);
      if(g.current>before)habitXp("goal:"+id,before,g.current,g.target,e.clientX,e.clientY);
      save();render();
      if(g.current>=g.target){petalRain();toast("🎉 Goal complete!")}},
    "goal-edit":()=>{editingGoal=id;render();window.scrollTo({top:document.body.scrollHeight,behavior:"smooth"})},
    "goal-cancel":()=>{editingGoal=null;render()},
    "goal-del":()=>{S.goals=S.goals.filter(x=>x.id!==id);save();render()},
    "book-del":()=>{S.books=S.books.filter(x=>x.id!==id);save();render()},
    "tx-del":()=>{S.tx=S.tx.filter(x=>x.id!==id);save();render()},
    "tx-chip":()=>{S.tx.push({id:uid(),label:el.dataset.label,cat:el.dataset.cat,amount:-+el.dataset.amount,date:todayISO(),method:"UPI"});
      save();render();toast(`💰 ${el.dataset.label} ${money(el.dataset.amount)} logged`)},
    "vision-del":()=>{S.vision=S.vision.filter(x=>x.id!==id);save();render()},
    "note-new":()=>{const tpl=el.dataset.template;
      const bodies={lined:"",grid:"",cornell:"Cues / questions:\n\n\nNotes:\n\n\nSummary:\n",
        meeting:"Attendees:\n\nDecisions:\n- \n\nAction items:\n- ",project:"Goal:\n\nNext steps:\n- \n- \n\nNotes:\n"};
      const n={id:uid(),title:"Untitled note",template:tpl,body:bodies[tpl]||""};
      S.notes.unshift(n);noteId=n.id;save();render()},
    "note-open":()=>{noteId=id;render()},
    "note-del":()=>{S.notes=S.notes.filter(x=>x.id!==id);noteId=null;save();render()},
    "block-del":()=>{S.reset.blocks=S.reset.blocks.filter(x=>x.id!==id);save();render()},
    "reset-to-calendar":()=>{const mon=addDays(mondayOf(todayISO()),7);
      S.reset.blocks.forEach(b=>{const idx=(DAYS.indexOf(b.day)+6)%7;
        S.events.push({id:uid(),title:b.title,date:addDays(mon,idx),time:"10:00",cat:"Personal"})});
      save();toast("📅 Next week is on your calendar");go("calendar")},
    "export-json":()=>download("daybloom-export.json",JSON.stringify(S,null,2),"application/json"),
    "export-csv":()=>{const rows=[["type","label","category","amount","date"],
        ...S.tx.map(x=>["transaction",x.label,x.cat,x.amount,x.date]),
        ...HABIT_DEFS.map(h=>["habit",h.name,"",S.habits[h.id]||0,todayISO()])];
      download("daybloom-export.csv",rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n"),"text/csv")},
    "reset-data":()=>{if(confirm("Reset DayBloom to fresh demo data? This clears your current planner.")){
      S=seed();localStorage.removeItem("daybloom-v1");save();syncPush(true);go("dashboard");toast("🌱 Fresh start")}},
  };
  if(acts[act])acts[act]();
});
function download(name,content,type){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("⬇ Downloaded "+name);
}
document.addEventListener("submit",e=>{
  const f=e.target;if(!f.id)return;e.preventDefault();
  const fd=new FormData(f),get=k=>String(fd.get(k)||"").trim();
  if(f.id==="capture-form"){quickCapture(get("x")||$("#capture-input").value);return}
  if(f.id==="event-form"){S.events.push({id:uid(),title:get("title"),date:get("date"),time:get("time"),cat:get("cat")||"Personal"});
    save();render();toast("📅 Event added");return}
  if(f.id==="inbox-form"){S.inbox.push({id:uid(),title:get("title"),done:false});save();render();return}
  if(f.id==="todo-form"){dailyEntry(dailyDate).todos.push({id:uid(),title:get("title"),done:false});save();render();return}
  if(f.id==="goal-form"){const data={title:get("title"),area:get("area"),icon:get("icon")||"🌿",
      current:Math.max(0,+get("current")||0),target:Math.max(0.01,+get("target")||1),unit:get("unit"),next:get("next"),
      color:["#b9d69b","#f6c9a0","#a9cdea","#cfc3e8","#f3c6c6","#f2dd9b"][S.goals.length%6]};
    if(editingGoal){Object.assign(S.goals.find(x=>x.id===editingGoal),data);editingGoal=null;toast("🎯 Goal saved")}
    else{S.goals.push({id:uid(),...data});toast("🌱 Goal planted")}
    save();render();return}
  if(f.id==="book-form"){const total=Math.max(1,Math.floor(+get("total")||300));
    S.books.push({id:uid(),title:get("title"),author:get("author"),
      total,page:clamp(Math.floor(+get("page")||0),0,total),icon:get("icon")||"📖",
      color:["#7d9b6a","#e8a94e","#6b8fc4","#d68a8a","#8a76c4"][S.books.length%5]});save();render();toast("📚 Added to your shelf");return}
  if(f.id==="tx-form"){const amt=Math.abs(+get("amount")||0);if(!amt){toast("💰 Enter an amount above ₹0");return}
    S.tx.push({id:uid(),label:get("label"),cat:get("cat"),method:get("method")||"UPI",
      amount:+get("type")*amt,date:todayISO()});save();render();toast("💰 Logged");return}
  if(f.id==="budget-form"){S.budget=Math.max(0,+get("budget")||0);save();render();toast("💰 Budget set");return}
  if(f.id==="vision-form"){S.vision.push({id:uid(),title:get("title"),next:get("next"),icon:get("icon")||"✨",
      progress:0,color:["#dcecf7","#fdeeda","#e6f0da","#efe9fa","#fde8e8"][S.vision.length%5]});save();render();return}
  if(f.id==="block-form"){S.reset.blocks.push({id:uid(),title:get("title"),day:get("day")});save();render();return}
  if(f.id==="name-form"){S.name=get("name")||"friend";save();render();toast("👋 Hello, "+S.name);return}
});
document.addEventListener("input",e=>{
  const el=e.target;
  if(el.dataset.daily){const en=dailyEntry(dailyDate);
    if(el.dataset.daily==="notes")en.notes=el.value;else en[el.dataset.daily][+el.dataset.i]=el.value;save();return}
  if(el.dataset.good!=null&&el.dataset.good!==undefined&&el.hasAttribute("data-good")){
    const t=todayISO();if(!S.journal[t])S.journal[t]={mood:0,text:"",good:["","",""]};
    S.journal[t].good[+el.dataset.good]=el.value;save();return}
  if(el.id==="journal-text"){const t=todayISO();if(!S.journal[t])S.journal[t]={mood:0,text:"",good:["","",""]};
    S.journal[t].text=el.value;save();return}
  if(el.dataset.reset){S.reset[el.dataset.reset]=el.value;save();return}
  if(el.id==="note-title"){const n=S.notes.find(x=>x.id===noteId);if(n){n.title=el.value;const b=$(`.note-list button[data-id="${n.id}"]`);if(b)b.innerHTML=`${esc(n.title||"Untitled")}<br><small class="sub">${TEMPLATES[n.template]||n.template}</small>`;save()}return}
  if(el.id==="note-body"){const n=S.notes.find(x=>x.id===noteId);if(n){n.body=el.value;save()}return}
  if(el.dataset.goalRange){const g=S.goals.find(x=>x.id===el.dataset.goalRange);g.current=+el.value;save();return}
  if(el.dataset.visionRange){const v=S.vision.find(x=>x.id===el.dataset.visionRange);v.progress=+el.value;save();return}
});
document.addEventListener("change",e=>{
  if(e.target.dataset.goalRange||e.target.dataset.visionRange)render();
});

/* ---------- backend sync (NutriAI-style: API + DB, localStorage = offline cache) ---------- */
let authToken=localStorage.getItem("daybloom-token")||"", syncTimer=null;
async function api(path,opts={}){
  const r=await fetch(path,{...opts,headers:{"Content-Type":"application/json",
    ...(authToken?{Authorization:"Bearer "+authToken}:{})}});
  if(!r.ok)throw new Error(path+" "+r.status);
  return r.json();
}
function syncPush(now=false){
  clearTimeout(syncTimer);
  const push=async()=>{if(!authToken)return;
    try{await api("/api/state",{method:"PUT",body:JSON.stringify({state:S})});
      if(syncState!=="synced to backend ✓"){syncState="synced to backend ✓"}}
    catch(err){syncState="offline — saved on this device"}}
  if(now)push();else syncTimer=setTimeout(push,700);
}
const _save=save;save=function(){_save();syncPush()};
async function initSync(){
  try{
    await api("/api/health");
    if(!authToken){
      let deviceId=localStorage.getItem("daybloom-device");
      if(!deviceId){deviceId=(crypto.randomUUID?crypto.randomUUID():uid()+uid()+uid());
        localStorage.setItem("daybloom-device",deviceId)}
      const auth=await api("/api/auth/guest",{method:"POST",body:JSON.stringify({deviceId,name:S.name})});
      authToken=auth.token;localStorage.setItem("daybloom-token",authToken);
    }
    const remote=await api("/api/state");
    if(remote.state&&remote.state.habits){S=remote.state;_save();render()}
    else await api("/api/state",{method:"PUT",body:JSON.stringify({state:S})});
    syncState="synced to backend ✓";
    try{serverStats=(await api("/api/stats")).stats}catch(e){}
    if(view==="settings")render();
  }catch(err){syncState="offline — saved on this device"}
}

/* ===== Differentiation upgrade: Marigold brand, Indian touch, Study, Focus, WhatsApp share ===== */
THEMES.marigold=["#d96c1e","#f2a93b"]; // turmeric/marigold + peacock accents in CSS
const _applyTheme=applyTheme;
applyTheme=function(){_applyTheme();document.body.classList.toggle("theme-marigold",S.theme==="marigold")};

const I18N={
 en:{dashboard:"Home",calendar:"Calendar",daily:"Day",goals:"Goals",study:"Study",focus:"Focus",journal:"Journal",library:"Library",money:"Money",vision:"Vision",notes:"Notes",reset:"Reset",settings:"Settings",
  morning:"Good morning",afternoon:"Good afternoon",evening:"Good evening",habits:"Habits 🌿",water:"Drink water 💧",libraryH:"Library",sleep:"Sleep",breathe:"Breathe",balance:"Life balance",consistency:"Consistency",orchard:"Orchard",
  quickCapture:"Quick capture",openSidebar:"Open",closeSidebar:"Close",searchNav:"Search",searchEmpty:"No matches 🌿",groupPlan:"PLAN",groupLife:"LIFE",groupGrow:"GROW",blooming:"blooming",dayStreak:"day streak",add:"Add",eveningBtn:"🌙 Evening",morningBtn:"☀️ Morning",capture:"Quick capture — try “spent 50 on chai via upi”, “gym tomorrow 6pm”…",share:"Share my day",festival:"Next festival",studyH:"Study 📚",focusH:"Focus timer 🎯"},
 hi:{dashboard:"घर",calendar:"कैलेंडर",daily:"दिन",goals:"लक्ष्य",study:"पढ़ाई",focus:"ध्यान",journal:"डायरी",library:"पुस्तकालय",money:"पैसे",vision:"सपने",notes:"नोट्स",reset:"रीसेट",settings:"सेटिंग्स",
  morning:"सुप्रभात",afternoon:"नमस्ते",evening:"शुभ संध्या",habits:"आदतें 🌿",water:"पानी पियो 💧",libraryH:"पुस्तकालय",sleep:"नींद",breathe:"साँस",balance:"जीवन संतुलन",consistency:"निरंतरता",orchard:"बगीचा",
  quickCapture:"झटपट लिखें",openSidebar:"खोलें",closeSidebar:"बंद करें",searchNav:"खोजें",searchEmpty:"कोई मेल नहीं 🌿",groupPlan:"योजना",groupLife:"जीवन",groupGrow:"विकास",blooming:"खिल रहा है",dayStreak:"दिन की लड़ी",add:"जोड़ें",eveningBtn:"🌙 शाम",morningBtn:"☀️ सुबह",capture:"झटपट लिखें — “spent 50 on chai via upi” आज़माएँ…",share:"मेरा दिन साझा करें",festival:"अगला त्योहार",studyH:"पढ़ाई 📚",focusH:"फोकस टाइमर 🎯"},
 gu:{dashboard:"ઘર",calendar:"કેલેન્ડર",daily:"દિવસ",goals:"લક્ષ્યો",study:"અભ્યાસ",focus:"ધ્યાન",journal:"ડાયરી",library:"પુસ્તકાલય",money:"પૈસા",vision:"સપનાં",notes:"નોંધો",reset:"રીસેટ",settings:"સેટિંગ્સ",
  morning:"સુપ્રભાત",afternoon:"નમસ્તે",evening:"શુભ સાંજ",habits:"આદતો 🌿",water:"પાણી પીઓ 💧",libraryH:"પુસ્તકાલય",sleep:"ઊંઘ",breathe:"શ્વાસ",balance:"જીવન સંતુલન",consistency:"સાતત્ય",orchard:"બગીચો",
  quickCapture:"ઝડપથી લખો",openSidebar:"ખોલો",closeSidebar:"બંધ કરો",searchNav:"શોધો",searchEmpty:"કોઈ મેળ નથી 🌿",groupPlan:"યોજના",groupLife:"જીવન",groupGrow:"વિકાસ",blooming:"ખીલી રહ્યું છે",dayStreak:"દિવસની લડી",add:"ઉમેરો",eveningBtn:"🌙 સાંજ",morningBtn:"☀️ સવાર",capture:"ઝડપથી લખો — “spent 50 on chai via upi” અજમાવો…",share:"મારો દિવસ શેર કરો",festival:"આગામી તહેવાર",studyH:"અભ્યાસ 📚",focusH:"ફોકસ ટાઈમર 🎯"}};
const t=k=>(I18N[S.lang]||I18N.en)[k]||I18N.en[k]||k;
greeting=function(){const h=new Date().getHours();return h<12?t("morning"):h<17?t("afternoon"):t("evening")};

/* Indian festivals 2026-2027. Fixed national days are exact; lunar/moon-sighting
   festivals (marked ~) are best-known dates and can shift by a day — confirm locally. */
const FESTIVALS=[
 ["2026-01-01","New Year's Day","🎆",0],["2026-01-14","Makar Sankranti / Pongal / Uttarayan","🪁",0],
 ["2026-01-26","Republic Day","🇮🇳",0],["2026-02-15","Maha Shivaratri","🕉️",1],
 ["2026-03-04","Holi","🎨",1],["2026-03-21","Eid al-Fitr","🌙",1],["2026-03-26","Ram Navami","🏹",1],
 ["2026-04-03","Good Friday","✝️",0],["2026-04-14","Ambedkar Jayanti / Baisakhi","🌾",0],
 ["2026-05-01","May Day / Maharashtra Day","🛠️",0],["2026-05-27","Bakrid (Eid al-Adha)","🌙",1],
 ["2026-06-26","Muharram","🌙",1],["2026-08-15","Independence Day","🇮🇳",0],
 ["2026-08-28","Raksha Bandhan","🎀",1],["2026-09-04","Janmashtami","🦚",1],
 ["2026-09-14","Ganesh Chaturthi","🐘",1],["2026-10-02","Gandhi Jayanti","🕊️",0],
 ["2026-10-11","Navratri begins","🪔",1],["2026-10-20","Dussehra","🏹",1],
 ["2026-11-08","Diwali","🪔",1],["2026-11-10","Bhai Dooj","🎀",1],
 ["2026-11-24","Guru Nanak Jayanti","🙏",1],["2026-12-25","Christmas","🎄",0],
 ["2027-01-01","New Year's Day","🎆",0],["2027-01-14","Makar Sankranti / Pongal / Uttarayan","🪁",0],
 ["2027-01-26","Republic Day","🇮🇳",0],["2027-03-06","Maha Shivaratri","🕉️",1],
 ["2027-03-10","Eid al-Fitr","🌙",1],["2027-03-23","Holi","🎨",1],
 ["2027-03-26","Good Friday","✝️",0],["2027-04-14","Ambedkar Jayanti / Baisakhi","🌾",0],
 ["2027-05-01","May Day / Maharashtra Day","🛠️",0],["2027-05-17","Bakrid (Eid al-Adha)","🌙",1],
 ["2027-06-16","Muharram","🌙",1],["2027-08-15","Independence Day","🇮🇳",0],
 ["2027-08-17","Raksha Bandhan","🎀",1],["2027-08-25","Janmashtami","🦚",1],
 ["2027-09-04","Ganesh Chaturthi","🐘",1],["2027-10-02","Gandhi Jayanti","🕊️",0],
 ["2027-10-09","Dussehra","🏹",1],["2027-10-29","Diwali","🪔",1],
 ["2027-10-31","Bhai Dooj","🎀",1],["2027-11-13","Guru Nanak Jayanti","🙏",1],
 ["2027-12-25","Christmas","🎄",0]];
const festivalsOn=d=>FESTIVALS.filter(f=>f[0]===d);
function nextFestival(){const td=todayISO();return FESTIVALS.find(f=>f[0]>=td)}
function daysUntil(d){return Math.round((parseISO(d)-parseISO(todayISO()))/864e5)}

function studySeed(){const t=todayISO();return{
 subjects:[
  {id:uid(),name:"DSA",icon:"🧩",color:"#a9cdea",progress:62,streak:6,lastRev:addDays(t,-1)},
  {id:uid(),name:"DBMS",icon:"🗄️",color:"#b9d69b",progress:48,streak:3,lastRev:addDays(t,-1)},
  {id:uid(),name:"Operating Systems",icon:"💻",color:"#f6c9a0",progress:35,streak:2,lastRev:""},
  {id:uid(),name:"Machine Learning",icon:"🤖",color:"#cfc3e8",progress:54,streak:8,lastRev:t},
  {id:uid(),name:"Computer Networks",icon:"🌐",color:"#f3c6c6",progress:28,streak:0,lastRev:""}],
 exams:[
  {id:uid(),subject:"DSA",title:"DSA Mid-Sem",date:addDays(t,12)},
  {id:uid(),subject:"DBMS",title:"DBMS Mid-Sem",date:addDays(t,19)},
  {id:uid(),subject:"Machine Learning",title:"ML Quiz + Viva",date:addDays(t,26)}],
 assignments:[
  {id:uid(),title:"DBMS ER diagram + normalization lab",subject:"DBMS",due:addDays(t,2),done:false},
  {id:uid(),title:"OS CPU scheduling simulation",subject:"Operating Systems",due:addDays(t,-1),done:false},
  {id:uid(),title:"ML regression notebook",subject:"Machine Learning",due:addDays(t,5),done:false},
  {id:uid(),title:"DSA 20 LeetCode mediums",subject:"DSA",due:addDays(t,7),done:true}],
 timetable:[
  {id:uid(),day:"Monday",time:"07:00",subject:"DSA",mins:60},
  {id:uid(),day:"Monday",time:"17:00",subject:"DBMS",mins:45},
  {id:uid(),day:"Wednesday",time:"07:00",subject:"Machine Learning",mins:60},
  {id:uid(),day:"Friday",time:"17:00",subject:"Operating Systems",mins:45},
  {id:uid(),day:"Saturday",time:"10:00",subject:"Revision — all subjects",mins:90}]}}
function ensureUpgrade(){
 if(!S.lang)S.lang="en";
 if(!S.study||!S.study.subjects)S.study=studySeed();
 if(!S.focus)S.focus={sessions:[],totalMin:0};
 (S.tx||[]).forEach(x=>{if(!x.method)x.method="UPI"});
}
ensureUpgrade();

/* nav: Study + Focus */
NAV.splice(4,0,
 ["study","Study",'<path d="M12 4L2 9l10 5 10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v5"/>'],
 ["focus","Focus",'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>']);

/* ---------- Study module ---------- */
function examCard(e){
 const d=daysUntil(e.date),urg=d<0?"#c25e5e":d<=7?"#e07b39":d<=14?"#e8a94e":"#7d9b6a";
 const pct=clamp(100-d*3,4,100);
 return `<section class="card mini hoverable exam-card"><div class="card-head">
   <div><h2>${esc(e.title)}</h2><div class="sub">${esc(e.subject)} · ${fmtDate(e.date)}</div></div>
   <button class="icon-btn" data-act="exam-del" data-id="${e.id}" title="Delete exam">×</button></div>
   <div style="display:flex;gap:14px;align-items:center">${ring(pct/100,urg)}
   <div><div class="money-big" style="font-size:1.7rem;color:${urg}">${d<0?Math.abs(d)+"d ago":d===0?"Today!":d+" days"}</div>
   <div class="sub">${d<0?"Exam done — well done 🎉":d<=7?"Final stretch — revise, revise! 🔥":"Steady pace wins 🌿"}</div></div></div></section>`}
function viewStudy(){
 ensureUpgrade();const st=S.study,td=todayISO();
 const exams=[...st.exams].sort((a,b)=>a.date.localeCompare(b.date));
 const assigns=[...st.assignments].sort((a,b)=>(a.done-b.done)||a.due.localeCompare(b.due));
 const subjOpts=st.subjects.map(s=>`<option>${esc(s.name)}</option>`).join("");
 return head(t("studyH"),"Exams, syllabus, timetable, assignments & revision — B.Tech mode 🎓",
   `<button class="btn ghost" data-act="nav" data-view="focus">🎯 Focus timer</button>`)
 +`<div class="cols-3">${exams.map(examCard).join("")||'<section class="card"><div class="empty">No exams yet 🎉</div></section>'}</div>
 <div class="cols-2" style="margin-top:16px"><div class="grid">
  <section class="card"><h2>Subjects & syllabus 📖</h2><div style="margin-top:10px">
   ${st.subjects.map(s=>`<div class="subject-row">
     <div class="book-cover" style="background:${s.color}">${s.icon}</div>
     <div style="flex:1;min-width:0"><b>${esc(s.name)}</b>
       <div class="sub">Syllabus ${s.progress}% · 🔥 ${s.streak} day revision streak</div>
       <div class="bar" style="margin:7px 0"><i style="width:${s.progress}%;background:${s.color}"></i></div>
       <input type="range" min="0" max="100" value="${s.progress}" data-subject-range="${s.id}" aria-label="${esc(s.name)} syllabus progress"></div>
     <div style="display:flex;flex-direction:row;align-items:center;gap:6px;flex-shrink:0">
       <button class="btn ${s.lastRev===td?"ghost":""} small" data-act="revise" data-id="${s.id}">${s.lastRev===td?"✓ Revised":"↻ Revise"}</button>
       <button class="icon-btn" data-act="subject-del" data-id="${s.id}" title="Remove subject" aria-label="Remove subject">×</button></div>
   </div>`).join("")||'<div class="empty">Add your first subject below</div>'}</div>
   <form id="subject-form" class="form-row" style="margin-top:12px">
     <div style="flex:2"><input name="name" placeholder="Subject (e.g. Compiler Design)" required></div>
     <div><input name="icon" value="📘" maxlength="4" aria-label="Icon"></div>
     <button class="btn small" type="submit">+ Subject</button></form></section>
 </div><div class="grid">
  <section class="card"><h2>Assignments ✍️</h2><div style="margin-top:6px">
   ${assigns.map(a=>{const d=daysUntil(a.due),over=!a.done&&d<0;return `<div class="task-item ${a.done?"done":""} ${over?"overdue":""}">
     <button class="checkbox ${a.done?"on":""}" data-act="assign-toggle" data-id="${a.id}">${a.done?"✓":""}</button>
     <span class="grow"><b>${esc(a.title)}</b><br><span class="sub">${esc(a.subject)} · due ${fmtDate(a.due)}${over?` · <b style="color:#c25e5e">${Math.abs(d)}d overdue ⚠️</b>`:!a.done&&d===0?" · due today!":!a.done?` · ${d}d left`:" · done 🎉"}</span></span>
     <button class="icon-btn" data-act="assign-del" data-id="${a.id}" title="Delete" aria-label="Delete assignment">×</button></div>`}).join("")
     ||'<div class="empty">No assignments — enjoy! 🌤️</div>'}</div>
   <form id="assign-form" class="grid" style="gap:10px;margin-top:12px">
     <input name="title" placeholder="Assignment title" required>
     <div class="form-row"><div><select name="subject">${subjOpts}</select></div>
     <div><input name="due" type="date" value="${addDays(td,3)}" required></div>
     <button class="btn small" type="submit">+ Assignment</button></div></form></section>
  <section class="card"><h2>Add exam 📝</h2>
   <form id="exam-form" class="grid" style="gap:10px;margin-top:12px">
     <input name="title" placeholder="Exam title (e.g. OS End-Sem)" required>
     <div class="form-row"><div><select name="subject">${subjOpts}</select></div>
     <div><input name="date" type="date" value="${addDays(td,14)}" required></div>
     <button class="btn small" type="submit">+ Exam</button></div></form>
   <div class="sub" style="margin-top:12px">Revision streaks: tap ↻ Revise on a subject each day you revise it — the flame grows 🔥</div></section>
 </div></div>
   <section class="card" style="margin-top:16px"><h2>Study timetable 🗓️</h2><div class="slot-grid">
   ${[...st.timetable].sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.time.localeCompare(b.time))
     .map(x=>`<div class="task-item"><span class="chip">${esc(x.day.slice(0,3))} ${esc(x.time)}</span>
       <span class="grow"><b>${esc(x.subject)}</b> <span class="sub">· ${x.mins} min</span></span>
       <button class="icon-btn" data-act="slot-del" data-id="${x.id}" title="Delete slot" aria-label="Delete slot">×</button></div>`).join("")
     ||'<div class="empty">No slots yet</div>'}</div>
   <form id="slot-form" class="form-row" style="margin-top:12px">
     <div><select name="day">${DAYS.slice(1).concat(DAYS[0]).map(d=>`<option>${d}</option>`).join("")}</select></div>
     <div><input name="time" type="time" value="07:00" required></div>
     <div style="flex:2"><input name="subject" placeholder="Subject" required></div>
     <div><input name="mins" type="number" value="60" min="5" step="5" aria-label="Minutes"></div>
     <button class="btn small" type="submit">+ Slot</button></form></section>
`}

/* ---------- Focus timer ---------- */
let focus={on:false,mode:"focus",left:25*60,total:25*60,custom:25,timer:null,subject:"Deep work"};
const mmss=s=>`${pad(Math.floor(s/60))}:${pad(s%60)}`;
function focusPlant(pct){
 const stem=20+pct*70,leaf=pct>.25?1:0,bloom=pct>=1;
 return `<svg class="focus-plant" viewBox="0 38 200 152" aria-hidden="true">
  <ellipse cx="100" cy="182" rx="52" ry="8" fill="rgba(93,125,74,.3)"/>
  <path d="M100 180 C 100 ${180-stem*.55}, 98 ${180-stem*.8}, 100 ${180-stem}" stroke="#5d7d4a" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${leaf?`<path class="focus-leaf" d="M100 ${180-stem*.45} C 68 ${180-stem*.45}, 48 ${168-stem*.45}, 44 ${142-stem*.45} C 74 ${144-stem*.45}, 96 ${158-stem*.45}, 100 ${180-stem*.45}Z" fill="#7d9b6a"/>
  <path class="focus-leaf" style="animation-delay:.15s" d="M100 ${180-stem*.62} C 132 ${180-stem*.62}, 152 ${162-stem*.62}, 156 ${136-stem*.62} C 126 ${138-stem*.62}, 104 ${152-stem*.62}, 100 ${180-stem*.62}Z" fill="#93b47c"/>`:""}
  ${bloom?`<g class="focus-bloom">${Array.from({length:6},(_,i)=>`<ellipse cx="100" cy="${180-stem-24}" rx="14" ry="25" fill="${i%2?"#f3a6b8":"#f8d8e2"}" transform="rotate(${i*60} 100 ${180-stem})"/>`).join("")}
    <circle cx="100" cy="${180-stem}" r="13" fill="#e8a94e"/></g>`
   :pct>.6?`<circle cx="100" cy="${180-stem-4}" r="${7+pct*7}" fill="#f3a6b8" class="focus-bud"/>`:""}
 </svg>`}
function viewFocus(){
 ensureUpgrade();const pct=focus.total?1-focus.left/focus.total:0;
 const todayMin=S.focus.sessions.filter(s=>s.date===todayISO()).reduce((a,s)=>a+s.mins,0);
 return head(t("focusH"),"Grow a plant while you focus — it blooms when the session ends 🌸")
 +`<div class="cols-2"><section class="card focus-card">
   <div class="tabs" style="margin-bottom:14px">
     ${[15,25,45,60].map(m=>`<button class="${focus.custom===m&&focus.mode==="focus"?"active":""}" data-act="focus-preset" data-m="${m}">${m}m</button>`).join("")}
     <button class="${focus.mode==="break"?"active":""}" data-act="focus-preset" data-m="5">Break 5m</button></div>
   <div id="focus-plant">${focusPlant(focus.mode==="break"?1:pct)}</div>
   <div class="focus-clock" id="focus-clock">${mmss(focus.left)}</div>
   <div class="sub" id="focus-phase" style="text-align:center">${focus.on?(focus.mode==="break"?"Rest — stretch, sip water 🍃":"Focusing… your plant is growing 🌱"):"Ready when you are"}</div>
   <div class="bar" style="margin:14px 0"><i id="focus-bar" style="width:${pct*100}%"></i></div>
   <div class="form-row" style="justify-content:center">
     <div style="flex:0 1 180px"><input id="focus-subject" value="${esc(focus.subject)}" placeholder="Focusing on…" aria-label="Focus subject"></div>
     <div style="flex:0 1 110px"><input id="focus-custom" type="number" min="1" max="180" value="${focus.custom}" aria-label="Custom minutes"></div>
     <button class="btn ghost small" data-act="focus-custom-set">Set mins</button></div>
   <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap">
     <button class="btn" data-act="focus-toggle" id="focus-toggle">${focus.on?"⏸ Pause":"▶ Start focusing"}</button>
     <button class="btn ghost" data-act="focus-reset">↺ Reset</button>
     <button class="btn peach" data-act="focus-finish">✓ Finish now</button></div></section>
  <div class="grid">
   <section class="card"><h2>Today's focus 🌿</h2>
     <div class="money-big">${todayMin}<small style="font-size:1rem"> min</small></div>
     <div class="sub">Total all time: ${S.focus.totalMin} min · ${S.focus.sessions.length} sessions · feeds your Deep work habit 💻</div>
     <div style="margin-top:12px">${[...S.focus.sessions].reverse().slice(0,8).map(s=>
       `<div class="tx-row"><span><b>${esc(s.subject)}</b><div class="sub">${fmtDate(s.date)}</div></span><b>${s.mins} min 🌸</b></div>`).join("")
       ||'<div class="empty">No sessions yet — plant your first 🌱</div>'}</div></section>
   <section class="card"><h2>Share my day 💬</h2>
     <div class="sub" style="margin:8px 0 14px">Builds a summary and opens WhatsApp — you choose who to send it to. Nothing is sent automatically.</div>
     <button class="btn wa-btn" data-act="share-day">💬 ${t("share")}</button>
     <pre class="share-preview">${esc(shareText())}</pre></section>
  </div></div>`}
function shareText(){
 ensureUpgrade();const e=dailyEntry(todayISO());
 const todayMin=S.focus.sessions.filter(s=>s.date===todayISO()).reduce((a,s)=>a+s.mins,0);
 const best=Math.max(0,...Object.values(S.streaks));
 const nf=nextFestival();
 return `🌸 My DayBloom day — ${fmtDate(todayISO())}\n`+
  `✅ Habits: ${doneCount()}/${HABIT_DEFS.length} blooming · 💧 ${S.habits.water||0}/8 glasses\n`+
  `⭐ Top 3: ${e.top3.filter(Boolean).join(" · ")||"—"}\n`+
  `🔥 Best streak: ${best} days · 🎯 Focus: ${todayMin} min · Lv. ${level()} (${S.xp} XP)`+
  (nf?`\n🪔 Next festival: ${nf[2]} ${nf[1]} in ${daysUntil(nf[0])} days`:"")}
function focusTick(){
 if(!focus.on)return;
 focus.left=Math.max(0,focus.left-1);
 const clock=$("#focus-clock"),bar=$("#focus-bar"),plant=$("#focus-plant");
 if(clock)clock.textContent=mmss(focus.left);
 const pct=focus.total?1-focus.left/focus.total:0;
 if(bar)bar.style.width=(pct*100)+"%";
 if(plant&&focus.left%5===0)plant.innerHTML=focusPlant(focus.mode==="break"?1:pct);
 if(focus.left<=0)completeFocus();
}
function completeFocus(){
 const wasBreak=focus.mode==="break";
 const elapsedSec=Math.max(0,focus.total-focus.left);
 const mins=Math.max(1,Math.round(elapsedSec/60));
 focus.on=false;clearInterval(focus.timer);
 if(wasBreak){toast("🍃 Break over — ready for another round?");focus.mode="focus";
   focus.total=focus.left=focus.custom*60;render();return}
 ensureUpgrade();
 S.focus.sessions.push({id:uid(),subject:focus.subject||"Deep work",mins,date:todayISO()});
 S.focus.totalMin+=mins;
 S.habits.deepwork=clamp((S.habits.deepwork||0)+mins,0,240);
 const xpGain=clamp(Math.round(30*elapsedSec/Math.max(focus.total,1)),1,30);
 addXP(xpGain,innerWidth/2,220);save();petalRain();sparkle(innerWidth/2,220);
 toast(`🌸 Focus complete! ${mins} min · +${xpGain} XP · Deep work habit fed`);
 focus.mode="break";focus.total=focus.left=5*60;
 if(view==="focus")render();else render();
}
window.__daybloomFocusComplete=completeFocus;

/* ---------- dashboard extras: festival / study / focus / share ---------- */
const _viewDashboard=viewDashboard;
viewDashboard=function(){
 ensureUpgrade();const nf=nextFestival();
 const nextExam=[...S.study.exams].sort((a,b)=>a.date.localeCompare(b.date)).find(e=>daysUntil(e.date)>=0);
 const dueSoon=S.study.assignments.filter(a=>!a.done&&daysUntil(a.due)<=3).length;
 const todayMin=S.focus.sessions.filter(s=>s.date===todayISO()).reduce((a,s)=>a+s.mins,0);
 return _viewDashboard()+`<div class="dash-row india-row">
  <section class="card mini hoverable festival-card"><div class="card-head"><div><h2>${t("festival")} 🪔</h2>
    <div class="sub">Indian festivals & holidays</div></div>
    <button class="icon-btn" data-act="nav" data-view="calendar" aria-label="Open Calendar">→</button></div>
    ${nf?`<div class="festival-big">${nf[2]} ${esc(nf[1])}${nf[3]?" ~":""}</div>
    <div class="sub">${fmtDate(nf[0])} · <b>${daysUntil(nf[0])===0?"today! 🎉":"in "+daysUntil(nf[0])+" days"}</b></div>
    <div class="bar" style="margin-top:10px"><i style="width:${clamp(100-daysUntil(nf[0])*2,6,100)}%;background:linear-gradient(90deg,#f2a93b,#d96c1e)"></i></div>
    ${FESTIVALS.filter(f=>f[0]>nf[0]).slice(0,1).map(f=>`<div class="sub ellipsis-line" style="margin-top:9px">Next: ${f[2]} ${esc(f[1])} · in ${daysUntil(f[0])}d</div>`).join("")}
    <div class="sub mini-foot-note">🪔 ${FESTIVALS.filter(f=>f[0]>todayISO()&&daysUntil(f[0])<=30).length} more in the next 30 days</div>`
    :'<div class="empty">—</div>'}</section>
  <section class="card mini hoverable"><div class="card-head"><div><h2>${t("studyH")}</h2>
    <div class="sub">${dueSoon} assignment${dueSoon===1?"":"s"} due in 3 days</div></div>
    <button class="icon-btn" data-act="nav" data-view="study" aria-label="Open Study">→</button></div>
    ${nextExam?`<b>${esc(nextExam.title)}</b><div class="sub">${esc(nextExam.subject)} · ${daysUntil(nextExam.date)} days left 📝</div>
    <div class="bar" style="margin-top:10px"><i style="width:${clamp(100-daysUntil(nextExam.date)*3,4,100)}%"></i></div>`
    :'<div class="empty">No exams coming 🎉</div>'}
    ${(()=>{const na=[...S.study.assignments].filter(a=>!a.done).sort((a,b)=>a.due.localeCompare(b.due))[0];
      return na?`<div class="sub ellipsis-line" style="margin-top:9px" title="${esc(na.title)}">📌 ${esc(na.title)} · ${daysUntil(na.due)<0?"overdue":daysUntil(na.due)===0?"due today":"due in "+daysUntil(na.due)+"d"}</div>`:""})()}
    <div class="sub mini-foot-note">📖 ${S.study.subjects.length} subjects · ${S.study.subjects.length?Math.round(S.study.subjects.reduce((a,s)=>a+(s.progress||0),0)/S.study.subjects.length):0}% syllabus done</div></section>
  <section class="card mini hoverable"><div class="card-head"><div><h2>${t("focusH")}</h2>
    <div class="sub">${todayMin} min focused today</div></div>
    <button class="icon-btn" data-act="nav" data-view="focus" aria-label="Open Focus">→</button></div>
    <div class="art india-art">🌱➜🌸</div>
    <div class="sub mini-foot-note">🎯 ${S.focus.sessions.length} sessions · ${S.focus.sessions.reduce((a,s)=>a+s.mins,0)} min total</div>
    <button class="btn small" data-act="nav" data-view="focus">▶ Start 25 min</button></section>
  <section class="card mini hoverable"><div class="card-head"><div><h2>Share 💬</h2>
    <div class="sub">Send your day to someone</div></div></div>
    <div class="art india-art">🪷</div>
    <div class="sub mini-foot-note">🌸 ${doneCount()} of ${HABIT_DEFS.length} habits blooming · ${S.xp} XP</div>
    <button class="btn small wa-btn" data-act="share-day">💬 ${t("share")}</button></section>
 </div>`};

/* calendar: festival footnote + upcoming list */
const _viewCalendar=viewCalendar;
viewCalendar=function(){
 const upcoming=FESTIVALS.filter(f=>f[0]>=todayISO()).slice(0,5);
 return _viewCalendar().replace("<!--fest-slot-->",`<section class="card"><h2>Upcoming festivals 🪔</h2>
  <div style="margin-top:8px">${upcoming.map(f=>`<div class="tx-row"><span><b>${f[2]} ${esc(f[1])}${f[3]?" ~":""}</b>
    <div class="sub">${fmtDate(f[0])}</div></span><span class="chip">${daysUntil(f[0])===0?"today 🎉":"in "+daysUntil(f[0])+"d"}</span></div>`).join("")}</div>
  <div class="sub" style="margin-top:10px">~ Lunar / moon-sighting festival — date can shift by a day; confirm locally. Fixed national days are exact.</div></section>`)};

/* settings: language + share */
const _viewSettings=viewSettings;
viewSettings=function(){
 return _viewSettings().replace("<!--lang-slot-->",`<section class="card"><h2>Language 🌐 भाषा · ભાષા</h2>
  <div class="sub" style="margin:8px 0 12px">Main labels in English, हिन्दी or ગુજરાતી. Money is in ₹ with Indian number formatting (₹1,25,000).</div>
  <div class="tabs">${[["en","English"],["hi","हिन्दी"],["gu","ગુજરાતી"]].map(([k,l])=>
    `<button class="${S.lang===k?"active":""}" data-act="set-lang" data-lang="${k}">${l}</button>`).join("")}</div>
  <h2 style="margin-top:20px">Marigold theme 🌼</h2>
  <div class="sub" style="margin:8px 0 12px">DayBloom's own Indian-inspired colours — turmeric, marigold, peacock teal and rose, with paisley-mandala accents. Pick the orange swatch under Colour theme above.</div>
  <button class="btn" data-act="theme" data-theme="marigold">🌼 Use Marigold</button>
  <h2 style="margin-top:20px">Share my day 💬</h2>
  <div class="sub" style="margin:8px 0 12px">Opens WhatsApp with your summary ready — you send it yourself.</div>
  <button class="btn wa-btn" data-act="share-day">💬 ${t("share")}</button></section>`)};

VIEWS.study=viewStudy;VIEWS.focus=viewFocus;
VIEWS.dashboard=viewDashboard;VIEWS.calendar=viewCalendar;VIEWS.settings=viewSettings;

/* i18n post-render: nav labels, topbar, dashboard headings */
const _render=render;
render=function(){
 ensureUpgrade();_render();
 document.documentElement.lang=S.lang==="hi"?"hi":S.lang==="gu"?"gu":"en";
 $$(".nav-btn").forEach(b=>{const s=b.querySelector("span");if(s&&I18N.en[b.dataset.view])s.textContent=t(b.dataset.view)});
 const cap=$("#capture-input");if(cap)cap.placeholder=t("capture");
 const addBtn=$("#capture-form .btn");if(addBtn)addBtn.textContent=t("add");
 const eveBtn=document.querySelector('.topbar [data-act="toggle-evening"]');
 if(eveBtn)eveBtn.textContent=S.evening?t("morningBtn"):t("eveningBtn");
 if(!document.querySelector(".lang-select")){
   const sel=document.createElement("select");sel.className="lang-select";sel.setAttribute("aria-label","Language / भाषा / ભાષા");
   sel.innerHTML=[["en","EN"],["hi","हिन्दी"],["gu","ગુજરાતી"]].map(([k,l])=>
     `<option value="${k}" ${S.lang===k?"selected":""}>${l}</option>`).join("");
   document.querySelector(".topbar")?.appendChild(sel);
 }
 const headMap={"Habits 🌿":t("habits"),"Drink water 💧":t("water"),"Library":t("libraryH"),
   "Sleep":t("sleep"),"Breathe":t("breathe"),"Life balance":t("balance"),
   "Consistency":t("consistency"),"Orchard":t("orchard")};
 $$(".card h2").forEach(h=>{const k=h.textContent.trim();if(headMap[k])h.textContent=headMap[k]});
 if(focus.on&&view==="focus"){/* keep clock live across re-renders */}
};

/* ---------- new actions / forms ---------- */
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-act]");if(!el)return;
 const act=el.dataset.act,id=el.dataset.id;ensureUpgrade();const st=S.study;
 const acts={
  "set-lang":()=>{S.lang=el.dataset.lang;save();render();
    toast(S.lang==="hi"?"🌐 भाषा: हिन्दी":S.lang==="gu"?"🌐 ભાષા: ગુજરાતી":"🌐 Language: English")},
  "exam-del":()=>{st.exams=st.exams.filter(x=>x.id!==id);save();render()},
  "subject-del":()=>{st.subjects=st.subjects.filter(x=>x.id!==id);save();render()},
  "slot-del":()=>{st.timetable=st.timetable.filter(x=>x.id!==id);save();render()},
  "assign-del":()=>{st.assignments=st.assignments.filter(x=>x.id!==id);save();render()},
  "assign-toggle":()=>{const a=st.assignments.find(x=>x.id===id);if(!a)return;a.done=!a.done;
    if(a.done){xpOnce("assign:"+id,15,e.clientX,e.clientY);sparkle(e.clientX,e.clientY);toast("✍️ Assignment done +15 XP")}save();render()},
  "revise":()=>{const s=st.subjects.find(x=>x.id===id);const td=todayISO();
    if(s.lastRev===td){toast("🔥 Already revised today — streak safe!");return}
    s.streak=(s.lastRev===addDays(td,-1))?s.streak+1:1;s.lastRev=td;
    addXP(10,e.clientX,e.clientY);sparkle(e.clientX,e.clientY);save();render();
    toast(`🔥 ${s.name} revised — ${s.streak} day streak!`)},
  "focus-preset":()=>{const m=+el.dataset.m;focus.on=false;clearInterval(focus.timer);
    focus.mode=m===5?"break":"focus";if(m!==5)focus.custom=m;
    focus.total=focus.left=m*60;render()},
  "focus-custom-set":()=>{const m=clamp(+($("#focus-custom")?.value||25),1,180);
    focus.custom=m;focus.mode="focus";focus.on=false;clearInterval(focus.timer);
    focus.total=focus.left=m*60;render();toast(`🎯 Focus set to ${m} min`)},
  "focus-toggle":()=>{focus.subject=$("#focus-subject")?.value.trim()||focus.subject;
    focus.on=!focus.on;clearInterval(focus.timer);
    if(focus.on){focus.timer=setInterval(focusTick,1000);toast("🌱 Focusing… watch it grow")}
    render()},
  "focus-reset":()=>{focus.on=false;clearInterval(focus.timer);
    focus.total=focus.left=(focus.mode==="break"?5:focus.custom)*60;render()},
  "focus-finish":()=>{focus.subject=$("#focus-subject")?.value.trim()||focus.subject;completeFocus()},
  "share-day":()=>{window.open("https://wa.me/?text="+encodeURIComponent(shareText()),"_blank","noopener");
    toast("💬 WhatsApp opened — pick who to send it to")},
 };
 if(acts[act])acts[act]();
});
document.addEventListener("submit",e=>{
 const f=e.target;if(!f.id)return;
 const fd=new FormData(f),get=k=>String(fd.get(k)||"").trim();ensureUpgrade();const st=S.study;
 if(f.id==="exam-form"){st.exams.push({id:uid(),title:get("title"),subject:get("subject"),date:get("date")});
   save();render();toast("📝 Exam added — countdown started!")}
 if(f.id==="subject-form"){st.subjects.push({id:uid(),name:get("name"),icon:get("icon")||"📘",
   color:["#a9cdea","#b9d69b","#f6c9a0","#cfc3e8","#f3c6c6","#f2a93b"][st.subjects.length%6],
   progress:0,streak:0,lastRev:""});save();render();toast("📚 Subject added")}
 if(f.id==="slot-form"){st.timetable.push({id:uid(),day:get("day"),time:get("time"),
   subject:get("subject"),mins:+get("mins")||60});save();render();toast("🗓️ Slot added")}
 if(f.id==="assign-form"){st.assignments.push({id:uid(),title:get("title"),subject:get("subject"),
   due:get("due"),done:false});save();render();toast("✍️ Assignment added")}
});
document.addEventListener("input",e=>{
 if(e.target.dataset&&e.target.dataset.subjectRange){
   const s=S.study.subjects.find(x=>x.id===e.target.dataset.subjectRange);
   if(s){s.progress=+e.target.value;save()}}
});
document.addEventListener("change",e=>{
 if(e.target.classList&&e.target.classList.contains("lang-select")){
   S.lang=e.target.value;save();render();
   toast(S.lang==="hi"?"🌐 भाषा: हिन्दी":S.lang==="gu"?"🌐 ભાષા: ગુજરાતી":"🌐 Language: English")}
 if(e.target.dataset&&e.target.dataset.subjectRange)render();
});

const _params=new URLSearchParams(location.search);
if(_params.get("view")&&VIEWS[_params.get("view")])view=_params.get("view");
if(_params.get("evening")==="1")S.evening=true;
render();
initSync();

/* ---------- Liquid Glass sidebar: live search filter + ⌘K ---------- */
document.addEventListener("input",e=>{
  if(e.target.id!=="rail-search-input")return;
  const q=e.target.value.trim().toLowerCase();let any=false;
  $$(".glass-sidebar .nav-group").forEach(g=>{
    let vis=0;
    g.querySelectorAll(".nav-btn").forEach(b=>{
      const label=(b.querySelector("span")?.textContent||"").toLowerCase();
      const hit=!q||label.includes(q)||(b.dataset.label||"").includes(q);
      b.hidden=!hit;if(hit)vis++;
    });
    g.hidden=vis===0;if(vis)any=true;
  });
  const empty=document.querySelector(".glass-sidebar .nav-empty");
  if(empty)empty.hidden=any;
});
document.addEventListener("keydown",e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
    e.preventDefault();
    if(!railExpanded)document.querySelector(".rail-chevron")?.click();
    setTimeout(()=>document.querySelector("#rail-search-input")?.focus(),60);
  }
  if(e.target.id==="rail-search-input"&&e.key==="Enter"){
    const first=document.querySelector(".glass-sidebar .nav-btn:not([hidden])");
    if(first)first.click();
  }
  if(e.target.id==="rail-search-input"&&e.key==="Escape"){
    e.target.value="";e.target.dispatchEvent(new Event("input",{bubbles:true}));e.target.blur();
  }
});

/* ---------- opening scene + living motion (parallax, tilt, glow, magnetic) ---------- */
(function motionLayer(){
  const params=new URLSearchParams(location.search);
  const forceOpening=params.get("opening")==="1";
  const seen=localStorage.getItem("daybloom-seen")==="1";
  function enterApp(){
    document.body.classList.add("entered","cascading");
    $$(".view .card,.banner").forEach((el,i)=>el.style.setProperty("--i",Math.min(i,12)));
    setTimeout(()=>document.body.classList.remove("cascading"),1800);
  }
  /* First load: full-screen opening video, then the dashboard cascades in.
     Returning users keep the short code-animated opening; reduced-motion skips
     straight in. Any video failure falls back to the code opening — entry to
     the app is never blocked. */
  function startVideoOpening(){
    const ov=document.createElement("div");ov.id="opening";ov.className="video-opening";
    ov.setAttribute("aria-label","DayBloom opening video. Tap anywhere to skip.");
    ov.innerHTML=`
      <video class="opening-video" autoplay muted playsinline preload="auto"
        poster="public/realistic/banner-morning.webp" aria-hidden="true">
        <source src="public/daybloom-opening.mp4" type="video/mp4">
      </video>
      <div class="opening-video-shade" aria-hidden="true"></div>
      <div class="opening-video-ui">
        <button type="button" class="opening-video-btn" id="opening-sound"
          aria-pressed="false" aria-label="Turn opening sound on">🔇 Sound off</button>
        <button type="button" class="opening-video-btn" id="opening-skip">Skip ✿</button>
      </div>
      <div class="opening-video-hint">Tap anywhere to enter ✿</div>
      <div class="opening-video-progress" aria-hidden="true"><span id="opening-progress-bar"></span></div>`;
    document.body.appendChild(ov);
    const video=ov.querySelector(".opening-video");
    const bar=ov.querySelector("#opening-progress-bar");
    const soundBtn=ov.querySelector("#opening-sound");
    let left=false, fellBack=false, stallTimer=null;
    function cleanup(){clearTimeout(stallTimer);video.pause();video.removeAttribute("src");
      video.querySelectorAll("source").forEach(s=>s.remove());video.load()}
    function leave(){if(left||fellBack)return;left=true;
      localStorage.setItem("daybloom-seen","1");
      ov.classList.add("leaving");enterApp();petalRain();
      setTimeout(()=>{cleanup();ov.remove()},1000)}
    function fallback(){if(left||fellBack)return;fellBack=true;
      cleanup();ov.remove();startCodeOpening()}
    video.addEventListener("timeupdate",()=>{
      if(video.duration&&isFinite(video.duration))
        bar.style.width=Math.min(100,video.currentTime/video.duration*100)+"%"});
    video.addEventListener("ended",leave);
    video.addEventListener("error",fallback,true);
    video.addEventListener("playing",()=>clearTimeout(stallTimer));
    // If nothing is playing within a few seconds, don't keep the user waiting.
    stallTimer=setTimeout(()=>{if(video.currentTime<.1)fallback()},4500);
    // Absolute safety net: never hold the opening longer than the clip + slack.
    setTimeout(()=>{if(!left&&!fellBack)(video.currentTime>.5?leave:fallback)()},14000);
    ov.addEventListener("click",leave);
    ov.querySelector("#opening-skip").addEventListener("click",e=>{e.stopPropagation();leave()});
    soundBtn.addEventListener("click",e=>{e.stopPropagation();
      video.muted=!video.muted;
      soundBtn.textContent=video.muted?"🔇 Sound off":"🔊 Sound on";
      soundBtn.setAttribute("aria-pressed",String(!video.muted));
      soundBtn.setAttribute("aria-label",video.muted?"Turn opening sound on":"Mute opening sound");
      if(!video.muted)video.play().catch(()=>{})});
    ov.addEventListener("keydown",e=>{
      if(e.key==="Escape")leave()});
    const playAttempt=video.play();
    if(playAttempt&&playAttempt.catch)playAttempt.catch(fallback);
  }
  function startCodeOpening(){
    const ov=document.createElement("div");ov.id="opening";ov.setAttribute("role","button");
    ov.setAttribute("aria-label","Enter DayBloom");ov.tabIndex=0;
    if(S.evening)ov.classList.add("evening");
    ov.innerHTML=`
      <img class="opening-photo" data-depth="8" src="${bannerPhoto()}" alt="" aria-hidden="true">
      <div class="opening-shade" aria-hidden="true"></div>
      ${Array.from({length:26},(_,i)=>{const sz=9+(i%4)*4;
        return `<span class="opening-petal" style="left:${(i*41)%100}%;width:${sz}px;height:${sz}px;
        background:${["#f3c6c6","#f6c9a0","#fff3f6","#f2dd9b"][i%4]};
        animation-duration:${5+(i%6)*1.3}s;animation-delay:${-(i*.7)}s;opacity:.9"></span>`}).join("")}
      <div class="opening-center" data-depth="6">
        <svg class="sprout" viewBox="0 0 200 190" aria-hidden="true">
          <path class="stem" d="M100 182 C 100 140, 98 112, 100 78" stroke="#5d7d4a" stroke-width="7" fill="none" stroke-linecap="round"/>
          <path class="leaf l" d="M100 122 C 66 122, 46 104, 42 74 C 74 76, 96 92, 100 122Z" fill="#7d9b6a"/>
          <path class="leaf r" d="M100 108 C 134 108, 154 90, 158 60 C 126 62, 104 78, 100 108Z" fill="#93b47c"/>
          <g class="bloom">${Array.from({length:6},(_,i)=>{
            const a=i*60;return `<ellipse cx="100" cy="38" rx="15" ry="27" fill="${i%2?"#f3c6c6":"#f8d8e2"}"
              transform="rotate(${a} 100 62)"/>`}).join("")}
            <circle cx="100" cy="62" r="14" fill="#e8a94e"/></g>
          <ellipse cx="100" cy="184" rx="46" ry="7" fill="rgba(93,125,74,.35)"/>
        </svg>
        <div class="opening-name">${"DayBloom".split("").map((c,i)=>
          `<span style="animation-delay:${1.55+i*.09}s">${c}</span>`).join("")}</div>
        <div class="opening-tag">Your soft life planner — habits, days & dreams, blooming together 🌿</div>
        <div class="opening-hint">Tap anywhere to enter ✿</div>
      </div>`;
    document.body.appendChild(ov);
    // parallax: layers follow pointer/touch at different depths (3D-feeling)
    let tx=0,ty=0,cx=0,cy=0,raf=null;
    const layers=$$("#opening [data-depth]");
    function loop(){cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
      layers.forEach(el=>{const d=+el.dataset.depth;
        el.style.transform=`translate3d(${cx*d}px,${cy*d*.6}px,0)`});
      if(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)raf=requestAnimationFrame(loop);else raf=null}
    ov.addEventListener("pointermove",e=>{
      tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;
      if(!raf)raf=requestAnimationFrame(loop)});
    let left=false;
    function leave(){if(left)return;left=true;localStorage.setItem("daybloom-seen","1");
      ov.classList.add("leaving");enterApp();petalRain();
      setTimeout(()=>ov.remove(),1000)}
    ov.addEventListener("click",leave);
    ov.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")leave()});
    setTimeout(leave,seen&&!forceOpening?1500:3800); // returning users: near-instant
  }
  if(reduced||(params.get("view")&&!forceOpening)){enterApp()}
  else if(seen&&!forceOpening){startCodeOpening()} // returning: short opening, as before
  else{startVideoOpening()} // first load (or ?opening=1): the opening video

  /* cursor glow + petal trail */
  if(!reduced&&matchMedia("(pointer:fine)").matches){
    const glow=document.createElement("div");glow.id="cursor-glow";document.body.appendChild(glow);
    let gx=-400,gy=-400,px=gx,py=gy,lastPetal=0;
    addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY;
      const now=performance.now();
      if(now-lastPetal>170&&Math.random()<.55){lastPetal=now;
        const p=document.createElement("span");p.className="trail-petal";const sz=7+Math.random()*7;
        p.style.cssText=`left:${px}px;top:${py}px;width:${sz}px;height:${sz}px;
          background:${["#f3c6c6","#f6c9a0","#c4dda6"][Math.floor(Math.random()*3)]};
          --tx:${(Math.random()-.5)*70}px`;
        document.body.appendChild(p);setTimeout(()=>p.remove(),1550)}});
    (function glowLoop(){gx+=(px-gx)*.09;gy+=(py-gy)*.09;
      glow.style.left=gx+"px";glow.style.top=gy+"px";requestAnimationFrame(glowLoop)})();
  }

  /* 3D tilt on cards + parallax banner + magnetic buttons (delegated, survives re-renders) */
  if(!reduced){
    document.addEventListener("pointermove",e=>{
      const card=e.target.closest(".card.hoverable,.vision-card,.goal-card");
      if(card){const r=card.getBoundingClientRect();
        const rx=((e.clientY-r.top)/r.height-.5)*-7, ry=((e.clientX-r.left)/r.width-.5)*9;
        card.style.transform=`perspective(850px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`}
      const banner=e.target.closest(".banner");
      if(banner){const scene=banner.querySelector(".scene"),r=banner.getBoundingClientRect();
        if(scene)scene.style.transform=`scale(1.07) translate(${((e.clientX-r.left)/r.width-.5)*-18}px,${((e.clientY-r.top)/r.height-.5)*-8}px)`}
      const btn=e.target.closest(".btn");
      if(btn){const r=btn.getBoundingClientRect();
        btn.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.14}px,${(e.clientY-r.top-r.height/2)*.22-2}px) scale(1.04)`}
    });
    document.addEventListener("pointerout",e=>{
      const card=e.target.closest(".card.hoverable,.vision-card,.goal-card");
      if(card&&!card.contains(e.relatedTarget))card.style.transform="";
      const btn=e.target.closest(".btn");
      if(btn&&!btn.contains(e.relatedTarget))btn.style.transform="";
      const banner=e.target.closest(".banner");
      if(banner&&!banner.contains(e.relatedTarget)){
        const scene=banner.querySelector(".scene");if(scene)scene.style.transform="scale(1.06)"}
    });
  }
})();

/* ---------- offline shell (PWA-lite): cache static assets, never /api ---------- */
if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
  addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
