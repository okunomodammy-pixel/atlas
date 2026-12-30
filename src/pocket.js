// Keep the user's chosen projection for this visit, independently of lesson cameras.
let mapChoice="globe";
function chapter(title,kicker,colour){
  return `<header class="atlas-banner ${colour}"><small>${kicker}</small><h2>${title}</h2>
    <svg viewBox="0 0 320 65" aria-hidden="true">
    <circle fill="#ffd081" cx="244" cy="36" r="31"/>
    <path fill="#ed865b" d="M0 56L65 28 95 40 127 26 158 38 215 16 268 46 304 25 320 39V65H0Z"/>
    <path fill="#22787b" d="M0 43L33 39 70 47 111 44 160 52 195 36 225 42 288 30 320 45V65H0Z"/>
    <path stroke="#fff3c4" fill="none" stroke-dasharray="4 4" d="M12 57Q114 -20 186 21"/>
    <path fill="#fff3c4" d="M175 10l30 14-31 2 10-6z"/>
    <path fill="#102f40" d="M0 56Q52 45 88 56T193 56T320 49V66H0Z"/>
    </svg></header>`;
}
function quickMenu(){
  const actions=[
    ["Explore the globe",()=>{mapChoice="globe";S.rot=[-10,-10,0];setMode("explore");setProjection("globe");}],
    ["Surprise me",()=>{setMode("explore");ACT.random();}],
    ["Nigeria journey",()=>{useJourney("nigeria-again");setMode("journeys");}],
    ["State postcards",ACT.postcards],
    ["Field trips",ACT.field],
    ["Family film",()=>renderFilm(filmCount()?filmNext():-1)],
    ["Trade & migration",()=>ACT.trade({dataset:{c:byKey.get(S.sel)?.c3||"NGA"}})],
    ["Border trails",ACT.trails],
    ["Lesson remix",ACT.reviewRound],
    ["Print a lesson",ACT.sheets],
    ["Measure distance",()=>setMode("tools")],
    ["All lessons",()=>setMode("course")],
    ["The negotiating table",ACT.summit],
    ["Today’s question",()=>setMode("today")],
    ["The Phone in Your Hand",()=>ACT.jopen({dataset:{j:"phone-in-hand"}})],
    ["Spin the globe",ACT.spin],
    ["Things to find",ACT.findAll],
    ["The AI race",ACT.race],
    ["Travel in time",()=>ACT.time()],
    ["Drop the pin",()=>playStart("pin")],
    ["Which came first?",()=>playStart("first")],
    ["The borehole",()=>playStart("borehole")],
    ["Mystery country",()=>playStart("mystery")],
    ["More or less?",()=>playStart("more")],
    ["The family chat",()=>playStart("forwarded")],
    ["Forwarded many times",()=>playStart("forwarded")],
    ["Map tools",()=>setMode("tools")],
    ["About & sources",()=>setMode("about")]
  ];
  const o=$("#overlay");
  o.innerHTML=`<div class="dialog pocket-menu" role="dialog" aria-modal="true" aria-labelledby="pocket-title">
    <div class="map-head"><h2 id="pocket-title">Where to?</h2><button data-jump="-1">Close</button></div>
    <div class="pocket-links">${actions.map(([title],i)=>`<button data-jump="${i}">${title}</button>`).join("")}</div>
    <p class="src">Tap the atlas title to return here. On a keyboard, press Ctrl or ⌘ with K.</p></div>`;
  o.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{
    closeOverlay();
    actions[Number(b.dataset.jump)]?.[1]();
  });
  openOverlay("#pocket-title");
}
$("#jump").onclick=$("#quickbtn").onclick=quickMenu;
document.addEventListener("keydown",e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"&&$("#overlay").hidden){
    e.preventDefault();quickMenu();
  }
});
$("#splitbtn").onclick=()=>{
  setMapHeight(innerHeight*.43);
  setTimeout(()=>refit(true),motionTime(280));
};
$("#layerDone").onclick=()=>{toggleLayers(false);$("#layersbtn").focus();};
const presets={simple:["labels"],physical:["labels","rivers","phys","seas"],city:["labels","cities"],grid:["labels","lines","seas","rivers"]};
function markStyle(){
  document.querySelectorAll("[data-style]").forEach(b=>{
    const keys=presets[b.dataset.style];
    b.setAttribute("aria-pressed",String([...document.querySelectorAll("#layers input")].every(i=>i.checked===keys.includes(i.id.slice(2)))));
  });
}
document.querySelectorAll("[data-style]").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("#layers input").forEach(i=>i.checked=presets[b.dataset.style].includes(i.id.slice(2)));
  applyLayers();render();markStyle();
});
$("#layers").addEventListener("change",markStyle);
$("#layersbtn").addEventListener("click",markStyle);
ACT.demoFlight=b=>{
  const name=b.dataset.city,point={London:[-.1276,51.5072],Accra:[-.187,5.6037],Nairobi:[36.82,-1.29]}[name];
  ACT.distStart();
  S.tool.onMap(LAGOS);S.tool.onMap(point);
  setPins([{c:LAGOS,t:"Lagos"},{c:point,t:name}]);
  flyTo({type:"LineString",coordinates:[LAGOS,point]},{pad:.72,maxk:15});
  $("#flightout").insertAdjacentHTML("afterbegin",`<h3>Lagos → ${name}</h3>`);
  $("#flightout").scrollIntoView({block:"start"});
};
