# 战火英雄3（SFH3）游戏本体解包、运行架构与存档系统技术报告

> 编写日期：2026-12-04  
> 证据范围：仓库内四个 SFH3 SWF、四套反编译 AS3 脚本、一个 2047 字节的 <code>.sol</code> 样本、当前 Web 存档编辑器及其修复版本。  
> 结论口径：本文区分“静态源码可证”“样本可证”“仍需 Ruffle/Flash 实机验证”三类，不把“读档不检查”写成“绝对安全”。

## 0. 摘要

本报告在四个 SWF 的容器级解析和 502 个 AS3 类脚本的源码核对基础上，给出 SFH3 的运行架构、静态数据表、AMF3 存档结构，以及当前存档修改器的缺陷与修复记录。核心结论如下：

- 四个 SWF 都是 **CWS（zlib 压缩）SWF v15**，舞台 **800×600**、**30 FPS**、主时间轴 **25 帧**；四版脚本数量均为 **502 个 AS3 类**，但只有 **2 个 DoABC 标签**，说明 502 个类集中在两个 ABC 块中。
- 四个文件的 <code>Main.VERSION</code> 都写着 **v20.8s**，文件名中的 v20.3s 不能作为可靠版本号；版本差异应看代码、数据表、字体和存档名。
- 四版脚本数量和分类计数一致：**311 个游戏类、93 个 Box2D 类、68 个 Google Analytics 类、30 个 fl 组件类**（U77 有少量中文命名的类文件差异）。引擎结构和存档清单一脉相承，差异主要是本地化文本、字体、U77 武器 ID、西部苦力怕版（XBKP）的骑士职业数值。
- 战斗是 **30Hz 固定步长的单线程本地模拟**：<code>Game.EnterFrame</code> 固定顺序推进地图粒子、竞技场、Box2D、连杀、HUD、单位、拾取物、子弹、特效、比赛规则、雷达和水面。
- 玩法碰撞不是 Box2D：墙体来自 <code>Arena.wall</code> 的 <code>BitmapData</code> alpha 像素，单位和子弹用自定义多点/AABB 检测；Box2D 只负责可推动箱体和尸体布偶。
- 存档是 AMF3 <code>SharedObject</code>，根对象是普通动态对象。保存清单共 32 次 push、31 个唯一字段，另写 <code>savedBefore=true</code>，因此样本共有 32 个根键。
- 当前样本 <code>SFH3_SO_RFJJj3545jhH.sol</code> 为 **2047 字节、32 个根键**；修复后的 AMF 编解码器可以把它 **逐字节原样重建**，这是字符串表、trait 表和对象引用表处理正确的强证据。
- 静态数据规模：**66 个武器定义（其中 55 个进入 itemAr）、9 个职业、109 个词条、21 个成就、60 个任务（12 个挑战）**。
- 剧情/独特单位允许跨类型词条；正常招募的 <code>flaw</code> 只从 18 个 type=3 缺陷中抽取，但读档不检查类型。编辑器的正确策略是“保留 + 警告 + 显式正常化”，而不是打开时静默改写。
- 当前编辑器存在会改变存档语义的问题：打开时静默修复 <code>detect1/regen1</code>、把 <code>stages</code> 当布尔、蓝图用裸下标、缺少 <code>mapItem</code>/奖励槽编辑、只识别两种版本、<code>items[12]</code> 选项不全、资金被 29 位 int 截断、AMF 重编码膨胀、下载文件名不适合 Ruffle 等。修复版已逐项处理，并加入诊断系统和自动化测试。

## 1. 研究范围、证据与方法

### 1.1 分析对象

| 文件 | 压缩大小 | 解压后大小 | SHA-256 前 16 位 |
| --- | ---: | ---: | --- |
| <code>战火英雄3 v20.3s英文原版.swf</code> | 19,403,178 | 22,295,528 | <code>de1331f2d7359681</code> |
| <code>战火英雄3 v20.3sU77汉化版.swf</code> | 30,205,119 | 36,040,517 | <code>b62d73ca08d1d7fa</code> |
| <code>战火英雄3 v20.8s Pzwboy汉化版.swf</code> | 20,236,653 | 23,215,211 | <code>53391c3e2302b806</code> |
| <code>战火英雄3 v20.8s西部苦力怕汉化版.swf</code> | 25,547,459 | 29,871,484 | <code>c6dfc960f2379b7c</code> |

四套反编译脚本位于：

- <code>decompiled/v20.3s_english/scripts/</code>
- <code>decompiled/v20.3s_u77/scripts/scripts/</code>
- <code>decompiled/v20.8s_pzwboy/scripts/scripts/</code>
- <code>decompiled/v20.8s_xbkp/scripts/scripts/</code>

本文以英文版路径作为行号基准；U77/Pzwboy/XBKP 的差异会单独标注。四个版本的 <code>UnitInfo.as</code>、<code>GunInfo.as</code>、<code>Arena.as</code>、<code>PhysWorld.as</code> 文本完全一致，说明核心单位/枪械/地图/物理没有分叉。

### 1.2 容器级证据

用 zlib 解压 CWS 后解析 SWF 标签，四版的关键标签计数如下：

| 项目 | 英文 | U77 | Pzwboy | XBKP |
| --- | ---: | ---: | ---: | ---: |
| 总标签数 | 4,623 | 4,647 | 4,610 | 4,634 |
| DoABC | 2 | 2 | 2 | 2 |
| DoABC 总字节 | 886,894 | 889,623 | 892,751 | 896,281 |
| DefineSprite | 424 | 424 | 424 | 424 |
| DefineShape | 1,634 | 1,634 | 1,634 | 1,634 |
| DefineSound | 121 | 121 | 121 | 121 |
| DefineFont3 | 19 | 20 | 20 | 20 |
| DefineFont3 字节 | 148,424 | 13,612,245 | 1,086,813 | 7,709,120 |

字体数据解释了体积差异：U77 和 XBKP 内嵌了较大的中文字体，Pzwboy 也增加了字体；英文版字体只有约 145KB。DoABC 只有两个，说明反编译导出的 502 个 <code>.as</code> 是类级别拆分，而不是 502 个独立 ABC。

### 1.3 存档样本

<code>SFH3_SO_RFJJj3545jhH.sol</code> 是本次唯一可用的真实样本。它的 SOL 头为：

~~~text
00 BF            版本
00 00 07 F9      长度字段 = 2047 - 6 = 2041
54 43 53 4F      "TCSO"
00 14            名称长度 20
...              "SFH3_SO_RFJJj3545jhH"（20 字节）
00 00 00         3 字节填充
03               AMF3
~~~

头部共 42 字节，随后是 32 个“键 + AMF3 值 + 0x00 填充”的记录。样本是 XBKP 存档：首英雄 Wesley 的 <code>trait=turret1</code>、<code>flaw=detect1</code>、<code>streak=rockettur</code>，与 XBKP 的 <code>starter1</code> 定义一致。

### 1.4 限制

- 只有一个存档样本；AMF 字符串表/trait 表的行为在该样本上做到了字节级验证，但不能替代大量真实存档的统计验证。
- 没有在 Ruffle 中做完整读档、进菜单、进战斗、再保存的闭环测试；涉及 <code>storeItem/workshopItem</code> 的丢失表现、<code>getGunType</code> 返回 13、<code>bpBuilt</code> 无限循环等，均以源码路径和静态推演为主。
- 反编译文本含 <code>§§push</code> 等伪指令和变量名差异；本文只把可读控制流和明确赋值作为证据，不把反编译变量名当成游戏语义。
- 本报告不讨论素材/代码的版权归属。

## 2. 版本辨析

### 2.1 版本字符串不可靠

四个 <code>Main.as</code> 都设置：

~~~text
Main.WIDTH = 800;
Main.HEIGHT = 600;
Main.VERSION = "v20.8s";
~~~

证据：<code>decompiled/v20.3s_english/scripts/Main.as:56-59</code>。因此：

- 文件名写 v20.3s 的英文版和 U77 版，运行时也显示 v20.8s。
- 不能仅凭文件名或标题判断二进制版本；应比较脚本哈希、数据表、字体和存档名。
- 四版之间大量 <code>.as</code> 差异是反编译器的变量命名/内联差异（例如 U77 的 <code>navigateToURL</code> 内联），不应全部当成玩法改动。

### 2.2 四版真正的差异

| 维度 | 英文 | U77 | Pzwboy | XBKP |
| --- | --- | --- | --- | --- |
| SharedObject 名 | <code>SFH3_SO_RFJJj3545jhH</code> | <code>SFH3_SO_RFJJj3545jhH_MHHF</code> | 同英文 | 同英文 |
| 新档 <code>blood</code> 默认 | 0 | 2 | 2 | 2 |
| 武器 ID | 英文 | 25 个改为中文 ID | 英文 | 英文 |
| 武器/职业/词条显示名 | 英文 | 中文 | 中文 | 中文 |
| 骑士 <code>akq</code> 数值 | 近战专精 | 同英文 | 同英文 | 全面强化 |
| 开场 Logo | 赞助商判断 | 同英文 | 直接 Sky9 | 同英文 |
| 内嵌字体 | 小 | 很大 | 中 | 大 |

证据：<code>SD.as:220-223</code>、<code>SD.as:237-244</code>；<code>Stats_Guns.as</code> 的 addItem 首参数；<code>Stats_Classes.as:54-73</code>；<code>Main.as:103-131</code>。

### 2.3 U77 的 25 个武器 ID

U77 不是“只改显示名”，而是直接把 <code>Stats_Guns.addItem</code> 的第二个参数（id）改成中文。正常存档的 <code>GunInfo.id</code> 因此是中文。完整映射见附录 A 的 U77 ID 列；主要包括：

~~~text
Five Seven -> 五七手枪        Crossbow -> 弩
Desert Eagle -> 沙漠之鹰      Bizon -> 野牛冲锋枪
Knife -> 小刀                 Club -> 警棍
Axe -> 战斧                   Katana -> 武士刀
Stun Baton -> 光剑            Honey Badger -> 蜜獾突击步枪
Intervention -> 狙击枪        Lynx -> 山猫
Vulcan -> M134转轮机枪        Panzer -> 标枪导弹
Tesla -> 特斯拉步枪           Flame Thrower -> 火焰喷射枪
Flak Cannon -> 高射炮         Freeze Ray -> 冻结射线枪
Acid Hound -> 腐蚀枪          Ion Cannon -> 离子加农炮
Laser Cutter -> 激光切割枪    Pulse Rifle -> 脉冲步枪
Rail Gun -> 轨道炮            Betsy -> 贝西
Shuriken -> 手里剑
~~~

注意：U77 的 <code>Flak Cannon</code> 行是 <code>addItem(9,"高射炮","激光枪",...)</code>，所以 **ID 是“高射炮”，显示名是“激光枪”**，不能只记一个字段。Pzwboy/XBKP 则保留英文 ID，只改第三个参数（name）。

### 2.4 XBKP 的骑士职业是真正的数值差异

英文/Pzwboy 的 <code>akq</code> 是“只会近战”的骑士：

~~~text
size=0.9, health=[115,255], crit=[0,0], aim=[1,1],
mobile=[5,10], aggro=[5,10], frames=[41,51],
perks=[0,2,0], primary=[2], secondary=[2]
~~~

XBKP 的 <code>akq</code> 被改成全能单位：

~~~text
size=0.75, health=[250,500], crit=[100,100], aim=[10,10],
mobile=[10,10], aggro=[10,10], frames=[150,200],
perks=[0,1,2,3,4,5,6,7,8,9,10],
primary=[0..10], secondary=[0..10]
~~~

