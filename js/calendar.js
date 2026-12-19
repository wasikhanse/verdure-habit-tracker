// All date keys represent local calendar days. Noon avoids DST changes near midnight.
export function key(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((v, i) => String(v).padStart(i ? 2 : 4, "0"))
    .join("-");
}
export function shift(day, n) {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + n);
  return key(d);
}
export function format(day, options = { month: "short", day: "numeric" }) {
  return new Date(day + "T12:00:00").toLocaleDateString("en-US", options);
}
export function week(day) {
  const offset = (new Date(day + "T12:00:00").getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => shift(day, i - offset));
}
export function goal(h, days, log) {
  const active = days.filter((d) => d >= h.startDate);
  return {
    target: Math.min(Number(h.freq), active.length),
    count: active.filter((d) => log[d]?.[h.id]).length,
  };
}
export function report({ habits, log }, today = key()) {
  const ids = new Set(habits.map((h) => h.id));
  const active = Object.keys(log)
    .filter(
      (d) =>
        d <= today &&
        Object.keys(log[d]).some((id) => ids.has(id) && log[d][id]),
    )
    .sort();
  let best = 0,
    run = 0,
    previous;
  for (const d of active) {
    run = previous && shift(previous, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    previous = d;
  }
  const dates = Array.from({ length: 30 }, (_, i) => shift(today, i - 29));
  const rows = habits.map((h) => ({
    name: h.name,
    days: dates.filter((d) => d >= h.startDate).length,
    count: dates.filter((d) => d >= h.startDate && log[d]?.[h.id]).length,
  }));
  const total = rows.reduce((n, h) => n + h.days, 0);
  const done = rows.reduce((n, h) => n + h.count, 0);
  return {
    best,
    current: previous >= shift(today, -1) ? run : 0,
    rows,
    rate: total ? Math.round((100 * done) / total) : 0,
  };
}
