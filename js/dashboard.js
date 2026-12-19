import { ideas } from "./editor.js";
import { $, icon, esc } from "./ui.js";
import { key, format, week, goal, report } from "./calendar.js";
const symbols = new Map(
  Object.entries({
    Health: "Water",
    Fitness: "Movement",
    Learning: "Study",
    Mindfulness: "Mindfulness",
  }),
);
function row(h, log, days, day, stats) {
  const { target, count } = goal(h, days, log);
  const done = !!log[day]?.[h.id],
    future = day > key() || day < h.startDate;
  const meta =
    day < h.startDate && !stats
      ? "Starts " + format(h.startDate)
      : h.category +
        " · " +
        (stats || h.freq !== "7"
          ? count + " / " + target + " this week"
          : "Daily");
  return `<article class="row ${done && !stats ? "done" : ""}">
 <div class="tile" style="background:${h.color}22;color:${h.color}">${icon(symbols.get(h.category) || "Personal")}</div>
 <button class="name" data-detail="${h.id}"><span>${esc(h.name)}</span><small>${esc(meta)}</small>
 ${stats ? '<div class="bar"><div style="width:' + Math.min(100, (100 * count) / target) + '%"></div></div>' : ""}</button>
 ${stats ? "" : `<button class="check" data-check="${h.id}" aria-pressed="${done}" aria-label="Toggle ${esc(h.name)}" ${future ? "disabled" : ""}>${done ? icon("check") : ""}</button>`}
 <button class="more" data-edit="${h.id}" aria-label="Edit ${esc(h.name)}">${icon("more")}</button></article>`;
}
function emptyState(hasHabits) {
  if (hasHabits)
    return '<div class="empty">No habits scheduled for this date.</div>';
  const buttons = ideas.map(
    ([name], i) =>
      `<button data-idea="${i}">${icon("plus")}${esc(name)}</button>`,
  );
  return `<div class="empty">
 <h2>Plant your first habit</h2>
 <p>Start small. Choose a routine or create your own.</p>
 <div class="ideas">${buttons.join("")}</div></div>`;
}

function dayCount(n) {
  return n + (n === 1 ? " day" : " days");
}

function reportView(summary) {
  const rows = summary.rows.map(
    (r) => `<p>${esc(r.name)} · ${r.count} / ${dayCount(r.days)}</p>`,
  );
  return `<section class="report"><h2>Last 30 days</h2>
 <p>${summary.rate}% of active habit days completed</p>
 ${rows.join("")}
 <p>Current streak · ${dayCount(summary.current)} &nbsp; Best ever · ${dayCount(summary.best)}</p>
 <button id="email">Email report ↗</button></section>`;
}

export function render(data, day, stats) {
  const { habits, log, profile } = data,
    days = week(day),
    today = key();
  const active = habits.filter((h) => h.startDate <= (stats ? days[6] : day));
  let n = 0,
    total = 0;
  for (const h of active) {
    const { target, count } = goal(h, days, log);
    total += stats ? target : 1;
    n += stats ? Math.min(count, target) : Number(!!log[day]?.[h.id]);
  }
  const pct = total ? Math.round((n / total) * 100) : 0;
  $("today").className = stats ? "" : "on";
  $("progress").className = stats ? "on" : "";
  const label = stats
    ? format(days[0]) + " – " + format(days[6])
    : format(day, { weekday: "long", month: "long", day: "numeric" });
  $("summary").innerHTML = `<div class="date">${label}</div>
 <h1>${stats ? "Progress" : today === day ? "Today" : format(day)}</h1>
 <div class="flex"><div class="ring" style="background:conic-gradient(#377752 ${pct}%,#d5dfc9 0)"><b>${pct}%</b></div>
 <div><strong>${n} of ${total} ${stats ? (total === 1 ? "weekly check-in" : "weekly check-ins") : total === 1 ? "habit done" : "habits done"}</strong>
 <small>${pct === 100 ? "All done. Well played!" : n ? "Keep it going!" : "One small step at a time."}</small></div></div>`;
  $("week").innerHTML =
    `<button class="arrow" data-step="-7" aria-label="Previous week">${icon("left")}</button>` +
    days
      .map(
        (d) =>
          `<button data-day="${d}" class="${d === day ? "active" : ""}" aria-pressed="${d === day}">${format(d, { weekday: "short" })}<b>${+d.slice(-2)}</b></button>`,
      )
      .join("") +
    `<button class="arrow" data-step="7" aria-label="Next week">${icon("right")}</button>`;
  const title = stats
    ? "Weekly goals"
    : profile.firstName
      ? esc(profile.firstName) + "’s habits"
      : "My habits";
  const upcoming =
    !stats && day === today ? habits.filter((h) => h.startDate > today) : [];
  const cards = (items) =>
    items.map((h) => row(h, log, days, day, stats)).join("");
  const heading = `<div class="line"><h2>${title}</h2><button class="primary" id="add">${icon("plus")}Add habit</button></div>`;
  const list = active.length ? cards(active) : emptyState(habits.length > 0);
  const scheduled = upcoming.length
    ? "<h3>Upcoming</h3>" + cards(upcoming)
    : "";
  const summary = report(data);
  const footer = stats
    ? reportView(summary)
    : habits.length
      ? `<p class="streak flex">${icon("fire")}Current streak · ${dayCount(summary.current)}</p>`
      : "";
  $("list").innerHTML = heading + list + scheduled + footer;
}
