// Shared covers, discovery library and per-explorer passport.
const editionTitle=(label,first,last)=>`<header class="edition-head"><small>${label}</small><h2>${first} <em>${last}</em></h2></header>`;
const editionArt=`<svg class="edition-art" aria-hidden="true" viewBox="0 0 400 143">
<path fill="#f9dfbf" d="M0 0h400v143H0z"/>
<circle cx="294" cy="65" r="51" fill="#fbaa4c"/>
<path fill="#db8054" d="m0 73 43-22 42 16 47-31 96 39 93-31 79 31v68H0z"/>
<path fill="#247470" d="M0 60q55 6 107 23t143-4 150-16v80H0z"/>
<path fill="#103347" d="M0 110h400v33H0z"/>
<path stroke="#ffe6b7" stroke-dasharray="20 9" stroke-width="2" d="M0 131h400"/>
<path fill="#103347" d="M343 112l5-62q-16 6-28 25 1-19 20-29-14-3-26 2 8-13 31-9-13-14-21-15 15-4 28 12 16-18 31-14-16 6-22 17 21-3 28 14-17-9-30-6 15 12 14 26-10-17-20-20l-1 59z"/>
<path fill="#102c40" d="M25 104V48h38v56h-5V55H30v49z"/><path fill="#fff3d6" d="M21 30h49v40H21z"/><path fill="#176357" d="M21 30h16v40H21zm32 0h17v40H53z"/>
<path stroke="#233d46" fill="none" stroke-width="2" stroke-dasharray="3 5" d="M75 46Q155-12 228 36"/>
<path fill="#bd4423" d="m220 24 21 19-28-2 11-6z"/>
<g stroke="#102c40" stroke-width="3" stroke-linejoin="round">
<path fill="#ef6332" d="M110 106V66h104V51h35l18 31 17 6v18z"/>
<path fill="#fff3d6" d="M222 59h22l12 22h-34z"/>
<path fill="#ffc463" d="M108 61h98v35h-98z"/><path d="M108 72h98m-98 12h98m-63-23v35m28-35v35"/>
<g fill="#e55028" stroke-width="1.6">${Array.from({length:8},(_,i)=>`<circle cx="${116+i*12}" cy="56" r="6"/>`).join("")}</g>
<path fill="#132c39" d="M104 100h184v7H104z"/>
<g fill="#112637"><circle cx="135" cy="108" r="14"/><circle cx="254" cy="108" r="14"/></g>
<g fill="#ffe2a0"><circle cx="135" cy="108" r="7"/><circle cx="254" cy="108" r="7"/></g></g></svg>`;
const readingLists=[
  ["All",""],["World affairs","thread sea"],["History","time"],["Journeys","journey"],["Technology","ai"],["Places","find spin"],["Questions","today"]
];
function shelfRows(i){
  const tags=readingLists[i][1].split(" ");
  const list=stories().filter(s=>!i || tags.includes(s.ref.split("/")[0]));
  // Interleave subjects so the first page samples more than one collection.
  const groups=new Map();
  for(const s of list){
    if(!groups.has(s.kind))groups.set(s.kind,[]);
    groups.get(s.kind).push(s);
  }
  const pages=[];
  while(pages.length<list.length)for(const g of groups.values())if(g.length)pages.push(g.shift());
  return pages;
}
function savedRefs(){
  return Array.isArray(saved.readLater)?saved.readLater.filter(x=>typeof x==="string" && storyBy(x)):[];
}
function bookmarkButton(ref){
  const marked=savedRefs().includes(ref);
  return `<button class="bookmark" data-act="keepStory" data-ref="${esc(ref)}" aria-pressed="${marked}" aria-label="Save to Passport · ${esc(storyBy(ref).t)}">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg></button>`;
}
function libraryList(items){
  return `<ul class="today-list library-list">${items.map(s=>`<li><button class="today-row find-row" data-act="storyOpen" data-ref="${esc(s.ref)}">${findIcon(s.art,s.colour)}<span><small>${esc(s.kind)}${s.where?" · "+esc(s.where):""}</small><b>${esc(s.t)}</b></span></button>${bookmarkButton(s.ref)}</li>`).join("")}</ul>`;
}
ACT.keepStory=b=>{
  const ref=b.dataset.ref;
  if(!storyBy(ref))return;
  const refs=savedRefs(), remove=refs.includes(ref);
  saved.readLater=remove?refs.filter(r=>r!==ref):[ref,...refs];store.set(saved);
  const y=panel.scrollTop;
  if(S.mode==="passport"){MODES.passport();panel.scrollTop=y;}
  else {
    b.setAttribute("aria-pressed",String(!remove));
    const msg=$("#save-info");
    if(msg)msg.textContent=remove?"Removed from Passport":"Saved to Passport";
  }
};
function shelfPage(i,page){
  const items=shelfRows(i),n=6,start=n*page;
  return `${libraryList(items.slice(start,start+n))}
    <div class="shelf-pages"><button class="btn" data-act="shelfPage" data-cat="${i}" data-page="${page-1}" ${page?"":"disabled"}>Previous</button>
    <span>${page+1} / ${Math.ceil(items.length/n)}</span>
    <button class="btn" data-act="shelfPage" data-cat="${i}" data-page="${page+1}" ${start+n>=items.length?"disabled":""}>Next</button></div>`;
}
ACT.shelfPage=b=>{
  const i=+b.dataset.cat;
  panel.querySelectorAll(".subjects button").forEach((t,j)=>t.setAttribute("aria-pressed",String(i===j)));
  $("#shelf").innerHTML=shelfPage(i,+b.dataset.page);
  $("#shelf-title").focus({preventScroll:true});
  $("#shelf-title").scrollIntoView({block:"start"});
};
MODES.discover=()=>{
  setPanel(`<div class="edition-hub">
    ${editionTitle("The Lagos desk · Field notes","Look","closer.")}
    <article class="edition-lead">${editionArt}<div>
    <small>West Africa · Trade & diplomacy</small>
    <h3>Can a tomato survive three borders?</h3>
    <p>“By the time we reach Accra, I’ll be selling stew.” Aunty Sade is stuck in a queue. You’ve got three moves to get four neighbours to agree on inspections.</p>
    <button class="btn primary" data-act="startBorder">Take the chair →</button>
    <button class="lnk" data-mode-go="politics">Study the politics</button></div></article>
    <h3 id="shelf-title" tabindex="-1">Browse the stories</h3>
    <small id="save-info" role="status">Use the bookmark to save a story to Passport.</small>
    <div class="subjects">${readingLists.map(([title],i)=>`<button class="chip" data-act="shelfPage" data-cat="${i}" data-page="0" aria-pressed="${!i}">${title}</button>`).join("")}</div>
    <div id="shelf">${shelfPage(0,0)}</div>
    <h3>Explore with the family</h3><p>Aunty Sade follows the money, Teni follows the people, Uncle Bayo guesses the size and Mei looks ahead to 2050. They have questions about every country.</p>
    ${kinCard(byKey.get(countryOfDay()))}${guideCover(byKey.get(byC3.get("RWA")))}${guideCover(byKey.get(byC3.get("NGA")))}
    <h3>Family stories</h3>${filmInvite()}${labCover()}
  </div>`);
};
ACT.startBorder=()=>{ACT.summit();ACT.deal({dataset:{id:0}});};
MODES.passport=()=>{
  const countries=UNKEYS().filter(k=>saved.seen.includes(k)),notes=[];
  for(const j of journeyList())for(const stop of j.stops){
    const note=saved.journeys?.[j.id]?.notes?.[stop.id];
    if(typeof note==="string" && note.trim())notes.push(`<blockquote>${esc(note)}<cite>${esc(stop.name)} · ${esc(j.title)}</cite></blockquote>`);
  }
  const stamps=Object.keys(dispatches).filter(k=>saved.stamps?.[k]);
  const list=savedRefs().map(storyBy),passed=COURSE_IDS.filter(k=>saved.checks[k]!=null).length;
  setPanel(`<div class="edition-hub">
    ${editionTitle("Explorer · "+esc(activeExplorer()?.name||"My explorer"),"My","passport.")}
    <section class="passport-cover"><button class="passport-me" data-act="profileDesk" aria-label="Change your picture">${explorerFace(activeExplorer()?.icon)}</button><small>Mental Map Atlas</small>
    <b>${countries.length} <i>of ${UNKEYS().length}</i></b>countries opened
    <p>${passed} lesson checks passed · ${stamps.length} stamps</p>
    <button class="btn" data-act="profileDesk">Profiles & backups</button></section>
    ${stickerBook()}${reviewCard()}
    <h3>Saved stories</h3>${list.length?libraryList(list):"<p>Bookmark a story in Discover to keep it here.</p>"}
    <button class="btn" data-mode-go="discover">Browse Discover →</button>
    ${filmCount()?`<h3>My family film</h3>${filmInvite()}`:""}
    <h3>My field notes</h3>${notes.join("")||"<p>Write a note at a journey stop and it will appear here.</p>"}
    ${journeyList().map(journeyRow).join("")}
    <h3>Postcard collection</h3>
    <div class="subjects">${stamps.map(k=>`<button class="stamp-link" data-act="postcard" data-place="${esc(k)}">${esc(k)}</button>`).join("")}</div>
    <button class="btn" data-act="postcards">All Nigerian postcards</button>
    <h3>Where I’ve been</h3>${progressBars()}
    <p class="src">Progress stays with this explorer in this browser. Use Profiles & backups to take a copy with you.</p>
    <div class="btnrow"><button class="btn" data-mode-go="tools">Map tools</button><button class="btn" data-mode-go="about">About & sources</button></div>
  </div>`);
};
ACT.profileDesk=()=>$("#explorersbtn").click();

