// Boot: read the hash route, render the board or one deal, and wire every
// control so search, filters and sorting actually work.
import { DEALS, CATEGORIES, STORES } from "./deals.js";
import { renderBoard, renderDetail } from "./render.js";

const root = document.getElementById("app");
const state = { q: "", category: "All", store: "All stores", minPct: 0, sort: "discount", doorbusters: false };

function draw() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/deal/")) {
    renderDetail(root, decodeURIComponent(hash.slice(7)));
    return;
  }
  renderBoard(root, state);
  wireControls();
}

function wireControls() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => { state.q = q.value; refresh(); });
  const cats = document.getElementById("cats");
  cats.innerHTML = CATEGORIES.map((c) =>
    `<button type="button" class="pill${c === state.category ? " on" : ""}" data-cat="${c}">${c}</button>`).join("");
  cats.querySelectorAll(".pill").forEach((b) => b.addEventListener("click", () => {
    state.category = b.dataset.cat; draw();
  }));
  const store = document.getElementById("store");
  store.innerHTML = STORES.map((s) => `<option${s === state.store ? " selected" : ""}>${s}</option>`).join("");
  store.addEventListener("change", () => { state.store = store.value; refresh(); });
  const minPct = document.getElementById("minPct");
  minPct.value = String(state.minPct);
  minPct.addEventListener("change", () => { state.minPct = Number(minPct.value); refresh(); });
  const sort = document.getElementById("sort");
  sort.value = state.sort;
  sort.addEventListener("change", () => { state.sort = sort.value; refresh(); });
  const door = document.getElementById("door");
  door.checked = state.doorbusters;
  door.addEventListener("change", () => { state.doorbusters = door.checked; refresh(); });
  q.focus({ preventScroll: true });
}

// Re-render the grid without rebuilding the controls, so typing in the search
// box never loses the cursor or the focus.
function refresh() {
  const keep = document.getElementById("q").value;
  const pos = document.getElementById("q").selectionStart;
  draw();
  const q = document.getElementById("q");
  q.value = keep;
  q.setSelectionRange(pos, pos);
}

window.addEventListener("hashchange", draw);
draw();
