const STYLE_HREF = "./styles/project-window.css";

function ensureStyles() {
    if (document.querySelector(`link[href="${STYLE_HREF}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLE_HREF;
    document.head.appendChild(link);
}

ensureStyles();

const SHADOW_PATCH = `
    .title-bar {
        cursor: grab;
        user-select: none;
        touch-action: none;
    }
    :host(.is-dragging) .title-bar {
        cursor: grabbing;
    }
    :host .viewport {
        max-height: calc(86vh - 140px);
    }
    :host(.is-min) .menu-bar,
    :host(.is-min) .address-row,
    :host(.is-min) .viewport,
    :host(.is-min) .status-bar {
        display: none;
    }
    :host(.is-focused) .window {
        box-shadow: 3px 3px 0 0 var(--win-black);
    }
`;

const openWindows = [];
let topZ = 500;
let cascade = 0;

function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
}

function bringToFront(win) {
    topZ += 1;
    win.style.zIndex = String(topZ);
    openWindows.forEach((w) => w.classList.toggle("is-focused", w === win));
}

function makeDraggable(win, bar) {
    bar.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest(".win-btn")) return;
        e.preventDefault();
        const rect = win.getBoundingClientRect();
        const baseX = rect.left;
        const baseY = rect.top;
        const startX = e.clientX;
        const startY = e.clientY;
        win.classList.add("is-dragging");
        bar.setPointerCapture(e.pointerId);

        const move = (ev) => {
            const w = win.offsetWidth;
            const x = clamp(baseX + ev.clientX - startX, 96 - w, window.innerWidth - 96);
            const y = clamp(baseY + ev.clientY - startY, 0, window.innerHeight - 48);
            win.style.left = `${Math.round(x)}px`;
            win.style.top = `${Math.round(y)}px`;
        };
        const up = () => {
            win.classList.remove("is-dragging");
            bar.removeEventListener("pointermove", move);
            bar.removeEventListener("pointerup", up);
            bar.removeEventListener("pointercancel", up);
        };
        bar.addEventListener("pointermove", move);
        bar.addEventListener("pointerup", up);
        bar.addEventListener("pointercancel", up);
    });

    bar.addEventListener("dblclick", (e) => {
        if (e.target.closest(".win-btn")) return;
        win.classList.toggle("is-maximized");
    });
}

function closeWindow(win) {
    const i = openWindows.indexOf(win);
    if (i === -1) return;
    openWindows.splice(i, 1);
    const opener = win._opener;
    win.remove();
    if (openWindows.length) bringToFront(openWindows[openWindows.length - 1]);
    if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
}

function setColors(win, colors) {
    if (!colors) return;
    const pairs = {
        "--project-modal-bg": colors.modalBg,
        "--project-modal-toolbar": colors.toolbarBg,
        "--project-modal-text": colors.bodyText || colors.text,
        "--project-modal-muted": colors.bodyMuted || colors.muted,
        "--project-modal-accent": colors.accent,
        "--project-toolbar-text": colors.toolbarText,
        "--project-company-bg": colors.companyBg,
        "--project-company-text": colors.companyText,
    };
    for (const [k, v] of Object.entries(pairs)) {
        if (v) win.style.setProperty(k, v);
    }
}

function positionWindow(win) {
    const w = Math.min(720, window.innerWidth * 0.92);
    win.style.width = `${Math.round(w)}px`;
    const offset = cascade * 32;
    const left = clamp((window.innerWidth - w) / 2 + offset, 12, Math.max(12, window.innerWidth - w - 12));
    const top = clamp(window.innerHeight * 0.08 + offset, 12, window.innerHeight - 200);
    win.style.left = `${Math.round(left)}px`;
    win.style.top = `${Math.round(top)}px`;
    cascade = (cascade + 1) % 6;
}

export function openProjectWindow(options) {
    const {
        title,
        address = "",
        company = "",
        type = "legacy",
        chrome = "",
        tags = "",
        body = "",
        colors = null,
        opener = null,
    } = options;

    const win = document.createElement("win98-browser");
    win.className = `proj-win proj-win--${type}`;
    win.setAttribute("role", "dialog");
    win.setAttribute("aria-modal", "false");
    win.setAttribute("aria-label", title);
    win.setAttribute("title", title);
    win.setAttribute("url", address);
    win._opener = opener;
    setColors(win, colors);

    const external = /^https?:/i.test(address);
    win.innerHTML = `
        <div class="proj-win-page">
            ${company}
            <div class="proj-win-project">
                <div class="proj-win-toolbar">
                    <button type="button" class="proj-win-back" aria-label="Back to projects">← Back</button>
                    ${external ? `<a class="proj-win-visit" href="${address}" target="_blank" rel="noopener noreferrer">Visit ↗</a>` : ""}
                </div>
                ${chrome}
                ${tags ? `<div class="proj-win-tags">${tags}</div>` : ""}
                <div class="proj-win-body">${body}</div>
            </div>
        </div>
    `;

    positionWindow(win);
    document.body.appendChild(win);

    const shadow = win.shadowRoot;
    if (shadow) {
        const patch = document.createElement("style");
        patch.textContent = SHADOW_PATCH;
        shadow.appendChild(patch);

        makeDraggable(win, shadow.querySelector(".title-bar"));

        const buttons = {};
        shadow.querySelectorAll(".win-btn").forEach((b) => {
            buttons[b.textContent.trim()] = b;
        });
        buttons["×"]?.addEventListener("click", () => closeWindow(win));
        buttons["□"]?.addEventListener("click", () => win.classList.toggle("is-maximized"));
        buttons["_"]?.addEventListener("click", () => win.classList.toggle("is-min"));
    }

    win.querySelector(".proj-win-back").addEventListener("click", () => closeWindow(win));
    win.addEventListener("pointerdown", () => bringToFront(win));

    openWindows.push(win);
    bringToFront(win);
    win.querySelector(".proj-win-back").focus({ preventScroll: true });

    return win;
}

document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !openWindows.length) return;
    closeWindow(openWindows[openWindows.length - 1]);
});

window.addEventListener("resize", () => {
    openWindows.forEach((win) => {
        const x = clamp(parseFloat(win.style.left) || 0, 96 - win.offsetWidth, window.innerWidth - 96);
        const y = clamp(parseFloat(win.style.top) || 0, 0, window.innerHeight - 48);
        win.style.left = `${Math.round(x)}px`;
        win.style.top = `${Math.round(y)}px`;
    });
});
