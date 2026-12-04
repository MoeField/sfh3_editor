/*
 * SFH3 存档编辑器的纯数据层：版本目录、名称解析、正常化工具与存档诊断。
 *
 * 该文件不依赖 DOM，浏览器（window.SFH3Core）和 Node 测试都可直接加载。
 * 依赖 data.js 生成的 window.SFH3_DATA。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SFH3Core = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DATA = null;

  function init(data) {
    if (!data || !Array.isArray(data.weapons)) throw new Error('SFH3_DATA 未加载');
    DATA = data;
  }

  function isAmfInt(value) {
    return !!(value && typeof value === 'object' && value.__amfInt === true);
  }

  function intVal(value) {
    if (isAmfInt(value)) return value.value;
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 1 : 0;
    return NaN;
  }

  function numberVal(value) {
    if (isAmfInt(value)) return value.value;
    if (typeof value === 'number') return value;
    return NaN;
  }

  function isObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function profile(id) {
    return DATA.profiles.find(function (item) { return item.id === id; }) || DATA.profiles[0];
  }

  function classBase(id) {
    return DATA.classes.find(function (item) { return item.id === id; }) || null;
  }

  function classById(profileId, id) {
    var base = classBase(id);
    if (!base) return null;
    var info = profile(profileId);
    var override = info.classOverride && DATA.classOverrides && DATA.classOverrides[info.classOverride];
    var patch = override && override[id];
    if (!patch) return base;
    var out = {};
    Object.keys(base).forEach(function (key) { out[key] = base[key]; });
    Object.keys(patch).forEach(function (key) { out[key] = patch[key]; });
    return out;
  }

  function classes(profileId) {
    return DATA.classes.map(function (item) { return classById(profileId, item.id); });
  }

  function pickName(profileId, item, suffix) {
    if (!item) return '';
    var info = profile(profileId);
    var key = info.nameKey;
    if (suffix === 'armor') key = key === 'name' ? 'armorName' : key.replace('Name', 'ArmorName');
    var value = item[key];
    if (value) return value;
    if (suffix === 'armor') return item.armorName || item.name || item.id || '';
    if (key === 'u77Name') return item.u77Name || item.u77Id || item.name;
    return item.name || item.id || '';
  }

  function className(profileId, id) {
    return pickName(profileId, classById(profileId, id)) || id;
  }

  function weaponById(id) {
    if (typeof id !== 'string') return null;
    return DATA.weapons.find(function (item) { return item.id === id || item.u77Id === id; }) || null;
  }

  function weaponName(profileId, weapon) {
    if (!weapon) return '';
    var info = profile(profileId);
    var value = weapon[info.nameKey];
    return value || weapon.name || weapon.id;
  }

  function weaponNameById(profileId, id) {
    return weaponName(profileId, weaponById(id)) || id;
  }

  function saveWeaponId(profileId, weapon) {
    var info = profile(profileId);
    return info.weaponId === 'u77Id' ? weapon.u77Id : weapon.id;
  }

  function perkById(id) {
    if (typeof id !== 'string') return null;
    return DATA.perks.find(function (item) { return item.id === id; }) || null;
  }

  function perkName(profileId, id) {
    var item = perkById(id);
    return item ? pickName(profileId, item) : String(id == null ? '' : id);
  }

  function armorName(profileId, id) {
    var item = perkById(id);
    return item ? (pickName(profileId, item, 'armor') || item.armorName || item.id) : String(id == null ? '' : id);
  }

  function weaponAt(index) {
    var list = blueprintList();
    var item = list[index];
    return item ? item.weapon : null;
  }

  function blueprintList() {
    var out = [];
    DATA.weapons.forEach(function (weapon) {
      if (weapon.type <= 10) out.push({ index: out.length, weapon: weapon });
    });
    return out;
  }

  function achievementByIndex(index) {
    return DATA.achievements.find(function (item) { return item.index === index; }) || null;
  }

  function missionByIndex(index) {
    return DATA.missions[index] || null;
  }

  function perkIdsOfType(type) {
    return DATA.perks.filter(function (item) { return item.type === type; }).map(function (item) { return item.id; });
  }

  function flawIds() {
    return perkIdsOfType(3);
  }

  // flaw 正常只生成 type=3 的负向词条；但读档只按 ID 查表。
  // 这些辅助函数只描述“词条与缺陷的配对关系”，不把其他 type 直接判成非法。
  function flawCounterparts(id) {
    var item = perkById(id);
    if (!item) return [];
    return DATA.perks.filter(function (perk) {
      return perk.type >= 0 && perk.type !== 3 && perk.clash === item.id;
    });
  }

  function flawOpposites(id) {
    var item = perkById(id);
    if (!item) return [];
    if (item.type === 3) return flawCounterparts(id);
    var negative = item.clash ? perkById(item.clash) : null;
    return negative && negative.type === 3 ? [negative] : [];
  }

  function perkPolarity(id) {
    var item = perkById(id);
    if (!item) return 'unknown';
    if (item.type === 3) return 'negative';
    if (item.clash) {
      var pair = perkById(item.clash);
      if (pair && pair.type === 3) return 'positive';
    }
    return 'other';
  }

  function makePerks(profileId, clsId, flawId) {
    var cls = classById(profileId, clsId) || classById(profileId, 'eng');
    var used = new Set();
    var flaw = perkById(flawId);
    if (flaw && flaw.clash) used.add(flaw.clash);
    // UnitInfo.RandomPerks() 固定只创建三组技能，即使职业定义里的
    // perks 数组更长（西部苦力怕版的 akq 是 0..10 的全类型表）。
    return cls.perks.slice(0, 3).map(function (type) {
      var candidates = [];
      var list = DATA.perks.filter(function (item) { return item.type === type && !used.has(item.id); });
      for (var i = 0; i < list.length && candidates.length < 2; i++) {
        candidates.push(list[i].id);
        used.add(list[i].id);
      }
      return [candidates[0] || 'none', candidates[1] || 'none', 0];
    });
  }

  function makeWeapon(profileId, type) {
    var weapon = DATA.weapons.find(function (item) { return item.type === type && item.type <= 10; }) || DATA.weapons[0];
    return { id: saveWeaponId(profileId, weapon), rarity: 0, level: 1, upgrades: 0 };
  }

  function makeHero(profileId) {
    var cls = classById(profileId, 'eng');
    var hero = {
      name: '新英雄',
      level: 1,
      cls: cls.id,
      trait: cls.traits[0],
      streak: cls.streaks[0],
      flaw: flawIds()[0] || 'none',
      perks: [],
      exp: 0,
      head: cls.frames[0],
      body: cls.frames[0],
      face: 1,
      skin: 1,
      hair: 1,
      color: 1,
      status: 400,
      weaponMod: null,
      armorMod: null
    };
    hero.perks = makePerks(profileId, hero.cls, hero.flaw);
    return hero;
  }

  function normalizeHeroClass(profileId, hero) {
    var cls = classById(profileId, hero.cls) || classById(profileId, 'eng');
    if (cls.traits.indexOf(hero.trait) === -1) hero.trait = cls.traits[0];
    if (cls.streaks.indexOf(hero.streak) === -1) hero.streak = cls.streaks[0];
    if (!Array.isArray(hero.perks) || hero.perks.length !== 3) {
      hero.perks = makePerks(profileId, hero.cls, hero.flaw);
      return;
    }
    cls.perks.slice(0, 3).forEach(function (type, group) {
      var row = hero.perks[group];
      if (!Array.isArray(row) || row.length < 3) {
        hero.perks[group] = makePerks(profileId, hero.cls, hero.flaw)[group];
        return;
      }
      var valid = perkIdsOfType(type);
      for (var pos = 0; pos < 2; pos++) {
        if (valid.indexOf(row[pos]) === -1) {
          row[pos] = valid.find(function (id) { return row.indexOf(id) === -1; }) || valid[0] || 'none';
          row[2] = 0;
        }
      }
      var select = intVal(row[2]);
      if (select < 0 || select > 2) row[2] = 0;
    });
  }

  function normalizeFlaw(profileId, hero) {
    var old = hero.flaw;
    var oldItem = perkById(old);
    if (oldItem && oldItem.type === 3) return null;
    var replacement = oldItem && oldItem.clash && perkById(oldItem.clash) && perkById(oldItem.clash).type === 3
      ? oldItem.clash
      : flawIds()[0];
    hero.flaw = replacement;
    return { from: old, to: replacement };
  }

  function normalizeWeaponLevel(value) {
    var level = intVal(value);
    if (!isFinite(level)) return 1;
    if (level > DATA.maxLevel) return DATA.maxLevel + 1;
    return level;
  }

  function analyze(entries) {
    var errors = [];
    var warnings = [];
    var infos = [];
    var seenUnknownRoot = [];
    var knownRoot = {
      sound: 1, music: 1, voices: 1, graphQual: 1, graphLights: 1, graphGlow: 1, graphPart: 1,
      screenShake: 1, screenBlood: 1, blood: 1, rightclick: 1,
      funds: 1, stages: 1, achievements: 1, achOb: 1,
      bpClasses: 1, bpOwned: 1, bpBuilt: 1, uniqueClasses: 1, gotAkq: 1,
      mapItem: 1, storeItem: 1, workshopItem: 1,
      heroes: 1, squad: 1, items: 1, day: 1, storeItems: 1, storeOrder: 1,
      justHired: 1, lastDaily: 1, savedBefore: 1
    };

    function get(key) { return entries.get(key); }
    function error(code, path, message) { errors.push({ code: code, path: path, message: message }); }
    function warn(code, path, message) { warnings.push({ code: code, path: path, message: message }); }
    function info(code, path, message) { infos.push({ code: code, path: path, message: message }); }
    function requireArray(key, label, min) {
      var value = get(key);
      if (!Array.isArray(value)) {
        error('root.' + key, key, label + ' 必须是数组');
        return null;
      }
      if (min != null && value.length < min) error('root.' + key, key, label + ' 至少需要 ' + min + ' 项');
      return value;
    }

    entries.forEach(function (value, key) {
      if (!knownRoot[key]) seenUnknownRoot.push(key);
    });
    if (seenUnknownRoot.length) info('root.unknown', '', '保留未知根字段：' + seenUnknownRoot.join(', '));

    if (!get('savedBefore')) error('savedBefore', 'savedBefore', 'savedBefore 不是真值，游戏不会调用 loadFromObject');

    ['funds', 'day'].forEach(function (key) {
      var value = get(key);
      if (typeof value === 'number' || isAmfInt(value)) {
        var n = numberVal(value);
        if (!isFinite(n)) error('field.' + key, key, key + ' 不是有效数值');
        else if (key === 'funds' && n > 2147483647) warn('funds.high', key, '资金超过 int32 上限，游戏按 int 截断');
        else if (key === 'day' && n < 1) warn('day.low', key, '天数小于 1，正常游戏从第 1 天开始');
      } else {
        error('field.' + key, key, key + ' 不是数值');
      }
    });

    var settingsBool = ['sound', 'music', 'voices', 'graphLights', 'graphGlow', 'screenShake', 'screenBlood'];
    settingsBool.forEach(function (key) {
      if (typeof get(key) !== 'boolean') warn('setting.type', key, key + ' 正常应为布尔值');
    });
    var settingsInt = { graphQual: 2, graphPart: 2, blood: 2, rightclick: 2 };
    Object.keys(settingsInt).forEach(function (key) {
      var n = intVal(get(key));
      if (!isFinite(n)) warn('setting.type', key, key + ' 不是整数');
      else if (n < 0 || n > settingsInt[key]) warn('setting.range', key, key + ' 正常范围为 0..' + settingsInt[key]);
    });

    var stages = requireArray('stages', 'stages', 1);
    if (stages) {
      if (stages.length > DATA.maxMission) warn('stages.length', 'stages', 'stages 超过 maxMission=' + DATA.maxMission);
      stages.forEach(function (value, index) {
        var n = intVal(value);
        if (!isFinite(n)) error('stages.type', 'stages[' + index + ']', '关卡值不是整数');
        else if (n < 0 || n > 3) error('stages.range', 'stages[' + index + ']', '关卡值应为 0..3（当前 ' + n + '）');
      });
    }

    var achievements = requireArray('achievements', 'achievements', 0);
    if (achievements) {
      var achSeen = new Set();
      achievements.forEach(function (value, index) {
        var n = intVal(value);
        if (!isFinite(n)) error('achievements.type', 'achievements[' + index + ']', '成就下标不是整数');
        else if (!achievementByIndex(n)) error('achievements.range', 'achievements[' + index + ']', '成就不存在：' + n);
        else if (achSeen.has(n)) warn('achievements.duplicate', 'achievements[' + index + ']', '成就下标重复：' + n);
        achSeen.add(n);
      });
    }

    var achOb = get('achOb');
    if (!isObject(achOb)) warn('achOb.type', 'achOb', 'achOb 正常应为对象');
    else Object.keys(achOb).forEach(function (key) {
      var n = numberVal(achOb[key]);
      if (!isFinite(n)) warn('achOb.value', 'achOb.' + key, '成就计数不是数值');
    });

    var bpClasses = requireArray('bpClasses', 'bpClasses', 0);
    if (bpClasses) {
      var clsSeen = new Set();
      bpClasses.forEach(function (value, index) {
        var n = intVal(value);
        if (!isFinite(n)) error('bpClasses.type', 'bpClasses[' + index + ']', '职业蓝图下标不是整数');
        else if (!DATA.classes[n]) error('bpClasses.range', 'bpClasses[' + index + ']', '职业下标越界：' + n);
        else if (clsSeen.has(n)) warn('bpClasses.duplicate', 'bpClasses[' + index + ']', '职业蓝图重复：' + n);
        clsSeen.add(n);
      });
    }

    var blueprintWeapons = blueprintList();
    function checkBlueprintList(key) {
      var list = requireArray(key, key, 0);
      if (!list) return;
      var seen = new Set();
      list.forEach(function (value, index) {
        var n = intVal(value);
        if (!isFinite(n)) { error(key + '.type', key + '[' + index + ']', '蓝图下标不是整数'); return; }
        if (!blueprintWeapons[n]) { error(key + '.range', key + '[' + index + ']', '蓝图下标越界（0..' + (blueprintWeapons.length - 1) + '）：' + n); return; }
        if (seen.has(n)) warn(key + '.duplicate', key + '[' + index + ']', '蓝图下标重复：' + n);
        seen.add(n);
      });
      return list;
    }
    var bpOwned = checkBlueprintList('bpOwned');
    var bpBuilt = checkBlueprintList('bpBuilt');
    if (bpBuilt) {
      var builtTypes = new Set();
      bpBuilt.forEach(function (value) {
        var entry = blueprintWeapons[intVal(value)];
        if (entry) builtTypes.add(entry.weapon.type);
      });
      var missing = [];
      for (var t = 0; t <= 10; t++) if (!builtTypes.has(t)) missing.push(t);
      if (missing.length) {
        error('bpBuilt.coverage', 'bpBuilt', '缺少这些武器类型的已建蓝图：' + missing.join(', ') +
          '。getRandomGunId(type) 会在该类型上无限循环，商店/随机奖励可能卡死。');
      }
    }

    var uniqueClasses = requireArray('uniqueClasses', 'uniqueClasses', 0);
    if (uniqueClasses) {
      uniqueClasses.forEach(function (value, index) {
        if (typeof value !== 'string') { error('uniqueClasses.type', 'uniqueClasses[' + index + ']', '特殊职业队列元素应为字符串'); return; }
        var id = value.charAt(0) === '$' ? value.slice(1) : value;
        if (!classBase(id)) error('uniqueClasses.range', 'uniqueClasses[' + index + ']', '未知职业 ID：' + value);
      });
    }

    var heroes = requireArray('heroes', 'heroes', 1);
    if (heroes) {
      if (heroes.length > 15) warn('heroes.length', 'heroes', '英雄数量超过 15，菜单只显示前 15 名');
      heroes.forEach(function (hero, index) {
        var path = 'heroes[' + index + ']';
        if (!isObject(hero)) { error('hero.type', path, '英雄不是对象'); return; }
        if (typeof hero.name !== 'string' || !hero.name) warn('hero.name', path, '英雄缺少名称');
        var cls = classById(profile('english').id, hero.cls);
        if (!cls) error('hero.cls', path, '未知职业：' + hero.cls);
        var level = intVal(hero.level);
        if (!isFinite(level) || level < 1) warn('hero.level', path, '英雄等级异常：' + hero.level);
        else if (level > DATA.maxLevel) warn('hero.level.high', path, '英雄等级超过 ' + DATA.maxLevel + '，经验/UI 可能异常');
        var status = intVal(hero.status);
        if (!isFinite(status)) warn('hero.status', path, '状态不是整数');
        else if (status < 0 || status > 400) warn('hero.status.range', path, '状态正常为 0..400，当前 ' + status);
        var exp = numberVal(hero.exp);
        if (!isFinite(exp) || exp < 0) warn('hero.exp', path, '经验不是有效的非负数');
        if (hero.trait == null || hero.trait === '') warn('hero.trait.empty', path, 'trait 为空；正常英雄应有一个职业特性词条');
        else {
          var traitItem = perkById(hero.trait);
          if (!traitItem) error('hero.trait', path, '未知职业特性：' + hero.trait);
          else if (traitItem.type !== 4 || (cls && cls.traits.indexOf(hero.trait) === -1)) {
            info('hero.trait.cross', path, 'trait 不是本职业正常特性：' + hero.trait +
              '（type ' + traitItem.type + '）。读档只按 ID 查表，仍会生效');
          }
        }
        if (hero.streak == null || hero.streak === '') warn('hero.streak.empty', path, 'streak 为空；createSquadCode() 会直接查 itemOb[streak]');
        else {
          var streakItem = perkById(hero.streak);
          if (!streakItem) error('hero.streak', path, '未知连杀词条：' + hero.streak);
          else if (streakItem.type !== 6 || (cls && cls.streaks.indexOf(hero.streak) === -1)) {
            info('hero.streak.cross', path, 'streak 不是本职业正常连杀：' + hero.streak +
              '（type ' + streakItem.type + '）。读档只按 ID 查表，仍会生效');
          }
        }
        if (hero.flaw == null || hero.flaw === '') {
          warn('hero.flaw.empty', path, 'flaw 为空；createSquadCode() 会直接查 itemOb[flaw]');
        } else {
          var flaw = perkById(hero.flaw);
          if (!flaw) error('hero.flaw', path, '未知缺陷/词条：' + hero.flaw);
          else if (flaw.type !== 3) warn('hero.flaw.cross', path,
            'flaw 是非正常缺陷词条：' + hero.flaw + '（type ' + flaw.type + '）。读档不校验类型，会按该 ID 生效；正常招募只会生成 type 3 缺陷');
        }
        if (hero.weaponMod != null && hero.weaponMod !== '') {
          var wm = perkById(hero.weaponMod);
          if (!wm) error('hero.weaponMod', path, '未知武器模组：' + hero.weaponMod);
          else if (wm.type !== 5) warn('hero.weaponMod.type', path,
            'weaponMod 不是 type=5 武器模组：' + hero.weaponMod + '（type ' + wm.type + '）。读档不校验类型，会按该 ID 生效');
        }
        if (hero.armorMod != null && hero.armorMod !== '') {
          var am = perkById(hero.armorMod);
          if (!am) error('hero.armorMod', path, '未知装备模组：' + hero.armorMod);
          else if (!am.armorName) warn('hero.armorMod.type', path,
            'armorMod 没有 armorname：' + hero.armorMod + '（type ' + am.type + '）。读档不校验类型，会按该 ID 生效');
        }
        if (!Array.isArray(hero.perks)) {
          error('hero.perks', path, 'perks 必须是三组数组');
        } else {
          if (hero.perks.length !== 3) error('hero.perks.length', path, 'perks 必须正好三组');
          hero.perks.forEach(function (row, group) {
            var rp = path + '.perks[' + group + ']';
            if (!Array.isArray(row) || row.length < 3) { error('hero.perks.row', rp, '技能组必须是 [候选1, 候选2, 选择]'); return; }
            if (row.length > 3) warn('hero.perks.extra', rp, '技能组超过 3 项，游戏只读取前 3 项');
            for (var pos = 0; pos < 2; pos++) {
              var id = row[pos];
              if (id === 'none') continue;
              var perk = perkById(id);
              if (!perk) error('hero.perks.id', rp + '[' + pos + ']', '未知技能 ID：' + id);
              else if (cls && cls.perks[group] != null && perk.type !== cls.perks[group]) {
                info('hero.perks.cross', rp + '[' + pos + ']', '跨职业技能候选：' + id + '（type ' + perk.type + '）');
              }
            }
            var sel = intVal(row[2]);
            if (!isFinite(sel) || sel < 0 || sel > 2) error('hero.perks.select', rp + '[2]', '技能选择值应为 0..2：' + row[2]);
          });
        }
        ['primary', 'secondary'].forEach(function (slot) {
          if (hero[slot] != null) checkWeapon(hero[slot], path + '.' + slot);
        });
      });
    }

    var squad = requireArray('squad', 'squad', 0);
    if (squad) {
      var squadSeen = new Set();
      var heroCount = heroes ? heroes.length : 0;
      var positive = 0;
      squad.forEach(function (value, index) {
        var n = intVal(value);
        if (!isFinite(n)) { error('squad.type', 'squad[' + index + ']', '队伍元素不是整数'); return; }
        if (n < -1 || n >= heroCount) warn('squad.range', 'squad[' + index + ']', '队伍英雄下标越界，菜单会改成 -1：' + n);
        if (n >= 0) {
          positive++;
          if (squadSeen.has(n)) warn('squad.duplicate', 'squad[' + index + ']', '同一英雄在队伍中出现多次：' + n);
          squadSeen.add(n);
        }
      });
      if (!positive) warn('squad.empty', 'squad', '队伍中没有英雄');
      if (squad.length > 5) warn('squad.length', 'squad', '队伍超过 5 个槽位，快速/每日模式只使用 5 个');
    }

    var items = requireArray('items', 'items', 13);
    if (items) {
      if (items.length > 13) warn('items.length', 'items.length', 'items 超过 13 个分类，游戏只按输入长度读取');
      items.forEach(function (list, cat) {
        if (!Array.isArray(list)) { error('items.category', 'items[' + cat + ']', '背包分类不是数组'); return; }
        if (list.length > 24) warn('items.cap', 'items[' + cat + ']', '背包分类超过 24 件，菜单只显示/操作 24 件');
        list.forEach(function (entry, index) {
          var path = 'items[' + cat + '][' + index + ']';
          if (cat <= 10) {
            checkWeapon(entry, path);
          } else if (cat === 11) {
            if (typeof entry !== 'string') { error('items.type', path, '武器模组分类元素应为字符串'); return; }
            var perk = perkById(entry);
            if (!perk) error('items.id', path, '未知模组 ID：' + entry);
            else if (perk.type !== 5) warn('items.type5', path, 'items[11] 正常只放 type=5 武器模组：' + entry);
          } else {
            if (typeof entry !== 'string') { error('items.type', path, '装备分类元素应为字符串'); return; }
            var perk2 = perkById(entry);
            if (!perk2) error('items.id', path, '未知装备/词条 ID：' + entry);
            else if (perk2.type === 5) warn('items.type11', path, 'type=5 武器模组正常放在 items[11]：' + entry);
            else if (perk2.type === 9) warn('items.type13', path, 'type=9 垃圾在 getGunType() 中返回 13，放进 items[12] 会与只有 0..12 的分类冲突：' + entry);
          }
        });
      });
    }

    var storeItems = requireArray('storeItems', 'storeItems', 0);
    if (storeItems) {
      if (storeItems.length > 12) warn('storeItems.length', 'storeItems', '商店超过 12 项，菜单只显示前 12 项');
      storeItems.forEach(function (entry, index) {
        var path = 'storeItems[' + index + ']';
        if (isObject(entry)) checkWeapon(entry, path);
        else if (typeof entry === 'string') {
          var storePerk = perkById(entry);
          if (!storePerk) error('storeItems.id', path, '商店字符串既不是词条也不是已识别武器：' + entry);
          else if (storePerk.type === 9) warn('storeItems.poop', path, 'type=9 垃圾购买时 getGunType() 返回 13，可能越界：' + entry);
        } else error('storeItems.type', path, '商店元素应为武器对象或词条字符串');
      });
    }

    var mapItem = requireArray('mapItem', 'mapItem', 0);
    if (mapItem) {
      mapItem.forEach(function (entry, index) {
        var path = 'mapItem[' + index + ']';
        if (typeof entry === 'number' || isAmfInt(entry)) {
          if (!isFinite(numberVal(entry))) error('mapItem.number', path, '资金奖励不是有效数值');
          return;
        }
        if (isObject(entry)) { checkWeapon(entry, path); return; }
        if (typeof entry !== 'string') { error('mapItem.type', path, '待领取奖励类型无法识别'); return; }
        if (entry === 'features') return;
        if (entry.charAt(0) === '$') {
          if (!classBase(entry.slice(1))) error('mapItem.class', path, '未知独特职业：' + entry);
          return;
        }
        var weapon = weaponById(entry);
        if (weapon) {
          if (weapon.type > 10) error('mapItem.weapon', path, '蓝图奖励引用了不可进 itemAr 的内部武器：' + entry + '（type ' + weapon.type + '）');
          return;
        }
        if (classBase(entry)) return;
        var perk = perkById(entry);
        if (perk) {
          if (perk.type === 9) warn('mapItem.poop', path, 'type=9 垃圾进入背包时 getGunType() 返回 13，可能越界：' + entry);
          return;
        }
        error('mapItem.id', path, '未知待领取奖励：' + entry);
      });
    }

    ['storeItem', 'workshopItem'].forEach(function (key) {
      if (!entries.has(key)) return;
      var value = get(key);
      if (value == null) return;
      var path = key;
      if (isObject(value)) checkWeapon(value, path);
      else if (typeof value === 'string') {
        var slotPerk = perkById(value);
        if (!slotPerk && !weaponById(value)) warn('slot.type', path, '奖励槽字符串不是已知词条：' + value);
        else if (slotPerk && slotPerk.type === 9) warn('slot.poop', path, 'type=9 垃圾领取时 getGunType() 返回 13，可能越界：' + value);
      } else warn('slot.type', path, key + ' 类型异常');
      warn('slot.bug', path, '原版 loadFromObject() 没有从存档恢复该字段（疑似赋值方向写反），编辑后游戏读档仍可能丢失');
    });

    if (get('lastDaily') != null && typeof get('lastDaily') !== 'string') warn('lastDaily.type', 'lastDaily', 'lastDaily 正常为字符串或 null');
    if (typeof get('justHired') !== 'boolean') warn('justHired.type', 'justHired', 'justHired 正常为布尔值');
    if (typeof get('gotAkq') !== 'boolean') warn('gotAkq.type', 'gotAkq', 'gotAkq 正常为布尔值');

    var storeOrder = requireArray('storeOrder', 'storeOrder', 0);
    if (storeOrder) {
      storeOrder.forEach(function (value, index) {
        var n = intVal(value);
        if (!isFinite(n) || n < 0 || n > 12) warn('storeOrder.range', 'storeOrder[' + index + ']', '商品类型袋应为 0..12：' + value);
      });
    }

    function checkWeapon(weapon, path) {
      if (!isObject(weapon)) { error('weapon.type', path, '武器不是对象'); return; }
      var definition = weaponById(weapon.id);
      if (!definition) { error('weapon.id', path, '未知武器 ID：' + weapon.id); return; }
      if (definition.type > 10) warn('weapon.internal', path, '武器 ID 属于内部定义(type>10)，不应作为玩家武器：' + weapon.id);
      var rarity = intVal(weapon.rarity);
      if (!isFinite(rarity) || rarity < 0 || rarity > 5) warn('weapon.rarity', path, '品质正常为 0..5：' + weapon.rarity);
      var level = intVal(weapon.level);
      if (!isFinite(level) || level < 1) warn('weapon.level', path, '武器等级异常：' + weapon.level);
      else if (level > 30) warn('weapon.level.high', path, '武器等级超过 30；GunInfo 构造函数会把它改成 31');
      var upgrades = intVal(weapon.upgrades);
      if (!isFinite(upgrades) || upgrades < 0 || upgrades > 31) warn('weapon.upgrades', path, '强化位掩码正常为 0..31：' + weapon.upgrades);
    }

    return { errors: errors, warnings: warnings, infos: infos };
  }

  return {
    init: init,
    profile: profile,
    profiles: function () { return DATA.profiles.slice(); },
    classBase: classBase,
    classById: classById,
    classes: classes,
    className: className,
    classIds: function () { return DATA.classes.map(function (item) { return item.id; }); },
    weaponById: weaponById,
    weaponName: weaponName,
    weaponNameById: weaponNameById,
    saveWeaponId: saveWeaponId,
    blueprintList: blueprintList,
    weaponAt: weaponAt,
    perkById: perkById,
    perkName: perkName,
    armorName: armorName,
    perkIdsOfType: perkIdsOfType,
    flawIds: flawIds,
    flawCounterparts: flawCounterparts,
    flawOpposites: flawOpposites,
    perkPolarity: perkPolarity,
    achievementByIndex: achievementByIndex,
    missionByIndex: missionByIndex,
    makePerks: makePerks,
    makeWeapon: makeWeapon,
    makeHero: makeHero,
    normalizeHeroClass: normalizeHeroClass,
    normalizeFlaw: normalizeFlaw,
    normalizeWeaponLevel: normalizeWeaponLevel,
    analyze: analyze,
    intVal: intVal,
    numberVal: numberVal,
    isAmfInt: isAmfInt
  };
});