证据：<code>decompiled/v20.8s_xbkp/scripts/scripts/Stats_Classes.as:73</code>。

还有一个容易忽略的点：<code>UnitInfo.RandomPerks()</code> 固定只创建 **三组** 技能（循环 <code>i&lt;3</code>），因此即使 XBKP 的 <code>akq.perks</code> 有 11 个类型，游戏实际也只使用前三个类型 <code>[0,1,2]</code>。编辑器的技能组也必须按前三项处理，不能按 11 组渲染。

XBKP 还改了起始英雄和 <code>$akq</code>：

~~~text
英文 starter1: trait=tired1, flaw=detect0, streak 先 dualtur 后 aimbot（最终 aimbot）
XBKP starter1: trait=turret1, flaw=detect1, streak=rockettur
              perks=[[turret2,regen1,0],[dodge,regen2,0],[magnet,assist,0]]

英文 $akq: trait=tired1, flaw=luck0
XBKP $akq: trait=focus, flaw=luck1
~~~

证据：<code>Stats_Classes.as:347-380</code>（英文）与 <code>decompiled/v20.8s_xbkp/scripts/scripts/Stats_Classes.as:347-380</code>。样本 Wesley 的字段与 XBKP 完全吻合，这也是编辑器能自动识别样本版本的依据。

## 3. 启动、场景与主循环

### 3.1 Main：舞台、输入和赞助商

<code>Main</code> 是文档根类。<code>[SWF]</code> 元数据声明 800×600、30 FPS；构造时注册帧脚本，加入舞台后执行 <code>Init</code>：

- 设置 <code>Main.STAGE</code>、宽高、<code>Main.VERSION</code>；
- 注册键盘、鼠标、滚轮、右键、激活/失活事件；
- 用 <code>checkUrl</code> 判断 armorgames/notdoppler/sky9games；
- 启动 <code>LoaderScreen</code>；
- 创建 Google Analytics 跟踪器（UA-64256681-1）。

证据：<code>Main.as:10</code>、<code>Main.as:40-88</code>、<code>Main.as:176-188</code>。

### 3.2 加载与 BH 预渲染

<code>LoaderScreen</code> 读取 <code>loaderInfo.bytesLoaded/bytesTotal</code> 显示加载百分比。加载完成后 <code>Main.loadDone()</code> 调用 <code>new BH(this)</code>，把单位、特效、武器等矢量元件按帧、按旋转角度预渲染成 <code>BitmapData</code>，缓存到静态 <code>BH.BitAr</code> 和 <code>BH.BITS</code>。

<code>Main.EnterFrame</code> 在 <code>bitHandler.complete</code> 之前每帧调用一次 <code>bitHandler.setup()</code>；<code>setup</code> 每次处理一个元件的一个旋转角，直到 <code>doComplete()</code>。因此启动阶段不是“一次性同步预渲染”，而是被摊到多个 30Hz 帧里。

证据：<code>Main.as:90-101</code>、<code>Main.as:176-188</code>、<code>BH.as:32-44</code>、<code>BH.as:80-145</code>。

### 3.3 静态数据初始化顺序

<code>Main.renderDone()</code> 的顺序非常重要，因为后续表会互相引用：

~~~text
UT.Init()
Stats_Achievements.Init()
Stats_Misc.Init()
Stats_Guns.Init()
Stats_Maps.Init()
Stats_Perks.Init()
MatchSettings.Init()
Stats_Info.Init()
Stats_Classes.Init()
SD.Init()
Stats_Missions.Init()
SH.Init()
~~~

<code>SD.Init()</code> 内先 <code>newGame()</code> 再 <code>loadGame()</code>：新档负责填默认值，读档只覆盖已保存字段。这解释了一个常见疑问：读档后某些未保存的运行时字段仍是新档默认值。

证据：<code>Main.as:103-131</code>、<code>SD.as:107-226</code>、<code>SD.as:340-356</code>。

### 3.4 场景流转

~~~text
LoaderScreen
  -> BH 预渲染
  -> Logo_Armor / Logo_NotDoppler / Logo_Sky9Games
  -> Cutscene(start=1,end=10)
  -> Logo_Splash
  -> Menu
  -> Game（战斗）
  -> PostGame / Cutscene / Menu
~~~

<code>Main.startClass</code> 负责销毁旧场景、实例化新场景、加入舞台，并把成就显示层保持在最上层。所有场景类需要实现统一的 <code>EnterFrame</code>、鼠标/键盘、<code>flashActivate</code>、<code>showRender</code> 等入口。

证据：<code>Main.as:133-174</code>、<code>Main.as:260-275</code>。

### 3.5 主循环

~~~text
Main.EnterFrame:
  if BH 未完成:
    curClass.showRender()
    BH.setup()
  else:
    curClass.EnterFrame()
    SH.EnterFrame()
~~~

<code>SH.EnterFrame</code> 负责音乐淡入淡出和剧情压低音量。输入事件统一转发给 <code>curClass</code>。

### 3.6 战斗循环的固定顺序

<code>Game.EnterFrame</code> 在未暂停时：

1. <code>fc++</code>，清空 <code>lineCont</code> 矢量线；
2. <code>bitscreen.EnterFrame()</code>；
3. 死亡射线延迟与音效；
4. 随机换队脚本、教程脚本；
5. <code>mapParticles</code>；
6. <code>arena</code>；
7. <code>physWorld</code>；
8. 所有 <code>killstreaks</code>；
9. <code>hud</code>；
10. 所有 <code>units</code>；
11. <code>arena.pickups</code>；
12. 所有 <code>bullets</code>，随后删除 <code>remove</code> 的子弹；
13. 所有 <code>effects</code>，随后删除 <code>remove</code> 的特效；
14. <code>matchSettings</code>；
15. <code>radar</code>；
16. <code>water</code>。

证据：<code>Game.as:202-215</code>、<code>Game.as:402-453</code>。

这个顺序不能随意重排：AI 看到的是上一帧的单位位置；子弹在单位之后推进；比赛结算在子弹/特效之后。移植或做回放时应把它原样映射成 <code>GameSim.step(1/30)</code>。

### 3.7 物理与地图

<code>PhysWorld</code> 包装 Box2D：

- 重力 <code>(0,10)</code>；<code>space</code> 地图改为零重力；
- 速度/位置迭代各 10；
- 步长 <code>0.03333333333333333</code>；
- 可推动箱体按 30 像素/米换算；
- 尸体布偶由 <code>createCorpse</code> 创建，按武器 <code>force</code>、爆头、溅射方向施加冲量。

墙体不是 Box2D：<code>Arena.Init</code> 把 <code>wallMC</code> 画到 <code>BitmapData wall</code>，<code>Movement.hitTest</code>、<code>Bullet</code>、<code>Killstreak</code>、<code>Particle</code> 都用 <code>getPixel32</code> 判断 alpha。相机由 <code>Arena.EnterFrame</code> 平滑跟随并叠加鼠标前瞻/震动。

证据：<code>PhysWorld.as:16-20</code>、<code>PhysWorld.as:36-48</code>、<code>PhysWorld.as:51-127</code>、<code>PhysWorld.as:164-186</code>、<code>Arena.as:543-649</code>、<code>Movement.as:496-507</code>。

### 3.8 单位、输入与伤害

<code>Unit</code> 组合 <code>Movement</code>、<code>Guns</code>、<code>Status</code>、<code>Score</code>、<code>UnitMC</code>。<code>Player</code> 和 <code>AI</code> 都只是向 <code>keys</code>、<code>mDown</code>、<code>aimX/aimY</code> 写输入，真正模拟走 <code>UnitEnterFrame</code>。这保留了和 SFH2 类似的“输入层/模拟层”边界。

<code>Status.damage</code> 汇合基础伤害、暴击、爆头、背刺、技能、难度、队友伤害、元素状态和死亡触发。武器运行时实例 <code>Guns</code> 负责点火类型、<code>shootDelay</code>、弹药、换弹、卡壳、后坐力和创建子弹。

### 3.9 渲染、音频与网络

- 渲染：<code>unitCont</code>、<code>lineCont</code>、<code>physWorld</code>、<code>water</code> 分层加入 <code>arena.midCont</code>；单位/特效优先取 BH 预渲染位图。
- 音频：<code>SH</code> 管理低/中/高三档音效音量、音乐交叉淡入淡出、语音；所有音效/音乐是嵌入类。
- 网络：未发现 <code>Socket</code>、<code>XMLSocket</code>、<code>NetConnection</code>、RTMP/RTMFP 等实时网络代码。存在的网络调用是 Google Analytics、Armor Games AGI（云存档/任务）和外部链接；不是战斗同步。

## 4. 静态数据表

### 4.1 武器目录

<code>Stats_Guns.Init</code> 注册 66 个武器定义。只有 <code>type&lt;11</code> 的定义会进入 <code>itemAr</code>，共 **55** 个；11 个 <code>type=11</code> 的内部定义不进入蓝图下标表：

~~~text
Betsy Shuriken env Empty fire acid turret sentry firebeam icebeam bomb
~~~

<code>Stats_Guns.addItem</code> 的核心字段：

| 字段 | 含义 |
| --- | --- |
| <code>type</code> | 0 手枪、1 冲锋枪、2 近战、3 步枪、4 双持、5 狙击、6 霰弹、7 机枪、8 爆炸、9 元素、10 实验、11 内部 |
| <code>id</code> | 存档里的武器 ID；U77 为中文 |
| <code>name</code> | 普通/精制/破损/原型显示名 |
| <code>namePerf</code> | 品质 3（CUSTOM）的显示名 |
| <code>costMod</code> | 蓝图价格系数 |
| <code>dmg/clipSize/range/aim/fireType/rps/xOff/yOff</code> | 基础战斗参数 |
| <code>extra</code> | 额外标志：<code>bp</code>、<code>isDual</code>、<code>burst</code>、<code>fire</code>、<code>acid</code> 等 |
| <code>extraPerf</code> | 品质 3 的额外修正 |

<code>type</code> 0～10 的源码名称：

~~~text
0 Pistol       1 SMG          2 Blade        3 Rifle       4 Dual
5 Sniper       6 Shotgun      7 Machine Gun  8 Explosive   9 Elemental
10 Experimental
~~~

<code>Stats_Guns.addItem</code> 还会按类型设置 <code>force</code>、<code>bodBreak</code>、<code>splash</code>、<code>effShoot/effHit/effShell</code>、<code>frameIdle/frameFire/frameReload</code>、<code>unequip</code>、<code>infSpare</code> 等运行时字段。完整 66 行目录见附录 A。

### 4.2 武器品质、强化和主要公式

<code>GunInfo.setStats()</code> 调用 <code>Stats_Guns.setGunInfoStats()</code>。品质修正：

| <code>rarity</code> | 名称 | 伤害/射程/精准/射速 | 价值 |
| ---: | --- | ---: | ---: |
| 0 | NORMAL | ×1 | ×1 |
| 1 | REFINED | ×1.03 | ×1.1 |
| 2 | FLAWLESS | ×1.06 | ×1.45 |
| 3 | CUSTOM | ×1.1 + <code>extraPerf</code> | ×2 |
| 4 | BROKEN | ×0.9；非近战 <code>jam=0.08</code> | ×0.7 |
| 5 | PROTOTYPE | ×0.95 | ×0.5 |

强化位是位掩码：

