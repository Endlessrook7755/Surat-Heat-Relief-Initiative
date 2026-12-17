/* =========================================================
   Surat Summer Cool-Down Stalls — shared script
   1. Mobile menu button
   2. Footer year
   3. Animated "fair shade turn" demo (How It Works page)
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
      text: "Stand in the marked waiting area. Water (Rs 2) and ORS (Rs 5) are available while you wait. Anyone who feels unwell is seated straight away.",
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
