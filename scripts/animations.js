import { animate, inView } from "https://cdn.jsdelivr.net/npm/motion@latest/+esm"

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
    document.getElementById("projects")
  ];

  elements.forEach((el) => {
    if (!el) return;

    el.style.willChange = "opacity, transform";
    el.style.opacity = "0";

    inView(el, () => {
      console.log('[Motion Animations] Element animation triggered:', el.id);
      animate(
        el,
        { opacity: [0, 1], y: [50, 0] },
        { duration: 0.5, delay: 0.15 }
      );
    }, { once: true });
  });
}

function startWhenReady() {
  const boot = () => {
    console.log('[Motion Animations] Starting section animations');
    initializeAnimations();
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
