/**
 * TALSON block-logo morph — Tetris intro → hero wordmark → header monogram.
 * Ported from assets/talson-logo-animation.html
 *
 * Behavior:
 *  1. Intro locks scroll / hides page chrome until wordmark lands
 *  2. Wordmark tracks .hero-logo-slot (scrolls with the page)
 *  3. Near the top, a scroll threshold fires a one-shot morph to the monogram
 *     (never rests mid-morph — animation always completes)
 */
const DATA = {"letters":[{"id":"T","mg":["M910.04,702.37c-70.87.9-141.74,2.76-212.62,5.58,1.07-60.63,2.58-121.26,4.54-181.89-31.76,2.35-63.52,5.07-95.27,8.15,2.95-68.25,6.67-136.51,11.16-204.76,127.65-19.4,255.3-29.32,382.94-29.79-.11,70.93-.19,141.87-.26,212.8-29.67.12-59.34.55-89.02,1.31-.64,62.87-1.13,125.73-1.47,188.6ZM723.44,681.83c53.73-2.19,107.47-3.77,161.2-4.72.48-62.75,1.15-125.5,2-188.25,29.59-.99,59.18-1.64,88.78-1.96.2-53.77.45-107.54.72-161.3-111.75,1.4-223.5,9.7-335.25,24.9-3.07,52.22-5.72,104.45-7.96,156.67,31.67-3.07,63.34-5.75,95.02-8.05-1.91,60.9-3.42,121.8-4.51,182.7Z"],"wm":["M294.68,1042.22C244.63,1040.44 194.59,1038.47 144.55,1036.29L144.55,902.08C121.8,902.01 99.05,901.94 76.3,901.86L76.3,750.92C170.34,746.51 264.41,742.8 358.49,739.8L358.49,901C337.22,901 315.95,900.99 294.68,900.98L294.68,1042.23L294.68,1042.22ZM162.61,1018.5C200.61,1019.91 238.6,1021.22 276.61,1022.43L276.61,881.82C297.88,881.73 319.15,881.65 340.42,881.57L340.42,759.81C258.39,762.16 176.37,764.98 94.36,768.26L94.36,883.74C117.11,883.68 139.86,883.62 162.62,883.57L162.62,1018.5L162.61,1018.5Z"],"tx":-358.11,"ty":517.83,"sx":0.716,"sy":0.7407,"itx":500.15,"ity":-699.11,"isx":1.3966,"isy":1.3501,"block":{"x":606.69,"y":299.66,"w":394.1,"h":408.29}},{"id":"A","mg":["M1419.54,712.39c-133.21-6.93-266.43-10.48-399.64-10.65-.07-134.03-.21-268.05-.41-402.08,127.65.46,255.29,10.39,382.94,29.79,8.4,127.65,14.1,255.29,17.11,382.94ZM1045.44,676.08c115.98.58,231.96,4.03,347.95,10.35-2.74-111.98-7.4-223.95-13.98-335.93-111.75-15.2-223.5-23.5-335.25-24.9.61,116.83,1.04,233.65,1.29,350.48Z","M1232.35,692.18c-8.52-.26-17.05-.5-25.57-.72-.71-62.03-1.71-124.07-3-186.1,8.39.41,16.79.84,25.18,1.29,1.45,61.84,2.58,123.69,3.39,185.53Z"],"wm":["M656.97,1051.57C562.86,1050.05 468.76,1047.82 374.67,1044.88L374.67,739.28C468.75,736.36 562.86,734.14 656.97,732.63L656.97,1051.57ZM392.74,1025.8C474.78,1027.96 556.83,1029.66 638.89,1030.89L638.89,753.31C556.83,754.53 474.78,756.21 392.74,758.37L392.74,1025.81L392.74,1025.8Z","M524.85,1038.93C518.83,1038.8 512.8,1038.67 506.78,1038.53L506.78,892.1L524.85,892.1L524.85,1038.93Z"],"tx":-344.75,"ty":501.07,"sx":0.7057,"sy":0.7728,"itx":488.52,"ity":-648.38,"isx":1.417,"isy":1.294,"block":{"x":1019.49,"y":299.66,"w":400.05,"h":412.73}},{"id":"L","mg":["M1000.38,1126.54c-133.37-.15-266.74-3.34-400.11-9.57-2.7-127.65-2.7-255.3,0-382.94,70.96-3.31,141.91-5.77,212.87-7.36-.61,62.03-.93,124.07-.97,186.1,62.72-.09,125.45-.14,188.17-.14,0,71.3.01,142.61.05,213.91ZM625.43,1093.46c116.43,4.44,232.86,6.87,349.29,7.27-.08-54.12-.13-108.25-.13-162.37-62.72-.02-125.45-.07-188.17-.18-.04-61.84.23-123.69.83-185.53-53.94,1.19-107.88,2.82-161.82,4.87-1.92,111.98-1.92,223.95,0,335.93Z"],"wm":["M953.1,1054.02C858.98,1053.99 764.86,1053.24 670.75,1051.79L670.75,732.41C720.82,731.64 770.89,731.07 820.96,730.7L820.96,881.77C865.01,881.75 909.05,881.74 953.1,881.74L953.1,1054.02ZM688.83,1031.58C770.89,1032.61 852.96,1033.18 935.03,1033.28L935.03,902.48C890.98,902.48 846.94,902.46 802.89,902.44L802.89,751.51C764.87,751.79 726.85,752.16 688.83,752.64L688.83,1031.59L688.83,1031.58Z"],"tx":250.72,"ty":143.14,"sx":0.7021,"sy":0.8086,"itx":-357.1,"ity":-177.02,"isx":1.4243,"isy":1.2367,"block":{"x":598.24,"y":726.67,"w":402.14,"h":399.87}},{"id":"S","mg":["M1420.02,1116.97c-133.37,6.23-266.74,9.42-400.11,9.57.06-134.03.06-268.05,0-402.08,133.37.15,266.74,3.34,400.11,9.57,2.7,127.65,2.7,255.3,0,382.94ZM1045.57,1100.74c116.43-.41,232.86-2.83,349.29-7.27,1.92-111.98,1.92-223.95,0-335.93-116.43-4.44-232.86-6.87-349.29-7.27.18,116.83.18,233.65,0,350.48Z","M1409.03,873.71c-90.64-1.1-181.27-1.83-271.91-2.18-.01-8.54-.03-17.09-.05-25.63,90.6.52,181.2,1.59,271.8,3.21.07,8.2.12,16.4.17,24.59Z","M1289.81,1002.56c-85.66,1.06-171.33,1.63-256.99,1.72,0-8.58,0-17.16,0-25.74,85.7-.06,171.4-.44,257.1-1.16-.03,8.39-.07,16.79-.12,25.18Z"],"wm":["M1249.25,1051.79C1155.14,1053.24 1061.02,1053.98 966.9,1054.02L966.9,730.19C1061.02,730.22 1155.14,730.96 1249.25,732.41L1249.25,1051.79ZM984.98,1033.27C1067.05,1033.17 1149.11,1032.61 1231.17,1031.57L1231.17,752.62C1149.11,751.59 1067.04,751.03 984.98,750.93L984.98,1033.27Z","M1240.21,849.01C1176.54,848.76 1112.88,848.59 1049.2,848.51L1049.2,827.8C1112.87,827.92 1176.54,828.17 1240.21,828.54L1240.21,849.01Z","M1156.54,955.16C1096.34,955.41 1036.14,955.54 975.94,955.56L975.94,934.83C1036.14,934.82 1096.34,934.73 1156.54,934.56L1156.54,955.16Z"],"tx":250.79,"ty":146.72,"sx":0.7021,"sy":0.8054,"itx":-357.2,"ity":-182.17,"isx":1.4243,"isy":1.2416,"block":{"x":1019.91,"y":724.46,"w":402.14,"h":402.08}},{"id":"O","mg":["M1000.8,1550.35c-127.67-.46-255.34-10.37-383-29.74-8.39-127.65-14.08-255.29-17.07-382.94,133.22,6.9,266.44,10.44,399.66,10.6.07,134.03.21,268.05.41,402.08ZM640.84,1499.54c111.77,15.18,223.54,23.46,335.3,24.86-.61-116.83-1.03-233.65-1.28-350.48-115.99-.58-231.98-4.02-347.97-10.31,2.73,111.98,7.38,223.95,13.95,335.93Z","M818.12,1417.7c-8.32-.47-16.65-.98-24.97-1.52-1.37-49.91-2.53-99.82-3.48-149.73,8.46.37,16.91.72,25.37,1.05.84,50.06,1.87,100.13,3.08,150.19Z"],"wm":["M1547.74,1044.06C1453.66,1046.99 1359.55,1049.22 1265.44,1050.75L1265.44,731.89C1359.55,733.42 1453.65,735.66 1547.74,738.61L1547.74,1044.06ZM1283.52,1030.07C1365.58,1028.84 1447.63,1027.15 1529.67,1024.99L1529.67,757.68C1447.63,755.51 1365.58,753.8 1283.52,752.57L1283.52,1030.08L1283.52,1030.07Z","M1415.64,948.78C1409.62,948.83 1403.59,948.89 1397.57,948.94L1397.57,830.48C1403.59,830.53 1409.62,830.59 1415.64,830.65L1415.64,948.78Z"],"tx":841.55,"ty":-147.14,"sx":0.7056,"sy":0.7727,"itx":-1192.67,"ity":190.42,"isx":1.4172,"isy":1.2942,"block":{"x":600.73,"y":1137.67,"w":400.07,"h":412.68}},{"id":"N","mg":["M1402.43,1521.55c-127.65,19.39-255.29,29.32-382.94,29.79.2-134.03.34-268.05.41-402.08,133.21-.17,266.43-3.71,399.64-10.65-3,127.65-8.71,255.3-17.11,382.94ZM1044.15,1525.4c111.75-1.4,223.5-9.7,335.25-24.9,6.58-111.98,11.25-223.95,13.98-335.93-115.98,6.32-231.96,9.77-347.95,10.35-.25,116.83-.68,233.65-1.29,350.48Z","M1159.64,1534.26c-8.19.46-16.38.89-24.57,1.27,1.77-90.23,3.15-180.47,4.13-270.7,8.46-.22,16.92-.45,25.38-.71-1.18,90.05-2.82,180.09-4.94,270.14Z","M1291.21,1407.7c-8.33.69-16.65,1.35-24.98,1.98,2.72-84.05,4.73-168.11,6.03-252.16,8.52-.3,17.05-.62,25.57-.95-1.43,83.71-3.63,167.42-6.62,251.13Z"],"wm":["M1843.71,1033.2C1749.67,1037.63 1655.6,1041.36 1561.52,1044.38L1561.52,739.8C1655.6,742.8 1749.67,746.51 1843.71,750.92L1843.71,1033.2ZM1579.59,1024.36C1661.62,1022 1743.64,1019.16 1825.65,1015.86L1825.65,768.26C1743.65,764.97 1661.63,762.16 1579.59,759.81L1579.59,1024.37L1579.59,1024.36Z","M1664.58,1031.26C1658.56,1031.47 1652.53,1031.68 1646.51,1031.89L1646.51,829.78C1652.53,829.87 1658.56,829.96 1664.58,830.06L1664.58,1031.26Z","M1757.92,941.83C1751.9,941.92 1745.88,942.01 1739.85,942.09L1739.85,755.65C1745.87,755.88 1751.89,756.12 1757.92,756.36L1757.92,941.83Z"],"tx":842.39,"ty":-100.45,"sx":0.7054,"sy":0.738,"itx":-1194.2,"ity":136.11,"isx":1.4176,"isy":1.355,"block":{"x":1019.49,"y":1138.61,"w":400.05,"h":412.73}}],"wordmark":{"x":960.0,"y":892.11,"w":1767.41,"h":323.83},"monogram":{"x":1010.14,"y":925.5,"w":823.8,"h":1251.68}};

