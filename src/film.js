// A fictional family edits a birthday film. Geography comes from the embedded
// atlas. Scene IDs also serve as durable per-explorer edit decisions.
const filmScenes = [
  {
    id: "Lagos",
    place: "Lagos",
    title: "Why Uncle missed lunch",
    hook: "Mum’s birthday film opens with her favourite family argument. Could Uncle really have made it across Lagos Lagoon in five minutes?",
    chat: [["Teni","Mum said no party for her 60th. So we’re making her a film. You’re our editor."],["Bayo","There she is in yellow, waving from the other shore. Five minutes later, I arrived."],["Teni","Uncle, we had washed the plates. Show our editor how you got across in a Corolla."]],
    prompt: "Which shot explains the delay?",
    answer: 1,
    options: ["Draw a straight line across the lagoon","Follow the road to a bridge"],
    replies: [["Teni","Beautiful shot. At what point does his Corolla become a canoe?"],["Bayo","Leave the traffic in. I’ve waited thirty years to clear my name."]],
    note: "A short line across Lagos Lagoon can be a long trip by road. Where you can cross matters as much as how far apart the two shores look.",
    caption: "She saved him a plate. He still talks about the traffic.",
    source: "Lagos field note · water and movement",
    visual: "lagoon",
    hint: "Trace a route a car can take. Where does the road cross the water?"
  },
  {
    id: "Kaduna",
    place: "Kaduna",
    title: "One photo, two names",
    hook: "Mum’s handwriting and Uncle’s memory disagree about a photograph.",
    chat: [["Bayo","Kaduna, 1989. The day your mum borrowed my sunglasses."],["Teni","She wrote ZARIA on the back. Twice."],["Bayo","She can write it a third time. I still want my glasses."]],
    prompt: "Which caption can make both names fit?",
    answer: 0,
    options: ["Zaria, Kaduna State","Zaria, a district of Kaduna city"],
    replies: [["Bayo","Thank you. Now can we investigate the sunglasses?"],["Teni","I tried putting one pin on both cities. The map has refused to cooperate."]],
    note: "Kaduna is the name of a state and its capital. Zaria is a separate city farther north in that same state. The two dots are about 69 km apart in a straight line.",
    caption: "Zaria, Kaduna State. The sunglasses are still missing.",
    source: "Natural Earth · populated places and state boundaries",
    visual: "kaduna",
    hint: "Find both dots inside the shaded state. A city and a state can share a name."
  },
  {
    id: "Kogi",
    place: "Lokoja · Kogi",
    title: "Rewind the river",
    hook: "The editor reversed Mum’s boat trip south from Lokoja.",
    chat: [["Teni","This was Mum’s first boat trip. She says they went south."],["Bayo","In my version one river splits in two."],["Teni","In your version a fish jumps out of the boat and back into the river."]],
    prompt: "How should the film follow the current at Lokoja?",
    answer: 1,
    options: ["Up the two arms of the Y","From the join down the stem"],
    replies: [["Bayo","We’ve sent the audience in two directions. Who is collecting them?"],["Teni","Fixed. Even the birds are looking relieved."]],
    note: "At Lokoja the Benue meets the Niger. Water arrives from the east and north-west, then flows south towards the Niger Delta. The Y is a handy way to draw the journey from memory.",
    caption: "Two rivers meet. One very patient editor presses reverse.",
    source: "Lokoja field note · Niger–Benue confluence",
    visual: "rivers",
    hint: "Find the two branches that meet at Lokoja. South is down the page."
  },
  {
    id: "Edo",
    place: "Benin City · Edo",
    title: "Does the cake need a passport?",
    hook: "The baker sent a pin for Benin City. Uncle Bayo is heading for the border.",
    chat: [["Bayo","I’m leaving Lagos for the cake. Passport, cash, cooler. Anything else?"],["Teni","Uncle, read the whole address on the receipt."],["Bayo","Benin City, Edo State. Why is the driver going east? The border is west!"]],
    prompt: "Which country goes under the baker’s video?",
    answer: 0,
    options: ["Nigeria","Republic of Benin"],
    replies: [["Bayo","I’ve put the passport away. The fork is staying."],["Teni","That’s a different Benin! I’ve called the driver. He’s turning round."]],
    note: "Benin City is the capital of Edo State in Nigeria. The Republic of Benin is a separate country to Nigeria’s west. A city name alone can send your search across a border.",
    caption: "Benin City, Edo State, Nigeria. One cake. Zero border crossings.",
    source: "State capitals · Natural Earth and the Benin profile",
    visual: "west",
    hint: "Find Lagos. The Republic of Benin lies west of it. Is the baker’s pin on that side?"
  },
  {
    id: "BEN",
    place: "Benin",
    title: "A stamp from Cotonou",
    hook: "Mum posted a letter in Cotonou. Uncle wants to call it a letter from the capital.",
    chat: [["Teni","This one really did cross a border. Mum posted it from Cotonou, in the Republic of Benin."],["Bayo","I’ve written ‘Greetings from the capital’. The government works there."],["Prints","I have 200 programmes in the printer. Please settle this before I press the green button."]],
    prompt: "Which city is the official capital of the Republic of Benin?",
    answer: 1,
    options: ["Cotonou","Porto-Novo"],
    replies: [["Prints","I caught it at copy number one. We’ll call it ‘Letters from Cotonou’ instead."],["Bayo","Fine. ‘Letters from Cotonou’. I liked my first title."]],
    note: "Porto-Novo is the official capital. Cotonou is the seat of government and a major coastal city. A busy city with government offices can be a very convincing decoy.",
    caption: "Letters from Cotonou. The capital is Porto-Novo.",
    source: "Benin country profile · people and cities",
    visual: "west",
    hint: "Mum says she’s going to a different city tomorrow. Which of the two names is left?"
  },
  {
    id: "GHA",
    place: "Ghana",
    title: "One beat short",
    hook: "A lunch receipt from Lomé puts a missing stop back into Mum’s road trip.",
    chat: [["Teni","Mum kept this receipt from Lomé. She even circled the price of the fish."],["Bayo","My soundtrack has three beats. Nigeria, Benin, Ghana."],["Teni","Then find a fourth beat. We’re travelling west from Lagos to Accra."]],
    prompt: "Which country do we cross just after Benin?",
    answer: 0,
    options: ["Togo","Côte d’Ivoire"],
    replies: [["Bayo","Give Togo the drum solo."],["Teni","That takes us past Ghana. Uncle, play the beat again."]],
    note: "Going west from Nigeria along the Gulf of Guinea, you pass Benin, Togo and then Ghana. Lomé is Togo’s capital. Côte d’Ivoire lies on Ghana’s other side.",
    caption: "Lomé gets its beat back. Mum would have noticed.",
    source: "Embedded land borders and capitals · Gulf of Guinea",
    visual: "west",
    hint: "Read the coast from right to left. Look for the narrow strip containing Lomé."
  },
  {
    id: "CHN",
    place: "China",
    title: "Mei’s lunch in 2050",
    hook: "Mum’s friend Mei calls from China. Uncle has borrowed the neighbours’ chairs for a chart.",
    chat: [["Mei","Your mum and I promised to meet for lunch every year until 2050. Does a video call count?"],["Bayo","I’m filming a chart for Mei. These 100 chairs stand for everyone in China in 2026."],["Teni","Each chair must represent the same number of people in both shots. The neighbours are waiting."]],
    prompt: "What should Uncle do for the 2050 shot?",
    answer: 1,
    options: ["Add 11 chairs","Take away about 11 chairs"],
    replies: [["Mei","You can bring the extra chairs to my lunch. You’ll need a smaller table for the projection."],["Bayo","The neighbours are delighted. Please tell them about rounding before they count."]],
    note: "The UN’s medium projection puts China at about 1.41 billion people in 2026 and 1.26 billion in 2050. That leaves roughly 89 chairs out of 100. The chairs stand for population size, not the fate of individual people.",
    caption: "Mei and Mum are still planning lunch. Keep two seats for them.",
    source: "UN World Population Prospects 2024 · medium projection",
    visual: "chairs",
    hint: "The UN projects about 1.41 billion people in 2026 and 1.26 billion in 2050. Divide the second number by the first and multiply by 100."
  },
  {
    id: "NGA",
    place: "Nigeria",
    title: "Who gets the microphone?",
    hook: "Five relatives are in the photograph. The one in the middle by age gets to give the speech.",
    chat: [["Teni","Mum wants the person at the median age to speak. I’ve lined us up from youngest to oldest."],["Bayo","I added our ages and divided by five. Twenty-four. Where’s the 24-year-old?"],["Teni","Uncle, there are five of us in the photo. Please don’t invent a sixth."]],
    prompt: "Which relative gets the microphone?",
    answer: 0,
    options: ["The 18-year-old","The 24-year-old"],
    replies: [["Teni","That’s me. My speech will be eight seconds long."],["Bayo","I found the average. Teni found the middle. She gets the microphone."]],
    note: "The middle of the ordered list is 18. The arithmetic mean is 24. The UN’s 2026 projection for Nigeria’s median age is about 18, while China’s is about 41. These five fictional relatives illustrate the calculation only.",
    caption: "Teni gets the microphone. Uncle gets eight seconds.",
    source: "UN World Population Prospects 2024 · 2026 medium projection",
    visual: "ages",
    hint: "Cross out the youngest and oldest together. Repeat until one person remains."
  },
  {
    id: "FCT",
    place: "Abuja · FCT",
    title: "Who’s behind the camera?",
    hook: "One final caption on a family tape dated 1992. The printer remembers a little too much.",
    chat: [["Teni","Mum is waving in Abuja. Someone off camera says ‘Welcome to the new capital’."],["Bayo","In 1992? I was living in Lagos. Nobody told me the capital had moved."],["Prints","You were told. You argued for forty minutes. I was in the car."]],
    prompt: "Which caption belongs on the 1992 tape?",
    answer: 1,
    options: ["Lagos is still the federal capital","Abuja is already the federal capital"],
    replies: [["Teni","Play it back. You can hear someone in the car correcting him in real time."],["Teni","Good. One small thing. How does the printer know who was in the car?"]],
    note: "Abuja became Nigeria’s capital in 1991. It sits in the Federal Capital Territory, which is separate from the 36 states. Lagos had been the federal capital.",
    caption: "Abuja, 1992. A familiar voice is just out of shot.",
    source: "Federal Capital Territory profile · Nigeria atlas",
    visual: "capital",
    hint: "Nigeria moved its federal capital in 1991. Is the recording before or after that move?"
  }
];

