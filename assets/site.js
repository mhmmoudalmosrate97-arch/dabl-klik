"use strict";
/* the menu on a phone */
(() => {
  const top = document.querySelector(".top"), b = document.getElementById("menu");
  const set = o => { top.classList.toggle("open", o); b.setAttribute("aria-expanded", o); };
  b.onclick = () => set(!top.classList.contains("open"));
  top.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && top.classList.contains("open")) { set(false); b.focus(); } });
})();

/* try the till */
(() => {
  const T = JSON.parse(document.getElementById("till-data").textContent), list = document.getElementById("rl"), tot = document.getElementById("rt"), pay = document.getElementById("rp"), clr = document.getElementById("rx"), say = document.getElementById("say");
  let cart = new Map(), done = false;
  const money = v => v.toFixed(2), sum = () => [...cart].reduce((a, [i, n]) => a + T.items[i][1] * n, 0);
  const cur = v => T.after ? `${money(v)} ${T.cur}` : T.cur + money(v);
  function show(hit) {
    tot.textContent = cur(sum()); pay.disabled = clr.disabled = !cart.size;
    if (!cart.size) { list.innerHTML = `<div class="hint">${done ? T.thanks : T.empty}</div>`; return; }
    list.querySelector(".hint") && (list.innerHTML = "");
    for (const [i, n] of cart) {
      let li = list.querySelector(`[data-i="${i}"]`);
      if (!li) { li = document.createElement("li"); li.dataset.i = i; list.append(li); }
      li.innerHTML = `<span>${T.items[i][0]}</span><span class="num">${n} ×</span><b class="num">${money(T.items[i][1] * n)}</b>`;
    }
    if (hit !== undefined) say.textContent = `${T.items[hit][0]}. ${T.total} ${cur(sum())}`;
  }
  document.querySelectorAll(".goods button").forEach((b, i) => b.onclick = () => { done = false; cart.set(i, (cart.get(i) || 0) + 1); show(i); });
  pay.onclick = () => { say.textContent = `${T.thanks} ${cur(sum())}`; cart.clear(); done = true; list.innerHTML = ""; show(); };
  clr.onclick = () => { cart.clear(); done = false; list.innerHTML = ""; show(); };
  show();
})();

/* the downloads: the file starts, and a message says who to ask for the trial code */
(() => {
  const d = document.getElementById("got"); if (!d) return;
  const phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  document.querySelectorAll(".get").forEach(a => a.addEventListener("click", e => {
    if (phone) e.preventDefault();
    d.classList.toggle("ph", phone);
    document.getElementById("got-h").textContent = phone ? `${a.dataset.n} للكمبيوتر` : `${a.dataset.n} قاعد ينزل`;
    document.getElementById("got-w").href = a.dataset.w; d.showModal();
  }));
  document.getElementById("got-x").onclick = () => d.close();
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
})();
