package
{
   import flash.text.TextField;
   
   public class Stats_Guns
   {
      
      public static var itemOb:Object;
      
      public static var itemAr:Array;
      
      public static var typeAr:Array;
      
      public static var impactAr:Array;
      
      public var id:String;
      
      public var sprite:String;
      
      public var name:String;
      
      public var namePerf:String;
      
      public var costMod:Number;
      
      public var cost:uint;
      
      public var typeName:String;
      
      public var shotSound:*;
      
      public var hitSound:*;
      
      public var type:uint;
      
      public var dmg:Number;
      
      public var dmgBase:Number;
      
      public var force:Number;
      
      public var bodBreak:Number;
      
      public var splash:Number;
      
      public var splashMult:Number;
      
      public var clipSize:uint;
      
      public var clipSpare:uint;
      
      public var range:uint;
      
      public var recoil:Number;
      
      public var fireType:uint;
      
      public var shootDelay:Number;
      
      public var effShoot:String;
      
      public var effHit:String;
      
      public var effShell:String;
      
      public var unequip:String;
      
      public var params:Array;
      
      public var frameIdle:String;
      
      public var frameFire:String;
      
      public var frameReload:String;
      
      public var frameMenu:String;
      
      public var cls:*;
      
      public var extra:Object;
      
      public var extraPerf:Object;
      
      public var desc:String;
      
      public var descPerf:String;
      
      public var xOff:uint;
      
      public var yOff:int;
      
      public var aim:Number;
      
      public var rps:Number;
      
      public var headDmg:Number = 0;
      
      public var critDmg:Number = 0;
      
      public var vision:Number = 0.5;
      
      public var heartbeat:Boolean = false;
      
      public var crit:Number = 0;
      
      public var recoilSpread:Number = 0.3;
      
      public var noHead:Boolean;
      
      public var consume:Number = 1;
      
      public var isTurret:Boolean;
      
      public var soundFrames:uint;
      
      public var noCrit:Boolean;
      
      public var multiShots:uint = 0;
      
      public var burst:uint = 3;
      
      public var defaultTop:String;
      
      public var armorDmg:Number = 0;
      
      public var fleshDmg:Number = 0;
      
      public var fire:Number = 0;
      
      public var ice:Number = 0;
      
      public var acid:Number = 0;
      
      public var jam:Number = 0;
      
      public var reduce:Number = 0;
      
      public var zap:Number = 0;
      
      public var noBlood:Boolean;
      
      public var selfDmg:Number = 1;
      
      public var loud:int = 0;
      
      public var isExplosive:Boolean;
      
      public var isMelee:Boolean;
      
      public var isRangedMelee:Boolean;
      
      public var reflectFrames:uint;
      
      public var crap:Number = 0;
      
      public var noAmmo:Boolean;
      
      public var noClip:Boolean;
      
      public var infSpare:Boolean;
      
      public var isDual:Boolean;
      
      public var ksWeap:Boolean;
      
      public var ammoTotal:uint;
      
      public var clipAmmo:Number;
      
      public var spareAmmo:uint;
      
      public var spareMax:uint;
      
      public var rarity:int;
      
      public var bp:Boolean;
      
      public var i:int;
      
      public function Stats_Guns()
      {
         super();
      }
      
      public static function Init() : void
      {
         var i:uint = 0;
         itemOb = {};
         itemAr = [];
         typeAr = [];
         impactAr = [];
         i = 0;
         while(i < 11)
         {
            typeAr.push([]);
            i++;
         }
         i = 0;
         while(i < 11)
         {
            impactAr.push(0);
            i++;
         }
         addItem(0,"TAC 45","","45 Tactical",0.8,12,12,66,70,0,5,12,-8,S_TAC45,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"bp":true},"平衡型",{"crit":0.1},"+ 10％暴击率");
         addItem(0,"五七手枪","","手枪",0.8,7,12,56,60,2,8,12,-8,S_FiveSeven,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"射速快，爆炸伤害",{"burst":5},"5发连发");
         addItem(0,"P99","","Licence to Kill",0.8,15,10,66,75,0,4,15,-8,S_P99,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"loud":-40},"低探测",{"headDmg":0.5},"头部灼烧加50%");
         addItem(0,"弩","","Bolt Sticker",1.3,55,1,76,80,0,1,15,-8,S_Crossbow,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "frameIdle":"pistol",
            "frameFire":"pistol",
            "frameReload":"magnum"
         },"精准度高",{"zap":1},"电击敌人");
         addItem(0,"沙漠之鹰","","Jericho",1,25,7,60,60,0,2,15,-8,S_DEagle,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "frameIdle":"magnum",
            "frameFire":"magnum",
            "frameReload":"pistol"
         },"影响最大",{"rps":3.5}," 75％射速");
         addItem(1,"野牛冲锋枪","","Righteous 野牛冲锋枪",0.8,6,64,66,50,1,8,15,-8,S_Bizon,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"bp":true},"平衡型",{"fire":0.05},"增加点燃敌人的几率");
         addItem(1,"Vector","","Greaser",1.3,2,25,50,60,1,9.5,15,-8,S_Vector,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"unequip":"legup1"},"最快的射速",{"acid":0.05},"增加敌人中毒的几率");
         addItem(1,"UMP 45","","Cleaner",0.8,7,30,76,70,1,7,15,-8,S_UMP,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"精准度高",{
            "critDmg":0.25,
            "headDmg":0.25
         },"+ 25％暴击伤害和爆头伤害");
         addItem(1,"MTAR","","Tavor",1,8,35,60,60,2,7,15,-8,S_MTAR,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "frameIdle":"top",
            "frameFire":"top",
            "frameReload":"bullpup"
         },"最大冲击，爆发火攻击 ",{"burst":5},"5轮爆破");
         addItem(1,"P90","","RCP 90",1,5,60,56,50,1,9,15,-8,S_P90,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "frameIdle":"top",
            "frameFire":"top",
            "frameReload":"top"
         },"最大弹药",{"clipSize":90},"+ 50％更大的削弱");
         addItem(2,"小刀","","First Blood",0.8,35,0,5,100,0,7,8,-8,S_Knife,Bullet_Melee_Basic,[],{
            "bp":true,
            "isDual":true,
            "noAmmo":true,
            "isMelee":true,
            "noHead":true
         },"最快的射速",{
            "bodBreak":1,
            "crit":0.3
         },"+ 30％暴击率");
         addItem(2,"警棍","","Sky9 Iron",1.1,65,0,11,100,0,3,8,-8,S_Club,Bullet_Melee_Basic,[],{
            "isDual":true,
            "noAmmo":true,
            "isMelee":true,
            "noHead":true,
            "unequip":"body",
            "bodBreak":0,
            "splash":60,
            "splashMult":1,
            "force":15
         },"最大射程",{"force":45},"去，去，去！");
         addItem(2,"战斧","","Big Willy",1,45,0,7,100,0,6,8,-8,S_Axe,Bullet_Melee_Basic,[],{
            "isDual":true,
            "noAmmo":true,
            "isMelee":true,
            "noHead":true,
            "unequip":"body"
         },"平衡型",{
            "bodBreak":1,
            "critDmg":1
         },"+ 100％暴击伤害");
         addItem(2,"武士刀","","Hattori Hanzo",1.4,70,0,10,100,0,2,8,-8,S_Katana,Bullet_Melee_Basic,[],{
            "isDual":true,
            "noAmmo":true,
            "isMelee":true,
            "noHead":true,
            "unequip":"body",
            "splash":60,
            "splashMult":1,
            "reflectFrames":4
         },"影响最大",{
            "bodBreak":1,
            "reflectFrames":7
         },"反弹更多的炮弹");
         addItem(2,"光剑","","Sick Stick",1.4,65,0,5,100,0,3,8,-8,S_Stun,Bullet_Melee_Basic,[],{
            "isDual":true,
            "noAmmo":true,
            "isMelee":true,
            "noHead":true,
            "unequip":"body",
            "splash":60,
            "splashMult":1,
            "zap":1,
            "bodBreak":0
         },"电击敌人",{"acid":1},"毒害敌人");
         addItem(3,"蜜獾突击步枪","","蜜獾冲锋枪",1,10,30,66,70,1,8,15,-8,S_HBadger,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "bp":true,
            "loud":-40
         },"低探测",{
            "dmg":13,
            "multiShots":3
         },"子弹被分成了三部分");
         addItem(3,"XM8A1","","Harbinger",1,11,30,66,70,1,7,15,-8,S_XM8,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"平衡型",{"crit":0.3},"+15%暴击几率");
         addItem(3,"AK12","","Iron Curtain",1.2,12,32,60,60,1,9,17,-8,S_AK12,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"影响最大",{"acid":0.1},"增加敌人中毒的几率");
         addItem(3,"FAL OSW","","Peacekeeper",1,20,18,80,80,0,5,15,-8,S_FAL,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"准确的半自动武器",{"headDmg":0.5},"+ 50％爆头伤害");
         addItem(3,"ARX 160","","Future Soldier",1.2,9,40,66,75,2,8,15,-8,S_ARX,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"最大的弹药，爆炸",{"burst":5},"5轮爆破");
         addItem(4,"BM9","","Tequilas",0.8,10,24,66,70,0,8,15,-8,S_BM9,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "bp":true,
            "isDual":true
         },"平衡型",{"crit":0.2},"+ 20％暴击率");
         addItem(4,"Judge","","Executioners",0.9,30,12,50,80,0,5,15,-8,S_Judge,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "isDual":true,
            "frameIdle":"magnum2",
            "frameFire":"magnum2",
            "frameReload":"magnum2"
         },"精准度高",{"headDmg":0.5},"+ 50％爆头伤害");
         addItem(4,"Sawed-Off","","Hand Cannons",1.3,35,4,40,40,0,4,15,-8,S_SOff,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "isDual":true,
            "multiShots":5,
            "frameIdle":"magnum2",
            "frameFire":"magnum2",
            "frameReload":"magnum2"
         },"影响最大",{
            "crit":0.1,
            "critDmg":0.25
         },"+ 10％暴击率，+ 25％暴击伤害");
         addItem(4,"Uzi","","Avengers",1,10,64,50,50,1,9,15,-8,S_Uzi,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"isDual":true},"最快的射速",{"fire":0.05},"增加点燃敌人的几率");
         addItem(4,"FMG9","","Ballers",1,12,60,70,60,1,8,15,-8,S_FMG,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"isDual":true},"最大射程",{
            "critDmg":0.25,
            "headDmg":0.25
         },"+ 25％暴击伤害和爆头伤害");
         addItem(5,"狙击枪","","Rehab",1.4,60,5,80,90,0,2,20,-8,S_Interv,Bullet_Line_Sniper,[true,3.5,13421772,0.3,1.5,15658734,0.6],{
            "bp":true,
            "loud":-40
         },"低探测",{"loud":-100},"探测范围极低");
         addItem(5,"山猫","","Farsight",1.3,40,6,100,75,0,4,20,-8,S_Lynx,Bullet_Line_Sniper,[true,3.5,13421772,0.3,1.5,15658734,0.6],{},"最大射程",{"vision":1.5},"增加+ 100％视野");
         addItem(5,"L115","","AWP",1.4,70,3,80,90,0,1,20,-8,S_L115,Bullet_Line_Sniper,[true,3.5,13421772,0.3,1.5,15658734,0.6],{},"影响最大",{"headDmg":0.5},"+ 50％爆头伤害");
         addItem(5,"MK14","","Marksman",1,20,12,70,90,0,5,20,-8,S_MK14,Bullet_Line_Sniper,[true,3.5,13421772,0.3,1.5,15658734,0.6],{
            "frameIdle":"rifle",
            "frameFire":"rifle",
            "frameReload":"sniper"
         },"精准度高",{"aim":100},"完美的精准度");
         addItem(5,"G36R","","Wildcat",1.1,17,24,90,70,1,6,20,-8,S_G36R,Bullet_Line_Sniper,[true,3.5,13421772,0.3,1.5,15658734,0.6],{
            "frameIdle":"rifle",
            "frameFire":"rifle",
            "frameReload":"sniper"
         },"最快的射击速度，并是全自动的",{"crit":0.2},"+ 20％暴击率");
         addItem(6,"R870","","Defriender",0.8,55,8,37,50,0,3,15,-8,S_R870,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"bp":true},"最大射程",{"range":50},"范围+30%");
         addItem(6,"TAC 12","","Ice Chamber",1,45,12,25,20,0,3,15,-8,S_TAC12,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"最大射程",{"ice":1},"冻结敌人");
         addItem(6,"MTS 255","","Old Yeller",1.1,60,3,15,35,0,3,15,-8,S_MTS,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{},"影响最大",{"fire":1},"点燃敌人");
         addItem(6,"DB12","","Boomstick 2.0",1.3,50,4,25,55,2,9.5,15,-8,S_DB12,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"burst":2},"连射",{"crit":0.2},"+ 20％暴击率");
         addItem(6,"USAS12","","Closing Time",1.4,25,12,20,40,1,7,15,-8,S_USAS,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "frameIdle":"shotgun",
            "frameFire":"shotgun",
            "frameReload":"rifle"
         },"最快的射击速度，并是全自动的",{"clipSize":18},"+ 50％更大的削弱");
         addItem(7,"MK48","","LAW Giver",0.8,8,70,30,50,1,8,15,5,S_MK48,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "bp":true,
            "frameMenu":"idle"
         },"平衡型",{"crit":0.2},"+ 20％暴击率");
         addItem(7,"SAW","","Chain SAW",1.3,7,80,30,35,1,9.5,15,15,S_SAW,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "frameIdle":"cannon",
            "frameFire":"cannon",
            "frameReload":"heavy"
         },"最快的射速",{"fire":0.05},"增加点燃敌人的几率");
         addItem(7,"HMG50","","Ratatouille",1,9,60,30,60,1,7,15,5,S_HMG,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{"frameMenu":"idle"},"精准度高",{"acid":0.05},"增加敌人的中毒的几率");
         addItem(7,"XMG","","Mobile Turret",1.1,7,70,40,40,1,9,15,15,S_XMG,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "noClip":true,
            "frameIdle":"cannon",
            "frameFire":"cannon"
         },"最远距离，无需重新加载",{"zap":0.05},"增加电击敌人的几率");
         addItem(7,"M134转轮机枪","","Raven",1.4,6,100,40,40,1,9,15,15,S_Vulcan,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "noClip":true,
            "frameIdle":"cannon",
            "frameFire":"cannon"
         },"最大的弹药存量，无需重新加载",{"ice":0.05},"增加冻结敌人的几率");
         addItem(8,"SMAWG","","Dragon\'s Breath",1,120,1,60,70,0,1,8,-8,S_Panzer,Bullet_Proj_Basic,["gas_rocket",7,0.5],{
            "bp":true,
            "isExplosive":true,
            "clipSpare":10
         },"影响最大",{
            "fire":1,
            "bodBreak":1
         },"点燃敌人，身体爆裂");
         addItem(8,"MK32","","Bam Bam",0.9,38,12,66,60,1,5,8,-8,S_Commando,Bullet_Proj_Bounce,["grenade",3,4,1.5],{
            "frameMenu":"idle_undermount",
            "isExplosive":true,
            "effHit":"explosionSmall",
            "frameIdle":"rifle",
            "frameFire":"rifle",
            "frameReload":"shotgun"
         },"最大的弹药存储，全自动",{"clipSize":24},"+ 100％更大的削弱");
         addItem(8,"标枪导弹","","Tank Buster",1.2,110,1,70,80,0,1,8,-8,S_Panzer,Bullet_Proj_Follow,["gas_rocket",2,0,180,3],{
            "isExplosive":true,
            "clipSpare":10
         },"归巢导弹",{"params":["gas_rocket",2,0,180,7]},"归位能力更强");
         addItem(8,"GL06","","Thumper",1.1,70,2,66,90,0,1,8,-8,S_MK32,Bullet_Proj_Stick,["grenade",3,4,1.5],{
            "frameMenu":"idle_undermount",
            "isExplosive":true,
            "clipSpare":10,
            "effHit":"explosionSmall",
            "frameIdle":"rifle",
            "frameFire":"rifle",
            "frameReload":"sniper"
         },"坚守敌人",{
            "multiShots":2,
            "dmg":80
         },"一次发射2枚手榴弹");
         addItem(8,"M202","","Bennett\'s Doom",1.1,40,4,80,80,1,7,8,-8,S_Commando,Bullet_Proj_Basic,["gas_rocket",2,0],{
            "isExplosive":true,
            "clipSpare":4
         },"最快的射击速度，并是全自动的",{
            "cls":Bullet_Line_Sniper,
            "params":[false,10,16777156,0.3,5,16777156,0.6]
         },"即时射弹速度");
         addItem(9,"特斯拉步枪","","Edison\'s Bane",1,3,300,20,80,1,10,10,30,S_Tesla,Bullet_Line_Zapper,[5572351,633087],{
            "bp":true,
            "noHead":true,
            "noCrit":true,
            "noBlood":true,
            "zap":1,
            "consume":0.7,
            "effHit":"lightningPurple",
            "soundFrames":9
         },"电击敌人",{"consume":0.25},"减少弹药消耗");
         addItem(9,"火焰喷射枪","","Afterburner",1.2,2,300,20,80,1,10,10,15,S_Fire,Bullet_Proj_Frames,["FT",0.7,-3,1],{
            "noHead":true,
            "noCrit":true,
            "noBlood":true,
            "fire":1,
            "consume":0.7,
            "effHit":"flame",
            "soundFrames":9
         },"引火",{"consume":0.25},"减少弹药消耗");
         addItem(9,"高射炮","激光枪","Bad News",1,6,300,20,90,1,10,10,30,S_Microwave,Bullet_Line_Laser,[10,16777164,0.7,5,13434879,0.5],{
            "consume":0.5,
            "effHit":"explosionTiny",
            "soundFrames":9
         },"最高冲击力，无元素伤害",{"consume":0.7},"减少弹药消耗");
         addItem(9,"冻结射线枪","","Sub Zero",0.9,4,300,20,80,1,10,10,30,S_AcidHit,Bullet_Proj_Frames,["Ice",0.7,3,1],{
            "noHead":true,
            "noCrit":true,
            "noBlood":true,
            "ice":1,
            "effShoot":"shard",
            "consume":0.7,
            "effHit":"bulletsparkIce",
            "soundFrames":9
         },"冻结敌人",{"consume":0.25},"减少弹药消耗");
         addItem(9,"腐蚀枪","","Liquifier",0.8,3,300,20,80,1,10,10,30,S_AcidHit,Bullet_Proj_Frames,["acid",0.7,3,1],{
            "noHead":true,
            "noCrit":true,
            "noBlood":true,
            "acid":1,
            "consume":0.7,
            "effHit":"bulletsparkAcid",
            "soundFrames":9
         },"毒害敌人",{"consume":0.25},"减少弹药消耗");
         addItem(10,"离子加农炮","","Paralyzer",0.9,60,80,20,60,1,7,15,-8,S_Ion,Bullet_Line_Bend,[true,10,10079232,0.5,5,13434828,0.6],{
            "bp":true,
            "noBlood":true,
            "acid":0.07,
            "multiShots":3,
            "effHit":"bulletsparkAcid"
         },"增加敌人的中毒的几率",{"acid":1},"毒害敌人");
         addItem(10,"激光切割枪","","Decimator",1,15,100,30,50,1,8,15,-8,S_Laser,Bullet_Line_Basic,[true,4.5,16711680,0.3,1.5,16711680,0.8],{
            "noBlood":true,
            "fire":0.15,
            "multiShots":2,
            "effHit":"flame"
         },"增加点燃敌人的几率",{"fire":1},"点燃敌人");
         addItem(10,"脉冲步枪","","Futurama",1.1,22,70,46,80,1,5,15,-8,S_Pulse,Bullet_Proj_Basic,["bulletsparkIce",3,0],{
            "splash":50,
            "splashMult":0.7,
            "noBlood":true,
            "ice":0.2,
            "effHit":"bulletsparkIce"
         },"冻结敌人的几率",{"ice":1},"冻结敌人");
         addItem(10,"DSR1","","Precision Shot",0.8,30,60,60,80,1,6,20,-8,S_DSR,Bullet_Proj_Bounce,["snowFall",4,3,1],{
            "noBlood":true,
            "effHit":"bulletsparkIce"
         },"影响最大",{"crit":0.3},"+ 30％暴击率");
         addItem(10,"轨道炮","","Fortune\'s 500",1.2,50,24,66,80,0,3,15,-8,S_Rail,Bullet_Line_Electric,[true,3.5,52479,0.4,2.5,39423,0.5,1.5,13434879,0.4],{
            "noBlood":true,
            "zap":0.4,
            "effHit":"lightningPurple"
         },"增加电击敌人的几率",{"zap":1},"电击敌人");
         addItem(11,"贝西","","Golden 贝西",0,20,20,40,30,1,7,15,15,S_Betsy,Bullet_Line_Bend,[false,8,16776960,0.3,4,16777156,0.6],{
            "noClip":true,
            "frameIdle":"cannon",
            "frameFire":"cannon",
            "splash":50,
            "splashMult":0.6,
            "effHit":"explosionSmall",
            "ksWeap":true
         },"",{
            "rps":5,
            "multiShots":2
         });
         addItem(11,"手里剑","Deadily 手里剑","Multi-Shurikens",0,55,3,50,80,0,8,8,-8,S_Shuriken,Bullet_Proj_Basic,["knifeSpin",7,0.5],{
            "noHead":true,
            "noClip":true,
            "frameIdle":"knife",
            "frameFire":"knife",
            "effHit":"",
            "ksWeap":true,
            "acid":1
         },"",{
            "dmg":75,
            "multiShots":3
         });
         addItem(11,"env","Environment","",0,50,0,0,0,0,0,0,0,null,null,null,{});
         addItem(11,"Empty","","",0,50,0,0,0,0,0,0,0,S_Empty,null,null,{});
         addItem(11,"fire","Fire","",0,6,0,0,0,0,0,0,0,null,null,null,{});
         addItem(11,"acid","Poison","",0,3,0,0,0,0,0,0,0,null,null,null,{});
         addItem(11,"turret","Shotgun Turret","",1,65,0,30,0,1,7,0,0,S_TAC12,Bullet_Line_Basic,[true,3.5,16777156,0.3,1.5,16777156,0.6],{
            "isTurret":true,
            "multiShots":5,
            "effShell":"shotgun"
         });
         addItem(11,"sentry","Rocket Sentry","",1.5,45,0,66,0,1,5,0,0,S_Panzer,Bullet_Proj_Follow,["gas_rocket",2,0,160,7],{
            "noHead":true,
            "noCrit":true,
            "isExplosive":true,
            "isTurret":true,
            "effShell":"rocket"
         });
         addItem(11,"firebeam","Death Ray","",1.5,30,0,66,0,1,0,0,0,null,null,null,{
            "noHead":true,
            "noCrit":true
         });
         addItem(11,"icebeam","Satelite Beam","",1.5,30,0,66,0,1,0,0,0,null,null,null,{
            "noHead":true,
            "noCrit":true
         });
         addItem(11,"bomb","Vital Bomb","",0,80,0,66,0,1,0,0,0,null,Bullet_Splash,[true],{
            "noHead":true,
            "noCrit":true,
            "isExplosive":true
         });
      }
      
      public static function addItem(type:uint, id:String, name:String, namePerf:String, costMod:Number, dmg:Number, clipSize:uint, range:uint, aim:Number, fireType:uint, rps:Number, xOff:uint, yOff:int, shotSound:*, cls:*, params:Array, extra:Object, desc:String = "ERROROROR2@@", extraPerf:Object = null, descPerf:String = "ERROROROR2@@") : void
      {
         var § §:String = null;
         var item:Stats_Guns = new Stats_Guns();
         item.id = id;
         item.sprite = id;
         item.name = name ? name : id;
         item.namePerf = namePerf;
         item.costMod = costMod;
         item.type = type;
         item.dmg = dmg;
         item.clipSize = clipSize;
         item.range = range;
         item.aim = aim;
         item.fireType = fireType;
         item.rps = rps;
         item.xOff = xOff;
         item.yOff = yOff;
         item.params = params;
         item.cls = cls;
         item.extra = extra;
         item.desc = desc;
         item.extraPerf = extraPerf;
         item.descPerf = descPerf;
         item.shotSound = shotSound;
         item.force = 3;
         item.bodBreak = 0;
         item.splash = 0;
         item.splashMult = 0;
         item.clipSpare = 2;
         item.effShoot = "smoke";
         item.effHit = "bulletspark";
         item.effShell = "pistol";
         item.unequip = "body";
         item.hitSound = null;
         item.bp = true;
         item.frameMenu = "idle";
         switch(type)
         {
            case 0:
               item.force = 3;
               item.bodBreak = 0.01;
               item.effShell = "pistol";
               item.unequip = "legup1";
               item.frameIdle = item.frameFire = item.frameReload = "pistol";
               item.infSpare = true;
               break;
            case 1:
               item.force = 3;
               item.bodBreak = 0.01;
               item.effShell = "pistol";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "smg";
               item.infSpare = true;
               break;
            case 2:
               item.force = 10;
               item.bodBreak = 0.1;
               item.splash = 30;
               item.splashMult = 1;
               item.selfDmg = 0;
               item.effShoot = "";
               item.effShell = "";
               item.unequip = "legup1";
               item.frameIdle = item.frameFire = item.frameReload = "knife";
               break;
            case 3:
               item.force = 5;
               item.bodBreak = 0.01;
               item.splash = 0;
               item.splashMult = 0;
               item.effShell = "pistol";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "rifle";
               break;
            case 4:
               item.force = 3;
               item.bodBreak = 0.01;
               item.effShell = "pistol";
               item.unequip = "legup1";
               item.frameIdle = item.frameFire = item.frameReload = "pistol2";
               item.frameMenu = "idle_akimbo";
               break;
            case 5:
               item.force = 15;
               item.bodBreak = 0.1;
               item.effShoot = "bigsmoke";
               item.effShell = "sniper";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "sniper";
               break;
            case 6:
               item.force = 15;
               item.bodBreak = 0.1;
               item.effShoot = "bigsmoke";
               item.effShell = "shotgun";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "shotgun";
               item.multiShots = 5;
               break;
            case 7:
               item.force = 7;
               item.bodBreak = 0;
               item.effShell = "pistol";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "heavy";
               item.frameMenu = "idle_undermount";
               break;
            case 8:
               item.force = 25;
               item.bodBreak = 0.25;
               item.splash = 100;
               item.splashMult = 0.7;
               item.effShell = "rocket";
               item.effShoot = "bigsmoke";
               item.effHit = "explosionSmall";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "rocket";
               item.frameMenu = "idle_launcher";
               item.hitSound = S_rocketExplode;
               break;
            case 9:
               item.force = 1;
               item.bodBreak = 0;
               item.splash = 75;
               item.splashMult = 0.8;
               item.effShell = "";
               item.effShoot = "";
               item.effHit = "";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "thrower";
               item.frameMenu = "idle_undermount";
               item.noClip = true;
               break;
            case 10:
               item.force = 5;
               item.bodBreak = 0.01;
               item.effShell = "";
               item.effShoot = "beam";
               item.effHit = "laserhit";
               item.unequip = "body";
               item.frameIdle = item.frameFire = item.frameReload = "rifle";
               item.frameMenu = "idle_undermount";
               item.noClip = true;
         }
         for(§ § in extra)
         {
            item[§ §] = extra[§ §];
         }
         itemOb[id] = item;
         if(item.type < 11)
         {
            item.i = itemAr.length;
            itemAr.push(item);
            typeAr[type].push(item);
            if(dmg > impactAr[type])
            {
               impactAr[type] = dmg;
            }
         }
      }
      
      public static function getRandomGunId(type:int = -1) : String
      {
         var num:int = 0;
         if(type == -1)
         {
            return itemAr[UT.randEl(SD.bpBuilt)].id;
         }
         do
         {
            num = int(UT.randEl(typeAr[type]).i);
         }
         while(SD.bpBuilt.indexOf(num) == -1);
         return itemAr[num].id;
      }
      
      public static function getGunType(num:uint) : String
      {
         return ["手枪","冲锋枪","近战武器","突击步枪","双枪","狙击枪","散弹枪","机枪","高爆物品","元素武器","实验装置","配件","其它","便便","ERROR"][num];
      }
      
      public static function clone(_id:String) : Stats_Guns
      {
         return UT.clone(Stats_Guns.itemOb[_id]) as Stats_Guns;
      }
      
      public static function cloneStats(_stats:Stats_Guns) : Stats_Guns
      {
         return UT.clone(_stats) as Stats_Guns;
      }
      
      public static function getBlueprintPrice(mod:Number) : int
      {
         return 150 * mod;
      }
      
      public static function setGunInfoStats(gunInfo:GunInfo) : void
      {
         var § §:String = null;
         gunInfo.stats = Stats_Guns.clone(gunInfo.id);
         gunInfo.level = gunInfo.olevel;
         gunInfo.stats.cost = UT.getCurvedRange(gunInfo.level,Stats_Misc.maxLvl,70,1000);
         gunInfo.stats.rarity = gunInfo.rarity;
         switch(gunInfo.rarity)
         {
            case 0:
               break;
            case 1:
               gunInfo.stats.dmg *= 1.03;
               gunInfo.stats.range *= 1.03;
               gunInfo.stats.aim *= 1.03;
               gunInfo.stats.rps *= 1.03;
               gunInfo.stats.cost *= 1.1;
               break;
            case 2:
               gunInfo.stats.dmg *= 1.06;
               gunInfo.stats.range *= 1.06;
               gunInfo.stats.aim *= 1.06;
               gunInfo.stats.rps *= 1.06;
               gunInfo.stats.cost *= 1.45;
               break;
            case 3:
               for(§ § in gunInfo.stats.extraPerf)
               {
                  gunInfo.stats[§ §] = gunInfo.stats.extraPerf[§ §];
               }
               gunInfo.stats.dmg *= 1.1;
               gunInfo.stats.range *= 1.1;
               gunInfo.stats.aim *= 1.1;
               gunInfo.stats.rps *= 1.1;
               gunInfo.stats.cost *= 2;
               gunInfo.stats.name = gunInfo.stats.namePerf;
               break;
            case 4:
               gunInfo.stats.dmg *= 0.9;
               gunInfo.stats.range *= 0.9;
               gunInfo.stats.aim *= 0.9;
               gunInfo.stats.rps *= 0.9;
               gunInfo.stats.cost *= 0.7;
               if(!gunInfo.stats.isMelee)
               {
                  gunInfo.stats.jam = 0.08;
               }
               break;
            case 5:
               gunInfo.stats.dmg *= 0.95;
               gunInfo.stats.range *= 0.95;
               gunInfo.stats.aim *= 0.95;
               gunInfo.stats.rps *= 0.95;
               gunInfo.stats.cost *= 0.5;
         }
         gunInfo.upgradeAmt = 0;
         if(gunInfo.upgrades & 1)
         {
            gunInfo.stats.dmg *= 1.1;
            ++gunInfo.upgradeAmt;
            gunInfo.stats.cost *= 1.5;
         }
         if(gunInfo.upgrades & 2)
         {
            gunInfo.stats.rps *= 1.1;
            ++gunInfo.upgradeAmt;
            gunInfo.stats.cost *= 1.3;
         }
         if(gunInfo.upgrades & 4)
         {
            gunInfo.stats.aim *= 1.1;
            ++gunInfo.upgradeAmt;
            gunInfo.stats.cost *= 1.2;
         }
         if(gunInfo.upgrades & 8)
         {
            gunInfo.stats.clipSize *= 1.3;
            ++gunInfo.upgradeAmt;
            gunInfo.stats.cost *= 1.1;
         }
         gunInfo.stats.rps = Math.min(gunInfo.stats.rps,10);
         gunInfo.stats.aim = Math.min(gunInfo.stats.aim,99);
         gunInfo.stats.dmgBase = gunInfo.stats.dmg;
         gunInfo.stats.dmg *= UT.getLinearRange(gunInfo.level,Stats_Misc.maxLvl,1,2.5);
         if(gunInfo.stats.multiShots)
         {
            gunInfo.stats.dmg /= gunInfo.stats.multiShots;
         }
         gunInfo.stats.recoil = 10 - gunInfo.stats.aim * 0.1;
         gunInfo.stats.shootDelay = (10 - gunInfo.stats.rps + 0.2) * 2 + 0.8;
         if(gunInfo.upgrades & 0x10)
         {
            --gunInfo.level;
            ++gunInfo.upgradeAmt;
            gunInfo.stats.cost *= 1.4;
         }
      }
      
      public static function getDamageAtLevel(id:String, lvl:uint) : Number
      {
         return Stats_Guns.itemOb[id].dmg = UT.getLinearRange(lvl,Stats_Misc.maxLvl,1,2.5);
      }
      
      public static function getStatsAtLevel(id:String, lvl:uint) : Stats_Guns
      {
         var stats:Stats_Guns = Stats_Guns.clone(id);
         stats.dmg *= UT.getLinearRange(lvl,Stats_Misc.maxLvl,1,2.5);
         return stats;
      }
      
      public static function getUpgradeChance(stars:int) : Number
      {
         switch(stars)
         {
            case 0:
               return 0.9;
            case 1:
               return 0.85;
            case 2:
               return 0.75;
            case 3:
               return 0.6;
            case 4:
               return 0.4;
            default:
               return 0;
         }
      }
      
      public static function getUpgradeCost(gunInfo:GunInfo) : int
      {
         return Math.ceil(gunInfo.stats.cost * (0.4 + gunInfo.upgradeAmt * 0.4));
      }
      
      public static function upgradeGun(gunInfo:GunInfo) : Boolean
      {
         var priority:Array = null;
         var i:uint = 0;
         if(Math.random() < getUpgradeChance(gunInfo.upgradeAmt))
         {
            priority = [];
            if(Math.random() < 0.6)
            {
               priority.push(4,3);
            }
            else
            {
               priority.push(3,4);
            }
            priority.push(2);
            if(Math.random() < 0.6)
            {
               priority.push(5,1);
            }
            else
            {
               priority.push(1,5);
            }
            for(i = 0; i < priority.length; i++)
            {
               if(!(gunInfo.upgrades & UT.intToBit(priority[i])))
               {
                  gunInfo.upgrades |= UT.intToBit(priority[i]);
                  if(gunInfo.upgrades == 31)
                  {
                     Stats_Achievements.setAchievement("upgrade");
                  }
                  gunInfo.setStats();
                  break;
               }
            }
            return true;
         }
         if(Math.random() < 0.3)
         {
            trace("Weapon De-stared");
            priority = [];
            if(Math.random() < 0.6)
            {
               priority.push(1,5);
            }
            else
            {
               priority.push(5,1);
            }
            priority.push(2);
            if(Math.random() < 0.6)
            {
               priority.push(3,4);
            }
            else
            {
               priority.push(4,3);
            }
            for(i = 0; i < priority.length; i++)
            {
               if(gunInfo.upgrades & UT.intToBit(priority[i]))
               {
                  gunInfo.upgrades ^= UT.intToBit(priority[i]);
                  gunInfo.setStats();
                  break;
               }
            }
         }
         else
         {
            trace("Did nothing");
         }
         return false;
      }
      
      public static function setRarity(txt:TextField, rarity:uint) : void
      {
         switch(rarity)
         {
            case 0:
               txt.text = "普通";
               txt.textColor = 10066329;
               break;
            case 1:
               txt.text = "精制";
               txt.textColor = 6750105;
               break;
            case 2:
               txt.text = "完美";
               txt.textColor = 10079487;
               break;
            case 3:
               txt.text = "自定义";
               txt.textColor = 16776960;
               break;
            case 4:
               txt.text = "破碎";
               txt.textColor = 13408512;
               break;
            case 5:
               txt.text = "原型";
               txt.textColor = 10066431;
         }
      }
   }
}