const filmTitle="Mummy Is Not in This Group";

const familyCast={
  Teni:["Teni","#f5b752","#7c4027"],
  Bayo:["Uncle Bayo","#83c6b8","#603426"],
  Prints:["Lagos Prints","#f29576","#8b4c32"],
  Mei:["Mei","#a8b7ea","#e0a477"],
  Mum:["Mummy","#f29576","#8b4c32"]
};
function familyIcon(who) {
  const [,bg,skin]=familyCast[who], uncle=who==="Bayo", mum=who==="Mum";
  return `<svg class="family-icon" aria-hidden="true" viewBox="0 0 48 48">
    <rect width="48" height="48" fill="${bg}"/>
    ${who==="Prints" ? '<path fill="#382842" d="M14 7h20v9H14zM7 17h34v17H7z"/><path fill="#fff1d1" d="M14 26h20v15H14z"/><path stroke="#392146" stroke-width="2" d="M17 31h14m-14 5h10"/><circle cx="35" cy="21" r="2" fill="#75e6ca"/>' :
    `<path fill="#282039" d="M3 50Q5 34 24 34T45 50"/><path fill="${skin}" d="M19 30h10v10l-5 5-5-5z"/>
    ${who==="Teni"?'<g fill="#282039"><circle cx="12" cy="12" r="10"/><circle cx="36" cy="12" r="10"/><circle cx="24" cy="17" r="15"/></g>':who==="Mei"?'<rect x="8" y="5" width="32" height="32" rx="13" fill="#282039"/>':""}
    <ellipse cx="24" cy="23" rx="13" ry="15" fill="${skin}"/>
    ${uncle?'<path d="M10 18l2-12 18-4 9 10-3 4z" fill="#953e2f"/><path stroke="#ffc979" stroke-width="2" d="M11 13l25-3"/><path fill="#302330" d="M17 31q7-10 14 0l-7-1z"/>':mum?'<path fill="#623167" d="M10 22L1 5l18 2L36 0l10 9-9 13-13-8z"/>':'<path fill="#282039" d="M10 23Q6 5 25 5Q42 6 38 22L29 12Q25 17 10 23"/>'}
    <g fill="#211926"><ellipse cx="19" cy="24" rx="1.5" ry="2"/><ellipse cx="29" cy="24" rx="1.5" ry="2"/></g>
    ${uncle||mum?'<g stroke="#ffd995" stroke-width="1.4" fill="none"><circle cx="18" cy="23" r="5"/><circle cx="30" cy="23" r="5"/><path d="M23 23h2"/></g>':""}
    <path d="M20 32q4 3 8-1" stroke="#fff3d7" stroke-width="1.6" fill="none" stroke-linecap="round"/>`}
    </svg>`;
}
function filmChat(lines) {
  return lines.map(([who,line])=>`<div class="film-line" data-speaker="${who}">${familyIcon(who)}<div><b>${familyCast[who][0]}</b><p>${esc(line)}</p></div></div>`).join("");
}
function filmVisual(scene, revealed) {
  if (scene.visual==="chairs") {
    const china=D.wpp?.CHN || {p2026:1412914089,p2050:1260289093}, count=revealed ? Math.round(100*china.p2050/china.p2026) : 100;
    return `<div class="film-chart"><div class="film-seats" aria-hidden="true">${Array.from({length:100},(_,i)=>`<i class="${i<count?"":"empty"}"></i>`).join("")}</div>
      <div><b>${revealed?"2050":"2026"}</b><strong>${count} seats</strong>UN projection<br>2026 = 100</div></div>`;
  }
  if (scene.visual==="ages") return `<div class="film-ages">${[8,12,18,22,60].map(age=>`<span class="${revealed&&age===18?"mid":""}">${age}</span>`).join("")}</div>`;
  if (["lagoon","rivers"].includes(scene.visual)) return D.journeys ? journeyScene(D.journeys.stops.find(s=>s.scene===scene.visual)) : "";
  if(scene.id==="BEN")return `<div class="film-letter"><small>Republic of Benin · Postcard</small>
    <b>“Posted from Cotonou, where the government sits. I’m going to the capital tomorrow.”</b>
    <span>With love, Mum</span>${revealed?"<strong>Next stop · Porto-Novo</strong>":""}</div>`;
  const west=scene.visual==="west", kaduna=scene.visual==="kaduna";
  const features=west?["GHA","TGO","BEN","NGA"].map(c=>featByKey.get(byC3.get(c))):ngStates();
  const focus=west?features:features.filter(f=>MPI_NAME(f.properties.name)===(kaduna?"Kaduna":"FCT"));
  const projection=d3.geoMercator().fitExtent([[10,8],[310,148]],{type:"FeatureCollection",features:focus});
  const draw=d3.geoPath(projection);
  const cities=west?(scene.id==="Edo"?["Lagos","Benin City"]:["Accra","Lomé","Lagos"]):kaduna?["Zaria","Kaduna"]:["Abuja"];
  const pins=cities.map(n=>D.cities.find(c=>norm(c.n)===norm(n) && ["NGA","TGO","GHA"].includes(c.c3))).filter(Boolean);
  return `<svg class="film-map" viewBox="0 0 320 156" role="img" aria-label="${esc(pins.map(c=>c.n).join(", "))} · north is up">
    ${features.map((f,i)=>`<path d="${draw(f)||""}" fill="${west?["#abc3a4","#efb770","#e59b7c","#b2cdc0"][i]:focus.includes(f)?"#f6c269":"#a8c8b5"}" stroke="#566a59" stroke-width=".8"/>`).join("")}
    ${west?`<text transform="translate(${projection([9,9.5])})" text-anchor="middle">Nigeria</text>`:""}
    ${scene.id==="Edo"?`<path d="M70 33 L${projection([2.2,9.5])}" stroke="#563448" fill="none"/><text x="8" y="28">Rep. of Benin</text>`:""}
    ${pins.map((c,i)=>{const [x,y]=projection([c.x,c.y]), left=i===0;
      return `<circle cx="${x}" cy="${y}" r="4" fill="#b93a2c" stroke="#fff"/><text x="${x+(left?-7:7)}" y="${y+(scene.id==="Edo"?[15,5][i]:west?[5,21,-10][i]:4)}" text-anchor="${left?"end":"start"}">${esc(c.n)}</text>`;}).join("")}
    <text x="292" y="23">↑ N</text></svg>`;
}
function filmChoice(index) {
  const choice=saved.familyFilm?.[filmScenes[index].id];
  return choice===0||choice===1 ? choice : null;
}
const filmCount=()=>filmScenes.filter((_,i)=>filmChoice(i)!==null).length;
function filmNext(i=-1) {
  for(let n=1;n<=filmScenes.length;n++) {
    const j=(i+n)%filmScenes.length;
    if (filmChoice(j)===null) return j;
  }
  return -2;
}
function filmInvite(place) {
  const i=filmScenes.findIndex(scene=>scene.id===place);
  if(place && i<0) return "";
  const scene=filmScenes[i], count=filmCount();
  return `<button class="film-invite" ${scene?`data-place="${esc(scene.id)}"`:""} data-dlg="family" data-act="familyFilm" data-scene="${i<0?count?filmNext():-1:i}">
    <small>${familyIcon(i===6?"Mei":"Teni")}${scene?"Birthday film · "+scene.place:"Interactive story · "+count+" / "+filmScenes.length}</small>
    <b>${esc(scene?.title || filmTitle)}</b><span>${esc(scene?.hook || (count===filmScenes.length?"The birthday film is ready. Someone has a confession.":"Teni needs an editor for Mum’s 60th. Check nine family memories against the atlas before Lagos Prints spoils the surprise."))}</span>
    <strong>${scene?(filmChoice(i)===null?"Join the chat":"Revisit the scene"):count===filmScenes.length?"Read the ending":count?"Continue editing":"Start with the family"} →</strong></button>${scene?`<button class="lnk film-jump" data-act="filmFigures">Skip to the figures ↓</button>`:""}`;
}
function filmButton(action,label,primary=false) {
  return `<button class="btn${primary?" primary":""}" data-film="${action}">${esc(label)}</button>`;
}
function filmProgress(){
  return `<div class="film-progress" aria-label="${filmCount()} of ${filmScenes.length} edited">${filmScenes.map((s,j)=>
    `<i class="${filmChoice(j)!==null?"done":""}"></i>`).join("")}</div>`;
}
function renderFilm(i,reply=null) {
  const scene=filmScenes[i], count=filmCount(), answered=reply!==null;
  const heading=scene? scene.title:i===-2?"One last message":filmTitle;
  let body="";
  if (i===-1) {
    body=`<p>Teni is making a surprise film for her mum’s 60th. Uncle Bayo supplies the memories. You check the details before Lagos Prints makes 200 copies of the programme.</p>
      ${filmChat([["Teni","If Uncle says he’s sure, please check twice."],["Bayo","I can read this group, Teni."]])}
      <div class="film-cut"><b>You’re the editor</b><p>Look at each clue and pick a caption or a shot. We’ll fix any slips together. Finish nine edits to find out who’s reading the chat.</p>
      ${count<filmScenes.length?filmButton(filmNext(),(count?"Continue in ":"Start in ")+filmScenes[filmNext()].place+" →",true):""}</div>
      <h3>Choose a scene</h3>
      ${filmScenes.map((s,n)=>filmButton(n,(filmChoice(n)!==null?"✓ ":"")+(n+1)+". "+s.place+" · "+s.title)).join("")}
      ${count===filmScenes.length?filmButton(-2,"Read the ending",true):""}`;
  } else if (i===-2 && count===filmScenes.length) {
    const revisit=filmScenes.map((s,j)=>filmChoice(j)!==s.answer?j:null).filter(j=>j!==null);
    const side=filmChoice(1)===0?"Thank you for getting Zaria right.":"I saw the first cut. Since when did Zaria become a district of Kaduna city?";
    body=filmChat([["Prints","Before you press play, please change the group name."],["Teni","Sorry, who is this?"],["Mum","Your mother. The printer is my shop, Teni. You put me in this group on Tuesday."],["Mum",side+" And Bayo, those sunglasses were mine."],["Bayo","I would like to leave this group."],["Mum",filmChoice(0)===0?"Stay. I’ve saved you a plate. Take the bridge this time.":"Stay. I’ve saved you a plate."]])+
      `<div class="film-cut"><b>The birthday film · final cut</b>${filmScenes.map(s=>`<p><strong>${esc(s.place)}</strong> ${esc(s.caption)}</p>`).join("")}</div>${revisit.length?`<h3>One more take?</h3><p>These captions needed a correction. Try them from memory.</p>${revisit.map(j=>filmButton(j,filmScenes[j].place+" · "+filmScenes[j].title)).join("")}`:""}${filmButton("radio","Next adventure · Check Uncle’s radio show →",true)}${filmButton(-1,"Revisit the clips")}`;
  } else if (scene) {
    const next=filmNext(i);
    if (!answered) {
      body=`<div class="film-context"><b>Your job</b> · Help Teni check this scene for her mum’s surprise 60th birthday film.</div>
        ${filmChat(scene.chat)}
        <div class="film-evidence">${filmVisual(scene,false)}</div>
        <p><b>${esc(scene.prompt)}</b></p>
        <details class="film-hint"><summary>Give me a clue</summary>${esc(scene.hint)}</details>
        <div class="film-replies">${scene.options.map((s,j)=>filmButton("reply"+j,s)).join("")}</div>`;
    } else {
      body=`<div class="film-mine">You · ${esc(scene.options[reply])}</div>`+filmChat([scene.replies[reply]])+
        `<div class="film-evidence">${filmVisual(scene,true)}</div>
        <div class="film-cut"><small>${reply===scene.answer?"You got it · Caption saved":"We fixed it · Caption saved"}</small><b>${esc(scene.caption)}</b><p>${esc(scene.note)}</p><small>${esc(scene.source)}</small></div>
        ${filmButton(next,next===-2?"Read the ending":"Next · "+filmScenes[next].place+" →",true)}
        ${filmButton("place","Find "+scene.place+" on the globe")}
        ${scene.id==="GHA"?filmButton("border","Play the route · Negotiate three borders"):""}
        ${filmButton(i,"Try the other reply")}`;
    }
  } else return renderFilm(-1);
  const o=$("#overlay");
  o.innerHTML=`<section class="dialog family-film" role="dialog" aria-modal="true" aria-labelledby="film-heading">
    <div class="film-top">${filmButton(-1,"Scenes · "+count+" of "+filmScenes.length+" done")}${filmButton("close","Close ×")}</div>
    <div class="film-script">${filmProgress()}<small>${scene?esc(scene.place):"A family comedy"} · Fiction</small>
    <h2 id="film-heading">${esc(heading)}</h2>${body}</div></section>`;
  const dialog=o.querySelector(".family-film");
  dialog.onclick=e=>{
    const b=e.target.closest("[data-film]");if(!b)return;
    const action=b.dataset.film;
    if(action==="close")return closeOverlay();
    if(action==="radio" || action==="border"){
      closeOverlay();
      return action==="radio"?ACT.field():ACT.startBorder();
    }
    if(action==="place"){
      closeOverlay();
      if(byC3.has(scene.id)) selectCountry(byC3.get(scene.id));
      else {setMode("nigeria");statePanel(GEO_NAME(scene.id));}
      panel.insertAdjacentHTML("afterbegin",filmInvite(scene.id));
      const invite=panel.querySelector(".film-invite");
      if(invite){
        invite.dataset.act="resumeFilm";
        invite.dataset.scene=i;
        invite.querySelector("strong").textContent="Back to your edit →";
        invite.scrollIntoView({block:"nearest"});
      }
      return;
    }
    if(action.startsWith("reply")){
      const choice=Number(action.slice(-1));
      saved.familyFilm={...saved.familyFilm,[scene.id]:choice};store.set(saved);
      for(const invite of panel.querySelectorAll(".film-invite")){
        const fresh=document.createElement("template");
        fresh.innerHTML=filmInvite(invite.dataset.place);
        const next=fresh.content.firstElementChild;
        invite.dataset.act=next.dataset.act;
        invite.dataset.scene=next.dataset.scene;
        invite.innerHTML=next.innerHTML;
      }
      return renderFilm(i,choice);
    }
    renderFilm(Number(action));
  };
  openOverlay("#film-heading");
}
ACT.resumeFilm=b=>{const i=Number(b.dataset.scene);renderFilm(i,filmChoice(i));};
ACT.familyFilm=b=>renderFilm(Number(b.dataset.scene));

MODES.guide=()=>openGuide("RWA");
// Country companions use the atlas itself. The birthday film stays in Discover.
const familyTrips=[
  {id:"central",title:"Dar es Salaam",codes:["RWA","TZA"],places:["Kigali","Dar es Salaam"],
    note:"One border. Tanzania connects Rwanda to the Indian Ocean. A hold-up at the crossing can delay the coffee before it even reaches the ship."},
  {id:"north",title:"Mombasa",codes:["RWA","UGA","KEN"],places:["Kigali","Kampala","Mombasa"],
    note:"Two borders. The coffee travels through Uganda to Kenya. If one port is congested, a second corridor gives exporters another option, even with more border paperwork."},
  {id:"coast",title:"Accra",codes:["NGA","BEN","TGO","GHA"],places:["Lagos","Cotonou","Lomé","Accra"],
    note:"Three borders on one stretch of coast. A delay at any one of them eats into the time a trader has to sell fresh tomatoes. Think you could get all four governments to agree?"}
];
function guideHook(f){
  if(f.c3==="RWA")return "How does coffee leave a country with no seaport?";
  if(f.c3==="NGA")return "How many borders stand between Lagos and Accra?";
  if(f.c3==="GHA")return "Follow the tomatoes from Lagos to Accra";
  if(f.c3==="BEN"||f.c3==="TGO")return "Where does the Lagos–Accra road cross "+f.n+"?";
  return f.b.length?"Where could we go from "+f.n+" by land?":"What’s across the water from "+f.n+"?";
}
function guideCover(f){
  return `<button class="guide-start" data-act="guideStart" data-code="${esc(f.c3)}">${familyIcon("Teni")}
    <span><small>Teni · ${esc(f.n)}</small><b>${esc(guideHook(f))}</b></span><i aria-hidden="true">→</i></button>`;
}
function guideLine(who,line){
  return `<div class="guide-line">${familyIcon(who)}<div><b>${familyCast[who][0]}</b>${esc(line)}</div></div>`;
}
function guideOptions(f){
  const partner=f.c3==="NGA"?"GHA":"NGA", story=storiesOf(byC3.get(f.c3))[0];
  return `<div class="guide-options">
    <button data-act="guideMemory" aria-expanded="false">${familyIcon("Bayo")}<span><b>Uncle Bayo</b>Give me a way to remember ${esc(f.n)}</span></button>
    <div id="guide-memory" hidden>${esc(PROFILES[f.c3]?.memo || guideFact(f))}${story?`<button data-act="storyOpen" data-ref="${esc(story.ref)}">${esc(story.t)} →</button>`:""}</div>
    ${vsKey(f.c3)?`<button data-act="guideCompare" data-a="${esc(f.c3)}" data-b="${partner}">${familyIcon("Mei")}<span><b>Mei</b>Compare ${esc(f.n)} with ${esc(nameOf(byC3.get(partner)))} →</span></button>`:""}
    </div>`;
}
function guideFact(f){
  return [f.n,f.sub||f.reg,f.cap?.join(", ")].filter(Boolean).join(" · ");
}
ACT.guideMemory=b=>{
  const note=$("#guide-memory");note.hidden=!note.hidden;
  b.setAttribute("aria-expanded",String(!note.hidden));
  if(!note.hidden)note.scrollIntoView({block:"nearest"});
};
ACT.guideCompare=b=>compareCountries(b.dataset.a,b.dataset.b);
function guidePoint(k){
  const f=byKey.get(k);
  return f?.ll?[f.ll[1],f.ll[0]]:centroid.get(k);
}
function guideStops(k){
  const origin=guidePoint(k), near=relPos(k).map(n=>n.k).filter(x=>byKey.has(x)&&guidePoint(x));
  // Islands use straight-line proximity, with no claims about borders or ferry service.
  const pool=near.length?near:UNKEYS().filter(x=>x!==k&&guidePoint(x));
  return pool.sort((a,b)=>km(origin,guidePoint(a))-km(origin,guidePoint(b))).slice(0,4);
}
function guideCity(name){
  if(name==="Mombasa")return [39.67,-4.05];
  const city=D.cities.find(c=>c.n===name);
  return [city.x,city.y];
}
function openGuide(code,pick=""){
  const k=byC3.get(code), f=byKey.get(k);
  if(!f)return;
  const trips=familyTrips.filter(t=>t.codes[0]===code || t.id==="coast"&&t.codes.includes(code));
  const trip=trips.find(t=>t.id===pick);
  const stops=trips.length?[]:guideStops(k);
  const dest=stops.find(x=>byKey.get(x).c3===pick);
  const choices=trips.length?trips.map(t=>[t.id,t.title]):stops.map(x=>[byKey.get(x).c3,nameOf(x)]);
  const intro=code==="RWA"?"I’ve got coffee in Kigali and a ship to catch. Pick a port. I’ll trace the borders.":trips.length?
    "Aunty Sade has tomatoes in Lagos and a buyer in Accra. Come along and count the crossings.":
    f.b.length?"Tap a highlighted neighbour or pick one below. I’ll show you a way to remember it.":"Pick a place nearby. I’ll show you the distance across the map.";
  const coords=trip?trip.places.map(guideCity):trips.length?[...new Set(trips.flatMap(t=>t.places))].map(guideCity):[k,...(dest?[dest]:stops)].map(guidePoint);
  const labels=trip?trip.places:trips.length?[...new Set(trips.flatMap(t=>t.places))]:[k,...(dest?[dest]:stops)].map(nameOf);
  if(S.mode!=="guide" || S.theme)setMode("guide",true);
  S.back=null;
  updateNav("explore");
  setHash("guide/"+code);
  const fit=()=>flyTo({type:"MultiPoint",coordinates:coords},{pad:.68,maxk:18,duration:0});
  S.quiz={fit,onClick(x){
    const c=byKey.get(x)?.c3;
    const route=trips.find(t=>t.codes.includes(c)&&c!==t.codes[0]);
    if(route||stops.includes(x))return openGuide(code,route?.id||c);
    if(x===k)return openGuide(code);
    if(c)ACT.guideExit({dataset:{code:c}});
  }};
  const keys=trip?trip.codes.map(c=>byC3.get(c)):trips.length?trips.flatMap(t=>t.codes.map(c=>byC3.get(c))):[k,...(dest?[dest]:stops)];
  S.sel=null;S.color=x=>x===keys[0]?"#efa341":keys.includes(x)?"#55baac":null;
  setRoutes(trip||dest?[{geo:{type:"LineString",coordinates:coords}}]:[]);
  setPins(coords.map((c,i)=>({c,t:i===0||i===coords.length-1||code==="RWA"&&!trip&&i===1?labels[i]:""})));
  paint();
  const path=trip?trip.codes.map(c=>nameOf(byC3.get(c))):dest?[f.n,nameOf(dest)]:[];
  const insight=trip?trip.note:dest?`${nameOf(dest)} is roughly ${fmt(km(...coords))} km from ${f.n}, measured between the atlas centre points. ${PROFILES[pick]?.memo||guideFact(byKey.get(dest))}`:"";
  const target = trip?byC3.get(trip.codes.at(-1)):dest;
  setPanel(`<section class="guide">
    <button class="back" data-act="guideExit" data-code="${esc(code)}">← Back to ${esc(f.n)}</button>
    <h2>${esc(guideHook(f))}</h2>
    ${guideLine("Teni",!target?intro:code==="RWA"?"Try the other port to see what changes.":trip?"You made it. Now try getting those tomatoes through customs.":"Try another stop or open the country below.")}
    <div class="guide-picks">${choices.map(([id,name])=>`<button data-act="guidePick" data-code="${esc(code)}" data-pick="${esc(id)}" aria-pressed="${id===pick}">${trip||!trips.length?"":"Trace to "}${esc(name)}</button>`).join("")}</div>
    ${target?`<div class="guide-result" role="status"><b>${esc(path.join(" → "))}</b><p>${esc(insight)}</p>
    <small>${trip?"Schematic links between cities. Actual roads curve.":"Straight line between approximate centres."}</small>
    ${trip&&code==="RWA"?'<a href="https://documents1.worldbank.org/curated/en/099100011142239233/pdf/P1750520411a5e0a60b2830dc9ba332db5e.pdf#page=83" target="_blank" rel="noopener">World Bank · Trade corridors ↗</a>':""}
    ${trip?.id==="coast"?'<button class="btn primary" data-act="startBorder">Negotiate the crossings →</button>':""}
    <button class="lnk" data-act="guideExit" data-code="${byKey.get(target).c3}">Explore ${esc(nameOf(target))} →</button></div>`:""}
    ${guideOptions(f)}</section>`);
  fit();
}
ACT.guideStart=el=>openGuide(el.dataset.code);
ACT.guidePick=el=>openGuide(el.dataset.code,el.dataset.pick);
ACT.guideExit=el=>{setMode("explore",true);selectCountry(byC3.get(el.dataset.code));};
function stateGuide(k,peer){
  if(!peer)return "";
  return `<button class="guide-start" data-act="stcompare" data-s="${esc(k)}" data-b="${esc(peer)}">${familyIcon("Mei")}<span><small>Compare with Mei</small><b>${esc(stTitle(peer))} has a similar pattern of deprivation. Where do the two differ?</b></span><i>→</i></button>`;
}
ACT.filmFigures=()=>{
  const target=panel.querySelector(".tiles");
  if(target) {target.tabIndex=-1; target.focus({preventScroll:true}); target.scrollIntoView({block:"start"});}
};
