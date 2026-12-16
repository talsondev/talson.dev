const slot = document.querySelector('.contact-cta-slot');
const cta = document.getElementById('contact-cta');
const banner = document.getElementById('contact-banner');

if (slot && cta && banner) {
    const dither = document.getElementById('contact-dither');
    const close = banner.querySelector('.contact-banner__close');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const weightedScroll = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let docked = false;
    let open = false;
    let transition = null;
    let frame = null;
    let lastScrollY = window.scrollY;
    let scrollDelta = 0;
    let weightTimer = null;
    let frameProgress = null;
    let ditherOpacity = null;
    let activeFlip = null;

    cta.setAttribute('aria-expanded', 'false');
    cta.setAttribute('aria-controls', banner.id);
    cta.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        toggleContact(!open);
    });
    close.addEventListener('click', () => toggleContact(false));
    document.addEventListener('click', (event) => {
        if (!open || event.target instanceof Node && (cta.contains(event.target) || banner.contains(event.target))) return;
        toggleContact(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && open) {
            event.stopPropagation();
            toggleContact(false);
            cta.focus({ preventScroll: true });
        }
    });

    function toggleContact(next) {
        if (open === next) return;
        open = next;
        cta.setAttribute('aria-expanded', String(open));
        updateDither();
        if (!open) {
            banner.hidden = true;
            // Return the button as the banner's other face, flipping back in.
            activeFlip?.cancel();
            activeFlip = null;
            cta.hidden = false;
            if (!reducedMotion.matches && typeof cta.animate === "function") {
                cta.animate([
                    { transform: 'perspective(900px) rotateX(-88deg)', opacity: 0.2 },
                    { transform: 'perspective(900px) rotateX(0deg)', opacity: 1 },
                ], { duration: 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
            }
            scheduleDock();
            return;
        }
        transition?.skipTransition();
        clearScrollWeight();

        // Flip the button face away; the banner then takes its place as the other side.
        const flip = reducedMotion.matches || typeof cta.animate !== "function" ? null
            : cta.animate([
                { transform: 'perspective(900px) rotateX(0deg)', opacity: 1 },
                { transform: 'perspective(900px) rotateX(-88deg)', opacity: 0.2 },
            ], { duration: 150, easing: 'ease-in', fill: 'forwards' });
        const reveal = () => {
            cta.hidden = true;
            banner.hidden = false;
            banner.querySelector('.contact-banner__link')?.focus({ preventScroll: true });
        };
        if (flip) {
            activeFlip = flip;
            flip.finished.then(reveal, reveal);
        } else {
            reveal();
        }
    }

    function updateDither() {
        if (dither) dither.hidden = open || (!docked && frameProgress !== 1);
    }

    function clearScrollWeight() {
        clearTimeout(weightTimer);
        weightTimer = null;
        cta.style.removeProperty('--contact-scroll-weight');
    }

    function applyScrollWeight(delta) {
        if (!weightedScroll.matches || delta === 0) return;
        const offset = Math.max(-12, Math.min(8, -delta * 0.5));
        cta.style.setProperty('--contact-scroll-weight', `${offset}px`);
        clearTimeout(weightTimer);
        weightTimer = setTimeout(clearScrollWeight, 110);
    }

    function shouldDock() {
        const dockStart = 16;
        const slotTop = slot.getBoundingClientRect().top;
        const restingTop = slotTop + window.scrollY;
        // Shift all stages together by 20% of the original scroll distance to docking.
        const lead = Math.max(0, (restingTop - dockStart) * 0.2);
        const top = slotTop - lead;
        const frameEnd = 96;
        // Keep the reveal transparent at rest, even when the CTA starts high in the viewport.
        const frameRange = Math.max(1, Math.min(760, window.innerHeight * 0.9, restingTop - lead - frameEnd));
        const progress = reducedMotion.matches
            ? Number(top <= frameEnd)
            : Math.max(0, Math.min(1, 1 - (top - frameEnd) / frameRange));
        if (progress !== frameProgress) {
            const framed = progress === 1;
            const canPulse = !reducedMotion.matches && !docked && frameProgress !== null && top > dockStart;
            frameProgress = progress;
            cta.style.setProperty('--contact-frame-opacity', String(progress * (2 - progress)));
            cta.style.setProperty('--contact-frame-blur', `${8 * (1 - progress)}px`);
            cta.classList.toggle('is-framing', progress > 0 && !framed);
            cta.classList.toggle('is-framed', framed);
            cta.classList.toggle('is-pulsing', framed && canPulse);
            updateDither();
        }

        // Fade onto the completed frame over the next 40px, before the dock snapshot.
        const opacity = reducedMotion.matches
            ? Number(progress === 1)
            : Math.max(0, Math.min(1, (frameEnd - top) / 40));
        if (opacity !== ditherOpacity) {
            ditherOpacity = opacity;
            cta.style.setProperty('--contact-dither-opacity', String(opacity));
        }
        return top <= dockStart + (docked ? 10 : 0);
    }

    function move(next) {
        if (docked === next) return;
        const focused = document.activeElement === cta;
        cta.classList.toggle('is-docked', next);
        cta.classList.remove('is-pulsing');
        const parent = next ? document.body : slot;
        parent.append(cta, banner);
        banner.classList.toggle('is-floating', next);
        docked = next;
        updateDither();
        if (focused) cta.focus({ preventScroll: true });
    }

    function updateDock() {
        frame = null;
        const delta = scrollDelta;
        scrollDelta = 0;
        if (transition) return;
        const next = shouldDock();
        if (docked === next) {
            if (docked) applyScrollWeight(delta);
            return;
        }
        clearScrollWeight();

        const root = document.documentElement;
        if (!document.startViewTransition || reducedMotion.matches || root.hasAttribute('data-project-slide') || !root.classList.contains('logo-ready')) {
            move(next);
            return;
        }

        root.classList.add('contact-transition');
        // Recheck after the snapshot in case the visitor scrolled back meanwhile.
        transition = document.startViewTransition(() => move(shouldDock()));
        transition.finished.catch(() => {}).finally(() => {
            root.classList.remove('contact-transition');
            transition = null;
            scheduleDock();
        });
    }

    function scheduleDock() {
        if (frame === null) frame = requestAnimationFrame(updateDock);
    }

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        scrollDelta += y - lastScrollY;
        lastScrollY = y;
        scheduleDock();
    }, { passive: true });
    weightedScroll.addEventListener('change', clearScrollWeight);
    reducedMotion.addEventListener('change', scheduleDock);
    window.addEventListener('resize', scheduleDock);
    window.addEventListener('pageshow', scheduleDock);
    document.addEventListener('talson-logo-ready', scheduleDock);
    scheduleDock();
}