| 位 | 效果 | 价值倍率 |
| ---: | --- | ---: |
| 1 | 伤害 ×1.1 | ×1.5 |
| 2 | 射速 ×1.1 | ×1.3 |
| 4 | 精准 ×1.1 | ×1.2 |
| 8 | 弹匣 ×1.3 | ×1.1 |
| 16 | 运行时 <code>level -= 1</code> | ×1.4 |

主要公式：

~~~text
linear(level, 30, 1, 2.5) = 1 + (2.5 - 1) / 29 × (level - 1)
curved(level, 30, 70, 1000) = 70 + (1000 - 70) / 29² × (level - 1)²
dmgBase = 品质/强化修正后的 dmg
dmg = dmgBase × linear(level, 30, 1, 2.5)
recoil = 10 - aim × 0.1
shootDelay = (10 - rps + 0.2) × 2 + 0.8
~~~

函数还把 <code>rps</code> 限到最多 10、<code>aim</code> 限到最多 99；多弹丸武器随后按 <code>multiShots</code> 分摊伤害（霰弹类 <code>multiShots=5</code>）。位 16 的减级发生在基础价值及主要修正之后；保存时仍写 <code>olevel</code>，不会把存档等级永久减 1。

证据：<code>Stats_Guns.as:732-828</code>、<code>UT.as:432-444</code>、<code>GunInfo.as:22-64</code>。

### 4.3 职业

9 个职业的 <code>itemAr</code> 顺序：

~~~text
0 eng  Engineer
1 eli  Elite
2 jug  Juggernaut
3 mer  Mercenary
4 sni  Sniper
5 nin  Ninja
6 med  Medic
7 gun  Gunslinger
8 akq  Knight
~~~

<code>classesBasic = [eng,jug,med,gun]</code>；<code>classesAll = [eng,jug,med,gun,eli,mer,sni,nin]</code>；<code>akq</code> 不在普通招募池，是独特职业。

完整数值见附录 B。基础属性公式：

~~~text
maxLevel = 30
getStat(level, cls, key) = linear(level, 30, cls[key][0], cls[key][1])
getArmor(level) = linear(level, 30, 75, 150)
getNextExp(level) = level² × 4.5 + 40       // 返回类型 uint
getUnitExp(level) = 4 + level × 1.4         // 返回类型 uint
~~~

<code>UnitInfo.prepareForGame(captain)</code> 按 <code>status</code> 给属性倍率：

| <code>status</code> | 普通 | 队长 |
| ---: | ---: | ---: |
| &gt;300 | 1 | 1.15 |
| &gt;200 且 ≤300 | 0.8 | 0.8 |
| &gt;100 且 ≤200 | 0.5 | 0.5 |
| ≤100 | 0.01 | 0.01 |

正常新英雄：<code>level=1</code>、<code>status=400</code>、外观 <code>color=irand(1,6)</code>、<code>face=irand(1,3)</code>、<code>skin=irand(1,8)</code>、<code>hair=irand(1,12)</code>、<code>head/body=frames</code> 随机项；<code>trait</code> 从职业 <code>traits</code> 抽取，<code>flaw</code> 从 18 个缺陷抽取，<code>streak</code> 从职业 <code>streaks</code> 抽取。剧情起始英雄还使用 <code>starter1</code> 的 <code>hair=13</code> 这类特殊值；编辑器的发型范围包含 13。

证据：<code>Stats_Classes.as:54-99</code>、<code>Stats_Classes.as:101-380</code>、<code>Stats_Classes.as:597-675</code>、<code>UnitInfo.as:136-158</code>。

### 4.4 词条（Stats_Perks）

英文版注册 **109** 个词条，包含专用空词条 <code>none</code>。按 type 统计：

| type | 数量 | 用途 | 列表 |
| ---: | ---: | --- | --- |
| -1 | 1 | 空技能 | <code>none</code> |
| 0 | 11 | 第一类普通技能 | <code>perk0Ar</code> |
| 1 | 11 | 第二类普通技能 | <code>perk1Ar</code> |
| 2 | 8 | 第三类普通技能 | <code>perk2Ar</code> |
| 3 | 18 | 缺陷 | <code>flawAr</code> |
| 4 | 16 | 职业特性 | <code>traitAr</code> |
| 5 | 17 | 武器模组 | <code>weapAr</code> |
| 6 | 16 | 连杀 | <code>streakAr</code> |
| 7 | 7 | 锁定/内部 | <code>lockedAr</code> |
| 8 | 1 | 金条 | 总表 |
| 9 | 3 | 垃圾 | <code>poopAr</code> |

<code>perkAr</code> 是 type 0～2 的并集，共 30 个。正常缺陷 18 个：

~~~text
aim0 butter regen0 spawn0 exp0 gold0 burn0 explo0 head0
self0 damage0 pickup0 streak0 luck0 detect0 length0 status0 tired0
~~~

<code>armorAr</code> 不是独立 type：只要词条的 <code>armorname</code> 非空就加入，共 15 个：

~~~text
gold1 exp1 spawn1 streak2 detect1 regen2 burn1 explo1 head1
damage1 adren aim1 aim3 killsteal reload
~~~

<code>Stats_Perks.getGunType(id)</code> 的返回值决定了词条进哪个背包分类：

~~~text
type == 5  -> 11（武器模组）
type == 9  -> 13（垃圾）   // items 只有 0..12，这是原版边界 bug
其他        -> 12（装备/词条）
~~~

因此 <code>items[12]</code> 不是“只放护甲”，它可以接收 type 0/1/2/3/4/6/7/8 的词条；编辑器不能只列 <code>armorname</code> 项。

证据：<code>Stats_Perks.as:83-191</code>、<code>Stats_Perks.as:194-278</code>。

### 4.5 成就

<code>achOrder</code> 共 21 项，存档里的 <code>achievements</code> 保存的是这个数组的 **数值下标**：

~~~text
0 campaign    1 challenges  2 levelmax   3 hard      4 insane
5 upgrade     6 buy         7 sell       8 enemies   9 eng
10 mer        11 gun        12 sni        13 jug      14 eli
15 med        16 nin        17 classes    18 secret1  19 secret2
20 secret3
~~~

<code>achOb</code> 是另一套计数对象（<code>buy/sell/enemies/eng/mer/gun/sni/jug/eli/med/nin/classes</code> 等）。<code>setAchievement(id)</code> 先 <code>achOrder.indexOf(id)</code>，再追加到 <code>SD.achievements</code>；所以把字符串 <code>"campaign"</code> 直接写进 <code>achievements</code> 不符合原格式。

原版还有一个小 bug：<code>checkAchVariable</code> 在 <code>useMax</code> 分支写的是比较 <code>SD.achOb[_ach] == getAchievement(_ach).max</code>，不是赋值；它会让 <code>classes</code> 计数超过 8，但成就本身仍只会添加一次。

完整成就表见附录 C。

### 4.6 任务

<code>Stats_Missions.Init</code> 通过 60 次 <code>addItem</code> 建立任务表，<code>maxMission=60</code>。其中 12 个是挑战关，索引为：

~~~text
4, 9, 14, 19, 24, 29, 34, 39, 44, 49, 54, 59
~~~

每四个普通关之后跟一个挑战关，构成 5 关一组。任务模式/地图在 <code>mode/map</code> 为空时从 <code>maps</code> 轮换表按 <code>iMap++</code> 取；奖励 <code>-1</code> 会按 <code>100 + getLevelReq(index, diff) × 25</code> 转成资金。

<code>getLevelReq</code>：

~~~text
diff 0: 0
diff 1: ceil((curStage + 1) × 0.3)
diff 2: ceil((curStage + 1) × 0.3) + 10
diff 3: 30
~~~

完整 60 行任务表见附录 D。

证据：<code>Stats_Missions.as:39-55</code>、<code>Stats_Missions.as:509-560</code>、<code>Stats_Misc.as:432-447</code>。

## 5. 存档格式与字段语义

### 5.1 SOL / AMF3

SFH3 使用 <code>SharedObject</code>，本地文件是 AMF3 <code>.sol</code>。根对象是普通动态对象，不是 <code>SD</code> 类实例：

~~~text
SOL 头
  version     2 字节：00 BF
  length      4 字节：文件总长 - 6
  signature   10 字节："TCSO"
  nameLen     2 字节
  name        nameLen 字节
  padding     3 字节
  encoding    1 字节：0=AMF0，3=AMF3
数据体
  重复：键（AMF3 字符串） + 值（AMF3 值） + 0x00
~~~

<code>SD.saveGame()</code> 调用 <code>convertToObject()</code>，把结果逐个写入 <code>so.data</code>，再 <code>flush()</code>。<code>SD.loadGame()</code> 只有看到 <code>data.savedBefore</code> 为真才调用 <code>loadFromObject(data)</code>。

AMF3 的字符串表、trait 表和对象引用表在整个数据体内共享。修复后的 <code>web/amf.js</code> 对样本做到了：

- 解析 32 个根键；
- 语义往返相等；
- **重新编码 2047 字节 = 原文件 2047 字节，0 字节差异**；
- 再次编码字节稳定。

这比“能读能写”更强：它验证了字符串引用、trait 引用、对象引用和 29 位 int 的处理都与样本编码器一致。

### 5.2 保存清单

<code>SD.saveList</code> 共 32 次 <code>push</code>，其中 <code>funds</code> 重复一次，所以 **31 个唯一字段**；<code>convertToObject</code> 最后另写 <code>savedBefore=true</code>。完整顺序：

~~~text
sound music voices graphQual graphLights graphGlow graphPart
screenShake screenBlood blood rightclick
funds stages achievements achOb
bpClasses bpOwned bpBuilt uniqueClasses gotAkq
mapItem storeItem workshopItem
heroes squad items funds day storeItems storeOrder justHired lastDaily
~~~

<code>funds</code> 的重复不会产生两个根键。样本实际根键顺序与 saveList 不同（对象属性顺序不保证），编辑器按 Map 保留原顺序。

### 5.3 根字段

