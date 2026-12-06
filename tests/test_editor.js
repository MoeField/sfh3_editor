'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {fileFrom, root} = require('./dom-mock');

(async () => {
  const editor = global.__SFH3_EDITOR__;
  assert(editor, 'app.js 应暴露测试 API');
  const bytes = fs.readFileSync(path.join(root, 'SFH3_SO_RFJJj3545jhH.sol'));
  await editor.loadFile(fileFrom(bytes, 'SFH3_SO_RFJJj3545jhH.sol'), null);
  const state = editor.state;
  assert(state.parsed, '应成功解析样本');
  assert.strictEqual(state.profile, 'xbkp', '样本应被识别为西部苦力怕版');
  assert.strictEqual(state.diagnostics.errors.length, 0, '样本不应有结构错误');
  assert.strictEqual(state.diagnostics.warnings.length, 2, '样本应保留两个跨类型 flaw 警告');
  assert.strictEqual(state.tab, 'basic', '无错误时应进入基础页');

  // 所有页面都应能在不抛异常的情况下渲染。
  for (const tab of ['basic', 'heroes', 'inventory', 'store', 'progress', 'rewards', 'diagnostics']) {
    state.tab = tab;
    editor.render();
  }

  // 英雄页应包含外观预览 SVG。
  state.tab = 'heroes';
  editor.render();
  assert(editor.els.content.innerHTML.includes('avatarStage'), '英雄页应包含外观预览容器');
  assert(editor.els.content.innerHTML.includes('外观素材预览'), '英雄页应包含外观素材预览标题');
  assert(editor.els.content.innerHTML.includes('assets/head.png'), '外观预览应使用解包的头像素材');
  assert(editor.els.content.innerHTML.includes('asset-portrait'), '外观预览应包含素材拼接头像');
  assert(editor.els.content.innerHTML.includes('asset-fullbody'), '外观预览应包含 UNIT_new 全身底图');
  assert(editor.els.content.innerHTML.includes('weapon-showcase'), '英雄页应显示武器槽');
  assert(editor.els.content.innerHTML.includes('assets/guns.png'), '武器槽应使用解包的枪械图标');
  state.heroIndex = 1;
  editor.render();
  assert(editor.els.content.innerHTML.includes('Popper'), '品质 3 的 Five Seven 应显示 namePerf=Popper');
  state.heroIndex = 0;
  assert(editor.els.content.innerHTML.includes('avatarCheck'), '外观预览应显示帧兼容性检查');
  const Avatar = window.SFH3Avatar;
  assert(Avatar.rawHead(81, 7) === 87, 'head 帧必须按原始 color 偏移，不能先把 color 夹到 1..6');
  assert(Avatar.frameInfo('head', 276).valid, 'head 276 是有效帧');
  assert(!Avatar.frameInfo('head', 277).valid, 'head 277 越界');
  assert(!Avatar.frameInfo('hair', 13).valid, 'hair 13 超出 12 帧精灵');
  const xbkpAkq = window.SFH3Core.classById('xbkp', 'akq');
  assert(xbkpAkq.frames.join(',') === '150,200', 'XBKP 骑士正常帧应为 150/200');
  assert(xbkpAkq.size === 0.75, 'XBKP 骑士 size 应为 0.75');

  // 坏存档：所有职业都写 head/body=81，应出现全局修正提示。
  const badBytes = fs.readFileSync(path.join(root, 'tests/fixtures/SFH3_bad_appearance.sol'));
  await editor.loadFile(fileFrom(badBytes, 'SFH3_SO_RFJJj3545jhH.sol'), null);
  state.tab = 'heroes';
  editor.render();
  assert(editor.els.content.innerHTML.includes('不属于当前职业正常帧'), '坏存档应提示职业帧不匹配');
  assert(editor.els.content.innerHTML.includes('fixAllAppearance'), '坏存档应提供全部修正按钮');

  // 恢复好样本，继续做字节级复原验证。
  await editor.loadFile(fileFrom(bytes, 'SFH3_SO_RFJJj3545jhH.sol'), null);
  state.tab = 'heroes';
  editor.render();

  // 未修改时应当字节级复原样本（验证 AMF 字符串/trait 表）。
  const out = editor.buildValidated();
  assert.strictEqual(Buffer.compare(Buffer.from(out), bytes), 0, '未修改导出的字节应与样本一致');

  // 显式正常化缺陷后应变为 type=3，并且不再产生该警告。
  const hero = state.parsed.entries.get('heroes')[0];
  assert.strictEqual(hero.flaw, 'detect1');
  const SFH3Core = global.window.SFH3Core;
  const result = SFH3Core.normalizeFlaw(state.profile, hero);
  assert.deepStrictEqual(result, {from: 'detect1', to: 'detect0'});
  const diagnostics = SFH3Core.analyze(state.parsed.entries);
  assert.strictEqual(diagnostics.warnings.filter((w) => w.code === 'hero.flaw.cross').length, 1, '另一位 regen1 仍保留');

  // 大额资金应写成 double，而不是被 29 位 int 截断。
  state.parsed.entries.set('funds', 2000000000);
  const big = editor.buildValidated();
  const parsed = global.window.AmfSol.parseSol(new Uint8Array(big));
  assert.strictEqual(parsed.entries.get('funds'), 2000000000, '大额资金应保留为 double');

  // 下载文件名应按 SOL 名而不是原始文件名。
  assert.strictEqual(editor.downloadName(), 'SFH3_SO_RFJJj3545jhH.sol');

  // 关卡 2/3 和武器等级 31 应按原类型写回，不被降级。
  state.parsed.entries.get('stages')[0] = new global.window.AmfSol.AmfInt(3);
  state.parsed.entries.get('heroes')[0].primary.level = new global.window.AmfSol.AmfInt(31);
  const edited = editor.buildValidated();
  const editedParsed = global.window.AmfSol.parseSol(new Uint8Array(edited));
  assert.strictEqual(global.window.SFH3Core.intVal(editedParsed.entries.get('stages')[0]), 3);
  assert.strictEqual(global.window.SFH3Core.intVal(editedParsed.entries.get('heroes')[0].primary.level), 31);

  // 有结构错误时：自动进入诊断页，导出默认被阻止，勾选允许后可导出。
  const A = global.window.AmfSol;
  const brokenParsed = A.parseSol(new Uint8Array(bytes));
  brokenParsed.entries.get('bpBuilt').length = 0;
  const brokenBytes = A.buildSol(brokenParsed);
  await editor.loadFile(fileFrom(brokenBytes, 'SFH3_SO_RFJJj3545jhH.sol'), null);
  assert.strictEqual(state.tab, 'diagnostics', '有结构错误时应进入诊断页');
  assert(state.diagnostics.errors.length > 0, '应报告 bpBuilt 覆盖错误');
  let blocked = false;
  try { editor.buildValidated(); } catch (error) { blocked = true; }
  assert(blocked, '有错误时导出应被阻止');
  state.allowErrors = true;
  const forced = editor.buildValidated();
  assert(forced.length > 0, '允许后应能导出');

  console.log('editor tests passed');
})().catch((error) => { console.error(error); process.exit(1); });
