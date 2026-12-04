# 战火英雄3 存档编辑器（Web 版）

浏览器内的 SFH3 <code>.sol</code> 存档编辑器。解析和写入全部在本地完成，不上传文件。

## 功能

- 读取 AMF3 <code>SharedObject</code>，保留未知根字段和未知 ID。
- 四个版本 profile：英文原版、Pzwboy 汉化、U77 汉化（中文武器 ID）、西部苦力怕汉化/平衡版（XBKP）。
- 基础资源、设置、出战队伍。
- 英雄：等级、经验、状态、缺陷、职业特性、连杀、三组技能、装备、外观、主/副武器。
- 背包：0～10 武器分类、11 武器模组、12 装备/其他词条。
- 商店 <code>storeItems</code> 与商品类型袋 <code>storeOrder</code>。
- 关卡 0～3 难度进度、职业蓝图、55 项武器蓝图、21 个成就、<code>achOb</code> 计数。
- 待领取队列 <code>mapItem</code>、老虎机/工坊奖励槽 <code>storeItem/workshopItem</code>。
- 诊断页：错误阻止导出，警告只提示；“允许导出带错误存档”需手动勾选。
- 高级 JSON：保留 AMF3 类型标记，支持循环引用与未知识别。

## 使用

1. 用“打开存档”选择 <code>.sol</code>，或把文件拖到页面。
2. 在左侧按分类编辑；顶部“保存到原文件”只在浏览器支持文件写入句柄时可用。
3. 更推荐“下载修改副本”：文件名按 SOL 名生成（例如 <code>SFH3_SO_RFJJj3545jhH.sol</code>），可直接放回 Ruffle/Flash 的 SharedObject 目录。
4. 修改前请备份原文件，并关闭正在运行的游戏；游戏运行中保存可能被覆盖。

Ruffle 的 SharedObject 常见路径：

~~~text
<Ruffle 配置目录>/SharedObjects/<随机目录>/SFH3_SO_RFJJj3545jhH.sol
~~~

U77 存档名为 <code>SFH3_SO_RFJJj3545jhH_MHHF.sol</code>；编辑器会自动识别。

## 版本说明

- 四个 SWF 的 <code>Main.VERSION</code> 都是 <code>v20.8s</code>，文件名中的 v20.3s 不能作为版本依据。
- U77 把 25 个武器 **ID** 改成中文；Pzwboy/XBKP 保留英文 ID，只改显示名。
- XBKP 的骑士 <code>akq</code> 数值与英文/Pzwboy 不同；编辑器通过 <code>classOverrides.xbkp.akq</code> 覆盖。
- 自动检测只根据 SOL 名、U77 武器 ID 和 XBKP 起始英雄签名；识别不准时可在“数据版本”里手动切换。切换只影响新建物品的 ID 和名称显示，不改写已有 ID。

## 重要提示：原版行为，不是编辑器能修的

- <code>storeItem</code>/<code>workshopItem</code> 的 <code>loadFromObject</code> 分支疑似把赋值方向写反，读档不会恢复这两个奖励。编辑器会保留/展示并提示；需要领取时可用“转移到 mapItem”。
- <code>Stats_Perks.getGunType()</code> 对 type=9（垃圾）返回 13，而背包只有 0～12；把垃圾放进 <code>items[12]</code> 有越界风险。
- <code>bpBuilt</code> 缺少某个武器 type 时，<code>getRandomGunId(type)</code> 会无限循环；编辑器诊断会报错，并提供“补齐 bpBuilt 每类一件”。
- 未知武器/词条 ID、越界蓝图下标、缺失 <code>bpBuilt</code> 类型等可能让游戏菜单或战斗崩溃；诊断会阻止导出，除非手动允许。
- 修改 <code>stages</code> 不会回放 <code>PostGame</code> 的逐关奖励，也不会自动补成就/<code>mapItem</code>。

## 数据生成

<code>web/data.js</code> 由反编译源码生成，不要手工维护：

~~~bash
cd sfh3_editor
python3 tools/extract_data.py
~~~

脚本读取四套 <code>decompiled/</code> 目录，提取 <code>Stats_Guns.as</code>、<code>Stats_Classes.as</code>、<code>Stats_Perks.as</code>、<code>Stats_Missions.as</code> 的 <code>addItem</code> 调用，生成武器/职业/词条/成就/任务目录。

## 测试

~~~bash
cd sfh3_editor
node tests/test_amf.js
node tests/test_core.js
node tests/test_editor.js
~~~

- <code>test_amf.js</code>：样本字节级往返、特殊类型、循环引用、非法输入。
- <code>test_core.js</code>：数据不变量、诊断用例、版本覆盖、正常化。
- <code>test_editor.js</code>：最小 DOM mock 加载真实样本、渲染全部页面、导出校验。

## 文档

- [游戏本体技术分析报告](doc/SFH3_游戏本体技术分析报告.md)
- [存档结构笔记](doc/存档结构.md)

## 免责声明

本项目仅用于存档结构研究和个人存档修复。游戏代码、素材和商标归原作者/发行方所有；请勿用于商业分发。
