// Field trips use the existing globe, family cast and per-explorer review queue.
function labCover(){
  return `<button class="lab-cover" data-act="field"><small>FIELD TRIPS · THE LAGOS DESK</small>
    <strong>Who ordered all this petrol?</strong>Uncle Bayo has a theory. Check his receipts →
    <svg viewBox="0 0 360 94" aria-hidden="true">
    <circle cx="267" cy="55" r="43" fill="#ffcc70"/>
    <path fill="#326070" d="M0 62V36h13v-9h11v17h17V15h19v28h22v-9h16v28h225V35h12v-9h18v36Z"/>
    <path fill="none" stroke="#ffdfad" stroke-width="3" d="M299 68V14l-51 17h80l-29-17m-40 17v14m52 22-12-36-12 36"/>
    <path fill="#1b707a" d="M0 62h360v32H0z"/><path fill="#fff4cf" d="M102 60V34h29v26zm-5-22v-9h31v9z"/>
    <path fill="#f38053" d="M138 60V45h38v15zm42 0V45h38v15zm-21-18V27h38v15zm63 18V45h32v15z"/>
    <path fill="#071f35" d="M78 56h149l47-6-21 24H96z"/>
    <path stroke="#8de4da" stroke-width="2" d="M23 76h50m-17 8h76m21-5h61m47-7h62m-100 13h70"/>
    </svg></button>`;
}
const labLink=c=>`<button class="lab-row" data-act="trade" data-c="${c}">Trade routes · Economy · Migration →</button>`;
const labTools=()=>`<div class="lab-nav"><button data-act="field">Field trips</button><button data-act="sheets">Print a lesson</button></div>`;
const labBack=()=>`<button class="btn" data-act="field">← Field trips</button>`;
function labMap(c,other){
  setMode("explore",true);
  setHash("field");
  const keys=[c,other].map(x=>byC3.get(x)).filter(x=>featByKey.has(x));
  const pins=keys.map(k=>({c:labelPoint(featByKey.get(k)),t:nameOf(k)}));
  if(pins.length===2)setRoutes([{geo:{type:"LineString",coordinates:pins.map(p=>p.c)}}]);
  setPins(pins);
  if(S.proj==="globe" && pins.length===2)flyTo({type:"LineString",coordinates:pins.map(p=>p.c)},{pad:.8,maxk:9});
  else if(keys.length)flyToKeys(keys,{pad:.68,maxk:9});
  else resetView();
}
ACT.field=()=>{
  labMap("NGA","GHA");
  setPanel(`<div class="eyebrow">Field trips · Lagos</div><h2>The family fact-check</h2>
  ${filmChat([["Teni","Uncle has started a radio show. We have ten minutes before he goes live. Please check what he’s about to say."]])}
  ${cases.map(([c,o,title],i)=>`<button class="lab-row" data-act="caseFile" data-i="${i}"><small>ON AIR 0${i+1} · ${saved.radio?.[i]===true?"Checked":saved.radio?.[i]===false?"Try again":c}</small><br><b>${title} →</b></button>`).join("")}
  <h3>Choose your own trip</h3>${labLink("NGA")}
  <button class="lab-row" data-act="postcards">Nigeria · 36 states and the FCT →</button>
  <div class="lab-nav"><button data-act="reviewRound">Play lesson remix</button><button data-act="sheets">Print a lesson</button></div>`);
};
const cases=[
 ["NGA","BEL","Who ordered all this petrol?",
 "Nigeria sells crude. Somebody explain why I’m seeing imported petrol on this invoice.",
 "The invoice is from 2023. Crude oil needs processing before a car can use it. What should we check first?",
 ["How many people own cars in Belgium","How much petrol local refineries actually supplied"],1,
 "A barrel of crude cannot go straight into a danfo. When local plants supply less petrol than drivers need, imports can fill the gap. The Dangote refinery began producing petrol in 2024, so a 2023 invoice tells us little about today’s mix.",
 "Keep the invoice. Change the year on your script, Uncle.","US Energy Information Administration","https://www.eia.gov/todayinenergy/detail.php?id=68004"],
 ["GHA","NGA","The missing ₦800",
 "This chocolate sells for ₦1,000. Our fictional farmer gets ₦200 for the cocoa. Somebody has pocketed ₦800!",
 "A Ghanaian farmer sells beans. A Lagos shop sells the bar. What do the numbers prove?",
 ["The farmer’s sale equals 20% of the shelf price","The shop made ₦800 profit"],0,
 "₦200 divided by ₦1,000 gives one fifth. The rest covers other ingredients, processing, transport, retail costs and margins. To calculate profit we need those costs. These classroom prices are invented.",
 "Uncle has just remembered he sent me a separate bill for delivery.","UN Trade and Development · Cocoa value chains","https://unctad.org/system/files/official-document/suc2015d4_en.pdf"],
 ["NGA","BEN","One cousin, two lists",
 "I added the migrant total to the refugee figure. Look how many people I found!",
 "Imagine someone born in Benin who now lives in Nigeria and has refugee status there. How many times might your sum count them?",
 ["Once, because the lists are separate","Twice, if both definitions include them"],1,
 "A migrant stock often counts residents born abroad. Refugee status concerns a need for protection. The same person can meet both definitions. Even in the same year, adding the two can double-count people.",
 "One cousin. Two lists. And only one portion of rice, before you ask.","UNHCR · Words and protection","https://www.unhcr.org/news/stories/refugees-or-migrants-how-word-choices-affect-rights-and-lives"],
 ["MLI","SEN","The port that moved inland",
 "Our Bamako trader’s delivery is late. The ship arrived in Dakar on Tuesday. Where has the sea gone?",
 "Mali has no coastline. The port is in Senegal. Which two clocks should the trader track after the ship docks?",
 ["Port clearance and the inland trip across the border","The ocean crossing and the time in Lagos"],0,
 "Dakar connects inland markets to the Atlantic. Cargo still has to clear the port and cross into Mali. A neighbour’s road, customs rules or delays at the port can change the cost of goods in Bamako.",
 "I’ve given Uncle a map. He’s given me another invoice.","Atlas lesson · Chokepoints and landlocked states","geo"],
 ["NGA",null,"The capital with two birthdays",
 "Your mum’s old notebook says Lagos was the capital. My phone says Abuja. I’m calling a family meeting.",
 "The notebook is from 1985. Abuja became the federal capital in 1991. Which correction should we make?",
 ["Throw out the notebook","Put a date on both captions"],1,
 "Lagos was the capital in 1985. The seat of federal government moved to Abuja in 1991. A change of political capital does not move a port, a market or a family’s memories.",
 "For once, both of you are right. I’m recording this.","Atlas lesson · How Nigeria was made","ngstory"]
];
ACT.caseFile=b=>{
  const i=+b.dataset.i,[c,o,title,line,q,opts,a,why,reply,source,url]=cases[i];
  const answered=b.dataset.pick!=null,ok=+b.dataset.pick===a;
  if(answered){saved.radio={...saved.radio,[i]:ok};store.set(saved);}
  labMap(c,o);
  setPanel(`${labBack()}<h2>${title}</h2>
    ${answered?`<div class="eyebrow">${ok?"Clear for air":"Hold that headline"}</div><h3>${opts[a]}</h3><p>${why}</p>
    ${filmChat([["Teni",reply]])}
    <div class="lab-nav"><button data-act="caseFile" data-i="${ok?(i+1)%cases.length:i}">${ok?(i===cases.length-1?"Replay show":"Next story"):"Try again"}</button>
    <button data-act="trade" data-c="${c}" data-tab="${i===2?2:0}" data-side="${i===0?1:0}">Check the figures</button></div>
    ${url.startsWith("https")?`<a href="${url}" target="_blank" rel="noopener">${source} ↗</a>`:`<button class="btn" data-mode-go="${url}">${source}</button>`}`:
    `${filmChat([["Bayo",line]])}<p>${q}</p>${opts.map((t,j)=>`<button class="lab-row" data-act="caseFile" data-i="${i}" data-pick="${j}">${t}</button>`).join("")}`}`);
};

