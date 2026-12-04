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
               ob.desc = "未选择国防部。";
               ob.expmod = 1;
               break;
            case "sky9":
               ob.name = "Sky9";
               ob.desc = "超级物理学！";
               ob.expmod = 1;
               break;
            case "clips":
               ob.name = "驮骡";
               ob.desc = "无限弹药。";
               ob.expmod = 0.4;
               break;
            case "ammo":
               ob.name = "巫师";
               ob.desc = "神奇的无限弹药。";
               ob.expmod = 0.2;
               break;
            case "party":
               ob.name = "嘉年华";
               ob.desc = "随机武器，随机生成。";
               ob.expmod = 0.7;
               break;
            case "bodypop":
               ob.name = "铁人";
               ob.desc = "接头用胶水固定。";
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
               ob.desc = "杀敌得分。";
               ob.分数 = "杀敌数";
               ob.startscore = 10;
               ob.scorelist = [5,10,15,25,50];
               ob.teams = false;
               break;
            case "tdm":
               ob.name = "队伍死亡竞赛";
               ob.desc = "杀敌得分。";
               ob.分数 = "杀敌数";
               ob.startscore = 25;
               ob.scorelist = [10,15,25,50,100];
               ob.teams = true;
               break;
            case "elim":
               ob.name = "淘汰";
               ob.desc = "杀死所有敌人，成为幸存者。";
               ob.分数 = "生存";
               ob.startscore = 5;
               ob.scorelist = [3,5,10,15,25];
               ob.teams = false;
               break;
            case "telim":
               ob.name = "团队淘汰";
               ob.desc = "杀掉敌人，成为幸存的队伍。";
               ob.分数 = "生存";
               ob.startscore = 5;
               ob.scorelist = [3,5,10,15,25];
               ob.teams = true;
               break;
            case "ctf":
               ob.name = "夺旗";
               ob.desc = "夺取敌人的旗帜。";
               ob.分数 = "旗帜";
               ob.startscore = 3;
               ob.scorelist = [3,5,7,10,15];
               ob.teams = true;
               break;
            case "dom":
               ob.name = "占领";
               ob.desc = "获得并保持区域以获得点数。";
               ob.分数 = "分数";
               ob.startscore = 50;
               ob.scorelist = [50,75,100,150,200];
               ob.teams = true;
               break;
            case "one":
               ob.name = "孤军奋战";
               ob.desc = "一个团队去杀一个人。";
               ob.分数 = "杀敌数";
               ob.startscore = 10;
               ob.scorelist = [5,10,25,50,100];
               ob.teams = false;
               break;
            case "zom":
               ob.name = "爆发";
               ob.desc = "生存僵尸。杀死一个，生成一个。";
               ob.分数 = "生存";
               ob.startscore = 10;
               ob.scorelist = [5,10,25,50,100];
               ob.teams = false;
               break;
            case "gg":
               ob.name = "枪战";
               ob.desc = "杀戮并升级你的武器。";
               ob.分数 = "杀敌数";
               ob.startscore = 15;
               ob.scorelist = [10,15,25,50,75];
               ob.teams = false;
               break;
            case "tgg":
               ob.name = "团队枪战";
               ob.desc = "杀戮并升级你的团队武器。";
               ob.分数 = "杀敌数";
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
               ar.push("$沙漠之鹰");
               ar.push("高射炮");
               ar.push("火焰喷射枪");
               ar.push("激光切割枪");
               ar.push("MK32");
               ar.push("GL06");
               ar.push("SMAWG");
               ar.push("标枪导弹");
               ar.push("M202");
               ar.push("贝西");
               ar.push("$高射炮");
               ar.push("$火焰喷射枪");
               ar.push("$激光切割枪");
               ar.push("$MK32");
               ar.push("$GL06");
               ar.push("$SMAWG");
               ar.push("$标枪导弹");
               ar.push("$M202");
               ar.push("$贝西");
               ar.push("$战斧");
               break;
            case "reverse":
               ar.push("$手里剑");
               ar.push("$贝西");
               ar.push("$M202");
               ar.push("$MK32");
               ar.push("$M134转轮机枪");
               ar.push("$SAW");
               ar.push("$FAL OSW");
               ar.push("$ARX 160");
               ar.push("$L115");
               ar.push("$山猫");
               ar.push("$DSR1");
               ar.push("$轨道炮");
               ar.push("$腐蚀枪");
               ar.push("$冻结射线枪");
               ar.push("$TAC 12");
               ar.push("$MTS 255");
               ar.push("$Sawed-Off");
               ar.push("$Judge");
               ar.push("$P90");
               ar.push("$UMP 45");
               ar.push("$沙漠之鹰");
               ar.push("$弩");
               ar.push("$武士刀");
               ar.push("$光剑");
               ar.push("$小刀");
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
                     ar.push("M134转轮机枪");
                     ar.push("腐蚀枪");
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
                     ar.push("M134转轮机枪");
                     ar.push("冻结射线枪");
                     ar.push("腐蚀枪");
                     ar.push("DSR1");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("轨道炮");
                     break;
                  case 25:
                     ar.push("弩");
                     ar.push("沙漠之鹰");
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
                     ar.push("M134转轮机枪");
                     ar.push("标枪导弹");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("冻结射线枪");
                     ar.push("腐蚀枪");
                     ar.push("脉冲步枪");
                     ar.push("DSR1");
                     ar.push("轨道炮");
                     break;
                  case 50:
                     ar.push("TAC 45");
                     ar.push("五七手枪");
                     ar.push("P99");
                     ar.push("弩");
                     ar.push("沙漠之鹰");
                     ar.push("野牛冲锋枪");
                     ar.push("Vector");
                     ar.push("UMP 45");
                     ar.push("MTAR");
                     ar.push("P90");
                     ar.push("蜜獾突击步枪");
                     ar.push("XM8A1");
                     ar.push("AK12");
                     ar.push("FAL OSW");
                     ar.push("ARX 160");
                     ar.push("BM9");
                     ar.push("Judge");
                     ar.push("Sawed-Off");
                     ar.push("Uzi");
                     ar.push("FMG9");
                     ar.push("狙击枪");
                     ar.push("山猫");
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
                     ar.push("M134转轮机枪");
                     ar.push("SMAWG");
                     ar.push("MK32");
                     ar.push("标枪导弹");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("特斯拉步枪");
                     ar.push("火焰喷射枪");
                     ar.push("高射炮");
                     ar.push("冻结射线枪");
                     ar.push("腐蚀枪");
                     ar.push("离子加农炮");
                     ar.push("激光切割枪");
                     ar.push("脉冲步枪");
                     ar.push("DSR1");
                     ar.push("轨道炮");
                     break;
                  case 75:
                     ar.push("TAC 45");
                     ar.push("五七手枪");
                     ar.push("P99");
                     ar.push("弩");
                     ar.push("沙漠之鹰");
                     ar.push("$P99");
                     ar.push("$沙漠之鹰");
                     ar.push("野牛冲锋枪");
                     ar.push("Vector");
                     ar.push("UMP 45");
                     ar.push("MTAR");
                     ar.push("P90");
                     ar.push("$野牛冲锋枪");
                     ar.push("$UMP 45");
                     ar.push("蜜獾突击步枪");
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
                     ar.push("狙击枪");
                     ar.push("山猫");
                     ar.push("L115");
                     ar.push("MK14");
                     ar.push("G36R");
                     ar.push("$山猫");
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
                     ar.push("M134转轮机枪");
                     ar.push("$SAW");
                     ar.push("$HMG50");
                     ar.push("SMAWG");
                     ar.push("MK32");
                     ar.push("标枪导弹");
                     ar.push("GL06");
                     ar.push("M202");
                     ar.push("$MK32");
                     ar.push("$M202");
                     ar.push("特斯拉步枪");
                     ar.push("火焰喷射枪");
                     ar.push("高射炮");
                     ar.push("冻结射线枪");
                     ar.push("腐蚀枪");
                     ar.push("$火焰喷射枪");
                     ar.push("$冻结射线枪");
                     ar.push("离子加农炮");
                     ar.push("激光切割枪");
                     ar.push("脉冲步枪");
                     ar.push("DSR1");
                     ar.push("轨道炮");
                     ar.push("$离子加农炮");
                     ar.push("$脉冲步枪");
                     ar.push("武士刀");
                     ar.push("光剑");
                     ar.push("警棍");
                     ar.push("战斧");
                     ar.push("小刀");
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

