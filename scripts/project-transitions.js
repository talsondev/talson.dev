const portfolioPath = /^\/(?:index(?:-source)?\.html)?$/;
const projectPath = /^\/projects\/[^/]+(?:\/(?:index\.html)?)?$/;

function slideDirection(from, to) {
    if (!from || !to) return null;
    const previous = new URL(from);
    const next = new URL(to);
    if (previous.origin !== next.origin) return null;
    if (portfolioPath.test(previous.pathname) && projectPath.test(next.pathname)) return 'forward';
    if (projectPath.test(previous.pathname) && portfolioPath.test(next.pathname)) return 'back';
    return null;
}

// Only name the incoming content; the outgoing page should not show through.
let activeTransition;
function prepareSlide(viewTransition, direction) {
    if (!viewTransition || !direction) return;
    const root = document.documentElement;
    if (!document.body) return;
    const targetColor = getComputedStyle(document.body).backgroundColor;
    activeTransition = viewTransition;
    root.style.setProperty('--project-transition-target', targetColor);
    root.dataset.projectSlide = direction;
    const clear = () => {
        if (activeTransition !== viewTransition) return;
        activeTransition = null;
        root.style.removeProperty('--project-transition-target');
        delete root.dataset.projectSlide;
    };
    viewTransition.finished.then(clear, clear);
}


// Register in the head so the content is named before the incoming snapshot.
window.addEventListener('pagereveal', ({ viewTransition }) => {
    if (!viewTransition) return;
    const from = window.navigation?.activation?.from?.url || document.referrer;
    prepareSlide(viewTransition, slideDirection(from, location.href));
});
