package
{
   import flash.text.TextField;
   
   public class Stats_Perks
   {
      
      public static var itemOb:Object;
      
      public static var itemAr:Array;
      
      public static var traitOb:Object;
      
      public static var traitAr:Object;
      
      public static var perkAr:Array;
      
      public static var perk0Ar:Array;
      
      public static var perk1Ar:Array;
      
      public static var perk2Ar:Array;
      
      public static var armorAr:Array;
      
      public static var flawAr:Array;
      
      public static var weapAr:Array;
      
      public static var streakAr:Array;
      
      public static var lockedAr:Array;
      
      public static var poopAr:Array;
      
      public var type:int;
      
      public var id:String;
      
      public var sprite:String;
      
      public var name:String;
      
      public var armorname:String;
      
      public var val:Number;
      
      public var lvlCost:Number;
      
      public var clash:String;
      
      public var desc:String;
      
      public var cost:int;
      
      public var i:int;
      
      public var iType:int;
      
      public var iTypeArmor:int;
      
      public function Stats_Perks()
      {
         super();
      }
      
      public static function Init() : void
      {
         itemOb = {};
         itemAr = [];
         traitOb = {};
         traitAr = [];
         perkAr = [];
         perk0Ar = [];
         perk1Ar = [];
         perk2Ar = [];
         armorAr = [];
         flawAr = [];
         weapAr = [];
         streakAr = [];
         lockedAr = [];
         poopAr = [];
         addItem(-1,"none","","",0,0,"","");
         addItem(0,"gold1","顺手拿点","信用卡",1.15,24,"gold0","每击杀一名敌军 +15% 获取基金。");
         addItem(0,"exp1","融会贯通","新人勋章",1.1,20,"exp0","每击杀一名敌军 +10% 获取 Exp.");
         addItem(0,"theif","清道夫","",1.1,0,"","每击杀一名敌军返还 10% 弹药。");
         addItem(0,"spawn1","快速返场","空降舱",-2,4,"spawn0","重生时间减少 2 秒。");
         addItem(0,"pickup1","资源丰富","",1.4,0,"pickup0","拾取医疗包/弹药包时多回复 40% 的生命值/弹药量。");
         addItem(0,"streak1","魅力四射","",1.2,0,"streak0","充能连杀能力速度加快 20%。");
         addItem(0,"streak2","肌肉记忆","耳麦",0.5,8,"","战死后连杀能力充能条不会清空，但充能速度会慢 50%。");
         addItem(0,"detect1","保持安静","光学迷彩",0.7,0.5,"detect0","敌军在靠近您之前不会发现您。");
         addItem(0,"tag","侦察兵","",1.3,0,"","您会标记您所攻击的敌人，进而让队友能在更远的距离发现并攻击敌军。");
         addItem(0,"length1","长效持久","",1.3,0,"length0","连杀能力生效持续时间增加 30%。");
         addItem(0,"tired1","精神亢奋","",0.7,0,"tired0","战后出现劳累状态的速度减少 30%。");
         addItem(1,"regen1","身体健康","",0.5,5,"regen0","每时每刻都能回复生命值。");
         addItem(1,"regen2","修补机械","纳米机器",4,0,"regen0","受伤时，治疗速度提升三倍。");
         addItem(1,"burn1","抗毒烧","消防帽",0.75,3,"burn0","所受灼伤/毒攻伤害 -25%。");
         addItem(1,"explo1","拆弹小队","防爆面具",0.85,3,"explo0","所受爆炸伤害 -15%。");
         addItem(1,"head1","铁头功","安全帽",0.85,3,"head0","所受爆头伤害 -15%。");
         addItem(1,"self1","就是自信","",0.6,0,"self0","所受自我造成的伤害 -40%。");
         addItem(1,"damage1","久经沙场","E.M. Shield",1.07,7,"damage0","所受所有类型伤害 -7%。");
         addItem(1,"adren","肾上腺素","除颤仪",0.3,9,"","致命攻击只会将你的生命值减少到 1 点。");
         addItem(1,"luck1","幸运儿","",0.05,0,"luck0","有 5% 的可能受到的伤害无效。");
         addItem(1,"will","钢铁之躯","",0.2,0,"","根据您的生命值有多低，受到最多 -20% 的伤害。");
         addItem(1,"status1","抗性","",0.15,0,"status0","对状态效果的抗性增高。 (如灼烧和毒攻)");
         addItem(2,"aim1","握力如铁","镇静剂",1,6,"aim0","射击不会降低精度。");
         addItem(2,"aim2","稳定瞄准","",1,0,"aim0","移动或跳跃不会降低精度。");
         addItem(2,"aim3","蹲伏大师","战术脚架",1,5,"","蹲下将大幅提高精度。");
         addItem(2,"focus","极致专注","",1.3,0,"","1.5 秒未开火后，您的下一次射击将 +30% 的伤害。");
         addItem(2,"killsteal","杀戮窃取","瞄准核心",1.1,13,"","对未以您为目标的敌人 +10% 的伤害。");
         addItem(2,"rage","暴怒","",1,0,"","根据您的生命值有多低，造成最多 +10% 的伤害。");
         addItem(2,"sacrifice","信心","",1.1,0,"","造成的伤害 +10%，但生命值将减少 10%。");
         addItem(2,"reload","战术换弹","战术弹药",1,11,"butter","装弹后获得 25% 射速。");
         addItem(3,"aim0","紧张不安","",1.1,0,"","移动或跳跃时精度会降低更多。");
         addItem(3,"butter","触手即溃","",0.07,0,"","所持枪械在装弹时有 7% 的几率卡壳。");
         addItem(3,"regen0","不太健康","",1,0,"","生命值过低时将不会自动回复");
         addItem(3,"spawn0","消极作战","",2,0,"","重生时间增加 2 秒。");
         addItem(3,"exp0","不学无术","",0.9,0,"","每击杀一名敌军 -10% 获取 Exp.");
         addItem(3,"gold0","我不收 谢谢","",0.85,0,"","每击杀一名敌军 -15% 获取基金。");
         addItem(3,"burn0","锻炼过少","",1.25,0,"","所受灼伤/毒攻伤害 +25%。");
         addItem(3,"explo0","身板太脆","",1.15,0,"","所受爆炸伤害 +15%。");
         addItem(3,"head0","头骨不硬","",1.15,0,"","所受爆头伤害 +15%。");
         addItem(3,"self0","易于尴尬","",1.25,0,"","所受自我造成的伤害 +25%。");
         addItem(3,"damage0","新兵上阵","",1.07,0,"","所受所有类型伤害 +7%。");
         addItem(3,"pickup0","全霍霍了","",0.7,0,"","拾取医疗包/弹药包时少回复 30% 的生命值/弹药量。");
         addItem(3,"streak0","感到厌恶","",0.8,0,"","充能连杀能力速度减缓 20%。");
         addItem(3,"luck0","倒霉蛋","",0.05,0,"","只有 5% 的几率造成暴击。");
         addItem(3,"detect0","过于出众","",1.5,0,"","敌军可以从更远的地方发现你");
         addItem(3,"length0","真不行啊","",0.8,0,"","连杀能力生效持续时间减少 20%。");
         addItem(3,"status0","易感体制","",-0.15,0,"","对状态效果毫无抗性。 (如灼烧和毒攻)");
         addItem(3,"tired0","好困","",1.2,0,"","战后出现劳累状态的速度提升 20%。");
         addItem(4,"turret1","制导系统","",0.75,0,"","炮塔连杀能力射速提升 25%。");
         addItem(4,"turret2","重要部署","",1.5,0,"","炮塔连杀能力耐久度及可持续时间 +50%");
         addItem(4,"coating","液体涂层","",-0.15,0,"","造成状态效果的几率更高。 (如灼烧和毒攻)");
         addItem(4,"energy","能量弹药","",1,0,"","无法捡起弹药，但会慢慢补充。");
         addItem(4,"proof","状态证明","",1,0,"","状态效果的失效速度提高 2 倍。");
         addItem(4,"boots","暴脾气","",2,0,"","生命值低于 40% 时获得 25% 射速提升。");
         addItem(4,"gunplay","Gun Play","",1,0,"","杀死敌军后您的另一把武器会立即重新装填弹药。");
         addItem(4,"inspire","汹涌澎湃","",0.1,0,"","附近队友的暴击率提高 10 点.");
         addItem(4,"magnet","专攻大脑","",0.1,0,"","任何射击都有 10% 的几率算作爆头。");
         addItem(4,"assist","辅助瞄准","",0.5,0,"","武器精度提高 50%");
         addItem(4,"deflect","反弹装甲","",0.08,0,"","8% 的几率会反弹敌方子弹。 (您仍然会收到一定伤害)");
         addItem(4,"bomb","致命炸弹","",1,0,"","战死后将自爆。");
         addItem(4,"aura","治愈光环","",1,0,"","每 3 秒稍微治疗附近所有队友。");
         addItem(4,"love","爱的精神","",1,0,"","附近死去的队友重生速度提高 3 倍。");
         addItem(4,"stealth","变色迷彩","",1,0,"","未开火或未靠近敌军时将隐身。");
         addItem(4,"dodge","矩阵闪避","",0.07,0,"","7% 的几率可躲避任何射弹攻击");
         addItem(5,"dmg1","重载","",1.05,12,"","远程伤害提高 5%");
         addItem(5,"radius","破片","",1.2,8,"","爆炸半径增加 20%");
         addItem(5,"dmg2","锐利边缘","",1.1,14,"","近战伤害提高 10%");
         addItem(5,"rof1","速扣扳机","",0.85,16,"","射速提高 15%");
         addItem(5,"acc1","前握把","",1.5,7,"","精度提高 10%");
         addItem(5,"ammo1","扩容弹匣","",1.3,9,"","弹匣容量和备弹量增加 30%");
         addItem(5,"ammo2","弹药包","",2,11,"","多持有 2 倍的备弹。");
         addItem(5,"ammo3","弹鼓","",0.7,13,"","装有 1 个超大容量弹匣，无需换弹。但弹药总量减少了 30%。");
         addItem(5,"range","高级枪膛","",1.2,17,"","武器射程增加 20%。");
         addItem(5,"auto","自动扳机","",0.8,6,"","主武器改为全自动射击，但伤害 -20%。");
         addItem(5,"burst","爆发改装","",0.65,5,"","主武器改为爆炸开火，但伤害 -35%。");
         addItem(5,"headdmg","弹道芯片","",0.1,10,"","爆头伤害提高 10%");
         addItem(5,"critdmg","激光瞄准器","",0.15,8,"","暴击伤害提高 15%");
         addItem(5,"bfire","龙息弹","",0.8,18,"","子弹可以点燃敌人。-20%");
         addItem(5,"bice","氮气弹","",0.95,15,"","子弹可以冰冻敌人。-5%");
         addItem(5,"bacid","毒药弹","",0.85,16,"","子弹可以毒攻敌人。-15%");
         addItem(5,"bzap","充能弹","",0.9,17,"","子弹可以电击敌人。-10%");
         addItem(6,"rockettur","火箭哨兵","",5,0,"","部署一个可发射制导火箭的强大机器哨兵。");
         addItem(6,"dualtur","霰弹炮塔","",5,0,"","部署一个具有强大近距攻击力的炮塔。");
         addItem(6,"firebeam","死亡射线","",5,0,"","3 秒后，击中并点燃游戏中的所有敌军");
         addItem(6,"icebeam","卫星光束","",5,0,"","3 秒后，击中并冰冻游戏中的所有敌军");
         addItem(6,"akimbo","幽灵武器","",4,0,"","在 7 秒内武器可双连发。 (仍使用弹药)");
         addItem(6,"betsy","\"Betsy\"","",4,0,"","抛出 \"Betsy\"，直到弹药耗尽。");
         addItem(6,"critboost","暴击提升","",4,0,"","使您小队的暴击率提高 50%，持续 8 秒。");
         addItem(6,"rofboost","射速提升","",4,0,"","将您小队的射速提高 50%，持续 8 秒。");
         addItem(6,"aimbot","自瞄机器","",4,0,"","启动自瞄机器人，发发爆头，持续 6 秒。");
         addItem(6,"wallhack","透墙","",4,0,"","启动透墙，子弹可击穿墙壁，持续 6 秒。");
         addItem(6,"mirror","剑圣战甲","",4,0,"","获得可反弹子弹的战甲，持续 7 秒。 (您仍会受到伤害)");
         addItem(6,"element","火焰战甲","",4,0,"","获得灼伤附近敌军子弹的战甲，持续 7 秒。");
         addItem(6,"armor","卡夫拉背心","",3,0,"","为你的整个小队配备全套护甲。");
         addItem(6,"heal","快速再生","",4,0,"","快速回复您小队的生命值，持续 8 秒。");
         addItem(6,"shuriken","致命手里剑","",3,0,"","装备 3 发带毒手里剑。");
         addItem(6,"smoke","烟雾弹","",2,0,"","传送到随机位置并隐身 2 秒。");
         addItem(7,"lock0","- ? -","",5,0,"","需要达到 Lv 5.");
         addItem(7,"lock1","- ? -","",10,0,"","需要达到 Lv 10.");
         addItem(7,"lock2","- ? -","",15,0,"","需要达到 Lv 15.");
         addItem(7,"stealth_","","",1,0,"","");
         addItem(7,"streak_","","",2,0,"","");
         addItem(7,"streak__","","",3,0,"","");
         addItem(7,"coating_","","",-1,0,"","");
         addItem(8,"goldbar","大金条","",1,5,"","顾名思义，就是用金做的条。");
         addItem(9,"poop","被排出的食物残渣","",1,0.1,"","这是一坨... 为啥这玩意儿能在抽奖机里抽出来?");
         addItem(9,"et","老游戏卡带","",1,0.5,"","就这游戏? 哪个正常人喜欢玩这雅达利垃圾的?");
         addItem(9,"superman","老超英漫画","",1,2,"","蛮好看的，但有点皱了，卖不了几个钱。");
      }
      
      public static function addItem(type:uint, id:String, name:String, armorname:String, val:Number, lvlCost:Number, clash:String, desc:String) : void
      {
         var item:Stats_Perks = new Stats_Perks();
         item.type = type;
         item.id = id;
         item.sprite = id;
         item.name = name;
         item.armorname = armorname;
         item.val = val;
         item.lvlCost = lvlCost;
         item.clash = clash;
         item.desc = desc;
         item.cost = UT.getLinearRange(item.lvlCost,Stats_Misc.maxLvl,70,1000);
         itemOb[id] = item;
         item.i = itemAr.length;
         itemAr.push(item);
         if(item.id == "none")
         {
            item.iType = -1;
         }
         switch(type)
         {
            case 0:
               item.iType = perkAr.length;
               perk0Ar.push(item);
               perkAr.push(item);
               break;
            case 1:
               item.iType = perkAr.length;
               perk1Ar.push(item);
               perkAr.push(item);
               break;
            case 2:
               item.iType = perkAr.length;
               perk2Ar.push(item);
               perkAr.push(item);
               break;
            case 3:
               item.iType = flawAr.length;
               flawAr.push(item);
               break;
            case 4:
               item.iType = traitAr.length;
               traitAr.push(item);
               traitOb[id] = item;
               break;
            case 5:
               item.iType = weapAr.length;
               weapAr.push(item);
               break;
            case 6:
               item.iType = streakAr.length;
               streakAr.push(item);
               break;
            case 7:
               lockedAr.push(item);
               break;
            case 9:
               poopAr.push(item);
         }
         if(armorname)
         {
            item.iTypeArmor = armorAr.length;
            armorAr.push(item);
         }
      }
      
      public static function getGunType(id:String) : int
      {
         if(itemOb[id].type == 5)
         {
            return 11;
         }
         if(itemOb[id].type == 9)
         {
            return 13;
         }
         return 12;
      }
      
      public static function setType(txt:TextField, rarity:uint) : void
      {
         switch(rarity)
         {
            case 0:
               txt.text = "效用";
               txt.textColor = 16776960;
               break;
            case 1:
               txt.text = "防御";
               txt.textColor = 10079487;
               break;
            case 2:
               txt.text = "进攻";
               txt.textColor = 16724787;
               break;
            case 3:
               txt.text = "缺陷";
               txt.textColor = 13408512;
               break;
            case 4:
               txt.text = "特质";
               txt.textColor = 6750105;
               break;
            case 5:
               txt.text = "配件";
               txt.textColor = 10066431;
               break;
            case 6:
               txt.text = "连杀能力";
               txt.textColor = 16750899;
               break;
            case 7:
               txt.text = "已锁定";
               txt.textColor = 10066329;
               break;
            case 9:
               txt.text = "垃圾";
               txt.textColor = 13408512;
         }
      }
   }
}

