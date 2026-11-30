// Wedding invitation interactions: navigation, animation, photos, and lightbox.

const openButton = document.querySelector("#openInvite");
openButton.addEventListener("click", () => {
  document.querySelector("#story").scrollIntoView({ behavior: "smooth" });
});

// Reveal sections as guests scroll through the invitation.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

// Countdown to the church ceremony (Nigeria time, UTC+1).
const weddingDate = new Date("2027-01-30T10:00:00+01:00").getTime();
const countdownUnits = {
  days: 86_400_000,
  hours: 3_600_000,
  minutes: 60_000,
  seconds: 1_000,
};

function updateCountdown() {
  const remainingTime = Math.max(0, weddingDate - Date.now());

  Object.entries(countdownUnits).forEach(([unit, milliseconds]) => {
    const valueElement = document.getElementById(unit);
    const limit = unit === "days" ? Infinity : unit === "hours" ? 24 : 60;
    const value = Math.floor(remainingTime / milliseconds) % limit;

    if (valueElement) valueElement.textContent = String(value).padStart(2, "0");
  });
}

updateCountdown();
setInterval(updateCountdown, 1_000);

// Drift a few flower petals across the page. Respect reduced-motion settings.
function createPetal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const petal = document.createElement("span");
  petal.className = "petal";
  petal.textContent = "❀";
  petal.style.left = `${Math.random() * 100}vw`;
  petal.style.setProperty("--drift", `${Math.random() * 160 - 80}px`);
  petal.style.animationDuration = `${8 + Math.random() * 6}s`;
  petal.style.fontSize = `${12 + Math.random() * 10}px`;

  document.body.append(petal);
  setTimeout(() => petal.remove(), 14_500);
}

setInterval(createPetal, 1_500);

// Let guests open photos and invitation artwork in a full-screen lightbox.
const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector("img");

function openLightbox(image) {
  if (!image.complete || !image.naturalWidth) return;

  lightboxImage.src = image.src;
  lightbox.classList.add("open");
}

document.querySelectorAll(".shot img, .invite-art, .ring-art").forEach((image) => {
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", `${image.alt || "Wedding photo"} — enlarge`);
  image.addEventListener("click", () => openLightbox(image));
  image.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    openLightbox(image);
  });
});

function closeLightbox() {
  lightbox.classList.remove("open");
}

lightbox.addEventListener("click", closeLightbox);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
});

// Update the thin reading-progress line at the top of the page.
let scrollFramePending = false;
window.addEventListener(
  "scroll",
  () => {
    if (scrollFramePending) return;
    scrollFramePending = true;

    requestAnimationFrame(() => {
      const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
      const progress = scrollableHeight > 0 ? scrollY / scrollableHeight : 0;
      document.documentElement.style.setProperty("--scroll-progress", `${progress * 100}%`);
      scrollFramePending = false;
    });
  },
  { passive: true },
);
