package
{
   import flash.display.MovieClip;
   import flash.text.TextField;
   
   [Embed(source="/_assets/assets.swf", symbol="symbol3906")]
   public class Stats_Achievements extends MovieClip
   {
      
      public static var achOrder:Array;
      
      public static var ach:Stats_Achievements;
      
      public var icon:MovieClip;
      
      public var txt_desc:TextField;
      
      public var txt_name:TextField;
      
      public var txt_unlock:TextField;
      
      public function Stats_Achievements()
      {
         super();
         addFrameScript(0,this.frame1);
         stop();
         Stats_Achievements.ach = this;
      }
      
      public static function Init() : void
      {
         achOrder = [];
         achOrder.push("campaign","challenges","levelmax","hard","insane","upgrade");
         achOrder.push("buy","sell","enemies","eng","mer","gun","sni","jug","eli","med","nin","classes");
         achOrder.push("secret1","secret2","secret3");
      }
      
      public static function getAchievementNum(_num:*) : Object
      {
         return getAchievement(achOrder[_num]);
      }
      
      public static function getAchievement(_id:String) : Object
      {
         var ob:Object = {};
         ob.id = _id;
         ob.sprite = _id;
         switch(_id)
         {
            case "campaign":
               ob.name = "结束了？";
               ob.desc = "比赛失败。";
               break;
            case "challenges":
               ob.name = "击败力量英雄";
               ob.desc = "完成所有挑战。";
               break;
            case "levelmax":
               ob.name = "增强实力";
               ob.desc = "任何士兵达到30级。";
               break;
            case "hard":
               ob.name = "战斗英雄";
               ob.desc = "努力完成所有阶段。";
               break;
            case "insane":
               ob.name = "老兵";
               ob.desc = "完成所有阶段的疯狂任务。";
               break;
            case "upgrade":
               ob.name = "精良装备";
               ob.desc = "把武器升级到5星。";
               break;
            case "buy":
               ob.name = "大富豪";
               ob.desc = "花费750,000美元。";
               ob.max = 750000;
               ob.progress = "以花费@ 美元";
               break;
            case "sell":
               ob.name = "企业家";
               ob.desc = "出售价值100,000美元的物品。";
               ob.max = 100000;
               ob.progress = "以出售@ 美金";
               break;
            case "enemies":
               ob.name = "清除垃圾";
               ob.desc = "打败500个敌人。";
               ob.max = 500;
               ob.progress = "以打败了@ 个敌人";
               break;
            case "eng":
               ob.name = "炮塔大师";
               ob.desc = "使用工程师人物，用炮塔杀死150人。";
               ob.max = 150;
               ob.progress = "以击杀@ 人";
               break;
            case "mer":
               ob.name = "压倒性优势";
               ob.desc = "使用雇佣兵获得200个连环杀戮。";
               ob.max = 200;
               ob.progress = "以击杀@ 人";
               break;
            case "gun":
               ob.name = "激活";
               ob.desc = "激活75条必杀技。";
               ob.max = 75;
               ob.progress = "以激活@ 条";
               break;
            case "sni":
               ob.name = "砰，爆头！";
               ob.desc = "使用狙击手，爆头175个敌人。";
               ob.max = 175;
               ob.progress = "以击杀@ 人";
               break;
            case "jug":
               ob.name = "铁人";
               ob.desc = "使用剑圣受到100,000点伤害。";
               ob.max = 100000;
               ob.progress = "受到@ 伤害";
               break;
            case "eli":
               ob.name = "精英学家";
               ob.desc = "以精英身份杀死250个受折磨的敌人。";
               ob.max = 250;
               ob.progress = "以击杀@ 人";
               break;
            case "med":
               ob.name = "幸免于难";
               ob.desc = "以军医身份激活75个必杀技。";
               ob.max = 75;
               ob.progress = "以激活@ 条";
               break;
            case "nin":
               ob.name = "刺客";
               ob.desc = "以刺客身份杀死175个敌人。";
               ob.max = 175;
               ob.progress = "以击杀@ 人";
               break;
            case "classes":
               ob.name = "解锁";
               ob.desc = "解锁所有人物。";
               ob.max = 8;
               ob.progress = "以解锁@ 个";
               ob.useMax = true;
               break;
            case "secret1":
               ob.name = "小心！";
               ob.desc = "找到了一个未来士兵！";
               ob.unlock = "铁人";
               break;
            case "secret2":
               ob.name = "好样的！";
               ob.desc = "未来士兵！";
               ob.unlock = "巫师";
               break;
            case "secret3":
               ob.name = "临阵退缩！";
               ob.desc = "解冻未来的士兵！";
               ob.unlock = "嘉年华";
         }
         return ob;
      }
      
      private static function idToNum(_id:String) : uint
      {
         return achOrder.indexOf(_id);
      }
      
      public static function checkAchVariable(_ach:String, _addAmt:uint) : void
      {
         if(isNaN(SD.achOb[_ach]) || SD.achOb[_ach] == null)
         {
            SD.achOb[_ach] = 0;
         }
         SD.achOb[_ach] += _addAmt;
         if(SD.achOb[_ach] >= getAchievement(_ach).max)
         {
            setAchievement(_ach);
            if(getAchievement(_ach).useMax)
            {
               SD.achOb[_ach] == getAchievement(_ach).max;
            }
         }
      }
      
      public static function setAchievement(_id:*) : void
      {
         var num:uint = idToNum(_id);
         if(SD.achievements.indexOf(num) != -1)
         {
            return;
         }
         var gotAch:Object = getAchievement(_id);
         SD.achievements.push(num);
         SD.saveGame();
         trace("Got achievement",gotAch.name);
         ach.icon.gotoAndStop(gotAch.sprite);
         ach.txt_name.text = gotAch.name;
         ach.txt_desc.text = gotAch.desc;
         ach.txt_unlock.text = gotAch.unlock ? gotAch.unlock + " mod unlocked!" : "";
         ach.gotoAndPlay(2);
      }
      
      internal function frame1() : *
      {
         stop();
      }
   }
}

