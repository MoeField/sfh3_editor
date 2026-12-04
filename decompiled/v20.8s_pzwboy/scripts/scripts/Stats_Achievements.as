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
               ob.name = "这就完了?";
               ob.desc = "通关游戏主线。";
               break;
            case "challenges":
               ob.name = "战火英雄";
               ob.desc = "完成所有支线任务。";
               break;
            case "levelmax":
               ob.name = "至高境界";
               ob.desc = "任一英雄达到 30 级。";
               break;
            case "hard":
               ob.name = "不畏困难";
               ob.desc = "完成全关卡困难模式。";
               break;
            case "insane":
               ob.name = "战魔英雄";
               ob.desc = "完成全关卡疯魔模式。";
               break;
            case "upgrade":
               ob.name = "坚甲利兵";
               ob.desc = "将一件武器升级至五星品质。";
               break;
            case "buy":
               ob.name = "挥金如土";
               ob.desc = "消费 $750,000";
               ob.max = 750000;
               ob.progress = "已消费 $@";
               break;
            case "sell":
               ob.name = "企业大家";
               ob.desc = "卖出的物品总价值达到 $100,000";
               ob.max = 100000;
               ob.progress = "已卖出 $@";
               break;
            case "enemies":
               ob.name = "一群垃圾";
               ob.desc = "消灭 500 名敌军。";
               ob.max = 500;
               ob.progress = "已消灭 @ 名";
               break;
            case "eng":
               ob.name = "炮塔大师";
               ob.desc = "使用工程兵的炮塔消灭 150 名敌军。";
               ob.max = 150;
               ob.progress = "已消灭 @ 名";
               break;
            case "mer":
               ob.name = "以强凌弱";
               ob.desc = "使用雇佣兵的连杀能力击杀 200 名敌军。";
               ob.max = 200;
               ob.progress = "已消灭 @ 名";
               break;
            case "gun":
               ob.name = "全速移动";
               ob.desc = "激活枪手的连杀能力 75 次。";
               ob.max = 75;
               ob.progress = "已激活 @ 次";
               break;
            case "sni":
               ob.name = "砰, 爆头!";
               ob.desc = "使用狙击手爆头击杀 175 次。";
               ob.max = 175;
               ob.progress = "已爆头击杀 @ 次";
               break;
            case "jug":
               ob.name = "钢铁之心";
               ob.desc = "使用重甲兵遭受总共 100,000 点伤害。";
               ob.max = 100000;
               ob.progress = "@ 点伤害";
               break;
            case "eli":
               ob.name = "元素大师";
               ob.desc = "使用精英兵消灭 250 名受状态影响的敌军。";
               ob.max = 250;
               ob.progress = "已消灭 @ 名";
               break;
            case "med":
               ob.name = "真是好险";
               ob.desc = "激活医疗兵的连杀能力 75 次。";
               ob.max = 75;
               ob.progress = "已激活 @ 次";
               break;
            case "nin":
               ob.name = "刺客信条";
               ob.desc = "使用忍者消灭 175 名不知不觉的敌军。";
               ob.max = 175;
               ob.progress = "已消灭 @ 名";
               break;
            case "classes":
               ob.name = "无所不能";
               ob.desc = "解锁全部兵种。";
               ob.max = 8;
               ob.progress = "已解锁 @ 个兵种";
               ob.useMax = true;
               break;
            case "secret1":
               ob.name = "小心啊啊!";
               ob.desc = "找到一名未来士兵!";
               ob.unlock = "铁皮人";
               break;
            case "secret2":
               ob.name = "终结之赞!";
               ob.desc = "与未来士兵击个掌!";
               ob.unlock = "巫术";
               break;
            case "secret3":
               ob.name = "临阵脱逃!";
               ob.desc = "解冻未来士兵!";
               ob.unlock = "狂欢";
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
         trace("成就达成",gotAch.name);
         ach.icon.gotoAndStop(gotAch.sprite);
         ach.txt_name.text = gotAch.name;
         ach.txt_desc.text = gotAch.desc;
         ach.txt_unlock.text = gotAch.unlock ? gotAch.unlock + "模组已解锁!" : "";
         ach.gotoAndPlay(2);
      }
      
      internal function frame1() : *
      {
         stop();
      }
   }
}

