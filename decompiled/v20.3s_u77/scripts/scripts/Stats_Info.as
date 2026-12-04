package
{
   public class Stats_Info
   {
      
      public static var itemOb:Object;
      
      public var frame:uint;
      
      public var x:Number;
      
      public var y:Number;
      
      public var id:String;
      
      public var title:String;
      
      public var desc:String;
      
      public function Stats_Info()
      {
         super();
      }
      
      public static function Init() : void
      {
         itemOb = {};
         addItem(1,0.7,0.5,"health","生命","当你的血量为0时，你就死了。");
         addItem(1,0.7,0.5,"critical","暴击","有机会造成额外伤害。");
         addItem(1,0.7,0.5,"aim","智能瞄准","人工智能可以很好地瞄准敌人。");
         addItem(1,0.7,0.5,"mobility","智能移动","人工智能在地图上移动的频率。");
         addItem(1,0.7,0.5,"aggro","智能攻击","人工智能多长时间发射一次武器。");
         addItem(1,0.7,0.5,"$class","","");
         addItem(3,0.5,1,"$status","","");
         addItem(3,0.5,1,"active","","这位英雄已经准备好战斗了！");
         addItem(3,0.5,1,"tired","","这位英雄累了，可能是在战斗中受伤。");
         addItem(3,0.5,1,"injured","","这个英雄受伤了，在生命完全恢复之前不能战斗了。");
         addItem(1,0.7,0.5,"weap0","手枪","不能被剑圣或雇佣兵使用");
         addItem(1,0.7,0.5,"weap1","冲锋枪","不能被狙击手或杀手使用");
         addItem(1,0.7,0.5,"weap2","近战武器","不能被医疗兵或枪手使用");
         addItem(1,0.7,0.5,"weap3","突击步枪","可被工程师和医疗兵使用");
         addItem(1,0.7,0.5,"weap4","双枪","可被枪手和杀手使用");
         addItem(1,0.7,0.5,"weap5","狙击枪","可被狙击手和枪手使用");
         addItem(1,0.7,0.5,"weap6","散弹枪","可被杀手和剑圣使用");
         addItem(1,0.7,0.5,"weap7","机枪","可被医疗兵和雇佣兵使用");
         addItem(1,0.7,0.5,"weap8","高爆物品","可以被雇佣兵和工程师使用");
         addItem(1,0.7,0.5,"weap9","元素武器","可以被剑圣和精英使用");
         addItem(1,0.7,0.5,"weap10","实验装置","可以被精英和狙击手使用");
         addItem(1,0.7,0.5,"weap11","配件","为您的武器添加额外的功能。");
         addItem(1,0.7,0.5,"weap12","其它","给你的英雄增加额外的津贴。");
         addItem(3,0.6,1,"missions","","选择要执行的任务。");
         addItem(3,0.5,1,"heroes","","英雄的技能和装备。");
         addItem(3,0.5,1,"inventory","","你的所有物品。");
         addItem(3,0.5,1,"store","","购买设备或使用老虎机。");
         addItem(3,0.5,1,"workshop","","建立模块或升级设备。");
         addItem(5,0.5,0,"fun","","只是为了好玩！禁用级别差异。");
         addItem(5,0.5,0,"normal","","默认难度。\n ");
         addItem(5,0.5,0,"hard","","更难，需要更高层次的英雄。");
         addItem(5,0.5,0,"insane","","最难。这里的最高水平！");
      }
      
      public static function addItem(frame:uint, x:Number, y:Number, id:String, title:String, desc:String) : void
      {
         var item:Stats_Info = new Stats_Info();
         item.frame = frame;
         item.id = id;
         item.x = x;
         item.y = y;
         item.title = title;
         item.desc = desc;
         itemOb[id] = item;
      }
   }
}

