// Without JavaScript all content stays visible; the controls below are hidden in
// the HTML and only shown once they work.

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Career timeline: keep the right edge at the current month.

const calendar = document.querySelector(".cal");
const now = new Date();
const months = (now.getFullYear() - 2021) * 12 + now.getMonth() + 1;
if (months > 72) {
    calendar.style.setProperty("--months", months);
    for (let start = 72; start < months; start += 12) {
        const year = document.createElement("span");
        year.style.setProperty("--s", start);
        year.textContent = 2021 + start / 12;
        calendar.querySelector(".cal-years .cal-track").append(year);
    }
}

// On narrow screens the timeline scrolls; start at the most recent work.
const calendarScroll = document.querySelector(".cal-scroll");
calendarScroll.scrollLeft = calendarScroll.scrollWidth;

// Before and after demo: both bars run in real time.

const race = document.getElementById("race");
const raceButton = race.querySelector("button");
const lanes = [
    { bar: race.querySelector(".before"), time: race.querySelectorAll("output")[0], seconds: 27 },
    { bar: race.querySelector(".after"), time: race.querySelectorAll("output")[1], seconds: 0.3 },
];

raceButton.addEventListener("click", () => {
    const started = performance.now();
    raceButton.disabled = true;
    raceButton.textContent = "Running\u2026";

    function tick() {
        const elapsed = (performance.now() - started) / 1000;
        for (const { bar, time, seconds } of lanes) {
            const shown = Math.min(elapsed, seconds);
            time.textContent = `${shown.toFixed(1)} s`;
            bar.style.transform = reducedMotion.matches ? "" : `scaleX(${shown / seconds})`;
        }
        if (elapsed < lanes[0].seconds) {
            requestAnimationFrame(tick);
        } else {
            raceButton.disabled = false;
            raceButton.textContent = "Run again";
        }
    }
    tick();
});
raceButton.hidden = false;

// Header: mark the section being read.

const navLinks = new Map(
    [...document.querySelectorAll(".site-header nav a")].map((link) => [link.hash.slice(1), link]),
);
const reading = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
        const link = navLinks.get(target.id);
        if (isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
    }
}, { rootMargin: "-30% 0px -69% 0px" });
for (const id of navLinks.keys()) reading.observe(document.getElementById(id));

// Property platform: pick an area to read about it and see the services it uses.
// On narrow screens the same areas are plain expandable rows.

const system = document.querySelector(".system");
const wires = system.querySelector(".wires");
const parts = [...system.querySelectorAll(".modules button")];
const services = new Map(
    [...system.querySelectorAll("[data-service]")].map((item) => [item.dataset.service, item]),
);
const usedBy = (part) => part.dataset.services.split("|").filter(Boolean);

function drawWires() {
    const box = system.getBoundingClientRect();
    const paths = [];
    for (const part of parts) {
        const on = part.getAttribute("aria-pressed") === "true";
        const end = part.getBoundingClientRect();
        for (const name of usedBy(part)) {
            const start = services.get(name).getBoundingClientRect();
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            const x1 = start.right - box.left;
            const y1 = start.top + start.height / 2 - box.top;
            const x2 = end.left - box.left;
            const y2 = end.top + end.height / 2 - box.top;
            const middle = (x1 + x2) / 2;
            path.setAttribute("d", `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`);
            path.classList.toggle("on", on);
            // The selected wires go last so they sit on top.
            if (on) paths.push(path);
            else paths.unshift(path);
        }
    }
    wires.replaceChildren(...paths);
}

function selectPart(selected) {
    const used = usedBy(selected);
    for (const part of parts) {
        part.setAttribute("aria-pressed", part === selected);
        const details = document.getElementById(part.getAttribute("aria-controls"));
        details.classList.toggle("on", part === selected);
        details.open = part === selected;
    }
    for (const [name, item] of services) item.classList.toggle("on", used.includes(name));
    drawWires();
}

for (const part of parts) part.addEventListener("click", () => selectPart(part));
system.classList.add("enhanced");
selectPart(parts[0]);
new ResizeObserver(drawWires).observe(system);
document.fonts.ready.then(drawWires);

// A link to a project opens its row.

function openTarget() {
    const row = location.hash && document.getElementById(location.hash.slice(1));
    const details = row && row.querySelector(":scope > details");
    if (details) details.open = true;
}
addEventListener("hashchange", openTarget);
openTarget();

// GitHub project filter

const filters = document.querySelector(".filters");
const projects = [...document.querySelectorAll(".repos > li")];
const status = document.getElementById("filter-status");

filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { filter } = button.dataset;

    function apply() {
        for (const other of filters.children) other.setAttribute("aria-pressed", other === button);
        for (const project of projects) {
            project.hidden = filter !== "all" && !project.dataset.tech.split(" ").includes(filter);
        }
        status.textContent = `${projects.filter((project) => !project.hidden).length} projects shown`;
    }

    if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(apply);
    else apply();
});
filters.hidden = false;

// Copy email

const copyButton = document.getElementById("copy-email");
if (navigator.clipboard) {
    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText("afrozjmi102@gmail.com");
            copyButton.textContent = "Copied";
        } catch {
            copyButton.textContent = "Couldn't copy";
        }
        setTimeout(() => { copyButton.textContent = "Copy email"; }, 2000);
    });
    copyButton.hidden = false;
}
