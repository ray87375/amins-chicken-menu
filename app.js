/* Menu page: draws the menu from menu.js and runs the cart. */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* The page's own language decides what is shown: L("English", "Arabic"). */
const AR = document.documentElement.lang === "ar";
const L = (en, ar) => AR ? ar : en;
const LL = L("LBP", "ل.ل");
const size = k => `<span class="size">${esc(sizeName(k, AR ? 1 : 0))}</span>`;
const lbp = n => n.toLocaleString("en-US");
const usd = n => "$" + (n / RATE).toFixed(2);
const $usd = n => `<bdi dir="ltr">${usd(n)}</bdi>`;
const sizeName = (k, i) => { const s = SIZES[k] || [k]; return s[i] || s[0]; };
const $ = id => document.getElementById(id);
$("rate").textContent = lbp(RATE);
$("wa").href = "https://wa.me/" + WHATSAPP;

const sizesOf = it => it.prices || [[it.unit, it.price]];

document.getElementById("photos").innerHTML = PHOTOS.map(p =>
  `<a class="photo" href="#${p.to}"><img src="${p.img}" alt=""><span>${esc(L(p.en, p.ar))}</span></a>`).join("");
document.getElementById("tabs").innerHTML = MENU.map((s, i) =>
  `<a href="#${s.id}" data-id="${s.id}"${i ? "" : ' class="on"'}>${esc(L(s.en, s.ar))}</a>`).join("");
document.getElementById("menu").innerHTML = MENU.map(s => `
  <section id="${s.id}"><div class="head"><h2>${esc(L(s.en, s.ar))}</h2></div><ul>${s.items.map(it => `
    <li><div class="row">
      <div><span class="en">${esc(L(it.en, it.ar))}</span>${it.veg ? `<span class="badge">${L("Veggie", "نباتي")}</span>` : ""}</div>
      <button class="add" type="button" data-add="${esc(it.en)}" aria-label="${L("Add", "أضف")} ${esc(L(it.en, it.ar))}">${L("Add", "أضف")}</button>
    </div>${L(it.descEn, it.descAr) ? `<p class="desc">${esc(L(it.descEn, it.descAr))}</p>` : ""}
    <div class="prices">${sizesOf(it).map(([k, p]) => `${k ? size(k) : "<span></span>"}<span class="amount">${lbp(p)} <small>${LL}</small></span><span class="usd">${$usd(p)}</span>`).join("")}</div></li>`).join("")}</ul></section>`).join("");

if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    document.querySelectorAll(".tabs a").forEach(a => {
      const on = a.dataset.id === e.target.id;
      a.classList.toggle("on", on);
      if (on) { const b = a.parentElement; b.scrollTo({ left: a.offsetLeft - b.offsetLeft - b.clientWidth / 2 + a.clientWidth / 2 }); }
    });
  }), { rootMargin: "-20% 0px -70% 0px" });
  document.querySelectorAll("main section").forEach(s => obs.observe(s));
}

/* ---------------- Cart ----------------
   A line = { n: dish, s: size, c: flavour, no: [], ex: [], note, q }. Prices are never stored,
   they are always read from MENU, so an old saved cart can't keep an old price. */
const DISH = {};
MENU.forEach(sec => sec.items.forEach(it => { DISH[it.en] = { it, sec }; }));
const keys = v => !v ? [] : v === "all" ? Object.keys(OPTIONS) : v.split(" ");
const extrasOf = d => keys(d.it.extra || d.sec.extra);
const plusOf = (d, k) => (d.sec.id === "sandwiches" && OPTIONS[k].plusSandwich) || OPTIONS[k].plus;
const simple = d => !d.it.prices && !d.it.no && !d.it.choose && !extrasOf(d).length;
const unitPrice = l => { const d = DISH[l.n];
  return sizesOf(d.it).find(x => (x[0] || "") === l.s)[1] + l.ex.reduce((t, k) => t + (plusOf(d, k) || 0), 0); };