| 字段 | 持久化类型 | 新档默认 | 含义 | 读档检查 |
| --- | --- | ---: | --- | --- |
| <code>sound</code> | Boolean | true | 音效开关 | 默认分支直接赋回 |
| <code>music</code> | Boolean | true | 音乐开关 | 同上 |
| <code>voices</code> | Boolean | true | 语音开关 | 同上 |
| <code>graphQual</code> | uint | 1 | 画质 0～2 | 无范围检查 |
| <code>graphLights</code> | Boolean | false | 灯光 | 同上 |
| <code>graphGlow</code> | Boolean | true | 辉光 | 同上 |
| <code>graphPart</code> | uint | 2 | 粒子 0～2 | 无范围检查 |
| <code>screenShake</code> | Boolean | true | 屏幕震动 | 同上 |
| <code>screenBlood</code> | Boolean | false | 屏幕血迹 | 同上 |
| <code>blood</code> | uint | 英文 0 / 其他 2 | 血腥程度 0～2 | 无范围检查 |
| <code>rightclick</code> | uint | 0 | 右键：0 换弹 / 1 连杀 / 2 换武器 | 无范围检查 |
| <code>funds</code> | int | 400 | 资金 | 无范围检查 |
| <code>day</code> | int | 1 | 天数 | 无范围检查 |
| <code>stages</code> | Array&lt;数值&gt; | [0] | 每关 0～3 难度进度；长度=已开放任务数 | 直接复制，不钳制 |
| <code>achievements</code> | Array&lt;数值&gt; | [] | achOrder 数值下标 | 不检查范围/重复 |
| <code>achOb</code> | Object | {} | 成就计数器 | 不重建 |
| <code>bpClasses</code> | Array&lt;数值&gt; | [0] | 可招募职业的 itemAr 下标 | 不检查 |
| <code>bpOwned</code> | Array&lt;数值&gt; | [] | 已拥有未建造蓝图，itemAr 下标 | 不检查 |
| <code>bpBuilt</code> | Array&lt;数值&gt; | 11 个内置 bp | 已建造蓝图，itemAr 下标 | 不检查 |
| <code>uniqueClasses</code> | Array&lt;String&gt; | [] | 待招募队列；普通职业 ID 或 <code>$</code> 独特 ID | 不检查 |
| <code>gotAkq</code> | Boolean | false | AKQ 奖励是否领取 | 只复制 |
| <code>mapItem</code> | Array | [] | 地图/基地待领取队列 | String/Number 原样，其余按 GunInfo |
| <code>storeItem</code> | String 或 GunInfo | undefined | 老虎机奖励槽 | **原版 bug：不从存档赋回 SD** |
| <code>workshopItem</code> | String 或 GunInfo | undefined | 工坊奖励槽 | **原版 bug：不从存档赋回 SD** |
| <code>heroes</code> | Array&lt;UnitInfo&gt; | 1 名起始英雄 | 所有英雄；顺序即下标 | 逐项 loadObject，无数量上限 |
| <code>squad</code> | Array&lt;int&gt; | [0] | 出战队伍，元素为 heroes 下标，-1 空位 | 不检查下标/长度 |
| <code>items</code> | Array&lt;Array&gt; | 13 类空数组 | 背包，见 5.4 | 按输入长度重建 |
| <code>storeItems</code> | Array | 12 项 | 商店商品，GunInfo 或词条 ID | String 原样，其余 GunInfo |
| <code>storeOrder</code> | Array&lt;数值&gt; | 0～12 洗牌 | 商品类型随机袋 | 不检查 |
| <code>justHired</code> | Boolean | false | 招募后的界面状态 | 只复制 |
| <code>lastDaily</code> | String | undefined（样本 null） | UTC 日-月（月份 0～11） | 只复制 |
| <code>savedBefore</code> | Boolean | true | 读档门闩 | 不参与 saveList |

证据：<code>SD.as:107-116</code>、<code>SD.as:228-308</code>、<code>SD.as:370-532</code>。

### 5.4 英雄对象 UnitInfo

<code>UnitInfo.createObject/loadObject</code> 只处理以下字段：

| 字段 | 持久化形式 | 含义 | 注意 |
| --- | --- | --- | --- |
| <code>name</code> | String | 姓名 | 直接复制 |
| <code>level</code> | uint | 等级，正常上限 30 | 不检查 1～30 |
| <code>cls</code> | String | 职业 ID：eng/eli/jug/mer/sni/nin/med/gun/akq | 后续查表依赖有效 |
| <code>trait</code> | String/null | 职业特性 ID | 不检查 type=4 |
| <code>streak</code> | Object（正常 String） | 连杀 ID | 不检查 type=6 |
| <code>flaw</code> | String/null | 单个缺陷/词条 ID | 不检查 type=3 |
| <code>perks</code> | Array | 三组 <code>[候选1,候选2,选择]</code> | 不检查组数/类型/等级 |
| <code>exp</code> | Number | 当前等级经验条进度 | 不按等级重算 |
| <code>head/body</code> | int | 头部/身体**基准帧** | 实际显示帧 = 值 + <code>color</code> − 1；正常取职业 frames |
| <code>face/skin/hair/color</code> | int | 面部帧/肤色帧/发型帧/颜色偏移 | face/skin/hair 直接取帧；color 不是独立调色板 |
| <code>status</code> | int | 疲劳/状态，默认 400 | 不是 HP |
| <code>weaponMod</code> | String/null | 武器模组 ID | 不检查 type=5 |
| <code>armorMod</code> | String/null | 装备模组 ID | 不检查 armorname |
| <code>primary</code> | GunInfo 对象，可选 | 主武器 | 为空时整个键省略 |
| <code>secondary</code> | GunInfo 对象，可选 | 副武器 | 同上 |

不保存的运行时字段：<code>team hasUpgrade hasLevel extra skills unique legendary health crit armor aim mobile aggro runType idleType earnedExp earnedFunds deaths</code>。特别是：

- <code>skills</code> 每次 <code>InitStats()</code> 重新生成；
- <code>extra</code> 不持久化，不能靠在英雄对象里加 <code>unique:true</code> 让读档保留；
- <code>hasUpgrade/hasLevel</code> 是界面/升级状态，不是技能点。

<code>InitStats()</code> 的装配顺序：

~~~text
trait -> flaw -> weaponMod -> armorMod -> 三组已选 perk -> extra.skills
~~~

相同 ID 后写覆盖先写；<code>extra.skills</code> 是运行时补充且不保存。由此不能推导出“flaw 支持多个词条”或“同名效果累加”。

<code>getEquippedPerk(num)</code> 只读 <code>perks[num][2]</code>：0 不选、1 用候选 1、2 用候选 2；不检查英雄等级，也不检查候选是否属于当前职业技能组。剧情/独特单位会使用跨类型候选，因此编辑器不应仅凭“跨组”判定损坏。

证据：<code>UnitInfo.as:92-134</code>、<code>UnitInfo.as:171-261</code>。

#### 5.4.1 外观字段的运行时处理与职业兼容性

外观不是由职业分支单独处理的；<code>Stats_Classes.setSkin()</code> 只调用同一个 <code>setPart()</code>，职业只决定正常招募时的 <code>frames</code> 和显示缩放 <code>size</code>。核心代码是：

~~~text
setPart(mc, unitInfo, "head" | "body")
  mc.gotoAndStop(unitInfo[type] + unitInfo.color - 1)

setPart(mc, unitInfo, "face" | "skin" | "hair")
  mc.gotoAndStop(unitInfo[type])
~~~

<code>setPart()</code> 随后还会设置子 clip：<code>mc.skin</code>、<code>mc.face</code>、<code>mc.face.skin</code>。它**不检查 <code>unitInfo.cls</code>、不夹取范围、不写默认值**。因此 <code>head/body</code> 是共享精灵表里的**绝对帧号**，不是“本职业第几号头”；<code>color</code> 也不是独立调色板，而是帧偏移量。

各职业正常招募帧（英文/U77/Pzwboy 相同；XBKP 只有 akq 不同）：

| 职业 | <code>frames</code> | color 1～6 的 head/body 帧 | <code>size</code> |
| --- | --- | --- | --- |
| eng | 81, 91 | 81～86 / 91～96 | 1.00 |
| eli | 21, 31 | 21～26 / 31～36 | 0.95 |
| jug | 121, 131 | 121～126 / 131～136 | 1.10 |
| mer | 141, 151 | 141～146 / 151～156 | 1.05 |
| sni | 101, 111 | 101～106 / 111～116 | 1.00 |
| nin | 61, 71 | 61～66 / 71～76 | 0.95 |
| med | 1, 11 | 1～6 / 11～16 | 0.95 |
| gun | 41, 51 | 41～46 / 51～56 | 0.95 |
| akq（英/U77/Pz） | 41, 51 | 41～46 / 51～56 | 0.90 |
| akq（XBKP） | 150, 200 | 150～155 / 200～205 | 0.75 |

<code>Menu.as</code> 的全身预览用 <code>char.scaleX = char.scaleY = 3.15 * unitClass.size</code>；<code>Unit.as</code> 的战斗单位用 <code>oscale = class.size (+ extra.scale)</code>。所以兵种差异不仅是头/身体帧，还有整体缩放。

**兼容性结论：**

1. **职业不是渲染过滤器。** 例如 eng 英雄写 <code>head=21,color=2</code>，实际帧是 22；只要 22 在 head 精灵的 1～276 内，游戏就渲染精英头，不会因为“不是 eng 的 frames”而回退。跨职业值只会看起来不搭，不是无效值。
2. **正常帧只是“正常招募会生成的值”。** 特殊英雄会故意写职业 frames 之外的值：justin 的 head/body=242，mike=241，<code>$eng</code>～<code>$akq</code> 分别用 161、171、181、191、201、211、221、231、251；starter1 还写了 <code>hair=13</code>。这些是特殊外观，不是损坏。
3. **color 参与加法。** <code>head=81,color=7</code> 的实际帧是 87，仍然有效，只是超出正常 1～6；游戏会显示 87，不会回退到 color 6 或默认头。<code>head=0,color=2</code> 的实际帧是 1，也会正常显示；<code>head=276,color=2</code> 的实际帧是 277，才越界。
4. **有效帧不回落。** 只要 <code>head+color-1</code> 是 1～276 的整数、<code>body+color-1</code> 是 1～333 的整数、<code>face</code> 是 1～3、<code>skin</code> 是 1～8、<code>hair</code> 是 1～12，就没有“默认回退”这回事；即使值不在职业正常帧内，也会按该帧渲染。
5. **游戏没有代码级默认回退。** <code>setPart()</code> 没有 try/catch、没有边界判断；越界/缺失/NaN 时发生的是 Flash <code>gotoAndStop</code> 的运行时行为（可能抛 <code>ArgumentError #2109</code>、夹到边界或保持原帧，取决于运行库和值），不能当成稳定的“回退到默认外观”。因此编辑器不应该静默 clamp，而应标注“有效但不正常 / 越界 / 特殊值”。

补充：XBKP 的 head/body/hair/face/skin 精灵表与英文版逐字节相同（已核对），XBKP 的差异在 **akq 的 frames=150/200、size=0.75 和职业数值**，不是另一套外观素材。

编辑器处理：读档时**不自动改写**外观；只在当前职业的 <code>frames</code> 与 <code>head/body</code> 不匹配时显示警告，并提供“按职业修正 / 全部修正”。修改职业下拉时会自动把不兼容的 <code>head/body</code> 修正到新职业 <code>frames[0]</code>，因为跨职业帧虽然不是无效值，但会显示成别的职业外观。

### 5.5 武器对象 GunInfo

~~~text
{
  id:       String,  // Stats_Guns 内部 ID
  rarity:   int,     // 0..5
  level:    int,     // 写入 olevel
  upgrades: uint     // 1/2/4/8/16 位掩码
}
~~~

<code>loadObject</code> 用 <code>ob.id/ob.level/ob.rarity</code> 构造，再覆盖 <code>upgrades</code> 并重算属性。<code>stats/name/olevel/upgradeAmt</code> 是派生值，不额外保存。

构造函数遇到 <code>_level &gt; 30</code> 时设置为 **31**，不是钳制到 30。因此“30 是正常上限”不能写成“读档绝对无法超过 30”；超过 31 的输入也会先变成 31。

### 5.6 背包分类

| 下标 | 内容 | 元素格式 |
| ---: | --- | --- |
| 0～10 | 对应武器 type 的武器 | <code>{id,rarity,level,upgrades}</code> |
| 11 | 武器模组 | <code>Stats_Perks.type=5</code> 的 ID 字符串 |
| 12 | 装备/其他词条 | 词条 ID 字符串；<code>getGunType</code> 对非 5/9 都返回 12 |

<code>getGunType</code> 对 type=9 返回 **13**，而新档只建立 <code>items[0..12]</code>。这说明垃圾领取路径存在潜在越界；编辑器不应自行发明正常的 <code>items[13]</code> 分类，而应提示风险。

### 5.7 关卡、成就与蓝图

<code>stages</code> 是 0～3 的难度进度，不是布尔：