const labName=c=>byKey.get(byC3.get(c))?.n||c;
function latestLab(id,c){
  const feed=PLI(id),series=feed?.v[c];
  if(!series)return [];
  return series[0].flatMap((v,i)=>v==null||feed.y0+i>new Date().getFullYear()?[]:[{year:feed.y0+i,...PL(id,c,feed.y0+i)}]);
}
function labStat(c,id,title,meaning){
  const feed=PLI(id),all=latestLab(id,c),last=all.at(-1);
  if(!last)return `<p class="src">${title} · No published figure here</p>`;
  const value=p=>feed.unit==="people"?fmt(Math.round(p.v)):p.v.toFixed(1)+"%";
  const stamp=p=>`${p.year} · ${id==="jobs"?"ILO modelled estimate":KIND[p.s]||p.s}`;
  return `<section class="lab-fact"><b>${title}</b><strong>${value(last)}</strong> · ${stamp(last)}
    <div>${meaning}</div><details><summary>Years and source</summary>
    ${all.slice(-6).reverse().map(p=>`<div>${stamp(p)} · ${value(p)}</div>`).join("")}
    <small>${feed.source==="imf"?"IMF WEO":"World Bank WDI"} · ${esc(feed.source_code)} · checked ${dayLabel(feed.confirmed_current)}${feed.newer_held?" · Update under review":""}</small>
    <small>${esc(feed.definition.label)}</small></details></section>`;
}
function labEconomy(c){
  const fallback=c==="NGA"&&!latestLab("balance",c).length;
  return (fallback?`<section class="lab-fact"><b>Goods and services · 2024 estimate</b><strong>US$194 million deficit</strong>
    <div>Exports of US$57.536 billion minus imports of US$57.730 billion. This archived estimate fills a gap in the World Bank series.</div>
    <small><a href="https://github.com/factbook/factbook.json/blob/144d6977b2b01ac1cbd220de754c0a005616760b/africa/ni.json" target="_blank" rel="noopener">CIA World Factbook · Nigeria ↗</a> · current US dollars</small></section>`:labStat(c,"balance","Trade balance · share of GDP","Exports minus imports of goods and services. Below zero means imports exceeded exports."))+
    labStat(c,"debt","Gross government debt · share of GDP","Compare what the general government owes with one year of output. Only part of the debt may fall due this year.")+
    (latestLab("jobs",c).length?labStat(c,"jobs","Unemployment · share of labour force","People without work who are available and looking for work. Students outside the labour force are excluded."):
    labStat(c,"unemp","Unemployment · share of labour force","IMF series. National definitions can differ."))+
    labStat(c,"gdp_growth","Real GDP growth","The change in output after allowing for price changes. A projection can change as new evidence arrives.");
}
function labPeople(c){
  const m=MIG(c);
  const list=arr=>(arr||[]).map(([code,n])=>`<button class="lab-row" data-act="trade" data-c="${byC3.has(code)?code:c}" data-tab="2">${esc(labName(code))} · ${fmt(n)} →</button>`).join("");
  return `<h3>Who lives where?</h3><p>These are people living in a place at a point in time. They may have arrived years earlier.</p>
  ${m?`<div class="lab-fact"><b>International migrants living here</b><strong>${fmt(m.imm)}</strong>
  <details><summary>Leading places of origin</summary>${list(m.from)}</details>
  <b>From here, living abroad</b><strong>${fmt(m.emi)}</strong>
  <details><summary>Leading destinations</summary>${list(m.to)}</details>
  <small>UN DESA · International Migrant Stock 2024 · usually based on country of birth, sometimes citizenship</small></div>`:""}
  <h3>Seeking protection</h3><p>These counts can overlap with migrant totals. Keep them separate and check the years.</p>
  ${labStat(c,"asylum","Refugees hosted here","Counted by country of asylum under UNHCR’s mandate.")}
  ${labStat(c,"origin","Refugees from here","Counted by country of origin under UNHCR’s mandate. People displaced within their own country are a separate group.")}
  <button class="lab-row" data-act="caseFile" data-i="2">Play · One cousin, two lists →</button>`;
}
ACT.trade=b=>{
  const {c="NGA",tab="0",side="0",idx="0"}=b.dataset,flow=D.partners[c]?.[side];
  const [year,rows]=flow||[null,[]], [partner,share]=rows[idx]||[];
  labMap(c,tab==="0"?partner:null);
  const name=esc(labName(c)),other=esc(labName(partner)||""),incoming=side==="1";
  const options=[...byC3.keys()].sort((a,b)=>labName(a).localeCompare(labName(b)));
  const nav=(arr,key,current)=>`<div class="lab-nav">${arr.map((t,i)=>`<button data-act="trade" data-c="${c}" data-${key}="${i}" aria-pressed="${i===+current}">${t}</button>`).join("")}</div>`;
  setPanel(`${labBack()}<select class="lab-select" aria-label="Choose a country" id="lab-place">${options.map(code=>`<option value="${code}" ${code===c?"selected":""}>${esc(labName(code))}</option>`).join("")}</select>
  ${nav(["Trade routes","Economy","Migration"],"tab",tab)}
  ${tab==="1"?labEconomy(c):tab==="2"?labPeople(c):`
  ${nav(["Exports","Imports"],"side",side)}
  ${flow?`<div class="eyebrow">${year} · ${incoming?"Suppliers":"Buyers"}</div><h2>${incoming?other:name} → ${incoming?name:other}</h2>
  <p>${incoming?`${other} supplied ${share}% of imports into ${name}.`:`${other} bought ${share}% of exports from ${name}.`} The arc links markets. Actual shipments may take different routes.</p>
  ${rows.map(([code,v],j)=>`<button class="lab-row" data-act="trade" data-c="${c}" data-side="${side}" data-idx="${j}" aria-pressed="${j===+idx}">${esc(labName(code))} · <b>${v}%</b><span class="lab-meter" style="width:${v}%"></span></button>`).join("")}
  <div class="lab-fact"><label for="lab-shock">What if ${other} cut ${incoming?"supplies":"orders"} by <b id="lab-pct"></b></label>
  <input id="lab-shock" type="range" style="width:100%" step="5" value="50"><output id="lab-out" aria-live="polite"></output>
  <small>Assume unchanged prices and no replacement trade. This exercise measures exposure, not a GDP forecast.</small></div>
  <button class="lab-row" data-act="trade" data-c="${partner}" data-side="${incoming?0:1}">See ${other}’s ${incoming?"buyers":"suppliers"} →</button>
  <p class="src">Selected partners only. Shares use ${name}’s total ${incoming?"imports":"exports"}. The reverse share uses a different total. <a href="https://github.com/factbook/factbook.json/tree/144d6977b2b01ac1cbd220de754c0a005616760b" target="_blank" rel="noopener">CIA World Factbook · archive ↗</a></p>`:
  `<p>No partner list in this snapshot for ${name}. Try the economy or migration tab.</p>`}`}
  <button class="lab-row" data-act="labProfile" data-c="${c}">Open ${name} profile →</button>`);
  $("#lab-place").onchange=e=>ACT.trade({dataset:{c:e.target.value,tab,side}});
  const input=$("#lab-shock");
  if(input){
    input.oninput=()=>{
      $("#lab-pct").textContent=input.value+"%?";
      $("#lab-out").textContent=`${share}% × ${input.value}% = ${+(share*input.value/100).toFixed(2)}% of all ${incoming?"imports":"exports"} by value.`;
    };
    input.oninput();
  }
};
ACT.labProfile=b=>{setMode("explore");selectCountry(byC3.get(b.dataset.c));};

