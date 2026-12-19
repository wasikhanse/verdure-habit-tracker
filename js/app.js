import { $, icon, notice } from "./ui.js";
import { key, shift } from "./calendar.js";
import { read, write } from "./storage.js";
import { render } from "./dashboard.js";
import { edit, detail } from "./editor.js";
import { settings, emailReport } from "./settings.js";
import { remind } from "./reminders.js";
let day = key(),
  lastDay = day,
  stats = false;
function refresh() {
  render(read(), day, stats);
}
function save(data, message, close = true) {
  try {
    write(data);
  } catch {
    alert("Unable to save. Check available browser storage and try again.");
    return false;
  }
  if (close) $("modal").close();
  refresh();
  if (message) notice(message);
  return true;
}
function home() {
  day = key();
  stats = false;
  refresh();
}
for (const k of ["today", "progress", "settings"])
  $(k).insertAdjacentHTML("afterbegin", icon(k));
document.querySelector(".logo").onclick = home;
$("today").onclick = home;
$("progress").onclick = () => {
  stats = true;
  refresh();
};
$("settings").onclick = () => settings(read(), save);
$("week").onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { step, day: selected } = button.dataset;
  if (selected) {
    day = selected;
    stats = false;
  } else day = shift(day, Number(step));
  refresh();
};
$("list").onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const data = read();
  const { check, detail: id, edit: change, idea } = button.dataset;
  if (check) {
    const h = data.habits.find((h) => h.id === check);
    if (!h || day > key() || day < h.startDate) return;
    const entries = (data.log[day] ??= {});
    if (entries[check]) delete entries[check];
    else entries[check] = true;
    save(data);
    document
      .querySelector('[data-check="' + check + '"]')
      ?.focus({ preventScroll: true });
  } else if (id) detail(data, id, save);
  else if (button.id === "email") emailReport(data);
  else edit(data, save, change, idea);
};
function tick() {
  if (key() !== lastDay) {
    if (day === lastDay) day = key();
    lastDay = key();
    refresh();
  }
  remind(read(), save);
}
window.addEventListener("storage", (e) => {
  if (!e.key?.startsWith("vd_")) return;
  if ($("modal").open) {
    $("modal").close();
    notice("Habits changed in another tab. Please reopen the editor.");
  }
  refresh();
});
try {
  refresh();
  tick();
  setInterval(tick, 30000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
} catch (error) {
  $("list").textContent =
    "Cannot read your saved habits. Check browser storage. Existing records have been left untouched.";
  console.error(error);
}