- 0 未完成；1 普通；2 困难；3 疯狂；
- 完成当前最后一个普通任务后 <code>push(0)</code> 开放下一项；
- 若下一项是挑战关，再 <code>push(0)</code> 让挑战后的普通任务也进入列表；
- <code>maxMission=60</code>；
- 读档后 <code>curStage = stages.length - 1</code>。

<code>PostGame</code> 在赛后按 <code>curDiff &gt; stages[curStage]</code> 提升难度并发放奖励；直接改 <code>stages</code> 不会回放逐关发奖，也不会自动补 <code>achievements</code>/<code>mapItem</code>。

成就判定（<code>stages.length &gt;= 60</code> 时）：

- 普通关最低值 ≥1 → <code>campaign</code>；
- 挑战关最低值 ≥1 → <code>challenges</code>；
- 全部任务最低值 ≥2 → <code>hard</code>；
- 全部任务最低值 ≥3 → <code>insane</code>。

蓝图：

- <code>bpOwned/bpBuilt</code> 是 <code>Stats_Guns.itemAr</code> 的下标（只含 type&lt;11，共 55 项）；
- <code>bpOther</code> 是运行时“尚未获得”列表，不保存；
- <code>newGame</code> 会把 11 个带 <code>extra.bp</code> 的内置武器放进 <code>bpBuilt</code>，恰好每个 type 一件；
- <code>getRandomGunId(type)</code> 在 <code>bpBuilt</code> 中找不到该类型时会 **无限循环**，商店/随机奖励可能卡死；
- <code>InitGetBlueprint</code> 里还有 <code>SD.bpOther.splice(SD.bpOwned.indexOf(this.bpNum),1)</code> 的疑似 bug：拿 <code>bpOwned</code> 的下标去 <code>splice</code> <code>bpOther</code>，<code>-1</code> 时会删掉 <code>bpOther</code> 最后一项。

### 5.8 待领取奖励 mapItem

<code>mapItem</code> 是队列，菜单读 <code>[0]</code>；元素可以是：

| 元素 | 含义 |
| --- | --- |
| GunInfo 对象 | 武器 |
| String，<code>$</code> 前缀 | 独特职业，如 <code>$akq</code> |
| String，武器 ID | 蓝图（必须是 type&lt;11，能进 itemAr） |
| String，职业 ID | 职业解锁 |
| String，词条 ID | 装备/词条 |
| Number | 资金 |
| <code>"features"</code> | 基地功能 |

<code>storeItem</code>/<code>workshopItem</code> 是单值奖励槽，可由老虎机/工坊产生。**原版 <code>loadFromObject</code> 的这两个分支写反了方向**：

~~~text
case "storeItem":
case "workshopItem":
   if(SD[field] is GunInfo) data[field] = SD[field].createObject();
   else data[field] = SD[field];
~~~

它把 <code>SD[field]</code> 写回 <code>data[field]</code>，而不是把 <code>data[field]</code> 赋给 <code>SD[field]</code>。因此读档不会恢复这两个奖励。样本里 <code>storeItem=null</code>、<code>workshopItem=undefined</code> 正是这个表现。四版代码一致。

### 5.9 样本结构摘要

| 根键 | 值摘要 |
| --- | --- |
| <code>bpOwned</code> | <code>[]</code> |
| <code>mapItem</code> | <code>[]</code> |
| <code>stages</code> | <code>[1,1,1,1,1,1,1,1,0]</code> |
| <code>achOb</code> | 9 个计数：classes/ammo/gun/health/eng/armor/buy/sell/enemies |
| <code>graphLights</code> | true |
| <code>bpBuilt</code> | <code>[0,1,5,10,15,20,25,30,35,40,45,50]</code> |
| <code>squad</code> | <code>[2]</code> |
| <code>bpClasses</code> | <code>[0,7,6,2]</code> |
| <code>achievements</code> | <code>[5]</code>（upgrade） |
| <code>funds</code> | 955791 |
| <code>items</code> | 13 类；武器品质 0～5、强化位 31 等 |
| <code>heroes</code> | 5 名；Wesley 为 XBKP 起始英雄；另有 detect1/regen1 跨类型 flaw |
| <code>storeItems</code> | 10 项 |
| <code>storeOrder</code> | <code>[1,6,11,3]</code> |
| <code>storeItem</code> | null |
| <code>workshopItem</code> | undefined |
| <code>lastDaily</code> | null |
| <code>savedBefore</code> | true |
| <code>blood</code> | 2 |
| <code>graphQual/graphPart</code> | 2 / 2 |
| <code>rightclick</code> | 0 |
| <code>day</code> | 9 |

样本诊断结果：**0 个结构错误、2 个警告**，两个警告都是 <code>flaw</code> 使用了 type 0/1 的跨类型词条（<code>detect1</code>、<code>regen1</code>）。这正是编辑器不应静默修复的对象。

## 6. 存档安全分级

建议把值分成四档，而不是笼统的“合法/非法”：

| 档位 | 含义 | 示例 | 编辑器策略 |
| --- | --- | --- | --- |
| 正常规则 | 正常流程可生成 | <code>flaw=detect0</code>；关卡 0～3 | 允许 |
| 可读取的修改值 | 读档不禁止且 ID 存在 | <code>flaw=detect1</code>；跨职业候选 | 允许 + 警告 |
| 高风险引用 | 可能让菜单/战斗/商店出错 | 未知词条 ID；蓝图下标越界；<code>bpBuilt</code> 缺 type | 错误，阻止导出 |
| 原版 bug 字段 | 写进去也不会按预期恢复 | <code>storeItem/workshopItem</code> | 保留/提示，不声称已修复 |

关键区别：

- “正常游戏不会生成”不等于“读档一定失败”（如 <code>detect1</code>）；
- “读档没有显式检查”不等于“后续一定安全”（如未知 ID 在 <code>InitStats</code> 查表崩溃）；
- “编辑器可以导出”不等于“原版会恢复”（如奖励槽）。

## 7. 当前编辑器的缺陷与修复

### 7.1 修复前的问题

| # | 问题 | 影响 | 证据/位置 |
| ---: | --- | --- | --- |
| 1 | 打开存档时调用 <code>repairInvalidFlaws()</code>，把 <code>detect1/regen1</code> 静默改成 <code>detect0/regen0</code> | 改变玩家存档语义，且与项目文档“不得静默修复”矛盾 | 旧 <code>web/app.js</code> 的 <code>loadFile</code>/<code>repairInvalidFlaws</code> |
| 2 | <code>validateEntries</code> 要求 <code>flaw</code> 必须是 type=3 | 含合法跨类型词条的存档被拒绝或改名 | 旧 <code>web/app.js</code> |
| 3 | <code>stages</code> 用复选框，只写 0/1；“解锁 60 关”把所有已存在关卡设为 1 | 丢失 2/3 难度；标签错误 | 旧 <code>web/app.js</code> <code>renderProgress</code> |
| 4 | <code>bpOwned/bpBuilt</code> 是裸逗号索引，没有名称/范围检查 | 容易写错；缺 type 时商店可能无限循环 | 旧 <code>web/app.js</code> |
| 5 | <code>achievements</code> 是裸数字文本 | 容易写错下标；无法看出成就 | 旧 <code>web/app.js</code> |
| 6 | 没有 <code>mapItem</code> 编辑器 | 无法处理待领取奖励 | 旧 <code>web/app.js</code> 无对应 UI |
| 7 | 没有 <code>storeItem/workshopItem</code> 编辑器/提示 | 用户不知道这两个字段读档会丢 | 旧 <code>web/app.js</code> |
| 8 | 版本目录只有“标准/U77”；XBKP 的 <code>akq</code> 仍按英文数据 | 编辑 XBKP 骑士会按错误技能组/武器表处理 | 旧 <code>web/data.js</code> |
| 9 | <code>items[12]</code> 只列 <code>armorname</code> 词条 | 无法添加/识别 type 0～8 的正常装备词条 | 旧 <code>web/app.js</code> <code>modOptions(12)</code> |
| 10 | 资金输入被钳到 ±268,435,456，并写成 <code>AmfInt</code> | 无法保存 2,000,000,000 等 int32 值 | 旧 <code>web/app.js</code> <code>toInt</code> 默认范围 |
| 11 | AMF3 写入不做字符串/trait 去重 | 2047 字节样本重编码成 3285 字节，体积膨胀约 60% | 旧 <code>web/amf.js</code> |
| 12 | 下载名固定为 <code>*.edited.sol</code> | Ruffle 通常按 SOL 名查找，用户需手动改名 | 旧 <code>web/app.js</code> <code>downloadedName</code> |
| 13 | 没有诊断层，只有硬校验/静默修复 | 用户看不到“错误/警告/信息”的区别 | 旧 <code>web/app.js</code> |
| 14 | 队伍最多显示 5 个槽并去掉尾部 -1 | 可能改写原数组长度 | 旧 <code>web/app.js</code> <code>renderBasic</code> |
| 15 | 设置项 <code>graphQual/graphPart</code> 最大允许 3，缺 <code>rightclick</code> | 与游戏 0～2 的选项不一致 | 旧 <code>web/app.js</code> |
| 16 | 高级 JSON 的数组追加会把 int 写成 double；<code>cloneValue</code> 无环检测 | 类型漂移/极端存档栈溢出 | 旧 <code>web/app.js</code> |
| 17 | 没有自动化测试 | 上述问题无法回归 | 旧仓库 |

### 7.2 修复后的行为