const NS = "http://www.w3.org/2000/svg";
const FILL = "#00a863";

/* intro — fast & rigid */
const DROP_STAGGER = 90, DROP_DUR = 380, LOCK_DUR = 200, FALL_H = 1050;
const SPAWN_FADE = 90;
const HOLD = 1300, UNSTACK_DUR = 700;
const DROP_RANK = [4, 5, 2, 3, 0, 1]; // O N L S T A — bottom-up build
const LAST_LAND = 5 * DROP_STAGGER + DROP_DUR;
const INTRO_END = LAST_LAND + HOLD + UNSTACK_DUR;
const START_W = [0, 0.1, 0.2, 0.3, 0.4, 0.5], WINDOW = 0.5;

/* dock — threshold one-shot (not scroll-scrubbed) */
const STACK_DUR = 700;
const EXPAND_DUR = 750;
/** Wordmark top at/above this → fire stack to monogram (px from viewport top) */
const stackLine = () => 320;
/** Wordmark top below this again → fire expand (hysteresis) */
const expandLine = () => 480;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const expLerp = (a, b, t) => a * Math.pow(b / a, t);
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rigid = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

function ensureDom() {
  let btn = document.getElementById("logoBtn");
  if (!btn) {
    btn = document.createElement("button");
    btn.className = "talson-btn";
    btn.id = "logoBtn";
    btn.type = "button";
    btn.setAttribute("aria-label", "TALSON — back to top");
    btn.title = "Back to top";
    btn.innerHTML =
      '<div class="talson-hover"><svg id="logoSvg" viewBox="0 0 1920 1920" width="100%" height="100%" aria-hidden="true"></svg></div>';
    document.body.prepend(btn);
  }
  let svg = document.getElementById("logoSvg");
  if (!svg) {
    const hover = btn.querySelector(".talson-hover") || btn;
    svg = document.createElementNS(NS, "svg");
    svg.id = "logoSvg";
    svg.setAttribute("viewBox", "0 0 1920 1920");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("aria-hidden", "true");
    hover.appendChild(svg);
  }
  return { btn, svg };
}

