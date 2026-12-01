export const GAME = Object.freeze({
  movementMs: 145,
  combatEnabled: true,
  battleActionMs: 450,
  scrapGrowthPerFloor: 0.25,
  bossFloors: [], // Optional explicitly configured boss rooms; no combat.
  objectDensity: 0.075,
  fuelAmount: [10, 30],
  scrapAmount: [5, 25],
  roomWeights: {NORMAL:40,TREASURE:15,BATTLE:15,TRAP:10,REST:8,SECRET:5,SPECIAL:7},
  weights: {FUEL:20,SCRAP:45,ARTIFACT:5,MONSTER:30},
  roomLoot: {
    NORMAL:{FUEL:24,SCRAP:45,ARTIFACT:1,MONSTER:30},
    TREASURE:{FUEL:15,SCRAP:40,ARTIFACT:35,MONSTER:10},
    BATTLE:{FUEL:10,SCRAP:20,ARTIFACT:2,MONSTER:68},
    TRAP:{FUEL:10,SCRAP:75,ARTIFACT:5,MONSTER:10},
    SECRET:{FUEL:10,SCRAP:55,ARTIFACT:35,MONSTER:0},
    REST:{FUEL:75,SCRAP:23,ARTIFACT:2,MONSTER:0}
  },
  upgrades: {
    fuel: {label:'Fuel Tank',values:[200,250,300,400,500],costs:[100,200,400,800]},
    vision: {label:'Vision System',values:[3,4,5,6,8],costs:[150,300,600,1200]}
  },
  artifacts: [
    {id:'core',name:'Квантовое ядро',description:'Энергетический модуль неизвестного назначения.',rarity:'rare'},
    {id:'compass',name:'Эхо-компас',description:'Навигационный прибор древней экспедиции.',rarity:'rare'},
    {id:' prism'.trim(),name:'Призма памяти',description:'Кристалл с фрагментами утраченных данных.',rarity:'epic'},
    {id:'signal',name:'Нуль-сигнал',description:'Герметичный передатчик, не требующий питания.',rarity:'legendary'},
    {id:'lens',name:'Спектральная линза',description:'Оптический компонент неизвестной технологии.',rarity:'rare'},
    {id:'seal',name:'Печать руин',description:'Маркер исчезнувшей цивилизации.',rarity:'epic'}
  ]
});
