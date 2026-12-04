package
{
   import flash.display.MovieClip;
   
   public class MatchSettings
   {
      
      public static var qmMap:String;
      
      public static var qmMode:String;
      
      public static var qmScore:uint;
      
      public static var qmMod:String;
      
      public static var qmTeams:Boolean;
      
      public static var qmDiff:int;
      
      public static var qmEnemies:int;
      
      public static var qmAiBots:Boolean;
      
      public static var qmLevel:int;
      
      public static var qmSquadCodeBots:Array;
      
      public static var preCutSong:*;
      
      public static var preCutFrames:Array;
      
      public static var postCutSong:*;
      
      public static var postCutFrames:Array;
      
      public static var useMap:Object;
      
      public static var useMode:String;
      
      public static var useClassOnly:String;
      
      public static var useScore:uint;
      
      public static var useMod:String;
      
      public static var useBots:Array;
      
      public static var useTeams:Boolean;
      
      public static var useExtra:Object;
      
      public static var useFlag:String;
      
      public static var useSong:*;
      
      public static var matchType:int;
      
      public static var heroNames:Array;
      
      public static var evilNames:Array;
      
      private var game:Game;
      
      private var initiated:Boolean;
      
      private var team0:Array;
      
      public var team1:Array;
      
      public var team2:Array;
      
      public var team1score:int;
      
      public var team2score:int;
      
      private var fc:uint = 0;
      
      public function MatchSettings(_game:Game)
      {
         super();
         this.game = _game;
      }
      
      public static function Init() : void
      {
         heroNames = [];
         heroNames.push("罗德里格斯","沃尔科夫","卡夫卡","汤普森","贾巴尔","梅内德斯","门多萨","史密斯","斯迈思","菲斯克","阿萨德","列博维茨","征","列车","张","燕埠","图卢兹","普希金","石榴","笼","瓦斯克斯","基德","阿利斯泰尔","绯红","布拉科维奇","公牛","华莱士","凯恩","野牛","布莱尔","初","狂暴","猎鹰","奥里玛","佩恩","约翰逊","德莱昂","三叶草","达阵","西尔弗伯格","雷德菲尔德","纷争","雷诺","博斯科诺维奇","杰伊","孔","戈多","埃奇沃思","埃弗雷特","达菲伦泽","伦巴第","麦克劳德","长","西","加勒特","霍华德","弗里曼","黑格","三岛","本田","雅加米","加戈","大师","肯尼迪","寮","法","莱顿","勒恰克","科恩","雨衣","菲尼克斯","马斯顿","英里","斯宾塞","贝里克","托拜厄斯","芬克","布鲁思","辛普森","宫本","赖特","飞利浦","皮特","芝加哥","佳格");
         evilNames = [];
         evilNames.push("奎克帕因","游侠","MC斯瓦格","拉克森将军","列兵 耶尔","罗克沙尔","绵","波塞冬","越南军医","斯莱奇中士","泡菜","伊丹01","特拉克斯","沙佩科","米尔","拉布拉克斯多尔","贝多姆","数学电子","大师鱼","果汁","圣达洛37","乔乔","岩石","黑暗法师","雅各布");
         evilNames.push("贝尔","戈尔戈莫特","富翁","阿斯万森","基布斯梅尔101","投刃","凯尔特海盗","守车","旺布尔","精英突击队","达科将军","诺布","模糊阴影","千禧","高卢","黑色123456789");
         evilNames.push("凯罗什","普温船长","猫","果汁","泽塔普里姆","铂M123","穆昆上校","四十");
         evilNames.push("J.A. 普鲁弗洛克","T. 兰尼斯特","P. 北","S. 克劳斯","M. 科利昂","C.F. 凯恩","列兵 派尔","T. 斯塔克","E. 巴赫曼","G.R.R. 马丁","小淘气","列兵 惠特曼","W. 白色","A. 里普堡","E.S. 布洛菲尔德");
         evilNames.push("圣人","摩德","加伦","披威","微小","布拉沃河","约翰逊","矩阵","嘲笑","波莉","甜甜圈","毁灭");
         evilNames.push("大师之怒","水螅","声波巨人");
         qmMap = Stats_Maps.mapOrder[0];
         qmMode = "tdm";
         qmTeams = true;
         qmScore = 10;
         qmMod = "none";
         qmDiff = 3;
         qmEnemies = 5;
         qmAiBots = true;
      }
      
      public static function setupMatch() : void
      {
         var i:int = 0;
         var mission:Stats_Missions = null;
         var unit:UnitInfo = null;
         var lvl:int = 0;
         useExtra = {};
         useFlag = "flag";
         useSong = null;
         for(i = 0; i < SD.squad.length; i++)
         {
            if(SD.squad[i] >= 0)
            {
               SD.heroes[SD.squad[i]].extra = {};
            }
         }
         SD.soloTired = 1;
         switch(matchType)
         {
            case 0:
               mission = Stats_Missions.itemAr[SD.curStage];
               useMap = Stats_Maps.getMap(mission.map);
               useMode = mission.mode;
               useScore = mission.score;
               useMod = "";
               useTeams = Stats_Misc.getGameMode(useMode).teams;
               if(mission.song)
               {
                  useSong = mission.song;
               }
               if(mission.extra)
               {
                  useExtra = mission.extra;
               }
               for(i = 0; i < SD.squad.length; i++)
               {
                  if(SD.squad[i] == -1)
                  {
                     SD.soloTired += 0.2;
                  }
               }
               trace("Tired Unbonus",SD.soloTired);
               useBots = [];
               for(i = 0; i < SD.squad.length; i++)
               {
                  if(SD.squad[i] >= 0)
                  {
                     unit = SD.heroes[SD.squad[i]];
                     if(useTeams)
                     {
                        unit.team = 1;
                     }
                     else
                     {
                        unit.team = 0;
                     }
                     if(mission.squadExtra)
                     {
                        unit.extra = mission.squadExtra;
                     }
                     useBots.push(unit);
                  }
               }
               if(mission.units)
               {
                  for(i = 0; i < mission.units.length; i++)
                  {
                     lvl = UT.clamp(Math.round(Stats_Misc.getLevelReq(SD.curStage,SD.curDiff) * UT.rand(0.8,1.2)),1,Stats_Misc.maxLvl + 5);
                     if(mission.extra.raiseLvl)
                     {
                        lvl += mission.extra.raiseLvl;
                     }
                     if(mission.units[i].extra.raiseLvl)
                     {
                        lvl += mission.units[i].extra.raiseLvl;
                     }
                     mission.units[i].setupLevelStats(lvl);
                     if(useTeams)
                     {
                        mission.units[i].team = 2;
                     }
                     else
                     {
                        mission.units[i].team = 0;
                     }
                     if(mission.units[i].extra.team != undefined)
                     {
                        mission.units[i].team = mission.units[i].extra.team;
                     }
                     useBots.push(mission.units[i]);
                  }
               }
               else
               {
                  for(i = 0; i < mission.team2; i++)
                  {
                     unit = Stats_Classes.newHero(UT.randEl(Stats_Classes.classesBasic),"enemy");
                     lvl = UT.clamp(Math.round(Stats_Misc.getLevelReq(SD.curStage,SD.curDiff) * UT.rand(0.8,1.2)),1,Stats_Misc.maxLvl + 5);
                     if(mission.extra.raiseLvl)
                     {
                        lvl += mission.extra.raiseLvl;
                     }
                     unit.setupLevelStats(lvl);
                     if(useTeams)
                     {
                        unit.team = 2;
                     }
                     else
                     {
                        unit.team = 0;
                     }
                     useBots.push(unit);
                  }
               }
               break;
            case 2:
               mission = Stats_Missions.daily;
               useMap = Stats_Maps.getMap(mission.map);
               useMode = mission.mode;
               useScore = mission.score;
               useMod = "";
               useTeams = Stats_Misc.getGameMode(useMode).teams;
               useBots = [];
               for(i = 0; i < SD.squad.length; i++)
               {
                  if(SD.squad[i] >= 0)
                  {
                     unit = SD.heroes[SD.squad[i]];
                     if(useTeams)
                     {
                        unit.team = 1;
                     }
                     else
                     {
                        unit.team = 0;
                     }
                     useBots.push(unit);
                  }
               }
               for(i = 0; i < mission.team2; i++)
               {
                  unit = Stats_Classes.newHero(Stats_Classes.itemAr[UT.randEl(SD.bpClasses)].id,"enemy");
                  lvl = UT.clamp(Math.round(Stats_Misc.getLevelReq(SD.curStage,SD.curDiff) + UT.rand(1,2)),1,Stats_Misc.maxLvl + 5);
                  unit.setupLevelStats(lvl);
                  if(useTeams)
                  {
                     unit.team = 2;
                  }
                  else
                  {
                     unit.team = 0;
                  }
                  useBots.push(unit);
               }
               break;
            case 1:
               useMap = Stats_Maps.getMap(qmMap);
               useMode = qmMode;
               useScore = qmScore;
               useMod = qmMod;
               useTeams = qmTeams;
               useBots = [];
               for(i = 0; i < SD.squad.length; i++)
               {
                  if(SD.squad[i] >= 0)
                  {
                     unit = SD.heroes[SD.squad[i]];
                     if(useTeams)
                     {
                        unit.team = 1;
                     }
                     else
                     {
                        unit.team = 0;
                     }
                     useBots.push(unit);
                  }
               }
               if(qmAiBots)
               {
                  for(i = 0; i < qmEnemies; i++)
                  {
                     unit = Stats_Classes.newHero(UT.randEl(Stats_Classes.classesAll),"enemy");
                     lvl = UT.clamp(qmLevel * UT.rand(0.8,1.2),1,Stats_Misc.maxLvl + 5);
                     unit.setupLevelStats(lvl);
                     if(useTeams)
                     {
                        unit.team = 2;
                     }
                     else
                     {
                        unit.team = 0;
                     }
                     useBots.push(unit);
                  }
               }
               else
               {
                  for(i = 0; i < qmSquadCodeBots.length; i++)
                  {
                     unit = qmSquadCodeBots[i];
                     unit.name = "EnemySquad " + (i + 1);
                     if(useTeams)
                     {
                        unit.team = 2;
                     }
                     else
                     {
                        unit.team = 0;
                     }
                     useBots.push(unit);
                  }
                  AGI.submitQuest("custom");
               }
         }
      }
      
      public function Init() : void
      {
         var i:uint = 0;
         this.initiated = true;
         if(!MatchSettings.useTeams)
         {
            this.team0 = this.game.units.concat();
            this.game.hud.setScoreBar(this.game.player.team,this.game.player.pscore,this.game.units[1].team,this.game.units[1].pscore);
         }
         else
         {
            this.team1 = [];
            this.team2 = [];
            for(i = 0; i < this.game.units.length; i++)
            {
               this["team" + this.game.units[i].team].push(this.game.units[i]);
            }
            this.game.hud.setScoreBar(1,0,2,0);
         }
         this.updateScores();
      }
      
      public function EnterFrame() : void
      {
         var i:uint = 0;
         ++this.fc;
         if(MatchSettings.useMode == "dom" && this.fc % (30 * 3) == 0)
         {
            for(i = 0; i < this.game.arena.holdpoints.length; i++)
            {
               if(this.game.arena.holdpoints[i].curTeam)
               {
                  ++this.game.arena.holdpoints[i].unitCaptured.pscore;
               }
            }
            this.updateScores();
         }
      }
      
      public function updateTeams() : void
      {
         var i:uint = 0;
         var _team1:Array = [];
         var _team2:Array = [];
         for(i = 0; i < this.team1.length; i++)
         {
            if(this.team1[i].team == 1)
            {
               _team1.push(this.team1[i]);
            }
            else if(this.team1[i].team == 2)
            {
               _team2.push(this.team1[i]);
            }
         }
         for(i = 0; i < this.team2.length; i++)
         {
            if(this.team2[i].team == 1)
            {
               _team1.push(this.team2[i]);
            }
            else if(this.team2[i].team == 2)
            {
               _team2.push(this.team2[i]);
            }
         }
         this.team1 = _team1;
         this.team2 = _team2;
      }
      
      public function updateScores() : void
      {
         var i:uint = 0;
         if(!this.initiated)
         {
            return;
         }
         var bestScore:* = null;
         switch(useMode)
         {
            case "dm":
            case "gg":
            case "zom":
            case "one":
               for(i = 0; i < this.team0.length; i++)
               {
                  if(!this.team0[i].human && (!bestScore || this.team0[i].pscore > bestScore.pscore))
                  {
                     bestScore = this.team0[i];
                  }
                  if(this.team0[i].pscore >= useScore)
                  {
                     this.team0[i].pscore = useScore;
                     this.game.endGame(this.team0[i].human);
                  }
               }
               this.game.hud.setScoreBar(this.game.player.team,this.game.player.pscore,bestScore.team,bestScore.pscore);
               break;
            case "tdm":
            case "tgg":
            case "dom":
            case "ctf":
               this.team1.sortOn("pscore",Array.NUMERIC | Array.DESCENDING);
               this.team2.sortOn("pscore",Array.NUMERIC | Array.DESCENDING);
               this.team1score = 0;
               i = 0;
               while(i < this.team1.length)
               {
                  this.team1score += this.team1[i].pscore;
                  i++;
               }
               this.team2score = 0;
               i = 0;
               while(i < this.team2.length)
               {
                  this.team2score += this.team2[i].pscore;
                  i++;
               }
               if(this.team1score >= useScore)
               {
                  this.team1score = useScore;
                  this.game.endGame(true);
               }
               else if(this.team2score >= useScore)
               {
                  this.team2score = useScore;
                  this.game.endGame(false);
               }
               this.game.hud.setScoreBar(1,this.team1score,2,this.team2score);
         }
      }
      
      public function showScores(MC:MovieClip) : void
      {
         var i:uint = 0;
         var first:uint = 0;
         var second:uint = 0;
         var _y:Number = 0;
         MC.addChild(new ScoreBar(_y,null,"top"));
         if(!useTeams)
         {
            this.team0.sortOn("pscore",Array.NUMERIC | Array.DESCENDING);
            for(i = 0; i < this.team0.length; i++)
            {
               if(!this.team0[i].unitInfo.extra.noSpawn)
               {
                  MC.addChild(new ScoreBar(_y = _y + 20,this.team0[i]));
               }
            }
         }
         else
         {
            this.team1.sortOn("pscore",Array.NUMERIC | Array.DESCENDING);
            this.team2.sortOn("pscore",Array.NUMERIC | Array.DESCENDING);
            this.team1score = 0;
            i = 0;
            while(i < this.team1.length)
            {
               this.team1score += this.team1[i].pscore;
               i++;
            }
            this.team2score = 0;
            i = 0;
            while(i < this.team2.length)
            {
               this.team2score += this.team2[i].pscore;
               i++;
            }
            if(this.team1score > useScore)
            {
               this.team1score = useScore;
            }
            if(this.team2score > useScore)
            {
               this.team2score = useScore;
            }
            if(this.team1score >= this.team2score)
            {
               first = 1;
               second = 2;
            }
            else
            {
               first = 2;
               second = 1;
            }
            MC.addChild(new ScoreBar(_y = _y + 20,null,"team" + first + "_player",(first == 1 ? "蓝" : "橙") + " 队",this["team" + first + "score"]));
            for(i = 0; i < this["team" + first].length; i++)
            {
               if(!this["team" + first][i].unitInfo.extra.noSpawn)
               {
                  MC.addChild(new ScoreBar(_y = _y + 20,this["team" + first][i]));
               }
            }
            MC.addChild(new ScoreBar(_y = _y + 20,null,"team" + second + "_player",(second == 1 ? "蓝" : "橙") + " 队",this["team" + second + "score"]));
            for(i = 0; i < this["team" + second].length; i++)
            {
               if(!this["team" + second][i].unitInfo.extra.noSpawn)
               {
                  MC.addChild(new ScoreBar(_y = _y + 20,this["team" + second][i]));
               }
            }
         }
      }
   }
}

