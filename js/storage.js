import { shift } from "./calendar.js";
const keys = {
  habits: "vd_habits",
  log: "vd_log",
  profile: "vd_profile",
  fired: "vd_fired",
};
const legacy = { habits: "verdure_habits_v1", log: "verdure_log_v1" };
const record = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const date = (x) =>
  typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) && shift(x, 0) === x;
const id = (x) => typeof x === "string" && /^\d+$/.test(x);
export function validate(data) {
  const { habits, log, profile, fired } = data;
  const validMap = (m) =>
    record(m) &&
    Object.entries(m).every(
      ([d, entries]) =>
        date(d) &&
        record(entries) &&
        Object.entries(entries).every(
          ([k, v]) => id(k) && typeof v === "boolean",
        ),
    );
  if (
    !Array.isArray(habits) ||
    new Set(habits.map((h) => h.id)).size !== habits.length ||
    !habits.every(
      (h) =>
        id(h.id) &&
        date(h.startDate) &&
        typeof h.name === "string" &&
        typeof h.category === "string" &&
        /^[1-7]$/.test(h.freq) &&
        /^#[0-9a-f]{6}$/i.test(h.color) &&
        typeof (h.notes ?? "") === "string" &&
        (!h.reminder || /^([01]\d|2[0-3]):[0-5]\d$/.test(h.reminder)),
    ) ||
    !validMap(log) ||
    !validMap(fired) ||
    !record(profile) ||
    !["firstName", "lastName"].every(
      (k) => typeof (profile[k] ?? "") === "string",
    )
  )
    throw Error(
      "Unrecognized Verdure data. Your stored data has not been replaced.",
    );
  return { habits, log, profile, fired };
}
export function read(store = localStorage) {
  // Never mix histories from different versions or overwrite data on load.
  const source =
    store.getItem(keys.habits) === null && store.getItem(legacy.habits) !== null
      ? legacy
      : keys;
  const readKey = (k, fallback) => JSON.parse(store.getItem(k) ?? fallback);
  return validate({
    habits: readKey(source.habits, "[]"),
    log: readKey(source.log, "{}"),
    profile: readKey(keys.profile, "{}"),
    fired: readKey(keys.fired, "{}"),
  });
}
export function write(data, store = localStorage) {
  const checked = validate(data);
  const changed = [];
  try {
    for (const [field, k] of Object.entries(keys)) {
      const before = store.getItem(k),
        after = JSON.stringify(checked[field]);
      if (before === after) continue;
      store.setItem(k, after);
      changed.push([k, before]);
    }
  } catch (error) {
    for (const [k, value] of changed.reverse())
      value === null ? store.removeItem(k) : store.setItem(k, value);
    throw error;
  }
}