function revisionDeck(){
  const rank=q=>{
    const r=saved.srs[q.id];
    return !r?2:r.d<=DAY()?0:!r.lastCorrect?1:3;
  };
  return shuffle([...QB]).sort((a,b)=>rank(a)-rank(b));
}
function revisionQuestion(q){
  const order=shuffle(q.o.map((_,i)=>i));
  return {q:esc(q.q),opts:order.map(i=>q.o[i]),a:order.indexOf(q.a),why:q.why,lessonId:q.id};
}
GAMES.revision={name:"Lesson remix",desc:"All eleven lessons. Due questions and recent misses come first. Your answers update daily review.",single:true,gen:()=>revisionQuestion(revisionDeck()[0])};
ACT.reviewRound=()=>{setMode("quiz");mcGame("revision","World");};
ACT.sheets=()=>{
  setPanel(`${labBack()}<h2>Classroom copies</h2>
  <label for="lab-lesson">Choose a lesson</label>
  <select class="lab-select" id="lab-lesson">${COURSE.map(([id,title])=>`<option value="${id}">${esc(title)}</option>`).join("")}</select>
  <label><input type="checkbox" id="lab-key"> Include a separate teacher answer key</label>
  <div class="lab-nav"><button data-act="makeSheet">Print or save PDF</button><button data-act="reviewRound">Play lesson remix</button></div><div id="lab-preview"></div>`);
  $("#lab-lesson").onchange=()=>{
    $("#lab-preview").innerHTML=worksheet(false);
  };
  $("#lab-lesson").onchange();
};
function worksheet(key){
  const id=$("#lab-lesson").value,title=esc(COURSE.find(row=>row[0]===id)[1]);
  const qs=QB.filter(q=>q.l===id).slice(0,4).map((q,i)=>{
    const opts=q.o.slice(),a=(i*3+id.length+q.q.length)%opts.length;
    [opts[a],opts[q.a]]=[opts[q.a],opts[a]];
    return {...q,q:esc(q.q),opts,a};
  });
  const ng=["nigeria","ngstory"].includes(id);
  const features=ng?ngStates():[...featByKey.values()];
  const projection=(ng?d3.geoMercator():d3.geoEqualEarth()).fitExtent([[2,2],[498,194]],{type:"FeatureCollection",features});
  const outline=d3.geoPath(projection);
  const map=`<svg viewBox="0 0 500 196" role="img" aria-label="Blank ${ng?"Nigeria":"world"} map">${features.map(f=>`<path fill="none" stroke="currentColor" stroke-width=".42" d="${outline(f)||""}"/>`).join("")}</svg>`;
  return `<article><b>MENTAL MAP ATLAS / FIELD NOTES</b><h1>${title}</h1>
  Name _____________________ &nbsp; Date ___________
  <ol>${qs.map(q=>`<li><b>${q.q}</b><br>${q.opts.map((t,i)=>`${"ABCD"[i]}. ${esc(t)}`).join(" &nbsp; ")}</li>`).join("")}</ol>
  ${map}<p>Mark two ${ng?"states":"countries"}. Explain how their locations connect to this lesson.</p>
  <hr><br><hr></article>${key?`<article><b>TEACHER COPY</b><h1>${title}</h1><ol>${qs.map(q=>`<li><b>${"ABCD"[q.a]}. ${esc(q.opts[q.a])}</b><p>${esc(q.why)}</p></li>`).join("")}</ol><p>Map task · Award one point per accurate label and one for a geographical explanation supported by the map.</p></article>`:""}`;
}
ACT.makeSheet=()=>{
  document.querySelector(".lab-paper")?.remove();
  const paper=document.createElement("div");
  paper.className="lab-paper";
  paper.innerHTML=worksheet($("#lab-key").checked);
  document.body.append(paper);
  window.addEventListener("afterprint",()=>paper.remove(),{once:true});
  window.print();
};

