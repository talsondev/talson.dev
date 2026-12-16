import { animate } from "https://cdn.jsdelivr.net/npm/motion@latest/+esm"

// Hero title is the TALSON logo morph (scripts/talson-logo.js).
// This file only handles section entrance animations.

function initializeAnimations() {
  if (document.body.dataset.motionStarted === "1") return;
  document.body.dataset.motionStarted = "1";
  console.log('[Motion Animations] Initializing at', Math.round(performance.now()), 'ms');

  const elements = [
    document.getElementById("about"),
    document.getElementById("skills"),
    document.getElementById("tech-stack"),
  ];

  let scrolled = window.scrollY > 0;
  const pending = new Map();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) pending.set(entry.target, entry.isIntersecting);
    flush();
  }, { rootMargin: "0px 0px -25% 0px" });

  function flush() {
    if (!scrolled) return;
    for (const [el, visible] of pending) {
      if (!visible) continue;
      pending.delete(el);
      observer.unobserve(el);
      console.log('[Motion Animations] Element animation triggered:', el.id);
      animate(el, { opacity: [0, 1], y: [50, 0] }, { duration: 0.5, delay: 0.15 });
    }
  }

  elements.forEach((el) => {
    if (!el) return;
    el.style.willChange = "opacity, transform";
    el.style.opacity = "0";
    pending.set(el, false);
    observer.observe(el);
  });

  function onScroll() {
    if (!scrolled) scrolled = true;
    flush();
  }
  document.addEventListener("scroll", onScroll, { passive: true, capture: true });
}

/* Scroll-linked parallax: the Projects block lags behind the scroll to feel
   like it is floating over the page. */
function initializeParallax() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const layers = [];
  const projects = document.getElementById("projects");
  if (projects) {
    layers.push({ el: projects, depth: 96 });
    projects.style.willChange = "transform";
  }
  if (!layers.length) return;

  let frame = null;
  function update() {
    frame = null;
    const viewport = window.innerHeight;
    for (const { el, depth } of layers) {
      const rect = el.getBoundingClientRect();
      const span = viewport / 2 + rect.height / 2;
      const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - viewport / 2) / span));
      el.style.transform = `translate3d(0, ${(progress * depth).toFixed(2)}px, 0)`;
    }
  }
  function queue() {
    if (frame === null) frame = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  queue();
}

function startWhenReady() {
  const boot = () => {
    console.log('[Motion Animations] Starting section animations');
    initializeAnimations();
    initializeParallax();
  };

  if (document.body.classList.contains("logo-ready")) {
    boot();
    return;
  }

  // Wait for logo intro (or reduced-motion skip), with a safety timeout
  const onReady = () => {
    document.removeEventListener("talson-logo-ready", onReady);
    boot();
  };
  document.addEventListener("talson-logo-ready", onReady, { once: true });
  setTimeout(() => {
    document.removeEventListener("talson-logo-ready", onReady);
    if (!document.body.dataset.motionStarted) boot();
  }, 4200);
}

console.log('[Motion Animations] Waiting for logo-ready');
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startWhenReady, { once: true });
} else {
  startWhenReady();
}