function buildLetters(svg) {
  const letterEls = [];
  const mgEls = [];
  const wmEls = [];

  DATA.letters.forEach((L) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "talson-letter");
    g.style.opacity = "0";

    const mk = (paths, art, hidden) => {
      const sub = document.createElementNS(NS, "g");
      sub.setAttribute("data-art", art);
      if (hidden) sub.setAttribute("opacity", "0");
      paths.forEach((d) => {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", d);
        p.setAttribute("fill", FILL);
        p.setAttribute("fill-rule", "nonzero");
        sub.appendChild(p);
      });
      g.appendChild(sub);
      return sub;
    };

    mgEls.push(mk(L.mg, "monogram", false));
    const wmSub = mk(L.wm, "wordmark", true);
    wmSub.setAttribute(
      "transform",
      `translate(${L.itx}, ${L.ity}) scale(${L.isx}, ${L.isy})`
    );
    wmEls.push(wmSub);
    svg.appendChild(g);
    letterEls.push(g);
  });

  return { letterEls, mgEls, wmEls };
}

/** Live layout metrics — hero tracks the slot as the page scrolls. */
function measureLayout() {
  const vw = innerWidth;
  const vh = innerHeight;
  const mobile = vw < 720;

  const monoHLoader = Math.min(
    vh * 0.55,
    vw * 0.78 * (DATA.monogram.h / DATA.monogram.w)
  );
  const bandW = mobile ? vw * 0.9 : Math.min(vw * 0.68, 980);
  // Larger docked monogram
  const monoW = mobile ? 56 : 76;
  const monoH = monoW * (DATA.monogram.h / DATA.monogram.w);
  const padX = mobile ? 14 : 24;
  const padY = mobile ? 12 : 18;

  const slot = document.querySelector(".hero-logo-slot");
  let heroAx = vw / 2;
  let heroAy = vh * (mobile ? 0.34 : 0.32);
  let slotTop = heroAy - 40;

  if (slot) {
    const r = slot.getBoundingClientRect();
    if (r.width > 0 || r.height > 0) {
      heroAx = r.left + r.width / 2;
      heroAy = r.top + r.height * 0.52;
      slotTop = r.top;
    }
  }

  return {
    loader: {
      ax: vw / 2,
      ay: vh * 0.4,
      size: monoHLoader * (1920 / DATA.monogram.h),
    },
    hero: {
      ax: heroAx,
      ay: heroAy,
      size: bandW * (1920 / DATA.wordmark.w),
      slotTop,
    },
    header: {
      ax: padX + monoW / 2,
      ay: padY + monoH / 2,
      size: monoW * (1920 / DATA.monogram.w),
      padY,
      monoH,
    },
  };
}

