/* ============================================================================
 * background.js — 3D PARTICLE DEPTH FIELD + SUBTLE WINDOW TILT
 * ----------------------------------------------------------------------------
 * Pure canvas 2D with manual perspective projection — no libraries.
 *   • Particles drift toward the camera; nearer = larger + brighter.
 *   • Faint lines link close neighbours.
 *   • The field parallaxes gently toward the cursor.
 *   • The #tilt wrapper rotates a few degrees toward the cursor for real depth.
 *     (Tilt lives on #tilt, NEVER on #window — keeping it off the blurred
 *      element is what stops backdrop-filter from breaking.)
 *
 * Respects prefers-reduced-motion, pauses on hidden tabs, and disables the
 * tilt + trims the field on touch / small screens.
 * ========================================================================== */

(function () {
  "use strict";

  var canvas = document.getElementById("bg");
  var tilt = document.getElementById("tilt");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  /* ---- Environment ------------------------------------------------------- */

  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var coarseMQ = window.matchMedia("(pointer: coarse)");
  var smallMQ = window.matchMedia("(max-width: 600px)");

  function isMobile() { return coarseMQ.matches || smallMQ.matches; }
  function tiltEnabled() { return !reduceMQ.matches && !isMobile(); }

  function onMQ(mq, fn) {
    if (mq.addEventListener) mq.addEventListener("change", fn);
    else if (mq.addListener) mq.addListener(fn); /* older Safari */
  }

  /* ---- Sizing / devicePixelRatio ----------------------------------------- */

  var W = 0, H = 0, cx = 0, cy = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1 : 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); /* draw in CSS pixels */
    cx = W / 2;
    cy = H / 2;
  }

  /* ---- Particle field ---------------------------------------------------- */

  var FOCAL = 420;   /* focal length for the perspective projection */
  var NEAR = 40;     /* nearest z before a particle recycles */
  var FAR = 900;     /* far plane (spawn depth) */
  var SPREAD = 1100; /* x/y spawn half-range in world units */
  var SPEED = 1.0;   /* z units travelled toward camera per frame */
  var count = isMobile() ? 60 : 220;
  var particles = [];

  function rand(a, b) { return a + Math.random() * (b - a); }

  function spawn(p, atFar) {
    p.x = rand(-SPREAD, SPREAD);
    p.y = rand(-SPREAD, SPREAD);
    p.z = atFar ? FAR : rand(NEAR, FAR);
  }

  function initParticles() {
    particles = [];
    for (var i = 0; i < count; i++) {
      var p = {};
      spawn(p, false);
      particles.push(p);
    }
  }

  /* ---- Colour (read --fg once, re-read if it ever changes) --------------- */

  var rgb = "214,216,222"; /* fallback = soft off-white */

  function parseColor(c) {
    if (!c) return null;
    c = c.trim();
    if (c.charAt(0) === "#") {
      var hex = c.slice(1);
      if (hex.length === 3) {
        hex = hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) +
              hex.charAt(2) + hex.charAt(2);
      }
      if (hex.length >= 6) {
        return parseInt(hex.slice(0, 2), 16) + "," +
               parseInt(hex.slice(2, 4), 16) + "," +
               parseInt(hex.slice(4, 6), 16);
      }
    }
    var m = c.match(/(\d+)\D+(\d+)\D+(\d+)/);
    return m ? m[1] + "," + m[2] + "," + m[3] : null;
  }

  function readColor() {
    try {
      var parsed = parseColor(getComputedStyle(document.body).getPropertyValue("--fg"));
      if (parsed) rgb = parsed;
    } catch (e) { /* keep fallback */ }
  }

  /* ---- Pointer → parallax + tilt ----------------------------------------- */

  var px = 0, py = 0;     /* target pointer, normalised to [-1, 1] */
  var cpx = 0, cpy = 0;   /* smoothed pointer */
  var rotX = 0, rotY = 0; /* smoothed tilt (deg) */
  var PARALLAX = 45;      /* px the field shifts toward the cursor */
  var MAXTILT = 5;        /* max window tilt in degrees */

  function onMove(e) {
    if (reduceMQ.matches) return;
    px = (e.clientX / window.innerWidth) * 2 - 1;
    py = (e.clientY / window.innerHeight) * 2 - 1;
  }
  function onLeave() { px = 0; py = 0; }

  /* ---- Render ------------------------------------------------------------ */

  var projX = [], projY = [], projA = [];
  var LINK = 120, LINK2 = LINK * LINK;

  function frame() {
    var moving = !reduceMQ.matches;

    cpx += (px - cpx) * 0.06;
    cpy += (py - cpy) * 0.06;
    var ox = cx + cpx * PARALLAX;
    var oy = cy + cpy * PARALLAX;

    ctx.fillStyle = '#08090c'; /* --bg: never leave canvas transparent between frames */
    ctx.fillRect(0, 0, W, H);

    var i;
    for (i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (moving) {
        p.z -= SPEED;
        if (p.z < NEAR) spawn(p, true);
      }
      var k = FOCAL / p.z;
      var sx = ox + p.x * k;
      var sy = oy + p.y * k;
      var depth = (FAR - p.z) / (FAR - NEAR); /* 0 = far, 1 = near */
      var r = 0.4 + depth * 2.4;
      var a = 0.06 + depth * 0.5;
      projX[i] = sx; projY[i] = sy; projA[i] = a;

      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, 6.283185);
      ctx.fillStyle = "rgba(" + rgb + "," + a.toFixed(3) + ")";
      ctx.fill();
    }

    /* faint links between near neighbours */
    ctx.lineWidth = 1;
    for (i = 0; i < particles.length; i++) {
      for (var j = i + 1; j < particles.length; j++) {
        var dx = projX[i] - projX[j];
        if (dx > LINK || dx < -LINK) continue;
        var dy = projY[i] - projY[j];
        if (dy > LINK || dy < -LINK) continue;
        var d2 = dx * dx + dy * dy;
        if (d2 > LINK2) continue;
        var la = (1 - Math.sqrt(d2) / LINK) * 0.07;
        if (la < 0.012) continue;
        ctx.beginPath();
        ctx.moveTo(projX[i], projY[i]);
        ctx.lineTo(projX[j], projY[j]);
        ctx.strokeStyle = "rgba(" + rgb + "," + la.toFixed(3) + ")";
        ctx.stroke();
      }
    }

    /* subtle window tilt */
    if (tilt) {
      if (tiltEnabled()) {
        rotY += (cpx * MAXTILT - rotY) * 0.1;
        rotX += (-cpy * MAXTILT - rotX) * 0.1;
        tilt.style.transform =
          "rotateX(" + rotX.toFixed(3) + "deg) rotateY(" + rotY.toFixed(3) + "deg)";
      } else if (tilt.style.transform) {
        rotX = rotY = 0;
        tilt.style.transform = "";
      }
    }
  }

  /* ---- Loop control ------------------------------------------------------ */

  var rafId = null, running = false;

  function loop() { frame(); rafId = window.requestAnimationFrame(loop); }
  function start() {
    if (running || reduceMQ.matches) return;
    running = true;
    rafId = window.requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = null;
  }

  /* ---- Wiring ------------------------------------------------------------ */

  var resizeT = null;
  function onResize() {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      var want = isMobile() ? 60 : 220;
      resize();
      if (want !== count) { count = want; initParticles(); }
      if (!tiltEnabled() && tilt) { rotX = rotY = 0; tilt.style.transform = ""; }
      if (reduceMQ.matches) frame(); /* keep the static frame fresh */
    }, 150);
  }

  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  window.addEventListener("mousemove", onMove, { passive: true });
  document.addEventListener("mouseleave", onLeave);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  onMQ(reduceMQ, function () {
    if (reduceMQ.matches) {
      px = py = cpx = cpy = 0;
      stop();
      if (tilt) { rotX = rotY = 0; tilt.style.transform = ""; }
      frame(); /* one static frame */
    } else {
      start();
    }
  });
  onMQ(coarseMQ, onResize);
  onMQ(smallMQ, onResize);

  /* ---- Init -------------------------------------------------------------- */

  readColor();
  resize();
  initParticles();
  if (reduceMQ.matches) frame(); /* single static frame, no animation */
  else start();
})();
