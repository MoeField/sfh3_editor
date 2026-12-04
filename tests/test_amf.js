'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const AmfSol = require(path.join(root, 'web/amf.js'));
const sample = new Uint8Array(fs.readFileSync(path.join(root, 'SFH3_SO_RFJJj3545jhH.sol')));

function deepEqual(a, b) {
  if (a === b) return true;
  if (a instanceof AmfSol.AmfInt || b instanceof AmfSol.AmfInt) {
    return a instanceof AmfSol.AmfInt && b instanceof AmfSol.AmfInt && a.value === b.value;
  }
  if (a instanceof AmfSol.Amf3Value || b instanceof AmfSol.Amf3Value) {
    return a instanceof AmfSol.Amf3Value && b instanceof AmfSol.Amf3Value && deepEqual(a.value, b.value);
  }
  if (a instanceof AmfSol.AmfByteArray || b instanceof AmfSol.AmfByteArray) {
    return a instanceof AmfSol.AmfByteArray && b instanceof AmfSol.AmfByteArray &&
      Buffer.compare(Buffer.from(a.bytes), Buffer.from(b.bytes)) === 0;
  }
  if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ak = Object.keys(a), bk = Object.keys(b);
    return ak.length === bk.length && ak.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }
  return Object.is(a, b);
}

// 1. 样本应当字节级往返（AMF3 字符串表 / trait 表 / 对象引用表）。
const parsed = AmfSol.parseSol(sample);
assert.strictEqual(parsed.name, 'SFH3_SO_RFJJj3545jhH');
assert.strictEqual(parsed.encoding, AmfSol.AMF3);
const rebuilt = AmfSol.buildSol(parsed);
assert.strictEqual(Buffer.compare(Buffer.from(rebuilt), Buffer.from(sample)), 0, '样本字节级往返');
const reparsed = AmfSol.parseSol(rebuilt);
assert(deepEqual(Array.from(parsed.entries), Array.from(reparsed.entries)), '语义往返');

// 2. 特殊类型与 29 位边界。
const entries = new Map();
entries.set('intMin', new AmfSol.AmfInt(-268435456));
entries.set('intMax', new AmfSol.AmfInt(268435455));
entries.set('doubleBig', 2000000000);
entries.set('boolT', true);
entries.set('boolF', false);
entries.set('nil', null);
entries.set('undef', undefined);
entries.set('date', new Date(1700000000000));
entries.set('bytes', new AmfSol.AmfByteArray(new Uint8Array([0, 1, 2, 255])));
entries.set('text', '中文 · emoji 😀');
entries.set('nested', [
  {id: 'Honey Badger', rarity: new AmfSol.AmfInt(2), level: new AmfSol.AmfInt(30), upgrades: new AmfSol.AmfInt(31)},
  [1, 2, 3],
  'x'
]);
const synthetic = AmfSol.buildSol({header: parsed.header, encoding: AmfSol.AMF3, entries});
const syntheticParsed = AmfSol.parseSol(synthetic);
assert(deepEqual(Array.from(entries), Array.from(syntheticParsed.entries)), '特殊类型往返');
assert.strictEqual(syntheticParsed.entries.get('doubleBig'), 2000000000);
assert.strictEqual(syntheticParsed.entries.get('undef'), undefined);
assert.strictEqual(syntheticParsed.entries.get('date').getTime(), 1700000000000);
assert.strictEqual(Buffer.compare(Buffer.from(syntheticParsed.entries.get('bytes').bytes), Buffer.from([0, 1, 2, 255])), 0);

// 3. 对象引用/循环引用不应无限递归。
const cyclic = {name: 'loop'};
cyclic.self = cyclic;
const cycleBytes = AmfSol.buildSol({header: parsed.header, encoding: AmfSol.AMF3, entries: new Map([['cycle', cyclic]])});
const cycleParsed = AmfSol.parseSol(cycleBytes);
const got = cycleParsed.entries.get('cycle');
assert.strictEqual(got.self, got, '循环引用应恢复为同一对象');

// 4. 重复编码稳定，且重复字符串不会无限膨胀。
const again = AmfSol.buildSol(syntheticParsed);
assert.strictEqual(Buffer.compare(Buffer.from(again), Buffer.from(synthetic)), 0, '重复编码字节稳定');

// 5. 非法输入应明确报错而不是静默吞掉。
let threw = false;
try { AmfSol.parseSol(new Uint8Array([0, 0xbf, 0, 0, 0, 0, 0, 0])); } catch (error) { threw = true; }
assert(threw, '截断的 SOL 应报错');

console.log('amf tests passed');
