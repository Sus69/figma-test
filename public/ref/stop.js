/* ============================================================
   The signature writes itself, then its full stop does the rest.
   One path. One scroll timeline. No second page, no second clock.
   ============================================================ */
(() => {
  "use strict";

  const stage = document.getElementById("stop-stage");
  const section = document.getElementById("full-stop");
  const line = document.getElementById("stop-title");
  const signature = document.getElementById("signature");
  const stopDot = document.getElementById("signature-stop");
  const figure = document.getElementById("stop-figure");
  const body = document.getElementById("stop-body");
  const hint = document.getElementById("stop-hint");
  const head = stage ? stage.querySelector(".stop-stage__head") : null;
  const phaseIndexEl = document.getElementById("stop-phase-index");
  const phaseNameEl = document.getElementById("stop-phase-name");

  if (!stage || !section || !line || !signature || !stopDot || !figure || !body) {
    return;
  }

  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (from, to, amount) => from + (to - from) * amount;
  const smooth = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const round2 = (value) => {
    const rounded = Math.round(value * 100) / 100;
    return Object.is(rounded, -0) ? 0 : rounded;
  };
  const round3 = (value) => Math.round(value * 1000) / 1000;

  /* The artwork, in the signature own user units. The ink ends at
     x 6510 and stands on a baseline at y 153, so the full stop is
     set just past that edge, seated on the same baseline. */
  const VIEW = { x: -27, y: -782, w: 6565, h: 1036 };
  const INK_TOP = -754;
  /* The writing stands on this baseline. With INK_TOP it is what the
     ink is centred on in the frame. */
  const INK_BOTTOM = -2;
  /* The artwork seated the mark on y 153, but the letters stand on y -2,
     which left the full stop hanging below the writing. It now sits on the
     same line: bottom at -2, centre at -48. */
  const FULL_STOP = { cx: 6628, cy: -48, r: 46 };

  /* The ink bands were timed in milliseconds. Scroll now drives that
     clock, and a light chase keeps a flick from reading as a cut. */
  const REVEAL_MS = 3600;
  const REVEAL_LAG = 0.32;

  /* How much of the surface motion is still alive on the last frame. */
  const WAVE_TAIL = 0.3;

  /* Two acts, one timeline: the writing, then the punctuation.
     The drop physics keep their original proportions inside act two. */
  const T = {
    inscribed: 0.44,
    detach: 0.5,
    centre: 0.6,
    fall: 0.63,
    impact: 0.732,
    compress: 0.75,
    morph: 0.773,
    spread: 0.827,
    rise: 0.93,
    filled: 0.995,
  };

  const PHASES = [
    { at: 0, index: "01", name: "Ink" },
    { at: T.inscribed, index: "02", name: "Inscribed" },
    { at: T.detach, index: "03", name: "Detached" },
    { at: T.centre, index: "04", name: "Centred" },
    { at: T.fall, index: "05", name: "Falling" },
    { at: T.impact, index: "06", name: "Impact" },
    { at: T.morph, index: "07", name: "Morph" },
    { at: T.spread, index: "08", name: "Spread" },
    { at: 0.9, index: "09", name: "Rising" },
    { at: 0.985, index: "10", name: "Filled" },
  ];

  const bands = Array.from(signature.querySelectorAll(".ink-band, .ink-final")).map((el) => {
    const start = parseFloat(el.style.getPropertyValue("--delay")) || parseFloat(el.dataset.delay) || 0;
    const fade = parseFloat(el.style.getPropertyValue("--fade")) || parseFloat(el.dataset.fade) || 60;
    return { el, start, fade, opacity: -1 };
  });

  const state = {
    ready: false,
    reduced: reduceQuery.matches,
    W: 0,
    H: 0,
    lineY: 0,
    dotStartX: 0,
    dotCy: 0,
    dotR: 10,
    dotOpacity: -1,
    tone: null,
    panEnd: 0,
    lockTravel: 1,
    reveal01: 0,
    impactY: 0,
    poolH: 10,
    surfaceTop: 0,
    fillTop: 0,
    headBottom: 0,
    bottomY: 0,
    maxAmp: 8,
    wtImpact: 20,
    wbImpact: 28,
    wavePhase: 0,
    reveal: { display: 0, target: 0 },
    p: 0,
    dirty: true,
  };

  let activated = false;
  let raf = 0;
  let lastFrame = 0;
  let sectionTop = 0;
  let scrollSpan = 1;
  let needsRead = true;
  let visible = false;
  let resizeFrame = 0;
  let fontFrame = 0;
  let lastD = "";
  let lastTransform = "";
  let lastPhase = -1;
  let hintHidden = false;

  /* ------------------------------------------------------------
     Scroll progress
     ------------------------------------------------------------ */
  function readProgress() {
    if (state.reduced) {
      state.p = 0;
      state.dirty = true;
      return;
    }
    const y = window.pageYOffset || window.scrollY || 0;
    const next = clamp((y - sectionTop) / scrollSpan, 0, 1);
    if (next !== state.p) {
      state.p = next;
      state.dirty = true;
    }
  }

  function onScroll() {
    needsRead = true;
    if (!state.reduced && visible && !raf) {
      start();
    }
  }

  function start() {
    if (state.reduced || raf) return;
    lastFrame = 0;
    needsRead = true;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  /* ------------------------------------------------------------
     Act one — the ink
     ------------------------------------------------------------ */
  function paintReveal(time) {
    for (let i = 0; i < bands.length; i += 1) {
      const band = bands[i];
      let opacity;
      if (time <= band.start) {
        opacity = 0;
      } else if (time >= band.start + band.fade) {
        opacity = 1;
      } else {
        opacity = easeOutCubic((time - band.start) / band.fade);
      }
      const rounded = round3(opacity);
      if (rounded !== band.opacity) {
        band.opacity = rounded;
        band.el.style.opacity = String(rounded);
      }
    }

    /* The stop is the last mark placed: it arrives with the final band,
       then leaves the name behind at the detach. */
    const placed = state.p >= T.detach ? 0 : smooth((time - 3400) / 200);
    const roundedDot = round3(placed);
    if (roundedDot !== state.dotOpacity) {
      state.dotOpacity = roundedDot;
      stopDot.style.opacity = String(roundedDot);
    }
  }

  function resetInk() {
    for (let i = 0; i < bands.length; i += 1) {
      bands[i].el.style.opacity = "";
      bands[i].opacity = -1;
    }
    stopDot.style.opacity = "";
    state.dotOpacity = -1;
    state.reveal.display = 0;
    state.reveal.target = 0;
  }

  function frame(now) {
    raf = window.requestAnimationFrame(frame);
    const delta = lastFrame ? Math.min(0.064, (now - lastFrame) / 1000) : 0;
    lastFrame = now;

    if (needsRead) {
      readProgress();
      needsRead = false;
    }

    if (state.reduced) return;

    /* The ink clock chases the scroll position instead of running itself. */
    const reveal = state.reveal;
    reveal.target = clamp(state.p / T.inscribed, 0, 1) * REVEAL_MS;
    if (reveal.display !== reveal.target) {
      reveal.display += (reveal.target - reveal.display) * REVEAL_LAG;
      if (Math.abs(reveal.target - reveal.display) < 0.4) reveal.display = reveal.target;
    }
    paintReveal(reveal.display);

    /* The pan is the same clock as the ink, so the camera and the pen are
       never out of step. */
    const reveal01 = clamp(reveal.display / REVEAL_MS, 0, 1);
    if (reveal01 !== state.reveal01) {
      state.reveal01 = reveal01;
      state.dirty = true;
    }

    /* The only ambient component: the surface keeps moving while the
       liquid is present. Its level stays mapped to scroll. */
    if (state.p > T.impact) {
      state.wavePhase += delta * 1.2;
      state.dirty = true;
    }

    if (state.dirty) {
      render(state.p, state.wavePhase);
      state.dirty = false;
    }
  }

  /* ------------------------------------------------------------
     Measurement
     ------------------------------------------------------------ */
  function measure() {
    const stageRect = stage.getBoundingClientRect();
    const W = Math.max(1, stageRect.width);
    const H = Math.max(1, stageRect.height);
    state.W = W;
    state.H = H;

    figure.setAttribute("viewBox", "0 0 " + W.toFixed(2) + " " + H.toFixed(2));
    figure.setAttribute("width", W.toFixed(2));
    figure.setAttribute("height", H.toFixed(2));
    figure.setAttribute("preserveAspectRatio", "none");

    line.style.transform = "translate3d(0px, 0px, 0)";
    void line.offsetWidth;

    const sigRect = signature.getBoundingClientRect();
    const scale = sigRect.width / VIEW.w;
    const originX = sigRect.left - stageRect.left;
    const originY = sigRect.top - stageRect.top;
    const toX = (ux) => originX + (ux - VIEW.x) * scale;
    const toY = (uy) => originY + (uy - VIEW.y) * scale;

    /* Centre the ink in the frame: the middle of the drawn writing sits on
       the middle of the stage. Falls back to the baseline if the path is not
       measurable. */
    let inkMid = (toY(INK_TOP) + toY(INK_BOTTOM)) / 2;
    const inkEl = signature.querySelector(".signature__ink");
    if (inkEl && inkEl.getBBox) {
      const inkBox = inkEl.getBBox();
      inkMid = (toY(inkBox.y) + toY(inkBox.y + inkBox.height)) / 2;
    }
    state.lineY = H / 2 - inkMid;
    state.dotStartX = toX(FULL_STOP.cx);
    state.dotCy = toY(FULL_STOP.cy) + state.lineY;
    state.dotR = FULL_STOP.r * scale;
    state.headBottom = head ? head.getBoundingClientRect().bottom - stageRect.top : 0;

    /* The pan: act one carries the name until its full stop stands at the
       right margin, act two nudges it the rest of the way to the centre. */
    const stopRestX = W - originX - state.dotR;
    state.panEnd = stopRestX - state.dotStartX;
    state.lockTravel = Math.max(1, stopRestX - W / 2);

    /* The floor is the bottom edge of the stage. The dot lands on it
       rather than stopping in mid-air; the pool then spreads along it. */
    state.impactY = H - 2;

    state.poolH = Math.max(state.dotR * 2 * 0.36, 7);
    state.surfaceTop = state.impactY - state.poolH;
    state.bottomY = H + 80;
    /* The surface is allowed to be violent: the crests and troughs are
       what tell the eye this is liquid and not a rectangle. */
    state.maxAmp = clamp(H * 0.075, 26, 84);

    /* Finish completely above the frame: even the deepest trough at the
       settled amplitude must clear y=0, or a dark slit shows under the
       header on the last frame. */
    state.fillTop = -(state.maxAmp * 1.9 * WAVE_TAIL) - 8;

    state.wtImpact = state.dotR * 2.1;
    state.wbImpact = state.dotR * 2.75;

    const sectionRect = section.getBoundingClientRect();
    sectionTop = sectionRect.top + (window.pageYOffset || window.scrollY || 0);
    const hold = Math.min(H * 0.3, 260);
    scrollSpan = Math.max(1, section.offsetHeight - H - hold);

    lastD = "";
    lastTransform = "";
  }

  /* ------------------------------------------------------------
     Geometry — one continuous path
     ------------------------------------------------------------ */

  /* Rounded trapezoid built from four vertices. A square whose corner
     radius equals half its side resolves exactly into a circle, so the
     fall, the impact and the pool are parameter changes, not swaps. */
  function roundedPolygon(points, radius) {
    const count = points.length;
    const corners = [];

    for (let i = 0; i < count; i += 1) {
      const v = points[i];
      const p = points[(i - 1 + count) % count];
      const n = points[(i + 1) % count];

      const v1x = p.x - v.x;
      const v1y = p.y - v.y;
      const v2x = n.x - v.x;
      const v2y = n.y - v.y;
      const l1 = Math.hypot(v1x, v1y) || 1e-6;
      const l2 = Math.hypot(v2x, v2y) || 1e-6;
      const u1x = v1x / l1;
      const u1y = v1y / l1;
      const u2x = v2x / l2;
      const u2y = v2y / l2;

      const angle = Math.acos(clamp(u1x * u2x + u1y * u2y, -1, 1));
      if (angle < 0.001 || angle > Math.PI - 0.001) {
        corners.push({
          ax: v.x,
          ay: v.y,
          bx: v.x,
          by: v.y,
          r: 0,
        });
        continue;
      }

      let tangent = radius / Math.tan(angle / 2);
      tangent = Math.min(tangent, l1 / 2, l2 / 2);
      tangent = Math.max(0, tangent);
      const effectiveRadius = tangent * Math.tan(angle / 2);

      const ax = v.x + u1x * tangent;
      const ay = v.y + u1y * tangent;
      const bx = v.x + u2x * tangent;
      const by = v.y + u2y * tangent;

      corners.push({
        ax,
        ay,
        bx,
        by,
        r: effectiveRadius,
      });
    }

    let d =
      "M " +
      round2(corners[0].ax) +
      " " +
      round2(corners[0].ay);

    for (let i = 0; i < count; i += 1) {
      const corner = corners[i];
      if (corner.r > 0.01) {
        d +=
          " A " +
          round2(corner.r) +
          " " +
          round2(corner.r) +
          " 0 0 1 " +
          round2(corner.bx) +
          " " +
          round2(corner.by);
      } else {
        d += " L " + round2(corner.bx) + " " + round2(corner.by);
      }
      const next = corners[(i + 1) % count];
      d += " L " + round2(next.ax) + " " + round2(next.ay);
    }

    return d + " Z";
  }

  /* Three rolling harmonics, one crest that walks the width, and a lean:
     the surface has to keep changing shape while it climbs, otherwise a
     rising level just reads as a rectangle with a straight top. */
  function waveAt(x, halfWidth, amplitude, phase, tilt) {
    if (amplitude <= 0.001) return 0;

    const t = x / halfWidth;
    const a = Math.abs(t);
    const k1 = (Math.PI * 2) / (halfWidth * 1.18);
    const k2 = (Math.PI * 2) / (halfWidth * 0.54);
    const k3 = (Math.PI * 2) / (halfWidth * 0.28);

    let y =
      0.62 * Math.sin(k1 * x + phase) +
      0.26 * Math.sin(k2 * x - phase * 0.71 + 1.9) +
      0.13 * Math.sin(k3 * x + phase * 1.37 + 0.4);

    /* A single crest that travels across the frame. */
    const crest =
      0.62 *
      Math.sin(phase * 0.43) *
      Math.exp(-Math.pow((t - 0.62 * Math.sin(phase * 0.31)) * 2.3, 2));

    /* The ends are thrown up as the pool pushes outward. */
    const lip = 0.48 * a * a * a * a * Math.sin(phase * 1.08 + a * 3.2);

    y += crest + lip + tilt * t;

    return amplitude * y;
  }

  function liquidPath(halfWidth, bottom, amplitude, phase, tilt) {
    const segments = 40;
    const points = [];
    for (let i = 0; i <= segments; i += 1) {
      const x = -halfWidth + (2 * halfWidth * i) / segments;
      points.push({ x, y: waveAt(x, halfWidth, amplitude, phase, tilt) });
    }

    let d = "M " + round2(points[0].x) + " " + round2(points[0].y);
    for (let i = 0; i < segments; i += 1) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(segments, i + 2)];

      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;

      d +=
        " C " +
        round2(c1x) +
        " " +
        round2(c1y) +
        " " +
        round2(c2x) +
        " " +
        round2(c2y) +
        " " +
        round2(p2.x) +
        " " +
        round2(p2.y);
    }

    d +=
      " L " +
      round2(halfWidth) +
      " " +
      round2(bottom) +
      " L " +
      round2(-halfWidth) +
      " " +
      round2(bottom) +
      " Z";
    return d;
  }

  /* ------------------------------------------------------------
     Render
     ------------------------------------------------------------ */
  function updatePhase(p) {
    let index = 0;
    for (let i = 0; i < PHASES.length; i += 1) {
      if (p >= PHASES[i].at) index = i;
    }
    if (index === lastPhase) return;
    lastPhase = index;
    if (phaseIndexEl) phaseIndexEl.textContent = PHASES[index].index;
    if (phaseNameEl) phaseNameEl.textContent = PHASES[index].name;
  }

  function render(p, wavePhase) {
    if (!state.ready) return;

    /* Reduced motion: no timeline. The stylesheet fits the name to the
       frame and the mark stays where it was set. */
    if (state.reduced) {
      if (line.style.transform) line.style.transform = "";
      if (lastD !== "") {
        body.setAttribute("d", "");
        lastD = "";
      }
      if (lastTransform !== "translate(0 0)") {
        body.setAttribute("transform", "translate(0 0)");
        lastTransform = "translate(0 0)";
      }
      stage.classList.remove("is-blood", "is-submerged");
      updatePhase(0);
      return;
    }

    const W = state.W;
    const H = state.H;
    const r0 = state.dotR;
    const diameter = r0 * 2;
    const detached = p >= T.detach;

    stage.classList.toggle("is-blood", detached);
    updatePhase(p);

    const hideHint = p > 0.025;
    if (hint && hideHint !== hintHidden) {
      hintHidden = hideHint;
      if (hideHint) hint.setAttribute("hidden", "");
      else hint.removeAttribute("hidden");
    }

    /* Act one: the name runs left under the pen, so the writing stays in
       frame. Act two: it nudges the stop to the centre, then keeps going
       and leaves the stop standing on its own. */
    const travel = clamp((p - T.detach) / (T.centre - T.detach), 0, 3.4);
    const lineX = state.panEnd * state.reveal01 - state.lockTravel * travel;
    line.style.transform =
      "translate3d(" + round2(lineX) + "px, " + round2(state.lineY) + "px, 0)";

    if (!detached) {
      /* Still punctuation: the ink carries it and the figure stays empty. */
      if (lastD !== "") {
        body.setAttribute("d", "");
        lastD = "";
      }
      if (lastTransform !== "translate(0 0)") {
        body.setAttribute("transform", "translate(0 0)");
        lastTransform = "translate(0 0)";
      }
      stage.classList.remove("is-submerged");
      return;
    }

    const dotX = p < T.centre ? state.dotStartX + lineX : W / 2;

    /* It stays white for most of the delivery and only takes the colour as
       it closes on the centre line. */
    const blood = smooth(clamp((travel - 0.7) / 0.3, 0, 1));
    const tone = blood > 0.995
      ? ""
      : "rgb(" + Math.round(255 - 78 * blood) +
        " " + Math.round(255 - 240 * blood) +
        " " + Math.round(255 - 240 * blood) + ")";
    if (tone !== state.tone) {
      state.tone = tone;
      body.style.fill = tone;
    }

    let cx = dotX;
    let top = state.dotCy - r0;
    let height = diameter;
    let topWidth = r0;
    let bottomWidth = r0;
    let corner = r0;
    let isLiquid = false;
    let submerged = false;
    let surfaceY = 0;
    let pathData = "";

    if (p < T.fall) {
      /* 03–05: detached, travelling, suspended at the centre. */
      corner = r0;
    } else if (p < T.impact) {
      /* 06: gravity, with a volume-preserving stretch that recovers
         before the surface is reached. */
      const t = clamp((p - T.fall) / (T.impact - T.fall), 0, 1);
      const fallEase = Math.pow(t, 2.25);
      const endCentre = state.impactY - r0;
      const centre = lerp(state.dotCy, endCentre, fallEase);

      const stretchAmount =
        t < 0.55 ? smooth(t / 0.55) : 1 - smooth((t - 0.55) / 0.45);
      const stretch = 1 + 0.1 * stretchAmount;
      const narrow = r0 / Math.sqrt(stretch);

      height = diameter * stretch;
      topWidth = narrow;
      bottomWidth = narrow;
      corner = narrow;
      top = centre - height / 2;
      cx = W / 2;
    } else if (p < T.compress) {
      /* 06: the same circle compresses, its bottom pinned to impact. */
      const t = clamp((p - T.impact) / (T.compress - T.impact), 0, 1);
      const e = 1 - Math.pow(1 - t, 3);

      height = lerp(diameter, state.poolH, e);
      topWidth = lerp(r0, state.wtImpact, e);
      bottomWidth = lerp(r0, state.wbImpact, e);
      corner = lerp(r0, state.poolH * 0.5, e);
      top = state.impactY - height;
      cx = W / 2;
    } else if (p < T.morph) {
      /* 07: settle into the rounded trapezoid. */
      const t = smooth((p - T.compress) / (T.morph - T.compress));
      height = state.poolH * (1 - 0.05 * Math.sin(Math.PI * t));
      topWidth = lerp(state.wtImpact, state.wtImpact * 1.08, t);
      bottomWidth = lerp(state.wbImpact, state.wbImpact * 1.18, t);
      corner = state.poolH * 0.5 * (1 - 0.08 * t);
      top = state.impactY - height;
      cx = W / 2;
    } else if (p < T.spread) {
      /* 08: the pool expands sideways and down to the frame edge. */
      const t = easeOutCubic((p - T.morph) / (T.spread - T.morph));
      top = state.surfaceTop;
      height = lerp(state.poolH, state.bottomY - state.surfaceTop, t);
      topWidth = lerp(state.wtImpact * 1.08, W / 2 + 140, t);
      bottomWidth = lerp(state.wbImpact * 1.18, W / 2 + 170, t);
      corner = lerp(state.poolH * 0.46, state.poolH * 0.24, t);
      cx = W / 2;
    } else {
      /* 09–10: one continuous liquid body, clipped by the frame.
         Its level is scroll-mapped; its surface phase is ambient. */
      isLiquid = true;
      const rise = smooth((p - T.spread) / (T.rise - T.spread));
      surfaceY = lerp(state.surfaceTop, state.fillTop, rise);
      if (p > T.rise) {
        const settle = smooth((p - T.rise) / (1 - T.rise));
        surfaceY = lerp(state.fillTop, state.fillTop - H * 0.008, settle);
      }

      /* Scroll sweeps the phase as well as the level, so the water moves
         under the viewer instead of politely holding still while it rises. */
      const phase = wavePhase + p * 46;

      /* Rough on the way up, calm enough on the last frame that the frame
         reads as filled. */
      const waveIn = smooth((p - T.spread) / 0.055);
      const calm =
        1 - (1 - WAVE_TAIL) * smooth((p - 0.962) / (T.filled - 0.962));
      const amplitude = state.maxAmp * waveIn * calm;
      const tilt = 0.5 * Math.sin(phase * 0.29);

      const halfWidth = W / 2 + 170;
      const bottom = state.bottomY - surfaceY;
      pathData = liquidPath(halfWidth, bottom, amplitude, phase, tilt);
      cx = W / 2;
      top = surfaceY;
      submerged = surfaceY < state.headBottom + 8;
    }

    if (!isLiquid) {
      const points = [
        { x: topWidth, y: 0 },
        { x: bottomWidth, y: height },
        { x: -bottomWidth, y: height },
        { x: -topWidth, y: 0 },
      ];
      pathData = roundedPolygon(points, corner);
    }

    const transform = "translate(" + round2(cx) + " " + round2(top) + ")";
    if (pathData !== lastD) {
      body.setAttribute("d", pathData);
      lastD = pathData;
    }
    if (transform !== lastTransform) {
      body.setAttribute("transform", transform);
      lastTransform = transform;
    }

    stage.classList.toggle("is-submerged", submerged);
  }

  /* ------------------------------------------------------------
     Lifecycle
     ------------------------------------------------------------ */
  function scheduleMeasure() {
    if (!activated || resizeFrame) return;
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      measure();
      if (state.reduced) state.p = 0;
      else readProgress();
      state.dirty = true;
      render(state.p, state.wavePhase);
    });
  }

  function activate() {
    if (activated) return;
    activated = true;

    /* The enhanced size has to be in the stylesheet before measuring. */
    root.classList.remove("is-static");
    root.classList.add("is-enhanced");
    measure();
    state.ready = true;
    readProgress();

    /* Paint the first frame of ink before the reveal class lands, so the
       signature never flashes complete on a cold load. */
    if (!state.reduced) {
      state.reveal.display = clamp(state.p / T.inscribed, 0, 1) * REVEAL_MS;
      state.reveal.target = state.reveal.display;
      paintReveal(state.reveal.display);
    }
    render(state.p, state.wavePhase);
    root.classList.add("is-reveal");

    if (!state.reduced) {
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            if (visible && !state.reduced) start();
            else stop();
          },
          { rootMargin: "10% 0px", threshold: 0 }
        );
        io.observe(section);
      }
      visible = true;
      start();
    }
  }

  function onReducedChange() {
    state.reduced = reduceQuery.matches;
    state.wavePhase = 0;
    if (state.reduced) {
      stop();
      resetInk();
      state.p = 0;
      state.dirty = true;
      render(0, 0);
      scheduleMeasure();
    } else {
      visible = true;
      scheduleMeasure();
      start();
    }
  }

  /* Fonts: measure only after they are available, but never leave the
     composition hidden if loading stalls. */
  const fontsReady =
    document.fonts && document.fonts.ready
      ? document.fonts.ready
      : Promise.resolve();

  fontsReady
    .then(() => {
      activate();
      scheduleMeasure();
    })
    .catch(() => {
      activate();
    });

  window.setTimeout(activate, 1200);

  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", () => {
      if (!fontFrame) {
        fontFrame = window.requestAnimationFrame(() => {
          fontFrame = 0;
          scheduleMeasure();
        });
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", scheduleMeasure, { passive: true });
  window.addEventListener("orientationchange", scheduleMeasure);
  window.addEventListener("load", scheduleMeasure);

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener("change", onReducedChange);
  } else if (reduceQuery.addListener) {
    reduceQuery.addListener(onReducedChange);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else if (visible && !state.reduced) {
      start();
    }
  });

})();
