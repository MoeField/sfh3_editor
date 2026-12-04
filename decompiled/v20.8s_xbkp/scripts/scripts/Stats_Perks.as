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
         addItem(0,"gold1","扒手","信用卡",1.15,24,"gold0","每次击杀+15%额外金钱");
         addItem(0,"exp1","快速上手","萌新徽章",1.1,20,"exp0","每次击杀+10%额外经验");
         addItem(0,"theif","搜刮者","",1.1,0,"","击杀返还10%弹药");
         addItem(0,"spawn1","迅捷出击","降落舱",-2,4,"spawn0","重生时间减少2秒");
         addItem(0,"pickup1","资源充足","",1.4,0,"pickup0","从医疗/弹药包中多获得40%生命/弹药");
         addItem(0,"streak1","超凡魅力","",1.2,0,"streak0","技能充能加快20%");
         addItem(0,"streak2","肌肉记忆","战术耳机",0.5,8,"","技能不会在死亡时失效，但充能减慢50%");
         addItem(0,"detect1","静谧无声","光学迷彩",0.7,0.5,"detect0","敌人在更近的距离才会侦测到你");
         addItem(0,"tag","追踪者","",1.3,0,"","你的攻击会标记敌人，盟友会从更远的距离向其发起攻击");
         addItem(0,"length1","坚挺","",1.3,0,"length0","技能持续时间增加30%");
         addItem(0,"tired1","精力充沛","",0.7,0,"tired0","战后变得疲惫的速度减慢30%");
         addItem(1,"regen1","身体健康","",0.5,5,"regen0","总是随时间逐渐恢复生命");
         addItem(1,"regen2","修复机器人","纳米机器人",4,0,"regen0","受伤时，生命恢复速度×3");
         addItem(1,"burn1","燃烧抵抗","防火帽",0.75,3,"burn0","受到的燃烧/毒素伤害降低25%");
         addItem(1,"explo1","爆破队员","防爆面具",0.85,3,"explo0","受到的爆炸伤害降低15%");
         addItem(1,"head1","头铁","硬化面具",0.85,3,"head0","受到的爆头伤害降低15%");
         addItem(1,"self1","骄傲","",0.6,0,"self0","自我伤害降低40%");
         addItem(1,"damage1","战场硬化","EM护盾",1.07,7,"damage0","受到的全伤害降低7%");
         addItem(1,"adren","肾上腺素","维生装置",0.3,9,"","致命伤害使你的生命降至1");
         addItem(1,"luck1","天选之人","",0.05,0,"luck0","5%概率无视本次伤害");
         addItem(1,"will","钢铁意志","",0.2,0,"","基于你的生命有多低，获得最多20%减伤");
         addItem(1,"status1","抗性","",0.15,0,"status0","更高的异常状态抗性(燃烧、毒素等)");
         addItem(2,"aim1","铁腕","镇静剂",1,6,"aim0","开火时准星不会扩散");
         addItem(2,"aim2","稳定瞄准","",1,0,"aim0","移动和跳跃不会使准星扩散");
         addItem(2,"aim3","蹲伏大师","三脚架",1,5,"","蹲伏时更加精准");
         addItem(2,"focus","极致聚焦","",1.3,0,"","1.5秒不开火后，你的下一次攻击造成30%额外伤害");
         addItem(2,"killsteal","偷袭大师","靶向CPU",1.1,13,"","对未注意到你的敌人造成10%额外伤害");
         addItem(2,"rage","狂暴","",1,0,"","基于你的生命有多低，造成最多10%额外伤害");
         addItem(2,"sacrifice","自信","",1.1,0,"","造成伤害增加10%，但生命上限降低10%");
         addItem(2,"reload","战术装填","战术弹药",1,11,"butter","装填后获得25%额外射速");
         addItem(3,"aim0","紧张","",1.1,0,"","移动和跳跃使准星扩散更大");
         addItem(3,"butter","黄油手指","",0.07,0,"","装填时你的枪有7%几率卡弹");
         addItem(3,"regen0","不健康","",1,0,"","受伤时不会逐渐恢复生命");
         addItem(3,"spawn0","陷入被动","",2,0,"","重生时间增加2秒");
         addItem(3,"exp0","上手困难","",0.9,0,"","每次击杀-10%经验");
         addItem(3,"gold0","谦虚","",0.85,0,"","每次击杀-15%金钱");
         addItem(3,"burn0","细皮嫩肉","",1.25,0,"","受到的燃烧/毒素伤害增加25%");
         addItem(3,"explo0","虚弱","",1.15,0,"","受到的爆炸伤害增加15%");
         addItem(3,"head0","头软","",1.15,0,"","受到的爆头伤害增加15%");
         addItem(3,"self0","尴尬","",1.25,0,"","对自己的伤害增加25%");
         addItem(3,"damage0","新兵","",1.07,0,"","受到的所有伤害增加7%");
         addItem(3,"pickup0","铺张浪费","",0.7,0,"","从医疗/弹药包中少获得30%生命/弹药");
         addItem(3,"streak0","不受喜爱","",0.8,0,"","技能充能减慢20%");
         addItem(3,"luck0","点背","",0.05,0,"","5%概率使受到的伤害算作暴击伤害");
         addItem(3,"detect0","吵闹","",1.5,0,"","敌人在更远的距离就会侦测到你");
         addItem(3,"length0","肾亏","",0.8,0,"","技能持续时间减少20%");
         addItem(3,"status0","过于敏感","",-0.15,0,"","更容易受到异常状态影响(燃烧、毒素等)");
         addItem(3,"tired0","易于疲劳","",1.2,0,"","战后变得疲惫的速度增加20%");
         addItem(4,"turret1","制导系统","",0.75,0,"","炮台射速增加25%");
         addItem(4,"turret2","重装部署","",1.5,0,"","炮台的生命和持续时间增加50%");
         addItem(4,"coating","液体涂层","",-0.15,0,"","更容易对敌人触发异常状态(燃烧、毒素等)");
         addItem(4,"energy","能量弹药","",1,0,"","无法拾取弹药，但弹药会缓慢补充");
         addItem(4,"proof","异况抵御","",1,0,"","异常状态解除速度×2");
         addItem(4,"boots","暴脾气","",2,0,"","生命低于40%时，获得25%额外射速");
         addItem(4,"gunplay","耍枪","",1,0,"","击杀一名敌人时你的另一把武器会立刻装填完毕");
         addItem(4,"inspire","激励","",0.1,0,"","提升附近盟友10%暴击率");
         addItem(4,"magnet","随缘枪法","",0.1,0,"","10%概率使当次命中算作爆头");
         addItem(4,"assist","辅助瞄准","",0.5,0,"","武器精度增加50%");
         addItem(4,"deflect","反射装甲","",0.08,0,"","8%概率反弹敌人的子弹（你仍会受到本次伤害）");
         addItem(4,"bomb","人肉炸弹","",1,0,"","死亡时爆炸，对敌人造成伤害");
         addItem(4,"aura","医疗光环","",1,0,"","每3秒少量地治疗附近的队友");
         addItem(4,"love","关爱之魂","",1,0,"","附近阵亡的队友重生速度×3");
         addItem(4,"stealth","变色龙","",1,0,"","不开火或附近没有敌人时获得潜行");
         addItem(4,"dodge","闪避矩阵","",0.07,0,"","7%概率闪避任何攻击");
         addItem(5,"dmg1","重型装填","",1.05,12,"","远程伤害增加5%");
         addItem(5,"radius","尖锐弹片","",1.2,8,"","爆炸范围增加20%");
         addItem(5,"dmg2","锐化刀刃","",1.1,14,"","近战伤害增加10%");
         addItem(5,"rof1","微火扳机","",0.85,16,"","射速增加15%");
         addItem(5,"acc1","前置握把","",1.5,7,"","精准增加10%");
         addItem(5,"ammo1","扩充弹夹","",1.3,9,"","弹夹和备弹容量增加30%");
         addItem(5,"ammo2","弹药包","",2,11,"","可携带双倍备弹");
         addItem(5,"ammo3","弹鼓","",0.7,13,"","1个超大弹匣，无需装填，但弹药数量减少30%");
         addItem(5,"range","改良膛线","",1.2,17,"","射程增加20%");
         addItem(5,"auto","自动扳机","",0.8,6,"","主要武器变为全自动，但伤害降低20%");
         addItem(5,"burst","爆炸模块","",0.65,5,"","主要武器变为3连发开火，但伤害降低35%");
         addItem(5,"headdmg","弹道CPU","",0.1,10,"","爆头伤害增加10%");
         addItem(5,"critdmg","激光瞄准器","",0.15,8,"","暴击伤害增加15%");
         addItem(5,"bfire","燃烧弹","",0.8,18,"","子弹可点燃敌人，但伤害降低20%");
         addItem(5,"bice","液氮弹","",0.95,15,"","子弹可冰冻敌人，但伤害降低5%");
         addItem(5,"bacid","淬毒弹","",0.85,16,"","子弹可腐蚀敌人，但伤害降低15%");
         addItem(5,"bzap","充能弹","",0.9,17,"","子弹可电击敌人，但伤害降低10%");
         addItem(6,"rockettur","火箭炮台","",5,0,"","放置一个发射追踪火箭的强力炮台");
         addItem(6,"dualtur","霰弹炮台","",5,0,"","放置一个可进行近距离开火的强力炮台");
         addItem(6,"firebeam","死亡镭射","",5,0,"","3秒后，点燃场上的所有敌人并对其造成伤害");
         addItem(6,"icebeam","轨道光束","",5,0,"","3秒后，冰冻场上的所有敌人并对其造成伤害");
         addItem(6,"akimbo","幽灵武装","",4,0,"","7秒内武器发射双倍子弹（消耗弹药）");
         addItem(6,"betsy","\"贝特西\"","",4,0,"","掏出 \"贝特西\" 作战直至弹药耗尽");
         addItem(6,"critboost","暴击增幅","",4,0,"","8秒内提升所有小队成员50%暴击率");
         addItem(6,"rofboost","射速增幅","",4,0,"","8秒内提升所有小队成员50%射速");
         addItem(6,"aimbot","瞄准机器人","",4,0,"","启用瞄准机器人，6秒内所有命中记作爆头");
         addItem(6,"wallhack","墙壁骇入","",4,0,"","启用墙壁骇入，6秒内可穿墙射击");
         addItem(6,"mirror","\"化身主宰\"","",4,0,"","获得护甲，7秒内反弹敌人的子弹（你仍会受到伤害）");
         addItem(6,"element","烈焰装甲","",4,0,"","获得护甲，7秒内点燃附近敌人");
         addItem(6,"armor","防弹背心","",3,0,"","使你的小队成员装备满护甲");
         addItem(6,"heal","快速恢复","",4,0,"","8秒内快速恢复小队成员生命值");
         addItem(6,"shuriken","致命手里剑","",3,0,"","装备3枚淬毒的手里剑");
         addItem(6,"smoke","烟雾弹","",2,0,"","传送至随机位置并潜行2秒");
         addItem(7,"lock0","- ? -","",5,0,"","5级解锁");
         addItem(7,"lock1","- ? -","",10,0,"","10级解锁");
         addItem(7,"lock2","- ? -","",15,0,"","15级解锁");
         addItem(7,"stealth_","","",1,0,"","");
         addItem(7,"streak_","","",2,0,"","");
         addItem(7,"streak__","","",3,0,"","");
         addItem(7,"coating_","","",-1,0,"","");
         addItem(8,"goldbar","金条","",1,5,"","一个由纯金打造的金条");
         addItem(9,"poop","翔","",1,0.1,"","真恶心……为什么这个还能出现在抽奖机里？");
         addItem(9,"et","过时电玩","",1,0.5,"","游戏卡带？谁现在还玩这个？");
         addItem(9,"superman","过时漫画","",1,2,"","这上面有皱纹，所以它可能已经不值钱了");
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
               txt.text = "实用";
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
               txt.text = "缺点";
               txt.textColor = 13408512;
               break;
            case 4:
               txt.text = "优点";
               txt.textColor = 6750105;
               break;
            case 5:
               txt.text = "配件";
               txt.textColor = 10066431;
               break;
            case 6:
               txt.text = "连杀";
               txt.textColor = 16750899;
               break;
            case 7:
               txt.text = "锁定";
               txt.textColor = 10066329;
               break;
            case 9:
               txt.text = "垃圾";
               txt.textColor = 13408512;
         }
      }
   }
}

