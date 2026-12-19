import { key } from "./calendar.js";
export function due(data, now) {
  const day = key(now),
    minutes = now.getHours() * 60 + now.getMinutes();
  return data.habits.filter((h) => {
    if (
      !h.reminder ||
      h.startDate > day ||
      data.log[day]?.[h.id] ||
      data.fired[day]?.[h.id]
    )
      return false;
    const [hour, minute] = h.reminder.split(":").map(Number);
    const elapsed = minutes - (hour * 60 + minute);
    return elapsed >= 0 && elapsed < 2;
  });
}
export function remind(data, save) {
  const items = due(data, new Date());
  if (!items.length) return;
  const day = key(),
    message = "Time for " + items.map((h) => h.name).join(", ");
  data.fired = { [day]: data.fired[day] || {} };
  for (const h of items) data.fired[day][h.id] = true;
  if (!save(data, message, false)) return;
  if (window.Notification?.permission === "granted") {
    try {
      new Notification("Verdure", { body: message });
    } catch {
      /* The in-page notice remains available. */
    }
  }
}
