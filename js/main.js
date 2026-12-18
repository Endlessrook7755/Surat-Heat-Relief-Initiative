/* =========================================================
   Surat Summer Cool-Down Stalls — shared script
   1. Mobile menu button
   2. Footer year
   3. Animated "fair shade turn" demo (How It Works page)
   4. Live Surat temperature card
   5. Scroll-reveal animations + counting numbers
   6. "Write to us" email button
   7. Junction map (The Pilot page)
   ========================================================= */

// ---------- 1. Mobile menu ----------
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

// ---------- 2. Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// ---------- 3. Shade-turn demo ----------
const demo = document.querySelector("[data-demo]");
if (demo) {
  // The four steps of a fair shade turn
  const STEPS = [
    {
      title: "Take a numbered token",
      text: "A volunteer hands you the next token, for example No. 07. Everyone is served in order, with no pushing and no favourites.",
      queue: "Queue: 3 waiting",
    },
    {
      title: "Wait your turn nearby",
      text: "Stand in the marked waiting area. Water (₹2) and ORS (₹5) are available while you wait. Anyone who feels unwell is seated straight away.",
      queue: "Now serving: No. 06",
    },
    {
      title: "Rest in the shade, about 10 minutes",
      text: "When your number is called, take a seat in the shade. Rest, drink water and cool down. A volunteer keeps an eye on everyone.",
      queue: "Now serving: No. 07",
    },
    {
      title: "Return the token",
      text: "Hand the token back so the next person can use the space. We count tokens anonymously, so no names or phone numbers are recorded.",
      queue: "Next: No. 08",
    },
  ];
  const STEP_MS = 4200; // how long each step shows

  const visual = demo.querySelector(".demo-visual");
  const queue = demo.querySelector(".demo-queue");
  const timer = demo.querySelector(".demo-timer");
  const numEl = demo.querySelector(".step-num");
  const titleEl = demo.querySelector(".demo-text h3");
  const textEl = demo.querySelector(".demo-text p");
  const dots = [...demo.querySelectorAll(".demo-steps button")];
  const playBtn = demo.querySelector(".demo-play");
  const textBox = demo.querySelector(".demo-text");

  const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let playing = !reduceMotion; // don't auto-play for users who prefer less motion
  let startTime = 0;
  let frame = null;

  function show(i) {
    current = i;
    const s = STEPS[i];
    visual.dataset.step = String(i + 1);
    queue.textContent = s.queue;
    numEl.textContent = `Step ${i + 1} of 4`;
    titleEl.textContent = s.title;
    textEl.textContent = s.text;
    textBox.classList.remove("fade-in");
    void textBox.offsetWidth; // restart the fade animation
    textBox.classList.add("fade-in");
    dots.forEach((d, j) => {
      d.classList.toggle("done", j < i);
      d.querySelector(".fill").style.width = j < i ? "100%" : "0";
      if (j === i) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    timer.textContent = "10:00";
    startTime = performance.now();
  }

  function tick(now) {
    const progress = Math.min((now - startTime) / STEP_MS, 1);
    dots[current].querySelector(".fill").style.width = `${progress * 100}%`;

    // On step 3, run a sped-up 10-minute countdown
    if (current === 2) {
      const left = Math.round(600 * (1 - progress));
      const m = Math.floor(left / 60);
      const sec = String(left % 60).padStart(2, "0");
      timer.textContent = `${m}:${sec}`;
    }

    if (progress >= 1) show((current + 1) % STEPS.length);
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(on) {
    playing = on;
    playBtn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    playBtn.setAttribute("aria-label", on ? "Pause demo" : "Play demo");
    cancelAnimationFrame(frame);
    if (on) {
      startTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  dots.forEach((d, i) =>
    d.addEventListener("click", () => {
      show(i);
      setPlaying(playing);
    })
  );
  playBtn.addEventListener("click", () => setPlaying(!playing));

  show(0);
  setPlaying(playing);
}

// ---------- 4. Live Surat temperature ----------
// Free weather data from Open-Meteo (no key needed). Surat: 21.17 N, 72.83 E.
const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=21.17&longitude=72.83" +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m" +
  "&daily=temperature_2m_max&timezone=Asia%2FKolkata&forecast_days=1";

// Heat levels, based on the "feels like" temperature in °C
const HEAT_LEVELS = [
  { max: 27, name: "Comfortable", tip: "A good day to be out. Still carry water and drink regularly." },
  { max: 32, name: "Caution", tip: "Long hours in the sun can tire you. Drink water often and take short shade breaks." },
  { max: 41, name: "Extreme caution", tip: "Heat cramps and exhaustion are possible. Rest in shade, drink water and use ORS if sweating a lot." },
  { max: 54, name: "Danger", tip: "Heat exhaustion is likely and heat stroke is possible. Avoid the sun from 12 to 4 pm and rest often." },
  { max: Infinity, name: "Extreme danger", tip: "Heat stroke is highly likely. Stay in shade, drink water and call 108 if anyone feels confused or faint." },
];

function renderWeatherShell(el) {
  el.innerHTML = `
    <div class="weather-top">
      <span class="weather-place">Surat right now</span>
      <span class="weather-live">Live</span>
    </div>
    <div class="weather-main">
      <div class="weather-temp" data-w="temp">--<sup>°C</sup></div>
      <div class="weather-feels" data-w="feels">Loading today's weather…</div>
    </div>
    <div class="weather-side">
      <span class="weather-level" data-w="level" data-level="0">Checking heat level</span>
      <p class="weather-tip" data-w="tip"></p>
      <div class="weather-meter" aria-hidden="true"><i data-w="meter"></i></div>
      <div class="weather-foot" data-w="foot">Weather data: Open-Meteo</div>
    </div>`;
}

async function loadWeather(cards) {
  cards.forEach(renderWeatherShell);
  try {
    const res = await fetch(WEATHER_URL);
    if (!res.ok) throw new Error("Weather request failed");
    const data = await res.json();
    const t = Math.round(data.current.temperature_2m);
    const feels = Math.round(data.current.apparent_temperature);
    const hum = Math.round(data.current.relative_humidity_2m);
    const high = Math.round(data.daily.temperature_2m_max[0]);
    const idx = HEAT_LEVELS.findIndex((l) => feels < l.max);
    const level = HEAT_LEVELS[idx];
    // place the marker on the meter: 20°C = left edge, 55°C = right edge
    const pos = Math.min(Math.max((feels - 20) / 35, 0), 1) * 100;
    const time = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

    cards.forEach((el) => {
      const q = (k) => el.querySelector(`[data-w="${k}"]`);
      q("temp").innerHTML = `${t}<sup>°C</sup>`;
      q("feels").textContent = `Feels like ${feels}°C · Humidity ${hum}% · Today's high ${high}°C`;
      q("level").textContent = level.name;
      q("level").dataset.level = String(idx);
      q("tip").textContent = level.tip;
      q("foot").textContent = `Updated ${time} · Weather data: Open-Meteo`;
      requestAnimationFrame(() => (q("meter").style.left = `${pos}%`));
    });
  } catch (err) {
    cards.forEach((el) => {
      el.querySelector('[data-w="feels"]').textContent = "Live weather is unavailable right now.";
      el.querySelector('[data-w="level"]').textContent = "Stay heat-safe";
      el.querySelector('[data-w="tip"]').textContent =
        "In summer, drink water often, rest in shade from 12 to 4 pm, and call 108 if someone feels confused or faint.";
      el.querySelector(".weather-live").remove();
    });
  }
}

const weatherCards = [...document.querySelectorAll("[data-weather]")];
if (weatherCards.length) loadWeather(weatherCards);

// ---------- 5. Scroll-reveal animations + counting numbers ----------
const revealEls = document.querySelectorAll(".reveal");
const countEls = document.querySelectorAll("[data-count]");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function countUp(el) {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const fmt = (n) => n.toLocaleString("en-IN"); // adds commas, e.g. 48,000
  if (prefersReduced) { el.textContent = prefix + fmt(target) + suffix; return; }
  const start = performance.now();
  const dur = 1400;
  (function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + fmt(Math.round(target * eased)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => io.observe(el));
  countEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// ---------- 6. "Write to us" email button ----------
// The address is put together only when someone clicks,
// so it never appears as plain text on the page (harder for spam bots).
document.querySelectorAll("a[data-mail], button[data-mail]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const [user, domain] = btn.dataset.mail.split("|");
    const subject = encodeURIComponent("Surat Cool-Down Stalls");
    window.location.href = `mailto:${user}@${domain}?subject=${subject}`;
  });
});

// ---------- 7. Junction map (The Pilot page) ----------
// Uses Leaflet + OpenStreetMap (both free). Locations are approximate.
const JUNCTIONS = [
  { name: "Majura Gate", area: "Central Surat", lat: 21.18096, lng: 72.81839 },
  { name: "Athwa Gate", area: "Athwa", lat: 21.18573, lng: 72.81075 },
  { name: "Chowk Bazar", area: "Old city", lat: 21.19572, lng: 72.81919 },
  { name: "Delhi Gate", area: "Salabatpura", lat: 21.20297, lng: 72.83876 },
  { name: "Udhna Darwaja", area: "Udhna Main Road", lat: 21.18009, lng: 72.8336 },
  { name: "Udhna Station", area: "Udhna", lat: 21.17042, lng: 72.85099 },
  { name: "Bhatar Char Rasta", area: "Bhatar", lat: 21.16401, lng: 72.81608 },
  { name: "Hirabaug", area: "Varachha", lat: 21.21564, lng: 72.86087 },
  { name: "Sarthana Jakatnaka", area: "Sarthana", lat: 21.23013, lng: 72.90081 },
];

const mapEl = document.getElementById("junction-map");
const listEl = document.querySelector("[data-junctions]");
if (mapEl && listEl && window.L) {
  const map = L.map(mapEl, { scrollWheelZoom: false }).setView([21.195, 72.845], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  const markers = JUNCTIONS.map((j, i) => {
    const icon = L.divIcon({
      className: "",
      html: `<div class="map-pin"><b>${i + 1}</b></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -28],
    });
    return L.marker([j.lat, j.lng], { icon, title: j.name })
      .addTo(map)
      .bindPopup(`<strong>${j.name}</strong><br>${j.area}, Surat`);
  });

  JUNCTIONS.forEach((j, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button"><span class="num">${i + 1}</span><span>${j.name}<small>${j.area}</small></span></button>`;
    li.querySelector("button").addEventListener("click", () => {
      listEl.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      li.querySelector("button").classList.add("active");
      map.flyTo([j.lat, j.lng], 15, { duration: 1.2 });
      markers[i].openPopup();
      if (window.innerWidth < 880) mapEl.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    listEl.appendChild(li);
  });

  // the map is inside an animated section, so re-measure once it's shown
  setTimeout(() => map.invalidateSize(), 900);
}

// ---------- 8. Volunteer sign-up form ----------
// The site has no server, so the form checks the answers, then opens the
// visitor's email app with everything filled in, ready to send to the team.
const vForm = document.querySelector("[data-volunteer-form]");
if (vForm) {
  const status = vForm.querySelector(".form-status");
  const say = (msg, ok) => { status.textContent = msg; status.className = "form-status " + (ok ? "ok" : "err"); };

  vForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (vForm.querySelector('[name="_honey"]').value) return; // spam bot

    const val = (id) => vForm.querySelector("#" + id).value.trim();
    const picked = (group) => [...vForm.querySelectorAll(`[data-group="${group}"] input:checked`)].map((i) => i.value);
    const name = val("v-name"), age = parseInt(val("v-age"), 10), phone = val("v-phone");
    const shifts = picked("Shift");

    if (!name) return say("Please enter your name.");
    if (!age || age < 13) return say("Volunteers need to be 13 or older.");
    if (phone.replace(/\D/g, "").length < 10) return say("Please enter a 10-digit phone number.");
    if (!shifts.length) return say("Please choose at least one shift.");
    if (age < 18 && !vForm.querySelector("#v-parent").checked) return say("If you're under 18, please confirm your parent or guardian agrees.");
    if (!vForm.querySelector("#v-rules").checked) return say("Please agree to follow the safety rules.");

    const lines = [
      "VOLUNTEER SIGN-UP",
      "",
      "Name: " + name,
      "Age: " + age,
      "School / workplace: " + (val("v-school") || "-"),
      "Class: " + (val("v-class") || "-"),
      "Phone: " + phone,
      "Email: " + (val("v-email") || "-"),
      "Shifts: " + shifts.join(", "),
      "Roles: " + (picked("Roles").join(", ") || "Any"),
      "Notes: " + (val("v-notes") || "-"),
      "Parent/guardian agrees: " + (age < 18 ? "Yes" : "Not needed (18+)"),
      "Agrees to safety rules: Yes",
    ];
    const [user, domain] = vForm.dataset.mail.split("|");
    const subject = encodeURIComponent("Volunteer sign-up: " + name);
    window.location.href = `mailto:${user}@${domain}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
    say("Thank you, " + name.split(" ")[0] + "! Your email app should open with your sign-up filled in. Just press Send.", true);
  });
}