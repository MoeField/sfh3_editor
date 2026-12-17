/* UNIT_new idle renderer via SVG symbol replacement.
 *
 * 分层规则完全对应游戏里的 Stats_Classes.setPart / setSkin：
 *   head.gotoAndStop(head + color - 1)
 *   head.face.gotoAndStop(face); head.face.skin.gotoAndStop(skin)
 *   head.hair.gotoAndStop(hair)
 *   body.gotoAndStop(body + color - 1)
 *   body.skin.gotoAndStop(skin)
 * 其中 head/body 的 face/hair/skin 是可换子层，已在 headBase/bodyBase 素材里剔除，
 * 每帧有哪些子层、放在什么位置由 assets/layers.json 描述（数据来自 SWF 结构）。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SFH3HeroRenderer = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var cache = null, loadPromise = null, active = null;

  function loadImage(src) {
    return new Promise(function (res, rej) {
      var img = new Image(); img.onload = function () { res(img); }; img.onerror = rej; img.src = src;
    });
  }
  function fetchText(url) { return fetch(url).then(function (r) { return r.text(); }); }

  function report(error) {
    if (typeof console !== 'undefined' && console.error) console.error('[hero]', error);
    try { root.dispatchEvent(new root.CustomEvent('sfh3-hero-error', {detail: error})); } catch (e) { /* 忽略 */ }
  }

  function load() {
    if (cache) return Promise.resolve(cache);
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all([
      fetch('assets/parts.json').then(function (r) { return r.json(); }),
      fetch('assets/layers.json').then(function (r) { return r.json(); }),
      fetch('unitnew_idle.json').then(function (r) { return r.json(); })
    ]).then(function (values) {
      var parts = values[0], layers = values[1], manifest = values[2];
      return Promise.all(Object.keys(parts).map(function (role) {
        return loadImage(parts[role].file).then(function (img) { return [role, img]; });
      })).then(function (loaded) {
        var images = {};
        loaded.forEach(function (p) { images[p[0]] = p[1]; });
        cache = {parts: parts, layers: layers, manifest: manifest, images: images};
        return cache;
      });
    });
    return loadPromise;
  }

  function num(v, fallback) { var n = Number(v); return Number.isFinite(n) ? Math.trunc(n) : fallback; }

  /* Flash 的 gotoAndStop 越界时停在首/末帧 */
  function frameOf(data, role, value) {
    var m = data.parts[role];
    if (!m) return 1;
    return Math.max(1, Math.min(m.count, num(value, 1)));
  }

  function cellDataUrl(data, role, frame) {
    data._cellCache = data._cellCache || {};
    var key = role + ':' + frame;
    if (data._cellCache[key]) return data._cellCache[key];
    var m = data.parts[role], img = data.images[role];
    var idx = frame - 1, col = idx % m.cols, row = Math.floor(idx / m.cols);
    var c = document.createElement('canvas'); c.width = m.cw; c.height = m.ch;
    var ctx = c.getContext('2d');
    ctx.drawImage(img, col * m.cw, row * m.ch, m.cw, m.ch, 0, 0, m.cw, m.ch);
    return data._cellCache[key] = c.toDataURL('image/png');
  }

  /* 父级矩阵 P 里再放子级矩阵 C：[sx, sy, r0, r1, tx, ty] */
  function combine(P, C) {
    return [
      P[0] * C[0], P[1] * C[1], 0, 0,
      P[4] + P[0] * C[4], P[5] + P[1] * C[5]
    ];
  }

  function layerTag(data, role, frame, matrix) {
    var m = data.parts[role];
    if (!m) return '';
    var reg = m.registration || [0, 0];
    var a = matrix[0], b = matrix[2], c = matrix[3], d = matrix[1];
    var e = matrix[4] - (a * reg[0] + c * reg[1]);
    var f = matrix[5] - (b * reg[0] + d * reg[1]);
    return '<g transform="matrix(' + [a, b, c, d, e, f].join(',') + ')">' +
      '<image x="0" y="0" width="' + m.cw + '" height="' + m.ch +
      '" href="' + cellDataUrl(data, role, frame) + '"/></g>';
  }

  var IDENTITY = [1, 1, 0, 0, 0, 0];

  function skinFrameOf(data, hero) { return frameOf(data, 'face1723', hero.skin); }

  /* head 帧上的可换子层：face(含 face 内的 skin 子层) 与 hair */
  function headLayers(data, headFrame, hero) {
    var layers = [{role: 'headBase', frame: headFrame, matrix: IDENTITY}];
    var rec = data.layers.head[String(headFrame)];
    if (!rec) return layers;
    if (rec.f) {
      var faceId = rec.f[0];
      var mc = data.layers.faceVariants[String(faceId)];
      if (mc) {
        var variant = mc.variants[Math.max(0, Math.min(mc.count, num(hero.face, 1)) - 1)];
        if (variant) {
          var skinRole = data.layers.assets[String(variant[0])];
          if (skinRole && data.parts[skinRole]) {
            layers.push({
              role: skinRole,
              frame: frameOf(data, skinRole, hero.skin),
              matrix: combine(rec.f.slice(1), variant.slice(1))
            });
          }
        }
      }
    }
    if (rec.h) {
      var hairRole = data.layers.assets[String(rec.h[0])];
      if (hairRole && data.parts[hairRole]) {
        layers.push({role: hairRole, frame: frameOf(data, hairRole, hero.hair), matrix: rec.h.slice(1)});
      }
    }
    return layers;
  }

  function bodyLayers(data, bodyFrame, hero) {
    var layers = [{role: 'bodyBase', frame: bodyFrame, matrix: IDENTITY}];
    var rec = data.layers.body[String(bodyFrame)];
    if (rec) {
      var role = data.layers.assets[String(rec[0])];
      if (role && data.parts[role]) {
        layers.push({role: role, frame: frameOf(data, role, hero.skin), matrix: rec.slice(1)});
      }
    }
    return layers;
  }

  function replaceWithLayers(svg, data, tagName, layers) {
    var re = new RegExp('<use[^>]*id="' + tagName + '"[^>]*/>');
    var match = svg.match(re);
    if (!match) return svg;
    var tag = match[0];
    var tr = (tag.match(/transform="([^"]+)"/) || [])[1] || 'matrix(1,0,0,1,0,0)';
    var inner = layers.map(function (layer) {
      return layerTag(data, layer.role, layer.frame, layer.matrix);
    }).join('');
    return svg.replace(tag, '<g transform="' + tr + '">' + inner + '</g>');
  }

  function replacePart(svg, data, tagName, role, frame) {
    var m = data.parts[role];
    var re = new RegExp('<use[^>]*id="' + tagName + '"[^>]*/>');
    var match = svg.match(re);
    if (!match) return svg;
    var tag = match[0];
    var tr = (tag.match(/transform="([^"]+)"/) || [])[1] || 'matrix(1,0,0,1,0,0)';
    var url = cellDataUrl(data, role, frame);
    var reg = (m.registrations && m.registrations[frame - 1]) || m.registration;
    var img = '<g transform="' + tr + '"><image x="' + (-reg[0]) + '" y="' + (-reg[1]) +
      '" width="' + m.cw + '" height="' + m.ch + '" href="' + url + '"/></g>';
    return svg.replace(tag, img);
  }

  function build(data, hero, size) {
    var color = num(hero.color, 1);
    var bodyFrame = frameOf(data, 'bodyBase', num(hero.body, 1) + color - 1);
    var headFrame = frameOf(data, 'headBase', num(hero.head, 1) + color - 1);
    var head = headLayers(data, headFrame, hero);
    var body = bodyLayers(data, bodyFrame, hero);
    var svgLoader = Promise.all(data.manifest.frames.map(function (f) {
      return fetchText('assets/unitnew_svg/' + f.frame + '.svg');
    }));
    return svgLoader.then(function (svgs) {
      return Promise.all(svgs.map(function (svg) {
        var s = replaceWithLayers(svg, data, 'body', body);
        s = replacePart(s, data, 'waist', 'waist', bodyFrame);
        s = replaceWithLayers(s, data, 'head', head);
        s = replacePart(s, data, 'backShin', 'shin', bodyFrame);
        s = replacePart(s, data, 'backLeg', 'leg', bodyFrame);
        s = replacePart(s, data, 'backFoot', 'foot', bodyFrame);
        s = replacePart(s, data, 'backArm', 'arm', bodyFrame);
        s = replacePart(s, data, 'backForearm', 'forearm', bodyFrame);
        s = replacePart(s, data, 'backHand', 'hand', bodyFrame);
        s = replacePart(s, data, 'frontShin', 'shin', bodyFrame);
        s = replacePart(s, data, 'frontLeg', 'leg', bodyFrame);
        s = replacePart(s, data, 'frontFoot', 'foot', bodyFrame);
        s = replacePart(s, data, 'frontArm', 'arm', bodyFrame);
        s = replacePart(s, data, 'frontForearm', 'forearm', bodyFrame);
        s = replacePart(s, data, 'frontHand', 'hand', bodyFrame);
        var src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
        return loadImage(src);
      }));
    });
  }

  function draw(canvas, frames, frameIndex, size) {
    var scale = 2.2 * (Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 1);
    var ctx = canvas.getContext('2d'); if (!ctx) return;
    var W = Math.round(90 * scale), H = Math.round(120 * scale);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    var img = frames[frameIndex % frames.length]; if (!img) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 105, 75, 90, 120, 0, 0, W, H);
  }

  function mount(canvas, hero, size) {
    if (!canvas || !canvas.getContext) return;
    if (active) { active.cancelled = true; if (active.raf) cancelAnimationFrame(active.raf); }
    var token = {canvas: canvas, cancelled: false, raf: 0};
    active = token;
    load().then(function (data) {
      return build(data, hero, size).then(function (frames) {
        if (token.cancelled) return;
        var start = performance.now();
        function loop(now) {
          if (token.cancelled) return;
          var idx = Math.floor((now - start) / (1000 / 30)) % frames.length;
          draw(canvas, frames, idx, size);
          token.raf = requestAnimationFrame(loop);
        }
        token.raf = requestAnimationFrame(loop);
      });
    }).catch(report);
  }

  /* 静态合成单帧：用于小缩略图（head 合成 / body 合成） */
  function renderStatic(canvas, hero, which, scale) {
    if (!canvas || !canvas.getContext) return;
    load().then(function (data) {
      var color = num(hero.color, 1);
      var list;
      if (which === 'head') list = headLayers(data, frameOf(data, 'headBase', num(hero.head, 1) + color - 1), hero);
      else list = bodyLayers(data, frameOf(data, 'bodyBase', num(hero.body, 1) + color - 1), hero);
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      list.forEach(function (layer) {
        var m = data.parts[layer.role];
        var reg = m.registration || [0, 0];
        var sx = layer.matrix[0], sy = layer.matrix[1];
        var x = layer.matrix[4] - sx * reg[0];
        var y = layer.matrix[5] - sy * reg[1];
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + m.cw * sx); maxY = Math.max(maxY, y + m.ch * sy);
      });
      var w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
      var k = Number.isFinite(Number(scale)) && Number(scale) > 0 ? Number(scale) : 3;
      canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      list.forEach(function (layer) {
        var m = data.parts[layer.role];
        var reg = m.registration || [0, 0];
        var sx = layer.matrix[0], sy = layer.matrix[1];
        var x = layer.matrix[4] - sx * reg[0] - minX;
        var y = layer.matrix[5] - sy * reg[1] - minY;
        var img = data.images[layer.role];
        var idx = layer.frame - 1, col = idx % m.cols, row = Math.floor(idx / m.cols);
        ctx.drawImage(img, col * m.cw, row * m.ch, m.cw, m.ch, x, y, m.cw * sx, m.ch * sy);
      });
      canvas.dataset.ready = '1';
    }).catch(report);
  }

  /* 同步描述当前外观用到的帧与图层，需要 load() 已完成 */
  function describe(hero) {
    if (!cache) return null;
    var color = num(hero.color, 1);
    var headFrame = frameOf(cache, 'headBase', num(hero.head, 1) + color - 1);
    var bodyFrame = frameOf(cache, 'bodyBase', num(hero.body, 1) + color - 1);
    return {
      headFrame: headFrame,
      bodyFrame: bodyFrame,
      head: headLayers(cache, headFrame, hero),
      body: bodyLayers(cache, bodyFrame, hero)
    };
  }

  return {mount: mount, load: load, renderStatic: renderStatic, describe: describe};
});
