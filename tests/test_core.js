'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
global.window = global;
const AmfSol = require(path.join(root, 'web/amf.js'));
require(path.join(root, 'web/data.js'));
const Core = require(path.join(root, 'web/core.js'));
Core.init(window.SFH3_DATA);
const sample = new Uint8Array(fs.readFileSync(path.join(root, 'SFH3_SO_RFJJj3545jhH.sol')));

function fresh() { return AmfSol.parseSol(sample).entries; }
function analyze(mutator) {
  const entries = fresh();
  if (mutator) mutator(entries);
  return Core.analyze(entries);
}
function has(rep, code, type) {
  const list = type ? rep[type] : rep.errors.concat(rep.warnings);
  return list.some((item) => item.code === code);
}

// 数据目录不变量
assert.strictEqual(window.SFH3_DATA.weapons.length, 66);
assert.strictEqual(window.SFH3_DATA.classes.length, 9);
assert.strictEqual(window.SFH3_DATA.perks.length, 109);
assert.strictEqual(window.SFH3_DATA.achievements.length, 21);
assert.strictEqual(window.SFH3_DATA.missions.length, 60);
assert.strictEqual(window.SFH3_DATA.challenges.length, 12);
assert.strictEqual(Core.blueprintList().length, 55);
assert.strictEqual(Core.weaponAt(0).id, 'TAC 45');
assert.strictEqual(Core.weaponAt(54).id, 'Rail Gun');
assert.strictEqual(Core.weaponAt(50).id, 'Ion Cannon');
assert.strictEqual(window.SFH3_DATA.weapons.filter((w) => w.u77Id !== w.id).length, 25);

// XBKP 的 akq 与英文版不同：这是编辑器必须按版本覆盖的关键数据。
const englishAkq = Core.classById('english', 'akq');
const xbkpAkq = Core.classById('xbkp', 'akq');
assert.deepStrictEqual(englishAkq.frames, [41, 51]);
assert.deepStrictEqual(xbkpAkq.frames, [150, 200]);
assert.strictEqual(xbkpAkq.perks.length, 11);
assert.strictEqual(englishAkq.perks.length, 3);
assert.strictEqual(Core.className('english', 'akq'), 'Knight');
assert.strictEqual(Core.className('xbkp', 'akq'), '骑士');
assert.strictEqual(Core.className('u77', 'akq'), '骑士');

// 样本：0 错误、2 个跨类型 flaw 警告。
const sampleRep = analyze();
assert.strictEqual(sampleRep.errors.length, 0, JSON.stringify(sampleRep.errors));
assert.strictEqual(sampleRep.warnings.length, 2);
assert(has(sampleRep, 'hero.flaw.cross', 'warnings'));

// 关卡 0..3 与越界
assert(has(analyze((e) => e.get('stages').push(new AmfSol.AmfInt(4))), 'stages.range', 'errors'));
assert(has(analyze((e) => { e.get('stages').length = 0; }), 'root.stages', 'errors'));

// 蓝图索引必须是 itemAr 0..54，且 bpBuilt 每个 type 至少一件
assert(has(analyze((e) => e.get('bpBuilt').push(new AmfSol.AmfInt(55))), 'bpBuilt.range', 'errors'));
assert(has(analyze((e) => { e.get('bpBuilt').length = 0; }), 'bpBuilt.coverage', 'errors'));
assert(has(analyze((e) => { e.get('bpBuilt').push(e.get('bpBuilt')[0]); }), 'bpBuilt.duplicate', 'warnings'));

// 未知 ID 会阻止导出；跨类型 flaw 只警告
assert(has(analyze((e) => { e.get('heroes')[0].flaw = 'no_such_perk'; }), 'hero.flaw', 'errors'));
assert(!analyze((e) => { e.get('heroes')[0].flaw = null; }).warnings.some((w) => w.path === 'heroes[0]' && w.code === 'hero.flaw.cross'));
assert(has(analyze((e) => { e.get('heroes')[0].flaw = 'detect1'; }), 'hero.flaw.cross', 'warnings'));

