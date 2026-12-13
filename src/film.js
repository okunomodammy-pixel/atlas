// A fictional family edits a birthday film. Geography comes from the embedded
// atlas. Scene IDs also serve as durable per-explorer edit decisions.
const filmScenes = [
  {
    id:"Lagos", place:"Lagos", title:"The yellow dress",
    hook:"Mummy has three rules for turning sixty. Uncle has found a loophole.",
    chat:[
      ["Teni","Mum’s rules for her 60th. No party. No matching outfits. No long speeches."],
      ["Bayo","A documentary is technically none of those things."],
      ["Teni","You edit. I’ll send the photos. Lagos Prints is doing the programme. Nobody tell Mum."],
      ["Bayo","Your mum waves from across the lagoon in her yellow dress. Five minutes later, I drive up."],
      ["Teni","Uncle. You came after the food finished."]
    ],
    prompt:"Which shot tells us why he was late?",
    answer:1, options:["Cut straight across the water","Pull back until we see the bridge"],
    replies:[
      ["Teni","Beautiful shot. At what point does his Corolla become a canoe?"],
      ["Bayo","Leave the traffic in. I’ve waited thirty years to clear my name."]
    ],
    note:"A short line across Lagos Lagoon can be a long trip by road. Where you can cross matters as much as how far apart the two shores look.",
    caption:"She saved him a plate. He still talks about the traffic.",
    source:"Lagos field note · water and movement", visual:"lagoon"
  },
  {
    id:"Kaduna", place:"Kaduna", title:"The alibi",
    hook:"Uncle Bayo says the photo was taken in Kaduna. The back of the photograph says Zaria.",
    chat:[
      ["Bayo","Kaduna. 1989. Your mother borrowed my sunglasses and returned a completely different pair."],
      ["Teni","Mum wrote ZARIA on the back. Underlined twice."],
      ["Bayo","My dear, I was there. You were still an idea."],
      ["Teni","Can both of them be right?"]
    ],
    prompt:"What goes under the photograph?",
    answer:0, options:["Zaria, Kaduna State","Zaria, a district of Kaduna city"],
    replies:[
      ["Bayo","Thank you. Now can we investigate the sunglasses?"],
      ["Teni","I tried putting one pin on both cities. The map has refused to cooperate."]
    ],
    note:"Kaduna is the name of a state and its capital. Zaria is a separate city farther north in that same state. The two dots are about 69 km apart in a straight line.",
    caption:"Zaria, Kaduna State. The sunglasses are still missing.",
    source:"Natural Earth · populated places and state boundaries", visual:"kaduna"
  },
  {
    id:"Kogi", place:"Lokoja · Kogi", title:"The river that ran backwards",
    hook:"The drone footage is gorgeous. Somebody has played it backwards.",
    chat:[
      ["Teni","We’re following Mum’s old trip south from Lokoja. Look at this shot."],
      ["Bayo","One river becomes two. Then the birds fly backwards. Very artistic."],
      ["Teni","The editor says he can fix the birds. I’m a little more worried about the river."]
    ],
    prompt:"Which way should the camera travel downstream?",
    answer:1, options:["Up the two arms of the Y","From the join down the stem"],
    replies:[
      ["Bayo","We’ve sent the audience in two directions. Who is collecting them?"],
      ["Teni","Fixed. Even the birds are looking relieved."]
    ],
    note:"At Lokoja the Benue meets the Niger. Water arrives from the east and north-west, then flows south towards the Niger Delta. The Y is a handy way to draw the journey from memory.",
    caption:"Two rivers meet. One very patient editor presses reverse.",
    source:"Lokoja field note · Niger–Benue confluence", visual:"rivers"
  },
  {
    id:"Edo", place:"Benin City · Edo", title:"A small international incident",
    hook:"The cake is in Benin. Uncle Bayo has started looking for his passport.",
    chat:[
      ["Bayo","I can go for the cake. Who has seen my passport?"],
      ["Teni","The baker sent an address in Benin City, Edo State."],
      ["Bayo","So why did you label the folder ‘Mummy Abroad’?" ],
      ["Teni","Because you named all seventeen folders, Uncle."]
    ],
    prompt:"Where should the cake footage go?",
    answer:0, options:["Nigeria","Republic of Benin"],
    replies:[
      ["Bayo","Excellent. I shall travel with a fork."],
      ["Teni","The baker has sent another message. ‘Edo, please. My buttercream cannot do international relations.’"]
    ],
    note:"Benin City is the capital of Edo State in Nigeria. The Republic of Benin is a separate country to Nigeria’s west. A city name alone can send your search across a border.",
    caption:"Benin City, Nigeria. The passport stays at home.",
    source:"State capitals · Natural Earth and the Benin profile", visual:"west"
  },
  {
    id:"BEN", place:"Benin", title:"Two cities, one envelope",
    hook:"Auntie Jo has written ‘the capital’ on an envelope addressed to Cotonou.",
    chat:[
      ["Teni","Auntie Jo found the old letters Mum posted from Benin. One has a Cotonou postmark."],
      ["Bayo","Put ‘Letters from the capital’. Lovely title. Almost literary."],
      ["Prints","Check that one before I send 200 copies through the machine."]
    ],
    prompt:"Which city gets the official capital credit?",
    answer:1, options:["Cotonou","Porto-Novo"],
    replies:[
      ["Prints","I have stopped the machine. Again."],
      ["Bayo","Fine. ‘Letters from Cotonou’. I liked my first title."]
    ],
    note:"Porto-Novo is the official capital. Cotonou is the seat of government and a major coastal city. A busy city with government offices can be a very convincing decoy.",
    caption:"Letters from Cotonou. The capital is Porto-Novo.",
    source:"Benin country profile · people and cities", visual:"west"
  },
  {
    id:"GHA", place:"Ghana", title:"The missing country",
    hook:"There’s a country missing from the credits. Its name is on the back of a receipt.",
    chat:[
      ["Teni","Mum kept a receipt from Lomé in the Lagos–Accra album. Even the price of lunch is still legible."],
      ["Bayo","My animation goes Nigeria, Benin, Ghana. It’s already synced to the beat."],
      ["Teni","You’ve got one beat left. Where do I put Lomé?"]
    ],
    prompt:"Which country belongs between Benin and Ghana along the coast?",
    answer:0, options:["Togo","Côte d’Ivoire"],
    replies:[
      ["Bayo","Give Togo the drum solo."],
      ["Teni","That takes us past Ghana. Uncle, play the beat again."]
    ],
    note:"Going west from Nigeria along the Gulf of Guinea, you pass Benin, Togo and then Ghana. Lomé is Togo’s capital. Côte d’Ivoire lies on Ghana’s other side.",
    caption:"Lomé gets its beat back. Mum would have noticed.",
    source:"Embedded land borders and capitals · Gulf of Guinea", visual:"west"
  },
  {
    id:"CHN", place:"China", title:"A table for 100",
    hook:"Mum’s friend Mei has sent a birthday message from China. Uncle has turned it into a census.",
    chat:[
      ["Mei","Your mum and I once promised to have lunch together every year until 2050. We’ve managed three. I’m counting today’s video call as four."],
      ["Bayo","I’ve borrowed 100 chairs to stand for China’s population in 2026. For the film."],
      ["Teni","The neighbours want their chairs back. How many do we need for the 2050 shot?"]
    ],
    prompt:"Using the same scale, which shot fits the UN projection?",
    answer:1, options:["Add 11 chairs","Take away about 11 chairs"],
    replies:[
      ["Mei","You can bring the extra chairs to my lunch. You’ll need a smaller table for the projection."],
      ["Bayo","The neighbours are delighted. Please tell them about rounding before they count."]
    ],
    note:"The UN’s medium projection puts China at about 1.41 billion people in 2026 and 1.26 billion in 2050. That leaves roughly 89 chairs out of 100. The chairs stand for population size, not the fate of individual people.",
    caption:"Mei and Mum are still planning lunch. Keep two seats for them.",
    source:"UN World Population Prospects 2024 · medium projection", visual:"chairs"
  },
  {
    id:"NGA", place:"Nigeria", title:"Who gets the microphone?",
    hook:"Uncle has decided that the person in the middle of the family photo should give the speech.",
    chat:[
      ["Bayo","Line everyone up by age. I want the voice of the middle generation."],
      ["Teni","The five cousins on camera are 8, 12, 18, 22 and 60. Uncle has just joined the line."],
      ["Bayo","I’m 60. I qualify as a cousin."],
      ["Teni","He wants to explain Nigeria’s median age. I want to see if he knows what ‘median’ means."]
    ],
    prompt:"Who is in the middle of those five ages?",
    answer:0, options:["The 18-year-old","The 24-year-old, if we can find one"],
    replies:[
      ["Teni","That’s me. My speech will be eight seconds long."],
      ["Bayo","Twenty-four is the average. We have calculated a cousin who isn’t here."]
    ],
    note:"The middle of the ordered list is 18. The arithmetic mean is 24. The UN’s 2026 projection for Nigeria’s median age is about 18, while China’s is about 41. These five fictional cousins illustrate the calculation only.",
    caption:"Teni gets the microphone. Uncle gets eight seconds.",
    source:"UN World Population Prospects 2024 · 2026 medium projection", visual:"ages"
  },
  {
    id:"FCT", place:"Abuja · FCT", title:"The year on the tape",
    hook:"The tape says 1992. The voice-over says Lagos is still the federal capital.",
    chat:[
      ["Teni","Mum is standing in Abuja in 1992. Someone behind the camera is calling it the new capital."],
      ["Bayo","I was living in Lagos. Nobody told me the capital had moved."],
      ["Prints","You were told. You argued for forty minutes. I was in the car."]
    ],
    prompt:"Which caption belongs on the 1992 tape?",
    answer:1, options:["Lagos is still the federal capital","Abuja is already the federal capital"],
    replies:[
      ["Teni","Play it back. You can hear someone in the car correcting him in real time."],
      ["Teni","Good. One small thing. How does the printer know who was in the car?"]
    ],
    note:"Abuja became Nigeria’s capital in 1991. It sits in the Federal Capital Territory, which is separate from the 36 states. Lagos had been the federal capital.",
    caption:"Abuja, 1992. A familiar voice is just out of shot.",
    source:"Federal Capital Territory profile · Nigeria atlas", visual:"capital"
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
  return lines.map(([who,line])=>`<div class="film-line">${familyIcon(who)}<div><b>${familyCast[who][0]}</b><p>${esc(line)}</p></div></div>`).join("");
}
function filmVisual(scene, revealed) {
  if (scene.visual==="chairs") {
    const china=D.wpp?.CHN || {p2026:1412914089,p2050:1260289093}, count=revealed ? Math.round(100*china.p2050/china.p2026) : 100;
    return `<div class="film-chart"><div class="film-seats" aria-hidden="true">${Array.from({length:100},(_,i)=>`<i class="${i<count?"":"empty"}"></i>`).join("")}</div>
      <div><b>${revealed?"2050":"2026"}</b><strong>${count} seats</strong>UN projection<br>2026 = 100</div></div>`;
  }
  if (scene.visual==="ages") return `<div class="film-ages">${[8,12,18,22,60].map(age=>`<span class="${revealed&&age===18?"mid":""}">${age}</span>`).join("")}</div>`;
  if (["lagoon","rivers"].includes(scene.visual)) return journeyData() ? journeyScene(journeyData().stops.find(s=>s.scene===scene.visual)) : "";
  const west=scene.visual==="west", kaduna=scene.visual==="kaduna";
  const features=west?["GHA","TGO","BEN","NGA"].map(c=>featByKey.get(byC3.get(c))):ngStates();
  const focus=west?features:features.filter(f=>MPI_NAME(f.properties.name)===(kaduna?"Kaduna":"FCT"));
  const projection=d3.geoMercator().fitExtent([[10,8],[310,148]],{type:"FeatureCollection",features:focus});
  const draw=d3.geoPath(projection);
  const cities=west?["Accra","Lomé","Lagos","Benin City"]:kaduna?["Zaria","Kaduna"]:["Abuja"];
  const pins=cities.map(n=>D.cities.find(c=>norm(c.n)===norm(n) && ["NGA","TGO","GHA"].includes(c.c3))).filter(Boolean);
  return `<svg class="film-map" viewBox="0 0 320 156" role="img" aria-label="${esc(pins.map(c=>c.n).join(", "))} · north is up">
    ${features.map((f,i)=>`<path d="${draw(f)||""}" fill="${west?["#abc3a4","#efb770","#e59b7c","#b2cdc0"][i]:focus.includes(f)?"#f6c269":"#a8c8b5"}" stroke="#566a59" stroke-width=".8"/>`).join("")}
    ${pins.map((c,i)=>{const [x,y]=projection([c.x,c.y]), left=i===0;
      return `<circle cx="${x}" cy="${y}" r="4" fill="#b93a2c" stroke="#fff"/><text x="${x+(left?-7:7)}" y="${y+(west?[5,21,-10,9][i]:4)}" text-anchor="${left?"end":"start"}">${esc(c.n)}</text>`;}).join("")}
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
  return `<button class="film-invite" ${scene?`data-place="${esc(scene.id)}"`:""} data-dlg="family" data-act="familyFilm" data-scene="${i<0?filmNext():i}">
    <small>${familyIcon(i===6?"Mei":"Teni")}${scene?"Family film · "+(i+1)+" / "+filmScenes.length:"Interactive story · "+count+" / "+filmScenes.length}</small>
    <b>${esc(scene?.title || filmTitle)}</b><span>${esc(scene?.hook || (count===filmScenes.length?"The birthday film is ready. Someone has a confession.":"A surprise birthday. Nine clips. One very suspicious printer."))}</span>
    <strong>${scene?(filmChoice(i)===null?"Join the chat":"Revisit the scene"):count===filmScenes.length?"Read the ending":count?"Continue editing":"Join the family chat"} →</strong></button>${scene?`<button class="lnk film-jump" data-act="filmFigures">Skip to the figures ↓</button>`:""}`;
}
function filmButton(action,label,primary=false) {
  return `<button class="btn${primary?" primary":""}" data-film="${action}">${esc(label)}</button>`;
}
function renderFilm(i,reply=null) {
  const scene=filmScenes[i], count=filmCount(), answered=reply!==null;
  const heading=scene?scene.title:i===-2?"One last message":filmTitle;
  let body="";
  if (i===-1) {
    body=`<p>Help Teni cut a surprise film for her mum’s 60th. Pick any clip. Your replies change what the family says back.</p>
      ${filmScenes.map((s,n)=>filmButton(n,(filmChoice(n)!==null?"✓ ":"")+(n+1)+". "+s.place+" · "+s.title)).join("")}
      ${count===filmScenes.length?filmButton(-2,"Read the ending",true):""}`;
  } else if (i===-2 && count===filmScenes.length) {
    const side=filmChoice(1)===0?"Thank you for getting Zaria right.":"I saw the first cut. Since when did Zaria become a district of Kaduna city?";
    body=filmChat([["Prints","Before you press play, please change the group name."],["Teni","Sorry, who is this?"],["Mum","Your mother. The printer is my shop, Teni. You put me in this group on Tuesday."],["Mum",side+" And Bayo, those sunglasses were mine."],["Bayo","I would like to leave this group."],["Mum",filmChoice(0)===0?"Stay. I’ve saved you a plate. Take the bridge this time.":"Stay. I’ve saved you a plate."]])+
      `<div class="film-cut"><b>The birthday film · final cut</b>${filmScenes.map(s=>`<p><strong>${esc(s.place)}</strong> ${esc(s.caption)}</p>`).join("")}</div>${filmButton(-1,"Revisit the clips")}`;
  } else if (scene) {
    const next=filmNext(i);
    if (!answered) {
      body=(!count && i!==0?`<div class="film-context">You’re editing a surprise film for Mum’s 60th. Help Teni check Uncle Bayo’s captions.</div>`:"")+filmChat(scene.chat)+`<div class="film-evidence">${filmVisual(scene,false)}</div>
        <p><b>${esc(scene.prompt)}</b></p><div class="film-replies">${scene.options.map((s,j)=>filmButton("reply"+j,s)).join("")}</div>`;
    } else {
      body=`<div class="film-mine">You · ${esc(scene.options[reply])}</div>`+filmChat([scene.replies[reply]])+
        `<div class="film-evidence">${filmVisual(scene,true)}</div>
        <div class="film-cut"><small>${reply===scene.answer?"In the cut":"Revised caption"}</small><b>${esc(scene.caption)}</b><p>${esc(scene.note)}</p><small>${esc(scene.source)}</small></div>
        ${filmButton(next,next===-2?"Read the ending":"Next · "+filmScenes[next].place+" →",true)}
        ${filmButton("place","Explore "+scene.place)}${filmButton(i,"Try the other reply")}`;
    }
  } else return renderFilm(-1);
  const o=$("#overlay");
  o.innerHTML=`<section class="dialog family-film" role="dialog" aria-modal="true" aria-labelledby="film-heading">
    <div class="film-top">${filmButton(-1,"Clips · "+count+"/"+filmScenes.length)}${filmButton("close","Close ×")}</div>
    <div class="film-script"><small>${scene?esc(scene.place)+" · Clip "+(i+1):"A family comedy"} · Fiction</small>
    <h2 id="film-heading">${esc(heading)}</h2>${body}</div></section>`;
  const dialog=o.querySelector(".family-film");
  dialog.onclick=e=>{
    const b=e.target.closest("[data-film]");if(!b)return;
    const action=b.dataset.film;
    if(action==="close")return closeOverlay();
    if(action==="place"){
      closeOverlay();
      if(byC3.has(scene.id)) selectCountry(byC3.get(scene.id));
      else {setMode("nigeria");statePanel(GEO_NAME(scene.id));}
      return;
    }
    if(action.startsWith("reply")){
      const choice=Number(action.slice(-1));
      saved.familyFilm={...saved.familyFilm,[scene.id]:choice};store.set(saved);
      for(const invite of panel.querySelectorAll(".film-invite")){
        const fresh=document.createElement("template");
        fresh.innerHTML=filmInvite(invite.dataset.place);
        const next=fresh.content.firstElementChild;
        invite.dataset.scene=next.dataset.scene;
        invite.innerHTML=next.innerHTML;
      }
      return renderFilm(i,choice);
    }
    renderFilm(Number(action));
  };
  openOverlay("#film-heading");
}
ACT.familyFilm=b=>renderFilm(Number(b.dataset.scene));

// Short, optional arguments elsewhere in the atlas. The explanation is derived
// from the same records as the profile so there is no second set of figures.
function settleThis(topic,first,second,reason) {
  const a=shuffle([0,1]);
  return `<details class="settle"><summary>${familyIcon("Bayo")}<span><b>Settle this for us</b>${esc(topic)}</span></summary>
    <p>Two messages from the family. Whose answer are you backing?</p>
    ${a.map((j,i)=>`<button data-act="takeSide" data-right="${j===0}">${familyIcon(i?"Bayo":"Teni")}<span><b>${i?"Uncle Bayo":"Teni"}</b>${esc([first,second][j])}</span></button>`).join("")}
    <div hidden class="settle-result" role="status"><b></b>${esc(reason)}</div>
    <button class="lnk" data-dlg="family" data-act="familyFilm" data-scene="-1">Meet the family →</button></details>`;
}
ACT.takeSide=b=>{
  const block=b.closest(".settle"), reply=block.querySelector(".settle-result");
  const correct=block.querySelector('[data-right="true"] b').textContent;
  reply.querySelector("b").textContent=b.dataset.right==="true" ? correct+" gets the bragging rights. " : "This one goes to "+correct+". ";
  reply.hidden=false;
  block.querySelectorAll("[data-right]").forEach(x=>x.setAttribute("aria-pressed",String(b===x)));
  reply.scrollIntoView({block:"nearest"});
};
function countryArgument(f) {
  const w=f.w, name=f.n, ref=D.wpp?.NGA;
  if(!w || !ref || f.c3==="NGA")return "";
  if(w.ma && Math.abs(w.ma-ref.ma)>2 && name.length%2) {
    const older=w.ma>ref.ma;
    return settleThis("Whose middle person is older?",
      older?name+". I’ll put my last plantain on it.":"Nigeria. Keep the plantain warm.",
      older?"Nigeria. I’ve done the maths in my head.":name+". I’m quite certain.",
      `Imagine lining each population up by age. The middle person in ${name} is about ${Math.round(w.ma)}, compared with ${Math.round(ref.ma)} in Nigeria. These are UN median age projections for 2026.`);
  }
  if (w.p2050 && w.p2026 && Math.abs(w.p2050/w.p2026-1)>.015) {
    const count=Math.round(100*w.p2050/w.p2026), more=count>100;
    const add="Hire more chairs. I know a guy.",remove="Send a few chairs back.";
    return settleThis("A hundred chairs for "+name+". What about 2050?",more?add:remove,more?remove:add,
      `If 100 chairs represent ${name}’s population in 2026, the same scale gives about ${count} chairs in 2050. That’s the UN medium projection. The actual guest list can change.`);
  }
  return "";
}
function stateArgument(k) {
  const areas=stAreas(), size=areas[k];
  const peers=Object.keys(areas).filter(s=>s!==k && Math.max(size,areas[s])>1.3*Math.min(size,areas[s]));
  if (!peers.length) return "";
  const other=shuffle(peers)[0], bigger=size>areas[other];
  return settleThis("Which takes more space on a true-area map?",
    "I’m backing "+stTitle(bigger?k:other)+".", "Easy. "+stTitle(bigger?other:k)+".",
    `The map puts ${stTitle(k)} at about ${fmt(round2(size))} km² and ${stTitle(other)} at about ${fmt(round2(areas[other]))} km². Those are areas, so we still don’t know who has more people.`);
}
ACT.filmFigures=()=>{
  const target=panel.querySelector(".tiles");
  if(target) {target.tabIndex=-1; target.focus({preventScroll:true}); target.scrollIntoView({block:"start"});}
};
