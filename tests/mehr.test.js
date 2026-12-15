import { test } from "node:test";
import assert from "node:assert/strict";
import { seed, view, totals, apply } from "../public/domain.js";
const pledge = {
  type: "pledge",
  name: "Ali",
  phone: "000000000",
  item: "1",
  amount: 5,
};
function prepared() {
  const state = seed(true);
  apply(state, pledge, "alice", false);
  const id = state.pledges[0].id;
  apply(
    state,
    { type: "schedule", id, slot: "2099-01-01T12:00" },
    "coordinator",
    true,
  );
  return { state, id };
}
const take = (s, id, count, before = 0) =>
  apply(s, { type: "receive", id, count, before }, "coordinator", true);
const summary = (s) => {
  const { target, promised, got, left } = totals(s, s.items[0]);
  return [target, promised, got, left, promised - got];
};
test("QABUL | 10 kerak, 5 va’da, 4 keldi -> 6 kerak, 1 kutilmoqda", () => {
  const { state, id } = prepared();
  assert.deepEqual(summary(state), [10, 5, 0, 10, 5]);
  take(state, id, 4);
  assert.deepEqual(summary(state), [10, 5, 4, 6, 1]);
});
test("RAD | 5 va’da, 6 keldi -> xato, 0 qabul, 10 kerak", () => {
  const { state, id } = prepared();
  assert.throws(() => take(state, id, 6), /1 dan 5/);
  assert.deepEqual(summary(state), [10, 5, 0, 10, 5]);
});
test("Takror yuborish bloklanadi, keyingi 1 ta alohida yoziladi", () => {
  const { state, id } = prepared();
  take(state, id, 4);
  assert.throws(() => take(state, id, 1), /o‘zgardi/);
  take(state, id, 1, 4);
  assert.equal(state.pledges[0].receipts.length, 2);
  assert.deepEqual(summary(state), [10, 5, 5, 5, 0]);
});
test("Nol, kasr, manfiy va bo‘sh qoldiqdan ortiq va’da yozilmaydi", () => {
  const { state } = prepared();
  for (const amount of [0, 1.4, -2, 6])
    assert.throws(() => apply(state, { ...pledge, amount }, "bob", false));
  assert.equal(state.pledges.length, 1);
});
test("Begona donor shaxsiy yozuvni ko‘rmaydi va qabul qila olmaydi", () => {
  const { state, id } = prepared();
  assert.equal(view(state, "bob", false).pledges.length, 0);
  assert.equal(view(state, "alice", false).pledges.length, 1);
  assert.throws(
    () =>
      apply(state, { type: "receive", id, count: 4, before: 0 }, "bob", false),
    /Koordinator/,
  );
});
test("Topshirish vaqtini kelishmasdan qabul qilib bo‘lmaydi", () => {
  const state = seed(true);
  apply(state, pledge, "alice", false);
  assert.throws(() => take(state, state.pledges[0].id, 4), /vaqtini/);
});