// 英雄等级/武器等级/状态只警告
assert(has(analyze((e) => { e.get('heroes')[0].level = new AmfSol.AmfInt(31); }), 'hero.level.high', 'warnings'));
assert(has(analyze((e) => { e.get('heroes')[0].primary.level = new AmfSol.AmfInt(31); }), 'weapon.level.high', 'warnings'));
assert(has(analyze((e) => { e.get('heroes')[0].status = new AmfSol.AmfInt(500); }), 'hero.status.range', 'warnings'));

// items[12] 的 type 9 会返回 13；type 5 应放在 11
assert(has(analyze((e) => { e.get('items')[12].push('poop'); }), 'items.type13', 'warnings'));
assert(has(analyze((e) => { e.get('items')[12].push('dmg1'); }), 'items.type11', 'warnings'));

// mapItem 类型
assert(has(analyze((e) => { e.get('mapItem').push('$akq'); }), 'mapItem.class', 'errors') === false);
assert(has(analyze((e) => { e.get('mapItem').push('no_such_reward'); }), 'mapItem.id', 'errors'));
assert(has(analyze((e) => { e.get('mapItem').push(1000); }), 'mapItem.number', 'errors') === false);

// 资金超过 29 位仍是合法 double
assert(has(analyze((e) => { e.set('funds', 2000000000); }), 'funds.high', 'warnings') === false);

// storeItem 的非空编辑提示原版读档缺陷
assert(has(analyze((e) => { e.set('storeItem', 'dmg1'); }), 'slot.bug', 'warnings'));

// 跨职业选择/跨类型候选只作为 info
assert(has(sampleRep, 'hero.perks.cross', 'infos'));

// 正常化工具
const hero = {flaw: 'detect1'};
const result = Core.normalizeFlaw('xbkp', hero);
assert.deepStrictEqual(result, {from: 'detect1', to: 'detect0'});
assert.strictEqual(hero.flaw, 'detect0');
const hero2 = {flaw: 'no_such'};
assert.strictEqual(Core.normalizeFlaw('xbkp', hero2).to, 'aim0');

// flaw 配对关系与极性：type 3 是负向，clash 指向 type 3 的是正向。
assert.deepStrictEqual(Core.flawOpposites('detect0').map((item) => item.id), ['detect1']);
assert.deepStrictEqual(Core.flawOpposites('regen0').map((item) => item.id).sort(), ['regen1', 'regen2']);
assert.deepStrictEqual(Core.flawOpposites('detect1').map((item) => item.id), ['detect0']);
assert.strictEqual(Core.perkPolarity('detect0'), 'negative');
assert.strictEqual(Core.perkPolarity('detect1'), 'positive');
assert.strictEqual(Core.perkPolarity('streak2'), 'other');

// 同类的 trait/streak 跨类型值只给 info，不阻止导出。
assert(has(analyze((e) => { e.get('heroes')[0].trait = 'detect1'; }), 'hero.trait.cross', 'infos'));
assert(has(analyze((e) => { e.get('heroes')[0].streak = 'regen1'; }), 'hero.streak.cross', 'infos'));

// 新建英雄/武器在 XBKP 下使用正确目录
const newHero = Core.makeHero('xbkp');
assert.strictEqual(newHero.cls, 'eng');
assert.strictEqual(newHero.perks.length, 3);
const newAkq = Core.makeHero('xbkp');
newAkq.cls = 'akq';
Core.normalizeHeroClass('xbkp', newAkq);
assert.strictEqual(newAkq.perks.length, 3);
const u77Weapon = Core.makeWeapon('u77', 0);
assert.strictEqual(u77Weapon.id, 'TAC 45');
const fiveSeven = Core.weaponById('Five Seven');
assert.strictEqual(Core.saveWeaponId('u77', fiveSeven), '五七手枪');
assert.strictEqual(Core.saveWeaponId('english', fiveSeven), 'Five Seven');

console.log('core tests passed');
