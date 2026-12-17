(function () {
  'use strict';

  var AmfSol = window.AmfSol;
  var DATA = window.SFH3_DATA;
  var Core = window.SFH3Core;
  var Avatar = window.SFH3Avatar;
  if (!AmfSol || !DATA || !Core || !Avatar) throw new Error('存档编解码器、游戏数据、核心逻辑或外观预览未加载');
  Core.init(DATA);
  var build = window.SFH3_BUILD || 'dev';
  var buildEl = document.getElementById('buildVersion');
  if (buildEl) buildEl.textContent = 'v' + build;
  if (build !== 'dev') document.title = '战火英雄3 存档编辑器 · v' + build;
  var AmfInt = AmfSol.AmfInt;
  var Amf3Value = AmfSol.Amf3Value;
  var AmfByteArray = AmfSol.AmfByteArray;
  var uid = 0;

  var state = {
    parsed: null,
    fileName: '',
    fileHandle: null,
    profile: 'english',
    detectedProfile: 'english',
    tab: 'basic',
    dirty: false,
    allowErrors: false,
    layers: null,
    diagnostics: {errors: [], warnings: [], infos: []},
    heroIndex: 0,
    inventoryCategory: 0,
    inventoryIndex: 0,
    storeIndex: 0,
    rewardIndex: 0,
    rewardAddType: 'weapon'
  };

  var els = {};
  ['empty', 'workspace', 'dropZone', 'fileInput', 'openBtn', 'saveBtn', 'downloadBtn', 'jsonBtn',
    'profileSelect', 'navList', 'fileInfo', 'pageTitle', 'note', 'content', 'statusText',
    'dirtyFlag', 'modal', 'modalClose', 'jsonEditor', 'applyJsonBtn'].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  // ---------------------------------------------------------------- 通用工具

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch];
    });
  }

  function intVal(value) {
    return Core.intVal(value);
  }

  function numberVal(value) {
    return Core.numberVal(value);
  }

  function toInt(value, fallback, min, max) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = fallback == null ? 0 : fallback;
    n = Math.trunc(n);
    if (min != null) n = Math.max(min, n);
    if (max != null) n = Math.min(max, n);
    return n;
  }

  function toNumber(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : (fallback || 0);
  }

  function makeIntLike(value, sample) {
    var raw = value instanceof AmfInt ? value.value : value;
    var n = Math.trunc(Number(raw));
    if (!Number.isFinite(n)) n = 0;
    var useInt = sample instanceof AmfInt || sample === undefined;
    if (useInt && n >= -268435456 && n <= 268435455) return new AmfInt(n);
    return n;
  }

  function setNumericLike(original, value, min, max) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = intVal(original);
    n = Math.trunc(n);
    if (min != null) n = Math.max(min, n);
    if (max != null) n = Math.min(max, n);
    if (original instanceof AmfInt) {
      return n >= -268435456 && n <= 268435455 ? new AmfInt(n) : n;
    }
    if (original === undefined) return makeIntLike(n, undefined);
    return n;
  }

  function cloneValue(value, seen) {
    if (value instanceof AmfInt) return new AmfInt(value.value);
    if (value instanceof Amf3Value) return new Amf3Value(cloneValue(value.value, seen));
    if (value instanceof AmfByteArray) return new AmfByteArray(value.bytes.slice());
    if (value instanceof Date) return new Date(value.getTime());
    if (Array.isArray(value)) {
      if (!seen) seen = new Map();
      if (seen.has(value)) return seen.get(value);
      var list = [];
      seen.set(value, list);
      value.forEach(function (item) { list.push(cloneValue(item, seen)); });
      return list;
    }
    if (value && typeof value === 'object') {
      if (!seen) seen = new Map();
      if (seen.has(value)) return seen.get(value);
      var proto = Object.getPrototypeOf(value);
      var out = Object.create(proto === null ? null : Object.prototype);
      seen.set(value, out);
      Object.keys(value).forEach(function (key) { out[key] = cloneValue(value[key], seen); });
      Object.getOwnPropertySymbols(value).forEach(function (key) { out[key] = value[key]; });
      return out;
    }
    return value;
  }

  function cloneEntries(entries) {
    var out = new Map();
    entries.forEach(function (value, key) { out.set(key, cloneValue(value)); });
    return out;
  }

  function entry(key) { return state.parsed.entries.get(key); }
  function heroes() { var value = entry('heroes'); return Array.isArray(value) ? value : []; }
  function items() { var value = entry('items'); return Array.isArray(value) ? value : []; }
  function currentHero() { return heroes()[state.heroIndex]; }
  function profileInfo() { return Core.profile(state.profile); }

  function weaponName(weapon) {
    if (!weapon) return '';
    var def = Core.weaponById(weapon.id);
    var base = def ? Core.weaponName(state.profile, def) : (weapon.name || weapon.id || '');
    if (intVal(weapon.rarity) === 3 && def && def.namePerf) return def.namePerf;
    return base;
  }

  function weaponLabel(weapon) {
    if (!weapon) return '';
    var def = Core.weaponById(weapon.id);
    var saveId = def ? Core.saveWeaponId(state.profile, def) : (weapon.id || '');
    return weaponName(weapon) + ' [' + saveId + ']';
  }

  function perkName(id) {
    return Core.perkName(state.profile, id);
  }

  function perkDesc(perk) {
    return String((perk && perk.desc) || '').replace(/\\'/g, "'");
  }

  function armorName(id) {
    return Core.armorName(state.profile, id);
  }

  function className(id) {
    return Core.className(state.profile, id);
  }

  function field(label, control) {
    return '<div class="field"><label>' + esc(label) + '</label>' + control + '</div>';
  }

  function optionTags(values, current, labeler) {
    var seen = new Set();
    var html = values.map(function (value) {
      var key = String(value);
      seen.add(key);
      return '<option value="' + esc(key) + '"' + (key === String(current) ? ' selected' : '') + '>' +
        esc(labeler ? labeler(value) : value) + '</option>';
    });
    if (current != null && !seen.has(String(current))) {
      html.unshift('<option value="' + esc(current) + '" selected>保留未知：' + esc(current) + '</option>');
    }
    return html.join('');
  }

  function optionGroups(groups, current) {
    var seen = new Set();
    var html = '';
    groups.forEach(function (group) {
      if (!group.items.length) return;
      html += '<optgroup label="' + esc(group.label) + '">';
      group.items.forEach(function (item) {
        var key = String(item.value);
        seen.add(key);
        html += '<option value="' + esc(key) + '"' + (key === String(current) ? ' selected' : '') +
          (item.title ? ' title="' + esc(item.title) + '"' : '') + '>' +
          esc(item.label) + '</option>';
      });
      html += '</optgroup>';
    });
    if (current != null && current !== '' && !seen.has(String(current))) {
      html = '<option value="' + esc(current) + '" selected>保留未知：' + esc(current) + '</option>' + html;
    }
    return html;
  }

  function setStatus(message, type) {
    els.statusText.textContent = message;
    els.statusText.className = 'msg' + (type ? ' ' + type : '');
  }

  function markDirty() {
    state.dirty = true;
    els.dirtyFlag.hidden = false;
    refreshDiagnostics(false);
  }

  function refreshDiagnostics(renderList) {
    if (!state.parsed) return state.diagnostics;
    state.diagnostics = Core.analyze(state.parsed.entries);
    if (renderList && state.tab === 'diagnostics') render();
    return state.diagnostics;
  }

  function diagnosticsCounts() {
    var d = state.diagnostics || {errors: [], warnings: []};
    return d.errors.length + ' 个错误 · ' + d.warnings.length + ' 个警告';
  }

  function downloadName() {
    var base = (state.parsed && state.parsed.name) ? state.parsed.name : state.fileName.replace(/\.sol$/i, '');
    return base + '.sol';
  }

  function isSolName(name) {
    return /^SFH3_SO_/.test(name || '');
  }

  function describeWeapon(weapon) {
    if (!weapon || typeof weapon !== 'object') return '（空）';
    var definition = Core.weaponById(weapon.id);
    var text = definition ? weaponLabel(definition) : String(weapon.id);
    return text + ' · Lv.' + intVal(weapon.level) + ' · 品质 ' + intVal(weapon.rarity) + ' · 强化 ' + intVal(weapon.upgrades);
  }

  function describeItem(value) {
    if (value == null) return '（空）';
    if (typeof value === 'number' || Core.isAmfInt(value)) return '资金 $' + numberVal(value);
    if (typeof value === 'object') return describeWeapon(value);
    if (value === 'features') return '基地功能：features';
    if (typeof value === 'string' && value.charAt(0) === '$') {
      var cls = Core.classBase(value.slice(1));
      return '独特职业：' + (cls ? className(cls.id) : value);
    }
    var weapon = Core.weaponById(value);
    if (weapon) return '武器蓝图：' + weaponLabel(weapon);
    if (Core.classBase(value)) return '职业解锁：' + className(value);
    var perk = Core.perkById(value);
    if (perk) return '词条：' + perkName(value) + '（type ' + perk.type + '）';
    return String(value);
  }

  // ---------------------------------------------------------------- 读取与诊断

  function detectProfile(parsed) {
    if (/_MHHF$/i.test(parsed.name || '')) return 'u77';
    var translated = new Set(DATA.weapons.filter(function (weapon) {
      return weapon.id !== weapon.u77Id;
    }).map(function (weapon) { return weapon.u77Id; }));
    var found = false;
    var seen = new WeakSet();
    function inspect(value) {
      if (found || !value) return;
      if (Array.isArray(value)) return value.forEach(inspect);
      if (typeof value === 'object') {
        if (seen.has(value)) return;
        seen.add(value);
        if (typeof value.id === 'string' && translated.has(value.id)) found = true;
        Object.keys(value).forEach(function (key) { inspect(value[key]); });
      }
    }
    parsed.entries.forEach(inspect);
    if (found) return 'u77';
    var list = parsed.entries.get('heroes');
    if (Array.isArray(list)) {
      var xbkpSignature = list.some(function (hero) {
        if (!hero || typeof hero !== 'object') return false;
        return (hero.cls === 'eng' && hero.trait === 'turret1' && hero.streak === 'rockettur') ||
          (hero.cls === 'akq' && hero.trait === 'focus' && hero.flaw === 'luck1');
      });
      if (xbkpSignature) return 'xbkp';
    }
    return 'english';
  }

  async function openFile() {
    if (window.showOpenFilePicker) {
      try {
        var handles = await window.showOpenFilePicker({
          multiple: false,
          types: [{description: '战火英雄3 存档', accept: {'application/octet-stream': ['.sol']}}]
        });
        var file = await handles[0].getFile();
        await loadFile(file, handles[0]);
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
        // 权限或实现受限时回退到普通文件选择框。
      }
    }
    els.fileInput.value = '';
    els.fileInput.click();
  }

  function updateSaveButton() {
    var canWrite = !!(state.parsed && state.fileHandle && state.fileHandle.createWritable);
    els.saveBtn.disabled = !canWrite;
    els.saveBtn.textContent = canWrite ? '保存到原文件' : '原地保存不可用';
    els.saveBtn.title = canWrite ? '校验通过后直接覆盖已打开的原文件' : '请通过“打开存档”按钮选择文件；拖放或当前浏览器不提供写入权限';
  }

  async function loadFile(file, handle) {
    if (!file) return;
    if (state.dirty && !window.confirm('当前修改尚未导出，继续打开将丢失这些修改。确定继续？')) return;
    setStatus('正在读取 ' + file.name + '…');
    try {
      var bytes = new Uint8Array(await file.arrayBuffer());
      var parsed = AmfSol.parseAuto(bytes);
      if (parsed.kind !== 'sol') throw new Error('SFH3 使用 .sol，不接受二代裸 AMF3 文件');
      if (parsed.encoding !== AmfSol.AMF3) throw new Error('SFH3 存档应为 AMF3 编码');
      if (!isSolName(parsed.name)) throw new Error('SOL 名不是 SFH3_SO_*');
      state.parsed = parsed;
      state.fileName = file.name;
      state.fileHandle = handle || null;
      state.profile = detectProfile(parsed);
      state.detectedProfile = state.profile;
      state.diagnostics = Core.analyze(parsed.entries);
      state.tab = state.diagnostics.errors.length ? 'diagnostics' : 'basic';
      state.heroIndex = 0;
      state.inventoryCategory = 0;
      state.inventoryIndex = 0;
      state.storeIndex = 0;
      state.rewardIndex = 0;
      state.dirty = false;
      state.allowErrors = false;
      els.dirtyFlag.hidden = true;
      els.profileSelect.value = state.profile;
      els.empty.hidden = true;
      els.workspace.hidden = false;
      els.downloadBtn.disabled = false;
      els.jsonBtn.disabled = false;
      updateSaveButton();
      render();
      var counts = state.diagnostics;
      if (counts.errors.length) {
        setStatus('已读取 ' + file.name + '：' + counts.errors.length + ' 个结构错误、' +
          counts.warnings.length + ' 个警告。可在“诊断”页查看；修复前导出会被阻止。', 'err');
      } else if (counts.warnings.length) {
        setStatus('已读取 ' + file.name + '：' + counts.warnings.length + ' 个警告（可正常导出）。', 'warn');
      } else {
        setStatus('已读取 ' + file.name + '（' + bytes.length + ' 字节）。' +
          (state.fileHandle ? '修改后可保存到原文件。' : '当前打开方式不能原地写回，请下载副本。'), 'ok');
      }
    } catch (error) {
      setStatus('读取失败：' + error.message, 'err');
    } finally {
      els.fileInput.value = '';
    }
  }

  // ---------------------------------------------------------------- 页面渲染

  var pageInfo = {
    basic: ['基础与队伍', '直接修改基础数值与出战队列，不限制资金、天数或解锁条件。'],
    heroes: ['英雄与装备', '管理英雄、技能、缺陷和装备；跨类型词条会保留但会提示。'],
    inventory: ['背包', '每类游戏的常规容量为 24；武器只保存 ID、品质、等级和强化位。'],
    store: ['商店', '商店数组允许武器对象与模组字符串混合，原有顺序会被保留。'],
    progress: ['关卡与解锁', '关卡是 0～3 的难度进度，不是布尔值；蓝图使用 type<11 的 itemAr 下标。'],
    rewards: ['奖励与待领取', 'mapItem 是待领取队列；storeItem/workshopItem 有原版读档缺陷，编辑前请阅读提示。'],
    diagnostics: ['存档诊断', '检查结构、ID 引用和原版读档行为；错误会阻止导出，警告只提示。']
  };

  function render() {
    if (!state.parsed) return;
    var info = pageInfo[state.tab] || pageInfo.basic;
    els.pageTitle.textContent = info[0];
    els.note.textContent = info[1];
    els.navList.querySelectorAll('[data-tab]').forEach(function (button) {
      button.classList.toggle('active', button.dataset.tab === state.tab);
    });
    renderFileInfo();
    if (state.tab === 'basic') renderBasic();
    else if (state.tab === 'heroes') renderHeroes();
    else if (state.tab === 'inventory') renderInventory();
    else if (state.tab === 'store') renderStore();
    else if (state.tab === 'progress') renderProgress();
    else if (state.tab === 'rewards') renderRewards();
    else if (state.tab === 'diagnostics') renderDiagnostics();
  }

  function renderFileInfo() {
    var d = state.diagnostics || {errors: [], warnings: []};
    var rows = [
      ['文件', state.fileName],
      ['SOL 名', state.parsed.name],
      ['编码', 'AMF3 · ' + state.parsed.bytes.length + ' 字节'],
      ['数据版本', profileInfo().label + (state.detectedProfile === state.profile ? '（自动检测）' : '（手动）')],
      ['诊断', d.errors.length + ' 错误 · ' + d.warnings.length + ' 警告'],
      ['概况', heroes().length + ' 名英雄 · 第 ' + intVal(entry('day')) + ' 天']
    ];
    els.fileInfo.innerHTML = rows.map(function (row) {
      return '<div class="k">' + esc(row[0]) + '</div><div class="v">' + esc(row[1]) + '</div>';
    }).join('');
  }

  function rootInputBindings() {
    els.content.querySelectorAll('[data-root]').forEach(function (input) {
      input.addEventListener('change', function () {
        var key = input.dataset.root;
        var kind = input.dataset.kind || 'string';
        var original = entry(key);
        var value;
        if (kind === 'bool') value = input.checked;
        else if (kind === 'int') {
          var min = input.hasAttribute('data-min') ? Number(input.getAttribute('data-min')) : null;
          var max = input.hasAttribute('data-max') ? Number(input.getAttribute('data-max')) : null;
          value = setNumericLike(original, input.value, min, max);
        } else if (kind === 'number') value = toNumber(input.value, numberVal(original));
        else value = input.value;
        state.parsed.entries.set(key, value);
        markDirty();
        renderFileInfo();
      });
    });
  }

  function diagnosticsSummaryCard() {
    var d = state.diagnostics || {errors: [], warnings: [], infos: []};
    var list = d.errors.concat(d.warnings).slice(0, 6).map(function (item) {
      return '<li>' + esc(item.message) + (item.path ? ' <code>' + esc(item.path) + '</code>' : '') + '</li>';
    }).join('');
    return '<div class="card"><div class="card-head"><div class="card-title">存档诊断</div>' +
      '<span class="badge">' + (d.errors.length ? '错误 ' + d.errors.length : '无错误') + '</span>' +
      '<span class="badge">警告 ' + d.warnings.length + '</span><div class="spacer"></div>' +
      '<button data-goto-diagnostics>查看全部</button></div>' +
      (list ? '<ul class="diag-list">' + list + '</ul>' : '<div class="muted">未发现结构性问题。</div>') +
      (d.errors.length ? '<div class="hint" style="color:var(--err);margin-top:8px">存在结构错误时，导出会被阻止；可在诊断页勾选“允许导出带错误存档”。</div>' : '') +
      '</div>';
  }

  function bindDiagnosticsCard() {
    var button = els.content.querySelector('[data-goto-diagnostics]');
    if (button) button.addEventListener('click', function () { state.tab = 'diagnostics'; render(); });
  }

  function renderBasic() {
    var squadRaw = entry('squad');
    var squad = Array.isArray(squadRaw) ? squadRaw.map(intVal) : [];
    var squadOk = Array.isArray(squadRaw);
    if (!squad.length) squad = [-1];
    var squadFields = squad.map(function (selected, index) {
      var values = [-1].concat(heroes().map(function (_, heroIndex) { return heroIndex; }));
      return field('位置 ' + (index + 1), '<select data-squad="' + index + '">' +
        optionTags(values, selected, function (value) {
          return value === -1 ? '空位' : (value + 1) + ' · ' + ((heroes()[value] && heroes()[value].name) || '损坏英雄');
        }) + '</select>');
    }).join('');
    var settingsInt = function (key, label, labels) {
      return field(label, '<select data-root="' + key + '" data-kind="int" data-min="0" data-max="2">' +
        optionTags([0, 1, 2], intVal(entry(key)), function (value) { return labels[value]; }) + '</select>');
    };
    els.content.innerHTML =
      '<div class="card"><div class="card-title">存档资源</div><div class="basic-grid">' +
        field('资金', '<input type="number" data-root="funds" data-kind="int" data-min="-2147483648" data-max="2147483647" value="' + numberVal(entry('funds')) + '">') +
        field('天数', '<input type="number" min="1" data-root="day" data-kind="int" data-min="1" data-max="2147483647" value="' + intVal(entry('day')) + '">') +
        settingsInt('graphQual', '画质', ['低', '中', '高']) +
        settingsInt('graphPart', '粒子级别', ['低', '中', '高']) +
        settingsInt('blood', '血腥程度', ['低', '中', '高']) +
        settingsInt('rightclick', '右键功能', ['换弹', '连杀', '换武器']) +
      '</div></div>' +
      '<div class="card"><div class="card-title">设置</div><div class="class-checks">' +
        [['sound', '音效'], ['music', '音乐'], ['voices', '语音'], ['graphLights', '灯光'],
          ['graphGlow', '辉光'], ['screenShake', '屏幕震动'], ['screenBlood', '屏幕血迹']].map(function (pair) {
          return '<label><input type="checkbox" data-root="' + pair[0] + '" data-kind="bool"' +
            (entry(pair[0]) ? ' checked' : '') + '>' + pair[1] + '</label>';
        }).join('') + '</div></div>' +
      '<div class="card"><div class="card-head"><div class="card-title">出战队列</div>' +
        '<span class="hint">-1 表示空位；数组长度会被保留，游戏部署时会按任务 team1 调整</span><div class="spacer"></div>' +
        '<button data-squad-add ' + (!squadOk || squad.length >= 5 ? 'disabled' : '') + '>添加槽位</button>' +
        '<button data-squad-remove ' + (!squadOk || squad.length <= 1 ? 'disabled' : '') + '>移除末位</button></div>' +
        '<div class="form-grid">' + squadFields + '</div></div>' +
      '<div class="card"><div class="card-title">当前概况</div><div class="tools">' +
        '<span class="badge">英雄 ' + heroes().length + ' / 15</span>' +
        '<span class="badge">关卡进度 ' + (Array.isArray(entry('stages')) ? entry('stages').length : 0) + ' / ' + DATA.maxMission + '</span>' +
        '<span class="badge">背包 ' + items().reduce(function (sum, list) { return sum + (Array.isArray(list) ? list.length : 0); }, 0) + ' 件</span>' +
        '<span class="badge">商店 ' + (Array.isArray(entry('storeItems')) ? entry('storeItems').length : 0) + ' 项</span>' +
        '<span class="badge">待领取 ' + (Array.isArray(entry('mapItem')) ? entry('mapItem').length : 0) + ' 项</span></div></div>' +
      diagnosticsSummaryCard();
    rootInputBindings();
    bindDiagnosticsCard();
    els.content.querySelectorAll('[data-squad]').forEach(function (input) {
      input.addEventListener('change', function () {
        var values = Array.from(els.content.querySelectorAll('[data-squad]')).map(function (select) {
          return Number(select.value);
        });
        var positive = values.filter(function (value) { return value >= 0; });
        if (new Set(positive).size !== positive.length) {
          setStatus('出战队列不能重复选择同一英雄。', 'warn');
          input.value = '-1';
          return;
        }
        if (!positive.length) setStatus('当前队列没有英雄；游戏读档可以接受，但部署时可能需要补人。', 'warn');
        state.parsed.entries.set('squad', values.map(function (value, index) {
          return makeIntLike(value, entry('squad')[index]);
        }));
        markDirty();
      });
    });
    var add = els.content.querySelector('[data-squad-add]');
    if (add) add.addEventListener('click', function () {
      var list = entry('squad');
      if (!Array.isArray(list)) return;
      list.push(makeIntLike(-1, list[0]));
      markDirty(); render();
    });
    var remove = els.content.querySelector('[data-squad-remove]');
    if (remove) remove.addEventListener('click', function () {
      var list = entry('squad');
      if (!Array.isArray(list)) return;
      list.pop();
      markDirty(); render();
    });
  }

  // ---------------------------------------------------------------- 英雄

  function perkGroups(primaryType, includeAll) {
    var groups = [];
    var primary = DATA.perks.filter(function (perk) { return perk.type === primaryType; });
    if (primary.length) groups.push({
      label: '本职业技能（type ' + primaryType + '）',
      items: primary.map(function (perk) { return {value: perk.id, label: perkName(perk.id) + ' [' + perk.id + ']'}; })
    });
    if (includeAll) {
      var others = DATA.perks.filter(function (perk) { return perk.type !== primaryType; });
      var byType = {};
      others.forEach(function (perk) {
        if (!byType[perk.type]) byType[perk.type] = [];
        byType[perk.type].push(perk);
      });
      Object.keys(byType).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (type) {
        groups.push({
          label: '其他词条 type ' + type,
          items: byType[type].map(function (perk) { return {value: perk.id, label: perkName(perk.id) + ' [' + perk.id + ']'}; })
        });
      });
    }
    return groups;
  }

  function perkOption(perk, prefix) {
    return {
      value: perk.id,
      label: (prefix ? prefix + ' · ' : '') + perkName(perk.id) + ' [' + perk.id + ']',
      title: perkDesc(perk)
    };
  }

  function groupsByType(perks, prefix) {
    var byType = {};
    perks.forEach(function (perk) {
      if (!byType[perk.type]) byType[perk.type] = [];
      byType[perk.type].push(perk);
    });
    return Object.keys(byType).sort(function (a, b) { return Number(a) - Number(b); }).map(function (type) {
      return {
        label: (prefix || '其他词条') + ' type ' + type + '（可读取）',
        items: byType[type].map(function (perk) { return perkOption(perk); })
      };
    });
  }

  function slotGroups(normalPerks, normalLabel, extraPrefix) {
    var normalIds = new Set(normalPerks.map(function (perk) { return perk.id; }));
    var groups = [];
    if (normalPerks.length) {
      groups.push({
        label: normalLabel,
        items: normalPerks.map(function (perk) { return perkOption(perk); })
      });
    }
    var rest = DATA.perks.filter(function (perk) {
      return perk.type >= 0 && !normalIds.has(perk.id);
    });
    return groups.concat(groupsByType(rest, extraPrefix || '其他词条'));
  }

  function flawGroups() {
    var normal = DATA.perks.filter(function (perk) { return perk.type === 3; });
    var normalIds = new Set(normal.map(function (perk) { return perk.id; }));
    var paired = DATA.perks.filter(function (perk) {
      return perk.type >= 0 && !normalIds.has(perk.id) && perk.clash && normalIds.has(perk.clash);
    });
    var pairedIds = new Set(paired.map(function (perk) { return perk.id; }));
    var other = DATA.perks.filter(function (perk) {
      return perk.type >= 0 && !normalIds.has(perk.id) && !pairedIds.has(perk.id);
    });
    var groups = [{
      label: '正常缺陷（type 3，负向）',
      items: normal.map(function (perk) { return perkOption(perk, '负向'); })
    }];
    if (paired.length) {
      groups.push({
        label: '配对增益（与正常缺陷成对，跨类型可读取）',
        items: paired.map(function (perk) { return perkOption(perk, '正向'); })
      });
    }
    return groups.concat(groupsByType(other, '其他词条'));
  }

  function flawPairTargetsFor(id) {
    var item = Core.perkById(id);
    if (!item) return [];
    if (item.type === 3) return Core.flawCounterparts(id);
    var negative = item.clash ? Core.perkById(item.clash) : null;
    return negative && negative.type === 3 ? [negative] : [];
  }

  function heroPerks(hero) {
    var rows = Array.isArray(hero.perks) ? hero.perks : [];
    return [0, 1, 2].map(function (group) {
      var row = Array.isArray(rows[group]) ? rows[group].slice(0, 3) : [];
      while (row.length < 3) row.push(row.length === 2 ? 0 : 'none');
      return row;
    });
  }

  function wrapHeroPerks(hero) {
    var rows = heroPerks(hero);
    hero.perks = rows.map(function (row) {
      return [row[0], row[1], makeIntLike(row[2], undefined)];
    });
  }

  function wrapHero(hero) {
    hero.level = makeIntLike(hero.level, undefined);
    hero.status = makeIntLike(hero.status, undefined);
    hero.head = makeIntLike(hero.head, undefined);
    hero.body = makeIntLike(hero.body, undefined);
    hero.face = makeIntLike(hero.face, undefined);
    hero.skin = makeIntLike(hero.skin, undefined);
    hero.hair = makeIntLike(hero.hair, undefined);
    hero.color = makeIntLike(hero.color, undefined);
    wrapHeroPerks(hero);
    return hero;
  }

  function wrapWeapon(weapon) {
    weapon.rarity = makeIntLike(weapon.rarity, undefined);
    weapon.level = makeIntLike(weapon.level, undefined);
    weapon.upgrades = makeIntLike(weapon.upgrades, undefined);
    return weapon;
  }

  function adjustSquadAfterDelete(index) {
    var squad = entry('squad').map(intVal).map(function (value) {
      if (value === index) return -1;
      return value > index ? value - 1 : value;
    });
    state.parsed.entries.set('squad', squad.map(function (value, i) {
      return makeIntLike(value, entry('squad')[i]);
    }));
  }

  // ------------------------------------------------ 特殊外观预设（取自 Stats_Classes.newHero）

  var SKIN_PRESETS = [
    {
      label: '开发者（最后一关 Devs de la muerte 的敌人）',
      items: [
        {id: 'justin', label: 'Justin · 忍者外观', note: 'head=body=242，color=1', name: 'Justin', cls: 'nin', color: 1, head: 242, body: 242},
        {id: 'mike', label: 'Mike · 佣兵外观', note: 'head=body=241，color=1', name: 'Mike', cls: 'mer', color: 1, head: 241, body: 241}
      ]
    },
    {
      label: '敌方单位（e*，不可招募）',
      items: [
        {id: 'eNin', label: '敌兵 · 忍者', note: 'nin 帧 61，color=4', cls: 'nin', color: 4, head: 61, body: 61},
        {id: 'eMer', label: '敌兵 · 佣兵', note: 'mer 帧 151；color 在游戏里随机，这里保留当前值', cls: 'mer', head: 151, body: 151},
        {id: 'eMed', label: '敌兵 · 医疗', note: 'med 头 1 / 身 11，color=6', cls: 'med', color: 6, head: 1, body: 11},
        {id: 'eSni', label: '敌兵 · 狙击', note: 'sni 帧 101，color=4', cls: 'sni', color: 4, head: 101, body: 101},
        {id: 'eEli1', label: '敌兵 · 精英 I', note: 'eli 帧 31，color=2', cls: 'eli', color: 2, head: 31, body: 31},
        {id: 'eEli2', label: '敌兵 · 精英 II', note: 'eli 帧 31，color=6', cls: 'eli', color: 6, head: 31, body: 31},
        {id: 'eEli3', label: '敌兵 · 精英 III', note: 'eli 帧 31，color=5', cls: 'eli', color: 5, head: 31, body: 31},
        {id: 'eEli4', label: '敌兵 · 精英 IV', note: 'eli 帧 31，color=1', cls: 'eli', color: 1, head: 31, body: 31},
        {id: 'eEli5', label: '敌兵 · 精英 V', note: 'eli 帧 31，color=3', cls: 'eli', color: 3, head: 31, body: 31}
      ]
    },
    {
      label: '独特职业英雄（$xxx，不可招募）',
      items: [
        {id: '$eng', label: 'Nathan · 工程', note: 'head=body=161，color=2', name: 'Nathan', cls: 'eng', color: 2, head: 161, body: 161},
        {id: '$sni', label: 'Jyn · 狙击', note: 'head=body=171，color=4', name: 'Jyn', cls: 'sni', color: 4, head: 171, body: 171},
        {id: '$jug', label: 'Tower · 重装', note: 'head=body=181，color=4', name: 'Tower', cls: 'jug', color: 4, head: 181, body: 181},
        {id: '$mer', label: 'Dex · 佣兵', note: 'head=body=191，color=1', name: 'Dex', cls: 'mer', color: 1, head: 191, body: 191},
        {id: '$med', label: 'Mayday · 医疗', note: 'head=body=201，color=5', name: 'Mayday', cls: 'med', color: 5, head: 201, body: 201},
        {id: '$gun', label: 'Calamity · 枪手', note: 'head=body=211，color=6', name: 'Calamity', cls: 'gun', color: 6, head: 211, body: 211},
        {id: '$eli', label: 'Fatale · 精英', note: 'head=body=221，color=2', name: 'Fatale', cls: 'eli', color: 2, head: 221, body: 221},
        {id: '$nin', label: 'Evelynn · 忍者', note: 'head=body=231，color=4', name: 'Evelynn', cls: 'nin', color: 4, head: 231, body: 231},
        {id: '$akq', label: 'Rusty · 王牌', note: 'head=body=251，color=5', name: 'Rusty', cls: 'akq', color: 5, head: 251, body: 251}
      ]
    },
    {
      label: '初始英雄（starter1 / starter2）',
      items: [
        {id: 'starter1', label: 'Wesley · 工程', note: 'head 81，color 3，face 3，skin 2，hair 13', name: 'Wesley', cls: 'eng', color: 3, head: 81, body: 81, face: 3, skin: 2, hair: 13},
        {id: 'starter2', label: 'Sanchez · 枪手', note: 'head 51，color 1，face 1，skin 4，hair 1', name: 'Sanchez', cls: 'gun', color: 1, head: 51, body: 51, face: 1, skin: 4, hair: 1}
      ]
    }
  ];

  function presetById(id) {
    for (var i = 0; i < SKIN_PRESETS.length; i++) {
      var items = SKIN_PRESETS[i].items;
      for (var j = 0; j < items.length; j++) {
        if (items[j].id === id) return items[j];
      }
    }
    return null;
  }

  function applySkinPreset(hero, preset, withClass) {
    if (withClass) {
      if (preset.name) hero.name = preset.name;
      if (preset.cls) hero.cls = preset.cls;
    }
    ['color', 'head', 'body', 'face', 'skin', 'hair'].forEach(function (key) {
      if (preset[key] != null) hero[key] = makeIntLike(preset[key], hero[key]);
    });
    wrapHero(hero);
  }

  function clampFrame(value, count) {
    var n = Math.trunc(Number(value));
    if (!Number.isFinite(n) || n < 1) n = 1;
    return Math.min(count, n);
  }

  function frameMeta() {
    return (state.layers && state.layers.meta) || {headFrames: 276, bodyFrames: 333};
  }

  function shownFrames(hero) {
    var meta = frameMeta();
    var color = Number(hero.color);
    if (!Number.isFinite(color)) color = 1;
    var headRaw = Number(hero.head) + color - 1;
    var bodyRaw = Number(hero.body) + color - 1;
    return {
      color: color,
      headRaw: headRaw,
      bodyRaw: bodyRaw,
      head: clampFrame(headRaw, meta.headFrames),
      body: clampFrame(bodyRaw, meta.bodyFrames)
    };
  }

  function headLayerRecord(frame) {
    if (!state.layers) return null;
    return state.layers.head[String(frame)] || null;
  }

  function bodyLayerRecord(frame) {
    if (!state.layers) return null;
    return state.layers.body[String(frame)] || null;
  }

  function stripCount(role) {
    var counts = state.layers && state.layers.counts;
    return (counts && counts[role]) || 1;
  }

  function avatarHero(hero) {
    return {
      cls: hero.cls,
      level: intVal(hero.level),
      head: intVal(hero.head),
      body: intVal(hero.body),
      face: intVal(hero.face),
      skin: intVal(hero.skin),
      hair: intVal(hero.hair),
      color: intVal(hero.color)
    };
  }

  function classFrames(hero) {
    var cls = Core.classById(state.profile, hero.cls) || Core.classById(state.profile, 'eng');
    return (cls.frames || []).map(function (v) { return Number(v); });
  }

  function appearanceMismatch(hero) {
    var frames = classFrames(hero);
    return frames.indexOf(intVal(hero.head)) === -1 || frames.indexOf(intVal(hero.body)) === -1;
  }

  function fixHeroAppearance(hero) {
    var frames = classFrames(hero);
    if (!frames.length) return [];
    var changed = [];
    if (frames.indexOf(intVal(hero.head)) === -1) {
      hero.head = makeIntLike(frames[0], hero.head);
      changed.push('head');
    }
    if (frames.indexOf(intVal(hero.body)) === -1) {
      hero.body = makeIntLike(frames[0], hero.body);
      changed.push('body');
    }
    return changed;
  }

  function readPreviewHero(hero) {
    var out = avatarHero(hero);
    ['head', 'body', 'face', 'skin', 'hair', 'color'].forEach(function (key) {
      var input = els.content.querySelector('[data-h="' + key + '"]');
      if (input) {
        var n = Number(input.value);
        if (Number.isFinite(n)) out[key] = n;
      }
    });
    return out;
  }

  function avatarMeta(hero) {
    var shown = shownFrames(hero);
    var headRec = headLayerRecord(shown.head);
    var rows = [
      ['职业', className(hero.cls)],
      ['等级', hero.level],
      ['头部帧', hero.head + ' + ' + shown.color + ' − 1 = ' + shown.head],
      ['身体帧', hero.body + ' + ' + shown.color + ' − 1 = ' + shown.body],
      ['面部', hero.face + '（' + (headRec ? '本帧生效' : '本帧无面部层') + '）'],
      ['肤色', hero.skin + '（1–8）'],
      ['发型', hero.hair + '（' + (headRec && headRec.h ? '本帧生效' : '本帧无发型层') + '）'],
      ['颜色偏移', hero.color]
    ];
    return rows.map(function (row) {
      return '<span class="badge">' + esc(row[0]) + ' ' + esc(row[1]) + '</span>';
    }).join('');
  }

  function assetPortrait(plain, size) {
    var scale = 2.2 * (Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 1);
    var w = 90 * scale;
    var h = 120 * scale;
    return '<canvas class="asset-canvas" id="heroCanvas" width="' + Math.round(w) + '" height="' + Math.round(h) + '" style="width:' + w + 'px;height:' + h + 'px"></canvas>';
  }

  function weaponIcon(weapon) {
    if (!weapon || !window.SFH3_GUNS) return '';
    var def = Core.weaponById(weapon.id);
    var candidates = [weapon.id];
    if (def) candidates = candidates.concat([def.id, def.name, def.namePerf, def.xbkpName, def.u77Name, def.pzwboyName]);
    var labels = window.SFH3_GUNS.labels || {};
    var key = null;
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] && Object.prototype.hasOwnProperty.call(labels, candidates[i])) { key = candidates[i]; break; }
    }
    if (!key) return '';
    var idx = labels[key];
    var rarity = intVal(weapon.rarity);
    if (rarity >= 0 && rarity <= 3) idx += rarity;
    var cols = window.SFH3_GUNS.cols || 7;
    var cw = window.SFH3_GUNS.cw || 152;
    var ch = window.SFH3_GUNS.ch || 107;
    var rows = window.SFH3_GUNS.rows || Math.ceil(Object.keys(labels).length / cols);
    var scale = 0.5;
    var col = idx % cols;
    var row = Math.floor(idx / cols);
    return '<div class="weapon-icon" style="width:' + (cw * scale) + 'px;height:' + (ch * scale) + 'px;' +
      'background-image:url(\'assets/guns.png\');' +
      'background-size:' + (cw * cols * scale) + 'px ' + (ch * rows * scale) + 'px;' +
      'background-position:' + (-col * cw * scale) + 'px ' + (-row * ch * scale) + 'px;"></div>';
  }

  function weaponShowcase(hero) {
    var slots = [['primary', '主武器'], ['secondary', '副武器']];
    return '<div class="weapon-showcase">' + slots.map(function (slot) {
      var weapon = hero[slot[0]];
      var def = weapon ? Core.weaponById(weapon.id) : null;
      var name = weapon
        ? weaponName(weapon)
        : (slot[0] === 'primary' ? '默认主武器' : '默认副武器');
      var meta = weapon
        ? 'Lv.' + intVal(weapon.level) + ' · 品质 ' + intVal(weapon.rarity) + ' · 强化 ' + intVal(weapon.upgrades)
        : '空（游戏会使用职业默认武器）';
      return '<div class="weapon-slot">' + weaponIcon(weapon) +
        '<div class="weapon-copy"><strong>' + esc(slot[1] + ' · ' + name) + '</strong><small>' +
        esc(meta) + (def && def.type != null ? ' · type ' + esc(def.type) : '') + '</small></div></div>';
    }).join('') + '</div>';
  }

  function mountHeroCanvas(plain) {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas || !window.SFH3HeroRenderer) return;
    var cls = Core.classById(state.profile, plain.cls) || Core.classById(state.profile, 'eng');
    window.SFH3HeroRenderer.mount(canvas, plain, cls.size);
  }

  function mountsThumbs(plain) {
    if (!window.SFH3HeroRenderer) return;
    els.content.querySelectorAll('[data-thumb]').forEach(function (canvas) {
      window.SFH3HeroRenderer.renderStatic(canvas, plain, canvas.dataset.thumb, 2.4);
    });
  }

  function appearanceCheck(hero, cls) {
    var normal = (cls.frames || []).map(function (v) { return Number(v); });
    var shown = shownFrames(hero);
    var headRec = headLayerRecord(shown.head);
    var bodyRec = bodyLayerRecord(shown.body);
    var layers = state.layers;
    var headInClass = normal.indexOf(Number(hero.head)) !== -1;
    var bodyInClass = normal.indexOf(Number(hero.body)) !== -1;
    var lines = [];

    function add(label, text, tone) {
      lines.push('<div class="check-line ' + (tone || '') + '"><b>' + esc(label) + '</b> ' + text + '</div>');
    }

    var normalText = normal.length ? normal.join(' / ') : '无';
    var size = Number.isFinite(Number(cls.size)) ? Number(cls.size) : 1;
    add('缩放', 'Menu 全身预览 3.15 × ' + esc(size) + ' = ' + esc((3.15 * size).toFixed(3)) + '×。', 'ok');

    var headText = esc(hero.head) + ' + ' + esc(shown.color) + ' − 1 = ' + esc(shown.headRaw) +
      ' → 显示第 ' + esc(shown.head) + ' 帧';
    if (String(shown.headRaw) !== String(shown.head)) {
      add('头部', headText + '（超出 1..' + esc(frameMeta().headFrames) + '，<code>gotoAndStop</code> 停在末帧）。', 'warn');
    } else if (!headInClass) {
      add('头部', headText + '，不属于 ' + esc(className(cls.id)) + ' 正常帧 ' + esc(normalText) +
        '，但游戏照常渲染这一帧（独特英雄、敌人、开发者外观都是这样）。', 'ok');
    } else {
      add('头部', headText + '，属于 ' + esc(className(cls.id)) + ' 正常帧 ' + esc(normalText) + '。', 'ok');
    }

    var bodyText = esc(hero.body) + ' + ' + esc(shown.color) + ' − 1 = ' + esc(shown.bodyRaw) +
      ' → 显示第 ' + esc(shown.body) + ' 帧';
    if (String(shown.bodyRaw) !== String(shown.body)) {
      add('身体', bodyText + '（超出 1..' + esc(frameMeta().bodyFrames) + '，停在末帧）。', 'warn');
    } else if (!bodyInClass) {
      add('身体', bodyText + '，不属于本职业正常帧，游戏仍按该帧渲染。', 'ok');
    } else {
      add('身体', bodyText + '，属于本职业正常帧。', 'ok');
    }

    if (headRec && (headRec.f || headRec.h)) {
      var parts = [];
      if (headRec.f) parts.push('面部');
      if (headRec.h) parts.push('发型');
      add('头部子层', '该帧含 ' + parts.join(' + ') + ' 可换子层，face / skin / hair 会生效。', 'ok');
    } else if (layers) {
      add('头部子层', '该帧没有面部 / 发型子层，是整张烘焙好的特殊角色头；改 face / skin / hair 对头部不起作用。', 'warn');
    }

    if (bodyRec) {
      add('身体肤色', '该帧含手部 / 颈部肤色子层，skin 会作用到身体。', 'ok');
    } else if (layers) {
      add('身体肤色', '该帧身体是整体烘焙的，skin 只影响头部面部层。', 'warn');
    }

    var hasHair = !!(headRec && headRec.h && layers);
    var hairMax = hasHair ? stripCount(state.layers.assets[String(headRec.h[0])]) : 14;
    add('部件取值', 'face 1–3、skin 1–8、hair 1–' + hairMax +
      '（越界时 <code>gotoAndStop</code> 停在首 / 末帧）。' + (hasHair ? '' : ' 当前帧无发型层，hair 不生效。'), 'ok');
    if (hasHair && intVal(hero.hair) > hairMax) {
      add('发型', 'hair=' + esc(hero.hair) + ' 超过本帧发型表上限 ' + hairMax + '，会停在最后一款发型。', 'warn');
    }
    return lines.join('');
  }

  function avatarCard(hero, cls) {
    var plain = avatarHero(hero);
    var color = Number(plain.color);
    var skin = Number(plain.skin);
    var colorSwatches = Avatar.palettes.cloth.map(function (palette, index) {
      return '<button class="avatar-swatch' + (index + 1 === color ? ' active' : '') +
        '" data-color-swatch="' + (index + 1) + '" style="background:' + palette.main +
        '" title="配色偏移 ' + (index + 1) + '" aria-label="配色偏移 ' + (index + 1) + '"></button>';
    }).join('');
    var skinSwatches = Avatar.palettes.skin.map(function (tone, index) {
      return '<button class="avatar-swatch' + (index + 1 === skin ? ' active' : '') +
        '" data-skin-swatch="' + (index + 1) + '" style="background:' + tone +
        '" title="肤色 ' + (index + 1) + '" aria-label="肤色 ' + (index + 1) + '"></button>';
    }).join('');
    var presetGroups = SKIN_PRESETS.map(function (group) {
      return '<optgroup label="' + esc(group.label) + '">' + group.items.map(function (item) {
        return '<option value="' + esc(item.id) + '" title="' + esc(item.note) + '">' +
          esc(item.label) + ' · ' + esc(item.note) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    return '<div class="card avatar-card">' +
      '<div class="avatar-stage" id="avatarStage">' + assetPortrait(plain, cls.size) + '</div>' +
      '<div class="avatar-side">' +
        '<div class="card-head"><div class="card-title">外观素材预览</div><span class="badge">游戏素材</span></div>' +
        '<div class="hint">全身播放 <code>UNIT_new_305</code> 的 idle 待机（4～62 帧，30fps），按 <code>2.2 × 职业 size</code> 显示（游戏 Menu 为 <code>3.15 × size</code>）。每帧在 SVG 里按 <code>setPart</code> 规则重建 head（底图 + face.skin + hair）与 body（底图 + skin）。</div>' +
        '<div class="avatar-meta" id="avatarMeta">' + avatarMeta(plain) + '</div>' +
        '<div class="appearance-check" id="avatarCheck">' + appearanceCheck(plain, cls) + '</div>' +
        '<div class="avatar-parts">' +
          '<div class="asset-part"><canvas class="asset-canvas" data-thumb="head" style="height:64px;width:auto"></canvas><span>头部合成</span></div>' +
          '<div class="asset-part"><canvas class="asset-canvas" data-thumb="body" style="height:64px;width:auto"></canvas><span>身体合成</span></div>' +
        '</div>' +
        weaponShowcase(hero) +
        '<div class="preset-row"><label>特殊外观预设</label><select id="skinPreset">' +
          '<option value="">选择要套用的特殊外观…</option>' + presetGroups +
        '</select><button id="applySkinPreset">套用</button>' +
          '<label class="preset-flag"><input type="checkbox" id="presetWithClass"> 同时改职业与名称</label>' +
        '</div>' +
        '<div class="hint">默认只改 color / head / body / face / skin / hair，不动职业、等级、词条与武器；勾选后连职业和名称一起改成该角色的。开发者（Justin、Mike）就是最后一关 Devs de la muerte 的敌人外观。</div>' +
        '<div class="avatar-swatches" aria-label="配色偏移">' + colorSwatches + '</div>' +
        '<div class="hint">配色不是独立调色板，而是帧偏移：最终帧 = 基准帧 + color − 1。</div>' +
        '<div class="avatar-swatches" aria-label="肤色">' + skinSwatches + '</div>' +
      '</div>' +
    '</div>';
  }

  var lastPreviewKey = '';

  function updateAvatarPreview(hero) {
    var stage = document.getElementById('avatarStage');
    if (!stage) return;
    var plain = readPreviewHero(hero);
    var cls = Core.classById(state.profile, plain.cls) || Core.classById(state.profile, 'eng');
    var key = [plain.cls, plain.color, plain.head, plain.body, plain.face, plain.skin, plain.hair].join('|');
    if (key !== lastPreviewKey) {
      lastPreviewKey = key;
      stage.innerHTML = assetPortrait(plain, cls.size);
      mountHeroCanvas(plain);
      mountsThumbs(plain);
    }
    var meta = document.getElementById('avatarMeta');
    if (meta) meta.innerHTML = avatarMeta(plain);
    var check = document.getElementById('avatarCheck');
    if (check) check.innerHTML = appearanceCheck(plain, cls);
  }

  function renderHeroes() {
    if (!heroes().length) {
      els.content.innerHTML = '<div class="card">heroes 为空或不是数组。请到“诊断”页查看。</div>';
      return;
    }
    state.heroIndex = Math.max(0, Math.min(state.heroIndex, heroes().length - 1));
    var hero = currentHero();
    if (!hero || typeof hero !== 'object') {
      els.content.innerHTML = '<div class="card">当前英雄对象损坏或不是对象。请到“诊断”页查看。</div>';
      return;
    }
    var cls = Core.classById(state.profile, hero.cls) || Core.classById(state.profile, 'eng');
    var specialCount = heroes().filter(function (item) {
      return item && typeof item === 'object' && appearanceMismatch(item);
    }).length;
    var list = heroes().map(function (item, index) {
      item = item || {};
      var itemCls = Core.classById(state.profile, item.cls);
      return '<button class="hero-btn' + (index === state.heroIndex ? ' active' : '') + '" data-hero-index="' + index + '">' +
        esc(index + 1 + '. ' + (item.name || '损坏英雄')) + '<small>' + esc(itemCls ? className(itemCls.id) : item.cls) +
        ' · Lv.' + intVal(item.level) + '</small></button>';
    }).join('');
    var perkRows = heroPerks(hero).map(function (row, group) {
      var unlock = [5, 10, 15][group];
      var type = cls.perks[group];
      return '<div class="perk-row"><label>' + unlock + ' 级技能</label>' +
        '<select data-perk-group="' + group + '" data-perk-pos="0">' + optionGroups(perkGroups(type, true), row[0]) + '</select>' +
        '<select data-perk-group="' + group + '" data-perk-pos="1">' + optionGroups(perkGroups(type, true), row[1]) + '</select>' +
        '<select data-perk-group="' + group + '" data-perk-pos="2">' +
          optionTags([0, 1, 2], intVal(row[2]), function (value) { return ['未选择', '候选 1', '候选 2'][value]; }) + '</select></div>';
    }).join('');
    var flawItem = Core.perkById(hero.flaw);
    var flawPolarity = Core.perkPolarity(hero.flaw);
    var flawPairTargets = flawPairTargetsFor(hero.flaw);
    var flawPolarityText = {
      negative: '负向（正常缺陷）',
      positive: '正向（配对增益）',
      other: '其他跨类型词条',
      unknown: '未知词条'
    }[flawPolarity] || '未知词条';
    var flawSummary = !hero.flaw
      ? '当前 flaw 为空；createSquadCode() 会直接查 itemOb[flaw]。'
      : '当前 flaw：' + perkName(hero.flaw) + ' [' + hero.flaw + '] · ' + flawPolarityText +
        (flawItem ? ' · type ' + flawItem.type + ' · 值 ' + flawItem.val : '') +
        (flawItem && flawItem.desc ? ' · ' + perkDesc(flawItem) : '');
    var flawPairControl = flawPairTargets.length
      ? '<div class="tools" style="margin-top:8px"><select id="flawPairSelect">' +
          flawPairTargets.map(function (perk) {
            return '<option value="' + esc(perk.id) + '">' + esc((perk.type === 3 ? '缺陷' : '增益') + ' · ' +
              perkName(perk.id) + ' [' + perk.id + ']') + '</option>';
          }).join('') + '</select><button id="applyFlawPair">切换为配对词条</button></div>'
      : '';
    els.content.innerHTML =
      '<div class="hero-layout"><div class="card"><div class="card-head"><div class="card-title">英雄列表</div><span class="badge">' + heroes().length + '/15</span></div>' +
        '<div class="hero-list">' + list + '</div><div class="tools" style="margin-top:10px">' +
        '<button id="addHeroBtn" ' + (heroes().length >= 15 ? 'disabled' : '') + '>新增</button>' +
        '<button id="duplicateHeroBtn" ' + (heroes().length >= 15 ? 'disabled' : '') + '>复制</button>' +
        '<button id="deleteHeroBtn" class="danger" ' + (heroes().length <= 1 ? 'disabled' : '') + '>删除</button></div>' +
        (specialCount ? '<div class="hint" style="color:var(--warn);margin-top:8px">有 ' + specialCount + ' 个英雄用了非本职业的 head/body 帧。独特英雄、敌人、开发者外观本来就是这种帧，游戏会照常渲染。<button id="fixAllAppearance">全部改回本职业帧</button></div>' : '') +
        '</div>' +
      '<div style="min-width:0">' + avatarCard(hero, cls) + '<div class="card"><div class="card-title">基础资料</div><div class="form-grid">' +
        field('名称', '<input data-h="name" value="' + esc(hero.name) + '">') +
        field('职业', '<select data-h="cls">' + optionTags(DATA.classes.map(function (item) { return item.id; }), hero.cls, function (id) {
          var item = Core.classById(state.profile, id); return (item ? className(id) : id) + ' [' + id + ']';
        }) + '</select>') +
        field('等级', '<input type="number" min="1" max="31" data-h="level" data-kind="int" value="' + intVal(hero.level) + '">') +
        field('经验', '<input type="number" step="any" data-h="exp" data-kind="number" value="' + numberVal(hero.exp) + '">') +
        field('状态', '<input type="number" min="0" max="400" data-h="status" data-kind="int" value="' + intVal(hero.status) + '">') +
        field('缺陷 / 额外词条', '<select data-h="flaw">' + optionGroups(flawGroups(), hero.flaw) + '</select>') +
        field('职业特性', '<select data-h="trait">' + optionGroups(slotGroups(
          cls.traits.map(function (id) { return Core.perkById(id); }).filter(Boolean),
          '本职业特性（正常招募）', '其他词条'), hero.trait) + '</select>') +
        field('连杀技能', '<select data-h="streak">' + optionGroups(slotGroups(
          cls.streaks.map(function (id) { return Core.perkById(id); }).filter(Boolean),
          '本职业连杀（正常招募）', '其他词条'), hero.streak) + '</select>') +
      '</div>' +
      '<div class="hint" style="margin-top:8px">flaw、trait、streak、weaponMod、armorMod 都是单个词条槽：读档只按 ID 查表，不校验 type。' +
        '下拉里的“其他词条 / 配对增益”会生效，但不属于正常生成规则。</div>' +
      '<div class="hint" style="margin-top:8px">' + esc(flawSummary) + '</div>' +
      (flawPolarity === 'positive' ? '<div class="hint" style="color:var(--ok);margin-top:4px">当前 flaw 是正向词条；游戏会按该 ID 生效。</div>' : '') +
      (flawPolarity === 'other' ? '<div class="hint" style="color:var(--warn);margin-top:4px">当前 flaw 是跨类型其他词条；效果取决于该 ID 的实现。</div>' : '') +
      (flawPolarity === 'unknown' && hero.flaw ? '<div class="hint" style="color:var(--err);margin-top:4px">当前 flaw 在词条表中不存在，后续查表可能出错。</div>' : '') +
      flawPairControl +
      '<div class="tools" style="margin-top:10px"><button id="normalizeFlawBtn">按正常招募规则恢复为缺陷</button></div>' +
      '<div class="subsection"><h3>外观</h3><div class="form-grid">' +
        ['head', 'body', 'face', 'skin', 'hair', 'color'].map(function (key) {
          var labels = {head: '头部基准帧', body: '身体基准帧', face: '面部 face', skin: '肤色 skin', hair: '发型 hair', color: '颜色偏移 color'};
          var ranges = {
            face: [1, 2, 3],
            skin: [1, 2, 3, 4, 5, 6, 7, 8],
            hair: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
            color: [1, 2, 3, 4, 5, 6]
          };
          var control = ranges[key]
            ? '<select data-h="' + key + '" data-kind="int">' +
                optionTags(ranges[key], intVal(hero[key]), function (v) { return labels[key] + ' ' + v; }) +
              '</select>'
            : '<input type="number" min="0" data-h="' + key + '" data-kind="int" value="' + intVal(hero[key]) + '">';
          return field(labels[key], control);
        }).join('') + '</div><div class="hint" style="margin-top:6px">head/body 是<strong>基准帧</strong>：最终显示帧 = <code>基准帧 + color − 1</code>。face/skin/hair 是子影片剪辑的帧号，只有该 head 帧带对应子层时才生效（161 帧往后的独特英雄、敌人、开发者头部是整张烘焙图，改了也没用）。</div></div>' +
        (appearanceMismatch(hero) ? '<div class="hint" style="color:var(--warn);margin-top:8px">当前 head/body 不属于 ' + esc(className(cls.id)) + ' 正常帧 ' + esc((cls.frames || []).join(' / ')) + '，属于特殊外观（独特英雄 / 敌人 / 开发者），游戏能正常渲染。<button id="fixHeroAppearance">改成该职业帧</button></div>' : '') +
      '<div class="subsection"><h3>技能候选与选择</h3>' + perkRows + '</div>' +
      '<div class="subsection"><h3>模组</h3><div class="form-grid">' +
        field('武器模组', '<select data-h="weaponMod" data-nullable="1"><option value="">无</option>' + optionGroups(slotGroups(
          DATA.perks.filter(function (perk) { return perk.type === 5; }),
          '武器模组（type 5，正常生成）', '跨类型词条'), hero.weaponMod) + '</select>') +
        field('装备模组', '<select data-h="armorMod" data-nullable="1"><option value="">无</option>' + optionGroups(slotGroups(
          DATA.perks.filter(function (perk) { return !!perk.armorName; }),
          '带 armorname 的装备词条（正常生成）', '其他词条'), hero.armorMod) + '</select>') +
      '</div></div></div><div class="weapon-grid" id="heroWeapons" style="margin-top:12px"></div></div></div>';

    mountHeroCanvas(avatarHero(hero));
    mountsThumbs(avatarHero(hero));
    els.content.querySelectorAll('[data-hero-index]').forEach(function (button) {
      button.addEventListener('click', function () { state.heroIndex = Number(button.dataset.heroIndex); render(); });
    });
    document.getElementById('addHeroBtn').addEventListener('click', function () {
      var hero = wrapHero(Core.makeHero(state.profile));
      hero.name = '新英雄 ' + (heroes().length + 1);
      heroes().push(hero);
      state.heroIndex = heroes().length - 1;
      markDirty(); render();
    });
    document.getElementById('duplicateHeroBtn').addEventListener('click', function () {
      var copy = cloneValue(currentHero());
      copy.name += ' 副本';
      heroes().push(copy);
      state.heroIndex = heroes().length - 1;
      markDirty(); render();
    });
    document.getElementById('deleteHeroBtn').addEventListener('click', function () {
      var index = state.heroIndex;
      heroes().splice(index, 1);
      adjustSquadAfterDelete(index);
      state.heroIndex = Math.max(0, Math.min(index, heroes().length - 1));
      markDirty(); render();
    });
    var fixOneAppearance = document.getElementById('fixHeroAppearance');
    if (fixOneAppearance) fixOneAppearance.addEventListener('click', function () {
      var changed = fixHeroAppearance(hero);
      markDirty(); render();
      setStatus('已按 ' + className(cls.id) + ' 正常帧修正 ' + changed.join(' / ') + '。', 'ok');
    });
    var fixAllAppearance = document.getElementById('fixAllAppearance');
    if (fixAllAppearance) fixAllAppearance.addEventListener('click', function () {
      var count = 0;
      heroes().forEach(function (item) {
        if (item && typeof item === 'object') count += fixHeroAppearance(item).length;
      });
      markDirty(); render();
      setStatus('已按各职业正常帧修正 ' + count + ' 个 head/body 字段。', 'ok');
    });
    var applyFlawPair = document.getElementById('applyFlawPair');
    if (applyFlawPair) applyFlawPair.addEventListener('click', function () {
      var select = document.getElementById('flawPairSelect');
      if (!select) return;
      var from = hero.flaw;
      var to = select.value;
      hero.flaw = to;
      markDirty(); render();
      setStatus('已把 flaw 从 ' + from + ' 切换为 ' + to + '（配对词条，读档会按该 ID 生效）。', 'ok');
    });
    document.getElementById('normalizeFlawBtn').addEventListener('click', function () {
      var result = Core.normalizeFlaw(state.profile, hero);
      if (result) {
        markDirty(); render();
        setStatus('已把 ' + result.from + ' 改为正常缺陷 ' + result.to + '（这是显式正常化操作，不是读档行为）。', 'ok');
      } else {
        setStatus('当前 flaw 已经是正常缺陷词条，无需修改。', 'ok');
      }
    });
    els.content.querySelectorAll('[data-h]').forEach(function (input) {
      input.addEventListener('change', function () {
        var key = input.dataset.h;
        if (input.dataset.kind === 'int') {
          var min = key === 'level' ? 1 : 0;
          var max = key === 'level' ? 31 : (key === 'status' ? 400 : 2147483647);
          hero[key] = setNumericLike(hero[key], input.value, min, max);
        } else if (input.dataset.kind === 'number') hero[key] = toNumber(input.value, numberVal(hero[key]));
        else if (input.dataset.nullable) hero[key] = input.value || null;
        else hero[key] = input.value;
        if (key === 'cls') {
          Core.normalizeHeroClass(state.profile, hero);
          fixHeroAppearance(hero);
          wrapHeroPerks(hero);
        }
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-h]').forEach(function (input) {
      if (['head', 'body', 'face', 'skin', 'hair', 'color'].indexOf(input.dataset.h) !== -1) {
        input.addEventListener('input', function () { updateAvatarPreview(hero); });
      }
    });
    els.content.querySelectorAll('[data-color-swatch]').forEach(function (button) {
      button.addEventListener('click', function () {
        hero.color = makeIntLike(Number(button.dataset.colorSwatch), hero.color);
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-skin-swatch]').forEach(function (button) {
      button.addEventListener('click', function () {
        hero.skin = makeIntLike(Number(button.dataset.skinSwatch), hero.skin);
        markDirty(); render();
      });
    });
    var presetSelect = document.getElementById('skinPreset');
    var applyPresetBtn = document.getElementById('applySkinPreset');
    if (presetSelect && applyPresetBtn) {
      applyPresetBtn.addEventListener('click', function () {
        var preset = presetById(presetSelect.value);
        if (!preset) return;
        var withClass = document.getElementById('presetWithClass');
        applySkinPreset(hero, preset, !!(withClass && withClass.checked));
        markDirty(); render();
        setStatus('已套用外观预设：' + preset.label + '（' + preset.note + '）。', 'ok');
      });
    }
    els.content.querySelectorAll('[data-perk-group]').forEach(function (input) {
      input.addEventListener('change', function () {
        var group = Number(input.dataset.perkGroup);
        var pos = Number(input.dataset.perkPos);
        var rows = heroPerks(hero);
        if (pos === 2) rows[group][2] = makeIntLike(toInt(input.value, 0, 0, 2), undefined);
        else rows[group][pos] = input.value;
        hero.perks = rows.map(function (row) { return [row[0], row[1], makeIntLike(row[2], undefined)]; });
        markDirty();
      });
    });
    var weaponHost = document.getElementById('heroWeapons');
    ['primary', 'secondary'].forEach(function (slot) {
      weaponHost.appendChild(heroWeaponCard(hero, slot));
    });
  }

  // ---------------------------------------------------------------- 武器编辑器

  function weaponStats(definition, rarity, level, upgrades) {
    if (!definition) return null;
    var dmg = Number(definition.dmg);
    var range = Number(definition.range);
    var aim = Number(definition.aim);
    var rps = Number(definition.rps);
    var clip = Number(definition.clipSize);
    var cost = 70 + (1000 - 70) / (29 * 29) * Math.pow(level - 1, 2);
    var mult = [1, 1.03, 1.06, 1.1, 0.9, 0.95][rarity] || 1;
    dmg *= mult; range *= mult; aim *= mult; rps *= mult;
    cost *= [1, 1.1, 1.45, 2, 0.7, 0.5][rarity] || 1;
    if (upgrades & 1) { dmg *= 1.1; cost *= 1.5; }
    if (upgrades & 2) { rps *= 1.1; cost *= 1.3; }
    if (upgrades & 4) { aim *= 1.1; cost *= 1.2; }
    if (upgrades & 8) { clip *= 1.3; cost *= 1.1; }
    rps = Math.min(rps, 10);
    aim = Math.min(aim, 99);
    var dmgBase = dmg;
    dmg *= 1 + (2.5 - 1) / 29 * (level - 1);
    if (definition.type === 6) dmg /= 5;
    if (upgrades & 16) { level -= 1; cost *= 1.4; }
    return {dmg: dmgBase, levelDmg: dmg, range: range, aim: aim, rps: rps, clip: clip, cost: cost,
      recoil: 10 - aim * 0.1, shootDelay: (10 - rps + 0.2) * 2 + 0.8, level: level};
  }

  function weaponEditor(weapon, changed, options) {
    options = options || {};
    var localId = ++uid;
    var definition = Core.weaponById(weapon.id);
    var type = options.lockedType != null ? options.lockedType : (definition && definition.type <= 10 ? definition.type : 0);
    var card = document.createElement('div');
    card.className = 'card';
    var typeField = '';
    if (options.lockedType == null) {
      typeField = field('武器分类', '<select id="weaponType' + localId + '">' + DATA.weaponTypes.slice(0, 11).map(function (name, index) {
        return '<option value="' + index + '"' + (index === type ? ' selected' : '') + '>' + esc(name) + '</option>';
      }).join('') + '</select>');
    }
    var available = DATA.weapons.filter(function (item) { return item.type === type; });
    var stats = weaponStats(definition, intVal(weapon.rarity), Math.min(Math.max(intVal(weapon.level), 1), 31), intVal(weapon.upgrades));
    card.innerHTML = '<div class="card-head"><div class="card-title">' + esc(options.title || '武器') + '</div>' +
      '<span class="badge">' + esc(DATA.weaponTypes[type]) + '</span></div><div class="form-grid">' + typeField +
      field('武器 ID', '<select id="weaponId' + localId + '">' + optionTags(available.map(function (item) {
        return Core.saveWeaponId(state.profile, item);
      }), weapon.id, function (id) {
        var item = Core.weaponById(id);
        return item ? weaponLabel(item) : id;
      }) + '</select>') +
      field('品质', '<select id="weaponRarity' + localId + '">' + optionTags(DATA.rarities.map(function (rarity) { return rarity.id; }), intVal(weapon.rarity), function (id) {
        return DATA.rarities[id].name + ' [' + id + ']';
      }) + '</select>') +
      field('等级', '<input id="weaponLevel' + localId + '" type="number" min="1" max="31" value="' + intVal(weapon.level) + '">') +
      '</div><div class="subsection"><h3>强化位</h3><div class="upgrade-list">' + DATA.upgrades.map(function (upgrade) {
        return '<label><input type="checkbox" data-upgrade-bit="' + upgrade.bit + '"' +
          ((intVal(weapon.upgrades) & upgrade.bit) ? ' checked' : '') + '>' + esc(upgrade.name) + '</label>';
      }).join('') + '</div>' +
      (stats ? '<div class="hint" style="margin-top:8px">估算：伤害 ' + stats.levelDmg.toFixed(2) +
        ' · 射速 ' + stats.rps.toFixed(2) + ' · 精准 ' + stats.aim.toFixed(1) +
        ' · 弹匣 ' + stats.clip.toFixed(0) + ' · 价值 $' + Math.round(stats.cost) +
        '（不含 extraPerf，公式见报告）</div>' : '') +
      (intVal(weapon.level) > 30 ? '<div class="hint" style="color:var(--warn);margin-top:8px">等级大于 30：GunInfo 构造函数会把它改成 31。</div>' : '') +
      '</div>';
    var typeInput = card.querySelector('#weaponType' + localId);
    if (typeInput) typeInput.addEventListener('change', function () {
      var nextType = Number(typeInput.value);
      var next = DATA.weapons.find(function (item) { return item.type === nextType; });
      if (next) weapon.id = Core.saveWeaponId(state.profile, next);
      changed(true);
    });
    card.querySelector('#weaponId' + localId).addEventListener('change', function (event) {
      weapon.id = event.target.value; changed(false);
    });
    card.querySelector('#weaponRarity' + localId).addEventListener('change', function (event) {
      weapon.rarity = makeIntLike(toInt(event.target.value, 0, 0, 5), undefined); changed(false);
    });
    card.querySelector('#weaponLevel' + localId).addEventListener('change', function (event) {
      weapon.level = makeIntLike(toInt(event.target.value, 1, 1, 31), undefined); changed(false);
    });
    card.querySelectorAll('[data-upgrade-bit]').forEach(function (input) {
      input.addEventListener('change', function () {
        var bit = Number(input.dataset.upgradeBit);
        var value = intVal(weapon.upgrades);
        weapon.upgrades = makeIntLike(input.checked ? value | bit : value & ~bit, undefined);
        changed(false);
      });
    });
    return card;
  }

  function heroWeaponCard(hero, slot) {
    var title = slot === 'primary' ? '主武器' : '副武器';
    if (!hero[slot]) {
      var empty = document.createElement('div');
      empty.className = 'card';
      empty.innerHTML = '<div class="card-title">' + title + '</div><div class="tools"><span class="muted">未装备</span><button>添加武器</button></div>';
      empty.querySelector('button').addEventListener('click', function () {
        var cls = Core.classById(state.profile, hero.cls) || Core.classById(state.profile, 'eng');
        var allowed = cls[slot] && cls[slot].length ? cls[slot] : [0];
        hero[slot] = wrapWeapon(Core.makeWeapon(state.profile, allowed[0]));
        markDirty(); render();
      });
      return empty;
    }
    return weaponEditor(hero[slot], function () { markDirty(); render(); }, {title: title});
  }

  // ---------------------------------------------------------------- 背包与商店

  function firstMod(category) {
    var perk = DATA.perks.find(function (item) {
      return category === 11 ? item.type === 5 : (item.type !== 5 && item.type !== 9);
    });
    return perk ? perk.id : 'none';
  }

  function modGroups(category) {
    if (category === 11) {
      return [{
        label: 'type 5 武器模组',
        items: DATA.perks.filter(function (perk) { return perk.type === 5; })
          .map(function (perk) { return {value: perk.id, label: perkName(perk.id) + ' [' + perk.id + ']'}; })
      }];
    }
    var groups = [];
    var byType = {};
    DATA.perks.forEach(function (perk) {
      if (perk.type === 5 || perk.type === 9 || perk.type < 0) return;
      if (!byType[perk.type]) byType[perk.type] = [];
      byType[perk.type].push(perk);
    });
    Object.keys(byType).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (type) {
      groups.push({
        label: 'type ' + type + '（getGunType 返回 12）',
        items: byType[type].map(function (perk) { return {value: perk.id, label: perkName(perk.id) + ' [' + perk.id + ']'}; })
      });
    });
    return groups;
  }

  function modEditor(list, index, category, title) {
    var card = document.createElement('div');
    card.className = 'card';
    var current = list[index];
    card.innerHTML = '<div class="card-title">' + esc(title) + '</div>' +
      field('模组 ID', '<select>' + optionGroups(modGroups(category), current) + '</select>') +
      '<div class="hint">items[11] 是 type=5 武器模组；items[12] 接收 getGunType() 返回 12 的其他词条。type=9 会返回 13，已从常规下拉中排除。</div>';
    card.querySelector('select').addEventListener('change', function (event) {
      list[index] = event.target.value; markDirty(); render();
    });
    return card;
  }

  function renderInventory() {
    var category = state.inventoryCategory;
    var allItems = items();
    var list = Array.isArray(allItems[category]) ? allItems[category] : null;
    if (!list) {
      els.content.innerHTML = '<div class="card">背包结构缺失：items 不是包含 13 个数组的数组。请到“诊断”页查看。</div>';
      return;
    }
    state.inventoryIndex = Math.max(0, Math.min(state.inventoryIndex, list.length - 1));
    var categories = DATA.weaponTypes.map(function (name, index) {
      var count = Array.isArray(allItems[index]) ? allItems[index].length : 0;
      return '<button data-category="' + index + '" class="' + (index === category ? 'active' : '') + '">' + esc(name) + ' (' + count + ')</button>';
    }).join('');
    els.content.innerHTML = '<div class="card"><div class="category-bar">' + categories + '</div></div>' +
      '<div class="card"><div class="card-head"><div class="card-title">' + esc(DATA.weaponTypes[category]) + '</div>' +
      '<span class="badge">' + list.length + ' / 24</span><div class="spacer"></div><div class="tools">' +
      '<button id="addInvBtn" ' + (list.length >= 24 ? 'disabled' : '') + '>新增</button>' +
      '<button id="dupInvBtn" ' + (!list.length || list.length >= 24 ? 'disabled' : '') + '>复制</button>' +
      '<button id="delInvBtn" class="danger" ' + (!list.length ? 'disabled' : '') + '>删除</button></div></div>' +
      inventoryTable(list, category) + '<div id="invEditor" style="margin-top:12px"></div></div>';
    els.content.querySelectorAll('[data-category]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.inventoryCategory = Number(button.dataset.category);
        state.inventoryIndex = 0; render();
      });
    });
    bindTableRows('inv');
    document.getElementById('addInvBtn').addEventListener('click', function () {
      list.push(category <= 10 ? wrapWeapon(Core.makeWeapon(state.profile, category)) : firstMod(category));
      state.inventoryIndex = list.length - 1; markDirty(); render();
    });
    document.getElementById('dupInvBtn').addEventListener('click', function () {
      if (!list.length) return;
      list.push(cloneValue(list[state.inventoryIndex]));
      state.inventoryIndex = list.length - 1; markDirty(); render();
    });
    document.getElementById('delInvBtn').addEventListener('click', function () {
      if (!list.length) return;
      list.splice(state.inventoryIndex, 1);
      state.inventoryIndex = Math.max(0, state.inventoryIndex - 1); markDirty(); render();
    });
    var host = document.getElementById('invEditor');
    if (!list.length) {
      host.innerHTML = '<div class="muted">该分类为空，点击“新增”添加第一件物品。</div>';
    } else if (category <= 10) {
      var selectedWeapon = list[state.inventoryIndex];
      if (!selectedWeapon || typeof selectedWeapon !== 'object') {
        host.innerHTML = '<div class="muted">该分类的选中项不是武器对象；请用高级 JSON 修复或删除。</div>';
      } else {
        host.appendChild(weaponEditor(selectedWeapon, function (structural) {
          markDirty(); if (structural) render();
        }, {title: '背包武器', lockedType: category}));
      }
    } else {
      host.appendChild(modEditor(list, state.inventoryIndex, category, '背包模组'));
    }
  }

  function inventoryTable(list, category) {
    var rows = list.map(function (item, index) {
      var isWeapon = item && typeof item === 'object';
      var id = isWeapon ? item.id : item;
      var definition = isWeapon ? Core.weaponById(id) : null;
      var name = isWeapon ? (definition ? weaponLabel(definition) : id) : perkName(id);
      return '<tr data-row="' + index + '" class="' + (index === state.inventoryIndex ? 'sel' : '') + '">' +
        '<td class="idx">' + (index + 1) + '</td><td>' + esc(name) + '</td><td>' + esc(id) + '</td>' +
        (category <= 10 ? '<td>' + intVal(item.level) + '</td><td>' + intVal(item.rarity) + '</td><td>' + intVal(item.upgrades) + '</td>' : '') + '</tr>';
    }).join('');
    if (!rows) rows = '<tr><td colspan="6" class="empty-row">空分类</td></tr>';
    return '<div class="table-wrap"><table class="inv-table"><thead><tr><td>#</td><td>名称</td><td>内部 ID</td>' +
      (category <= 10 ? '<td>等级</td><td>品质</td><td>强化位</td>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function bindTableRows(kind) {
    els.content.querySelectorAll('[data-row]').forEach(function (row) {
      row.addEventListener('click', function () {
        if (kind === 'inv') state.inventoryIndex = Number(row.dataset.row);
        else if (kind === 'store') state.storeIndex = Number(row.dataset.row);
        else state.rewardIndex = Number(row.dataset.row);
        render();
      });
    });
  }

  function renderStore() {
    var list = entry('storeItems');
    if (!Array.isArray(list)) {
      els.content.innerHTML = '<div class="card">商店结构缺失：storeItems 不是数组。请到“诊断”页查看。</div>';
      return;
    }
    state.storeIndex = Math.max(0, Math.min(state.storeIndex, list.length - 1));
    var rows = list.map(function (item, index) {
      var isWeapon = item && typeof item === 'object' && !Core.isAmfInt(item);
      var definition = isWeapon ? Core.weaponById(item.id) : null;
      return '<tr data-row="' + index + '" class="' + (index === state.storeIndex ? 'sel' : '') + '">' +
        '<td class="idx">' + (index + 1) + '</td><td>' + (isWeapon ? '武器' : '模组') + '</td>' +
        '<td>' + esc(isWeapon ? (definition ? weaponLabel(definition) : item.id) : perkName(item)) + '</td>' +
        '<td>' + esc(isWeapon ? item.id : item) + '</td></tr>';
    }).join('');
    if (!rows) rows = '<tr><td colspan="4" class="empty-row">商店为空</td></tr>';
    els.content.innerHTML = '<div class="card"><div class="card-head"><div class="card-title">当前商店</div>' +
      '<span class="badge">' + list.length + ' 项</span><div class="spacer"></div><div class="tools">' +
      '<button id="addStoreWeapon">添加武器</button><button id="addStoreMod11">添加武器模组</button>' +
      '<button id="addStoreMod12">添加装备模组</button><button id="delStoreBtn" class="danger" ' + (!list.length ? 'disabled' : '') + '>删除</button>' +
      '</div></div><div class="table-wrap"><table class="inv-table"><thead><tr><td>#</td><td>类型</td><td>名称</td><td>内部 ID</td></tr></thead><tbody>' +
      rows + '</tbody></table></div><div id="storeEditor" style="margin-top:12px"></div></div>' +
      '<div class="card"><div class="card-title">商品类型袋 storeOrder</div>' +
      '<input class="wide" id="storeOrder" value="' + esc((Array.isArray(entry('storeOrder')) ? entry('storeOrder').map(intVal) : []).join(', ')) + '">' +
      '<div class="hint">由 0～12 洗牌后逐项 pop；用尽后重建。留空或非法项会导致商店轮换异常。</div></div>';
    bindTableRows('store');
    document.getElementById('addStoreWeapon').addEventListener('click', function () {
      list.push(wrapWeapon(Core.makeWeapon(state.profile, 0))); state.storeIndex = list.length - 1; markDirty(); render();
    });
    [11, 12].forEach(function (category) {
      document.getElementById('addStoreMod' + category).addEventListener('click', function () {
        list.push(firstMod(category)); state.storeIndex = list.length - 1; markDirty(); render();
      });
    });
    document.getElementById('delStoreBtn').addEventListener('click', function () {
      if (!list.length) return;
      list.splice(state.storeIndex, 1); state.storeIndex = Math.max(0, state.storeIndex - 1); markDirty(); render();
    });
    document.getElementById('storeOrder').addEventListener('change', function (event) {
      var parts = event.target.value.split(/[,，\s]+/).filter(Boolean);
      if (parts.some(function (part) { return !/^\d+$/.test(part) || Number(part) > 12; })) {
        setStatus('storeOrder 只能包含 0..12 的整数。', 'err'); render(); return;
      }
      var sample = Array.isArray(entry('storeOrder')) ? entry('storeOrder')[0] : undefined;
      state.parsed.entries.set('storeOrder', parts.map(function (part) {
        return makeIntLike(Number(part), sample);
      }));
      markDirty(); setStatus('已更新 storeOrder。', 'ok');
    });
    var host = document.getElementById('storeEditor');
    if (!list.length) return;
    var selected = list[state.storeIndex];
    if (selected && typeof selected === 'object') {
      host.appendChild(weaponEditor(selected, function () { markDirty(); render(); }, {title: '商店武器'}));
    } else {
      var category = DATA.perks.some(function (perk) { return perk.id === selected && perk.type === 5; }) ? 11 : 12;
      host.appendChild(modEditor(list, state.storeIndex, category, '商店模组'));
    }
  }

  // ---------------------------------------------------------------- 关卡、蓝图与成就

  function listInput(key, label, numeric) {
    var value = entry(key);
    var text = Array.isArray(value) ? value.map(function (item) {
      return numeric ? intVal(item) : String(item);
    }).join(', ') : '';
    return '<div class="card"><div class="card-title">' + esc(label) + '</div>' +
      '<input class="wide" data-list-key="' + key + '" data-numeric="' + (numeric ? '1' : '0') + '" value="' + esc(text) + '">' +
      '<div class="hint">使用逗号分隔，直接保存原始索引，不检查解锁顺序。</div></div>';
  }

  function stageValue(index) {
    var stages = entry('stages');
    return index < stages.length ? intVal(stages[index]) : null;
  }

  function setStage(index, value) {
    var stages = entry('stages');
    while (stages.length <= index) stages.push(makeIntLike(0, stages[0]));
    stages[index] = makeIntLike(value, stages[index]);
    markDirty();
  }

  function renderProgress() {
    var required = ['stages', 'bpClasses', 'bpOwned', 'bpBuilt', 'uniqueClasses', 'achievements'];
    var missing = required.filter(function (key) { return !Array.isArray(entry(key)); });
    if (missing.length) {
      els.content.innerHTML = '<div class="card">结构缺失：' + esc(missing.join(', ')) + ' 不是数组。请到“诊断”页查看。</div>';
      return;
    }
    var stages = entry('stages');
    var selectedClasses = new Set(entry('bpClasses').map(intVal));
    var challengeSet = new Set(DATA.challenges || []);
    var stageCells = Array.from({length: DATA.maxMission}, function (_, index) {
      var current = stageValue(index);
      var mission = DATA.missions[index] || {};
      var label = (mission.challenge ? ('挑战：' + mission.challenge) : ('任务 ' + (index + 1))) +
        (mission.mode ? (' · ' + mission.mode + ' · ' + mission.map + ' · ' + mission.team1 + 'v' + mission.team2) : '');
      return '<label title="' + esc(label) + '">' +
        (current == null ? '<span class="muted">' + (index + 1) + '</span>' :
          '<select data-stage="' + index + '">' + optionTags([0, 1, 2, 3], current, function (value) {
            return ['0', '1', '2', '3'][value];
          }) + '</select>') +
        (challengeSet.has(index) ? '<span class="badge">★</span>' : '') + '</label>';
    }).join('');
    els.content.innerHTML = '<div class="card"><div class="card-head"><div class="card-title">关卡难度进度（0 未完成 / 1 普通 / 2 困难 / 3 疯狂）</div>' +
      '<span class="badge">长度 ' + stages.length + ' / ' + DATA.maxMission + '</span><div class="spacer"></div><div class="tools">' +
      '<button id="extendStages">扩展到 60 关</button><button id="addStage">追加一关</button>' +
      '<button id="removeStage" ' + (stages.length <= 1 ? 'disabled' : '') + '>删除末关</button>' +
      '<button id="completeAll1">全部设为普通</button><button id="completeAll2">全部设为困难</button>' +
      '<button id="completeAll3">全部设为疯狂</button></div></div>' +
      '<div class="stage-grid">' + stageCells + '</div>' +
      '<div class="hint" style="margin-top:8px">stages 的长度同时表示已开放任务数；curStage 读档时等于 length-1。★ 为挑战关。直接改数组不会回放 PostGame 的逐关发奖。</div></div>' +
      '<div class="card"><div class="card-title">职业蓝图 bpClasses</div><div class="class-checks">' +
      DATA.classes.map(function (cls, index) {
        return '<label><input type="checkbox" data-bp-class="' + index + '"' + (selectedClasses.has(index) ? ' checked' : '') + '>' +
          esc((className(cls.id)) + ' [' + index + ']') + '</label>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="card-head"><div class="card-title">武器蓝图</div><div class="spacer"></div>' +
        '<button id="fillBpTypes">补齐 bpBuilt 每类一件</button></div>' +
        '<div class="hint">索引是 Stats_Guns.itemAr 的下标（只含 type&lt;11，共 55 项）。bpBuilt 每个 type 至少需要一件，否则 getRandomGunId(type) 会无限循环。</div>' +
        blueprintTable('bpOwned', '已拥有未建造 bpOwned') + blueprintTable('bpBuilt', '已建造 bpBuilt') + '</div>' +
      '<div class="card"><div class="card-title">特殊职业队列 uniqueClasses</div>' +
        uniqueClassEditor() + '</div>' +
      '<div class="card"><div class="card-title">成就 achievements</div>' +
        achievementEditor() + '</div>' +
      '<div class="card"><div class="card-title">成就计数 achOb</div><textarea class="code" id="achObEditor">' +
        esc(JSON.stringify(toPlain(entry('achOb'), new WeakSet()), null, 2)) + '</textarea></div>' +
      '<div class="card"><div class="card-title">其他索引</div>' + listInput('achievements', '成就下标（旧版文本入口）', true) + '</div>';
    rootInputBindings();
    els.content.querySelectorAll('[data-stage]').forEach(function (input) {
      input.addEventListener('change', function () {
        setStage(Number(input.dataset.stage), Number(input.value)); render();
      });
    });
    document.getElementById('extendStages').addEventListener('click', function () {
      var list = entry('stages');
      while (list.length < DATA.maxMission) list.push(makeIntLike(0, list[0]));
      markDirty(); render();
    });
    document.getElementById('addStage').addEventListener('click', function () {
      if (entry('stages').length >= DATA.maxMission) { setStatus('已经达到 60 关。', 'warn'); return; }
      entry('stages').push(makeIntLike(0, entry('stages')[0])); markDirty(); render();
    });
    document.getElementById('removeStage').addEventListener('click', function () {
      if (entry('stages').length <= 1) return;
      entry('stages').pop(); markDirty(); render();
    });
    [1, 2, 3].forEach(function (value) {
      document.getElementById('completeAll' + value).addEventListener('click', function () {
        if (!window.confirm('把所有已存在的关卡设为难度 ' + value + '？这会覆盖这些关的原值。')) return;
        var list = entry('stages');
        for (var i = 0; i < list.length; i++) list[i] = makeIntLike(value, list[i]);
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-bp-class]').forEach(function (input) {
      input.addEventListener('change', function () {
        var selected = Array.from(els.content.querySelectorAll('[data-bp-class]:checked')).map(function (box) {
          return makeIntLike(Number(box.dataset.bpClass), entry('bpClasses')[0]);
        });
        state.parsed.entries.set('bpClasses', selected); markDirty();
      });
    });
    els.content.querySelectorAll('[data-bp-remove]').forEach(function (button) {
      button.addEventListener('click', function () {
        var key = button.dataset.bpRemove;
        var index = Number(button.dataset.index);
        entry(key).splice(index, 1); markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-bp-add]').forEach(function (select) {
      select.addEventListener('change', function () {
        if (!select.value) return;
        var key = select.dataset.bpAdd;
        var value = Number(select.value);
        var list = entry(key);
        if (list.map(intVal).indexOf(value) !== -1) { setStatus('该蓝图已存在。', 'warn'); render(); return; }
        list.push(makeIntLike(value, list[0]));
        markDirty(); render();
      });
    });
    document.getElementById('fillBpTypes').addEventListener('click', function () {
      var list = entry('bpBuilt');
      var present = new Set(list.map(function (value) { return Core.weaponAt(intVal(value)); }).filter(Boolean).map(function (entry) { return entry.type; }));
      var built = DATA.weapons.filter(function (weapon) { return weapon.type <= 10 && weapon.bp; });
      built.forEach(function (weapon) {
        if (present.has(weapon.type)) return;
        var index = weapon.itemArIndex;
        if (index >= 0 && list.map(intVal).indexOf(index) === -1) {
          list.push(makeIntLike(index, list[0]));
          present.add(weapon.type);
        }
      });
      markDirty(); render();
      setStatus('已按内置 bp 武器补齐缺少的类型。', 'ok');
    });
    els.content.querySelectorAll('[data-ach]').forEach(function (input) {
      input.addEventListener('change', function () {
        var index = Number(input.dataset.ach);
        var list = entry('achievements');
        var current = list.map(intVal);
        var at = current.indexOf(index);
        if (input.checked && at === -1) list.push(makeIntLike(index, list[0]));
        else if (!input.checked && at !== -1) list.splice(at, 1);
        markDirty(); render();
      });
    });
    document.getElementById('addAllAch') && document.getElementById('addAllAch').addEventListener('click', function () {
      var list = entry('achievements');
      var current = new Set(list.map(intVal));
      DATA.achievements.forEach(function (ach) {
        if (!current.has(ach.index)) list.push(makeIntLike(ach.index, list[0]));
      });
      markDirty(); render();
    });
    els.content.querySelectorAll('[data-unique-remove]').forEach(function (button) {
      button.addEventListener('click', function () {
        entry('uniqueClasses').splice(Number(button.dataset.uniqueRemove), 1); markDirty(); render();
      });
    });
    var uniqueAdd = document.getElementById('uniqueAdd');
    if (uniqueAdd) uniqueAdd.addEventListener('change', function () {
      if (!uniqueAdd.value) return;
      entry('uniqueClasses').push(uniqueAdd.value); markDirty(); render();
    });
    els.content.querySelectorAll('[data-list-key]').forEach(function (input) {
      input.addEventListener('change', function () {
        var parts = input.value.split(/[,，\s]+/).map(function (part) { return part.trim(); }).filter(Boolean);
        var numeric = input.dataset.numeric === '1';
        if (numeric && parts.some(function (part) { return !/^-?\d+$/.test(part); })) {
          setStatus(input.dataset.listKey + ' 只能包含整数索引。', 'err'); return;
        }
        state.parsed.entries.set(input.dataset.listKey, parts.map(function (part) {
          return numeric ? makeIntLike(Number(part), entry(input.dataset.listKey)[0]) : part;
        }));
        markDirty(); setStatus('已更新 ' + input.dataset.listKey + '。');
      });
    });
    document.getElementById('achObEditor').addEventListener('change', function (event) {
      try {
        var value = JSON.parse(event.target.value);
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('achOb 必须是对象');
        state.parsed.entries.set('achOb', mergeLike(entry('achOb'), value));
        markDirty(); setStatus('已更新 achOb。');
      } catch (error) {
        setStatus('achOb JSON 无效：' + error.message, 'err');
      }
    });
  }

  function blueprintTable(key, title) {
    var list = entry(key);
    var rows = list.map(function (value, index) {
      var weapon = Core.weaponAt(intVal(value));
      return '<tr><td class="idx">' + (index + 1) + '</td><td>' + esc(intVal(value)) + '</td>' +
        '<td>' + esc(weapon ? (weapon.type + ' · ' + weaponName(weapon)) : '越界') + '</td>' +
        '<td><button class="danger" data-bp-remove="' + key + '" data-index="' + index + '">移除</button></td></tr>';
    }).join('');
    if (!rows) rows = '<tr><td colspan="4" class="empty-row">空</td></tr>';
    var options = ['<option value="">选择蓝图…</option>'].concat(Core.blueprintList().map(function (item) {
      return '<option value="' + item.index + '">' + item.index + ' · type ' + item.weapon.type + ' · ' + esc(weaponName(item.weapon)) + '</option>';
    })).join('');
    return '<div class="subsection"><h3>' + esc(title) + '</h3>' +
      '<div class="table-wrap"><table class="inv-table"><thead><tr><td>#</td><td>itemAr 下标</td><td>武器</td><td></td></tr></thead><tbody>' +
      rows + '</tbody></table></div>' +
      '<select data-bp-add="' + key + '" style="margin-top:8px;max-width:100%">' + options + '</select></div>';
  }

  function uniqueClassEditor() {
    var list = entry('uniqueClasses');
    var rows = list.map(function (value, index) {
      var text = String(value);
      var id = text.charAt(0) === '$' ? text.slice(1) : text;
      var cls = Core.classBase(id);
      return '<tr><td class="idx">' + (index + 1) + '</td><td>' + esc(text) + '</td><td>' +
        esc(cls ? className(id) : '未知') + '</td><td><button class="danger" data-unique-remove="' + index + '">移除</button></td></tr>';
    }).join('');
    if (!rows) rows = '<tr><td colspan="4" class="empty-row">空</td></tr>';
    var options = ['<option value="">选择职业…</option>'].concat(DATA.classes.map(function (cls) {
      return '<option value="' + cls.id + '">职业 ' + esc(className(cls.id)) + ' [' + cls.id + ']</option>' +
        '<option value="$' + cls.id + '">独特 $' + esc(className(cls.id)) + ' [$' + cls.id + ']</option>';
    })).join('');
    return '<div class="table-wrap"><table class="inv-table"><thead><tr><td>#</td><td>值</td><td>职业</td><td></td></tr></thead><tbody>' +
      rows + '</tbody></table></div><select id="uniqueAdd" style="margin-top:8px;max-width:100%">' + options + '</select>' +
      '<div class="hint">普通职业入队后招募会 shift() 消耗；$ 前缀表示独特英雄。</div>';
  }

  function achievementEditor() {
    var unlocked = new Set(entry('achievements').map(intVal));
    var html = DATA.achievements.map(function (ach) {
      return '<label title="' + esc(ach.desc) + '"><input type="checkbox" data-ach="' + ach.index + '"' +
        (unlocked.has(ach.index) ? ' checked' : '') + '>' + ach.index + ' · ' + esc(ach.name) +
        ' <span class="muted">[' + esc(ach.id) + ']</span></label>';
    }).join('');
    return '<div class="class-checks">' + html + '</div>' +
      '<div class="tools" style="margin-top:10px"><button id="addAllAch">补齐全部成就</button>' +
      '<span class="hint">achievements 存的是 achOrder 数值下标，不是字符串 ID。</span></div>';
  }

  // ---------------------------------------------------------------- 奖励与待领取

  function mapItemName(entryValue) {
    return describeItem(entryValue);
  }

  function renderRewards() {
    var list = entry('mapItem');
    if (!Array.isArray(list)) {
      els.content.innerHTML = '<div class="card">待领取结构缺失：mapItem 不是数组。请到“诊断”页查看。</div>';
      return;
    }
    state.rewardIndex = Math.max(0, Math.min(state.rewardIndex, list.length - 1));
    var rows = list.map(function (item, index) {
      return '<tr data-row="' + index + '" class="' + (index === state.rewardIndex ? 'sel' : '') + '">' +
        '<td class="idx">' + (index + 1) + '</td><td>' + esc(mapItemName(item)) + '</td>' +
        '<td>' + esc(typeof item === 'object' && !Core.isAmfInt(item) ? (item.id || '') : (Core.isAmfInt(item) ? intVal(item) : item)) + '</td>' +
        '<td><button class="danger" data-reward-remove="' + index + '">移除</button></td></tr>';
    }).join('');
    if (!rows) rows = '<tr><td colspan="4" class="empty-row">待领取队列为空</td></tr>';
    var addType = state.rewardAddType || 'weapon';
    var valueOptions = '<option value="">选择…</option>';
    if (addType === 'weapon') {
      valueOptions = DATA.weapons.filter(function (weapon) { return weapon.type <= 10; }).map(function (weapon) {
        return '<option value="' + esc(weapon.id) + '">' + esc(weapon.type + ' · ' + weaponLabel(weapon)) + '</option>';
      }).join('');
    } else if (addType === 'blueprint') {
      valueOptions = Core.blueprintList().map(function (item) {
        return '<option value="' + esc(Core.saveWeaponId(state.profile, item.weapon)) + '">' + item.index + ' · ' + esc(weaponName(item.weapon)) + '</option>';
      }).join('');
    } else if (addType === 'class') {
      valueOptions = DATA.classes.map(function (cls) {
        return '<option value="' + esc(cls.id) + '">' + esc(className(cls.id)) + ' [' + cls.id + ']</option>';
      }).join('');
    } else if (addType === 'unique') {
      valueOptions = DATA.classes.map(function (cls) {
        return '<option value="$' + esc(cls.id) + '">$' + esc(className(cls.id)) + ' [$' + cls.id + ']</option>';
      }).join('');
    } else if (addType === 'perk') {
      valueOptions = DATA.perks.filter(function (perk) { return perk.type >= 0; }).map(function (perk) {
        return '<option value="' + esc(perk.id) + '">' + esc(perkName(perk.id) + ' [type ' + perk.type + ']') + '</option>';
      }).join('');
    } else if (addType === 'features') {
      valueOptions = '<option value="features">features（基地功能）</option>';
    }
    els.content.innerHTML = '<div class="card"><div class="card-head"><div class="card-title">待领取队列 mapItem</div>' +
      '<span class="badge">' + list.length + ' 项</span><div class="spacer"></div><div class="tools">' +
      '<select id="rewardAddType">' + optionTags(['weapon', 'blueprint', 'class', 'unique', 'perk', 'gold', 'features'], addType, function (value) {
        return {weapon: '武器对象', blueprint: '武器蓝图', class: '职业解锁', unique: '独特职业', perk: '词条/装备', gold: '资金', features: '基地功能'}[value];
      }) + '</select>' +
      '<select id="rewardAddValue">' + (addType === 'gold' ? '<option value="1000">1000</option><option value="10000">10000</option><option value="100000">100000</option>' : valueOptions) + '</select>' +
      '<button id="rewardAddBtn">加入队列</button></div></div>' +
      '<div class="table-wrap"><table class="inv-table"><thead><tr><td>#</td><td>类型/名称</td><td>原始值</td><td></td></tr></thead><tbody>' +
      rows + '</tbody></table></div>' +
      '<div class="hint">菜单读取 mapItem[0]；String/Number 原样保留，其他对象按 GunInfo 读取。' +
      '"$akq" 是 AKQ 特殊英雄；蓝图必须是 type&lt;11 且可进 itemAr 的武器 ID。</div></div>' +
      slotCard('storeItem', '老虎机奖励槽 storeItem') + slotCard('workshopItem', '工坊奖励槽 workshopItem') +
      '<div class="card"><div class="card-title">其他临时状态</div><div class="form-grid">' +
        field('lastDaily', '<input data-root="lastDaily" value="' + esc(entry('lastDaily') == null ? '' : entry('lastDaily')) + '">') +
        '<div class="field check"><input type="checkbox" data-root="justHired" data-kind="bool"' + (entry('justHired') ? ' checked' : '') + '><label>justHired</label></div>' +
        '<div class="field check"><input type="checkbox" data-root="gotAkq" data-kind="bool"' + (entry('gotAkq') ? ' checked' : '') + '><label>gotAkq</label></div>' +
      '</div><div class="hint">lastDaily 是 UTC 的 日-月（月份 0～11），留空会写空字符串；如果不确定，保留原值。</div></div>';
    rootInputBindings();
    els.content.querySelectorAll('[data-reward-remove]').forEach(function (button) {
      button.addEventListener('click', function () {
        entry('mapItem').splice(Number(button.dataset.rewardRemove), 1); markDirty(); render();
      });
    });
    document.getElementById('rewardAddType').addEventListener('change', function (event) {
      state.rewardAddType = event.target.value; render();
    });
    document.getElementById('rewardAddBtn').addEventListener('click', function () {
      var type = state.rewardAddType || 'weapon';
      var value = document.getElementById('rewardAddValue').value;
      if (!value) return;
      var list = entry('mapItem');
      if (type === 'weapon') {
        var weapon = Core.weaponById(value);
        if (!weapon) return;
        list.push(wrapWeapon(Core.makeWeapon(state.profile, weapon.type)));
        var added = list[list.length - 1];
        added.id = Core.saveWeaponId(state.profile, weapon);
      } else if (type === 'gold') {
        list.push(makeIntLike(Number(value), undefined));
      } else if (type === 'features') {
        list.push('features');
      } else {
        list.push(String(value));
      }
      markDirty(); render();
    });
    bindTableRows('reward');
    bindSlotCards();
  }

  function slotCard(key, title) {
    var value = entry(key);
    var isWeapon = value && typeof value === 'object' && !Core.isAmfInt(value);
    var body;
    if (value == null) body = '<div class="muted">空</div>';
    else if (isWeapon) body = '<div class="hint">当前：' + esc(describeWeapon(value)) + '</div>';
    else body = '<div class="hint">当前：' + esc(describeItem(value)) + '</div>';
    return '<div class="card"><div class="card-head"><div class="card-title">' + esc(title) + '</div>' +
      '<span class="badge">' + (value == null ? '空' : (isWeapon ? '武器' : '字符串')) + '</span><div class="spacer"></div>' +
      (value != null ? '<button data-slot-move="' + key + '">转移到 mapItem</button><button class="danger" data-slot-clear="' + key + '">清空</button>' : '') +
      '</div><div class="hint" style="color:var(--warn)">原版 loadFromObject() 的 storeItem/workshopItem 分支疑似把赋值方向写反：' +
      '读档不会把存档值恢复到 SD。编辑或保留它不会让游戏恢复该奖励；需要领取时请“转移到 mapItem”。</div>' +
      body + '<div class="form-grid" style="margin-top:8px">' +
      field('设为武器', '<select data-slot-weapon-select="' + key + '"><option value="">选择武器…</option>' +
        DATA.weapons.filter(function (weapon) { return weapon.type <= 10; }).map(function (weapon) {
          return '<option value="' + esc(weapon.id) + '">' + esc(weapon.type + ' · ' + weaponName(weapon)) + '</option>';
        }).join('') + '</select>') +
      field('设为词条', '<select data-slot-perk-select="' + key + '"><option value="">选择词条…</option>' +
        DATA.perks.filter(function (perk) { return perk.type >= 0; }).map(function (perk) {
          return '<option value="' + esc(perk.id) + '">' + esc(perkName(perk.id) + ' [type ' + perk.type + ']') + '</option>';
        }).join('') + '</select>') + '</div></div>';
  }

  function bindSlotCards() {
    els.content.querySelectorAll('[data-slot-move]').forEach(function (button) {
      button.addEventListener('click', function () {
        var key = button.dataset.slotMove;
        var value = entry(key);
        if (value == null) return;
        entry('mapItem').push(cloneValue(value));
        state.parsed.entries.set(key, null);
        markDirty(); render();
        setStatus('已把 ' + key + ' 复制到 mapItem 并清空原奖励槽；游戏会从 mapItem 恢复。', 'ok');
      });
    });
    els.content.querySelectorAll('[data-slot-clear]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.parsed.entries.set(button.dataset.slotClear, null); markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-slot-weapon-select]').forEach(function (select) {
      select.addEventListener('change', function () {
        var weapon = Core.weaponById(select.value);
        if (!weapon) return;
        var item = wrapWeapon(Core.makeWeapon(state.profile, weapon.type));
        item.id = Core.saveWeaponId(state.profile, weapon);
        state.parsed.entries.set(select.dataset.slotWeaponSelect, item);
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-slot-perk-select]').forEach(function (select) {
      select.addEventListener('change', function () {
        if (!select.value) return;
        state.parsed.entries.set(select.dataset.slotPerkSelect, select.value);
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-slot-weapon]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.parsed.entries.set(button.dataset.slotWeapon, wrapWeapon(Core.makeWeapon(state.profile, 0)));
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-slot-perk]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.parsed.entries.set(button.dataset.slotPerk, firstMod(11));
        markDirty(); render();
      });
    });
  }

  // ---------------------------------------------------------------- 诊断页

  function diagnosticItem(item, type) {
    return '<div class="diag-item ' + type + '"><div>' + esc(item.message) + '</div>' +
      (item.path ? '<code>' + esc(item.path) + '</code>' : '') + '</div>';
  }

  function renderDiagnostics() {
    var d = state.diagnostics || Core.analyze(state.parsed.entries);
    els.content.innerHTML = '<div class="card"><div class="card-head"><div class="card-title">总览</div>' +
      '<span class="badge">错误 ' + d.errors.length + '</span><span class="badge">警告 ' + d.warnings.length + '</span>' +
      '<span class="badge">信息 ' + d.infos.length + '</span><div class="spacer"></div>' +
      '<button id="rediagnose">重新诊断</button></div>' +
      '<label class="field check"><input type="checkbox" id="allowErrors"' + (state.allowErrors ? ' checked' : '') + '>' +
      '<label>允许导出带错误存档（不推荐，游戏可能崩溃）</label></label>' +
      '<div class="hint">错误阻止导出；警告只提示。跨类型词条、超过 30 级等会作为信息/警告保留，不会自动改写。</div></div>' +
      '<div class="card"><div class="card-title">错误</div>' + (d.errors.length ? d.errors.map(function (item) { return diagnosticItem(item, 'err'); }).join('') : '<div class="muted">无</div>') + '</div>' +
      '<div class="card"><div class="card-title">警告</div>' + (d.warnings.length ? d.warnings.map(function (item) { return diagnosticItem(item, 'warn'); }).join('') : '<div class="muted">无</div>') + '</div>' +
      '<div class="card"><div class="card-title">信息</div>' + (d.infos.length ? d.infos.slice(0, 200).map(function (item) { return diagnosticItem(item, 'info'); }).join('') : '<div class="muted">无</div>') + '</div>';
    document.getElementById('rediagnose').addEventListener('click', function () {
      refreshDiagnostics(false); render(); setStatus('已重新诊断。', 'ok');
    });
    document.getElementById('allowErrors').addEventListener('change', function (event) {
      state.allowErrors = event.target.checked;
    });
  }

  // ---------------------------------------------------------------- 高级 JSON

  function toPlain(value, seen) {
    if (value instanceof AmfInt) return value.value;
    if (value instanceof Amf3Value) return toPlain(value.value, seen);
    if (value instanceof AmfByteArray) return {'$sfh3': 'bytes', data: Array.from(value.bytes)};
    if (value instanceof Date) return {'$sfh3': 'date', value: value.getTime()};
    if (value === undefined) return {'$sfh3': 'undefined'};
    if (Array.isArray(value)) return value.map(function (item) { return toPlain(item, seen); });
    if (value && typeof value === 'object') {
      if (seen.has(value)) return {'$sfh3': 'cycle'};
      seen.add(value);
      var out = {};
      Object.keys(value).forEach(function (key) { out[key] = toPlain(value[key], seen); });
      seen.delete(value);
      return out;
    }
    return value;
  }

  function inferValue(value) {
    if (value && value.$sfh3 === 'undefined') return undefined;
    if (value && value.$sfh3 === 'bytes') return new AmfByteArray(new Uint8Array(value.data || []));
    if (value && value.$sfh3 === 'date') return new Date(value.value);
    if (Array.isArray(value)) return value.map(inferValue);
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (key) { out[key] = inferValue(value[key]); });
      return out;
    }
    return value;
  }

  function mergeLike(original, incoming) {
    if (incoming && incoming.$sfh3 === 'undefined') return undefined;
    if (original instanceof AmfInt) {
      if (typeof incoming !== 'number' || !Number.isFinite(incoming)) throw new Error('整数字段收到非数值');
      var n = Math.trunc(incoming);
      return n >= -268435456 && n <= 268435455 ? new AmfInt(n) : n;
    }
    if (original instanceof Amf3Value) return new Amf3Value(mergeLike(original.value, incoming));
    if (original instanceof AmfByteArray) {
      if (!incoming || incoming.$sfh3 !== 'bytes') throw new Error('ByteArray 表示无效');
      return new AmfByteArray(new Uint8Array(incoming.data || []));
    }
    if (original instanceof Date) {
      if (!incoming || incoming.$sfh3 !== 'date') throw new Error('Date 表示无效');
      return new Date(incoming.value);
    }
    if (Array.isArray(original)) {
      if (!Array.isArray(incoming)) throw new Error('数组字段收到非数组');
      var sample = original.find(function (item) { return item instanceof AmfInt; });
      return incoming.map(function (value, index) {
        if (index < original.length) return mergeLike(original[index], value);
        if (sample && typeof value === 'number') return makeIntLike(value, sample);
        return inferValue(value);
      });
    }
    if (original && typeof original === 'object') {
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) throw new Error('对象字段收到非对象');
      Object.keys(incoming).forEach(function (key) {
        original[key] = Object.prototype.hasOwnProperty.call(original, key) ? mergeLike(original[key], incoming[key]) : inferValue(incoming[key]);
      });
      return original;
    }
    if (typeof original === 'number' && typeof incoming !== 'number') throw new Error('数值字段收到非数值');
    if (typeof original === 'string' && typeof incoming !== 'string') throw new Error('字符串字段收到非字符串');
    if (typeof original === 'boolean' && typeof incoming !== 'boolean') throw new Error('布尔字段收到非布尔值');
    return incoming;
  }

  function showJson() {
    var root = {};
    state.parsed.entries.forEach(function (value, key) { root[key] = toPlain(value, new WeakSet()); });
    els.jsonEditor.value = JSON.stringify(root, null, 2);
    els.modal.hidden = false;
  }

  function applyJson() {
    try {
      var incoming = JSON.parse(els.jsonEditor.value);
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) throw new Error('根节点必须是对象');
      var next = cloneEntries(state.parsed.entries);
      Object.keys(incoming).forEach(function (key) {
        next.set(key, next.has(key) ? mergeLike(next.get(key), incoming[key]) : inferValue(incoming[key]));
      });
      var diagnostics = Core.analyze(next);
      state.parsed.entries = next;
      state.diagnostics = diagnostics;
      markDirty(); render();
      els.modal.hidden = true;
      setStatus('高级 JSON 已应用：' + diagnostics.errors.length + ' 错误 / ' +
        diagnostics.warnings.length + ' 警告。请查看诊断页。', diagnostics.errors.length ? 'err' : 'ok');
    } catch (error) {
      setStatus('JSON 未应用：' + error.message, 'err');
    }
  }

  // ---------------------------------------------------------------- 安全导出

  function deepEqual(a, b, seen) {
    if (a === b) return true;
    if (a instanceof AmfInt || b instanceof AmfInt) return a instanceof AmfInt && b instanceof AmfInt && a.value === b.value;
    if (a instanceof Amf3Value || b instanceof Amf3Value) return a instanceof Amf3Value && b instanceof Amf3Value && deepEqual(a.value, b.value, seen);
    if (a instanceof AmfByteArray || b instanceof AmfByteArray) return a instanceof AmfByteArray && b instanceof AmfByteArray && bytesEqual(a.bytes, b.bytes);
    if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      return a.every(function (value, index) { return deepEqual(value, b[index], seen); });
    }
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      if (!seen) seen = new WeakMap();
      var seenB = seen.get(a);
      if (seenB && seenB.has(b)) return true;
      if (!seenB) { seenB = new WeakSet(); seen.set(a, seenB); }
      seenB.add(b);
      var ak = Object.keys(a), bk = Object.keys(b);
      return ak.length === bk.length && ak.every(function (key) {
        return Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key], seen);
      });
    }
    return Object.is(a, b);
  }

  function bytesEqual(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  function buildValidated() {
    state.diagnostics = Core.analyze(state.parsed.entries);
    if (state.diagnostics.errors.length && !state.allowErrors) {
      throw new Error('诊断发现 ' + state.diagnostics.errors.length + ' 个结构错误，请先在“诊断”页修复或勾选允许导出');
    }
    var out = AmfSol.buildFile(state.parsed);
    var again = AmfSol.parseAuto(out);
    if (!deepEqual(Array.from(state.parsed.entries), Array.from(again.entries))) {
      throw new Error('重新编码后的结构与编辑数据不一致');
    }
    return out;
  }

  async function ensureWritePermission(handle) {
    if (!handle || typeof handle.queryPermission !== 'function') return true;
    var options = {mode: 'readwrite'};
    try {
      var permission = await handle.queryPermission(options);
      if (permission === 'granted') return true;
      if (typeof handle.requestPermission === 'function') {
        permission = await handle.requestPermission(options);
      }
      return permission === 'granted';
    } catch (error) {
      // 权限查询不可用时交给 createWritable 处理。
      return true;
    }
  }

  async function saveInPlace() {
    if (!state.parsed || !state.fileHandle) {
      setStatus('当前文件没有写入句柄，请通过“打开存档”重新选择，或下载副本。', 'warn');
      return;
    }
    try {
      var out = buildValidated();
      if (!window.confirm('确定覆盖原文件 ' + state.fileName + ' 吗？请先关闭 Ruffle 游戏，并保留一个备份。')) return;
      if (!await ensureWritePermission(state.fileHandle)) throw new Error('浏览器未授予写入原文件的权限');
      var writable = await state.fileHandle.createWritable();
      await writable.write(out);
      await writable.close();
      state.parsed.bytes = out;
      state.dirty = false;
      els.dirtyFlag.hidden = true;
      renderFileInfo();
      setStatus('已保存到原文件 ' + state.fileName + '（' + out.length + ' 字节）。', 'ok');
    } catch (error) {
      setStatus('原地保存失败：' + error.message + '。可以改用下载副本。', 'err');
    }
  }

  function download() {
    try {
      var out = buildValidated();
      var blob = new Blob([out], {type: 'application/octet-stream'});
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = downloadName();
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      state.dirty = false;
      els.dirtyFlag.hidden = true;
      setStatus('回读校验通过，已下载 ' + downloadName() + '（' + out.length + ' 字节），原文件未修改。', 'ok');
    } catch (error) {
      setStatus('导出已阻止：' + error.message, 'err');
    }
  }

  // ---------------------------------------------------------------- 事件绑定

  els.profileSelect.innerHTML = DATA.profiles.map(function (item) {
    return '<option value="' + esc(item.id) + '">' + esc(item.label) + '</option>';
  }).join('');
  // 分层表只用于界面提示，取不到时降级为“未知”，不影响存档读写
  try {
    fetch('assets/layers.json').then(function (response) { return response.json(); }).then(function (data) {
      state.layers = data;
      if (state.parsed && state.tab === 'heroes') render();
    }).catch(function () {});
  } catch (error) { /* 离线 / 测试环境忽略 */ }
  els.openBtn.addEventListener('click', openFile);
  els.dropZone.addEventListener('click', openFile);
  els.fileInput.addEventListener('change', function () { loadFile(els.fileInput.files[0]); });
  ['dragenter', 'dragover'].forEach(function (name) {
    els.dropZone.addEventListener(name, function (event) { event.preventDefault(); els.dropZone.classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (name) {
    els.dropZone.addEventListener(name, function (event) { event.preventDefault(); els.dropZone.classList.remove('over'); });
  });
  els.dropZone.addEventListener('drop', function (event) { loadFile(event.dataTransfer.files[0]); });
  els.saveBtn.addEventListener('click', saveInPlace);
  els.downloadBtn.addEventListener('click', download);
  els.jsonBtn.addEventListener('click', showJson);
  els.modalClose.addEventListener('click', function () { els.modal.hidden = true; });
  els.applyJsonBtn.addEventListener('click', applyJson);
  els.profileSelect.addEventListener('change', function () {
    state.profile = els.profileSelect.value;
    render();
    setStatus('已切换数据目录为“' + profileInfo().label + '”；已有物品 ID 不会被改写，新建物品会使用该版本的 ID。', 'warn');
  });
  els.navList.addEventListener('click', function (event) {
    var button = event.target.closest('[data-tab]');
    if (!button) return;
    state.tab = button.dataset.tab;
    render();
  });
  window.addEventListener('beforeunload', function (event) {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  if (window.__SFH3_TEST__) {
    window.__SFH3_EDITOR__ = {
      state: state,
      els: els,
      loadFile: loadFile,
      render: render,
      buildValidated: buildValidated,
      detectProfile: detectProfile,
      refreshDiagnostics: refreshDiagnostics,
      downloadName: downloadName
    };
  }
}());
