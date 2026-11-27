// Rendering: turns the filtered list into the page. Every control on the
// page is wired here, and every card shows the same facts — product, store,
// sale price, usual price, discount, store link and check time.
import { DEALS, COMPARE, CHECKED_NOTE, STORES } from "./deals.js";
import { discountPct, saved, money, verdict, checkLabel, applyFilters } from "./filters.js";

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function dealCard(d) {
  const pct = discountPct(d);
  const v = verdict(d);
  return `<article class="card" data-id="${d.id}">
    <div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <div class="prices"><span class="sale">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">-${pct}%</span></div>
    <p class="save">You save ${money(saved(d))}</p>
    <p class="verdict ${v.cls}" title="${esc(v.blurb)}">${esc(v.label)}</p>
    <p class="why">${esc(d.note)}</p>
    <p class="checked">Checked ${checkLabel(d.checked)} · ${esc(d.source)}</p>
    <a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
  </article>`;
}

function compareTable(c) {
  const best = Math.min(...c.rows.map((r) => r.price));
  const rows = c.rows.map((r) =>
    `<tr><td>${esc(r.store)}</td><td class="${r.price === best ? "best" : ""}">${money(r.price)}${r.price === best ? " ★ cheapest" : ""}</td></tr>`).join("");
  return `<section class="compare"><h3>${esc(c.product)} — same product, every store</h3>
    <table><thead><tr><th>Store</th><th>Price</th></tr></thead><tbody>${rows}</tbody></table>
    <p>${esc(c.note)}</p></section>`;
}

export function renderBoard(root, state) {
  const list = applyFilters(DEALS, state);
  const top = DEALS.reduce((a, b) => (saved(b) > saved(a) ? b : a));
  const door = DEALS.filter((d) => discountPct(d) >= 50).length;
  const maxPct = Math.max(...DEALS.map(discountPct));
  const totalSaved = DEALS.reduce((s, d) => s + saved(d), 0);
  root.innerHTML = `
  <section class="hero">
    <p class="kicker">BLACK FRIDAY · 27 NOV — CYBER MONDAY · 30 NOV 2026</p>
    <h1>Black Friday Radar</h1>
    <p class="sub">Every deal on this board was price-checked at its store or in a deals source that names the store. No inflated “was” prices, no dead links — and an honest verdict on whether it is really a deal.</p>
    <div class="stats">
      <div><strong>${DEALS.length}</strong><span>checked deals</span></div>
      <div><strong>${STORES.length - 1}</strong><span>stores</span></div>
      <div><strong>-${maxPct}%</strong><span>deepest cut</span></div>
      <div><strong>${door}</strong><span>doorbusters (50%+ off)</span></div>
      <div><strong>${money(totalSaved)}</strong><span>total saving on the board</span></div>
    </div>
    <p class="fine">${esc(CHECKED_NOTE)}</p>
  </section>
  <section class="featured">
    <p class="kicker">DEAL OF THE DAY</p>
    <h2>${esc(top.title)}</h2>
    <p class="feat-prices"><span class="sale">${money(top.price)}</span> <span class="was">${money(top.was)}</span> <span class="off">-${discountPct(top)}%</span></p>
    <p>${esc(top.note)} Sold at ${esc(top.store)} — <a href="${esc(top.url)}" target="_blank" rel="noopener">view at ${esc(top.store)} ↗</a></p>
    <p class="checked">Checked ${checkLabel(top.checked)} · ${esc(top.source)}</p>
  </section>
  <section class="controls" aria-label="Find a deal">
    <input id="q" type="search" placeholder="Search deals — try “airpods”, “TV”, “LEGO”…" value="${esc(state.q)}" aria-label="Search deals">
    <div class="pills" id="cats"></div>
    <div class="selects">
      <label>Store <select id="store"></select></label>
      <label>Min. discount <select id="minPct">
        <option value="0">Any discount</option><option value="20">20% off or more</option>
        <option value="30">30% off or more</option><option value="50">50% off or more</option>
      </select></label>
      <label>Sort <select id="sort">
        <option value="discount">Biggest % off</option><option value="saving">Biggest $ saving</option>
        <option value="price">Lowest price</option>
      </select></label>
      <label class="check"><input type="checkbox" id="door"> Doorbusters only</label>
    </div>
  </section>
  <p class="count" id="count"></p>
  <section class="grid" id="grid"></section>
  <section class="compare-block"><h2>Same product, every store</h2>
    <p>Before you buy, check the price elsewhere. Four products on this board are on sale at more than one store — here is who is actually cheapest.</p>
    ${COMPARE.map(compareTable).join("")}
  </section>
  <footer><p><strong>How this board is checked.</strong> Each deal was read at its store or in a deals source that names the store, on the date shown on its card. “Was” is the store's own comparison price as the source reported it, and the % off is worked out from the two prices — never typed in by hand. Prices move during Black Friday, so confirm at checkout. Deals sources: The Shortcut (Fri 27 Nov), TradingView / Benzinga (Fri 27 Nov), The Financial (Fri 27 Nov), Popular Science Amazon roundup (Mon 24 Nov, same Nov 19–30 sale), BuyVia Costco ad scan (Fri 27 Nov), MacPrices + The Street on Target (Fri 27 Nov) — new deals added and prices re-checked Sat 28 Nov.</p>
  <p>Black Friday Radar is an independent deal board, not affiliated with Amazon, Best Buy, Walmart, Target, Newegg or Costco.</p></footer>`;
  const grid = root.querySelector("#grid");
  const count = root.querySelector("#count");
  grid.innerHTML = list.length ? list.map(dealCard).join("") : `<p class="empty">No deals match that search. Try clearing a filter — the board holds ${DEALS.length} checked deals.</p>`;
  count.textContent = list.length + " of " + DEALS.length + " deals · sorted by " + (state.sort === "saving" ? "biggest $ saving" : state.sort === "price" ? "lowest price" : "biggest % off");
}

export function renderDetail(root, id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) { root.innerHTML = `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></p>`; return; }
  const pct = discountPct(d);
  const v = verdict(d);
  const same = COMPARE.filter((c) => c.product.toLowerCase().includes(d.title.split(" ").slice(0, 2).join(" ").toLowerCase()) || d.title.toLowerCase().includes(c.product.split(" ").slice(1, 3).join(" ").toLowerCase()));
  root.innerHTML = `<p class="back"><a href="#/">← All ${DEALS.length} deals</a></p>
  <article class="detail">
    <div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    <h1>${esc(d.title)}</h1>
    <div class="prices big"><span class="sale">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span><span class="off">-${pct}%</span></div>
    <p class="save">You save ${money(saved(d))} off the usual price of ${money(d.was)}.</p>
    <p class="verdict ${v.cls}">${esc(v.label)} — ${esc(v.blurb)}</p>
    <p class="why">${esc(d.note)}</p>
    <p class="checked">Price checked ${checkLabel(d.checked)} · Source: ${esc(d.source)}</p>
    <a class="buy big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
    <p class="fine">Link goes to the store's search for this product. Confirm the price at checkout — Black Friday prices move fast.</p>
  </article>
  ${same.map(compareTable).join("")}
  <h2>More ${esc(d.category)} deals</h2>
  <section class="grid">${DEALS.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 4).map(dealCard).join("")}</section>`;
}