const unpriced = l => l.ex.some(k => plusOf(DISH[l.n], k) == null);
const total = () => cart.reduce((t, l) => t + unitPrice(l) * l.q, 0);
const count = () => cart.reduce((t, l) => t + l.q, 0);
/* "Taouk" is both a sandwich and a platter, so sandwiches say so outside their section. */
function title(l) {
  const { it, sec } = DISH[l.n];
  let en = it.en, a = it.ar;
  if (sec.kind && !/sandwich|burger/i.test(en)) en += " " + sec.kind[0];
  if (sec.kind && !/برغر/.test(a)) a = sec.kind[1] + " " + a;
  const x = [], y = [];
  if (l.c) { const c = it.choose.find(c => c[0] === l.c); x.push(c[0]); y.push(c[1]); }
  if (l.s) { x.push(sizeName(l.s, 0)); y.push(sizeName(l.s, 1)); }
  return [[en, ...x].join(", "), [a, ...y].join("، ")];
}

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const valid = l => { try { const d = DISH[l.n];
  return l.q > 0 && l.no.every(k => OPTIONS[k]) && l.ex.every(k => OPTIONS[k]) && (!d.it.choose || d.it.choose.some(c => c[0] === l.c)) && unitPrice(l) > 0; } catch (e) { return false; } };
let cart = [].concat(load("amins-cart", [])).filter(valid);
const member = load("amins-member", {});   // set when they sign up on the landing page
const info = { pos: null, placed: false, type: "delivery", name: member.first ? `${member.first} ${member.last}` : "", address: "", note: "" };

function changed() {
  store("amins-cart", cart);
  const n = count();
  $("cartbar").hidden = !n;
  document.body.classList.toggle("has-cart", n > 0);
  $("opencart").innerHTML = `<span>${L("View order", "شوف الطلب")}<small>${L(n === 1 ? "1 item" : n + " items", "عدد الأصناف: " + n)}</small></span><span>${lbp(total())} ${LL}<small>${$usd(total())}</small></span>`;
}
function put(l) {
  const id = x => JSON.stringify([x.n, x.s, x.c, x.no, x.ex, x.note]);
  const same = cart.find(x => id(x) === id(l));
  if (same) same.q += l.q; else cart.push(l);
  changed();
  $("live").textContent = L(`${title(l)[0]} added`, `تمت إضافة ${title(l)[1]}`);
}
const head = (id, en, a) => `<div class="dh"><h2 id="${id}">${esc(L(en, a))}</h2><button class="x" type="button" data-close aria-label="${L("Close", "إغلاق")}">×</button></div>`;
const chip = (type, name, val, html, on, cls = "") =>
  `<label class="chip ${cls}"><input type="${type}" name="${name}" value="${esc(val)}"${on ? " checked" : ""}><span class="c">${html}</span></label>`;
const stepper = (q, i = "") => `<span class="step"><button type="button" data-q="-1" data-i="${i}" aria-label="${L("One less", "إنقاص")}">−</button><b>${q}</b><button type="button" data-q="1" data-i="${i}" aria-label="${L("One more", "زيادة")}">+</button></span>`;

