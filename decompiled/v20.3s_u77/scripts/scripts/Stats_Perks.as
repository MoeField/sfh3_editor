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
         addItem(0,"gold1","偷窃","信用卡",1.15,24,"gold0","每次击杀敌人+ 15％的金钱。");
         addItem(0,"exp1","经验加成","新手徽章",1.1,20,"exp0","每次击杀敌人+ 10％经验");
         addItem(0,"theif","拾荒者","",1.1,0,"","每次杀戮返回10%弹药。");
         addItem(0,"spawn1","快速射击","空降舱",-2,4,"spawn0","重生时间减少2秒。");
         addItem(0,"pickup1","足智多谋","",1.4,0,"pickup0","生命/弹药拾取+ 40％。");
         addItem(0,"streak1","魅力","",1.2,0,"streak0","连环杀手的速度提高了20%。");
         addItem(0,"streak2","动觉记忆","耳机",0.5,8,"","杀戮不因死亡而消失，但获得速度减慢50%。");
         addItem(0,"detect1","沉默","光学摄像机",0.7,0.5,"detect0","敌人在靠近你之前不会发现你。");
         addItem(0,"tag","观察者","",1.3,0,"","你攻击时会标记敌人，这样盟友将能攻击更远。");
         addItem(0,"length1","持久","",1.3,0,"length0","杀戮持续时间延长30%。");
         addItem(0,"tired1","精力充沛","",0.7,0,"tired0","打仗后产生的疲劳减少30%。");
         addItem(1,"regen1","恢复","",0.5,5,"regen0","随着时间的流逝会缓慢的恢复。");
         addItem(1,"regen2","急速恢复","纳米机器",4,0,"regen0","受伤时，恢复快3倍。");
         addItem(1,"burn1","抵抗燃烧","消防帽",0.75,3,"burn0","受到火/毒的伤害-25%。");
         addItem(1,"explo1","拆弹小组","防爆面罩",0.85,3,"explo0","遭受的爆炸伤害-15%。");
         addItem(1,"head1","铁头","安全帽",0.85,3,"head0","头部受到的伤害-15%。");
         addItem(1,"self1","骄傲","",0.6,0,"self0","攻击受到的伤害-40％。");
         addItem(1,"damage1","身经百战","E.M. 防护罩",1.07,7,"damage0","受到的所有伤害-7%。");
         addItem(1,"adren","坚毅","生命补给",0.3,9,"","致命攻击会使你的生命值降低到1。");
         addItem(1,"luck1","Lucky","",0.05,0,"luck0","有5%的几率使你不会受到任何伤害。");
         addItem(1,"will","钢铁意志","",0.2,0,"","根据你的生命值，可以-20%的伤害。");
         addItem(1,"status1","抵抗","",0.15,0,"status0","提高抵抗状态。（火/毒等）");
         addItem(2,"aim1","铁腕","安定片",1,6,"aim0","射击不会降低精度。");
         addItem(2,"aim2","稳定瞄准","",1,0,"aim0","准确度不会因移动或跳跃而降低。");
         addItem(2,"aim3","蹲伏大师","三脚架",1,5,"","蹲下时准确度提高。");
         addItem(2,"focus","极端专注","",1.3,0,"","在1.5秒不开火后，你的下一枪造成的伤害+30%。");
         addItem(2,"killsteal","杀死偷窃者","瞄准 CPU",1.1,13,"","对不以你为目标的敌人造成的伤害+10%。");
         addItem(2,"rage","狂暴","",1,0,"","根据你的生命值，造成10%的伤害。");
         addItem(2,"sacrifice","信赖","",1.1,0,"","造成+10%的伤害，但是会降低10%的生命值。");
         addItem(2,"reload","战术装弹","战术弹药",1,11,"butter","重新装载后获得25%的射击速度。");
         addItem(3,"aim0","焦虑","",1.1,0,"","移动或跳跃时，精确度会降低。");
         addItem(3,"butter","丢东西","",0.07,0,"","7%的几率，重新加载时枪可能堵塞 。");
         addItem(3,"regen0","体弱","",1,0,"","当生命值低时不会自动恢复生命值。");
         addItem(3,"spawn0","行动缓慢","",2,0,"","重生需要2秒。");
         addItem(3,"exp0","笨鸟集","",0.9,0,"","每次被杀死-10％经验");
         addItem(3,"gold0","谦虚","",0.85,0,"","每次被杀死-15％金钱。");
         addItem(3,"burn0","白皮","",1.25,0,"","受到火/酸的伤害+ 25％。");
         addItem(3,"explo0","易损","",1.15,0,"","爆炸造成的伤害+ 15％。");
         addItem(3,"head0","软头","",1.15,0,"","爆头受到的伤害+ 15％。");
         addItem(3,"self0","尴尬","",1.25,0,"","你自己的攻击伤害+25%。");
         addItem(3,"damage0","新兵","",1.07,0,"","获得的所有伤害+7%。");
         addItem(3,"pickup0","挥霍者","",0.7,0,"","生命/弹药的获得-30%。");
         addItem(3,"streak0","厌恶","",0.8,0,"","杀戮速度降低20%。");
         addItem(3,"luck0","晦气","",0.05,0,"","有5%的几率射中会触发致命一击。");
         addItem(3,"detect0","喧闹","",1.5,0,"","敌人可以从更远的地方发现你。");
         addItem(3,"length0","缩减","",0.8,0,"","杀戮持续时间缩短20%。");
         addItem(3,"status0","敏感","",-0.15,0,"","更容易受到状态影响。（火/毒/等）");
         addItem(3,"tired0","疲倦","",1.2,0,"","战斗后疲劳恢复速度20％。");
         addItem(4,"turret1","制导系统","",0.75,0,"","杀手炮塔的射击速度提高25%。");
         addItem(4,"turret2","密集部署","",1.5,0,"","杀手炮塔的生命值和持续时间+ 50％");
         addItem(4,"coating","液体涂层","",-0.15,0,"","影响状态的几率更高。（火/毒/等）");
         addItem(4,"energy","能量弹药","",1,0,"","无法得到弹药，但弹药会慢慢补充。");
         addItem(4,"proof","状态证明","",1,0,"","状态效果失效速度增加2倍。");
         addItem(4,"boots","狂暴","",2,0,"","当生命值低于40%时射击速度增加25%。");
         addItem(4,"gunplay","枪战","",1,0,"","杀死敌人会立刻重新装填你的另一件武器。");
         addItem(4,"inspire","激励","",0.1,0,"","增加附近盟友10点暴击几率。");
         addItem(4,"magnet","爆头","",0.1,0,"","任何一枪都有10%的几率爆头。");
         addItem(4,"assist","瞄准辅助","",0.5,0,"","武器命中提高50%");
         addItem(4,"deflect","偏斜装甲","",0.08,0,"","8%的几率使敌人的子弹偏转。（但你仍然受到伤害）");
         addItem(4,"bomb","人体炸弹","",1,0,"","在死亡时会爆炸，伤害敌人。");
         addItem(4,"aura","恢复光环","",1,0,"","每3秒稍微治疗附近的所有盟友。");
         addItem(4,"love","爱的精神","",1,0,"","附近死去的盟友重生速度快3倍。");
         addItem(4,"stealth","变色龙","",1,0,"","在没有射击或接近敌人的情况下潜逃。");
         addItem(4,"dodge","矩阵闪避","",0.07,0,"","有7%的几率躲过任何射弹攻击");
         addItem(5,"dmg1","重弹","",1.05,12,"","远程伤害提升5%");
         addItem(5,"radius","榴霰弹","",1.2,8,"","爆炸半径增加20%");
         addItem(5,"dmg2","飞镖","",1.1,14,"","近战伤害提升10%");
         addItem(5,"rof1","一触即发","",0.85,16,"","射速提高15％");
         addItem(5,"acc1","前握","",1.5,7,"","精度提高10%");
         addItem(5,"ammo1","增加弹药","",1.3,9,"","增加30%的弹夹和备用弹药");
         addItem(5,"ammo2","弹药包","",2,11,"","多装2倍的弹药。");
         addItem(5,"ammo3","弹鼓","",0.7,13,"","1个大夹子，无需重新加载。 但是弹药减少了30％。");
         addItem(5,"range","高级步枪","",1.2,17,"","增加武器射程20%。");
         addItem(5,"auto","自动触发","",0.8,6,"","主武器是自动射击。但-20%的伤害。");
         addItem(5,"burst","爆裂攻击","",0.65,5,"","主武器是爆炸射击。 但-35％伤害。");
         addItem(5,"headdmg","弹道CPU","",0.1,10,"","爆头伤害提升10%");
         addItem(5,"critdmg","激光瞄准器","",0.15,8,"","暴击伤害提升15%");
         addItem(5,"bfire","火弹","",0.8,18,"","子弹能点燃敌人。但-20%伤害");
         addItem(5,"bice","氮弹","",0.95,15,"","子弹可以冻结敌人。但-5%伤害");
         addItem(5,"bacid","毒药弹","",0.85,16,"","子弹能毒死敌人。但-15%伤害");
         addItem(5,"bzap","冲锋队","",0.9,17,"","子弹可以电死敌人。但-10%伤害");
         addItem(6,"rockettur","火箭哨兵","",5,0,"","多普洛伊是一个能自动寻找火箭的强大哨兵。");
         addItem(6,"dualtur","霰弹炮塔","",5,0,"","使用强大的近程攻击来部署炮塔。");
         addItem(6,"firebeam","死亡射线","",5,0,"","3秒后，击中并点燃游戏中的所有敌人");
         addItem(6,"icebeam","卫星光束","",5,0,"","3秒后，击中并冻结游戏中的所有敌人");
         addItem(6,"akimbo","幽灵武器","",4,0,"","武器发射第二枪需要7秒。（使用弹药）");
         addItem(6,"betsy","\"贝西\"","",4,0,"","使用 \"贝西\" 直到弹药用完。");
         addItem(6,"critboost","鼓励","",4,0,"","增加你的小队50%的致命几率，持续8秒。");
         addItem(6,"rofboost","提升射速","",4,0,"","提高你的小队射击速度50%，持续8秒。");
         addItem(6,"aimbot","自动瞄准","",4,0,"","启动自动瞄准，6秒内会持续爆头。");
         addItem(6,"wallhack","墙凿","",4,0,"","启动透视，穿墙射击6秒。");
         addItem(6,"mirror","\"我是魔法师\"","",4,0,"","获得护甲，偏转攻击7秒。（但你仍然受到伤害）");
         addItem(6,"element","火焰护甲","",4,0,"","获得护甲，点燃附近敌人7秒。");
         addItem(6,"armor","凯夫拉背心","",3,0,"","为您的整个小队装备全套盔甲。");
         addItem(6,"heal","快速再生","",4,0,"","快速恢复你的小队生命值8秒。");
         addItem(6,"shuriken","致命毒剑","",3,0,"","装备3种有毒的剑。");
         addItem(6,"smoke","烟雾弹","",2,0,"","传送到一个随机的位置并隐身2秒。");
         addItem(7,"lock0","- ? -","",5,0,"","需要5级。");
         addItem(7,"lock1","- ? -","",10,0,"","需要10级。");
         addItem(7,"lock2","- ? -","",15,0,"","需要15级。");
         addItem(7,"stealth_","","",1,0,"","");
         addItem(7,"streak_","","",2,0,"","");
         addItem(7,"streak__","","",3,0,"","");
         addItem(7,"coating_","","",-1,0,"","");
         addItem(8,"goldbar","金条","",1,5,"","一个纯金制作的金条。");
         addItem(9,"poop","便便","",1,0.1,"","哎...为什么老虎机上有这个？");
         addItem(9,"et","旧的电子游戏","",1,0.5,"","电子游戏？ 谁在玩电子游戏？");
         addItem(9,"superman","旧漫画","",1,2,"","上面有一条皱纹，所以不值钱。");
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
               txt.text = "实用功能";
               txt.textColor = 16776960;
               break;
            case 1:
               txt.text = "防守型";
               txt.textColor = 10079487;
               break;
            case 2:
               txt.text = "进攻型";
               txt.textColor = 16724787;
               break;
            case 3:
               txt.text = "缺点";
               txt.textColor = 13408512;
               break;
            case 4:
               txt.text = "特征";
               txt.textColor = 6750105;
               break;
            case 5:
               txt.text = "配件";
               txt.textColor = 10066431;
               break;
            case 6:
               txt.text = "连环杀手";
               txt.textColor = 16750899;
               break;
            case 7:
               txt.text = "已锁定";
               txt.textColor = 10066329;
               break;
            case 9:
               txt.text = "POOP";
               txt.textColor = 13408512;
         }
      }
   }
}

