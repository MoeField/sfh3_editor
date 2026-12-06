/* Browser-native UNIT_new idle renderer: per-frame part matrices + cropped sprite cells. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SFH3HeroRenderer = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var cache = null, loadPromise = null, active = null;
  var ROLES = {
    head: 'head', body: 'body', waist: 'waist',
    frontArm: 'arm', backArm: 'arm',
    frontForearm: 'forearm', backForearm: 'forearm',
    frontHand: 'hand', backHand: 'hand',
    frontLeg: 'leg', backLeg: 'leg',
    frontShin: 'shin', backShin: 'shin',
    frontFoot: 'foot', backFoot: 'foot'
  };
  var ORDER = ['body','waist','backShin','backLeg','backFoot','backArm','backForearm','backHand','head','frontShin','frontLeg','frontFoot','frontArm','frontForearm','frontHand'];

  function loadImage(src) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = rej;
      img.src = src;
    });
  }

  function load() {
    if (cache) return Promise.resolve(cache);
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all([
      fetch('assets/parts.json').then(function (r) { return r.json(); }),
      fetch('unitnew_idle.json').then(function (r) { return r.json(); }),
      loadImage('assets/idle_base.png')
    ]).then(function (values) {
      var parts = values[0], manifest = values[1], base = values[2];
      return Promise.all(Object.keys(parts).map(function (role) {
        return loadImage(parts[role].file).then(function (img) { return [role, img]; });
      })).then(function (loaded) {
        var images = {};
        loaded.forEach(function (pair) { images[pair[0]] = pair[1]; });
        cache = {parts: parts, manifest: manifest, images: images, base: base};
        return cache;
      });
    });
    return loadPromise;
  }

  function num(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? Math.trunc(n) : fallback;
  }

  function frameOf(data, role, value) {
    var m = data.parts[role];
    return Math.max(1, Math.min(m.count, num(value, 1)));
  }

  function drawPart(ctx, data, role, frameValue, matrix, scale) {
    var m = data.parts[role], img = data.images[role];
    var f = frameOf(data, role, frameValue);
    var idx = f - 1;
    var col = idx % m.cols, row = Math.floor(idx / m.cols);
    var bbox = m.bboxes && m.bboxes[idx];
    if (!bbox || !bbox[2] || !bbox[3]) return;
    var a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3];
    var tx = matrix[4], ty = matrix[5];
    // Runtime Position is content top-left; no registration offset.
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.transform(a, b, c, d, (146.25 - 105) + tx, (176.25 - 75) + ty);
    ctx.drawImage(img, col * m.cw + bbox[0], row * m.ch + bbox[1], bbox[2], bbox[3], 0, 0, bbox[2], bbox[3]);
    ctx.restore();
  }

  function drawFace(ctx, data, hero, scale, headMatrix, headFrame) {
    // face/hair are children of head; align by their per-frame content bboxes.
    var face = frameOf(data, 'face', hero.face);
    var hair = frameOf(data, 'hair', hero.hair);
    var hb = data.parts.head.bboxes[headFrame - 1] || [0, 0, 0, 0];
    var fb = data.parts.face.bboxes[face - 1] || [0, 0, 0, 0];
    var rb = data.parts.hair.bboxes[hair - 1] || [0, 0, 0, 0];
    // head sprite children: face at (-7.7,-20.35), hair at (-16.65,-28.2)
    var faceOff = [-7.7 + fb[0] - hb[0], -20.35 + fb[1] - hb[1]];
    var hairOff = [-16.65 + rb[0] - hb[0], -28.2 + rb[1] - hb[1]];
    function layer(role, f, ox, oy) {
      var m = data.parts[role], img = data.images[role];
      var idx = f - 1, col = idx % m.cols, row = Math.floor(idx / m.cols);
      var bbox = m.bboxes[idx]; if (!bbox || !bbox[2]) return;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.transform(1, 0, 0, 1,
        (146.25 - 105) + headMatrix[4] + ox,
        (176.25 - 75) + headMatrix[5] + oy);
      ctx.drawImage(img, col * m.cw + bbox[0], row * m.ch + bbox[1], bbox[2], bbox[3], 0, 0, bbox[2], bbox[3]);
      ctx.restore();
    }
    layer('face', face, faceOff[0], faceOff[1]);
    layer('hair', hair, hairOff[0], hairOff[1]);
  }

  function draw(data, canvas, hero, size, frameIndex) {
    var scale = 2.2 * (Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 1);
    var ctx = canvas.getContext('2d'); if (!ctx) return;
    var W = Math.round(90 * scale), H = Math.round(120 * scale);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    var f = data.manifest.frames[frameIndex % data.manifest.frames.length];
    var color = num(hero.color, 1), bodyFrame = num(hero.body, 1) + color - 1;
    var headFrame = num(hero.head, 1) + color - 1;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.drawImage(data.base, frameIndex * 90, 0, 90, 120, 0, 0, 90, 120);
    ctx.restore();
    var parts = {};
    f.parts.forEach(function (p) { parts[p.name] = p; });
    ['body','waist','head'].forEach(function (name) {
      var p = parts[name], role = ROLES[name];
      if (!p || !role) return;
      var frame = role === 'head' ? headFrame : bodyFrame;
      drawPart(ctx, data, role, frame, p.matrix, scale);
    });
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
        try { draw(data, canvas, active.hero, active.size, idx); } catch (e) { }
        active.raf = requestAnimationFrame(loop);
      }
      active.raf = requestAnimationFrame(loop);
    }).catch(function () {});
  }

  return {mount: mount, load: load, draw: draw};
});