// Short writing prompts. Every place also has a survey reading task.
const dispatches={
  Abia:["A shoe has many addresses","Aba’s shoemakers turn leather, soles and thread into a finished pair. Draw the journeys that might happen before a shoe reaches Ariaria Market."],
  Adamawa:["An address on the Benue","Follow the Benue west from Cameroon to Yola. Imagine a riverside farmer. When could the same water help a crop and threaten a harvest?"],
  "Akwa Ibom":["Two greens, one pot","An edikang ikong cook wants fresh waterleaf and fluted pumpkin leaves. Which would you move first on a hot afternoon, the greens or a sack of dry rice?"],
  Anambra:["A paperback at the market","Onitsha traders sold short, lively books of stories and advice. Give a pamphlet a title that would make someone crossing the Niger stop and read."],
  Bauchi:["The waterhole timetable","At Yankari, water draws wildlife as the dry season advances. Where would a ranger look for tracks before the rains return?"],
  Bayelsa:["The school run by boat","Trace the creeks around Yenagoa. Two schools look equally close. What would a parent want to know about crossings before choosing one?"],
  Benue:["A yam’s first customer","At harvest time a yam trader has to choose between selling nearby and taking a load to a distant city. How high must the city price be to cover the trip?"],
  Borno:["A lake with four neighbours","Lake Chad touches the lives of fishers in Nigeria, Niger, Cameroon and Chad. If the shoreline shifts, what happens to a landing place that stays put?"],
  "Cross River":["From creek to canopy","Start at Calabar and travel north toward Obudu. Sketch the change from low river country to high ground. What would you pack for the cooler end?"],
  Delta:["Last stop before the sea","Downstream of Asaba the Niger eventually branches into waterways. Why might a bridge help one community while a ferry still serves the next?"],
  Ebonyi:["The rice behind the name","Abakaliki rice has to leave the husk behind. Would you put a mill near the farms or near the shops? Make a case using the weight of the load."],
  Edo:["The plaque remembers","Benin City’s court artists cast histories in brass. What could a plaque tell you about a royal procession that a boundary map leaves out?"],
  Ekiti:["A hill in the timetable","Ado-Ekiti sits among hills. Draw a straight road up a slope, then one that winds around it. Which would you prefer on a loaded bicycle?"],
  Enugu:["A city under a city","Coal mining helped Enugu grow. Follow the old trade connection south to Port Harcourt. Why would a mine inland need a railway to the coast?"],
  FCT:["Clay on the twenty-naira note","Potter Ladi Kwali worked at the Abuja Pottery Training Centre. Find her on the ₦20 note. What part of a potter’s skill could a banknote never show?"],
  Gombe:["A market in the middle","Find Bauchi, Borno and Adamawa around Gombe. Plan a market day for traders coming from three directions. Which roads would you check first?"],
  Imo:["A lake on the guest list","At Oguta Lake a fishing boat and a visitor’s boat share the water. Sketch a landing place that gives each room to work."],
  Jigawa:["A gallery without walls","At Birnin Kudu the rock itself holds paintings. What clues could an image of cattle give us about earlier lives here? What would still be a guess?"],
  Kaduna:["Zaria’s second name","Stories of Queen Amina belong to the history of Zazzau, associated with today’s Zaria. Find Zaria north of Kaduna city. How can an old kingdom and a modern state occupy the same space?"],
  Kano:["Blue hands, blue cloth","Kofar Mata’s dye pits turn fabric deep indigo. Imagine selling cloth after a week of rain. Where would you find space to dry a large order?"],
  Katsina:["The skyline before towers","The Gobarau Minaret marks a chapter in Katsina’s Islamic history. Pick a landmark someone could use to give directions before street numbers."],
  Kebbi:["One river, two calendars","Argungu’s fishing festival brings crowds to the water. Compare the plans of a fisher and a food seller on festival morning."],
  Kogi:["Two rivers enter the frame","At Lokoja the Benue joins the Niger. Trace both upstream. How could heavy rain far away change the view from the riverbank here?"],
  Kwara:["A pot on a bumpy road","At Dada in Ilorin, potters shape clay for everyday use. How would you pack twenty finished pots for a journey over rough roads?"],
  Lagos:["A bridge in the chorus","Fela Kuti made Lagos traffic part of his music. Trace a mainland-to-island commute across the lagoon. What rhythm would you give the queue?"],
  Nasarawa:["The capital next door","Karu sits near Abuja across the FCT boundary. A person can sleep in one jurisdiction and work in another. Who should plan the morning bus?"],
  Niger:["The river turns a turbine","At Kainji Dam the Niger helps generate electricity. Follow the river downstream and name another group whose livelihood depends on its flow."],
  Ogun:["Cloth with a secret","In Abeokuta, adire makers can protect parts of cloth from dye. Draw a pattern by marking the spaces where the colour should stay out."],
  Ondo:["Before the chocolate bar","Cocoa beans need drying after fermentation. A farmer near Akure sees storm clouds gathering. What would make a drying area useful in sudden rain?"],
  Osun:["The grove inside the city","The Osun-Osogbo Sacred Grove follows a river beside a growing city. What should a town plan protect so a festival and a forest can both thrive?"],
  Oyo:["Breakfast in Ibadan","Start with amala made from yam flour. Work backwards through milling, drying and farming. Which step makes yam easier to store?"],
  Plateau:["A jacket for Jos","Jos stands high above much of the surrounding country. Why might two towns equally far from the Equator feel different at dawn?"],
  Rivers:["A port is a promise","At Onne, a container can leave a ship and still be days from its buyer. Which delay would a map of the ocean miss?"],
  Sokoto:["From hide to handbag","Leather workers in Sokoto turn hides into material that can travel far. Which adds more value to a bag, the leather or the design? What evidence would settle it?"],
  Taraba:["Tea above the clouds","Tea grows on the Mambilla Plateau. Trace the journey downhill from a tea garden. Why does a bend in a mountain road matter to a buyer?"],
  Yobe:["The wetland in the dry north","Near Nguru, wetlands support birds, farming and fishing. Imagine drawing a map in two seasons. Which edges might you need to redraw?"],
  Zamfara:["Cotton’s long thread","Start with cotton near Gusau. Follow it through spinning, weaving and sewing. At which step could you first recognise a shirt?"]
};
function stateStamp(k){
  const f=ngStates().find(s=>MPI_NAME(s.properties.name)===k);
  if(!f)return "";
  const path=d3.geoPath(d3.geoMercator().fitExtent([[7,7],[57,55]],f));
  return `<svg viewBox="0 0 64 73" class="lab-stamp" aria-label="Outline of ${esc(k)}" role="img">
    <path d="${path(f)}" fill="#8c3e33"/>
    <text x="32" y="68" text-anchor="middle" fill="#54263a" font-size="9" font-weight="bold" letter-spacing="1">NIGERIA</text></svg>`;
}
function stateDispatch(k){
  if(!dispatches[k])return "";
  const [title,body]=dispatches[k],r=MPIS()?.states[k];
  return `<section class="dispatch">${stateStamp(k)}<small>POSTCARD · ${esc(k.toUpperCase())}</small><strong>${title}</strong>
    <p>${body}</p><button data-act="stamp" data-k="${k}" aria-pressed="${!!saved.stamps?.[k]}">${saved.stamps?.[k]?"✓ Saved":"Save stamp"}</button> <button data-act="postcards">All 37 →</button></section>
    ${r?`<details class="lab-fact"><summary>100 children · School, health and population</summary>
    <p>Imagine 100 children aged 6–15 in ${esc(k)}. About ${Math.round(r.school.out_of_school_pct)} were out of school at the time of the survey.</p>
    <div class="lab-dots" aria-hidden="true">${Array.from({length:100},(_,i)=>`<i class="${i<Math.round(r.school.out_of_school_pct)?"filled":""}"></i>`).join("")}</div>
    <p>${r.censored.health_time[0]}% of all residents were both multidimensionally poor and at least a 30-minute walk from a health facility.</p>
    <p>${k} accounted for ${r.pop_share}% of Nigeria’s survey population. Across Nigeria, ${MPIS().area.Rural.pop_share}% lived in rural areas.</p>
    <small>Nigeria MPI 2022 · survey estimates from Nov 2021 to Feb 2022. Each dot represents roughly one child in 100.</small></details>`:""}`;
}
ACT.stamp=b=>{
  const k=b.dataset.k,on=!saved.stamps?.[k];
  saved.stamps={...saved.stamps,[k]:on};
  store.set(saved);
  b.setAttribute("aria-pressed",String(on));
  b.textContent=on?"✓ Saved":"Save stamp";
};
ACT.postcards=()=>{
  labMap("NGA");
  setPanel(`${labBack()}<h2>Postcards from Nigeria</h2><div class="eyebrow">${Object.keys(dispatches).filter(k=>saved.stamps?.[k]).length} of 37 stamps saved</div><p>Pick a place. Read its story aloud, then answer the question with a sketch, a voice note or a few lines.</p>
  ${Object.entries(dispatches).map(([k,[title]])=>`<button class="lab-row" data-act="postcard" data-place="${k}"><b>${saved.stamps?.[k]?"✓ ":""}${k}</b> · ${title} →</button>`).join("")}
  <p>Further reading · <a href="https://nipc.gov.ng/publications/book-of-states" target="_blank" rel="noopener">NIPC Book of States</a> · <a href="https://ntda.gov.ng/event.calendar.php" target="_blank" rel="noopener">Tour Nigeria</a></p>`);
};
ACT.postcard=b=>{setMode("nigeria");statePanel(GEO_NAME(b.dataset.place));};
