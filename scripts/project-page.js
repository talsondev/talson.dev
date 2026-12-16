(() => {
    const status = document.querySelector("[data-copy-status]");
    const resetByButton = new WeakMap();

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return;
            } catch {
                // Clipboard permission may be denied; try the selection-based fallback.
            }
        }

        const active = document.activeElement;
        const field = document.createElement("textarea");
        field.className = "project-sr-only";
        field.value = text;
        document.body.append(field);
        field.select();
        try {
            if (!document.execCommand("copy")) throw new Error("Copy failed");
        } finally {
            field.remove();
            if (active instanceof HTMLElement) active.focus({ preventScroll: true });
        }
    }

    for (const button of document.querySelectorAll("[data-copy-snippet]")) {
        const code = button.closest(".project-snippet")?.querySelector("code");
        if (!code) continue;
        button.hidden = false;
        button.addEventListener("click", async () => {
            clearTimeout(resetByButton.get(button));
            try {
                await copyText(code.textContent);
                button.textContent = "Copied";
                status.textContent = "Copied to clipboard.";
            } catch {
                button.textContent = "Copy";
                code.parentElement.focus({ preventScroll: true });
                const range = document.createRange();
                range.selectNodeContents(code);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                status.textContent = "Code selected. Use your keyboard shortcut to copy it.";
                return;
            }
            resetByButton.set(button, setTimeout(() => { button.textContent = "Copy"; }, 1600));
        });
    }
})();

(() => {
    if (!("IntersectionObserver" in window)) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const revealed = document.querySelectorAll(".project-main .project-section, .study-stage, .study-credit");
    const previews = document.querySelectorAll(".project-main .project-preview");
    const visible = new Set();
    const offsets = new Map();
    let frame;

    const reveal = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
            if (!isIntersecting) continue;
            reveal.unobserve(target);
            if (!motion.matches && boundingClientRect.top >= 0) target.classList.add("project-reveal");
        }
    }, { rootMargin: "0px 0px -10%" });
    revealed.forEach((section) => reveal.observe(section));

    if (!previews.length) return;

    function updateParallax() {
        frame = undefined;
        const height = window.innerHeight;
        const distance = window.innerWidth >= 768 ? 32 : 16;
        const updates = [];
        // Read all visible preview positions before changing their styles.
        for (const preview of visible) {
            const focusWithin = preview.matches(":focus-within");
            const { top, height: previewHeight } = preview.getBoundingClientRect();
            const center = top - (focusWithin ? 0 : offsets.get(preview) || 0) + previewHeight / 2;
            const progress = (center - height / 2) / ((height + previewHeight) / 2);
            const shift = focusWithin ? 0 : Math.round(Math.max(-1, Math.min(1, progress)) * -distance);
            updates.push([preview, shift]);
        }
        for (const [preview, shift] of updates) {
            offsets.set(preview, shift);
            preview.style.setProperty("--preview-shift", `${shift}px`);
        }
    }

    function queueParallax() {
        if (!motion.matches && visible.size && frame === undefined) frame = requestAnimationFrame(updateParallax);
    }

    const parallax = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
            if (isIntersecting) visible.add(target);
            else visible.delete(target);
        }
        queueParallax();
    }, { rootMargin: "40px 0px" });

    function syncMotion() {
        if (motion.matches) {
            parallax.disconnect();
            visible.clear();
            if (frame !== undefined) cancelAnimationFrame(frame);
            frame = undefined;
            for (const el of offsets.keys()) el.style.removeProperty("--preview-shift");
            offsets.clear();
        } else {
            previews.forEach((preview) => parallax.observe(preview));
        }
    }

    window.addEventListener("scroll", queueParallax, { passive: true });
    window.addEventListener("resize", queueParallax);
    motion.addEventListener("change", syncMotion);
    syncMotion();
})();
