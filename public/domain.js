export const categories = [
  "Kiyim-kechak",
  "Oziq-ovqat",
  "Ta’lim",
  "Gigiyena",
  "Uy-ro‘zg‘or",
  "O‘yinchoqlar",
];
export function seed(empty = false) {
  const needs = [
    ["Qishki kiyimlar", 10, "Chilonzor, Bunyodkor ko‘chasi, 12", true, 5, 4],
    [
      "Oziq-ovqat to‘plami",
      30,
      "Yunusobod, Amir Temur shoh ko‘chasi, 24",
      true,
      22,
      16,
    ],
    [
      "Maktab anjomlari",
      20,
      "Mirzo Ulug‘bek, Parkent ko‘chasi, 8",
      false,
      14,
      12,
    ],
    [
      "Gigiyena vositalari",
      25,
      "Chilonzor, Bunyodkor ko‘chasi, 12",
      false,
      10,
      8,
    ],
    [
      "Issiq ko‘rpalar",
      15,
      "Yunusobod, Amir Temur shoh ko‘chasi, 24",
      false,
      11,
      6,
    ],
    [
      "Bolalar o‘yinchoqlari",
      40,
      "Mirzo Ulug‘bek, Parkent ko‘chasi, 8",
      false,
      30,
      25,
    ],
  ];
  const pledges = [];
  const items = needs.map(
    ([title, target, place, urgent, amount, count], cat) => {
      const id = String(cat + 1);
      if (!empty)
        pledges.push({
          id: "sample" + id,
          owner: null,
          item: id,
          name: ["Aziza", "Bobur", "Diyor", "Malika", "Anvar", "Madina"][cat],
          phone: "Namuna",
          amount,
          slot: "2026-12-14T15:00",
          receipts: [{ count, at: "2026-12-14T10:00:00Z" }],
        });
      return { id, title, target, place, urgent, cat };
    },
  );
  return { items, pledges };
}
export const received = (p) => p.receipts.reduce((s, r) => s + r.count, 0);
export function totals(state, item) {
  const rows = state.pledges.filter((p) => p.item === item.id);
  const promised = rows.reduce((s, p) => s + p.amount, 0);
  const got = rows.reduce((s, p) => s + received(p), 0);
  return {
    ...item,
    promised,
    got,
    left: item.target - got,
    available: item.target - promised,
  };
}
export function view(state, owner, admin) {
  return {
    admin,
    items: state.items.map((i) => totals(state, i)),
    pledges: state.pledges
      .filter((p) => admin || (owner && owner === p.owner))
      .map(({ owner: key, ...p }) => ({ ...p, mine: !!key && key === owner })),
  };
}
function check(ok, message) {
  if (!ok) throw new Error(message);
}
function number(n, max) {
  check(
    Number.isInteger(n) && n >= 1 && n <= max,
    "1 dan " + max + " gacha butun son kiriting.",
  );
  return n;
}
function field(value, max) {
  check(
    typeof value === "string" &&
      value.trim().length >= 2 &&
      value.length <= max,
    "Maydonni 2–" + max + " ta belgi bilan to‘ldiring.",
  );
  return value.trim();
}
// All validation precedes writes. The server persists a successful transition atomically.
export function apply(state, a, owner, admin) {
  if (a.type === "pledge") {
    const item = state.items.find((i) => i.id === a.item);
    check(item, "Buyum topilmadi. Ro‘yxatni yangilang.");
    const { available } = totals(state, item);
    check(
      available > 0,
      "Barcha buyumlar va’da qilingan. Boshqa ehtiyojni tanlang.",
    );
    const amount = number(a.amount, available);
    const name = field(a.name, 60);
    const phone = field(a.phone, 24).replace(/[ ()-]/g, "");
    check(
      /^(\+?998)?\d{9}$/.test(phone),
      "9 xonali telefon raqamini kiriting.",
    );
    state.pledges.unshift({
      id: crypto.randomUUID(),
      owner,
      item: item.id,
      name,
      phone,
      amount,
      receipts: [],
      slot: "",
    });
    return;
  }
  check(admin, "Koordinator sifatida kiring.");
  if (a.type === "add") {
    const { cat } = a;
    check(Number.isInteger(cat) && categories[cat], "Turini tanlang.");
    state.items.unshift({
      id: crypto.randomUUID(),
      cat,
      title: field(a.title, 65),
      target: number(a.target, 100000),
      place: field(a.place, 120),
      urgent: !!a.urgent,
    });
    return;
  }
  const p = state.pledges.find((p) => p.id === a.id);
  check(p, "Va’da topilmadi.");
  const remaining = p.amount - received(p);
  check(remaining > 0, "Bu va’da to‘liq bajarilgan.");
  if (a.type === "schedule") {
    check(
      typeof a.slot === "string" &&
        /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a.slot) &&
        Date.parse(a.slot + "+05:00") > Date.now(),
      "Kelgusi sana va vaqtni tanlang (Toshkent).",
    );
    p.slot = a.slot;
  } else {
    check(
      a.type === "receive" && p.slot,
      "Avval topshirish vaqtini kelishing.",
    );
    check(
      a.before === received(p),
      "Hisob o‘zgardi. Sahifani yangilang va qayta tekshiring.",
    );
    check(
      Number.isInteger(a.count) && a.count > 0 && a.count <= remaining,
      "Va’dadan " +
        remaining +
        " ta qoldi. 1 dan " +
        remaining +
        " gacha butun son kiriting.",
    );
    p.receipts.push({ count: a.count, at: new Date().toISOString() });
  }
}
