/*
 * 外观示意预览：根据职业、肤色、发型、面部、配色等字段生成风格化 SVG 头像。
 *
 * 说明：这里不逐帧还原 SWF 里的 UnitMC 精灵（head/body 是动画帧号），
 * 只把存档字段转成可读的视觉反馈；真实游戏外观仍以游戏内资源为准。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SFH3Avatar = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SKIN = ['#f2c9a2', '#e7b189', '#d99a70', '#c37f56', '#a96543', '#8c4f34', '#f7ddc5', '#d8a27b'];

  var CLOTH = [
    {main: '#6a7a45', dark: '#48562d', accent: '#c7b45a'},
    {main: '#3f607c', dark: '#2a4157', accent: '#8fc7e8'},
    {main: '#7d4141', dark: '#552b2b', accent: '#e08a72'},
    {main: '#5d4a7d', dark: '#3e3158', accent: '#b9a3e0'},
    {main: '#4a5058', dark: '#2f343a', accent: '#aab5c0'},
    {main: '#8a6a48', dark: '#5f472f', accent: '#dfc08e'}
  ];

  var HAIR = [
    {color: '#7a4a2a', style: 'pony'},
    {color: '#22242a', style: 'pony'},
    {color: '#c9a35a', style: 'pony'},
    {color: '#5a3826', style: 'pony'},
    {color: '#d9b45a', style: 'pony'},
    {color: '#3a3f47', style: 'pony'},
    {color: '#b35a2a', style: 'pony'},
    {color: '#7a5a3a', style: 'pony'},
    {color: '#5a3826', style: 'short'},
    {color: '#b35a2a', style: 'short'},
    {color: '#22242a', style: 'short'},
    {color: '#c9a35a', style: 'short'},
    {color: '#6b3f2a', style: 'pony'}
  ];

  function clampInt(value, min, max, fallback) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = fallback;
    n = Math.trunc(n);
    return Math.max(min, Math.min(max, n));
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch];
    });
  }

  function faceMarkup(face) {
    var ink = '#241712';
    var s = '<g stroke="' + ink + '" stroke-width="2" stroke-linecap="round" fill="none">';
    if (face === 2) {
      s += '<path d="M86 71 Q90 66 94 71"/>';
      s += '<path d="M106 71 Q110 66 114 71"/>';
      s += '<path d="M86 64 Q90 62 94 64"/>';
      s += '<path d="M106 64 Q110 62 114 64"/>';
    } else if (face === 3) {
      s += '<path d="M86 70 L94 72"/>';
      s += '<path d="M106 72 L114 70"/>';
      s += '<path d="M85 63 L95 66"/>';
      s += '<path d="M105 66 L115 63"/>';
    } else {
      s += '<ellipse cx="90" cy="70" rx="3.1" ry="3.8" fill="' + ink + '" stroke="none"/>';
      s += '<ellipse cx="110" cy="70" rx="3.1" ry="3.8" fill="' + ink + '" stroke="none"/>';
      s += '<circle cx="91.4" cy="68.8" r="1" fill="#fff" stroke="none" opacity=".85"/>';
      s += '<circle cx="111.4" cy="68.8" r="1" fill="#fff" stroke="none" opacity=".85"/>';
      s += '<path d="M85 63 Q90 60 95 62"/>';
      s += '<path d="M105 62 Q110 60 115 63"/>';
    }
    s += '<path d="M100 73 L98 80 L102 80"/>';
    if (face === 2) s += '<path d="M92 85 Q100 92 108 85"/>';
    else if (face === 3) s += '<path d="M92 87 L108 87"/>';
    else s += '<path d="M92 86 Q100 90 108 86"/>';
    s += '</g>';
    return s;
  }

  function hairBack(hair) {
    if (hair.style === 'pony') {
      return '<path d="M74 66 Q48 68 44 90 Q42 102 56 106 Q52 86 64 74 Z" fill="' + hair.color + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M126 66 Q140 72 138 88 Q136 98 128 102 Q130 84 124 76 Z" fill="' + hair.color + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>';
    }
    return '<path d="M74 66 Q74 42 100 40 Q126 42 126 66 Q116 54 100 52 Q84 54 74 66 Z" fill="' + hair.color + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>';
  }

  function hairFront(hair) {
    return '<path d="M76 60 Q84 48 100 46 Q116 48 124 60 Q112 56 100 56 Q88 56 76 60 Z" fill="' + hair.color + '" stroke="#151a1f" stroke-width="2" stroke-linejoin="round"/>';
  }

  function headBase(skin, hair, face) {
    var s = hairBack(hair);
    s += '<ellipse cx="74" cy="76" rx="5" ry="7" fill="' + skin + '" stroke="#151a1f" stroke-width="2"/>';
    s += '<ellipse cx="126" cy="76" rx="5" ry="7" fill="' + skin + '" stroke="#151a1f" stroke-width="2"/>';
    s += '<ellipse cx="100" cy="72" rx="26" ry="30" fill="' + skin + '" stroke="#151a1f" stroke-width="2.5"/>';
    s += '<ellipse cx="100" cy="86" rx="15" ry="9" fill="#000" opacity=".05"/>';
    s += hairFront(hair);
    s += faceMarkup(face);
    return s;
  }

  function headgear(cls, c, skin, hair) {
    switch (cls) {
      case 'eli':
        return '<path d="M68 64 Q72 36 100 34 Q128 36 132 64 L128 72 Q114 60 100 60 Q86 60 72 72 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<path d="M78 66 Q100 58 122 66 L120 74 Q100 66 80 74 Z" fill="#7fd7ff" opacity=".9" stroke="#151a1f" stroke-width="1.5"/>' +
          '<circle cx="124" cy="56" r="3" fill="#7fd7ff"/>';
      case 'jug':
        return '<path d="M66 64 Q68 32 100 30 Q132 32 134 64 L132 82 Q116 72 100 72 Q84 72 68 82 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<path d="M74 70 Q100 62 126 70 L124 80 Q100 74 76 80 Z" fill="#2a2e33" stroke="#151a1f" stroke-width="1.6"/>' +
          '<rect x="63" y="70" width="9" height="18" rx="3" fill="' + c.main + '" stroke="#151a1f" stroke-width="1.6"/>' +
          '<rect x="128" y="70" width="9" height="18" rx="3" fill="' + c.main + '" stroke="#151a1f" stroke-width="1.6"/>';
      case 'mer':
        return '<path d="M72 60 Q86 46 100 46 Q114 46 128 60 L126 68 Q112 56 100 56 Q88 56 74 68 Z" fill="' + c.accent + '" stroke="#151a1f" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M126 62 Q140 64 142 74 Q134 70 128 68 Z" fill="' + c.accent + '" stroke="#151a1f" stroke-width="2"/>';
      case 'sni':
        return '<path d="M68 64 Q70 30 100 30 Q130 30 132 64 L132 86 Q118 74 100 74 Q82 74 68 86 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<circle cx="116" cy="70" r="7" fill="#0e1116" stroke="' + c.accent + '" stroke-width="2"/>' +
          '<circle cx="116" cy="70" r="2" fill="#7fd7ff"/>';
      case 'nin':
        return '<path d="M74 60 Q100 46 126 60 L124 66 Q100 56 76 66 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M76 80 Q100 94 124 80 L124 96 Q100 106 76 96 Z" fill="#20242a" stroke="#151a1f" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M84 88 L116 88" stroke="' + c.accent + '" stroke-width="2" opacity=".8"/>';
      case 'med':
        return '<path d="M72 60 Q74 36 100 34 Q126 36 128 60 L126 70 Q112 56 100 56 Q88 56 74 70 Z" fill="' + c.main + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<rect x="96" y="44" width="8" height="20" rx="2" fill="#e35b5b"/>' +
          '<rect x="90" y="50" width="20" height="8" rx="2" fill="#e35b5b"/>';
      case 'gun':
        return '<ellipse cx="100" cy="56" rx="41" ry="8" fill="' + c.main + '" stroke="#151a1f" stroke-width="2.2"/>' +
          '<path d="M78 56 Q80 34 100 34 Q120 34 122 56 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<rect x="78" y="52" width="44" height="5" rx="2" fill="' + c.accent + '"/>';
      case 'akq':
        return '<path d="M68 60 Q72 30 100 28 Q128 30 132 60 L128 82 Q114 72 100 72 Q86 72 72 82 Z" fill="#9aa4ad" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<path d="M86 56 L114 56 L112 68 L88 68 Z" fill="#14181d" stroke="#151a1f" stroke-width="1.5"/>' +
          '<path d="M100 56 L100 70" stroke="#e7edf3" stroke-width="1.2"/>';
      default:
        return '<path d="M72 62 Q74 40 100 38 Q126 40 128 62 Q114 52 100 52 Q86 52 72 62 Z" fill="' + c.main + '" stroke="#151a1f" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<path d="M118 58 Q140 58 144 66 Q126 70 114 64 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="100" cy="50" r="5" fill="' + c.accent + '" stroke="#151a1f" stroke-width="1.5"/>';
    }
  }

  function bodyGear(cls, c) {
    switch (cls) {
      case 'jug':
        return '<path d="M70 104 Q64 106 62 116 L66 136 Q74 132 78 126 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2"/>' +
          '<path d="M130 104 Q136 106 138 116 L134 136 Q126 132 122 126 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2"/>' +
          '<path d="M84 108 Q100 102 116 108 L114 132 Q100 138 86 132 Z" fill="' + c.accent + '" opacity=".45" stroke="#151a1f" stroke-width="1.5"/>';
      case 'med':
        return '<rect x="96" y="116" width="8" height="24" rx="2" fill="#e35b5b"/>' +
          '<rect x="88" y="124" width="24" height="8" rx="2" fill="#e35b5b"/>' +
          '<path d="M84 106 L84 140" stroke="#e7edf3" stroke-width="2" opacity=".3"/>';
      case 'nin':
        return '<path d="M78 102 Q100 112 122 102 L120 112 Q100 122 80 112 Z" fill="#20242a" stroke="#151a1f" stroke-width="2"/>' +
          '<path d="M122 108 L140 118 L136 124 L120 116 Z" fill="#20242a" stroke="#151a1f" stroke-width="1.8"/>';
      case 'eng':
        return '<rect x="108" y="150" width="15" height="13" rx="3" fill="' + c.dark + '" stroke="#151a1f" stroke-width="1.8"/>' +
          '<path d="M112 150 L112 143" stroke="#151a1f" stroke-width="2"/>' +
          '<circle cx="115" cy="156" r="2.2" fill="' + c.accent + '"/>';
      case 'sni':
        return '<path d="M76 102 Q64 110 62 124 Q74 118 80 114 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="1.8"/>' +
          '<path d="M124 102 Q136 110 138 124 Q126 118 120 114 Z" fill="' + c.dark + '" stroke="#151a1f" stroke-width="1.8"/>' +
          '<path d="M84 112 L116 112" stroke="' + c.accent + '" stroke-width="2" opacity=".5"/>';
      case 'eli':
        return '<path d="M86 112 L114 112" stroke="#7fd7ff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
          '<circle cx="100" cy="112" r="4" fill="#7fd7ff" opacity=".65"/>';
      case 'mer':
        return '<path d="M86 104 L78 150 M114 104 L122 150" stroke="' + c.accent + '" stroke-width="3" opacity=".7"/>' +
          '<rect x="86" y="138" width="28" height="9" rx="3" fill="' + c.dark + '" stroke="#151a1f" stroke-width="1.5"/>';
      case 'gun':
        return '<path d="M80 106 Q100 116 120 106 L126 142 Q100 150 74 142 Z" fill="' + c.dark + '" opacity=".55" stroke="#151a1f" stroke-width="1.5"/>' +
          '<path d="M76 112 Q100 120 124 112" stroke="' + c.accent + '" stroke-width="2" opacity=".7"/>';
      case 'akq':
        return '<path d="M82 106 Q100 112 118 106 L116 134 Q100 140 84 134 Z" fill="#9aa4ad" opacity=".55" stroke="#151a1f" stroke-width="1.6"/>' +
          '<path d="M88 110 L112 110 M88 120 L112 120" stroke="#e7edf3" stroke-width="1.5" opacity=".6"/>';
      default:
        return '<path d="M86 108 L114 108" stroke="' + c.accent + '" stroke-width="2" opacity=".4"/>';
    }
  }

  function render(hero, className) {
    hero = hero || {};
    var cls = String(hero.cls || 'eng');
    var color = clampInt(hero.color, 1, 6, 1);
    var skinIndex = clampInt(hero.skin, 1, 8, 1);
    var hairIndex = clampInt(hero.hair, 1, 13, 1);
    var face = clampInt(hero.face, 1, 3, 1);
    var headFrame = Number.isFinite(Number(hero.head)) ? Math.trunc(Number(hero.head)) : '-';
    var bodyFrame = Number.isFinite(Number(hero.body)) ? Math.trunc(Number(hero.body)) : '-';
    var level = Number.isFinite(Number(hero.level)) ? Math.trunc(Number(hero.level)) : '-';
    var c = CLOTH[color - 1];
    var skin = SKIN[skinIndex - 1];
    var hair = HAIR[hairIndex - 1];
    var title = esc(className || cls);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" role="img" aria-label="' + title + ' 外观示意">';
    svg += '<defs><radialGradient id="avBg" cx="50%" cy="32%" r="72%"><stop offset="0" stop-color="#22313f"/><stop offset="1" stop-color="#0b1015"/></radialGradient></defs>';
    svg += '<rect width="200" height="240" fill="url(#avBg)"/>';
    svg += '<circle cx="100" cy="100" r="72" fill="' + c.main + '" opacity=".08"/>';
    svg += '<path d="M0 206 H200" stroke="#ffffff" stroke-opacity=".06"/>';
    svg += '<ellipse cx="100" cy="218" rx="46" ry="8" fill="#000" opacity=".35"/>';
    svg += '<text x="10" y="16" fill="#8b97a8" font-size="8" font-family="monospace">HEAD ' + headFrame + ' · BODY ' + bodyFrame + '</text>';
    svg += '<text x="100" y="232" fill="#c7d1dc" font-size="9" text-anchor="middle" font-family="sans-serif" font-weight="600">' + title + ' · LV ' + level + '</text>';
    svg += '<rect x="80" y="168" width="16" height="40" rx="8" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2"/>';
    svg += '<rect x="104" y="168" width="16" height="40" rx="8" fill="' + c.dark + '" stroke="#151a1f" stroke-width="2"/>';
    svg += '<rect x="75" y="204" width="24" height="10" rx="5" fill="#23282e" stroke="#151a1f" stroke-width="1.8"/>';
    svg += '<rect x="101" y="204" width="24" height="10" rx="5" fill="#23282e" stroke="#151a1f" stroke-width="1.8"/>';
    svg += '<path d="M78 102 Q100 94 122 102 L128 160 Q100 170 72 160 Z" fill="' + c.main + '" stroke="#151a1f" stroke-width="2.5" stroke-linejoin="round"/>';
    svg += '<rect x="76" y="152" width="48" height="9" rx="4" fill="#23282e" stroke="#151a1f" stroke-width="1.5"/>';
    svg += '<rect x="96" y="152" width="8" height="9" fill="' + c.accent + '"/>';
    svg += '<path d="M78 108 Q64 120 65 146" fill="none" stroke="' + c.dark + '" stroke-width="13" stroke-linecap="round"/>';
    svg += '<path d="M122 108 Q136 120 135 146" fill="none" stroke="' + c.dark + '" stroke-width="13" stroke-linecap="round"/>';
    svg += '<circle cx="65" cy="150" r="6" fill="' + skin + '" stroke="#151a1f" stroke-width="2"/>';
    svg += '<circle cx="135" cy="150" r="6" fill="' + skin + '" stroke="#151a1f" stroke-width="2"/>';
    svg += bodyGear(cls, c);
    svg += '<rect x="94" y="92" width="12" height="14" rx="5" fill="' + skin + '" stroke="#151a1f" stroke-width="2"/>';
    svg += headBase(skin, hair, face);
    svg += headgear(cls, c, skin, hair);
    svg += '</svg>';
    return svg;
  }

  return {render: render, palettes: {cloth: CLOTH, skin: SKIN, hair: HAIR}};
});
