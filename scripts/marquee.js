function initTechStackMarquee() {
  const marquee = document.querySelector("[data-tech-stack-marquee]");
  const track = document.querySelector("[data-tech-stack-track]");
  if (!marquee || !track) return;

  const originals = Array.from(track.children);
  if (!originals.length) return;

  const duplicateTimes = 2;
  for (let i = 0; i < duplicateTimes; i++) {
    originals.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  }

  let running = true;
  let rafId = 0;
  const speed = 0.036;
  let lastTime = performance.now();
  let virtualOffset = 0;

  const cycleWidth = track.scrollWidth / (duplicateTimes + 1);

  function normalizeOffset(value) {
    if (cycleWidth <= 0) return 0;
    return ((value % cycleWidth) + cycleWidth) % cycleWidth;
  }

  function syncScrollFromVirtual() {
      marquee.scrollLeft = virtualOffset;
  }

  function tick(now) {
      const dt = now - lastTime;
      lastTime = now;

      if (running) {
          virtualOffset = normalizeOffset(virtualOffset + speed * dt);
          syncScrollFromVirtual();
      }

      rafId = requestAnimationFrame(tick);
  }

  marquee.addEventListener("mouseenter", () => {
    running = false;
  });

  marquee.addEventListener("mouseleave", () => {
    running = true;
    lastTime = performance.now();
  });

  marquee.addEventListener(
    "wheel",
    (event) => {
      const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (delta === 0) return;
      event.preventDefault();
      running = false;
      virtualOffset = normalizeOffset(virtualOffset + delta);
      syncScrollFromVirtual();
    },
    { passive: false }
  );

  rafId = requestAnimationFrame(tick);

  window.addEventListener(
    "beforeunload",
    () => {
      if (rafId) cancelAnimationFrame(rafId);
    },
    { once: true }
  );
}

document.addEventListener("DOMContentLoaded", () => {
  initTechStackMarquee();
});
