/* Focus Cam opening animation for the hero phone on genzdigitalpl.site.
   The same drawing as the app's SplashView: an eye with a camera-aperture
   iris checks the mirrors, focuses on the car ahead and closes; its lid
   line becomes the horizon of a night road, and the viewfinder snaps on.
   It plays in a loop (about 7 seconds) while the phone is on screen.
   Click or tap the phone to restart it. Without JavaScript the phone keeps
   its old still screen. */
(function () {
  var phone = document.querySelector('.p-phone');
  if (!phone) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  phone.appendChild(canvas);
  ['.p-rec', '.p-gps', '.p-spd'].forEach(function (s) {
    var el = phone.querySelector(s);
    if (el) el.style.display = 'none';
  });
  phone.style.cursor = 'pointer';

  var C = {
    bg: '#0e0f10', ink: '#e8e6e1', dim: 'rgba(232,230,225,.55)', hair: 'rgba(232,230,225,.18)',
    rec: '#e5483b', bladeD: '#2f3033', bladeL: '#3a3b3e', edge: '#1a1b1d', asphalt: '#131416',
    skyLow: '#201915', sodium: '#f5a84d', pole: '#292a2e', tail: '#db2e29', car: '#212226'
  };
  var MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  var DISPLAY = '"Sora", system-ui, sans-serif';
  var ctx = canvas.getContext('2d');
  var LOOP = 7, W = 393, H = 852, k = 1, start = performance.now(), running = true, visible = true;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function easeOut(v) { return 1 - Math.pow(1 - v, 4); }
  // Keyframes joined by a short, firm ease-out: moves stop like a mechanism.
  function key(t, f) {
    if (t <= f[0][0]) return f[0][1];
    for (var i = 1; i < f.length; i++) if (t <= f[i][0])
      return f[i - 1][1] + (f[i][1] - f[i - 1][1]) * easeOut(clamp((t - f[i - 1][0]) / (f[i][0] - f[i - 1][0])));
    return f[f.length - 1][1];
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // Draw in the app's own point grid (393 wide), scaled to the phone screen.
  function resize() {
    // clientWidth, not getBoundingClientRect: the phone is rotated on the page.
    var cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    k = cw / 393; W = 393; H = ch / k;
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
  }

  function eye(cx, cy, w, open, gaze, look, ap, rot) {
    var L = [cx - w, cy], R = [cx + w, cy], uy = cy - w * 1.1 * open, ly = cy + w * 0.9 * open;
    function lids() { ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo(cx, uy, R[0], R[1]); ctx.quadraticCurveTo(cx, ly, L[0], L[1]); ctx.closePath(); }
    var ix = cx + gaze * w * 0.42, iy = cy + look * w, ir = w * 0.5, a = ir * ap, n = 7, v = [], far = [];
    for (var i = 0; i < n; i++) {
      var an = rot + i * Math.PI * 2 / n, d = an + Math.PI / 2 + 0.5;
      v.push([ix + Math.cos(an) * a, iy + Math.sin(an) * a]);
      far.push([v[i][0] + Math.cos(d) * ir * 2.2, v[i][1] + Math.sin(d) * ir * 2.2]);
    }
    ctx.save(); lids(); ctx.clip();
    ctx.save(); ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.clip();
    ctx.fillStyle = C.bladeD; ctx.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n;
      ctx.fillStyle = i % 2 ? C.bladeD : C.bladeL;
      ctx.beginPath(); ctx.moveTo(v[i][0], v[i][1]); ctx.lineTo(v[j][0], v[j][1]); ctx.lineTo(far[j][0], far[j][1]); ctx.lineTo(far[i][0], far[i][1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.edge; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(v[i][0], v[i][1]); ctx.lineTo(far[i][0], far[i][1]); ctx.stroke();
    }
    ctx.fillStyle = C.bg; ctx.beginPath();
    v.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = C.edge; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo(cx, uy, R[0], R[1]);
    ctx.moveTo(L[0], L[1]); ctx.quadraticCurveTo(cx, ly, R[0], R[1]); ctx.stroke();
  }

  function road(hy, t, d) {
    var mid = W / 2, depth = H - hy;
    ctx.save(); ctx.globalAlpha = d;
    var g = ctx.createLinearGradient(0, hy - 120, 0, hy);
    g.addColorStop(0, C.bg); g.addColorStop(1, C.skyLow);
    ctx.fillStyle = g; ctx.fillRect(0, hy - 120, W, 120);
    ctx.fillStyle = C.asphalt; ctx.fillRect(0, hy, W, depth);
    function edgeX(p, s) { return mid + s * (6 + W * 0.62 * p); }
    [-1, 1].forEach(function (s) {
      for (var i = 0; i < 5; i++) {
        var p = Math.pow((i / 5 + t * 0.32 + (s > 0 ? 0.1 : 0)) % 1, 2.2);
        if (p >= d) continue;
        var bx = edgeX(p, s) + s * (4 + 30 * p), by = hy + depth * p, ty = by - (6 + 300 * p), lx = bx - s * (4 + 46 * p);
        ctx.strokeStyle = C.pole; ctx.lineWidth = 0.6 + 3 * p;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, ty); ctx.lineTo(lx, ty); ctx.stroke();
        ctx.fillStyle = C.sodium; ctx.fillRect(lx - (1 + 7 * p), ty, 2 + 14 * p, 1 + 3 * p);
        ctx.globalAlpha = d * 0.09; ctx.beginPath();
        ctx.ellipse(lx, by - 2 * p, 4 + 70 * p, 1 + 10 * p, 0, 0, 7); ctx.fill(); ctx.globalAlpha = d;
      }
    });
    ctx.strokeStyle = 'rgba(232,230,225,.45)'; ctx.lineWidth = 1.5; ctx.beginPath();
    [-1, 1].forEach(function (s) { ctx.moveTo(edgeX(0, s), hy); ctx.lineTo(edgeX(d, s), hy + depth * d); }); ctx.stroke();
    ctx.fillStyle = 'rgba(232,230,225,.7)';
    for (var i = 0; i < 7; i++) {
      var p = Math.pow((i / 7 + t * 0.5) % 1, 2);
      if (p > d) continue;
      var dw = 1 + 5 * p; ctx.fillRect(mid - dw / 2, hy + depth * p, dw, 3 + 40 * p);
    }
    var cx = mid + 22 + Math.sin(t * 0.9) * 1.5, cy = hy + 34;
    ctx.fillStyle = C.car;
    ctx.beginPath(); ctx.roundRect(cx - 13, cy - 17, 26, 8, 3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(cx - 18, cy - 10, 36, 11, 2); ctx.fill();
    ctx.fillStyle = C.tail; ctx.fillRect(cx - 16, cy - 7, 5, 2.5); ctx.fillRect(cx + 11, cy - 7, 5, 2.5);
    ctx.restore();
  }

  function text(s, x, y, font, color, align) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
  }

  function viewfinder(hy, t) {
    var e = t - 2.4, inset = 20, top = 60, bottom = H - 36, right = W - inset, now = new Date();
    function layer(delay) { ctx.globalAlpha = clamp((e - delay) / 0.12); }
    layer(0);
    var arm = 24 * easeOut(clamp(e / 0.2));
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath();
    [[inset, top, 1, 1], [right, top, -1, 1], [inset, bottom, 1, -1], [right, bottom, -1, -1]].forEach(function (c) {
      ctx.moveTo(c[0] + c[2] * arm, c[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + c[3] * arm);
    }); ctx.stroke();
    ctx.strokeStyle = C.hair; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(W / 2 - 8, hy); ctx.lineTo(W / 2 + 8, hy); ctx.moveTo(W / 2, hy - 8); ctx.lineTo(W / 2, hy + 8); ctx.stroke();
    layer(0.08);
    if (Math.floor(e * 1.25) % 2 === 0) { ctx.fillStyle = C.rec; ctx.beginPath(); ctx.arc(inset + 12, top + 28, 4, 0, 7); ctx.fill(); }
    var s = Math.max(e, 0), sec = Math.floor(s);
    text(pad(Math.floor(sec / 3600)) + ':' + pad(Math.floor(sec / 60) % 60) + ':' + pad(sec % 60) + ':' + pad(Math.floor((s % 1) * 25)),
      inset + 24, top + 28, '500 13px ' + MONO, C.ink);
    layer(0.16);
    text(pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds()), right - 8, top + 28, '500 13px ' + MONO, C.ink, 'right');
    text(now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()), right - 8, top + 48, '12px ' + MONO, C.dim, 'right');
    layer(0.24);
    text('GPS', inset + 8, bottom - 48, '500 12px ' + MONO, C.ink);
    text('Searching', inset + 8, bottom - 28, '12px ' + MONO, C.dim);
    layer(0.12);
    text('--', right - 8, bottom - 52, '500 44px ' + DISPLAY, C.ink, 'right');
    text('km/h', right - 8, bottom - 24, '12px ' + DISPLAY, C.dim, 'right');
    ctx.globalAlpha = 1;
  }

  function draw(t) {
    var w = W * 0.3, hy = H * 0.45, cx = W / 2;
    ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    if (t < 1.8) {
      var ap = key(t, [[0, 0.5], [1.32, 0.5], [1.45, 0.3]]);
      eye(cx, hy, w,
        key(t, [[0, 0], [0.15, 0], [0.28, 0.38], [0.4, 0.38], [0.52, 1], [1.65, 1], [1.8, 0]]),
        key(t, [[0, 0], [0.62, 0], [0.74, -0.62], [0.92, -0.62], [1.04, 0.62], [1.2, 0.62], [1.32, 0.08]]),
        key(t, [[0, 0], [1.2, 0], [1.32, 0.12]]), ap, (0.5 - ap) * 3);
    } else {
      var st = key(t, [[1.8, 0], [2.08, 1]]), rd = key(t, [[2.02, 0], [2.5, 1]]);
      if (rd > 0) road(hy, t, rd);
      ctx.globalAlpha = 1 - st * 0.75; ctx.strokeStyle = C.ink; ctx.lineWidth = 2 - st; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo((cx - w) * (1 - st), hy); ctx.lineTo(cx + w + (W - cx - w) * st, hy); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    var wm = clamp((t - 2.5) / 0.3);
    if (wm > 0) { ctx.globalAlpha = wm; text('Focus', W / 2, hy * 0.52 + (1 - wm) * 4, '500 28px ' + DISPLAY, C.ink, 'center'); ctx.globalAlpha = 1; }
    if (t >= 2.4) viewfinder(hy, t);
  }

  function frame(now) {
    if (!running) return;
    // Loop: the full intro, about 3 seconds of road, then a short fade to black.
    var t = reduce ? 3.2 : ((now - start) / 1000) % LOOP;
    draw(t);
    if (t > LOOP - 0.5) { ctx.globalAlpha = (t - LOOP + 0.5) / 0.5; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (reduce) { running = false; setTimeout(function () { running = visible; if (running) requestAnimationFrame(frame); }, 1000); return; }
    requestAnimationFrame(frame);
  }
  function play() { if (!running && visible) { running = true; requestAnimationFrame(frame); } }

  // Only animate while the phone is on screen.
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) play(); else running = false;
  }).observe(phone);

  phone.addEventListener('click', function () { start = performance.now(); play(); });
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