/* Dish options */
let cur, qty;
function openDish(name) {
  const d = DISH[name];
  if (simple(d)) {
    put({ n: name, s: d.it.unit || "", c: "", no: [], ex: [], note: "", q: 1 });
    const b = document.querySelector(`[data-add="${CSS.escape(name)}"]`), old = b.innerHTML;
    if (!b.dataset.busy) { b.dataset.busy = 1; b.textContent = L("Added ✓", "أُضيف ✓"); setTimeout(() => { b.innerHTML = old; delete b.dataset.busy; }, 1200); }
    return;
  }
  cur = d; qty = 1;
  const { it } = d, sz = sizesOf(it), ex = extrasOf(d);
  $("item").innerHTML = head("item-t", it.en, it.ar) + `<form class="db" id="f">
    ${it.prices ? `<fieldset><legend>${L("Size", "الحجم")}</legend><div class="chips">${sz.map(([k, p], i) => chip("radio", "s", k, `${esc(sizeName(k, AR ? 1 : 0))}<br>${lbp(p)} · ${$usd(p)}`, i === 0)).join("")}</div></fieldset>` : ""}
    ${it.choose ? `<fieldset><legend>${L("Choose one", "اختار")}</legend><div class="chips">${it.choose.map((c, i) => chip("radio", "c", c[0], esc(L(c[0], c[1])), i === 0)).join("")}</div></fieldset>` : ""}
    ${it.no ? `<fieldset><legend>${L("Remove", "بدون")}</legend><p class="hint">${L("Tap what you don't want", "اضغط على ما لا تريده")}</p><div class="chips">${keys(it.no).map(k => chip("checkbox", "no", k, esc(L(OPTIONS[k].en, OPTIONS[k].ar)), false, "rm")).join("")}</div></fieldset>` : ""}
    ${ex.length ? `<fieldset><legend>${L("Add extra", "زيادة")}</legend>${ex.some(k => plusOf(d, k) == null) ? `<p class="hint">${L("We'll confirm the price of extras on WhatsApp", "نؤكد سعر الإضافات على واتساب")}</p>` : ""}<div class="chips">${ex.map(k => { const p = plusOf(d, k);
      return chip("checkbox", "ex", k, esc(L(OPTIONS[k].en, OPTIONS[k].ar)) + (p ? ` <b><bdi dir="ltr">+${lbp(p)}</bdi></b>` : ""), false); }).join("")}</div></fieldset>` : ""}
    <label class="lab" for="n">${L("Note", "ملاحظة")}</label><input class="field" id="n" name="note" maxlength="120" dir="auto" autocomplete="off">
  </form><div class="df"><div class="buy">${stepper(1)}<button class="main" type="button" id="put"></button></div></div>`;
  sum(); $("item").showModal();
}
function line() {
  const f = new FormData($("f"));
  return { n: cur.it.en, s: cur.it.prices ? f.get("s") : cur.it.unit || "", c: f.get("c") || "", no: f.getAll("no"), ex: f.getAll("ex"), note: (f.get("note") || "").trim(), q: qty };
}
function sum() {
  const p = unitPrice(line()) * qty;
  $("item").querySelector(".step b").textContent = qty;
  $("put").innerHTML = `<span>${L("Add", "أضف")}</span><span>${lbp(p)} ${LL}<small>${$usd(p)}</small></span>`;
}
$("item").addEventListener("change", e => {
  /* "no pickles" and "extra pickles" can't both be true */
  if (e.target.checked && (e.target.name === "no" || e.target.name === "ex")) {
    const o = $("f").querySelector(`[name="${e.target.name === "no" ? "ex" : "no"}"][value="${e.target.value}"]`);
    if (o) o.checked = false;
  }
  sum();
});
$("item").addEventListener("submit", e => e.preventDefault());
$("item").addEventListener("click", e => {
  const q = e.target.closest("[data-q]");
  if (q) { qty = Math.min(50, Math.max(1, qty + +q.dataset.q)); sum(); }
  if (e.target.closest("#put")) { put(line()); closeSheet($("item")); }
});

