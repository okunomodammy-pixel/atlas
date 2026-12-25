// Each puzzle stays in one region so overseas borders cannot shortcut a trail.
const trails = [
  ["NGA","GHA"], ["KEN","ZMB"], ["PRT","ITA"], ["THA","VNM"],
  ["MEX","PAN"], ["COL","CHL"], ["NGA","EGY"], ["SEN","CMR"]
];

// Reading prompts refer to the same Natural Earth shapes and border records as the game.
const trailNotes = [
  "Follow the Gulf of Guinea west from Lagos. Benin and Togo each have a short stretch of coast but reach far inland. On a small map it’s easy to miss one and imagine that Ghana is next door.",
  "Trace the east side of Lake Victoria south from Kenya. Tanzania touches both Kenya and Zambia. Zambia has no coast, even though Tanzania stretches all the way to the Indian Ocean.",
  "Start at Portugal’s Atlantic edge. Spain occupies most of the Iberian Peninsula. To reach Italy over land, look for the narrow link across the Pyrenees into France.",
  "Look at the two countries between Thailand and Vietnam. Laos gives you a northern option and Cambodia a southern one. Both take two crossings. Which would you choose on the way back?",
  "Follow the narrowing strip of land south from Mexico. Guatemala connects Mexico to Honduras. From Honduras, trace the chain through Nicaragua and Costa Rica to Panama.",
  "Trace the Pacific coast south. Ecuador looks like the obvious next step, but Colombia also shares an inland border with Peru. That connection lets you reach Chile in two crossings.",
  "Find the corner of Nigeria beside Lake Chad. Chad connects Nigeria with both Libya and Sudan. Both countries touch Egypt. A small shared border can change the whole puzzle.",
  "Look east from Senegal into Mali, then across Niger towards Chad. Each of these countries stretches well into the Sahara. A short chain of names can still span an enormous distance."
];

function trailGraph(id) {
  const [start, goal] = trails[id].map(code => byC3.get(code));
  const region = byKey.get(start).reg;
  const edges = new Map();
  for (const [k,f] of byKey) {
    if (!f.un || f.reg !== region || !featByKey.has(k)) continue;
    edges.set(k, f.b.map(code => byC3.get(code)).filter(n => {
      const other = byKey.get(n);
      return other?.un && other.reg === region && featByKey.has(n) && other.b.includes(f.c3);
    }));
  }
  // Breadth-first distances also give a shortest hint from any detour.
  const distance = new Map([[goal,0]]);
  for (const [k,d] of distance) {
    for (const n of edges.get(k)) if (!distance.has(n)) distance.set(n,d+1);
  }
  return {start,goal,edges,distance,region,key:"trail:"+trails[id].join("-")};
}

const crossings = n => n + (n === 1 ? " border" : " borders");
function trailMenu() {
  setMode("quiz");
  const flag = k => esc(byKey.get(k).flag || "");
  setPanel(`<div class="play-page">${playTop("")}<div class="trail-head">${findIcon("trailart")}<h2>Border trails</h2></div><p>How few borders can you cross? Move between neighbouring UN member countries in the same region. Use the map or choose a name.</p>
    <div class="trail-list">${trails.map((_,i) => {
      const {start,goal,distance,key} = trailGraph(i);
      const best = saved.best[key];
      return `<button class="cardbtn" data-act="trailStart" data-id="${i}"><i class="trail-flags" aria-hidden="true">${flag(start)}<em>→</em>${flag(goal)}</i>
        <b>${esc(nameOf(start))} → ${esc(nameOf(goal))}</b>
        <span>Shortest · ${crossings(distance.get(start))}${best ? " · Best "+best+(best===distance.get(start)?" ✓":"") : ""}</span></button>`;
    }).join("")}</div><p class="src">Based on shared land borders in the atlas. These puzzles don’t describe roads or open border crossings.</p></div>`);
}

