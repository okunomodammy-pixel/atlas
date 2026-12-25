// The play surface is independent of Explore's camera and layer preferences.
function roundGlobe(canvas, centre, selected, pins = [], states = false, closeUp = false) {
  const ctx = canvas.getContext("2d");
  ctx.scale(2,2);
  const proj = d3.geoOrthographic().translate([160,160]).rotate([-centre[0],-centre[1]]).scale(148);
  if (closeUp && selected) {
    const feature=featByKey.get(selected);
    const area=d3.geoArea(feature);
    proj.scale(Math.max(148,Math.min(1120,43/Math.sqrt(area))));
    proj.clipAngle(Math.asin(148/proj.scale())*180/Math.PI);
  }
  const trace = d3.geoPath(proj,ctx);
  function draw(feature, fill, line, width) {
    ctx.beginPath(); trace(feature);
    if (fill) {ctx.fillStyle=fill; ctx.fill();}
    if (line) {ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke();}
  }
  ctx.save();
  if (!states) {
    ctx.beginPath();ctx.arc(160,160,148,0,2*Math.PI);ctx.clip();
  }
  const sphere = {type:"Sphere"};
  draw(sphere,"#123e56","#6dc5d7",1);
  draw(d3.geoGraticule10(),null,"#326378",.45);
  const land = states ? ngStates() : featByKey.values();
  if (states) {
    // Fit the whole country, including the FCT, in a local map.
    proj.fitExtent([[40,40],[280,280]],{type:"FeatureCollection",features:land});
    ctx.clearRect(0,0,320,320);
  }
  for (const f of land) draw(f,f.key && f.key===selected ? "#ffc769" : "#3a8a85","#143e52",.65);
  if (!states) {
    if (closeUp) {
      for (const lake of G.lakes.selectAll("path").data()) draw(lake,"#164560",null,0);
    }
    const shade=ctx.createRadialGradient(105,85,20,148,145,170);
    shade.addColorStop(0,"#b6fff322"); shade.addColorStop(.7,"#00143108"); shade.addColorStop(1,"#000a23a0");
    draw(sphere,shade,"#87e0dc99",1);
    if (closeUp) {
      ctx.font="600 14px system-ui";ctx.textAlign="center";
      ctx.lineWidth=3;ctx.strokeStyle="#102d3e";ctx.fillStyle="#f0fffa";
      const taken=[];
      for (const n of relPos(selected)) {
        if (!featByKey.has(n.k)) continue;
        const c=labelPoint(featByKey.get(n.k));
        if(d3.geoDistance(c,centre)>Math.PI/2) continue;
        const [x,y]=proj(c), half=ctx.measureText(n.n).width/2;
        if (Math.hypot(Math.abs(x-160)+half,y-160)>131 || Math.hypot(x-160,y-160)<22 ||
            taken.some(([a,b,w])=>Math.abs(a-x)<w+half+5 && Math.abs(b-y)<17)) continue;
        taken.push([x,y,half]);
        ctx.strokeText(n.n,x,y);ctx.fillText(n.n,x,y);
      }
    }
  }
  for (const [index,point] of pins.entries()) {
    if (!states && d3.geoDistance(centre,point)>Math.PI/2) continue;
    const [x,y]=proj(point);
    if (pins.length===2) {
      const other=proj(pins[1-index]);
      const side=x<other[0] || (x===other[0] && index===0) ? -1 : 1;
      const tx=Math.max(32,Math.min(288,x+side*29));
      const ty=Math.max(36,Math.min(284,y+(y<other[1]?-1:1)*20));
      ctx.strokeStyle="#ffdf9b";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
      ctx.fillStyle="#ffdf9b";ctx.beginPath();ctx.arc(tx,ty,13,0,2*Math.PI);ctx.fill();
      ctx.fillStyle="#0c2534";ctx.font="bold 16px system-ui";ctx.textAlign="center";
      ctx.fillText("AB"[index],tx,ty+5);
    }
    for (const [radius,color] of [[14,"#ffcf8055"],[7,"#0b283b"],[5,"#ffd27c"]]) {
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
  }
  ctx.restore();
}

function roundHint(r,id) {
  if (id==="north") return "Compare the cities with the Equator. If both are south of it, the smaller southern latitude is farther north.";
  if (id==="bigger") return "Think about both width and height. Maps can stretch countries near the poles.";
  if (id==="ngstates") return r.q.includes("share") ? "Compare percentages, even if one state has many more people." : "Check the unit. A count and a percentage can give different answers.";
  if (!r.show || !["capitals","shapes","flags","places","clues","blocs"].includes(id)) return "";
  const f=byKey.get(r.show), neighbours=relPos(r.show).filter(n=>!r.opts.includes(n.n));
  if(!f) return "";
  const location=f.sub || f.reg;
  const clue=neighbours.length ? "It shares a land border with "+neighbours[0].n+"." :
    f.land ? "It has no coastline." : "It has a coastline.";
  return location+" · "+clue;
}

function mcGame(id, scope, practice = null) {
  stopQuiz();
  const game=GAMES[id], N=practice?.length || 10, key=id+":"+scope;
  const app=$(".app"), missed=[], results=[], seen=new Set();
  const region=id==="ngstates" ? "Nigeria" : scope==="Africa" ? "Africa" : "World";
  const title=id==="ngstates" ? "Nigeria’s states" : game.name;
  let hints=0, i=0, score=0, streak=0, longest=0;
  app.classList.add("playing");
  S.quiz={stop(){app.classList.remove("playing");panel.style.removeProperty("--round-bar");}};
  function header() {
    return `<header class="round-head"><button class="round-exit" data-mode-go="quiz" aria-label="Exit to games"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
      <div><b>${esc(title)}</b><small>${practice?"Practice · ":""}${region} · ${Math.min(i+1,N)} of ${N}</small></div>
      <span class="round-points">Score <b>${score}</b></span></header>
      <div class="round-track" aria-hidden="true">${Array.from({length:N},(_,j)=>`<i class="${j<results.length ? (results[j]?"yes":"no") : j===i?"current":""}"></i>`).join("")}</div>`;
  }
  const deck=id==="revision" ? revisionDeck() : null;
  function generate() {
    if (practice) return practice[i];
    if (deck) return revisionQuestion(deck[i]);
    let r;
    for (let tries=0;tries<16;tries++) {
      r=game.gen(scope);
      const token=r.show || r.q+JSON.stringify(r.opts.slice().sort());
      if (!seen.has(token)) {seen.add(token);break;}
    }
    return r;
  }
  function show(r, choice) {
    const answered=choice!==undefined, correct=choice===r.a;
    const template=document.createElement("template");
    template.innerHTML=r.q;
    const graphic=template.content.querySelector(".bigflag,.shape,.clues");
    graphic?.remove();
    const question=template.innerHTML;
    const place=answered && r.show && id!=="bigger" ? byKey.get(r.show) : null;
    const scene=!graphic || answered ? roundScene(r,id,answered) : "";
    const visual=!answered && graphic ? graphic.outerHTML : scene ? scene :
      place || (answered && r.pins?.length) ? '<canvas width="640" height="640" aria-hidden="true"></canvas>' : '';
    const hint=answered?"":roundHint(r,id);
    const label=place ? [place.n,place.sub].filter(Boolean).join(" · ") : "";
    const legend=answered && !scene && r.pins?.length===2 ? r.opts.map((o,j)=>"AB"[j]+" · "+o.split(" (")[0]).join("     /     ") : "";
    const explanation=!correct && r.wrong?.[choice] ? esc(r.wrong[choice])+". " : "";
    setPanel(`<section class="round" data-game="${id}">${header()}<div class="round-body">
      <div class="round-art">${visual}${legend?`<span>${esc(legend)}</span>`:""}${label?`<span>${esc(label)}</span><button class="round-tool" id="round-scale">Show globe</button>`:""}${hint?`<button class="round-tool" id="round-hint">✧ &nbsp; Give me a clue</button><span role="status" id="round-clue"></span>`:""}</div>
      <div class="round-sheet"><div class="q">${question}</div>
      ${answered ? `<div id="why" role="status"><strong class="${correct?"good":"again"}">${correct?"Right.":"Not quite."}</strong>
        <h3>${esc(r.opts[r.a])}</h3>
        ${!correct && !explanation ? `<small>You picked ${esc(r.opts[choice])}</small>`:""}
        <p>${explanation}${esc(r.why)}</p></div>
        <button class="round-next" id="next">${i+1<N?"Next question":"See results"} <span>→</span></button>` :
        `<div class="opts">${r.opts.map((o,j)=>`<button data-j="${j}"><span>${"ABCD"[j]}</span>${esc(o)}</button>`).join("")}</div>`}
      </div></div></section>`);
    const canvas=panel.querySelector("canvas");
    const head=panel.querySelector(".round-head");
    panel.style.setProperty("--round-bar",head.offsetHeight+"px");
    if (canvas) {
      const points=answered ? r.pins || [] : [];
      const centre=place ? labelPoint(featByKey.get(r.show)) :
        points.length ? d3.geoCentroid({type:"MultiPoint",coordinates:points}) : region==="Africa" ? [16,4] : [5,15];
      let closeUp=!!place;
      function renderGlobe() {
        canvas.getContext("2d").resetTransform();
        canvas.getContext("2d").clearRect(0,0,640,640);
        roundGlobe(canvas,centre,place ? r.show : null,place ? (!closeUp || d3.geoArea(featByKey.get(r.show))<0.00005 ? [centre] : []) : points,id==="ngstates",closeUp);
      }
      renderGlobe();
      if (place) $("#round-scale").onclick=e=>{
        closeUp=!closeUp;renderGlobe();e.currentTarget.textContent=closeUp?"Show globe":"Show neighbours";
      };
    }
    if (hint) $("#round-hint").onclick=e=>{
      hints++;
      e.currentTarget.hidden=true;
      $("#round-clue").textContent=hint;
      // A geographic clue should locate the target without printing its name.
      if (canvas && r.show && featByKey.has(r.show)) {
        const c=labelPoint(featByKey.get(r.show));
        const ctx=canvas.getContext("2d");
        ctx.resetTransform();ctx.clearRect(0,0,640,640);
        roundGlobe(canvas,c,r.show,[c]);
      }
      panel.querySelector(".q").focus({preventScroll:true});
    };
    if (answered) {
      $("#next").onclick=()=>{if (++i<N) show(generate());else finish();};
      return;
    }
    panel.querySelectorAll(".opts button").forEach(b=>b.onclick=()=>{
      if (!b.isConnected) return;
      const j=Number(b.dataset.j);
      if (r.lessonId && !practice) grade(r.lessonId,j===r.a);
      results.push(j===r.a);
      if (j===r.a) {score++; longest=Math.max(longest,++streak);}
      else {streak=0; missed.push(r);}
      show(r,j);
    });
  }
  function finish() {
    if (!practice && !hints) {saved.best[key]=Math.max(saved.best[key]||0,score);store.set(saved);}
    setPanel(`<section class="round" data-game="${id}">${header()}<div class="round-result">
      <h2>${practice?"Practice complete":"Round complete"}</h2>${gameStamp(score,N)}<p class="score">${score} / ${N}</p>
      <p>Clues used · ${hints}<br>Longest streak · ${longest}${practice?"":hints?"<br>Practice with clues keeps your best unchanged.":" &nbsp; Personal best · "+saved.best[key]+"/10"}</p>
      ${missed.length ? `<button class="round-next" id="retry-round">Retry ${missed.length} missed ${missed.length===1?"question":"questions"} →</button>`:""}
      <div class="btnrow"><button class="btn" data-act="game" data-g="${id}" data-scope="${scope}">Play again</button><button class="btn" data-mode-go="quiz">All games</button></div>
      ${missed.length ? `<h3 class="round-look">What you missed</h3><ul class="round-missed">${missed.map(r=>`<li><i aria-hidden="true">${r.show && byKey.get(r.show)?.flag || "✎"}</i><span>${r.show && !r.why.includes(byKey.get(r.show)?.n) && !r.why.includes(nameOf(r.show)) ? `<b>${esc(nameOf(r.show))}.</b> ` : ""}${esc(r.why)}</span></li>`).join("")}</ul>`:""}
    </div></section>`);
    if (missed.length) $("#retry-round").onclick=()=>mcGame(id,scope,shuffle(missed).map(r=>{
      const order=shuffle(r.opts.map((_,j)=>j));
      return {...r,pins:r.pins?.length===order.length ? order.map(j=>r.pins[j]) : r.pins,opts:order.map(j=>r.opts[j]),wrong:r.wrong && order.map(j=>r.wrong[j]),a:order.indexOf(r.a)};
    }));
  }
  show(generate());
}
