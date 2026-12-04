package
{
   public class Stats_Misc
   {
      
      public static var gameModes:Array;
      
      public static var mods:Array;
      
      public static var randGunGame:Array;
      
      public static const maxLvl:int = 30;
      
      public static const maxMission:int = 60;
      
      public function Stats_Misc()
      {
         super();
      }
      
      public static function Init() : void
      {
         gameModes = ["dm","one","gg","tdm","ctf","dom","tgg"];
      }
      
      public static function buildModList() : void
      {
         mods = ["none","sky9","clips"];
         if(SD.achievements.indexOf(Stats_Achievements.achOrder.indexOf("secret1")) != -1)
         {
            mods.push("bodypop");
         }
         if(SD.achievements.indexOf(Stats_Achievements.achOrder.indexOf("secret2")) != -1)
         {
            mods.push("ammo");
         }
         if(SD.achievements.indexOf(Stats_Achievements.achOrder.indexOf("secret3")) != -1)
         {
            mods.push("party");
         }
      }
      
      public static function getMod(_id:String) : Object
      {
         var ob:Object = {"id":_id};
         switch(_id)
         {
            case "none":
               ob.name = "无";
               ob.desc = "未加载模组";
               ob.expmod = 1;
               break;
            case "sky9":
               ob.name = "Sky9";
               ob.desc = "超级物理引擎！";
               ob.expmod = 1;
               break;
            case "clips":
               ob.name = "Pack Mule";
               ob.desc = "无限备用弹药";
               ob.expmod = 0.4;
               break;
            case "ammo":
               ob.name = "Wizardry";
               ob.desc = "神奇的无限火力";
               ob.expmod = 0.2;
               break;
            case "party":
               ob.name = "Fiesta";
               ob.desc = "每次复活随机切换武器";
               ob.expmod = 0.7;
               break;
            case "bodypop":
               ob.name = "Tin Man";
               ob.desc = "身体部位使用胶水连接";
               ob.expmod = 1;
         }
         if(ob.expmod == 1)
         {
            ob.exp = "";
         }
         else
         {
            ob.exp = "-" + (100 - ob.expmod * 100) + "% 经验";
         }
         return ob;
      }
      
      public static function getGameMode(_id:String) : Object
      {
         var ob:Object = {"id":_id};
         ob.sprite = _id;
         switch(_id)
         {
            case "dm":
               ob.name = "死亡竞赛";
               ob.desc = "击杀敌人获得分数";
               ob.scoretype = "击杀数";
               ob.startscore = 10;
               ob.scorelist = [5,10,15,25,50];
               ob.teams = false;
               break;
            case "tdm":
               ob.name = "团队死亡竞赛";
               ob.desc = "击杀敌人获得分数";
               ob.scoretype = "击杀数";
               ob.startscore = 25;
               ob.scorelist = [10,15,25,50,100];
               ob.teams = true;
               break;
            case "elim":
               ob.name = "歼灭模式";
               ob.desc = "杀死所有敌人成为幸存者";
               ob.scoretype = "生命数";
               ob.startscore = 5;
               ob.scorelist = [3,5,10,15,25];
               ob.teams = false;
               break;
            case "telim":
               ob.name = "团队歼灭模式";
               ob.desc = "杀死所有敌人成为幸存小队";
               ob.scoretype = "生命数";
               ob.startscore = 5;
               ob.scorelist = [3,5,10,15,25];
               ob.teams = true;
               break;
            case "ctf":
               ob.name = "夺旗模式";
               ob.desc = "夺取敌人的旗帜";
               ob.scoretype = "旗帜数";
               ob.startscore = 3;
               ob.scorelist = [3,5,7,10,15];
               ob.teams = true;
               break;
            case "dom":
               ob.name = "统治战场";
               ob.desc = "占领并保护区域以获取分数";
               ob.scoretype = "得分";
               ob.startscore = 50;
               ob.scorelist = [50,75,100,150,200];
               ob.teams = true;
               break;
            case "one":
               ob.name = "主宰模式";
               ob.desc = "主宰与一整只小队之间的战斗";
               ob.scoretype = "击杀数";
               ob.startscore = 10;
               ob.scorelist = [5,10,25,50,100];
               ob.teams = false;
               break;
            case "zom":
               ob.name = "突变模式";
               ob.desc = "在尸潮中生存，被僵尸杀死后会变成僵尸";
               ob.scoretype = "生命数";
               ob.startscore = 10;
               ob.scorelist = [5,10,25,50,100];
               ob.teams = false;
               break;
            case "gg":
               ob.name = "枪战游戏";
               ob.desc = "击杀以升级你的武器";
               ob.scoretype = "击杀数";
               ob.startscore = 15;
               ob.scorelist = [10,15,25,50,75];
               ob.teams = false;
               break;
            case "tgg":
               ob.name = "团队枪战游戏";
               ob.desc = "击杀以升级小队的武器";
               ob.scoretype = "击杀数";
               ob.startscore = 25;
               ob.scorelist = [10,15,25,50,75];
               ob.teams = true;
         }
         return ob;
      }
      
      public static function getGunGameWeapon(_score:int) : String
      {
         var ar:Array = [];
         switch(MatchSettings.useExtra.gungame)
         {
            case "rocket":
               ar.push("$Desert Eagle");
               ar.push("Flak Cannon");
               ar.push("Flame Thrower");
               ar.push("Laser Cutter");
               ar.push("MK32");
               ar.push("GL06");
               ar.push("SMAWG");
               ar.push("Panzer");
               ar.push("M202");
               ar.push("Betsy");
               ar.push("$Flak Cannon");
               ar.push("$Flame Thrower");
               ar.push("$Laser Cutter");
               ar.push("$MK32");
               ar.push("$GL06");
               ar.push("$SMAWG");
               ar.push("$Panzer");
               ar.push("$M202");
               ar.push("$Betsy");
               ar.push("$Axe");
               break;
            case "reverse":
               ar.push("$Shuriken");
               ar.push("$Betsy");
               ar.push("$M202");
               ar.push("$MK32");
               ar.push("$Vulcan");
               ar.push("$SAW");
               ar.push("$FAL OSW");
               ar.push("$ARX 160");
               ar.push("$L115");
               ar.push("$Lynx");
               ar.push("$DSR1");
               ar.push("$Rail Gun");
               ar.push("$Acid Hound");
               ar.push("$Freeze Ray");
               ar.push("$TAC 12");
               ar.push("$MTS 255");
               ar.push("$Sawed-Off");
               ar.push("$Judge");
               ar.push("$P90");
               ar.push("$UMP 45");
               ar.push("$Desert Eagle");
               ar.push("$Crossbow");
               ar.push("$Katana");
               ar.push("$Stun Baton");
               ar.push("$Knife");
               break;
            default:
               switch(MatchSettings.useScore)
               {
                  case 10:
                     ar.push("P99");
                     ar.push("MTAR");
                     ar.push("AK12");
                     ar.push("Uzi");
                     ar.push("MK14");
                     ar.push("DB12");
                     ar.push("Vulcan");
                     ar.push("Acid Hound");
                     ar.push("DSR1");
                     ar.push("M202");
                     break;
                  case 15:
                     ar.push("P99");
                     ar.push("MTAR");
                     ar.push("AK12");
                     ar.push("Sawed-Off");
                     ar.push("Uzi");
                     ar.push("MK14");
                     ar.push("DB12");
                     ar.push("XMG");
                     ar.push("Vulcan");
                     ar.push("Freeze Ray");
                     ar.push("Acid Hound");
                     ar.push("DSR1");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("Rail Gun");
                     break;
                  case 25:
                     ar.push("Crossbow");
                     ar.push("Desert Eagle");
                     ar.push("MTAR");
                     ar.push("P90");
                     ar.push("AK12");
                     ar.push("FAL OSW");
                     ar.push("Sawed-Off");
                     ar.push("Uzi");
                     ar.push("FMG9");
                     ar.push("L115");
                     ar.push("MK14");
                     ar.push("MTS 255");
                     ar.push("DB12");
                     ar.push("USAS12");
                     ar.push("HMG50");
                     ar.push("XMG");
                     ar.push("Vulcan");
                     ar.push("Panzer");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("Freeze Ray");
                     ar.push("Acid Hound");
                     ar.push("Pulse Rifle");
                     ar.push("DSR1");
                     ar.push("Rail Gun");
                     break;
                  case 50:
                     ar.push("TAC 45");
                     ar.push("Five Seven");
                     ar.push("P99");
                     ar.push("Crossbow");
                     ar.push("Desert Eagle");
                     ar.push("Bizon");
                     ar.push("Vector");
                     ar.push("UMP 45");
                     ar.push("MTAR");
                     ar.push("P90");
                     ar.push("Honey Badger");
                     ar.push("XM8A1");
                     ar.push("AK12");
                     ar.push("FAL OSW");
                     ar.push("ARX 160");
                     ar.push("BM9");
                     ar.push("Judge");
                     ar.push("Sawed-Off");
                     ar.push("Uzi");
                     ar.push("FMG9");
                     ar.push("Intervention");
                     ar.push("Lynx");
                     ar.push("L115");
                     ar.push("MK14");
                     ar.push("G36R");
                     ar.push("R870");
                     ar.push("TAC 12");
                     ar.push("MTS 255");
                     ar.push("DB12");
                     ar.push("USAS12");
                     ar.push("MK48");
                     ar.push("SAW");
                     ar.push("HMG50");
                     ar.push("XMG");
                     ar.push("Vulcan");
                     ar.push("SMAWG");
                     ar.push("MK32");
                     ar.push("Panzer");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("Tesla");
                     ar.push("Flame Thrower");
                     ar.push("Flak Cannon");
                     ar.push("Freeze Ray");
                     ar.push("Acid Hound");
                     ar.push("Ion Cannon");
                     ar.push("Laser Cutter");
                     ar.push("Pulse Rifle");
                     ar.push("DSR1");
                     ar.push("Rail Gun");
                     break;
                  case 75:
                     ar.push("TAC 45");
                     ar.push("Five Seven");
                     ar.push("P99");
                     ar.push("Crossbow");
                     ar.push("Desert Eagle");
                     ar.push("$P99");
                     ar.push("$Desert Eagle");
                     ar.push("Bizon");
                     ar.push("Vector");
                     ar.push("UMP 45");
                     ar.push("MTAR");
                     ar.push("P90");
                     ar.push("$Bizon");
                     ar.push("$UMP 45");
                     ar.push("Honey Badger");
                     ar.push("XM8A1");
                     ar.push("AK12");
                     ar.push("FAL OSW");
                     ar.push("ARX 160");
                     ar.push("$XM8A1");
                     ar.push("$AK12");
                     ar.push("BM9");
                     ar.push("Judge");
                     ar.push("Sawed-Off");
                     ar.push("Uzi");
                     ar.push("FMG9");
                     ar.push("$Judge");
                     ar.push("$Sawed-Off");
                     ar.push("Intervention");
                     ar.push("Lynx");
                     ar.push("L115");
                     ar.push("MK14");
                     ar.push("G36R");
                     ar.push("$Lynx");
                     ar.push("$L115");
                     ar.push("R870");
                     ar.push("TAC 12");
                     ar.push("MTS 255");
                     ar.push("DB12");
                     ar.push("USAS12");
                     ar.push("$R870");
                     ar.push("$TAC 12");
                     ar.push("MK48");
                     ar.push("SAW");
                     ar.push("HMG50");
                     ar.push("XMG");
                     ar.push("Vulcan");
                     ar.push("$SAW");
                     ar.push("$HMG50");
                     ar.push("SMAWG");
                     ar.push("MK32");
                     ar.push("Panzer");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("$MK32");
                     ar.push("$M202");
                     ar.push("Tesla");
                     ar.push("Flame Thrower");
                     ar.push("Flak Cannon");
                     ar.push("Freeze Ray");
                     ar.push("Acid Hound");
                     ar.push("$Flame Thrower");
                     ar.push("$Freeze Ray");
                     ar.push("Ion Cannon");
                     ar.push("Laser Cutter");
                     ar.push("Pulse Rifle");
                     ar.push("DSR1");
                     ar.push("Rail Gun");
                     ar.push("$Ion Cannon");
                     ar.push("$Pulse Rifle");
                     ar.push("Katana");
                     ar.push("Stun Baton");
                     ar.push("Club");
                     ar.push("Axe");
                     ar.push("Knife");
               }
         }
         if(_score >= ar.length)
         {
            _score = ar.length - 1;
         }
         if(_score < 0)
         {
            _score = 0;
         }
         return ar[_score];
      }
      
      public static function getLevelReq(curStage:int, diff:int) : int
      {
         var lvl:int = 0;
         switch(diff)
         {
            case 0:
               lvl = 0;
               break;
            case 1:
               lvl = Math.ceil((curStage + 1) * 0.3);
               break;
            case 2:
               lvl = Math.ceil((curStage + 1) * 0.3) + 10;
               break;
            case 3:
               lvl = maxLvl;
         }
         return lvl;
      }
   }
}

