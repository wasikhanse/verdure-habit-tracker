import test from "node:test";
import assert from "node:assert/strict";
import { week, shift, goal, report } from "../js/calendar.js";
import { read, write, validate } from "../js/storage.js";
import { due } from "../js/reminders.js";
const habit = {
  id: "123",
  name: "Read",
  category: "Learning",
  startDate: "2026-12-19",
  freq: "7",
  color: "#6B8F71",
  reminder: "08:00",
  notes: "",
};
const sample = () => ({
  habits: [{ ...habit }],
  log: { "2026-12-19": { 123: true } },
  profile: { firstName: "Casey" },
  fired: {},
});
function memory() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
test("Netlify data round trips without changing profile or history", () => {
  const store = memory();
  write(sample(), store);
  assert.equal(JSON.parse(store.getItem("vd_profile")).firstName, "Casey");
  assert.deepEqual(read(store), sample());
});
test("GitHub v1 history stays available after first edit", () => {
  const store = memory();
  store.setItem("verdure_habits_v1", JSON.stringify(sample().habits));
  store.setItem("verdure_log_v1", JSON.stringify(sample().log));
  const state = read(store);
  state.habits[0].name = "Read books";
  write(state, store);
  assert.deepEqual(read(store).log, sample().log);
  assert.equal(JSON.parse(store.getItem("verdure_habits_v1"))[0].name, "Read");
});
test("failed write rolls back partial changes", () => {
  const store = memory(),
    original = store.setItem;
  store.setItem = (k, v) => {
    if (k === "vd_log") throw Error("quota");
    original(k, v);
  };
  assert.throws(() => write(sample(), store));
  assert.equal(store.getItem("vd_habits"), null);
});
test("invalid imports do not pass validation", () => {
  for (const patch of [
    { id: "bad-id" },
    { freq: 9 },
    { startDate: "2026-02-30" },
    { color: "red;" },
  ]) {
    const data = sample();
    Object.assign(data.habits[0], patch);
    assert.throws(() => validate(data));
  }
});
test("local weeks cross years and daylight savings", () => {
  assert.equal(week("2027-01-01")[0], "2026-12-28");
  assert.equal(shift("2026-03-08", 1), "2026-03-09");
  assert.equal(shift("2026-11-01", 1), "2026-11-02");
});
test("partial week goals ignore days before the start", () => {
  const days = week("2026-12-19");
  assert.deepEqual(goal(habit, days, sample().log), { target: 2, count: 1 });
  assert.equal(goal({ ...habit, freq: "1" }, days, {}).target, 1);
  assert.equal(goal(habit, week("2026-12-01"), {}).target, 0);
});
test("30-day rates and streaks use eligible days", () => {
  const data = sample();
  const r = report(data, "2026-12-20");
  assert.equal(r.rate, 50);
  assert.equal(r.current, 1);
  assert.equal(report(data, "2026-12-21").current, 0);
  data.log["2026-12-20"] = { 123: true };
  assert.equal(report(data, "2026-12-21").best, 2);
});
test("reminders skip completed, future and previously notified habits", () => {
  const data = sample(),
    time = (d) => new Date(2026, 11, d, 8, 1);
  assert.equal(due(data, time(18)).length, 0);
  assert.equal(due(data, time(19)).length, 0);
  assert.equal(due(data, time(20)).length, 1);
  data.fired["2026-12-20"] = { 123: true };
  assert.equal(due(data, time(20)).length, 0);
});
