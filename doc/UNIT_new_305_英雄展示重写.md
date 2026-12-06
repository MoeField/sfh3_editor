# UNIT_new_305 英雄展示重写记录

## 1. 游戏里的实际对象

英雄页不是一张静态图，而是 Menu 里的一个 UNIT_new_305 MovieClip（DefineSprite 2090）：

~~~text
Menu.updateChar:
  char.scaleX = char.scaleY = 3.15 * unitClass.size
  Stats_Classes.setSkin(char, unitInfo)
~~~

setSkin 对以下子 clip 逐个调用 setPart：

| 子 clip | 作用 |
| --- | --- |
| head | 头/帽子 |
| head.hair | 发型 |
| body | 身体/背包 |
| waist | 腰部 |
| frontArm / frontForearm / frontHand | 前臂/手 |
| backArm / backForearm / backHand | 后臂/手 |
| frontLeg / frontShin / frontFoot | 前腿/脚 |
| backLeg / backShin / backFoot | 后腿/脚 |

setPart：

~~~text
head/body:
  gotoAndStop(unitInfo[type] + unitInfo.color - 1)

face/skin/hair:
  gotoAndStop(unitInfo[type])
~~~

并设置 head.face、head.face.skin、head.skin，隐藏 body.gun / frontLeg.gun / backLeg.gun。

## 2. idle 动画

UNIT_new_305 的帧标签：

- idleMenu：2
- idlePost：3
- idle：4
- hire：63

因此英雄页待机动画是 4～62 帧，30fps，循环播放。

web/unitnew_idle.json 是从 SWF 解出的这 59 帧的：

- 子 clip 名称/character id
- depth
- 每帧 matrix（a,b,c,d,tx,ty）

## 3. 浏览器原生重写

当前网页版用浏览器原生 CSS 播放：

- Canvas 用 requestAnimationFrame 以 30fps 播放
- head/body/waist/arm/forearm/hand/leg/shin/foot 都从 parts 精灵表按每帧 matrix 取图
- 每个部件按 PNG 内容 bbox 裁剪后绘制，避免透明 padding 造成错位
- 当前 head / body / waist / hair / face 同步当前字段
- 按 2.2 × class.size 在卡片内缩放（游戏 Menu 是 3.15 × size）

## 4. 后续逐 clip Canvas 版本

如果要做完全精确的逐 clip 合成，使用 unitnew_idle.json 的每帧 matrix，把每个子 clip 的精灵帧按 matrix 画到 Canvas，而不是用预渲染 idle 条。需要额外补齐：

- body/arm/leg 的精灵表（按 body + color - 1 取帧）
- 每个子 sprite 的 registration offset
- 背/前肢的 depth 顺序

当前版本先保证：

- 真实素材
- idle 待机动画
- 无双头
- 职业帧修正
- 主/副武器图标与品质 3 变体

