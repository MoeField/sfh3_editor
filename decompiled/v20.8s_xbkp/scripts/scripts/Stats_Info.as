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
         addItem(1,0.7,0.5,"health","生命","当你生命为0时，你就挂了");
         addItem(1,0.7,0.5,"critical","暴击","打出造成额外伤害的暴击的概率");
         addItem(1,0.7,0.5,"aim","AI精准性","AI瞄准敌人时的精准程度");
         addItem(1,0.7,0.5,"mobility","AI机动性","AI在地图上移动的频率");
         addItem(1,0.7,0.5,"aggro","AI进攻性","AI向敌人开火的频率");
         addItem(1,0.7,0.5,"$class","","");
         addItem(3,0.5,1,"$status","","");
         addItem(3,0.5,1,"active","","这位英雄已经准备好作战了");
         addItem(3,0.5,1,"tired","","这位英雄很疲惫，在战场上更易受伤");
         addItem(3,0.5,1,"injured","","这位英雄受伤了，在完全恢复前无法再次战斗");
         addItem(1,0.7,0.5,"weap0","手枪","不能给主宰和佣兵使用");
         addItem(1,0.7,0.5,"weap1","SMG","不能给狙击手和忍者使用");
         addItem(1,0.7,0.5,"weap2","近战武器","不能给军医和枪手使用");
         addItem(1,0.7,0.5,"weap3","突击步枪","可以给工程师和军医使用");
         addItem(1,0.7,0.5,"weap4","双枪","可以给枪手和忍者使用");
         addItem(1,0.7,0.5,"weap5","狙击枪","可以给狙击手和枪手使用");
         addItem(1,0.7,0.5,"weap6","霰弹枪","可以给忍者和主宰使用");
         addItem(1,0.7,0.5,"weap7","机枪","可以给军医和佣兵使用");
         addItem(1,0.7,0.5,"weap8","爆炸武器","可以给雇佣兵和工程师使用");
         addItem(1,0.7,0.5,"weap9","元素武器","可以给主宰和精英使用");
         addItem(1,0.7,0.5,"weap10","实验武器","可以给精英和狙击手使用");
         addItem(1,0.7,0.5,"weap11","配件","给你的武器提供额外强化");
         addItem(1,0.7,0.5,"weap12","装备","给你的英雄提供额外强化");
         addItem(3,0.6,1,"missions","","选择一个战役以开始");
         addItem(3,0.5,1,"heroes","","管理你的英雄的技能和装备");
         addItem(3,0.5,1,"inventory","","管理你军械库中的所有装备");
         addItem(3,0.5,1,"store","","购买装备或者使用抽奖机");
         addItem(3,0.5,1,"workshop","","打造蓝图或者升级装备");
         addItem(5,0.5,0,"fun","","纯找乐子！等级差别被禁用");
         addItem(5,0.5,0,"normal","","默认难度");
         addItem(5,0.5,0,"hard","","更难，需要更高等级的英雄");
         addItem(5,0.5,0,"insane","","最难，必备满级英雄!");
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