// Reading mode covers the map but keeps its dimensions and camera intact.
const focusRead=$("#focus-read"), mainAtlas=$("#main");
function focusArticle(active){
  mainAtlas.classList.toggle("paper-open",active);
  focusRead.setAttribute("aria-pressed",String(active));
  focusRead.textContent=active?"Split view":"Full page";
}
focusRead.addEventListener("click",()=>focusArticle(!mainAtlas.classList.contains("paper-open")));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && $("#overlay").hidden && !mainAtlas.classList.contains("map-focus") && mainAtlas.classList.contains("paper-open"))focusArticle(false);
});
// The same reader stays in its grid cell, keeping selections, scroll and unsaved inputs.
const returnNotes=$("#map-return"), artButton=$("#map-art");
function foldNotes(home=false){
  if(mainAtlas.classList.contains("map-focus"))return;
  const title=panel.querySelector("h2,.q")?.textContent.trim();
  returnNotes.querySelector("span").textContent=home?"Open field notes":("Resume · "+(title||"Reading"));
  artButton.hidden=!(S.mode==="explore" && !S.sel && panel.querySelector(".globe-row"));
  mainAtlas.classList.add("map-focus");
  $("#side").inert=true;
  refit(true,true);
  if(!home)returnNotes.focus({preventScroll:true});
}
function unfoldNotes(resume=true){
  if(!mainAtlas.classList.contains("map-focus"))return;
  mainAtlas.classList.remove("map-focus");
  $("#side").inert=false;
  refit(true,resume);
  if(resume)$("#mapbtn").focus({preventScroll:true});
}
returnNotes.onclick=()=>unfoldNotes();
artButton.onclick=()=>{
  showStoryPins=!showStoryPins;
  artButton.setAttribute("aria-pressed",String(showStoryPins));
  drawFinds();
};
const editionPanel=setPanel;
setPanel=function(html){
  unfoldNotes(false);
  focusArticle(false);
  editionPanel(html);
  const canRead=COURSE_IDS.includes(S.mode)||S.mode==="about"||S.mode==="explore"||
    ["today","find","race","time","thread","sea","guide"].includes(S.mode);
  focusRead.hidden=!canRead;
};
const editionRoom=quizHome;
quizHome=function(){
  editionRoom();
  const banner=panel.querySelector(".atlas-banner");
  if(!banner)return;
  banner.outerHTML=editionTitle("The game room","Come and","play.");
  const old=panel.querySelector(".play-old summary b");
  if(old)old.textContent="More map games & quizzes";
  const h=[...panel.querySelectorAll("h3")].find(t=>t.textContent==="Something with more to it");
  if(h)h.textContent="Stories, puzzles & decisions";
  focusPanel();
};
