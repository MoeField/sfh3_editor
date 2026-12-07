# 战火英雄3 存档编辑器（Web 版）

浏览器内的 SFH3 <code>.sol</code> 存档编辑器。解析和写入全部在本地完成，不上传文件。

**网页版地址：<https://sfh3.miku.pub/>**

## 功能

- 读取 AMF3 <code>SharedObject</code>，保留未知根字段和未知 ID。
- 四个版本 profile：英文原版、Pzwboy 汉化、U77 汉化（中文武器 ID）、西部苦力怕汉化/平衡版（XBKP）。
- 基础资源、设置、出战队伍。
- 英雄：等级、经验、状态、缺陷（负向/配对增益/其他词条分组、配对切换）、职业特性、连杀、三组技能、装备、外观、主/副武器。
- 外观预览：Canvas 播放 <code>UNIT_new_305</code> idle 待机（4～62 帧，30fps）；底图保留躯干/四肢，叠加当前 <code>head / body / waist</code> 帧，head 帧已含默认 face/hair；<code>body / skin</code> 等也有部件缩略图。按职业 size 相对缩放，并显示正常帧/特殊帧/越界检查。
- 职业外观修正：检测到 <code>head/body</code> 不属于当前职业 <code>frames</code> 时，提供“按职业修正 / 全部修正”；坏存档的典型症状是所有职业都写成 <code>81/81</code>。
- 武器展示：英雄预览显示主/副武器槽，使用解包的 <code>DefineSprite_844</code> 枪械图标，并显示名称、等级、品质、强化和 type。品质 3 按游戏规则使用 <code>namePerf</code> 名称，并取 <code>枪械帧 + 3</code> 的外观。
- 标题旁显示 <code>vDDHHMM</code> 构建版本（日+小时+分钟），用于判断是否加载了旧缓存；标题下提供 GitHub 项目链接。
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

## 网页版与 GitHub Pages

网页版是纯静态文件，没有前端构建步骤；GitHub Pages 直接发布 <code>web/</code> 目录，部署时在 CI 里写入构建版本。

- 工作流：<code>.github/workflows/pages.yml</code>
- 触发：推送到 <code>main</code>，或在 Actions 页面手动 <code>workflow_dispatch</code>
- 发布内容：<code>web/index.html</code>、<code>amf.js</code>、<code>data.js</code>、<code>core.js</code>、<code>app.js</code>

首次部署时需要在仓库设置里启用 Pages：

~~~text
Settings -> Pages -> Build and deployment -> Source = GitHub Actions
~~~

之后推送 <code>main</code> 即可自动部署到 <https://sfh3.miku.pub/>。GitHub Pages 原始地址 <https://moefield.github.io/sfh3_editor/> 会跳转到这个自定义域名。

本地预览（不需要构建）：

~~~bash
cd sfh3_editor
python3 -m http.server --directory web 8000
# 打开 http://127.0.0.1:8000/
~~~

## 项目结构

| 路径 | 说明 |
| --- | --- |
| <code>web/</code> | 纯前端网页版，无构建步骤、无第三方运行时依赖 |
| <code>web/amf.js</code> | AMF0 / AMF3 与 <code>.sol</code> 编解码 |
| <code>web/data.js</code> | 由反编译源码生成的武器/职业/词条/成就/任务目录 |
| <code>web/core.js</code> | 版本 profile、名称解析、蓝图、诊断、正常化 |
| <code>web/avatar.js</code> | 解包精灵表索引与字段映射（head/body/hair/face/skin） |
| <code>web/version.js</code> | 构建版本号（CI 部署时覆盖为当前日+小时+分钟） |
| <code>web/assets/parts/</code> | UNIT_new 的头/身体/腰/臂/腿/脚/头发/面部/皮肤部件表（含逐帧 bbox） |
| <code>web/assets/guns.png</code> | 枪械图标（含品质 0～3 变体） |
| <code>web/unitnew_idle.json</code> | <code>UNIT_new_305</code> idle 4～62 帧的子 clip 矩阵清单（浏览器重写用） |
| <code>doc/UNIT_new_305_英雄展示重写.md</code> | Menu 英雄展示/待机动画的解包记录与浏览器重写说明 |
| <code>web/guns.js</code> | 枪械帧标签 → 图标表位置映射 |
| <code>web/app.js</code> | 编辑器界面与存档修改逻辑 |
| <code>tools/extract_data.py</code> | 从四套 <code>decompiled/</code> 目录生成 <code>data.js</code> |
| <code>tests/</code> | AMF、core、DOM mock 测试 |
| <code>doc/</code> | 技术报告与存档结构笔记 |
| <code>.github/workflows/pages.yml</code> | GitHub Pages 自动部署工作流（上传 <code>web/</code>） |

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

## 参考资料

- [Fandom：SFH 3 Hero customization guide（WIP）](<https://strike-force-heroes-3.fandom.com/wiki/User_blog:Ivilok_enderos/SFH_3_Hero_customization_guide_(Traits,weapon_%27upgrades%27...wip)>)：字段名/数组位置的旁证；部分 ID 数量和数值与源码不一致，详见技术报告附录 F。
- [百度贴吧：7499269153](https://tieba.baidu.com/p/7499269153)：当前被百度安全验证拦截，未能直接读取正文。
- [K73：战火英雄3存档修改教程](https://www.k73.com/glzq/103239.html)：2015 年转载的贴吧入门教程，主要是找 <code>.sol</code> 与 FlashSolEditor 操作。
- [Bilibili：战火英雄游玩及存档（包含避坑）](https://www.bilibili.com/read/cv15520682/)：存档替换前关闭游戏、备份，以及“新获得的英雄/武器先再打一场再保存”的提示。

## 免责声明

本项目是非官方粉丝工具，与 Sky9 Games / Armor Games 无隶属关系，仅用于存档结构研究、个人存档修复与外观预览。

《Strike Force Heroes 3》的游戏图像、音频、代码、商标等素材版权归 Sky9 Games 及相应权利方所有；本工具不主张任何素材版权，也不得用于商业分发。
