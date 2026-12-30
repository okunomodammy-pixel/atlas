/* The stickers in the packs: cut-out pictures in src/stickers, one object each, put on a plain coloured card.
   build/dist.py fills STICKERS with the ones the packs in threads.json ask for. */
const STICKERS = {/* __STICKERS__ */};
for (const n in STICKERS) FIND_ART["st-" + n] = ["#143c4c", `<image href="${STICKERS[n]}" x="-16" y="-16" width="32" height="32"/>`];
/* A sticker is [name, card colour, and sometimes a second one that joins it where there is room]. */
const packStick = ([n, g, too], cls = "") => { const im = x => `<img src="${STICKERS[x]}" alt="" draggable="false">`; return `<span class="pack-scene pack-stick ${cls}" style="--g:${g}">${im(n)}${too && cls === "live" ? im(too) : ""}</span>`; };
/* The back of a card, for the ones you haven't turned over. */
const packBack = c => `<svg class="pack-scene" viewBox="0 0 60 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${c}" d="M0 0H60V80H0Z"/><g fill="none" stroke="#fff6e2" stroke-opacity=".6" stroke-width="1.600"><rect x="6" y="6" width="48" height="68" rx="5"/><circle cx="30" cy="40" r="15"/><path d="M15 40H45M30 25V55M30 25Q18 40 30 55 42 40 30 25"/></g></svg>`;
const PACK_HOMES = {yes: '<path fill="#2f8f5b" d="M3 13L14 4 25 13V25H3Z"/><path fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M9 16.500L13 20.500 20 12.500"/>',
  part: '<path fill="none" stroke="#c97a16" stroke-width="2" stroke-dasharray="3 2.500" d="M4 13.500L14 5 24 13.500V24H4Z"/><path fill="#e39a2e" d="M4 15H24V24H4Z"/>',
  new: '<path fill="#1c8a9b" d="M2 14L10 7 18 14V25H2Z"/><path fill="#dc5841" d="M12 11L19.500 4 27 11V25H18V14Z"/>'};
const packHome = s => `<svg class="pack-home" viewBox="0 0 28 28" aria-hidden="true">${PACK_HOMES[s.mark]}</svg>`;
const packBag = '<svg class="pack-home" viewBox="0 0 28 28" aria-hidden="true"><path fill="none" stroke="#8a5220" stroke-width="2" d="M10 9V6Q10 4 12 4H16Q18 4 18 6V9"/><rect x="3" y="9" width="22" height="15" rx="2.500" fill="#b9772f"/><path fill="#8a5220" d="M7 9H10V24H7ZM18 9H21V24H18Z"/></svg>';