function startTrail(id) {
  setMode("quiz");
  const {start,goal,edges,distance,region,key} = trailGraph(id);
  const route = [start], target = distance.get(start);
  let hints = 0, recall = null;
  function recallStep(k) {
    if (!recall) {
      recall = {index:route.length-1, misses:0};
      G.countrylabels.attr("display","none");
      setRoutes([]);
    } else if (recall.index === 0) return;
    else if (k !== route[recall.index-1]) {
      recall.misses++;
      message("Think back to your own route. Which country did you visit just before "+nameOf(route[recall.index])+"?");
      return;
    } else recall.index--;
    const here = route[recall.index];
    S.color = k => k===here ? "var(--sel)" : null;
    paint();
    if (!recall.index) {
      G.countrylabels.attr("display",null);
      setRoutes([{geo:{type:"LineString",coordinates:route.map(n=>centroid.get(n))}}]);
      setPanel(`<button class="back" data-act="trails">← Border trails</button><h2>Back in ${esc(nameOf(start))}</h2>
        <p>${recall.misses ? "You rebuilt the route. Try it again later and see which borders come back to you." : "You retraced every border on the first try."}</p>
        <div class="card">${route.slice().reverse().map(n=>esc(nameOf(n))).join(" → ")}</div>
        <button class="btn" data-act="trailStart" data-id="${(id+1)%trails.length}">Next trail</button>`);
      return;
    }
    flyToKeys([here,...edges.get(here)],{pad:.65,duration:400});
    const options = shuffle(edges.get(here));
    setPanel(`<button class="back" data-act="trails">← Border trails</button>
      <div class="eyebrow">Return trip · ${route.length-recall.index} of ${route.length-1}</div>
      <h2>What came before ${esc(nameOf(here))}?</h2>
      <p role="status" class="trail-status">Retrace your own route to ${esc(nameOf(start))}. Tap the unlabelled map or choose a name.</p>
      <div class="trail-options">${options.map(n=>`<button class="btn" data-act="trailMove" data-key="${n}"><i aria-hidden="true">${esc(byKey.get(n).flag || "")}</i>${esc(nameOf(n))}</button>`).join("")}</div>`);
  }
  function move(k) {
    if (recall) return recallStep(k);
    const here = route.at(-1);
    if (here === goal) return;
    if (!edges.get(here).includes(k)) {
      message(k === here ? "You’re already here. Choose a neighbour." :
        "Choose a highlighted neighbour of "+nameOf(here)+" in "+region+".");
      return;
    }
    route.push(k);
    if (k === goal) {
      saved.best[key] = Math.min(saved.best[key] || Infinity,route.length-1);
      store.set(saved);
    }
    draw();
  }
  function message(text) { panel.querySelector(".trail-status").textContent = text; }
  function hint() {
    const here = route.at(-1);
    const next = edges.get(here).find(k => distance.get(k) === distance.get(here)-1);
    hints++;
    message("Try "+nameOf(next)+". From there, "+crossings(distance.get(next))+" left.");
    panel.querySelector('[data-act="trailHint"]').disabled = true;
  }
  function fit() {
    const here = route.at(-1);
    flyToKeys(here===goal ? route : [here,goal,...edges.get(here)], {pad:.68, duration:450});
  }
  function draw() {
    const here = route.at(-1), done = here===goal, count = route.length-1;
    const options = edges.get(here).slice().sort((a,b)=>nameOf(a).localeCompare(nameOf(b)));
    S.sel = null;
    S.color = k => k===goal ? "var(--hit)" : k===here ? "var(--sel)" :
      !done && options.includes(k) ? "var(--nb)" : route.includes(k) ? "var(--tag)" : null;
    paint();
    const points = route.map(k=>centroid.get(k));
    setRoutes(count ? [{geo:{type:"LineString",coordinates:points}}] : []);

    fit();
    const pathText = route.map(k=>esc(nameOf(k))).join(" → ");
    const previous = distance.get(route.at(-2)), left = distance.get(here);
    const feedback = !count ? "Tap a neighbour on the map or choose below." :
      left < previous ? "Closer. "+crossings(left)+" left." :
      left === previous ? "Still "+crossings(left)+" away. Try a different direction." :
      "A detour. Now "+crossings(left)+" away.";
    setPanel(`<button class="back" data-act="trails">← Border trails</button>
      <h2>${done ? "You reached "+esc(nameOf(goal)) : esc(nameOf(here))+" → "+esc(nameOf(goal))}</h2>
      <div class="trail-stats">${crossings(count)} crossed · Shortest route ${target}</div>
      ${done ? `<p><b>${count===target ? "You found a shortest route." : "Can you save "+crossings(count-target)+" next time?"}</b> Your best is ${saved.best[key]}. Hints used · ${hints}</p>
        <div class="card">${pathText}</div>
        <h4>Read the shape</h4><p>${esc(trailNotes[id])}</p>
        <button class="btn primary" data-act="trailRecall">Retrace it without labels</button>
        <div class="btnrow"><button class="btn" data-act="trailStart" data-id="${(id+1)%trails.length}">Next trail</button>
        <button class="btn" data-act="trailStart" data-id="${id}">Try again</button>
        <button class="btn" data-go="${goal}">Explore ${esc(nameOf(goal))}</button></div>` :
      `<p role="status" class="trail-status">${feedback}</p>
        <div class="trail-options">${options.map(k=>`<button class="btn" data-act="trailMove" data-key="${k}"><i aria-hidden="true">${esc(byKey.get(k).flag || "")}</i>${esc(nameOf(k))}</button>`).join("")}</div>
        <div class="btnrow"><button class="btn" data-act="trailHint">Hint</button>
        <button class="btn" data-act="trailStart" data-id="${id}">Restart</button></div>
        ${count ? `<p class="src">${pathText}</p>` : ""}`}
      <p class="src">Gold marks your current country during play. Green marks the goal. Lines connect places in order.</p>`);
  }
  S.quiz = {onClick:move, hint, fit, recallStep, stop:()=>G.countrylabels.attr("display",null)};
  draw();
}
ACT.trails = trailMenu;
ACT.trailStart = b => startTrail(Number(b.dataset.id));
ACT.trailMove = b => S.quiz.onClick(b.dataset.key);
ACT.trailHint = () => S.quiz.hint();
ACT.trailRecall = () => S.quiz.recallStep();
