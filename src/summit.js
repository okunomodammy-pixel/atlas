// Population, consumption poverty %, nominal GDP (₦bn), internal migration %.
// null means the cited table or excerpt gives no value for this state.
const stateSeries=/* __STATE_DATA__ */;
function focusNigeria(){
  svg.interrupt().interrupt("orbit");
  const f=S.state && ngStates().find(d=>MPI_NAME(d.properties.name)===S.state);
  flyTo(f || featByKey.get("566"),{pad:f ? .93 : 1.04,maxk:f?56:14,duration:0});
}
function statePicker(){
  return `<label class="state-select">Go straight to a state
    <select id="state-jump"><option value="">Choose a state or the FCT</option>
    ${Object.keys(stateSeries).map(k=>`<option>${k}</option>`).join("")}</select></label>`;
}
function stateLens(k){
  const other=k==="Anambra"?"Kano":"Anambra";
  return `<details class="lens"><summary>Compare ${k} with another state</summary>
  <label class="state-select">Compare with
  <select id="state-peer" data-home="${k}">${Object.keys(stateSeries).filter(n=>n!==k).map(n=>`<option ${n===other?"selected":""}>${n}</option>`).join("")}</select></label>
  <div id="lens-body" aria-live="polite">${lensRows(k,other)}</div>
  <details><summary>Dates, sources and gaps</summary>
  <p>Each row is a historical snapshot. Compare across the row. The surveys measured different things in different years.</p>
  <ul>
  <li><a href="https://nigerianstat.gov.ng/download/474">2006 census</a> · NPC counts in the NBS population table. All 37.</li>
  <li><a href="https://nigerianstat.gov.ng/resource/Nlss_povety%20tables%202019-2020_NBS%20poverty%20and%20inequality%20only.xlsx">NBS living standards survey</a> · Share below the consumption poverty line. Borno excluded. The multidimensional index below also considers living conditions.</li>
  <li><a href="https://www.nigerianstat.gov.ng/pdfuploads/State_Nominal_GDP_2013_-_2017.cdr_(MAY_2019).pdf">NBS nominal GDP</a> · 22 entries, page 3. Total output at 2017 prices, not household earnings.</li>
  <li><a href="https://publications.iom.int/system/files/pdf/mp_nigeria.pdf">IOM Nigeria profile</a> · The 2010 survey counted people who changed residence within ten years. Only seven high shares are quoted in the summary. This is internal movement, not immigration from abroad.</li>
  <li>NBS 2022 MPI · Ages 6–15 for schooling. Health counts the share of all people who are both poor and at least 30 minutes on foot from care.</li></ul></details>
  <button class="btn" data-act="peerVisit">Visit ${other} →</button></details>`;
}
function lensRows(a,b){
  const values=k=>{
    const d=MPIS().states[k];
    return [...stateSeries[k],d.school.out_of_school_pct,d.censored.health_time[0]];
  };
  const x=values(a),y=values(b);
  const labels=["Residents · 2006 census","Consumption poverty · 2018–19","Nominal GDP · 2017 · ₦ billion","Internal migrants · 2010","Out of school · 2021–22","Poor and far from care · 2021–22"];
  const show=(n,i)=>n==null?"No figure":n.toLocaleString("en-NG")+(i===0||i===2?"":"%");
  return `<table><thead><tr><th>${a}</th><th>${b}</th></tr></thead><tbody>${labels.map((l,i)=>`<tr><th colspan="2">${l}</th></tr><tr>${[x[i],y[i]].map(v=>`<td>${show(v,i)}${v==null||x[i]==null||y[i]==null?"":`<i style="width:${100*v/Math.max(x[i],y[i],.01)}%"></i>`}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
panel.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="state-jump" && t.value){const k=t.value;t.value="";statePanel(GEO_NAME(k));}
  if(t.id==="state-peer"){
    $("#lens-body").innerHTML=lensRows(t.dataset.home,t.value);
    panel.querySelector("[data-act=peerVisit]").textContent=`Visit ${t.value} →`;
  }
});
ACT.peerVisit=()=>statePanel(GEO_NAME($("#state-peer").value));

// Fictional negotiations. Each delegation has a distinct target. Players
// must secure both signatures, with a single concession to spend.
const summits=[
  {
    title:"The tomatoes won’t wait", route:"Lagos → Cotonou → Lomé → Accra",
    points:[[3.39,6.45],[2.43,6.37],[1.22,6.13],[-.2,5.56]],
    teams:["Traders","Customs"], concept:"Mutual recognition",
    intro:"Aunty Sade sends a voice note from the queue. “My tomatoes have seen three borders. At this rate, Accra is getting stew.” You chair a meeting of four coastal neighbours. Can they agree to one inspection system?",
    rounds:[
      ["The first truck arrives. Who checks it?",[
        ["Accept the first inspection everywhere",2,0,"Sade sends a thumbs-up. Customs asks who can verify a stamp."],
        ["Inspect again at every crossing",0,2,"Customs keeps control. Sade sends a photo of a very soft tomato."]]],
      ["Lomé wants a safeguard. What goes in the draft?",[
        ["A shared register with random spot checks",0,1,"Officers can verify each certificate. A few trucks still stop."],
        ["An express lane for perishables",1,0,"Faster trips, but the inspectors still want a paper trail."]]],
      ["Spend your one grant.",[
        ["Train inspection teams together",0,2,"Officials can now trust one another’s checks."],
        ["Rent refrigerated trucks for the queue",2,0,"Cold storage buys time. It cannot settle an argument over stamps."],
        ["Pilot a staffed fast lane for a month",1,1,"Both sides get a trial and a date to review it."]]]
    ],
    lesson:"Accepting a neighbour’s inspection saves time only if both sides trust the standard. A shared register makes a stamp easier to verify. Refrigeration tackles spoilage while leaving the border rule intact."
  },
  {
    title:"Who gets the first drop?",route:"Niamey → Kainji → Lokoja",
    points:[[2.11,13.51],[4.61,9.86],[6.74,7.8]],teams:["Growers","River towns"],concept:"Credible commitments",
    intro:"You’re chairing a river meeting between Niger and Nigeria. “Please, rain is not in the group chat,” says Mariam, a grower. She wants water for seedlings. Downstream towns need a reliable flow. Agree on a dry-season plan.",
    rounds:[
      ["The rains are late. Set the priority.",[
        ["Reserve a minimum downstream flow",0,2,"Town councils relax. Mariam holds off planting."],
        ["Give farms first access this week",2,0,"Seedlings get water. The towns ask how long a week lasts in diplomatic time."]]],
      ["The forecast changes. What do you publish?",[
        ["A planting calendar with irrigation slots",1,0,"Growers can plan. The towns still cannot check actual flows."],
        ["Daily water levels at a shared gauge",0,1,"Downstream councils can spot a shortfall before taps run low."]]],
      ["There’s funding for one project.",[
        ["Repair leaking irrigation channels",2,0,"More water reaches crops. No new guarantee reaches the towns."],
        ["Fund a joint review and a drought trigger",1,1,"Both sides can reopen the deal when levels fall."],
        ["Build a reserve for town supplies",0,2,"Towns gain a buffer. Farmers still need a timetable."]]]
    ],
    lesson:"An upstream decision travels downstream. A promise becomes easier to believe when both sides can observe the same gauge and know what happens if the river falls."
  },
  {
    title:"The missing signature",route:"Dakar · Accra · Lagos",
    points:[[-17.45,14.69],[-.2,5.56],[3.39,6.45]],teams:["Coastal cities","Funders"],concept:"Coalition building",
    intro:"You lead Nigeria’s delegation at a fictional climate summit. Your draft has 42 polite compliments and zero signatures. A mayor slides you a photo of a flooded school. “We can frame the compliments. Can we pay for drains?”",
    rounds:[
      ["What opens the funding agreement?",[
        ["Immediate grants for exposed schools",2,0,"Mayors cheer. Funders ask how schools were picked."],
        ["An audit before the first payment",0,2,"The accounts team signs off. The next storm may arrive first."]]],
      ["You get one amendment before lunch.",[
        ["Publish spending as it happens",0,1,"Funders can track payments without waiting a year."],
        ["Let neighbourhoods nominate projects",1,0,"Local voices enter the room. Who checks the shortlist?"]]],
      ["Choose the closing clause.",[
        ["Small advances with public milestones",1,1,"Cities can start. Later payments depend on visible progress."],
        ["Independent checks on every invoice",0,2,"A strong audit trail, with a longer wait."],
        ["An emergency fund run by mayors",2,0,"Cities control timing, but oversight depends on earlier clauses."]]]
    ],
    lesson:"A coalition can share a goal and disagree about timing. Splitting one large grant into stages can give cities an early start and funders a chance to check delivery."
  }
];

function summitCard(){
  return `<button class="summit-card" data-act="summit"><svg viewBox="0 0 100 90" aria-hidden="true">
    <circle cx="53" cy="45" r="40" fill="#ffc969"/>
    <path fill="#dc5841" d="M10 12h60v35H38L24 58V47H10z"/>
    <path fill="#fff2cd" d="M42 37h53v33H80v12L64 70H42z"/>
    <path stroke="#164458" stroke-width="4" fill="none" d="M60 53l6 6 11-12"/>
    <path stroke="#fff" stroke-width="4" d="M21 25h37M21 34h17"/></svg>
    <small>Diplomacy · ${summits.filter((_,i)=>saved.summits?.[i]).length}/3 deals</small>
    <b>The negotiating table</b>Three decisions. Two signatures. Take the chair →</button>`;
}
ACT.summit=()=>{
  setMode("quiz",true);setHash("summit");resetView();
  setPanel(`<div class="play-page">${playTop("")}<div class="trail-head">${findIcon("speech","#7d5ba6")}<h2>The negotiating table</h2></div><p>You speak for Nigeria. Win both signatures in three moves. These are fictional talks with invented voting rules.</p>
  <div class="opts talks">${summits.map((m,i)=>`<button class="talk-row" data-act="deal" data-id="${i}">${talkArt(i)}<span>
    <small>0${i+1} · ${m.concept}${saved.summits?.[i]?" · Signed ✓":""}</small>
    <b>${m.title} →</b>${m.route}</span></button>`).join("")}</div>
  <button class="btn" data-mode-go="politics">World politics on the map →</button></div>`);
};
ACT.deal=el=>{
  const id=+el.dataset.id, m=summits[id], geo={type:"LineString",coordinates:m.points};
  const fit=()=>flyTo(geo,{pad:.82,maxk:14,duration:0});
  setRoutes([{geo}]);setPins(m.points.map(c=>({c})));fit();
  S.quiz={fit,onClick(){},onSea(){}};
  displayDeal(id,[]);
};
ACT.offer=el=>displayDeal(+el.dataset.id,[...el.dataset.moves].map(Number).concat(+el.dataset.offer));
function displayDeal(id,moves){
  const m=summits[id],offers=moves.map((v,i)=>m.rounds[i][1][v]);
  const scores=m.teams.map((_,i)=>offers.reduce((n,o)=>n+o[i+1],0));
  const left=m.teams.filter((_,i)=>scores[i]<2),step=moves.length,done=step===3;
  if(done && !left.length){saved.summits ||= {};saved.summits[id]=true;store.set(saved);}
  setPanel(`<section class="deal">
    <button class="lnk" data-act="summit">‹ All talks</button>
    <div class="deal-head">${talkArt(id)}<div><div class="eyebrow">${m.route}</div><h2>${m.title}</h2></div></div>
    <div class="votes">${m.teams.map((t,i)=>`<div>${boreFace(BORE_NAMES[(id*2+i)%5])}${t}<b>${scores[i]>=2?"✓ Ready":scores[i]+" / 2"}</b>
      <progress max="2" value="${Math.min(2,scores[i])}"></progress></div>`).join("")}</div>
    ${!step?`<p>${m.intro}</p><p class="src">Each side signs at two points. Watch their support change as you draft the deal.</p>`:
      `<blockquote role="status">${offers.at(-1)[3]}</blockquote>`}
    ${done?`<h3>${left.length?left.join(" and ")+" won’t sign":"Two signatures. Deal!"}</h3>
      <p>${left.length?`${left[0]} needed ${2-scores[m.teams.indexOf(left[0])]} more support. Try changing one clause.`:"Both sides have enough reason to say yes."}</p>
      <h4>${m.concept}</h4><p>${m.lesson}</p>
      <div class="btnrow"><button class="btn primary" data-act="deal" data-id="${id}">Renegotiate</button>
      <button class="btn" data-act="deal" data-id="${(id+1)%summits.length}">Next case →</button>
      <button class="btn" data-mode-go="politics">Explore the theory</button></div>`:
      `<small>Move ${step+1} of 3</small><h3>${m.rounds[step][0]}</h3>
      <div class="opts talks">${m.rounds[step][1].map(([choice,a,b],i)=>`<button data-act="offer" data-id="${id}" data-moves="${moves.join("")}" data-offer="${i}">
        <b>${choice}</b><small>${[a,b].map((n,j)=>n?"+"+n+" "+m.teams[j]:"").filter(Boolean).join(" · ")}</small></button>`).join("")}</div>`}
    ${step?`<details><summary>Your draft</summary><ol>${offers.map(o=>`<li>${o[0]}</li>`).join("")}</ol></details>`:""}
  </section>`);
}

// Highest and lowest state averages in the April 2024 NBS food price table.
const baskets=[
  ["Loose local rice","Niger",1785.47,"Benue",993.72],
  ["Tomatoes","Delta",1851.19,"Zamfara",547.22],
  ["Onions","Edo",1814.15,"Kano",453.13],
  ["Loose brown beans","FCT",2288.36,"Yobe",818.03]
];
ACT.market=()=>{
  stopQuiz();
  const states=ngStates(), name=d=>MPI_NAME(d.properties.name);
  const shapes=G.states.selectAll("path").data(states).join("path").attr("class","state");
  const fit=()=>flyTo(featByKey.get("566"),{pad:1,maxk:14,duration:0});
  S.quiz={fit,onClick(){},onSea(){},stop(){G.pins.selectAll("circle").on("click.market",null);}};
  fit();
  const deck=shuffle(baskets);let score=0,i=0;
  function play(){
    const [food,a,x,b,y]=deck[i];
    let locked=false;
    const pair=states.filter(d=>[a,b].includes(name(d)));
    shapes.style("fill",d=>pair.includes(d)?"#f8a04d":"var(--land)").on("click",(ev,d)=>{
      ev.stopPropagation();
      if(!locked && pair.includes(d)) choose(name(d));
    });
    setPins(pair.map(d=>({c:d3.geoCentroid(d),t:name(d)})));
    G.pins.selectAll("circle").on("click.market",(ev,d)=>{ev.stopPropagation();choose(d.t);});
    render();
    setPanel(`<div class="play-page">${playTop("",`Market day · ${i+1} of 4 · April 2024`)}
      <div class="market-head">${foodArt(food)}<div><h2>${food}</h2><p>Where did a kilo cost more?</p></div></div><div class="opts" id="market-choices">${shuffle([a,b]).map(k=>`<button>${k}</button>`).join("")}</div>
      <div role="status" id="receipt"></div>
      <p class="src"><a href="https://www.nigerianstat.gov.ng/pdfuploads/Selected_Food_April_2024.pdf">NBS Food Price Watch</a> · Highest and lowest state averages that month. Today's prices will differ.</p></div>`);
    panel.querySelectorAll("#market-choices button").forEach(btn=>btn.onclick=()=>choose(btn.textContent));
    function choose(k){
      if(locked)return;
      locked=true;
      shapes.style("fill",d=>name(d)===a?"#ef8051":name(d)===b?"#53c6bd":"var(--land)");
      const right=k===a;if(right)score++;
      $("#market-choices").hidden=true;
      $("#receipt").innerHTML=`<h3>${right?"You got it!":"It was "+a+"."} · ${score}/${i+1}</h3>
        <div class="receipt"><div class="high"><span>${a}</span><span>₦${x.toFixed(2)}</span></div><div><span>${b}</span><span>₦${y.toFixed(2)}</span></div><div class="gap"><span>Gap, one kilo</span><span>₦${(x-y).toFixed(2)}</span></div></div>
        <p>What could distance, storage or harvest timing explain? Prices alone can’t tell us the cause.</p>
        <button class="btn primary" id="next-food">${i===3?"Play again":"Next basket →"}</button>`;
      $("#next-food").onclick=()=>++i===4?ACT.market():play();
    }
  }
  play();
};