- **版本目录**：<code>english</code>、<code>pzwboy</code>、<code>u77</code>、<code>xbkp</code> 四个 profile；U77 使用中文武器 ID，XBKP 使用 <code>classOverrides.xbkp.akq</code>。名称显示按 profile 选择 <code>name/pzwboyName/u77Name/xbkpName</code>。
- **不静默修复缺陷**：打开时只诊断；<code>detect1/regen1</code> 保留并警告。英雄页的 <code>flaw</code> 下拉按“正常缺陷（type 3，负向）/ 配对增益（clash 指向缺陷）/ 其他跨类型词条”分组，并提供“切换为配对词条”控件；另有“按正常招募规则恢复为缺陷”按钮，点击后才把 <code>detect1→detect0</code>、<code>regen1→regen0</code>（有 <code>clash</code> 时按 clash，否则取第一个 type=3）。
- **同类词条槽**：<code>trait</code>、<code>streak</code>、<code>weaponMod</code>、<code>armorMod</code> 与 <code>flaw</code> 一样，读档只按 ID 查表、不校验 type；下拉均提供“正常来源 + 其他词条（可读取）”分组，避免把跨类型值误判为损坏。
- **外观素材预览**：英雄页用 Canvas 播放 <code>UNIT_new_305</code> idle 待机（帧 4～62，30fps），叠加当前 <code>head / body / waist / hair / face</code> 部件；<code>body / skin</code> 等也有部件缩略图。按职业 size 相对缩放，并显示正常帧/特殊帧/越界检查。素材不是手绘 SVG；idle 动画来自 Menu 的 <code>UNIT_new_305</code>，不是 UnitMC 战斗姿态。<code>web/unitnew_idle.json</code> 记录每帧子 clip 矩阵，<code>web/assets/parts</code> 是按角色导出的部件表。
- **构建版本**：标题旁显示 <code>vDDHHMM</code>（日+小时+分钟），由 Pages 工作流在部署时写入 <code>web/version.js</code>，用于判断是否加载了旧缓存；标题下提供 GitHub 项目链接。
- **职业外观修正**：编辑器检测 <code>head/body</code> 是否属于当前职业 <code>frames</code>；不属于时提供“按职业修正 / 全部修正”。典型坏档是所有职业都写 <code>81/81</code>，游戏里会显示成别的职业头/背包。
- **武器展示**：英雄预览显示主/副武器槽，使用 <code>DefineSprite_844</code> 的枪械帧图标，并显示名称、等级、品质、强化和 type。品质 3 按 <code>GunInfo.setStats()</code> 使用 <code>namePerf</code> 名称，并在枪械帧上 <code>+3</code>（<code>setSkin</code> 对 <code>rarity &lt;= 3</code> 叠加 rarity 帧）。枪械帧按 <code>primary/secondary</code> 的 <code>GunInfo</code> 查；实际持枪仍由 <code>Menu.setSkin</code> 的 <code>gun/gun2</code> 子 clip 控制。
- **关卡**：60 个 0～3 下拉；显示长度、挑战标记、任务模式/地图/队伍；支持扩展、追加、删除末关、全部设为普通/困难/疯狂；不再把 2/3 降成 1。
- **蓝图**：按 55 项 <code>itemAr</code> 提供名称选择器；诊断检查下标范围和 <code>bpBuilt</code> 的 11 个 type 覆盖；提供“补齐 bpBuilt 每类一件”（使用 11 个内置 bp 武器）。
- **成就**：21 个复选框，按 achOrder 下标增删；保留未知下标并诊断；<code>achOb</code> JSON 编辑。
- **奖励**：<code>mapItem</code> 表格 + 类型化添加（武器对象/蓝图/职业/独特职业/词条/资金/features）；<code>storeItem/workshopItem</code> 卡片，明确标注原版读档 bug，并提供“转移到 mapItem”显式迁移。
- **背包**：<code>items[11]</code> 只列 type=5；<code>items[12]</code> 列出 type 0/1/2/3/4/6/7/8 词条并解释 <code>getGunType</code>；type=9 不进常规下拉并警告 13 的分类冲突。
- **诊断**：<code>core.js</code> 返回 errors/warnings/infos；错误默认阻止导出，可在诊断页勾选“允许导出带错误存档”；警告只提示。
- **AMF**：AMF3 写入共享字符串表/trait 表/对象引用表；样本字节级复原。
- **大字数值**：超出 29 位 int 范围的字段写成 double，不再截断；<code>mergeLike</code> 同步。
- **下载名**：按 SOL 名生成 <code>SFH3_SO_*.sol</code>，便于直接放回 Ruffle 的 SharedObject 目录。
- **健壮性**：<code>cloneValue</code> 支持循环引用；<code>mergeLike</code> 对数组追加保持 int 包装；结构缺失时页面给出诊断提示而不是崩溃。

### 7.3 新增文件

| 文件 | 作用 |
| --- | --- |
| <code>web/core.js</code> | 纯数据层：profile/名称解析/蓝图/诊断/正常化，Node 可测 |
| <code>web/avatar.js</code> | 外观素材索引：head/body/hair/face/skin 精灵表帧号 → CSS 背景位置 |
| <code>web/assets/parts/</code> | 按角色拆分的 UNIT_new 部件表（head/body/waist/arm/forearm/hand/leg/shin/foot/hair/face/skin） |
| <code>web/assets/idle_bodyless.png</code> | 去掉默认 head/body/waist 的 idle 待机条 |
| <code>web/guns.js</code> | 枪械帧标签到 <code>guns.png</code> 图标表位置的映射 |
| <code>web/unitnew_idle.json</code> | <code>UNIT_new_305</code> idle 4～62 帧的子 clip 矩阵清单 |
| <code>web/version.js</code> | 构建版本号，Pages 部署时覆盖为当前日+小时+分钟 |
| <code>web/data.js</code> | 由 <code>tools/extract_data.py</code> 从四版源码生成，含 66 武器/9 职业/109 词条/21 成就/60 任务 |
| <code>tools/extract_data.py</code> | 解析 <code>addItem</code> 调用，生成数据目录；避免手工维护 ID 表 |
| <code>tests/test_amf.js</code> | 字节级往返、特殊类型、循环引用、非法输入 |
| <code>tests/test_core.js</code> | 数据不变量、诊断用例、版本覆盖、正常化 |
| <code>tests/test_editor.js</code> | 最小 DOM mock，真实加载样本、渲染全部页面、导出校验 |
| <code>tests/dom-mock.js</code> | Node 测试用最小 DOM |

### 7.4 验证结果

~~~text
node tests/test_amf.js    -> amf tests passed
node tests/test_core.js   -> core tests passed
node tests/test_editor.js -> editor tests passed
~~~

样本验证：

- 未修改导出：**2047 字节，与样本 0 字节差异**；
- 加载后：**0 错误、2 警告**；
- 版本识别：<code>xbkp</code>；
- 全部 7 个页面可渲染；
- 显式正常化 <code>detect1</code> 后变为 <code>detect0</code>，另一位 <code>regen1</code> 仍保留；
- <code>funds=2000000000</code> 导出后读回仍为 2000000000（double），未被 29 位 int 截断；
- 下载名为 <code>SFH3_SO_RFJJj3545jhH.sol</code>。

### 7.5 仍需实机验证

- 把修改样本放入 Ruffle 的 SharedObject 路径，验证读档、菜单、部署、战斗、商店、工坊、老虎机、再次保存的完整闭环。
- <code>storeItem/workshopItem</code> 在 Flash/Ruffle 中的实际丢失表现。
- <code>items[12]</code> 中 type=9 词条的领取路径（<code>getGunType</code> 返回 13）。
- <code>bpBuilt</code> 缺 type 时 <code>getRandomGunId</code> 的卡死表现。
- 未知武器/词条 ID 在菜单/战斗中的具体异常。
- XBKP 的 <code>akq</code> 在实战中的平衡影响。
- 四版中文武器 ID 在 U77 真实存档中的样本统计（目前只有映射表和样本推断）。

## 8. 结论

SFH3 的 Flash 版是一个 **30Hz、单线程、固定顺序的本地战斗模拟器**：输入写入 <code>Unit</code>，<code>UnitEnterFrame</code> 驱动移动/武器/状态，<code>Game.EnterFrame</code> 固定顺序推进所有子系统；渲染主要依赖启动期 BH 预渲染的 <code>BitmapData</code>；玩法碰撞是墙体像素 + 自定义 AABB，Box2D 只负责箱体和尸体。

存档系统是 AMF3 <code>SharedObject</code>，根对象是 31 个唯一字段 + <code>savedBefore</code>；英雄/枪械/背包/商店/待领取/关卡/成就/蓝图都有明确的持久化结构，但读档检查非常宽松。真正危险的通常不是“值看起来不正常”，而是 **引用了不存在的 ID、蓝图下标越界、bpBuilt 缺类型、奖励槽写反方向的读档 bug**。

当前编辑器最需要纠正的不是“再加几个输入框”，而是：

1. 不再静默改写合法的跨类型词条；
2. 把 <code>stages</code> 当 0～3 的难度进度；
3. 用 55 项 <code>itemAr</code> 编辑蓝图；
4. 按版本覆盖 XBKP 的 <code>akq</code>；
5. 用诊断区分错误/警告/信息；
6. 用 AMF 表去重和字节级往返保证导出质量；
7. 对原版 bug 字段只提示、不假装修复。

## 附录 A：66 个武器定义

| itemAr | type | 内部 ID | 英文名 | U77 ID | 伤害 | 射速 | 精准 | 弹匣 | 射程 | 内置 bp |
| ---: | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | :---: |
| 0 | 0 | TAC 45 | TAC 45 | TAC 45 | 12 | 5 | 70 | 12 | 66 | 是 |
| 1 | 0 | Five Seven | Five Seven | 五七手枪 | 7 | 8 | 60 | 12 | 56 |  |
| 2 | 0 | P99 | P99 | P99 | 15 | 4 | 75 | 10 | 66 |  |
| 3 | 0 | Crossbow | Crossbow | 弩 | 55 | 1 | 80 | 1 | 76 |  |
| 4 | 0 | Desert Eagle | Desert Eagle | 沙漠之鹰 | 25 | 2 | 60 | 7 | 60 |  |
| 5 | 1 | Bizon | Bizon | 野牛冲锋枪 | 6 | 8 | 50 | 64 | 66 | 是 |
| 6 | 1 | Vector | Vector | Vector | 2 | 9.5 | 60 | 25 | 50 |  |
| 7 | 1 | UMP 45 | UMP 45 | UMP 45 | 7 | 7 | 70 | 30 | 76 |  |
| 8 | 1 | MTAR | MTAR | MTAR | 8 | 7 | 60 | 35 | 60 |  |
| 9 | 1 | P90 | P90 | P90 | 5 | 9 | 50 | 60 | 56 |  |
| 10 | 2 | Knife | Knife | 小刀 | 35 | 7 | 100 | 0 | 5 | 是 |
| 11 | 2 | Club | Club | 警棍 | 65 | 3 | 100 | 0 | 11 |  |
| 12 | 2 | Axe | Axe | 战斧 | 45 | 6 | 100 | 0 | 7 |  |
| 13 | 2 | Katana | Katana | 武士刀 | 70 | 2 | 100 | 0 | 10 |  |
| 14 | 2 | Stun Baton | Stun Baton | 光剑 | 65 | 3 | 100 | 0 | 5 |  |
| 15 | 3 | Honey Badger | Honey Badger | 蜜獾突击步枪 | 10 | 8 | 70 | 30 | 66 | 是 |
| 16 | 3 | XM8A1 | XM8A1 | XM8A1 | 11 | 7 | 70 | 30 | 66 |  |
| 17 | 3 | AK12 | AK12 | AK12 | 12 | 9 | 60 | 32 | 60 |  |
| 18 | 3 | FAL OSW | FAL OSW | FAL OSW | 20 | 5 | 80 | 18 | 80 |  |
| 19 | 3 | ARX 160 | ARX 160 | ARX 160 | 9 | 8 | 75 | 40 | 66 |  |
| 20 | 4 | BM9 | BM9 | BM9 | 10 | 8 | 70 | 24 | 66 | 是 |
| 21 | 4 | Judge | Judge | Judge | 30 | 5 | 80 | 12 | 50 |  |
| 22 | 4 | Sawed-Off | Sawed-Off | Sawed-Off | 35 | 4 | 40 | 4 | 40 |  |
| 23 | 4 | Uzi | Uzi | Uzi | 10 | 9 | 50 | 64 | 50 |  |
| 24 | 4 | FMG9 | FMG9 | FMG9 | 12 | 8 | 60 | 60 | 70 |  |
| 25 | 5 | Intervention | Intervention | 狙击枪 | 60 | 2 | 90 | 5 | 80 | 是 |
| 26 | 5 | Lynx | Lynx | 山猫 | 40 | 4 | 75 | 6 | 100 |  |
| 27 | 5 | L115 | L115 | L115 | 70 | 1 | 90 | 3 | 80 |  |
| 28 | 5 | MK14 | MK14 | MK14 | 20 | 5 | 90 | 12 | 70 |  |
| 29 | 5 | G36R | G36R | G36R | 17 | 6 | 70 | 24 | 90 |  |
| 30 | 6 | R870 | R870 | R870 | 55 | 3 | 50 | 8 | 37 | 是 |
| 31 | 6 | TAC 12 | TAC 12 | TAC 12 | 45 | 3 | 20 | 12 | 25 |  |
| 32 | 6 | MTS 255 | MTS 255 | MTS 255 | 60 | 3 | 35 | 3 | 15 |  |
| 33 | 6 | DB12 | DB12 | DB12 | 50 | 9.5 | 55 | 4 | 25 |  |
| 34 | 6 | USAS12 | USAS12 | USAS12 | 25 | 7 | 40 | 12 | 20 |  |
| 35 | 7 | MK48 | MK48 | MK48 | 8 | 8 | 50 | 70 | 30 | 是 |
| 36 | 7 | SAW | SAW | SAW | 7 | 9.5 | 35 | 80 | 30 |  |
| 37 | 7 | HMG50 | HMG50 | HMG50 | 9 | 7 | 60 | 60 | 30 |  |
| 38 | 7 | XMG | XMG | XMG | 7 | 9 | 40 | 70 | 40 |  |
| 39 | 7 | Vulcan | Vulcan | M134转轮机枪 | 6 | 9 | 40 | 100 | 40 |  |
| 40 | 8 | SMAWG | SMAWG | SMAWG | 120 | 1 | 70 | 1 | 60 | 是 |
| 41 | 8 | MK32 | MK32 | MK32 | 38 | 5 | 60 | 12 | 66 |  |
| 42 | 8 | Panzer | Panzer | 标枪导弹 | 110 | 1 | 80 | 1 | 70 |  |
| 43 | 8 | GL06 | GL06 | GL06 | 70 | 1 | 90 | 2 | 66 |  |
| 44 | 8 | M202 | M202 | M202 | 40 | 7 | 80 | 4 | 80 |  |
| 45 | 9 | Tesla | Tesla | 特斯拉步枪 | 3 | 10 | 80 | 300 | 20 | 是 |
| 46 | 9 | Flame Thrower | Flame Thrower | 火焰喷射枪 | 2 | 10 | 80 | 300 | 20 |  |
| 47 | 9 | Flak Cannon | Microwave | 高射炮 | 6 | 10 | 90 | 300 | 20 |  |
| 48 | 9 | Freeze Ray | Freeze Ray | 冻结射线枪 | 4 | 10 | 80 | 300 | 20 |  |
| 49 | 9 | Acid Hound | Acid Hound | 腐蚀枪 | 3 | 10 | 80 | 300 | 20 |  |
| 50 | 10 | Ion Cannon | Ion Cannon | 离子加农炮 | 60 | 7 | 60 | 80 | 20 | 是 |
| 51 | 10 | Laser Cutter | Laser Cutter | 激光切割枪 | 15 | 8 | 50 | 100 | 30 |  |
| 52 | 10 | Pulse Rifle | Pulse Rifle | 脉冲步枪 | 22 | 5 | 80 | 70 | 46 |  |
| 53 | 10 | DSR1 | DSR1 | DSR1 | 30 | 6 | 80 | 60 | 60 |  |
| 54 | 10 | Rail Gun | Rail Gun | 轨道炮 | 50 | 3 | 80 | 24 | 66 |  |
| — | 11 | Betsy | Betsy | 贝西 | 20 | 7 | 30 | 20 | 40 |  |
| — | 11 | Shuriken | Deadily Shuriken | 手里剑 | 55 | 8 | 80 | 3 | 50 |  |
| — | 11 | env | Environment | env | 50 | 0 | 0 | 0 | 0 |  |
| — | 11 | Empty | Empty | Empty | 50 | 0 | 0 | 0 | 0 |  |
| — | 11 | fire | Fire | fire | 6 | 0 | 0 | 0 | 0 |  |
| — | 11 | acid | Poison | acid | 3 | 0 | 0 | 0 | 0 |  |
| — | 11 | turret | Shotgun Turret | turret | 65 | 7 | 0 | 0 | 30 |  |
| — | 11 | sentry | Rocket Sentry | sentry | 45 | 5 | 0 | 0 | 66 |  |
| — | 11 | firebeam | Death Ray | firebeam | 30 | 0 | 0 | 0 | 66 |  |
| — | 11 | icebeam | Satelite Beam | icebeam | 30 | 0 | 0 | 0 | 66 |  |
| — | 11 | bomb | Vital Bomb | bomb | 80 | 0 | 0 | 0 | 66 |  |

