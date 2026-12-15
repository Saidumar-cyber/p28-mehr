import { seed, apply, view, categories, received } from "./domain.js";
import paths from "./icons.js";
const $ = (s) => document.querySelector(s);
const icon = (name) =>
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">' +
  paths[name] +
  "</svg>";
const safe = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
document
  .querySelectorAll("[data-icon]")
  .forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const opts = categories
  .map((c, i) => '<option value="' + i + '">' + c + "</option>")
  .join("");
$("#category").innerHTML = '<option value="">Barcha toifalar</option>' + opts;
const demo =
  location.hostname.endsWith(".github.io") ||
  new URLSearchParams(location.search).has("demo");
const modal = $("dialog"),
  storeKey = "mehr-v1";
let data,
  filter = "all",
  timer;
const route = () => location.hash.slice(1);
const button = (act, label, id = "", cls = "btn") =>
  `<button class="${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
function toast(text) {
  $("#toast").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3700);
}
async function api(action) {
  if (demo) {
    let state = JSON.parse(localStorage.getItem(storeKey) || "null") || seed();
    let admin = sessionStorage.admin === "yes";
    if (action) {
      if (["login", "logout"].includes(action.type)) {
        admin = action.type === "login";
        sessionStorage.admin = admin ? "yes" : "no";
      } else {
        if (action.type === "reset" && admin) state = seed(true);
        else apply(state, action, "demo", admin);
        localStorage.setItem(storeKey, JSON.stringify(state));
      }
    }
    data = view(state, "demo", admin);
  } else {
    const res = await fetch(
      "/api",
      action
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(action),
          }
        : {},
    );
    const result = await res.json();
    if (!res.ok) throw new Error(result.error);
    data = result;
  }
}
function show(title, content) {
  modal.innerHTML = `<div class="row between"><h2 id="heading">${title}</h2><button data-act="close" aria-label="Yopish">${icon("x")}</button></div>${content}`;
  if (!modal.open) modal.showModal();
}
const lookup = (id) => data.items.find((i) => i.id === id);
const row = (id) => data.pledges.find((p) => p.id === id);
const address = (i) =>
  `<div class="place">${icon("map-pin")}${safe(i.place)}</div>`;
function cards() {
  const cat = $("#category").value;
  const query = $("#search").value.toLowerCase().trim();
  const items = data.items.filter(
    (i) =>
      i.left > 0 &&
      (cat === "" || i.cat === Number(cat)) &&
      [i.title, i.place, categories[i.cat]]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  $("#total").textContent = items.length;
  $("#cards").innerHTML =
    items
      .map(
        (i) => `
 <article>
 <div class="art art${i.cat}">${i.urgent ? '<span class="hot">' + icon("flame") + " Shoshilinch</span>" : ""}</div>
 <div class="body">
 <h3>${safe(i.title)}</h3>${address(i)}
 <div class="row between measure"><b>${i.got} / ${i.target} ta</b><strong>${i.left} ta qoldi</strong></div>
 <div class="track"><div style="width:${(i.got / i.target) * 100}%"></div></div>
 <div class="row between counts"><span>Qabul qilindi <b>${i.got}</b></span><span>Va’da qilindi <b>${i.promised}</b></span></div>
 ${i.available ? button("pledge", icon("heart") + "Yordam berish", i.id) : '<div class="notice">Barcha buyumlar va’da qilingan</div>'}
 </div></article>`,
      )
      .join("") ||
    `<div class="empty">${icon("search")}<h3>Ehtiyoj topilmadi</h3>${button("clear", "Filtrlarni tozalash", "", "link")}</div>`;
}
function form(type, fields, label, id = "") {
  return `<form data-type="${type}" data-id="${id}" novalidate>${fields}<div role="alert"></div><button class="btn">${label}</button></form>`;
}
const amount = (name, label, limit) =>
  `<label>${label}<input type="number" min="1" max="${limit}" name="${name}" inputmode="numeric" placeholder="1 – ${limit}" required></label>`;
const field = (name, label, placeholder, max) =>
  `<label>${label}<input name="${name}" maxlength="${max}" placeholder="${placeholder}" required></label>`;
function login() {
  show(
    "Koordinator paneli",
    form(
      "login",
      demo
        ? "<p>O‘quv rejimi. O‘zgarishlar faqat shu brauzerda saqlanadi. Mashq uchun namunaviy ma’lumotlardan foydalaning.</p>"
        : '<label>Koordinator paroli<input type="password" name="password" autocomplete="current-password"></label>',
      "Panelga kirish",
    ),
  );
}
const when = (slot) =>
  slot
    ? slot.slice(0, 10).split("-").reverse().join(".") + " · " + slot.slice(11)
    : "Vaqt kelishilmagan";
function office(admin) {
  const office = $("#office");
  if (admin && !data.admin) {
    office.innerHTML = "<h2>Koordinator</h2>" + button("login", "Kirish");
    login();
    return;
  }
  const rows = data.pledges.filter((p) => admin || p.mine);
  const shown = rows.filter(
    (p) =>
      filter === "all" ||
      (filter === "open" ? p.amount > received(p) : p.amount === received(p)),
  );
  const sum = (fn) => rows.reduce((s, p) => s + fn(p), 0);
  const got = sum(received),
    promised = sum((p) => p.amount);
  office.innerHTML = `
 <div class="row bar"><h2>${admin ? "Koordinator paneli" : "Yordamlarim"}</h2>
 <div class="row tools">${admin ? (demo ? button("reset", icon("rotate-ccw") + "Noldan boshlash", "", "link") : "") + button("add", icon("plus") + "Ehtiyoj qo‘shish") + button("logout", icon("log-out") + "Chiqish", "", "white btn") : '<a class="btn" href="#needs">Ehtiyojlarga o‘tish</a>'}</div></div>
 ${!admin ? "<p>Shu brauzerdan yuborgan va’dalaringiz va kelishilgan vaqtlar.</p>" : ""}
 <div class="stats">${[
   ["Va’da qilingan", promised],
   ["Qabul qilingan", got],
   ["Bajarilmagan va’da", promised - got],
 ]
   .map(([l, v]) => `<div>${l}<b>${v} ta</b></div>`)
   .join("")}</div>
 <div class="row tabs">${[
   ["all", "Barchasi"],
   ["open", "Bajarilmagan"],
   ["done", "Bajarilgan"],
 ]
   .map(([k, v]) => button("filter", v, k, k === filter ? "active" : ""))
   .join("")}</div>
 ${
   shown
     .map((p) => {
       const i = lookup(p.item),
         rem = p.amount - received(p);
       return `<article class="entry">
 <div class="row between"><h3>${safe(i.title)}</h3><span class="badge">${rem ? rem + " ta kutilmoqda" : "Bajarildi"}</span></div>
 ${address(i)}
 <div class="details"><div>${icon("user-round")}${safe(p.name)} · ${safe(p.phone)}</div><div>${icon("calendar-clock")}${when(p.slot)}</div></div>
 <div class="line">Va’da <b>${p.amount} ta</b> &nbsp; · &nbsp; Qabul <b>${received(p)} ta</b> &nbsp; · &nbsp; Bajarilmagan <b>${rem} ta</b></div>
 <div class="line">Umumiy ehtiyoj <b>${i.target} ta</b> &nbsp; · &nbsp; Hali kerak <b>${i.left} ta</b></div>
 ${p.receipts.length ? `<details><summary>Qabul tarixi</summary>${p.receipts.map((r) => "<p>" + new Date(r.at).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" }) + " · " + r.count + " ta</p>").join("")}</details>` : ""}
 ${admin && rem ? `<div class="row tools">${button("schedule", p.slot ? "Vaqtni o‘zgartirish" : "Vaqtni belgilash", p.id, "btn white")}${p.slot ? button("receive", "Qabul qilish", p.id) : ""}</div>` : ""}
 </article>`;
     })
     .join("") ||
   '<div class="empty">' +
     icon("inbox") +
     "<h3>Hozircha va’dalar yo‘q</h3></div>"
 }`;
}
function render() {
  const panel = ["mine", "admin"].includes(route());
  $("#home").hidden = panel;
  $("#office").hidden = !panel;
  $("nav").classList.remove("open");
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle(
        "current",
        a.hash === location.hash || (a.hash === "#needs" && !panel),
      ),
    );
  if (panel) office(route() === "admin");
  else cards();
}
async function go() {
  modal.close();
  filter = "all";
  try {
    await api();
    render();
    if (route() === "needs") $("#needs").scrollIntoView();
    else window.scrollTo(0, 0);
  } catch {
    toast("Ma’lumot yuklanmadi. Sahifani yangilang.");
  }
}
function info(p) {
  return `<p><b>${safe(lookup(p.item).title)}</b> · ${safe(p.name)}<br>Va’da ${p.amount} ta · Qabul ${received(p)} ta · Qoldi ${p.amount - received(p)} ta</p>`;
}
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) {
    if (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
      modal.close();
    return;
  }
  const { act, id } = el.dataset;
  const i = lookup(id),
    p = row(id);
  $("nav").classList.toggle(
    "open",
    act === "menu" && !$("nav").classList.contains("open"),
  );
  switch (act) {
    case "close":
      modal.close();
      break;
    case "login":
      login();
      break;
    case "about":
      show(
        "Mehr xayriya fondi",
        "<p>Mehr — Toshkentdagi ehtiyojmand oilalarga buyum yetkazishga mo‘ljallangan namunaviy fond. Har bir kartada aynan qancha buyum topshirilgani ko‘rinadi.</p><p>Bu o‘quv loyihasi. Manzillar shartli, pul yig‘ilmaydi. Haqiqiy aloqa ma’lumotlarini kiritmang.</p>",
      );
      break;
    case "how":
      show(
        "Qanday ishlaydi?",
        `<h3>1. Ehtiyojni tanlang</h3><p>Qolgan miqdor va qabul joyini ko‘ring.</p><h3>2. Yordamni va’da qiling</h3><p>Miqdor va aloqa ma’lumotlarini kiriting. Koordinator siz bilan topshirish vaqtini kelishadi.</p><h3>3. Buyumni topshiring</h3><p>Faqat qabul qilingan buyumlar ehtiyojni kamaytiradi. Natijani “Yordamlarim”da kuzating.</p><a href="#needs" class="btn" data-act="close">Ehtiyojlarni ko‘rish</a>`,
      );
      break;
    case "clear":
      $("#search").value = $("#category").value = "";
      cards();
      break;
    case "filter":
      filter = id;
      render();
      break;
    case "logout":
      try {
        await api({ type: "logout" });
        location.hash = "home";
      } catch {
        toast("Chiqishda xato. Qayta urining.");
      }
      break;
    case "reset":
      show(
        "Noldan boshlash",
        form(
          act,
          "<p>Shu brauzerdagi demo va’dalari va qo‘shilgan ehtiyojlar o‘chadi. Oltita namunaviy ehtiyoj bo‘sh hisob bilan tiklanadi.</p>",
          "Demoni tozalash",
        ),
      );
      break;
    case "pledge":
      show(
        safe(i.title),
        address(i) +
          form(
            act,
            `<p>Hali ${i.left} ta kerak. Shundan ${i.available} tasi uchun yangi va’da berish mumkin.</p>` +
              amount("amount", "Yordam miqdori (ta)", i.available) +
              field("name", "Ismingiz", "Masalan, Aziza", 60) +
              field("phone", "Telefon raqami", "+998 00 000 00 00", 24) +
              "<small>O‘quv rejimi uchun namunaviy raqam kiriting.</small>",
            "Va’da berish",
            id,
          ),
      );
      break;
    case "schedule":
      show(
        "Topshirish vaqti",
        info(p) +
          form(
            act,
            '<label>Kelishilgan vaqt (Toshkent)<input name="slot" type="datetime-local" value="' +
              p.slot +
              '"></label>',
            "Vaqtni saqlash",
            id,
          ),
      );
      break;
    case "receive":
      show(
        "Qabul qilish",
        info(p) +
          form(
            act,
            amount(
              "count",
              "Amalda kelgan buyumlar (ta)",
              p.amount - received(p),
            ),
            "Qabulni saqlash",
            id,
          ),
      );
      break;
    case "add":
      show(
        "Yangi ehtiyoj",
        form(
          act,
          field("title", "Buyum nomi", "Masalan, bolalar etiklari", 65) +
            '<label>Toifa<select name="cat">' +
            opts +
            "</select></label>" +
            amount("target", "Kerakli miqdor (ta)", 100000) +
            field("place", "Qabul joyi", "Tuman, ko‘cha va uy", 120) +
            '<label><input type="checkbox" name="urgent"> Shoshilinch</label>',
          "E’lon qilish",
        ),
      );
  }
});
modal.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target,
    { type, id } = f.dataset;
  const a = { ...Object.fromEntries(new FormData(f)), type, id, item: id };
  for (const k of ["amount", "count", "cat", "target"])
    if (k in a) a[k] = Number(a[k]);
  if (type === "receive") a.before = received(row(id));
  f.querySelector("button").disabled = true;
  try {
    await api(a);
    modal.close();
    filter = "all";
    render();
    if (type === "pledge")
      show(
        "Va’da saqlandi",
        `<p>${safe(lookup(id).title)} uchun ${a.amount} ta buyum va’da qildingiz. Qabuldan so‘ng qolgan miqdor yangilanadi.</p><a class="btn" href="#mine">Yordamlarimga o‘tish</a>`,
      );
    else if (type === "reset") location.hash = "needs";
    else
      toast(
        type === "receive" ? a.count + " ta buyum qabul qilindi" : "Saqlandi",
      );
  } catch (err) {
    f.querySelector("[role=alert]").textContent =
      err instanceof TypeError
        ? "Aloqani tekshiring va qayta urining."
        : err.message;
  } finally {
    f.querySelector("button").disabled = false;
  }
});
$("#search").oninput = cards;
$("#category").onchange = cards;
window.addEventListener("hashchange", go);
window.addEventListener("focus", async () => {
  if (!modal.open && data) {
    try {
      await api();
      render();
    } catch {
      toast("Ma’lumotni yangilab bo‘lmadi.");
    }
  }
});
go();
