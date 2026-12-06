/* Browser-native UNIT_new idle renderer (head/body/waist overlay on extracted idle strip). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SFH3HeroRenderer = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var cache = null;
  var loadPromise = null;
  var active = null;

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function load() {
    if (cache) return Promise.resolve(cache);
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all([
      fetch('assets/parts.json').then(function (r) { return r.json(); }),
      fetch('unitnew_idle.json').then(function (r) { return r.json(); }),
      loadImage('assets/idle_bodyless.png')
    ]).then(function (values) {
      var parts = values[0], manifest = values[1], idle = values[2];
      var roles = Object.keys(parts);
      return Promise.all(roles.map(function (role) {
        return loadImage(parts[role].file).then(function (img) { return [role, img]; });
      })).then(function (loaded) {
        var images = {};
        loaded.forEach(function (pair) { images[pair[0]] = pair[1]; });
        cache = {parts: parts, manifest: manifest, idle: idle, images: images};
        return cache;
      });
    });
    return loadPromise;
  }

  function num(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : fallback;
  }

  function frameOf(role, value, parts) {
    var m = parts[role];
    var n = num(value, 1);
    return Math.max(1, Math.min(m.count, n));
  }

  function drawPart(ctx, data, role, frame, matrix, scale, extraX, extraY) {
    var m = data.parts[role];
    var img = data.images[role];
    if (!m || !img) return;
    var f = frameOf(role, frame, data.parts);
    var idx = f - 1;
    var col = idx % m.cols;
    var row = Math.floor(idx / m.cols);
    var a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3];
    var tx = matrix[4], ty = matrix[5];
    var rx = m.registration[0], ry = m.registration[1];
    var ox = 146.25 - 105, oy = 176.25 - 75;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.transform(a, b, c, d, ox + tx - rx + (extraX || 0), oy + ty - ry + (extraY || 0));
    ctx.drawImage(img, col * m.cw, row * m.ch, m.cw, m.ch, 0, 0, m.cw, m.ch);
    ctx.restore();
  }

  function frameParts(manifest, header) {
    var out = {};
    (header || []).forEach(function (p) {
      if (p.name === 'head' || p.name === 'body' || p.name === 'waist') out[p.name] = p;
    });
    return out;
  }

  function draw(data, canvas, hero, size, frameIndex) {
    var parts = data.parts, manifest = data.manifest;
    var scale = 2.2 * (Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 1);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (canvas.width !== Math.round(90 * scale) || canvas.height !== Math.round(120 * scale)) {
      canvas.width = Math.round(90 * scale);
      canvas.height = Math.round(120 * scale);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var f = manifest.frames[frameIndex % manifest.frames.length];
    // base idle strip (head/body/waist still baked; corrected layers cover them)
    var idle = data.idle;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    var sx = (frameIndex % manifest.frames.length) * 90;
    ctx.drawImage(idle, sx, 0, 90, 120, 0, 0, 90, 120);
    ctx.restore();
    var head = frameParts(manifest, f.parts);
    var color = num(hero.color, 1);
    var bodyFrame = num(hero.body, 1) + color - 1;
    var headFrame = num(hero.head, 1) + color - 1;
    if (head.body) drawPart(ctx, data, 'body', bodyFrame, head.body.matrix, scale);
    if (head.waist) drawPart(ctx, data, 'waist', bodyFrame, head.waist.matrix, scale);
    if (head.head) {
      drawPart(ctx, data, 'head', headFrame, head.head.matrix, scale);
      // face/hair relative to head image; use the same head matrix translation
      var m = head.head.matrix;
      var rx = data.parts.head.registration[0], ry = data.parts.head.registration[1];
      var ox = 146.25 - 105, oy = 176.25 - 75;
      var left = ox + m[4] - rx, top = oy + m[5] - ry;
      drawFace(ctx, data, hero, scale, left, top);
    }
  }

  function drawFace(ctx, data, hero, scale, headLeft, headTop) {
    var face = frameOf('face', hero.face, data.parts);
    var hair = frameOf('hair', hero.hair, data.parts);
    function layer(role, frame, x, y) {
      var m = data.parts[role]; var img = data.images[role]; if (!m || !img) return;
      var idx = frame - 1; var col = idx % m.cols; var row = Math.floor(idx / m.cols);
      ctx.save(); ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.transform(1, 0, 0, 1, headLeft + x, headTop + y);
      ctx.drawImage(img, col * m.cw, row * m.ch, m.cw, m.ch, 0, 0, m.cw, m.ch); ctx.restore();
    }
    layer('face', face, 18, 16);
    layer('hair', hair, 2, 14);
  }

  function mount(canvas, hero, size) {
    if (!canvas || !canvas.getContext) return;
    if (active && active.canvas === canvas) { active.hero = hero; active.size = size; return; }
    if (active) cancelAnimationFrame(active.raf);
    active = {canvas: canvas, hero: hero, size: size, raf: 0};
    load().then(function (data) {
      var start = performance.now();
      function loop(now) {
        if (!active || active.canvas !== canvas) return;
        var idx = Math.floor((now - start) / (1000 / 30)) % data.manifest.frames.length;
        try { draw(data, canvas, active.hero, active.size, idx); } catch (e) { /* keep page alive */ }
        active.raf = requestAnimationFrame(loop);
      }
      active.raf = requestAnimationFrame(loop);
    }).catch(function () { /* assets unavailable: leave canvas blank */ });
  }

  return {mount: mount, load: load, draw: draw};
});