说明：

- <code>itemAr</code> 列为 <code>—</code> 表示 <code>type=11</code>，不进入蓝图下标表。
- U77 ID 为中文时，Pzwboy/XBKP 仍使用英文 ID。
- 数值来自英文版 <code>Stats_Guns.addItem</code>；四版武器数值一致，差异仅在 id/name/namePerf。

## 附录 B：9 个职业

| # | 职业 | id | 生命 | 暴击 | 精准 | 机动 | 仇恨 | 特性 | 连杀 | 帧 | 技能组 | 主武器类型 | 副武器类型 |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Engineer / 工程兵 | eng | 85–185 | 5–18 | 4–8 | 3–7 | 2–6 | turret1, turret2 | rockettur, dualtur | 81, 91 | 0,1,2 | 3,8 | 0,1,2 |
| 1 | Elite / 精英兵 | eli | 90–205 | 6–20 | 3–7 | 2–6 | 3–7 | coating, energy | firebeam, icebeam | 21, 31 | 2,0,1 | 10,9 | 2,0,1 |
| 2 | Juggernaut / 装甲兵 | jug | 130–300 | 2–10 | 1–5 | 2–6 | 2–6 | deflect, bomb | mirror, element | 121, 131 | 1,0,1 | 9,6 | 1,2 |
| 3 | Mercenary / 雇佣兵 | mer | 105–230 | 4–15 | 2–6 | 3–7 | 5–9 | proof, bomb | akimbo, betsy | 141, 151 | 1,2,1 | 8,7 | 1,2 |
| 4 | Sniper / 狙击手 | sni | 70–140 | 8–30 | 5–9 | 1–4 | 1–5 | magnet, assist | aimbot, wallhack | 101, 111 | 2,0,2 | 5,10 | 0,2 |
| 5 | Ninja / 忍者 | nin | 75–150 | 13–40 | 2–6 | 5–9 | 3–7 | stealth, dodge | shuriken, smoke | 61, 71 | 2,1,2 | 6,4 | 2,0 |
| 6 | Medic / 医疗兵 | med | 90–195 | 3–12 | 4–8 | 1–5 | 1–4 | aura, love | armor, heal | 1, 11 | 0,1,0 | 7,3 | 1,0 |
| 7 | Gunslinger / 枪手 | gun | 80–160 | 18–50 | 1–4 | 4–8 | 4–8 | gunplay, inspire | critboost, rofboost | 41, 51 | 0,2,0 | 4,5 | 0,1 |
| 8 | Knight / 骑士 | akq | 115–255 | 0–0 | 1–1 | 5–10 | 5–10 | gunplay, inspire | critboost, rofboost | 41, 51 | 0,2,0 | 2 | 2 |

XBKP 的 <code>akq</code> 覆盖值见 2.4；表中显示英文/基础值。<code>技能组</code> 是 <code>Stats_Classes.itemOb[cls].perks</code>，单位实际只使用前三项生成三组技能。

## 附录 C：21 个成就

| 下标 | 成就 ID | 名称 | 条件/阈值 |
| ---: | --- | --- | --- |
| 0 | campaign | The End? | Beat the game. |
| 1 | challenges | Strike Force Hero | Complete all Challenges. |
| 2 | levelmax | Maxed Out | Reach level 30 with any Soldier. |
| 3 | hard | Battle Hero | Complete all Stages on Hard. |
| 4 | insane | Veteran | Complete all Stages on Insane. |
| 5 | upgrade | Heavily Equipped | Upgrade a weapon to 5 stars. |
| 6 | buy | Big Spender | Spend $750,000 funds.（750000） |
| 7 | sell | Entrepreneur | Sell $100,000 worth of items.（100000） |
| 8 | enemies | Take out the Trash | Defeat 500 enemies.（500） |
| 9 | eng | Turret Master | Get 150 kills with Turrets as an Engineer.（150） |
| 10 | mer | Unfair Advantage | Get 200 killstreak kills as a Mercenary.（200） |
| 11 | gun | Going Streaking | Activate 75 killstreaks as a Gunslinger.（75） |
| 12 | sni | Boom, Headshot! | Get 175 headshot kills as a Sniper.（175） |
| 13 | jug | Iron Man | Take 100,000 damage as a Juggernaut.（100000） |
| 14 | eli | Elementalist | Kill 250 status afflicted enemies as an Elite.（250） |
| 15 | med | Close Call | Activate 75 killstreaks as a Medic.（75） |
| 16 | nin | Assassin | Kill 175 unaware enemies as a Ninja.（175） |
| 17 | classes | Diversity | Unlock all Classes.（8） |
| 18 | secret1 | Heads Up! | Found a Future Soldier! |
| 19 | secret2 | Thumbs Up! | High Five the Future Soldier! |
| 20 | secret3 | Cold Feet! | Thaw the Future Soldier! |

## 附录 D：60 个任务

