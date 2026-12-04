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
               ob.name = "都结束了?";
               ob.desc = "通关此游戏";
               break;
            case "challenges":
               ob.name = "战火英雄";
               ob.desc = "完成所有挑战";
               break;
            case "levelmax":
               ob.name = "到顶了";
               ob.desc = "将任一英雄升至30级";
               break;
            case "hard":
               ob.name = "战场菁英";
               ob.desc = "完成所有困难难度的关卡";
               break;
            case "insane":
               ob.name = "久经沙场";
               ob.desc = "完成所有疯狂难度的关卡";
               break;
            case "upgrade":
               ob.name = "全副武装";
               ob.desc = "将任一武器强化至5星";
               break;
            case "buy":
               ob.name = "挥金如土";
               ob.desc = "花掉750,000金钱";
               ob.max = 750000;
               ob.progress = "$@ 已花费";
               break;
            case "sell":
               ob.name = "大企业家";
               ob.desc = "卖掉价值共计100,000金钱的物品";
               ob.max = 100000;
               ob.progress = "$@ 已出售";
               break;
            case "enemies":
               ob.name = "收拾垃圾";
               ob.desc = "击败500名敌人";
               ob.max = 500;
               ob.progress = "@ 已击杀";
               break;
            case "eng":
               ob.name = "炮台大师";
               ob.desc = "使用工程师时用炮台击败150名敌人";
               ob.max = 150;
               ob.progress = "@ 已击杀";
               break;
            case "mer":
               ob.name = "绝对优势";
               ob.desc = "使用雇佣兵时用技能击败200名敌人";
               ob.max = 200;
               ob.progress = "@ 已击杀";
               break;
            case "gun":
               ob.name = "连杀不止";
               ob.desc = "使用枪手时使用75次技能";
               ob.max = 75;
               ob.progress = "@ 已激活";
               break;
            case "sni":
               ob.name = "一枪爆头";
               ob.desc = "使用狙击手时爆头击杀175次";
               ob.max = 175;
               ob.progress = "@ 已击杀";
               break;
            case "jug":
               ob.name = "钢铁之躯";
               ob.desc = "使用主宰时承受100,000点伤害";
               ob.max = 100000;
               ob.progress = "@ 已承受";
               break;
            case "eli":
               ob.name = "元素学家";
               ob.desc = "使用精英时击败250个受异常状态影响的敌人";
               ob.max = 250;
               ob.progress = "@ 已击杀";
               break;
            case "med":
               ob.name = "紧急呼叫";
               ob.desc = "使用军医时使用75次技能";
               ob.max = 75;
               ob.progress = "@ 已激活";
               break;
            case "nin":
               ob.name = "刺客大师";
               ob.desc = "使用忍者时击败175个未警觉的敌人";
               ob.max = 175;
               ob.progress = "@ 已击杀";
               break;
            case "classes":
               ob.name = "求同存异";
               ob.desc = "解锁所有兵种";
               ob.max = 8;
               ob.progress = "@ 已解锁";
               ob.useMax = true;
               break;
            case "secret1":
               ob.name = "抬起头来";
               ob.desc = "发现一名未来战士!";
               ob.unlock = "Tin Man";
               break;
            case "secret2":
               ob.name = "为你点赞";
               ob.desc = "和未来战士击掌!";
               ob.unlock = "Wizardry";
               break;
            case "secret3":
               ob.name = "冰冻之足";
               ob.desc = "解冻未来战士!";
               ob.unlock = "Fiesta";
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
         trace("成就解锁！",gotAch.name);
         ach.icon.gotoAndStop(gotAch.sprite);
         ach.txt_name.text = gotAch.name;
         ach.txt_desc.text = gotAch.desc;
         ach.txt_unlock.text = gotAch.unlock ? gotAch.unlock + "MOD已解锁!" : "";
         ach.gotoAndPlay(2);
      }
      
      internal function frame1() : *
      {
         stop();
      }
   }
}

