// Opening hours by weekday (0 = Sunday ... 6 = Saturday), 24h clock
const HOURS = {
  0: [9, 17], 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 19], 6: [9, 17]
};
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Current time in South Africa, whatever the visitor's timezone is
function saNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const dayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day: dayIndex, minutes: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
}

function pad(h) { return String(h).padStart(2, "0") + ":00"; }

// Open or closed badge + highlight today's row
function updateStatus() {
  const el = document.getElementById("open-status");
  const { day, minutes } = saNow();
  const [open, close] = HOURS[day];

  if (minutes >= open * 60 && minutes < close * 60) {
    el.textContent = "Open now, until " + pad(close);
    el.className = "status open";
  } else {
    let next = day, label = "today";
    if (minutes >= close * 60) {
      next = (day + 1) % 7;
      label = DAY_NAMES[next];
    }
    el.textContent = "Closed now, opens " + label + " at " + pad(HOURS[next][0]);
    el.className = "status closed";
  }

  document.querySelectorAll("#hours tr").forEach((row) => {
    const days = row.dataset.days.split(",").map(Number);
    row.classList.toggle("today", days.includes(day));
  });
}

// Menu category filter
function setupTabs() {
  const tabs = document.querySelectorAll(".tab");
  const items = document.querySelectorAll(".item");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      const filter = tab.dataset.filter;
      items.forEach((item) => {
        item.hidden = filter !== "all" && item.dataset.cat !== filter;
      });
    });
  });
}

// Mobile navigation
function setupNav() {
  const toggle = document.querySelector(".menu-toggle");
  const links = document.getElementById("links");
  const close = () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

document.getElementById("year").textContent = new Date().getFullYear();
updateStatus();
setInterval(updateStatus, 60000);
setupTabs();
setupNav();
