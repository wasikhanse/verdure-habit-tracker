import { $, dialog, esc } from "./ui.js";
import { format, key, shift } from "./calendar.js";
export const ideas = [
  ["Drink water", "Health", "#5B7FA6"],
  ["Morning walk", "Fitness", "#C8773A"],
  ["Read 10 pages", "Learning", "#A67B9E"],
];
export function edit(data, save, id, idea) {
  const old = data.habits.find((h) => h.id === id);
  const [name, category, color] = ideas[idea] || ["", "", "#6B8F71"];
  const initial = old || { name, category, color, startDate: key(), freq: "7" };
  const box = dialog(old ? "Edit habit" : "New habit");
  box.append($("editor").content.cloneNode(true));
  const form = box.querySelector("form");
  for (const [k, v] of Object.entries(initial)) {
    const field = form.elements.namedItem(k);
    if (field) field.value = v;
  }
  const first = Object.keys(data.log)
    .filter((d) => data.log[d][id])
    .sort()[0];
  if (first) $("f-start").max = first;
  const update = () => {
    $("char-ct").textContent = $("f-notes").value.length + "/200";
    $("f-name").setCustomValidity(
      $("f-name").value.trim().length < 3 ? "Enter at least 3 characters." : "",
    );
  };
  form.oninput = update;
  update();
  form.onsubmit = (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const entry = {
      ...old,
      ...values,
      name: values.name.trim(),
      id: id || String(Date.now()),
    };
    if (old) data.habits[data.habits.indexOf(old)] = entry;
    else data.habits.push(entry);
    if (old?.reminder !== entry.reminder) delete data.fired[key()]?.[entry.id];
    save(data, "Habit saved");
  };
  if (old) {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = "Delete habit";
    remove.onclick = () => {
      dialog(
        "Delete habit?",
        `<p>This removes ${esc(old.name)} and its check-ins.</p><button class="danger" id="confirm">Confirm deletion</button>`,
      );
      $("confirm").onclick = () => {
        data.habits = data.habits.filter((h) => h.id !== id);
        for (const map of [data.log, data.fired])
          for (const entries of Object.values(map)) delete entries[id];
        save(data, "Habit deleted");
      };
    };
    form.append(remove);
  }
  $("f-name").focus();
}
export function detail(data, id, save) {
  const h = data.habits.find((h) => h.id === id);
  const dates = Array.from({ length: 7 }, (_, i) => shift(key(), i - 6));
  const total = Object.values(data.log).filter((d) => d[id]).length;
  dialog(
    h.name,
    `<p>${esc(h.category)} · ${h.freq} days per week</p>
 <p>Starts ${format(h.startDate, { dateStyle: "medium" })}${h.reminder ? " · Reminder at " + esc(h.reminder) : ""}</p>
 <p>${esc(h.notes || "")}</p><h3>Last 7 days</h3>
 <div class="history">${dates.map((d) => "<div>" + format(d, { weekday: "short" }) + "<b>" + (data.log[d]?.[id] ? "✓" : "–") + "</b></div>").join("")}</div>
 <p>${total} lifetime check-ins</p><button id="change" class="primary">Edit habit</button>`,
  );
  $("change").onclick = () => edit(data, save, id);
}
