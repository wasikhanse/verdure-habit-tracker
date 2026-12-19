export const $ = (id) => document.getElementById(id);
const paths = {
  today: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5",
  progress: "M5 20v-6m7 6V5m7 15V9",
  settings:
    "M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  Water: "M12 2C10 6 4 11 5 15a7 7 0 0 0 14 0c1-4-5-9-7-13ZM8 15q0 3 3 3",
  Study: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  Movement: "M2 12h5l3-9 4 18 3-9h5",
  Mindfulness:
    "M12 20Q1 20 2 9q10 1 10 11Q23 20 22 9q-10 1-10 11M7 10q1-5 5-8 4 3 5 8",
  Personal: "M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
  check: "M5 12l5 5L20 7",
  plus: "M5 12h14M12 5v14",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  more: "M4 12h.5m7 0h.5m7 0h.5",
  fire: "M12 2q1 7-6 10l-1-3Q0 21 12 22q11-1 7-15l-2 4q0-5-5-9Z",
};
export function icon(k) {
  return (
    '<svg aria-hidden=true viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (k === "more" ? 3 : 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
export function dialog(title, content = "") {
  const modal = $("modal");
  modal.innerHTML =
    '<div class="line"><h2 id="title">' +
    esc(title) +
    '</h2><button aria-label="Close">✕</button></div>' +
    content;
  modal.setAttribute("aria-labelledby", "title");
  modal.querySelector("button").onclick = () => modal.close();
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  return modal;
}
let timeout;
export function notice(message) {
  const el = $("notice");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timeout);
  timeout = setTimeout(() => (el.hidden = true), 6500);
}