/* Order */
const list = (l, k, i) => l[k].map(o => OPTIONS[o][i]).join(i === "en" ? ", " : "، ");
function drawLines() {
  $("lines").innerHTML = cart.map((l, i) => { const t = title(l), p = unitPrice(l) * l.q; return `<div class="ln">
    <p class="t" style="color:inherit;font-size:16px">${esc(t[AR ? 1 : 0])}</p>
    ${l.no.length ? `<p>${L("No: ", "بدون: ")}${esc(list(l, "no", L("en", "ar")))}</p>` : ""}
    ${l.ex.length ? `<p>${L("Extra: ", "زيادة: ")}${esc(list(l, "ex", L("en", "ar")))}</p>` : ""}
    ${l.note ? `<p dir="auto">${esc(l.note)}</p>` : ""}
    <div class="b">${stepper(l.q, i)}<span>${lbp(p)} ${LL}<small>${$usd(p)}</small></span></div></div>`; }).join("");
  $("send").innerHTML = `<span>${L("Send on WhatsApp", "أرسل على واتساب")}</span><span>${lbp(total())} ${LL}<small>${$usd(total())}</small></span>`;
  $("extra-note").hidden = !cart.some(unpriced);
}
function openCart() {
  const T = [["delivery", "Delivery", "توصيل"], ["pickup", "Pickup", "استلام"], ["dinein", "Dine-in", "داخل المطعم"]];
  $("cart").innerHTML = head("cart-t", "Your order", "طلبك") + `<div class="db"><div id="lines"></div>
    <button class="clear" type="button" id="clear">${L("Empty the order", "إفراغ الطلب")}</button>
    <fieldset><legend>${L("How do you want it?", "كيف تريد طلبك؟")}</legend><div class="chips">${T.map(t => chip("radio", "type", t[0], L(t[1], t[2]), info.type === t[0])).join("")}</div></fieldset>
    <label class="lab" for="name">${L("Name", "الاسم")}</label><input class="field" id="name" data-f="name" maxlength="60" dir="auto" autocomplete="name" value="${esc(info.name)}">
    <div id="where"><label class="lab" for="address">${L("Address", "العنوان")}</label>
      <p class="hint">${L("Street, building, floor, landmark", "الشارع، المبنى، الطابق، علامة قريبة")}</p>
      <textarea class="field" id="address" data-f="address" maxlength="300" dir="auto" autocomplete="street-address">${esc(info.address)}</textarea>
      <button class="second" type="button" id="loc"></button><p class="hint" id="loc-msg" role="status"></p>
      <div id="map-box" hidden><p class="lab">${L("Move the map until the pin is on your door", "حرّك الخريطة حتى يصبح الدبوس على بابك")}</p>
        <div id="map" dir="ltr"><div id="map-view"></div><svg class="pin" viewBox="0 0 32 42" aria-hidden="true"><path d="M16 41C16 41 30 25 30 15A14 14 0 0 0 2 15C2 25 16 41 16 41Z" fill="#E1770D" stroke="#1A1918" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="#1A1918"/></svg></div></div></div>
    <label class="lab" for="note">${L("Note for the order", "ملاحظة على الطلب")}</label><input class="field" id="note" data-f="note" maxlength="200" dir="auto" autocomplete="off" value="${esc(info.note)}">
  </div><div class="df"><p class="hint" id="extra-note">${L("Some extras have no price yet, we'll confirm it.", "بعض الإضافات سعرها غير محسوب وسنؤكده.")}</p>
    <p class="err" id="err" role="alert" hidden></p>
    <a class="main" id="send" target="_blank" rel="noopener" href="#"></a>
    <p class="hint">${L("WhatsApp opens with your order written. Press send there.", "يفتح واتساب مع طلبك مكتوباً، اضغط إرسال.")}</p></div>`;
  drawLines(); drawWhere(); $("cart").showModal();
  if (info.pos) showMap();
}
/* Location: the pin stays in the middle and the customer moves the map under it.
   info.pos = [lat, lng]. info.placed = it's really theirs (found by GPS or moved by hand),
   so an untouched starting view is never sent. */
const BATROUN = [34.2553, 35.6581];
let map;
function drawWhere() {
  $("where").hidden = info.type !== "delivery";
  $("loc").textContent = info.pos ? L("Remove location", "إزالة الموقع") : L("Share my location", "شارك موقعي");
}
const addScript = src => new Promise((ok, no) => {
  const js = document.createElement("script");
  js.src = src; js.onload = ok; js.onerror = no; document.head.append(js);
});
/* Google Maps when GOOGLE_MAPS_KEY is set in menu.js. If there is no key, or Google
   refuses it, the map falls back to OpenStreetMap so customers can always place the pin. */
