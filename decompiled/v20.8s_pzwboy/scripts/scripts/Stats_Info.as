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
         addItem(1,0.7,0.5,"health","生命值","当你的生命值至 0 时将会死亡.");
         addItem(1,0.7,0.5,"critical","暴击","有几率暴击以造成额外伤害.");
         addItem(1,0.7,0.5,"aim","AI 瞄准力","AI 瞄准敌人的能力好坏.");
         addItem(1,0.7,0.5,"mobility","AI 移动力","AI 在地图上环游的频率.");
         addItem(1,0.7,0.5,"aggro","AI 攻击力","AI 开火频率.");
         addItem(1,0.7,0.5,"$class","","");
         addItem(3,0.5,1,"$status","","");
         addItem(3,0.5,1,"active","","该英雄已整装待发!");
         addItem(3,0.5,1,"tired","","该英雄感到劳累, 可能会在战斗中受伤.");
         addItem(3,0.5,1,"injured","","该英雄受伤了, 在完全康复之前不能战斗.");
         addItem(1,0.7,0.5,"weap0","手枪","无法被重甲兵或雇佣兵使用");
         addItem(1,0.7,0.5,"weap1","冲锋枪","无法被狙击手或忍者使用");
         addItem(1,0.7,0.5,"weap2","近战武器","无法被医疗兵或枪手使用");
         addItem(1,0.7,0.5,"weap3","步枪","可供工程兵和医疗兵使用");
         addItem(1,0.7,0.5,"weap4","双枪","可供枪手和忍者使用");
         addItem(1,0.7,0.5,"weap5","狙击枪","可供狙击手和枪手使用");
         addItem(1,0.7,0.5,"weap6","霰弹枪","可供忍者和重甲兵使用");
         addItem(1,0.7,0.5,"weap7","机枪","可供医疗兵和雇佣兵使用");
         addItem(1,0.7,0.5,"weap8","爆炸武器","可供雇佣兵和工程兵使用");
         addItem(1,0.7,0.5,"weap9","元素武器","可供重甲兵和精英兵使用");
         addItem(1,0.7,0.5,"weap10","实验性武器","可供精英兵和狙击手使用");
         addItem(1,0.7,0.5,"weap11","配件","为您的武器添加额外的改良.");
         addItem(1,0.7,0.5,"weap12","装备","为您的英雄添加额外增强.");
         addItem(3,0.6,1,"missions","","选择一项任务以开始游戏.");
         addItem(3,0.5,1,"heroes","","管理英雄的技能和装备.");
         addItem(3,0.5,1,"inventory","","管理拥有的所有库存.");
         addItem(3,0.5,1,"store","","购买军械或使用抽奖机.");
         addItem(3,0.5,1,"workshop","","构建蓝图或升级装备.");
         addItem(5,0.5,0,"fun","","就是为了好玩而设的! 等级差异已被禁用.");
         addItem(5,0.5,0,"normal","","默认难易度.\n ");
         addItem(5,0.5,0,"hard","","更难的难易度, 通关需要等级更高的英雄.");
         addItem(5,0.5,0,"insane","","最高难度. 必须得上满级英雄了!");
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

