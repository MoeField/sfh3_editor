package
{
   import flash.display.MovieClip;
   import flash.media.SoundChannel;
   import flash.text.TextField;
   
   [Embed(source="/_assets/assets.swf", symbol="symbol2742")]
   public class SlotMachine extends MovieClip
   {
      
      private static var slotChance:Array;
      
      private static var itemChance:Array;
      
      public var hitbox:MovieClip;
      
      public var slot1:MovieClip;
      
      public var slot2:MovieClip;
      
      public var slot3:MovieClip;
      
      public var txt_extra:TextField;
      
      public var txt_result:TextField;
      
      private var menu:Menu;
      
      private var fc:int;
      
      private var results:Array;
      
      private var cost:int;
      
      protected var showMore:Boolean;
      
      private var endTime:int;
      
      internal var slotSound:SoundChannel;
      
      public function SlotMachine()
      {
         var i:uint = 0;
         super();
         addFrameScript(11,this.frame12,19,this.frame20);
         this.menu = Menu(parent);
         visible = false;
         this.cost = UT.getCurvedRange(SD.getHighestLevel(),Stats_Misc.maxLvl,70,1000) * 0.8;
         stop();
         this.menu.txt_slotPrice.text = "$" + this.cost;
         if(!slotChance || !itemChance)
         {
            slotChance = [];
            i = 0;
            while(i < 35)
            {
               slotChance.push("");
               i++;
            }
            i = 0;
            while(i < 20)
            {
               slotChance.push("item");
               i++;
            }
            i = 0;
            while(i < 4)
            {
               slotChance.push("money");
               i++;
            }
            i = 0;
            while(i < 13)
            {
               slotChance.push("poop");
               i++;
            }
            i = 0;
            while(i < 3)
            {
               slotChance.push("feast");
               i++;
            }
            itemChance = [];
            i = 0;
            while(i < 3)
            {
               itemChance.push("sfh");
               i++;
            }
            i = 0;
            while(i < 5)
            {
               itemChance.push("sky");
               i++;
            }
            i = 0;
            while(i < 8)
            {
               itemChance.push("star");
               i++;
            }
            i = 0;
            while(i < 13)
            {
               itemChance.push("gun");
               i++;
            }
            i = 0;
            while(i < 5)
            {
               itemChance.push("attach");
               i++;
            }
            i = 0;
            while(i < 5)
            {
               itemChance.push("armor");
               i++;
            }
         }
      }
      
      public function setText() : void
      {
         var txts:Array = null;
         if(SD.funds >= this.cost)
         {
            this.menu.bt_slots.visible = true;
            txts = [];
            txts.push("看你\n运气\n咋样!");
            txts.push("抽它\n直到\n赢头奖!");
            txts.push("快来\n抽一次\n就一次!");
            txts.push("往里砸钱吧\n头奖\n唾手可得!");
            txts.push("抽它\n就\n对了!");
            txts.push("您或许\n会赢到\n头奖哦!");
            txts.push("没错\n您就是\n大赢家!");
            this.menu.txt_slotDesc.textColor = 16763904;
            this.menu.txt_slotDesc.text = UT.randEl(txts);
         }
         else
         {
            this.menu.bt_slots.visible = false;
            this.menu.txt_slotDesc.textColor = 16750848;
            this.menu.txt_slotDesc.text = "没钱就别来了!";
         }
      }
      
      public function Init() : void
      {
         gotoAndStop(1);
         visible = true;
         this.fc = 0;
         this.slot1.icon.gotoAndStop("sfh");
         this.slot2.icon.gotoAndStop("sfh");
         this.slot3.icon.gotoAndStop("sfh");
         this.slot1.play();
         this.slot2.play();
         this.slot3.play();
         this.menu.setFunds(-this.cost);
         Stats_Achievements.checkAchVariable("buy",this.cost);
         this.results = [UT.randEl(slotChance)];
         if(this.results[0] == "item")
         {
            this.results[0] = UT.randEl(itemChance);
         }
         if(this.results[0])
         {
            this.results.push(this.results[0],this.results[0],this.results[0]);
         }
         else
         {
            this.results.push(UT.randEl(["poop","money","armor","attach","gun","star","sky","sfh","feast"]));
            this.results.push(UT.randEl(["poop","money","armor","attach","gun","star","sky","sfh","feast"]));
            this.results.push(UT.randEl(["poop","money","armor","attach","gun","star","sky","sfh","feast"]));
            while(this.results[1] == this.results[2] && this.results[2] == this.results[3])
            {
               this.results[3] = UT.randEl(["poop","money","armor","attach","gun","star","sky","sfh","feast"]);
            }
         }
         trace(this.results);
         this.slotSound = SH.playSound(S_SlotSpin);
         this.showMore = false;
         this.endTime = 100;
      }
      
      public function EnterFrame() : void
      {
         var itemLevel:int = 0;
         var i:uint = 0;
         if(!visible)
         {
            return;
         }
         ++this.fc;
         if(this.fc == 30)
         {
            this.slot1.gotoAndPlay("end");
            this.slot1.icon.gotoAndStop(this.results[1]);
            SH.playSound(S_SlotClick);
         }
         if(this.fc == 35)
         {
            this.slot2.gotoAndPlay("end");
            this.slot2.icon.gotoAndStop(this.results[2]);
            SH.playSound(S_SlotClick);
         }
         if(this.fc == 40)
         {
            this.slot3.gotoAndPlay("end");
            this.slot3.icon.gotoAndStop(this.results[3]);
            SH.playSound(S_SlotClick);
         }
         if(this.results[0])
         {
            if(this.fc == 40)
            {
               if(this.slotSound)
               {
                  this.slotSound.stop();
               }
               play();
               switch(this.results[0])
               {
                  case "poop":
                     this.txt_result.text = "垃圾一件!";
                     SH.playSound(S_Fart);
                     break;
                  case "money":
                     this.txt_result.text = "+$" + this.cost * 2;
                     SH.playSound(S_Buy);
                     break;
                  case "armor":
                     this.txt_result.text = "护甲模组!";
                     SH.playSound(S_Win1);
                     break;
                  case "attach":
                     this.txt_result.text = "武器模组!";
                     SH.playSound(S_Win1);
                     break;
                  case "gun":
                     this.txt_result.text = "武器一件!";
                     SH.playSound(S_Win1);
                     break;
                  case "star":
                     this.txt_result.text = "精工良品!";
                     SH.playSound(S_Win1);
                     break;
                  case "sky":
                     this.txt_result.text = "无瑕之品!";
                     SH.playSound(S_Win1);
                     break;
                  case "sfh":
                     this.txt_result.text = "中头奖了!";
                     this.txt_extra.text = "这武器是您的了!";
                     this.showMore = true;
                     SH.playSound(S_Win3);
                     this.endTime = 150;
                     break;
                  case "feast":
                     this.txt_result.text = "盛宴一餐!";
                     this.txt_extra.text = "所有英雄劳累度减少 1 天!";
                     this.showMore = true;
                     this.endTime = 150;
                     SH.playSound(S_Win1);
               }
            }
            if(this.fc == this.endTime)
            {
               itemLevel = UT.clamp(SD.getHighestLevel() + UT.irand(-3,0),1,Stats_Misc.maxLvl);
               switch(this.results[0])
               {
                  case "poop":
                     SD.storeItem = UT.randEl(Stats_Perks.poopAr).id;
                     break;
                  case "money":
                     this.menu.setFunds(this.cost * 2);
                     break;
                  case "armor":
                     SD.storeItem = UT.randEl(Stats_Perks.perkAr).id;
                     break;
                  case "attach":
                     SD.storeItem = UT.randEl(Stats_Perks.weapAr).id;
                     break;
                  case "gun":
                     SD.storeItem = new GunInfo(Stats_Guns.getRandomGunId(),itemLevel,0);
                     break;
                  case "star":
                     SD.storeItem = new GunInfo(Stats_Guns.getRandomGunId(),itemLevel,1);
                     break;
                  case "sky":
                     SD.storeItem = new GunInfo(Stats_Guns.getRandomGunId(),itemLevel,2);
                     break;
                  case "sfh":
                     SD.storeItem = new GunInfo(Stats_Guns.getRandomGunId(),itemLevel,3);
                     break;
                  case "feast":
                     i = 0;
                     while(true)
                     {
                        if(i < SD.heroes.length)
                        {
                           SD.heroes[i].status += 50;
                           if(SD.heroes[i].status > 400)
                           {
                              SD.heroes[i].status = 400;
                           }
                           i++;
                        }
                     }
               }
               this.menu.Init(true);
               visible = false;
               this.setText();
            }
         }
         else
         {
            if(this.fc == 40)
            {
               if(this.slotSound)
               {
                  this.slotSound.stop();
               }
               SH.playSound(S_Error);
            }
            if(this.fc == 70)
            {
               this.menu.Init(true);
               visible = false;
            }
         }
      }
      
      internal function frame12() : *
      {
         if(!this.showMore)
         {
            stop();
         }
      }
      
      internal function frame20() : *
      {
         stop();
      }
   }
}