| # | 挑战 | 模式 | 地图 | 队伍 | 奖励 | 说明 |
| ---: | --- | --- | --- | --- | --- | --- |
| 0 | 普通 | tdm | factory | 1v1 | gun, 0, 0 |  |
| 1 | 普通 | dom | frigate | 2v2 | 0, 375, 850 |  |
| 2 | 普通 | tdm | junkyard | 2v2 | features, 0, 0 |  |
| 3 | 普通 | tgg | temple | 3v3 | random2, random2, random2 |  |
| 4 | Doctors of Doom | tdm | street | 5v5 | med, random2, $med | Enemies have Super Healing |
| 5 | 普通 | tdm | canyon | 3v3 | 150, 0, 0 |  |
| 6 | 普通 | ctf | frigate | 4v4 | jug, 425, 850 |  |
| 7 | 普通 | one | gorge | 1v7 | 175, 0, 0 |  |
| 8 | 普通 | tdm | forest | 5v5 | random2, random2, random2 |  |
| 9 | Reverse Perfection | gg | street | 1v5 | random2, random2, $gun | Gun Game, custom weapons |
| 10 | 普通 | gg | temple | 1v7 | 0, 0, 0 |  |
| 11 | 普通 | tgg | caves | 5v5 | 200, 450, 850 |  |
| 12 | 普通 | tdm | street | 5v5 | 0, 0, 0 |  |
| 13 | 普通 | ctf | forest | 5v5 | random2, random2, random2 |  |
| 14 | Ninja Nights | tdm | street | 4v4 | nin, random2, $nin | Enemies are Invisible |
| 15 | 普通 | tdm | caves | 5v5 | 0, 0, 0 |  |
| 16 | 普通 | tgg | junkyard | 5v5 | 250, 500, 850 |  |
| 17 | 普通 | one | construction | 1v7 | 0, 0, 0 |  |
| 18 | 普通 | tdm | cqc | 5v5 | random2, random2, random2 |  |
| 19 | Raze Protocol | tdm | street | 4v4 | random2, random2, random2 | Everyone has ALL possible traits |
| 20 | 普通 | dom | factory | 5v5 | 0, 0, 0 |  |
| 21 | 普通 | tgg | forest | 5v5 | 275, 525, 850 |  |
| 22 | 普通 | ctf | volcano | 5v5 | 0, 0, 0 |  |
| 23 | 普通 | gg | forest | 1v7 | random2, random2, random2 |  |
| 24 | Rocket Race 4.0 | gg | street | 1v5 | mer, random2, $mer | Like Gun Game, but more Boom! |
| 25 | 普通 | tdm | temple | 5v5 | 0, 0, 0 |  |
| 26 | 普通 | ctf | factory | 5v5 | 325, 575, 850 |  |
| 27 | 普通 | tdm | volcano | 5v5 | 0, 0, 0 |  |
| 28 | 普通 | ctf | caves | 5v5 | random2, random2, random2 |  |
| 29 | Going Streaking! | tdm | street | 4v4 | random2, random2, $eng | All Killstreaks are earned 2x quicker |
| 30 | 普通 | dom | junkyard | 5v5 | 0, 0, 0 |  |
| 31 | 普通 | ctf | cavesb | 5v5 | 350, 600, 850 |  |
| 32 | 普通 | ctf | construction | 5v5 | 0, 0, 0 |  |
| 33 | 普通 | dom | cavesb | 5v5 | random2, random2, random2 |  |
| 34 | Watch Your Back | tdm | street | 1v5 | sni, random2, $sni | You are Invisible |
| 35 | 普通 | ctf | temple | 5v5 | 0, 0, 0 |  |
| 36 | 普通 | one | factory | 1v7 | 400, 650, 850 |  |
| 37 | 普通 | tgg | volcano | 5v5 | 0, 0, 0 |  |
| 38 | 普通 | dom | forest | 5v5 | random2, random2, random2 |  |
| 39 | The Hitman | tdm | street | 5v5 | random2, random2, $jug | Beware the Hitman |
| 40 | 普通 | tdm | frigate | 5v5 | 0, 0, 0 |  |
| 41 | 普通 | ctf | gorge | 5v5 | 425, 675, 850 |  |
| 42 | 普通 | dom | caves | 5v5 | 0, 0, 0 |  |
| 43 | 普通 | dm | volcano | 1v7 | random2, random2, random2 |  |
| 44 | Elemental Fury | tdm | street | 5v5 | eli, random2, $eli | Face a team of Powerful Elites |
| 45 | 普通 | ctf | canyon | 5v5 | 0, 0, 0 |  |
| 46 | 普通 | dom | volcano | 5v5 | 475, 725, 850 |  |
| 47 | 普通 | tgg | cavesb | 5v5 | 0, 0, 0 |  |
| 48 | 普通 | dom | canyon | 5v5 | random2, random2, random2 |  |
| 49 | Next Generation | tdm | street | 5v4 | random2, random2, random2 | The Best of the Best |
| 50 | 普通 | tgg | gorge | 5v5 | 0, 0, 0 |  |
| 51 | 普通 | ctf | junkyard | 5v5 | 500, 750, 850 |  |
| 52 | 普通 | dom | temple | 5v5 | 0, 0, 0 |  |
| 53 | 普通 | tgg | street | 5v5 | random2, random2, random2 |  |
| 54 | Veteran Heroes | tdm | street | 5v4 | random2, random2, random2 | Defeat the OG Heroes |
| 55 | 普通 | tdm | construction | 5v5 | 0, 0, 0 |  |
| 56 | 普通 | tgg | canyon | 5v5 | 550, 800, 850 |  |
| 57 | 普通 | tdm | cavesb | 5v5 | 0, 0, 0 |  |
| 58 | 普通 | dom | gorge | 5v5 | random2, random2, random2 |  |
| 59 | Devs de la muerte | tdm | street | 2v2 | random2, random2, random2 | Defeat the Developers |

说明：模式/地图为 <code>addItem</code> 时从 <code>maps</code> 轮换表解析出的实际值；奖励中的 <code>random2</code> 会在 <code>PostGame</code> 中替换为高稀有度武器，<code>-1</code> 已按资金公式解析。

## 附录 E：主要源码索引

| 文件 | 关键位置 |
| --- | --- |
| <code>Main.as</code> | 10 SWF 元数据；57-59 舞台/版本；74-87 赞助商；90-131 加载/BH/初始化；176-188 主循环；260-275 切场景 |
| <code>BH.as</code> | 32-44 构造；80-145 预渲染完成 |
| <code>Game.as</code> | 89-143 InitGame；202-215 暂停/fc；402-453 固定顺序 |
| <code>PhysWorld.as</code> | 16-20 迭代/步长；36-48 重力；51-71 箱体；73-127 尸体；164-186 Step |
| <code>Arena.as</code> | 543-649 墙体 BitmapData；901-913 相机 |
| <code>Movement.as</code> | 496-507 getPixel32 碰撞 |
| <code>UnitInfo.as</code> | 92-134 持久化；136-158 状态倍率；171-201 技能组；203-261 装配/选择 |
| <code>GunInfo.as</code> | 22-64 构造/读档；76-84 保存 |
| <code>Stats_Guns.as</code> | 204-534 addItem；685-694 itemAr；697-710 getRandomGunId；732-828 公式；861-941 强化 |
| <code>Stats_Perks.as</code> | 83-191 addItem；194-258 类型分表；260-278 getGunType |
| <code>Stats_Classes.as</code> | 54-99 职业表；101-380 newHero/特殊单位；597-675 属性/经验 |
| <code>Stats_Achievements.as</code> | 30-35 achOrder；38-163 元数据；165-203 计数/解锁 |
| <code>Stats_Missions.as</code> | 39-55 奖励池；60-300 maps；509-560 addItem；末尾 setDefaultRewards |
| <code>SD.as</code> | 107-116 saveList；223 saveLocation；228-308 newGame；340-356 loadGame；370-532 convert/load；534-588 商店；603-... squadCode |
| <code>Menu.as</code> | 981-1029 部署队伍；1283-1305 商店；1385-1388 工坊；1833-1848 AKQ |
| <code>PostGame.as</code> | 319-420 关卡奖励/成就 |
| <code>SlotMachine.as</code> | 268-306 storeItem 生成 |
| <code>GetItem.as</code> | 69-... InitItem；231-236 蓝图；312-345 职业；520-529 建造；567-585 招募；683-700 24 上限 |
| <code>Stats_Misc.as</code> | 12-14 maxLvl/maxMission；432-447 getLevelReq |

## 附录 F：外部资料核对

本次查阅了用户给出的两个外部链接，并用源码/样本交叉核对。外部资料只作为线索，不作为最终数据依据。

### F.1 Fandom 博客：SFH 3 Hero customization guide

- 链接：[User_blog:Ivilok_enderos/SFH_3_Hero_customization_guide](<https://strike-force-heroes-3.fandom.com/wiki/User_blog:Ivilok_enderos/SFH_3_Hero_customization_guide_(Traits,weapon_%27upgrades%27...wip)>)
- 发布时间：2020-12-05，标记为 WIP；作者使用 Minerva 3.5.0 直接编辑 <code>.sol</code>。
- 有价值的部分：它按 <code>UnitInfo</code> 字段逐项列出 <code>armorMod/body/cls/color/exp/face/flaw/hair/head/level/name/perks/skin/status/streak/trait/weaponMod</code>，并明确说 <code>armorMod</code> 的 ID “也可以用在 Array 12”，<code>weaponMod</code> 存在第 11 个数组。这与源码 <code>getGunType()</code> 的 11/12 分类结论一致。
- 但它不是完整数据表，且存在与源码不一致的描述：

| 项目 | Fandom 博客 | 源码/编辑器 |
| --- | --- | --- |
| <code>cls</code> | 只列 7 个；把 <code>gun</code> 写成 Marksman，缺 <code>sni</code>/<code>akq</code> | 9 个；<code>gun</code> = Gunslinger |
| <code>flaw</code> | 只列 12 个 | 18 个；缺 <code>butter/explo0/damage0/streak0/length0/tired0</code> 等 |
| <code>perks</code> | <code>streak1</code> 写 30% quicker；<code>sacrifice</code> 写“-10% 伤害 +10% HP”；<code>reload</code> 重复 | <code>streak1</code> 是 20%；<code>sacrifice</code> 是 +10% 伤害、-10% 生命；无重复 |
| <code>armorMod</code> | 列表混入 <code>regen1/aim2</code> 等没有 <code>armorname</code> 的 ID；说明可用于 Array 12 | <code>armorAr</code> 15 个；<code>items[12]</code> 接收非 5/9 的词条，二者不是同一集合 |
| <code>status</code> | Unknown | 默认 400；&gt;300 / &gt;200 / &gt;100 分档 |
| <code>primary/secondary</code> | level/rarity/upgrades “any info needed” | 4 个持久化字段 + 品质/强化/等级公式 |
| <code>weaponMod</code> | 只给 8 个示例 | 17 个 <code>weapAr</code> 词条 |
| <code>trait/streak</code> | 列表不完整，<code>stealth</code> 重复 | <code>traitAr</code> 16、<code>streakAr</code> 16 |

结论：Fandom 博客适合当“字段名/数组位置”的旁证，不适合直接当 ID/数值目录；编辑器继续以 <code>Stats_Perks.addItem</code>/<code>Stats_Guns.addItem</code>/<code>Stats_Classes.addItem</code> 为准。

### F.2 百度贴吧帖子

- 链接：[tieba.baidu.com/p/7499269153](https://tieba.baidu.com/p/7499269153)
- 访问结果：直接请求和 Jina Reader 都被百度安全验证拦截（HTTP 403），无法读取正文。
- 可检索到的相关转载：[K73《战火英雄3存档修改教程》](https://www.k73.com/glzq/103239.html)（2015-07-07，注明来源“贴吧”，作者 1172490637）。该文主要是：
  - 在 <code>AppData</code> 搜索 <code>SFH3_SO_</code> 找 <code>.sol</code>；
  - 使用 FlashSolEditor 1.5 打开/修改；
  - 修改前备份、关闭游戏；
  - 修改人物/武器模型属于“增加可玩性”，过度改数值不推荐。
- 该转载没有给出结构化的词条/职业/武器 ID 表；且 2015 年早于 Fandom 的 2020 年 WIP。它更像“入门操作教程”，不是数据权威。
- 另一个可佐证的存档操作说明：[Bilibili《战火英雄游玩及存档（包含避坑）》](https://www.bilibili.com/read/cv15520682/)：替换存档前关闭游戏、备份；刚获得英雄/武器后建议再打一场再保存，否则可能回到获取前的进度。

### F.3 对编辑器的结论

- 不根据外部资料修改 <code>data.js</code>；外部资料中的字段名/数组位置与源码一致的部分已经体现在编辑器中。
- Fandom 博客中与源码冲突的描述（<code>streak1</code>、<code>sacrifice</code>、<code>flaw</code> 数量、<code>cls</code> 列表等）不采纳。
- Tieba 帖子如果包含具体修改表，需要正文或截图才能核对；目前无法访问，不能把它当作数据依据。
- 如果要给用户加“社区速查”，建议先逐项对照源码，标注“社区说法/未验证”，不要直接导入编辑器目录。

## 附录 G：修订记录

- 2026-12-04：初版。新增 SWF 容器解析、四版差异、AMF3 字节级往返、XBKP <code>akq</code>、<code>items[12]</code>/<code>getGunType</code>、<code>bpBuilt</code> 无限循环、奖励槽 bug、编辑器修复清单与测试结果。
- 与旧 <code>doc/存档结构.md</code> 的差异：旧文默认 <code>blood=0</code>、把 <code>items[12]</code> 主要描述为护甲、未区分 XBKP 的 <code>akq</code>、未记录编辑器已修复状态。本文按四版源码和实际样本修订。
- 2026-12-04：新增附录 F，核对 Fandom WIP 指南与贴吧/K73 存档教程；外部指南只作旁证，不覆盖源码数据。

---

维护原则：如果后续 Ruffle/Flash 实机结果与本文不同，应记录游戏版本、运行环境、输入样本、操作步骤和输出文件，再修订对应条目；不要用“看起来更合理”的字段定义覆盖源码中的实际行为。