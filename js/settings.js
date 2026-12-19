import { $, dialog, esc } from "./ui.js";
import { key, report } from "./calendar.js";
import { validate } from "./storage.js";
export function settings(data, save) {
  const { firstName = "", lastName = "" } = data.profile;
  dialog(
    "Settings",
    `<form id="profile"><label>First name<input name="firstName" maxlength="30" value="${esc(firstName)}"></label>
 <label>Last name<input name="lastName" maxlength="30" value="${esc(lastName)}"></label>
 <button class="primary">Save profile</button></form>
 <h3>Reminders</h3><p>Keep Verdure open to see reminders at your chosen time.</p><button id="permission"></button>
 <h3>Backup and restore</h3><p>Your profile and habits stay in this browser. Download a copy before switching devices.</p>
 <button class="primary" id="download">Download backup</button>
 <label>Restore a Verdure backup<input type="file" id="upload" accept=".json"></label><div id="message" role="status"></div>`,
  );
  $("profile").onsubmit = (e) => {
    e.preventDefault();
    data.profile = Object.fromEntries(new FormData(e.target));
    save(data, "Profile saved");
  };
  const permission = $("permission");
  function refresh() {
    const state = window.Notification?.permission;
    permission.disabled = state !== "default";
    permission.textContent =
      state === "granted"
        ? "Notifications enabled"
        : state === "denied"
          ? "Notifications blocked in browser settings"
          : state
            ? "Enable notifications"
            : "In-app reminders only";
  }
  refresh();
  permission.onclick = async () => {
    try {
      await Notification.requestPermission();
      refresh();
    } catch {
      permission.textContent = "In-app reminders only";
    }
  };
  $("download").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(data)], { type: "application/json" }),
    );
    link.download = "verdure-" + key() + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  };
  $("upload").onchange = async (e) => {
    const result = $("message");
    result.replaceChildren();
    try {
      const restored = validate(JSON.parse(await e.target.files[0].text()));
      const button = document.createElement("button");
      button.className = "danger";
      button.textContent =
        "Replace current data with " + restored.habits.length + " saved habits";
      button.onclick = () => save(restored, "Backup restored");
      result.append(button);
    } catch {
      result.textContent = "Invalid backup. No changes made.";
    }
  };
}
export function emailReport(data) {
  const { rows, rate, current, best } = report(data);
  const body = [
    "Verdure · Last 30 days",
    data.profile.firstName || "",
    rate + "% of active habit days completed",
    "Current streak " + current + " days · Best " + best + " days",
    ...rows.map((h) => h.name + " — " + h.count + "/" + h.days + " days"),
  ].join("\n");
  location.href =
    "mailto:?subject=Verdure%20report&body=" + encodeURIComponent(body);
}
