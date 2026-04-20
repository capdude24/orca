const header = document.querySelector("[data-header]");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const sectionPairs = document.querySelectorAll(".section-pair");
const counters = document.querySelectorAll("[data-counter]");

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

if (navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    header.classList.toggle("nav-active", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });

  nav.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      navToggle.setAttribute("aria-expanded", "false");
      header.classList.remove("nav-active");
      document.body.classList.remove("nav-open");
    }
  });
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
let parallaxFrame = null;

const updateParallax = () => {
  parallaxFrame = null;
  const viewportHeight = window.innerHeight || 1;
  const viewportCenter = viewportHeight / 2;

  sectionPairs.forEach((pair) => {
    const rect = pair.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > viewportHeight) return;

    const pairCenter = rect.top + rect.height / 2;
    const offset = clamp((pairCenter - viewportCenter) * -0.26, -170, 170);
    pair.style.setProperty("--parallax-y", `${offset}px`);
  });
};

const requestParallaxUpdate = () => {
  if (parallaxFrame !== null) return;
  parallaxFrame = requestAnimationFrame(updateParallax);
};

updateParallax();
window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
window.addEventListener("resize", requestParallaxUpdate);

const animateCounter = (element) => {
  const target = Number(element.dataset.target);
  const duration = 1400;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.55 }
);

counters.forEach((counter) => counterObserver.observe(counter));
