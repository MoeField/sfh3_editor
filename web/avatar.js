/*
 * 外观素材索引：把导出的 SFH3 精灵表映射到 head/body/hair/face/skin 字段。
 *
 * 素材来自 FFDec 从英文版 SWF 导出的 UnitMC 子精灵：
 *   head  (chid 1923, 276 帧, 52x44)
 *   body  (chid 1545, 333 帧, 121x134)
 *   hair  (chid 1755, 12 帧, 48x24)
 *   face  (chid 1742, 3 帧, 26x24)
 *   skin  (chid 1371, 8 帧, 24x32)
 *
 * 这些是真实的游戏素材，不是手绘 SVG。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SFH3Avatar = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CLOTH = [
    {main: '#6a7a45'}, {main: '#3f607c'}, {main: '#7d4141'},
    {main: '#5d4a7d'}, {main: '#4a5058'}, {main: '#8a6a48'}
  ];
  // 肤色 1..8 的实际主色，取自 skin 精灵表每一帧的最大不透明色块
  var SKIN = ['#edded0', '#eacfb4', '#ffd4a4', '#e9bb6d', '#f7e0a5', '#e8ac7a', '#c08b63', '#b4620f'];

  var SHEETS = {
    head: {file: 'assets/head.png', cw: 52, ch: 44, cols: 16, count: 276},
    body: {file: 'assets/body.png', cw: 121, ch: 134, cols: 16, count: 333},
    hair: {file: 'assets/hair.png', cw: 48, ch: 24, cols: 12, count: 12},
    face: {file: 'assets/face.png', cw: 26, ch: 24, cols: 3, count: 3},
    skin: {file: 'assets/skin.png', cw: 24, ch: 32, cols: 8, count: 8}
  };

  function clampFrame(value, count) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = 1;
    n = Math.trunc(n);
    return Math.max(1, Math.min(count, n));
  }

  function rawHead(head, color) {
    return Number(head) + Number(color) - 1;
  }

  function rawBody(body, color) {
    return Number(body) + Number(color) - 1;
  }

  function headFrame(head, color) {
    return clampFrame(rawHead(head, color), SHEETS.head.count);
  }

  function bodyFrame(body, color) {
    return clampFrame(rawBody(body, color), SHEETS.body.count);
  }

  function frameInfo(sheetName, requested) {
    var s = SHEETS[sheetName];
    var n = Number(requested);
    return {
      requested: n,
      display: clampFrame(n, s.count),
      valid: Number.isInteger(n) && n >= 1 && n <= s.count,
      count: s.count
    };
  }

  function hairFrame(hair) {
    var n = Number.isFinite(Number(hair)) ? Math.trunc(Number(hair)) : 1;
    // 官方随机范围 1..12；starter1 的 hair=13 没有独立精灵帧，退回 12。
    if (n === 13) n = 12;
    return clampFrame(n, SHEETS.hair.count);
  }

  function faceFrame(face) {
    return clampFrame(face, SHEETS.face.count);
  }

  function skinFrame(skin) {
    return clampFrame(skin, SHEETS.skin.count);
  }

  function style(sheetName, frame, scale) {
    var s = SHEETS[sheetName];
    if (!s) throw new Error('未知精灵表：' + sheetName);
    scale = Number.isFinite(Number(scale)) ? Number(scale) : 1;
    var f = clampFrame(frame, s.count);
    var col = (f - 1) % s.cols;
    var row = Math.floor((f - 1) / s.cols);
    var rows = Math.ceil(s.count / s.cols);
    var w = s.cw * scale;
    var h = s.ch * scale;
    return 'width:' + w + 'px;height:' + h + 'px;' +
      "background-image:url('" + s.file + "');" +
      'background-repeat:no-repeat;' +
      'background-size:' + (s.cw * s.cols * scale) + 'px ' + (s.ch * rows * scale) + 'px;' +
      'background-position:' + (-col * s.cw * scale) + 'px ' + (-row * s.ch * scale) + 'px;' +
      'image-rendering:pixelated;';
  }

  return {
    sheets: SHEETS,
    style: style,
    headFrame: headFrame,
    bodyFrame: bodyFrame,
    rawHead: rawHead,
    rawBody: rawBody,
    frameInfo: frameInfo,
    hairFrame: hairFrame,
    faceFrame: faceFrame,
    skinFrame: skinFrame,
    clampFrame: clampFrame,
    palettes: {cloth: CLOTH, skin: SKIN}
  };
});
