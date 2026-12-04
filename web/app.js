(function () {
  'use strict';

  var AmfSol = window.AmfSol;
  var DATA = window.SFH3_DATA;
  if (!AmfSol || !DATA) throw new Error('存档编解码器或游戏数据目录未加载');
  var AmfInt = AmfSol.AmfInt;
  var Amf3Value = AmfSol.Amf3Value;
  var AmfByteArray = AmfSol.AmfByteArray;
  var uid = 0;

  var state = {
    parsed: null,
    fileName: '',
    fileHandle: null,
    profile: 'standard',
    tab: 'basic',
    dirty: false,
    heroIndex: 0,
    inventoryCategory: 0,
    inventoryIndex: 0,
    storeIndex: 0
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
    return value instanceof AmfInt ? value.value : Number(value || 0);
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

  function cloneValue(value) {
    if (value instanceof AmfInt) return new AmfInt(value.value);
    if (value instanceof Amf3Value) return new Amf3Value(cloneValue(value.value));
    if (value instanceof AmfByteArray) return new AmfByteArray(value.bytes.slice());
    if (value instanceof Date) return new Date(value.getTime());
    if (Array.isArray(value)) return value.map(cloneValue);
    if (value && typeof value === 'object') {
      var proto = Object.getPrototypeOf(value);
      var out = Object.create(proto === null ? null : Object.prototype);
      Object.keys(value).forEach(function (key) { out[key] = cloneValue(value[key]); });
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
  function heroes() { return entry('heroes'); }
  function items() { return entry('items'); }
  function currentHero() { return heroes()[state.heroIndex]; }
  function profileId(weapon) { return state.profile === 'u77' ? weapon.u77Id : weapon.id; }

  function weaponById(id) {
    return DATA.weapons.find(function (weapon) {
      return weapon.id === id || weapon.u77Id === id;
    });
  }

  function weaponName(weapon) {
    if (!weapon) return '';
    var id = profileId(weapon);
    var name = weapon.nameZh || weapon.name || id;
    return name === id ? id : name + ' [' + id + ']';
  }

  function perkById(id) {
    return DATA.perks.find(function (perk) { return perk.id === id; });
  }

  function perkName(id) {
    var perk = perkById(id);
    if (!perk) return id;
    var name = perk.nameZh || perk.name;
    return name ? name + ' [' + id + ']' : id;
  }

  function classById(id) {
    return DATA.classes.find(function (cls) { return cls.id === id; }) || DATA.classes[0];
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

  function setStatus(message, type) {
    els.statusText.textContent = message;
    els.statusText.className = 'msg' + (type ? ' ' + type : '');
  }

  function markDirty() {
    state.dirty = true;
    els.dirtyFlag.hidden = false;
  }

  function downloadedName() {
    return state.fileName.replace(/\.sol$/i, '') + '.edited.sol';
  }

  // ---------------------------------------------------------------- 读取与校验

  function isFlaw(id) {
    return DATA.perks.some(function (perk) { return perk.id === id && perk.type === 3; });
  }

  function repairInvalidFlaws(entries) {
    var repairs = [];
    var heroList = entries.get('heroes');
    if (!Array.isArray(heroList)) return repairs;
    heroList.forEach(function (hero) {
      if (!hero || typeof hero !== 'object' || isFlaw(hero.flaw)) return;
      var old = hero.flaw;
      var perk = perkById(old);
      hero.flaw = perk && isFlaw(perk.clash) ? perk.clash : DATA.perks.find(function (item) { return item.type === 3; }).id;
      repairs.push(hero.name + '：' + old + ' → ' + hero.flaw);
    });
    return repairs;
  }

  function validateEntries(entries) {
    var heroList = entries.get('heroes');
    var itemList = entries.get('items');
    var squad = entries.get('squad');
    if (entries.get('savedBefore') !== true) throw new Error('savedBefore 不是 true，这不是已初始化的 SFH3 存档');
    if (!Array.isArray(heroList) || !heroList.length) throw new Error('heroes 必须至少包含一名英雄');
    if (!Array.isArray(itemList) || itemList.length !== 13) throw new Error('items 必须是 13 类背包数组');
    if (!itemList.every(Array.isArray)) throw new Error('items 的每个分类都必须是数组');
    if (!Array.isArray(entries.get('storeItems'))) throw new Error('storeItems 不是数组');
    if (!Array.isArray(entries.get('stages'))) throw new Error('stages 不是数组');
    if (!Array.isArray(squad)) throw new Error('squad 不是数组');
    var used = new Set();
    squad.forEach(function (value) {
      var index = intVal(value);
      if (index < -1 || index >= heroList.length) throw new Error('squad 包含无效英雄下标：' + index);
      if (index >= 0) {
        if (used.has(index)) throw new Error('squad 中英雄下标重复：' + index);
        used.add(index);
      }
    });
    if (!used.size) throw new Error('squad 至少需要一名出战英雄');
    heroList.forEach(function (hero, index) {
      if (!hero || typeof hero !== 'object' || Array.isArray(hero)) throw new Error('英雄 ' + (index + 1) + ' 不是对象');
      if (typeof hero.name !== 'string' || typeof hero.cls !== 'string') throw new Error('英雄 ' + (index + 1) + ' 缺少 name 或 cls');
      if (!isFlaw(hero.flaw)) throw new Error('英雄 ' + (index + 1) + ' 的 flaw 不是单个合法缺陷 ID：' + hero.flaw);
      if (!Array.isArray(hero.perks) || hero.perks.length !== 3) throw new Error('英雄 ' + (index + 1) + ' 的 perks 必须为三组');
      hero.perks.forEach(function (row) {
        if (!Array.isArray(row) || row.length !== 3) throw new Error('英雄 ' + (index + 1) + ' 的技能组必须为 [候选1, 候选2, 选择]');
      });
    });
  }

  function detectProfile(parsed) {
    if (/_MHHF$/i.test(parsed.name || '')) return 'u77';
    var translated = new Set(DATA.weapons.filter(function (weapon) {
      return weapon.id !== weapon.u77Id;
    }).map(function (weapon) { return weapon.u77Id; }));
    var found = false;
    function inspect(value) {
      if (found || !value) return;
      if (Array.isArray(value)) return value.forEach(inspect);
      if (typeof value === 'object') {
        if (typeof value.id === 'string' && translated.has(value.id)) found = true;
        Object.keys(value).forEach(function (key) { inspect(value[key]); });
      }
    }
    parsed.entries.forEach(inspect);
    return found ? 'u77' : 'standard';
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
      if (!/^SFH3_SO_/.test(parsed.name || '')) throw new Error('SOL 名不是 SFH3_SO_*');
      var flawRepairs = repairInvalidFlaws(parsed.entries);
      validateEntries(parsed.entries);
      state.parsed = parsed;
      state.fileName = file.name;
      state.fileHandle = handle || null;
      state.profile = detectProfile(parsed);
      state.tab = 'basic';
      state.heroIndex = 0;
      state.inventoryCategory = 0;
      state.inventoryIndex = 0;
      state.storeIndex = 0;
      state.dirty = flawRepairs.length > 0;
      els.dirtyFlag.hidden = !state.dirty;
      els.profileSelect.value = state.profile;
      els.empty.hidden = true;
      els.workspace.hidden = false;
      els.downloadBtn.disabled = false;
      els.jsonBtn.disabled = false;
      updateSaveButton();
      render();
      if (flawRepairs.length) {
        setStatus('已在内存中修复非法缺陷（' + flawRepairs.join('；') + '），尚未写盘，请保存或下载。', 'warn');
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
    heroes: ['英雄与装备', '最多管理 15 名英雄；更换职业只修正技能目录，不强制游戏内解锁顺序。'],
    inventory: ['背包', '每类游戏的常规容量为 24；武器只保存 ID、品质、等级和强化位。'],
    store: ['商店', '商店数组允许武器对象与模组字符串混合，原有顺序会被保留。'],
    progress: ['关卡与解锁', '直接写入进度和索引，不检查任务、蓝图或职业的前置解锁顺序。']
  };

  function render() {
    if (!state.parsed) return;
    var info = pageInfo[state.tab];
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
  }

  function renderFileInfo() {
    var rows = [
      ['文件', state.fileName],
      ['SOL 名', state.parsed.name],
      ['编码', 'AMF3 · ' + state.parsed.bytes.length + ' 字节'],
      ['数据目录', state.profile === 'u77' ? 'U77 中文武器 ID' : '标准英文武器 ID'],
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
        var value;
        if (kind === 'bool') value = input.checked;
        else if (kind === 'int') {
          var min = input.hasAttribute('min') ? Number(input.getAttribute('min')) : -268435456;
          var max = input.hasAttribute('max') ? Number(input.getAttribute('max')) : 268435455;
          value = new AmfInt(toInt(input.value, intVal(entry(key)), min, max));
        }
        else if (kind === 'number') value = toNumber(input.value, entry(key));
        else value = input.value;
        state.parsed.entries.set(key, value);
        markDirty();
        renderFileInfo();
      });
    });
  }

  function renderBasic() {
    var squad = entry('squad').map(intVal);
    while (squad.length < 5) squad.push(-1);
    var squadFields = squad.slice(0, 5).map(function (selected, index) {
      var values = [-1].concat(heroes().map(function (_, heroIndex) { return heroIndex; }));
      return field('位置 ' + (index + 1), '<select data-squad="' + index + '">' +
        optionTags(values, selected, function (value) {
          return value === -1 ? '空位' : (value + 1) + ' · ' + heroes()[value].name;
        }) + '</select>');
    }).join('');
    els.content.innerHTML =
      '<div class="card"><div class="card-title">存档资源</div><div class="basic-grid">' +
        field('资金', '<input type="number" data-root="funds" data-kind="int" value="' + intVal(entry('funds')) + '">') +
        field('天数', '<input type="number" min="1" data-root="day" data-kind="int" value="' + intVal(entry('day')) + '">') +
        field('画质', '<input type="number" min="0" max="3" data-root="graphQual" data-kind="int" value="' + intVal(entry('graphQual')) + '">') +
        field('粒子级别', '<input type="number" min="0" max="3" data-root="graphPart" data-kind="int" value="' + intVal(entry('graphPart')) + '">') +
        field('血腥程度', '<input type="number" min="0" max="2" data-root="blood" data-kind="int" value="' + intVal(entry('blood')) + '">') +
      '</div></div>' +
      '<div class="card"><div class="card-title">设置</div><div class="class-checks">' +
        [['sound', '音效'], ['music', '音乐'], ['voices', '语音'], ['graphLights', '灯光'],
          ['graphGlow', '辉光'], ['screenShake', '屏幕震动'], ['screenBlood', '屏幕血迹']].map(function (pair) {
          return '<label><input type="checkbox" data-root="' + pair[0] + '" data-kind="bool"' +
            (entry(pair[0]) ? ' checked' : '') + '>' + pair[1] + '</label>';
        }).join('') + '</div></div>' +
      '<div class="card"><div class="card-head"><div class="card-title">出战队列</div><span class="hint">-1 表示空位，不能重复选择同一英雄</span></div>' +
        '<div class="form-grid">' + squadFields + '</div></div>' +
      '<div class="card"><div class="card-title">当前概况</div><div class="tools">' +
        '<span class="badge">英雄 ' + heroes().length + ' / 15</span>' +
        '<span class="badge">关卡进度 ' + entry('stages').length + ' / ' + DATA.maxMission + '</span>' +
        '<span class="badge">背包 ' + items().reduce(function (sum, list) { return sum + list.length; }, 0) + ' 件</span>' +
        '<span class="badge">商店 ' + entry('storeItems').length + ' 项</span></div></div>';
    rootInputBindings();
    els.content.querySelectorAll('[data-squad]').forEach(function (input) {
      input.addEventListener('change', function () {
        var values = Array.from(els.content.querySelectorAll('[data-squad]')).map(function (select) {
          return Number(select.value);
        });
        var positive = values.filter(function (value) { return value >= 0; });
        if (!positive.length) {
          setStatus('出战队列至少需要一名英雄。', 'warn');
          render();
          return;
        }
        if (new Set(positive).size !== positive.length) {
          setStatus('出战队列不能重复选择同一英雄。', 'warn');
          input.value = '-1';
          return;
        }
        while (values.length > 1 && values[values.length - 1] === -1) values.pop();
        state.parsed.entries.set('squad', values.map(function (value) { return new AmfInt(value); }));
        markDirty();
      });
    });
  }

  // ---------------------------------------------------------------- 英雄

  function perkOptions(type, current) {
    var list = DATA.perks.filter(function (perk) { return perk.type === type; });
    return optionTags(list.map(function (perk) { return perk.id; }), current, perkName);
  }

  function modOptions(category, current) {
    var list = DATA.perks.filter(function (perk) {
      return category === 11 ? perk.type === 5 : !!perk.armorName;
    }).map(function (perk) { return perk.id; });
    return optionTags(list, current, perkName);
  }

  function makePerks(hero) {
    var cls = classById(hero.cls);
    var used = new Set();
    var flaw = perkById(hero.flaw);
    if (flaw && flaw.clash) used.add(flaw.clash);
    return cls.perks.map(function (type) {
      var candidates = DATA.perks.filter(function (perk) {
        return perk.type === type && !used.has(perk.id);
      }).slice(0, 2);
      candidates.forEach(function (perk) { used.add(perk.id); });
      return [candidates[0] ? candidates[0].id : 'none', candidates[1] ? candidates[1].id : 'none', new AmfInt(0)];
    });
  }

  function normalizeHeroClass(hero) {
    var cls = classById(hero.cls);
    if (cls.traits.indexOf(hero.trait) === -1) hero.trait = cls.traits[0];
    if (cls.streaks.indexOf(hero.streak) === -1) hero.streak = cls.streaks[0];
    if (!Array.isArray(hero.perks) || hero.perks.length !== 3) hero.perks = makePerks(hero);
    cls.perks.forEach(function (type, group) {
      var row = hero.perks[group];
      var valid = DATA.perks.filter(function (perk) { return perk.type === type; }).map(function (perk) { return perk.id; });
      for (var pos = 0; pos < 2; pos++) {
        if (valid.indexOf(row[pos]) === -1) {
          row[pos] = valid.find(function (id) { return row.indexOf(id) === -1; }) || valid[0] || 'none';
          row[2] = new AmfInt(0);
        }
      }
      if (intVal(row[2]) < 0 || intVal(row[2]) > 2) row[2] = new AmfInt(0);
    });
  }

  function makeHero() {
    var cls = DATA.classes[0];
    var hero = {
      name: '新英雄 ' + (heroes().length + 1),
      level: new AmfInt(1),
      cls: cls.id,
      trait: cls.traits[0],
      streak: cls.streaks[0],
      flaw: (DATA.perks.find(function (perk) { return perk.type === 3; }) || {id: 'none'}).id,
      perks: [],
      exp: 0,
      head: new AmfInt(cls.frames[0]),
      body: new AmfInt(cls.frames[0]),
      face: new AmfInt(1),
      skin: new AmfInt(1),
      hair: new AmfInt(1),
      color: new AmfInt(1),
      status: new AmfInt(400),
      weaponMod: null,
      armorMod: null
    };
    hero.perks = makePerks(hero);
    return hero;
  }

  function adjustSquadAfterDelete(index) {
    var squad = entry('squad').map(intVal).map(function (value) {
      if (value === index) return -1;
      return value > index ? value - 1 : value;
    });
    if (!squad.some(function (value) { return value >= 0; })) squad[0] = 0;
    state.parsed.entries.set('squad', squad.map(function (value) { return new AmfInt(value); }));
  }

  function renderHeroes() {
    if (heroes().length > 15) state.heroIndex = Math.min(state.heroIndex, heroes().length - 1);
    state.heroIndex = Math.max(0, Math.min(state.heroIndex, heroes().length - 1));
    var hero = currentHero();
    var cls = classById(hero.cls);
    var list = heroes().map(function (item, index) {
      return '<button class="hero-btn' + (index === state.heroIndex ? ' active' : '') + '" data-hero-index="' + index + '">' +
        esc(index + 1 + '. ' + item.name) + '<small>' + esc(classById(item.cls).nameZh || classById(item.cls).name) +
        ' · Lv.' + intVal(item.level) + '</small></button>';
    }).join('');
    var perkRows = hero.perks.map(function (row, group) {
      var unlock = [5, 10, 15][group];
      return '<div class="perk-row"><label>' + unlock + ' 级技能</label>' +
        '<select data-perk-group="' + group + '" data-perk-pos="0">' + perkOptions(cls.perks[group], row[0]) + '</select>' +
        '<select data-perk-group="' + group + '" data-perk-pos="1">' + perkOptions(cls.perks[group], row[1]) + '</select>' +
        '<select data-perk-group="' + group + '" data-perk-pos="2">' +
          optionTags([0, 1, 2], intVal(row[2]), function (value) { return ['未选择', '候选 1', '候选 2'][value]; }) + '</select></div>';
    }).join('');
    els.content.innerHTML =
      '<div class="hero-layout"><div class="card"><div class="card-head"><div class="card-title">英雄列表</div><span class="badge">' + heroes().length + '/15</span></div>' +
        '<div class="hero-list">' + list + '</div><div class="tools" style="margin-top:10px">' +
        '<button id="addHeroBtn" ' + (heroes().length >= 15 ? 'disabled' : '') + '>新增</button>' +
        '<button id="duplicateHeroBtn" ' + (heroes().length >= 15 ? 'disabled' : '') + '>复制</button>' +
        '<button id="deleteHeroBtn" class="danger" ' + (heroes().length <= 1 ? 'disabled' : '') + '>删除</button></div></div>' +
      '<div style="min-width:0"><div class="card"><div class="card-title">基础资料</div><div class="form-grid">' +
        field('名称', '<input data-h="name" value="' + esc(hero.name) + '">') +
        field('职业', '<select data-h="cls">' + optionTags(DATA.classes.map(function (item) { return item.id; }), hero.cls, function (id) {
          var item = classById(id); return (item.nameZh || item.name) + ' [' + id + ']';
        }) + '</select>') +
        field('等级', '<input type="number" min="1" max="30" data-h="level" data-kind="int" value="' + intVal(hero.level) + '">') +
        field('经验', '<input type="number" step="any" data-h="exp" data-kind="number" value="' + Number(hero.exp) + '">') +
        field('状态', '<input type="number" min="0" max="400" data-h="status" data-kind="int" value="' + intVal(hero.status) + '">') +
        field('缺陷', '<select data-h="flaw">' + perkOptions(3, hero.flaw) + '</select>') +
        field('职业特性', '<select data-h="trait">' + optionTags(cls.traits, hero.trait, perkName) + '</select>') +
        field('连杀技能', '<select data-h="streak">' + optionTags(cls.streaks, hero.streak, perkName) + '</select>') +
      '</div><div class="subsection"><h3>外观</h3><div class="form-grid">' +
        ['head', 'body', 'face', 'skin', 'hair', 'color'].map(function (key) {
          var labels = {head: '头部帧', body: '身体帧', face: '面部', skin: '肤色', hair: '发型', color: '颜色'};
          return field(labels[key], '<input type="number" min="0" data-h="' + key + '" data-kind="int" value="' + intVal(hero[key]) + '">');
        }).join('') + '</div></div>' +
      '<div class="subsection"><h3>技能候选与选择</h3>' + perkRows + '</div>' +
      '<div class="subsection"><h3>模组</h3><div class="form-grid">' +
        field('武器模组', '<select data-h="weaponMod" data-nullable="1"><option value="">无</option>' + modOptions(11, hero.weaponMod) + '</select>') +
        field('装备模组', '<select data-h="armorMod" data-nullable="1"><option value="">无</option>' + modOptions(12, hero.armorMod) + '</select>') +
      '</div></div></div><div class="weapon-grid" id="heroWeapons" style="margin-top:12px"></div></div></div>';

    els.content.querySelectorAll('[data-hero-index]').forEach(function (button) {
      button.addEventListener('click', function () { state.heroIndex = Number(button.dataset.heroIndex); render(); });
    });
    document.getElementById('addHeroBtn').addEventListener('click', function () {
      heroes().push(makeHero());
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
    els.content.querySelectorAll('[data-h]').forEach(function (input) {
      input.addEventListener('change', function () {
        var key = input.dataset.h;
        if (input.dataset.kind === 'int') hero[key] = new AmfInt(toInt(input.value, intVal(hero[key]), key === 'level' ? 1 : 0, key === 'level' ? 30 : (key === 'status' ? 400 : 268435455)));
        else if (input.dataset.kind === 'number') hero[key] = toNumber(input.value, hero[key]);
        else if (input.dataset.nullable) hero[key] = input.value || null;
        else hero[key] = input.value;
        if (key === 'cls') normalizeHeroClass(hero);
        markDirty(); render();
      });
    });
    els.content.querySelectorAll('[data-perk-group]').forEach(function (input) {
      input.addEventListener('change', function () {
        var row = hero.perks[Number(input.dataset.perkGroup)];
        var pos = Number(input.dataset.perkPos);
        row[pos] = pos === 2 ? new AmfInt(toInt(input.value, 0, 0, 2)) : input.value;
        markDirty();
      });
    });
    var weaponHost = document.getElementById('heroWeapons');
    ['primary', 'secondary'].forEach(function (slot) {
      weaponHost.appendChild(heroWeaponCard(hero, slot));
    });
  }

  // ---------------------------------------------------------------- 武器编辑器

  function makeWeapon(type) {
    var weapon = DATA.weapons.find(function (item) { return item.type === type; }) || DATA.weapons[0];
    return {id: profileId(weapon), rarity: new AmfInt(0), level: new AmfInt(1), upgrades: new AmfInt(0)};
  }

  function weaponEditor(weapon, changed, options) {
    options = options || {};
    var localId = ++uid;
    var definition = weaponById(weapon.id);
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
    card.innerHTML = '<div class="card-head"><div class="card-title">' + esc(options.title || '武器') + '</div>' +
      '<span class="badge">' + esc(DATA.weaponTypes[type]) + '</span></div><div class="form-grid">' + typeField +
      field('武器 ID', '<select id="weaponId' + localId + '">' + optionTags(available.map(profileId), weapon.id, function (id) {
        return weaponName(weaponById(id));
      }) + '</select>') +
      field('品质', '<select id="weaponRarity' + localId + '">' + optionTags(DATA.rarities.map(function (rarity) { return rarity.id; }), intVal(weapon.rarity), function (id) {
        return DATA.rarities[id].name + ' [' + id + ']';
      }) + '</select>') +
      field('等级', '<input id="weaponLevel' + localId + '" type="number" min="1" max="30" value="' + intVal(weapon.level) + '">') +
      '</div><div class="subsection"><h3>强化位</h3><div class="upgrade-list">' + DATA.upgrades.map(function (upgrade) {
        return '<label><input type="checkbox" data-upgrade-bit="' + upgrade.bit + '"' +
          ((intVal(weapon.upgrades) & upgrade.bit) ? ' checked' : '') + '>' + esc(upgrade.name) + '</label>';
      }).join('') + '</div></div>';
    var typeInput = card.querySelector('#weaponType' + localId);
    if (typeInput) typeInput.addEventListener('change', function () {
      var nextType = Number(typeInput.value);
      var next = DATA.weapons.find(function (item) { return item.type === nextType; });
      if (next) weapon.id = profileId(next);
      changed(true);
    });
    card.querySelector('#weaponId' + localId).addEventListener('change', function (event) {
      weapon.id = event.target.value; changed(false);
    });
    card.querySelector('#weaponRarity' + localId).addEventListener('change', function (event) {
      weapon.rarity = new AmfInt(toInt(event.target.value, 0, 0, 5)); changed(false);
    });
    card.querySelector('#weaponLevel' + localId).addEventListener('change', function (event) {
      weapon.level = new AmfInt(toInt(event.target.value, 1, 1, 30)); changed(false);
    });
    card.querySelectorAll('[data-upgrade-bit]').forEach(function (input) {
      input.addEventListener('change', function () {
        var bit = Number(input.dataset.upgradeBit);
        var value = intVal(weapon.upgrades);
        weapon.upgrades = new AmfInt(input.checked ? value | bit : value & ~bit);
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
        var cls = classById(hero.cls);
        var allowed = cls[slot] && cls[slot].length ? cls[slot] : [0];
        hero[slot] = makeWeapon(allowed[0]);
        markDirty(); render();
      });
      return empty;
    }
    return weaponEditor(hero[slot], function () { markDirty(); render(); }, {title: title});
  }

  // ---------------------------------------------------------------- 背包与商店

  function renderInventory() {
    var category = state.inventoryCategory;
    var list = items()[category];
    state.inventoryIndex = Math.max(0, Math.min(state.inventoryIndex, list.length - 1));
    var categories = DATA.weaponTypes.map(function (name, index) {
      return '<button data-category="' + index + '" class="' + (index === category ? 'active' : '') + '">' + esc(name) + ' (' + items()[index].length + ')</button>';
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
      list.push(category <= 10 ? makeWeapon(category) : firstMod(category));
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
      host.appendChild(weaponEditor(list[state.inventoryIndex], function (structural) {
        markDirty(); if (structural) render();
      }, {title: '背包武器', lockedType: category}));
    } else {
      host.appendChild(modEditor(list, state.inventoryIndex, category, '背包模组'));
    }
  }

  function inventoryTable(list, category) {
    var rows = list.map(function (item, index) {
      var isWeapon = item && typeof item === 'object';
      var id = isWeapon ? item.id : item;
      var definition = isWeapon ? weaponById(id) : null;
      var name = isWeapon ? (definition ? weaponName(definition) : id) : perkName(id);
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
        else state.storeIndex = Number(row.dataset.row);
        render();
      });
    });
  }

  function firstMod(category) {
    var perk = DATA.perks.find(function (item) {
      return category === 11 ? item.type === 5 : !!item.armorName;
    });
    return perk ? perk.id : 'none';
  }

  function modEditor(list, index, category, title) {
    var card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div class="card-title">' + esc(title) + '</div>' +
      field('模组 ID', '<select>' + modOptions(category, list[index]) + '</select>');
    card.querySelector('select').addEventListener('change', function (event) {
      list[index] = event.target.value; markDirty(); render();
    });
    return card;
  }

  function renderStore() {
    var list = entry('storeItems');
    state.storeIndex = Math.max(0, Math.min(state.storeIndex, list.length - 1));
    var rows = list.map(function (item, index) {
      var isWeapon = item && typeof item === 'object';
      var definition = isWeapon ? weaponById(item.id) : null;
      return '<tr data-row="' + index + '" class="' + (index === state.storeIndex ? 'sel' : '') + '">' +
        '<td class="idx">' + (index + 1) + '</td><td>' + (isWeapon ? '武器' : '模组') + '</td>' +
        '<td>' + esc(isWeapon ? (definition ? weaponName(definition) : item.id) : perkName(item)) + '</td>' +
        '<td>' + esc(isWeapon ? item.id : item) + '</td></tr>';
    }).join('');
    if (!rows) rows = '<tr><td colspan="4" class="empty-row">商店为空</td></tr>';
    els.content.innerHTML = '<div class="card"><div class="card-head"><div class="card-title">当前商店</div>' +
      '<span class="badge">' + list.length + ' 项</span><div class="spacer"></div><div class="tools">' +
      '<button id="addStoreWeapon">添加武器</button><button id="addStoreMod11">添加武器模组</button>' +
      '<button id="addStoreMod12">添加装备模组</button><button id="delStoreBtn" class="danger" ' + (!list.length ? 'disabled' : '') + '>删除</button>' +
      '</div></div><div class="table-wrap"><table class="inv-table"><thead><tr><td>#</td><td>类型</td><td>名称</td><td>内部 ID</td></tr></thead><tbody>' +
      rows + '</tbody></table></div><div id="storeEditor" style="margin-top:12px"></div></div>';
    bindTableRows('store');
    document.getElementById('addStoreWeapon').addEventListener('click', function () {
      list.push(makeWeapon(0)); state.storeIndex = list.length - 1; markDirty(); render();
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

  // ---------------------------------------------------------------- 关卡与解锁

  function listInput(key, label, numeric) {
    var value = entry(key);
    var text = Array.isArray(value) ? value.map(function (item) {
      return numeric ? intVal(item) : String(item);
    }).join(', ') : '';
    return '<div class="card"><div class="card-title">' + esc(label) + '</div>' +
      '<input class="wide" data-list-key="' + key + '" data-numeric="' + (numeric ? '1' : '0') + '" value="' + esc(text) + '">' +
      '<div class="hint">使用逗号分隔，直接保存原始索引，不检查解锁顺序。</div></div>';
  }

  function renderProgress() {
    var stages = entry('stages');
    var selectedClasses = new Set(entry('bpClasses').map(intVal));
    els.content.innerHTML = '<div class="card"><div class="card-head"><div class="card-title">关卡状态（0 未完成 / 1 已完成）</div>' +
      '<button id="unlockAllStages">解锁 60 关</button></div><div class="stage-grid">' +
      Array.from({length: DATA.maxMission}, function (_, index) {
        return '<label><input type="checkbox" data-stage="' + index + '" ' + (index < stages.length && intVal(stages[index]) ? 'checked' : '') +
          (index >= stages.length ? ' disabled' : '') + '>' + (index + 1) + '</label>';
      }).join('') + '</div><div class="hint" style="margin-top:8px">当前 stages 长度：' + stages.length + '。全解锁保留最后一关为当前未完成关。</div></div>' +
      '<div class="card"><div class="card-title">职业蓝图 bpClasses</div><div class="class-checks">' +
      DATA.classes.map(function (cls, index) {
        return '<label><input type="checkbox" data-bp-class="' + index + '"' + (selectedClasses.has(index) ? ' checked' : '') + '>' +
          esc((cls.nameZh || cls.name) + ' [' + index + ']') + '</label>';
      }).join('') + '</div><div class="subsection"><label class="field check"><input type="checkbox" data-root="gotAkq" data-kind="bool"' +
        (entry('gotAkq') ? ' checked' : '') + '><label>gotAkq</label></label></div></div>' +
      listInput('bpOwned', '已拥有武器蓝图 bpOwned', true) +
      listInput('bpBuilt', '已建造武器蓝图 bpBuilt', true) +
      listInput('uniqueClasses', '特殊职业解锁 uniqueClasses', false) +
      listInput('achievements', '成就 achievements', true) +
      '<div class="card"><div class="card-title">成就计数 achOb</div><textarea class="code" id="achObEditor">' +
        esc(JSON.stringify(toPlain(entry('achOb'), new WeakSet()), null, 2)) + '</textarea></div>';
    rootInputBindings();
    els.content.querySelectorAll('[data-stage]').forEach(function (input) {
      input.addEventListener('change', function () {
        var index = Number(input.dataset.stage);
        stages[index] = new AmfInt(input.checked ? 1 : 0); markDirty();
      });
    });
    document.getElementById('unlockAllStages').addEventListener('click', function () {
      var next = Array.from({length: DATA.maxMission}, function () { return new AmfInt(1); });
      next[next.length - 1] = new AmfInt(0);
      state.parsed.entries.set('stages', next); markDirty(); render();
    });
    els.content.querySelectorAll('[data-bp-class]').forEach(function (input) {
      input.addEventListener('change', function () {
        var selected = Array.from(els.content.querySelectorAll('[data-bp-class]:checked')).map(function (box) {
          return new AmfInt(Number(box.dataset.bpClass));
        });
        state.parsed.entries.set('bpClasses', selected); markDirty();
      });
    });
    els.content.querySelectorAll('[data-list-key]').forEach(function (input) {
      input.addEventListener('change', function () {
        var parts = input.value.split(/[,，\s]+/).map(function (part) { return part.trim(); }).filter(Boolean);
        var numeric = input.dataset.numeric === '1';
        if (numeric && parts.some(function (part) { return !/^-?\d+$/.test(part); })) {
          setStatus(input.dataset.listKey + ' 只能包含整数索引。', 'err'); return;
        }
        state.parsed.entries.set(input.dataset.listKey, parts.map(function (part) {
          return numeric ? new AmfInt(Number(part)) : part;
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
      return new AmfInt(toInt(incoming, original.value, -268435456, 268435455));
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
      return incoming.map(function (value, index) {
        return index < original.length ? mergeLike(original[index], value) : inferValue(value);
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
      validateEntries(next);
      state.parsed.entries = next;
      markDirty(); render();
      els.modal.hidden = true;
      setStatus('高级 JSON 已应用，请下载修改副本。', 'ok');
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
    validateEntries(state.parsed.entries);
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
      link.download = downloadedName();
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      state.dirty = false;
      els.dirtyFlag.hidden = true;
      setStatus('回读校验通过，已下载 ' + downloadedName() + '（' + out.length + ' 字节），原文件未修改。', 'ok');
    } catch (error) {
      setStatus('导出已阻止：' + error.message, 'err');
    }
  }

  // ---------------------------------------------------------------- 事件绑定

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
    setStatus('已切换数据目录；已有物品 ID 未被改写。');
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
}());