function initTalsonLogo() {
  const { btn, svg } = ensureDom();
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const { letterEls, mgEls, wmEls } = buildLetters(svg);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const historyTraversal = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  const skipIntro = reduced || Boolean(location.hash) || historyTraversal;
  if (!skipIntro) scrollTo(0, 0);

  const introLocked = !skipIntro;
  let unlockIntro = null;
  let scrollBlocked = false;

  if (introLocked) {
    document.documentElement.classList.add("logo-intro");
    document.body.classList.add("logo-intro");
    scrollBlocked = true;

    const blockWheel = (e) => {
      if (scrollBlocked) e.preventDefault();
    };
    const blockTouch = (e) => {
      if (scrollBlocked) e.preventDefault();
    };
    const blockKey = (e) => {
      if (!scrollBlocked) return;
      const keys = [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        " ",
      ];
      if (keys.includes(e.key)) e.preventDefault();
    };
    const pinScroll = () => {
      if (scrollBlocked && scrollY !== 0) scrollTo(0, 0);
    };

    const wheelOpts = { passive: false };
    addEventListener("wheel", blockWheel, wheelOpts);
    addEventListener("touchmove", blockTouch, wheelOpts);
    addEventListener("keydown", blockKey, wheelOpts);
    addEventListener("scroll", pinScroll, { passive: true });

    unlockIntro = () => {
      scrollBlocked = false;
      document.documentElement.classList.remove("logo-intro");
      document.body.classList.remove("logo-intro");
      removeEventListener("wheel", blockWheel, wheelOpts);
      removeEventListener("touchmove", blockTouch, wheelOpts);
      removeEventListener("keydown", blockKey, wheelOpts);
      removeEventListener("scroll", pinScroll);
    };
  }

  let introStart = performance.now() + (reduced ? 0 : 250);
  const introEndAt = () => introStart + INTRO_END;
  let lockTime = [-1, -1, -1, -1, -1, -1];
  let prevW = [0, 0, 0, 0, 0, 0];
  let readyFired = false;
  let scrollW = 0;
  let needsInitialDock = skipIntro;
  let stacked = false;
  let tween = null; // { from, to, start, dur } while a one-shot dock plays
  let prevScrollW = 0;

  btn.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: "smooth" });
  });

  function markReady(now) {
    if (readyFired) return;
    if (!skipIntro && now <= introEndAt()) return;
    readyFired = true;
    if (unlockIntro) unlockIntro();
    document.documentElement.classList.remove("logo-intro");
    document.body.classList.remove("logo-intro");
    document.body.classList.add("logo-ready");
    document.documentElement.classList.add("logo-ready");
    document.dispatchEvent(new CustomEvent("talson-logo-ready"));
  }

  function frame(now) {
    const t = now - introStart;
    const layout = measureLayout();

    const introWG = skipIntro
      ? 1
      : rigid(clamp01((t - (LAST_LAND + HOLD)) / UNSTACK_DUR));
    const introDone = introWG >= 0.999;

    // Threshold dock: wordmark tracks the slot until a line is crossed, then a
    // timed one-shot plays fully to monogram (or back). No mid-state resting.
    if (introDone) {
      const wmHalfH = (layout.hero.size * DATA.wordmark.h) / 1920 / 2;
      const wordmarkTop = layout.hero.ay - wmHalfH;

      if (reduced || needsInitialDock) {
        needsInitialDock = false;
        scrollW = wordmarkTop <= stackLine() ? 1 : 0;
        stacked = scrollW === 1;
        tween = null;
      } else if (tween === null) {
        if (!stacked && wordmarkTop <= stackLine()) {
          stacked = true;
          tween = { from: scrollW, to: 1, start: now, dur: STACK_DUR };
        } else if (stacked && wordmarkTop >= expandLine()) {
          stacked = false;
          tween = { from: scrollW, to: 0, start: now, dur: EXPAND_DUR };
        }
      }

      if (tween) {
        const u = clamp01((now - tween.start) / tween.dur);
        scrollW = lerp(tween.from, tween.to, rigid(u));
        if (u >= 1) {
          scrollW = tween.to;
          tween = null;
        }
      }
    }

    const wTotal = clamp01(introWG - scrollW);

    const q = introWG;
    const g = rigid(clamp01(scrollW));
    const A0 = layout.loader;
    const A1 = layout.hero;
    const A2 = layout.header;

    // Intro: loader → hero slot. After: hero (scrolling) → header monogram.
    const mid = {
      ax: lerp(A0.ax, A1.ax, q),
      ay: lerp(A0.ay, A1.ay, q),
      size: expLerp(A0.size, A1.size, q),
    };
    const A = {
      ax: lerp(mid.ax, A2.ax, g),
      ay: lerp(mid.ay, A2.ay, g),
      size: expLerp(mid.size, A2.size, g),
    };

    const cc = rigid(wTotal);
    const cx = lerp(DATA.monogram.x, DATA.wordmark.x, cc);
    const cy = lerp(DATA.monogram.y, DATA.wordmark.y, cc);
    const s = A.size / 1920;

    btn.style.width = btn.style.height = A.size + "px";
    btn.style.transform = `translate3d(${A.ax - cx * s}px, ${A.ay - cy * s}px, 0)`;

    const home = wTotal < 0.4;
    btn.style.pointerEvents = home ? "auto" : "none";
    btn.tabIndex = home ? 0 : -1;
    btn.setAttribute("aria-hidden", home ? "false" : "true");
    btn.classList.toggle("is-home", home);

    DATA.letters.forEach((L, i) => {
      const el = letterEls[i];
      const mg = mgEls[i];
      const wm = wmEls[i];

      const wLin = clamp01((wTotal - START_W[i]) / WINDOW);
      const w = rigid(wLin);

      if (!reduced) {
        const land = DROP_RANK[i] * DROP_STAGGER + DROP_DUR;
        if (lockTime[i] < 0 && t >= land && introWG <= 0.001)
          lockTime[i] = introStart + land;
        // Restack lock flash when letters arrive back at monogram
        if (
          lockTime[i] < 0 &&
          prevW[i] > 0.005 &&
          w <= 0.005 &&
          scrollW > 0.02 &&
          prevScrollW <= scrollW
        )
          lockTime[i] = now;
        if (lockTime[i] >= 0 && w > 0.5 && now - lockTime[i] > LOCK_DUR)
          lockTime[i] = -1;
      }
      prevW[i] = w;

      let tf = `translate(${L.tx * w}px, ${L.ty * w}px) scale(${1 + (L.sx - 1) * w}, ${1 + (L.sy - 1) * w})`;

      if (!reduced && introWG <= 0.001 && t < LAST_LAND + LOCK_DUR) {
        const ds = DROP_RANK[i] * DROP_STAGGER;
        if (t < ds) tf += ` translate(0, -${FALL_H}px)`;
        else {
          const xf = clamp01((t - ds) / DROP_DUR);
          if (xf < 1) tf += ` translate(0, ${-FALL_H * (1 - xf * xf)}px)`;
        }
      }

      let filter = "";
      if (!reduced && lockTime[i] >= 0) {
        const x = (now - lockTime[i]) / LOCK_DUR;
        if (x >= 0 && x < 1)
          filter = `brightness(${(1 + 0.7 * Math.exp(-5 * x)).toFixed(3)})`;
      }

      let op = 1;
      if (!reduced && introWG <= 0.001 && t < LAST_LAND + LOCK_DUR) {
        const ds = DROP_RANK[i] * DROP_STAGGER;
        op = t < ds ? 0 : Math.min(1, (t - ds) / SPAWN_FADE);
      }
      el.style.opacity = op.toFixed(3);
      el.style.transform = tf;
      el.style.filter = filter;

      const fade = smoothstep(0.44, 0.56, clamp01(w));
      mg.setAttribute("opacity", (1 - fade).toFixed(3));
      wm.setAttribute("opacity", fade.toFixed(3));
    });

    prevScrollW = scrollW;
    markReady(now);
    requestAnimationFrame(frame);
  }

  if (skipIntro) markReady(performance.now());
  requestAnimationFrame(frame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTalsonLogo, { once: true });
} else {
  initTalsonLogo();
}