let useGoogle = !!GOOGLE_MAPS_KEY;
window.gm_authFailure = () => { useGoogle = false; if (info.pos) showMap(); };
const loadGoogle = () => loadGoogle.p ||= new Promise((ok, no) => {
  window.googleReady = ok;
  addScript(`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&v=weekly&loading=async&callback=googleReady&language=${L("en", "ar")}&region=LB`).catch(no);
  setTimeout(no, 10000);
});
const loadOSM = () => {
  if (!loadOSM.p) {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "vendor/leaflet.css"; document.head.append(css);
    loadOSM.p = addScript("vendor/leaflet.js").catch(e => { loadOSM.p = null; throw e; });
  }
  return loadOSM.p;
};
async function loadMap() {
  if (useGoogle) try { return await loadGoogle(); } catch (e) { useGoogle = false; }
  return loadOSM();
}
async function showMap() {
  try { await loadMap(); } catch (e) { return; }
  if (!info.pos || !$("map-box")) return;
  $("map-box").hidden = false;
  if (map && map.remove) map.remove();
  const box = $("map"), old = $("map-view"), view = document.createElement("div");
  view.id = "map-view"; old.replaceWith(view);
  const zoom = info.placed ? 18 : 15;
  const dragged = () => { info.placed = true; $("err").hidden = true; $("loc-msg").textContent = ""; };
  const lift = up => box.classList.toggle("moving", up);
  if (useGoogle) {
    map = new google.maps.Map(view, { center: { lat: info.pos[0], lng: info.pos[1] }, zoom, gestureHandling: "greedy",
      disableDefaultUI: true, zoomControl: true, mapTypeControl: true, clickableIcons: false });
    map.addListener("dragstart", () => { dragged(); lift(true); });
    map.addListener("idle", () => { lift(false); const c = map.getCenter(); info.pos = [c.lat(), c.lng()]; });
  } else {
    map = leaflet.map(view, { scrollWheelZoom: "center", touchZoom: "center", doubleClickZoom: "center" }).setView(info.pos, zoom);
    leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    map.on("dragstart", dragged);
    map.on("movestart", () => lift(true));
    map.on("moveend", () => { lift(false); const c = map.getCenter(); info.pos = [c.lat, c.lng]; });
  }
  $("map-box").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function locate() {
  const msg = $("loc-msg");
  msg.textContent = "";
  if (info.pos) { info.pos = null; info.placed = false; $("map-box").hidden = true; return drawWhere(); }
  const found = (pos, placed, text) => {
    if (!$("loc")) return;
    info.pos = pos; info.placed = placed; $("loc").disabled = false;
    $("loc-msg").textContent = text; $("err").hidden = true; drawWhere(); showMap();
  };
  const fail = () => found(BATROUN, false, L("We couldn't find you. Move the map to your place, or type your address.", "لم نتمكن من تحديد موقعك. حرّك الخريطة إلى مكانك أو اكتب العنوان."));
  if (!navigator.geolocation) return fail();
  msg.textContent = L("Finding you…", "جارٍ تحديد موقعك…");
  $("loc").disabled = true;
  loadMap().catch(() => {});
  /* Browsers wait forever if the "allow location" question is ignored. After 8 seconds open the map
     anyway. A late answer from GPS still counts, unless they've already moved the map or removed it. */
  let late = false;
  const timer = setTimeout(() => { late = true; fail(); }, 8000);
  const answered = then => p => { clearTimeout(timer); if (!late || (info.pos && !info.placed)) then(p); };
  navigator.geolocation.getCurrentPosition(answered(p => {
    const m = Math.round(p.coords.accuracy);
    found([p.coords.latitude, p.coords.longitude], true, m > 50 ? L(`This may be off by about ${lbp(m)} m. Please check the pin.`, `قد يكون الموقع بعيداً حوالي ${lbp(m)} متر. تأكد من الدبوس من فضلك.`) : "");
  }), answered(fail), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}
/* The message holds the whole order twice: once in the customer's language, then in the other one,
   so staff can read every order. The map link needs no translation, so it comes once at the end. */
function orderText(i) {
  const t = (en, ar) => i ? ar : en;
  const money = n => t(`${lbp(n)} LBP (${usd(n)})`, `${lbp(n)} ل.ل (${usd(n)})`);
  const T = { delivery: t("Delivery", "توصيل"), pickup: t("Pickup", "استلام"), dinein: t("Dine-in", "داخل المطعم") };
  const m = [`*${t("New order", "طلب جديد")}*`, T[info.type], ""];
  cart.forEach(l => {
    m.push(`*${l.q} × ${title(l)[i]}*`);
    if (l.no.length) m.push(`- ${t("No", "بدون")} ${list(l, "no", t("en", "ar"))}`);
    if (l.ex.length) m.push(`+ ${t("Extra", "زيادة")} ${list(l, "ex", t("en", "ar"))}`);
    if (l.note) m.push(`${t("Note", "ملاحظة")}: ${l.note}`);
    m.push(money(unitPrice(l) * l.q), ""); });
  m.push(`*${t("Total", "المجموع")}: ${money(total())}*`);
  const w = [];
  if (info.type === "delivery") w.push(t("delivery", "التوصيل"));
  if (cart.some(unpriced)) w.push(t("extras to confirm", "إضافات سنؤكد سعرها"));
  if (w.length) m.push(`${t("Not included", "غير محسوب")}: ${w.join(t(", ", "، "))}`);
  m.push("");
  if (member.phone) m.push(`${t("Signed-up customer", "زبون مسجّل")}: ${member.first} ${member.last}, +${member.phone}`);
  if (info.name.trim()) m.push(`${t("Name", "الاسم")}: ${info.name.trim()}`);
  if (info.type === "delivery" && info.address.trim()) m.push(`${t("Address", "العنوان")}: ${info.address.trim()}`);
  if (info.note.trim()) m.push(`${t("Note", "ملاحظة")}: ${info.note.trim()}`);
  return m.join("\n").trim();
}
function message() {
  const parts = AR ? [orderText(1), orderText(0)] : [orderText(0), orderText(1)];
  if (info.type === "delivery" && info.placed) parts.push(`https://maps.google.com/?q=${info.pos.map(n => n.toFixed(6)).join(",")}`);
  return parts.join("\n\n━━━━━━━━━━\n\n");
}
$("cart").addEventListener("input", e => { const f = e.target.dataset.f; if (f) { info[f] = e.target.value; $("err").hidden = true; } });
$("cart").addEventListener("change", e => { if (e.target.name === "type") { info.type = e.target.value; $("err").hidden = true; drawWhere(); } });
$("cart").addEventListener("click", e => {
  const q = e.target.closest("[data-q]");
  if (q) { const l = cart[q.dataset.i]; l.q = Math.min(50, l.q + +q.dataset.q); if (l.q < 1) cart.splice(q.dataset.i, 1); }
  if (e.target.closest("#clear")) cart = [];
  if (q || e.target.closest("#clear")) { changed(); return cart.length ? drawLines() : closeSheet($("cart")); }
  if (e.target.closest("#loc")) return locate();
  if (e.target.closest("#send")) {
    if (info.type === "delivery" && !info.address.trim() && !info.placed) {
      e.preventDefault();
      $("err").textContent = L("Add your address or share your location.", "أضف العنوان أو شارك موقعك.");
      $("err").hidden = false; $("address").focus();
    } else $("send").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`;
  }
});
document.addEventListener("click", e => {
  const a = e.target.closest("[data-add]");
  if (a) openDish(a.dataset.add);
  if (e.target.closest("#opencart")) openCart();
  if (e.target.closest("[data-close]") || e.target.nodeName === "DIALOG") closeSheet(e.target.closest("dialog"));
});
changed();
