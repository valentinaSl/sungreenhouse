(() => {
  'use strict';

  const CLOUD_SLOT_KEY = (() => {
    try {
      const p = new URLSearchParams(location.search).get('slot');
      if (p && /^[a-zA-Z0-9_-]{3,40}$/.test(p)) return p;
    } catch {}
    return 'valya_main';
  })();
  const SAVE_KEY = CLOUD_SLOT_KEY === 'valya_main'
    ? 'sun_greenhouse_save_v2'
    : `sun_greenhouse_save_v2__${CLOUD_SLOT_KEY}`;
  const API_KEY_STORAGE = 'sun_greenhouse_gemini_key';
  const VERIFY_ENDPOINT = 'https://ejvtqymqxwasdcsgnpwq.supabase.co/functions/v1/greenhouse-verify';
  // Сохранение прогресса включено — вся учёба и прогресс оранжереи сохраняются локально
  const SAVE_ENABLED_BY_DEFAULT = true;

  // ===== Catalogs (Balanced for real study effort) =====
  const PLANTS = {
    lavender: {
      id: 'lavender',
      name: 'Лаванда',
      category: 'Цветок',
      isVeg: false,
      seedCost: 30,
      growSec: 35 * 60, // 35 минут
      harvestYield: 2,
      harvestCoins: 16,
      sellCoins: 8,
      xp: 16,
      img: './assets/plant-lavender.png?v=183',
      desc: 'Ароматные сиреневые веточки. Растут 35 мин. Любимый цветок Барона.'
    },
    strawberry: {
      id: 'strawberry',
      name: 'Садовая клубника',
      category: 'Ягода',
      isVeg: true,
      seedCost: 40,
      growSec: 45 * 60, // 45 минут
      harvestYield: 2,
      harvestCoins: 22,
      sellCoins: 10,
      xp: 22,
      img: './assets/plant-strawberry.png?v=88',
      desc: 'Сладкие ягоды для будущих тартов в кафешке. Растут 45 мин. Персик их обожает.'
    },
    peony: {
      id: 'peony',
      name: 'Нежный пион',
      category: 'Цветок',
      isVeg: false,
      seedCost: 55,
      growSec: 65 * 60, // 65 минут
      harvestYield: 2,
      harvestCoins: 30,
      sellCoins: 14,
      xp: 30,
      img: './assets/plant-peony.png?v=88',
      desc: 'Пышный розовый пион — нежный цветок сада. Растёт 65 мин. Любимец Зефирки.'
    },
    tomato: {
      id: 'tomato',
      name: 'Черри-томаты',
      category: 'Овощ',
      isVeg: true,
      unlockType: 'starter',
      seedCost: 75,
      growSec: 80 * 60, // 80 минут
      harvestYield: 3,
      harvestCoins: 42,
      sellCoins: 16,
      xp: 40,
      img: './assets/plant-tomato.png?v=88',
      desc: 'Солнечные томаты для уютного супа. Растут 80 мин — самый щедрый урожай.'
    },
    chamomile: {
      id: 'chamomile',
      name: 'Ромашковый чай',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'wood',
      seedCost: 35,
      growSec: 40 * 60, // 40 минут
      harvestYield: 2,
      harvestCoins: 24,
      sellCoins: 11,
      xp: 20,
      img: './assets/plant-chamomile.png?v=88',
      desc: 'Нежные пушистые ромашки для вечернего чая. Растут 40 мин.'
    },
    lemon: {
      id: 'lemon',
      name: 'Мятный лимончик',
      category: 'Плод',
      isVeg: true,
      unlockType: 'mystery',
      chestTier: 'wood',
      seedCost: 60,
      growSec: 55 * 60, // 55 минут
      harvestYield: 2,
      harvestCoins: 38,
      sellCoins: 16,
      xp: 34,
      img: './assets/plant-lemon.png?v=88',
      desc: 'Карликовое лимонное деревце в полосатом горшке. Растёт 55 мин.'
    },
    sakura: {
      id: 'sakura',
      name: 'Сакура-бонсай',
      category: 'Деревце',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 85,
      growSec: 95 * 60, // 95 минут
      harvestYield: 2,
      harvestCoins: 60,
      sellCoins: 26,
      xp: 55,
      img: './assets/plant-sakura.png?v=88',
      desc: 'Нежный цветущий бонсай. Растёт 95 мин и даёт +8 ♥ доверия любому коту!'
    },
    lotus: {
      id: 'lotus',
      name: 'Лунный лотос',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'sun',
      seedCost: 100,
      growSec: 115 * 60, // 115 минут
      harvestYield: 2,
      harvestCoins: 80,
      sellCoins: 34,
      xp: 70,
      img: './assets/plant-lotus.png?v=88',
      desc: 'Пушистый лунный цветок из сказки. Растёт 115 мин и даёт +10 ♥ доверия любому коту!'
    },
    tulip: {
      id: 'tulip',
      name: 'Крем-тюльпаны',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'wood',
      seedCost: 42,
      growSec: 45 * 60, // 45 минут
      harvestYield: 2,
      harvestCoins: 28,
      sellCoins: 13,
      xp: 25,
      img: './assets/plant-tulip.png?v=88',
      desc: 'Персиково-розовые пушистые весенние тюльпаны. Растут 45 мин.'
    },
    blueberry: {
      id: 'blueberry',
      name: 'Голубичный кустик',
      category: 'Ягода',
      isVeg: true,
      unlockType: 'mystery',
      chestTier: 'wood',
      seedCost: 45,
      growSec: 50 * 60, // 50 минут
      harvestYield: 2,
      harvestCoins: 32,
      sellCoins: 14,
      xp: 28,
      img: './assets/plant-blueberry.png?v=88',
      desc: 'Пастельная голубика в кремовом горшке для домашней выпечки. Растёт 50 мин.'
    },
    hydrangea: {
      id: 'hydrangea',
      name: 'Облачная гортензия',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 65,
      growSec: 70 * 60, // 70 минут
      harvestYield: 2,
      harvestCoins: 48,
      sellCoins: 20,
      xp: 42,
      img: './assets/plant-hydrangea.png?v=88',
      desc: 'Воздушная небесно-сиреневая гортензия. Растёт 70 мин.'
    },
    peachTree: {
      id: 'peachTree',
      name: 'Мини-персик',
      category: 'Плод',
      isVeg: true,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 80,
      growSec: 85 * 60, // 85 минут
      harvestYield: 3,
      harvestCoins: 62,
      sellCoins: 22,
      xp: 52,
      img: './assets/plant-peach.png?v=88',
      desc: 'Карликовое персиковое деревце с румяными плодами. Растёт 85 мин.'
    },
    starflower: {
      id: 'starflower',
      name: 'Звёздный жасмин',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'sun',
      seedCost: 95,
      growSec: 105 * 60, // 105 минут
      harvestYield: 2,
      harvestCoins: 88,
      sellCoins: 36,
      xp: 72,
      img: './assets/plant-starflower.png?v=88',
      desc: 'Сияющие звёздные цветы. Растут 105 мин и дают +9 ♥ доверия любому коту!'
    },
    rainbowRose: {
      id: 'rainbowRose',
      name: 'Радужная роза',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'sun',
      seedCost: 110,
      growSec: 120 * 60, // 120 минут
      harvestYield: 2,
      harvestCoins: 105,
      sellCoins: 44,
      xp: 85,
      img: './assets/plant-rainbowrose.png?v=88',
      desc: 'Сказочная пастельно-радужная роза. Растёт 120 мин и даёт +11 ♥ любому коту!'
    },
    camellia: {
      id: 'camellia',
      name: 'Пудровая камелия',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 75,
      growSec: 75 * 60, // 75 минут
      harvestYield: 2,
      harvestCoins: 56,
      sellCoins: 24,
      xp: 48,
      img: './assets/plant-camellia.png?v=183',
      desc: 'Нежные махровые пудрово-розовые камелии в кремовом горшочке. Растут 75 мин.'
    },
    lilyValley: {
      id: 'lilyValley',
      name: 'Жемчужный ландыш',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 72,
      growSec: 80 * 60, // 80 минут
      harvestYield: 2,
      harvestCoins: 58,
      sellCoins: 25,
      xp: 50,
      img: './assets/plant-lily-valley.png?v=196',
      desc: 'Хрупкие жемчужные колокольчики ландыша в кремовом горшочке. Растёт 80 мин.'
    },
    forgetMeNot: {
      id: 'forgetMeNot',
      name: 'Небесная незабудка',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 76,
      growSec: 85 * 60, // 85 минут
      harvestYield: 2,
      harvestCoins: 62,
      sellCoins: 26,
      xp: 54,
      img: './assets/plant-forget-me-not.png?v=206',
      desc: 'Воздушные небесно-голубые соцветия с золотистым глазком. Растёт 85 мин.'
    },
    cosmos: {
      id: 'cosmos',
      name: 'Нежная космея',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 26,
      growSec: 80 * 60, // 80 минут
      harvestYield: 2,
      harvestCoins: 60,
      sellCoins: 25,
      xp: 52,
      img: './assets/plant-cosmos.png?v=209',
      desc: 'Воздушные розовые и кремовые ромашки космеи на тонких стеблях. Растёт 80 мин.'
    },
    freesia: {
      id: 'freesia',
      name: 'Солнечная фрезия',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'sun',
      seedCost: 28,
      growSec: 90 * 60, // 90 минут
      harvestYield: 2,
      harvestCoins: 64,
      sellCoins: 28,
      xp: 56,
      img: './assets/plant-freesia.png?v=221',
      desc: 'Ароматные медово-кремовые колокольчики фрезии на изящных стеблях. Растёт 90 мин.'
    },
    ranunculus: {
      id: 'ranunculus',
      name: 'Нежный ранункулюс',
      category: 'Цветок',
      isVeg: false,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 30,
      growSec: 85 * 60, // 85 минут
      harvestYield: 2,
      harvestCoins: 62,
      sellCoins: 27,
      xp: 54,
      img: './assets/plant-ranunculus.png?v=223',
      desc: 'Пышные абрикосово-персиковые лютики в кремовом горшочке. Растёт 85 мин.'
    },
    // ===== Outdoor Garden Soil Vegetables (grown ONLY on raised earth beds in «🥕 Огород», multi-hour high value!) =====
    radish: {
      id: 'radish',
      name: 'Хрустящая редисочка',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'starter',
      seedCost: 25,
      growSec: 120 * 60, // 2 часа
      harvestYield: 3,
      harvestCoins: 140,
      sellCoins: 55,
      xp: 75,
      img: './assets/veg-radish.png?v=124',
      desc: 'Сочная розовая редисочка прямо из земли на грядке. Растёт 2 ч · щедрые монеты и идеальна для печёной картошечки.'
    },
    carrot: {
      id: 'carrot',
      name: 'Сладкая морковка',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'starter',
      seedCost: 30,
      growSec: 150 * 60, // 2.5 часа
      harvestYield: 3,
      harvestCoins: 185,
      sellCoins: 70,
      xp: 95,
      img: './assets/veg-carrot.png?v=183',
      desc: 'Хрустящая сладкая морковка с пушистой ботвой в грядке. Растёт 2.5 ч · идёт на морковный торт с корицей!'
    },
    beet: {
      id: 'beet',
      name: 'Сахарная свёколка',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'starter',
      seedCost: 35,
      growSec: 180 * 60, // 3 часа
      harvestYield: 3,
      harvestCoins: 230,
      sellCoins: 88,
      xp: 115,
      img: './assets/veg-beet.png?v=124',
      desc: 'Рубиновая сладкая свёколка с грядки. Растёт 3 ч · главный ингредиент домашнего борща со сметаной!'
    },
    potato: {
      id: 'potato',
      name: 'Молодая картошечка',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'starter',
      seedCost: 40,
      growSec: 210 * 60, // 3.5 часа
      harvestYield: 4,
      harvestCoins: 280,
      sellCoins: 95,
      xp: 135,
      img: './assets/veg-potato.png?v=124',
      desc: 'Золотистые клубни с цветущим кустиком прямо в земле. Растёт 3.5 ч · богатый урожай ×4 для борща и запекания!'
    },
    eggplant: {
      id: 'eggplant',
      name: 'Бархатный баклажан',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'mystery',
      chestTier: 'wood',
      seedCost: 45,
      growSec: 240 * 60, // 4 часа
      harvestYield: 3,
      harvestCoins: 340,
      sellCoins: 125,
      xp: 160,
      img: './assets/veg-eggplant.png?v=124',
      desc: 'Нежные лиловые баклажаны на пушистом кустике в огороде. Растут 4 ч · дорогая награда за терпение!'
    },
    pumpkin: {
      id: 'pumpkin',
      name: 'Медовая тыковка',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 55,
      growSec: 270 * 60, // 4.5 часа
      harvestYield: 2,
      harvestCoins: 420,
      sellCoins: 180,
      xp: 195,
      img: './assets/veg-pumpkin.png?v=183',
      desc: 'Пузатая солнечная тыква на вьющихся плетях грядки. Растёт 4.5 ч · настоящая жемчужина огорода!'
    },
    corn: {
      id: 'corn',
      name: 'Золотая кукурузка',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 60,
      growSec: 300 * 60, // 5 часов
      harvestYield: 3,
      harvestCoins: 490,
      sellCoins: 175,
      xp: 220,
      img: './assets/veg-corn.png?v=124',
      desc: 'Высокие медовые початки на солнечной грядке. Растёт 5 ч · щедрый золотой урожай!'
    },
    artichoke: {
      id: 'artichoke',
      name: 'Королевский артишок',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'mystery',
      chestTier: 'sun',
      seedCost: 70,
      growSec: 360 * 60, // 6 часов
      harvestYield: 2,
      harvestCoins: 640,
      sellCoins: 260,
      xp: 280,
      img: './assets/veg-artichoke.png?v=124',
      desc: 'Редкий садовый деликатес для самых терпеливых. Растёт 6 ч · рекордные монеты и опыт с одной грядки!'
    },
    peas: {
      id: 'peas',
      name: 'Сахарный горошек',
      category: 'Грядка',
      isVeg: true,
      gardenOnly: true,
      unlockType: 'mystery',
      chestTier: 'floral',
      seedCost: 50,
      growSec: 255 * 60, // 4 ч 15 мин
      harvestYield: 4,
      harvestCoins: 390,
      sellCoins: 115,
      xp: 180,
      img: './assets/veg-peas.png?v=209',
      desc: 'Сладкие хрустящие стручки на деревянных опорах прямо на грядке. Растёт 4 ч 15 мин · богатый урожай ×4!'
    },
    // ===== Weekend Wandering Merchant Exclusives (NEVER in regular shop or chests! — v152) =====
    moonOrchid: {
      id: 'moonOrchid',
      name: 'Лунная орхидея',
      category: 'Эксклюзив',
      isVeg: false,
      merchantOnly: true,
      unlockType: 'merchant',
      seedCost: 45,
      growSec: 65 * 60, // 65 минут
      harvestYield: 2,
      harvestCoins: 76,
      sellCoins: 32,
      xp: 48,
      img: './assets/plant-moon-orchid.png?v=152',
      desc: 'Жемчужно-лунная орхидея от Бродячего торговца (не выпадает в сундуках). Растёт 65 мин.'
    },
    wildBlueberry: {
      id: 'wildBlueberry',
      name: 'Дикая голубика',
      category: 'Грядка · Эксклюзив',
      isVeg: true,
      gardenOnly: true,
      merchantOnly: true,
      unlockType: 'merchant',
      seedCost: 42,
      growSec: 165 * 60, // 2ч 45м
      harvestYield: 3,
      harvestCoins: 240,
      sellCoins: 92,
      xp: 118,
      img: './assets/plant-wild-blueberry.png?v=152',
      desc: 'Редкий лесной кустик от Бродячего торговца для Огорода (не выпадает в сундуках). Растёт 2ч 45м.'
    }
  };

  const CAT_MAX_TRUST = 100;
  const CAT_PET_COOLDOWN_MS = 15 * 60 * 1000;   // 15 минут между поглаживаниями
  const CAT_TREAT_COOLDOWN_MS = 30 * 60 * 1000; // 30 минут между угощениями
  const CAT_TREAT_COST_QTY = 1;                 // Нужно 1 штука урожая для угощения кота

  const CATS = {
    peach: {
      id: 'peach',
      name: 'Персик',
      title: 'Рыжий соня в зелёном платочке',
      img: './assets/cats/peach/sit.webp?v=197',
      sadImg: './assets/cats/peach/sad.webp?v=197',
      sleepImg: './assets/cats/peach/sleep.webp?v=197',
      spot: { left: '75.5%', bottom: '30.2%', width: '9.4%' },
      favPlant: 'strawberry',
      lureSunCost: 45,
      passiveCoinsPerMin: 1.2,
      growthBonus: 0,
      quotes: [
        'Мрр… на этой клетчатой подушке солнце теплее всего.',
        'Не бойся акулы, она вязаная и очень добрая.',
        'Если принесёшь спелую клубничку, я начну тебе доверять.',
        'Оранжерея пахнет летом и тёплой булкой.'
      ]
    },
    zefir: {
      id: 'zefir',
      name: 'Зефирка',
      female: true,
      title: 'Белоснежка в розовом платочке',
      img: './assets/cats/zefir/sit.webp?v=197',
      sadImg: './assets/cats/zefir/sad.webp?v=197',
      sleepImg: './assets/cats/zefir/sleep.webp?v=197',
      spot: { left: '34.5%', bottom: '9.5%', width: '9.8%' },
      favPlant: 'peony',
      lureSunCost: 65,
      passiveCoinsPerMin: 1.8,
      growthBonus: 0.05,
      quotes: [
        'Этот розовый платочек идеально подходит к пионам.',
        'Моё сердце не так просто завоевать — приходи чаще с пионами.',
        'Когда откроем кафешку, я буду сидеть на самом красивом стуле.',
        'Я проверила каждый лучик на полу — качество одобрено.'
      ]
    },
    baron: {
      id: 'baron',
      name: 'Барон',
      title: 'Полосатый интеллигент в зелёной накидке',
      img: './assets/cats/baron/sit.webp?v=197',
      sadImg: './assets/cats/baron/sad.webp?v=197',
      sleepImg: './assets/cats/baron/sleep.webp?v=197',
      spot: { left: '24.8%', bottom: '15.8%', width: '8.0%' },
      favPlant: 'lavender',
      lureSunCost: 90,
      passiveCoinsPerMin: 2.5,
      growthBonus: 0.1,
      quotes: [
        'По моим расчётам, лаванда и честная учёба — лучший дуэт.',
        'Доверие строится не за минуту, коллега. Но ты на верном пути.',
        'Очки? Чтобы лучше видеть, когда созреют черри-томаты.',
        'Вязаная накидка + солнечный луч = идеальный день.'
      ]
    },
    muffin: {
      id: 'muffin',
      name: 'Маффин',
      chestTier: 'wood',
      title: 'Карамельный гурман в клетчатом шарфе',
      img: './assets/cats/muffin/sit.webp?v=197',
      sadImg: './assets/cats/muffin/sad.webp?v=197',
      sleepImg: './assets/cats/muffin/sleep.webp?v=197',
      spot: { left: '19.5%', bottom: '8.8%', width: '9.4%' },
      favPlant: 'tulip',
      lureSunCost: 50,
      passiveCoinsPerMin: 1.5,
      growthBonus: 0.03,
      quotes: [
        'Бонжур! Я принёс круассан, а ты принесла решённую задачку.',
        'Мой клетчатый шарф создан для прогулок среди тюльпанов.',
        'Шарфик тёплый, но солнце в оранжерее ещё теплее.',
        'Когда откроется кафешка, я стану главным дегустатором!'
      ]
    },
    minty: {
      id: 'minty',
      name: 'Мятка',
      female: true,
      chestTier: 'wood',
      title: 'Садовница с ромашкой за ушком',
      img: './assets/cats/minty/sit.webp?v=197',
      sadImg: './assets/cats/minty/sad.webp?v=197',
      sleepImg: './assets/cats/minty/sleep.webp?v=197',
      spot: { left: '25.5%', bottom: '13.5%', width: '8.6%' },
      favPlant: 'blueberry',
      lureSunCost: 55,
      passiveCoinsPerMin: 1.6,
      growthBonus: 0.06,
      quotes: [
        'Косынка повязана, ромашка на месте — пора ухаживать за кустиками!',
        'Голубика сегодня особенно пушистая, я проверяла лапкой.',
        'В кармашке фартука у меня запасные семечки на удачу.',
        'Если поливать с любовью, всё вырастет в два раза краше!'
      ]
    },
    mochi: {
      id: 'mochi',
      name: 'Моти',
      chestTier: 'floral',
      title: 'Трёхцветный принц с розовым бантиком',
      img: './assets/cats/mochi/sit.webp?v=197',
      sadImg: './assets/cats/mochi/sad.webp?v=197',
      sleepImg: './assets/cats/mochi/sleep.webp?v=197',
      spot: { left: '84.5%', bottom: '24.8%', width: '9.2%' },
      favPlant: 'hydrangea',
      lureSunCost: 70,
      passiveCoinsPerMin: 2.2,
      growthBonus: 0.06,
      quotes: [
        'Этот розовый бантик завязан специально под цвет заката.',
        'На подоконнике отличный обзор на облачные гортензии.',
        'Мрр… за такую красивую учёбу я готов мурчать целый час.',
        'Голубые глаза видят каждую золотую пылинку в воздухе.'
      ]
    },
    noir: {
      id: 'noir',
      name: 'Уголёк',
      chestTier: 'floral',
      title: 'Тёмный сыщик в жёлтом шарфике',
      img: './assets/cats/noir/sit.webp?v=197',
      sadImg: './assets/cats/noir/sad.webp?v=197',
      sleepImg: './assets/cats/noir/sleep.webp?v=197',
      spot: { left: '23.0%', bottom: '18.5%', width: '7.6%' },
      favPlant: 'peachTree',
      lureSunCost: 75,
      passiveCoinsPerMin: 2.4,
      growthBonus: 0.08,
      quotes: [
        'Дело раскрыто: твоя задача решена блестяще!',
        'Я осмотрел через лупу все персики — они идеальны.',
        'Жёлтый шарфик — главная примета настоящего сыщика.',
        'Ни один сбежавший знак минуса не скроется от моего взгляда!'
      ]
    },
    yuzu: {
      id: 'yuzu',
      name: 'Юзу',
      chestTier: 'sun',
      title: 'Солнечный король в зелёном беретике',
      img: './assets/cats/yuzu/sit.webp?v=197',
      sadImg: './assets/cats/yuzu/sad.webp?v=197',
      sleepImg: './assets/cats/yuzu/sleep.webp?v=197',
      spot: { left: '85.5%', bottom: '8.5%', width: '9.6%' },
      favPlant: 'starflower',
      lureSunCost: 95,
      passiveCoinsPerMin: 3.4,
      growthBonus: 0.12,
      quotes: [
        'Держать беретик на одном ушке — древнее искусство равновесия.',
        'Моя шёрстка согрета лучшими лучами твоей оранжереи.',
        'Звёздный жасмин пахнет так, будто все экзамены уже сданы на 100!',
        'Улыбайся, хозяйка: ты справляешься просто волшебно.'
      ]
    },
    stella: {
      id: 'stella',
      name: 'Стелла',
      female: true,
      chestTier: 'sun',
      title: 'Звёздная чародейка в шляпке',
      img: './assets/cats/stella/sit.webp?v=197',
      sadImg: './assets/cats/stella/sad.webp?v=197',
      sleepImg: './assets/cats/stella/sleep.webp?v=197',
      spot: { left: '69.5%', bottom: '31.8%', width: '8.4%' },
      favPlant: 'rainbowRose',
      lureSunCost: 100,
      passiveCoinsPerMin: 3.8,
      growthBonus: 0.14,
      quotes: [
        'Взмах хвостиком — и оранжерея наполняется золотыми искорками!',
        'Радужные розы цветут только у самых упорных хозяек.',
        'Моя звёздочка светится ярче с каждой решённой задачей.',
        'Немного магии лавандового неба тебе на удачу ✨'
      ]
    },
    miso: {
      id: 'miso',
      name: 'Матча',
      chestTier: 'wood',
      title: 'Чайный мечтатель в клетчатом воротничке',
      img: './assets/cats/miso/sit.webp?v=197',
      sadImg: './assets/cats/miso/sad.webp?v=197',
      sleepImg: './assets/cats/miso/sleep.webp?v=197',
      spot: { left: '22.0%', bottom: '6.5%', width: '8.4%' },
      favPlant: 'chamomile',
      lureSunCost: 52,
      passiveCoinsPerMin: 1.7,
      growthBonus: 0.05,
      quotes: [
        'Ква-мрр… горячая чашка матча и тихий сад — лучшее лекарство от усталости.',
        'Мой клетчатый воротничок приносит удачу на контрольных!',
        'Сначала один глоток чая, потом ещё пара задачек — и ты герой.'
      ]
    },
    cloud: {
      id: 'cloud',
      name: 'Облачко',
      female: true,
      chestTier: 'floral',
      title: 'Пушистая соня в овечьем чепчике',
      img: './assets/cats/cloud/sit.webp?v=197',
      sadImg: './assets/cats/cloud/sad.webp?v=197',
      sleepImg: './assets/cats/cloud/sleep.webp?v=197',
      spot: { left: '79.5%', bottom: '27.5%', width: '8.2%' },
      favPlant: 'sakura',
      lureSunCost: 78,
      passiveCoinsPerMin: 2.6,
      growthBonus: 0.09,
      quotes: [
        'В моей звёздной сумочке спрятаны запасные лучики для тебя ✨',
        'Я такая мягкая, что меня легко перепутать с подушкой на диване.',
        'Мрр… когда ты учишься спокойно, даже облака за окном улыбаются.'
      ]
    },
    bumble: {
      id: 'bumble',
      name: 'Шмелик',
      chestTier: 'sun',
      title: 'Полосатый добряк в медовом воротничке',
      img: './assets/cats/bumble/sit.webp?v=197',
      sadImg: './assets/cats/bumble/sad.webp?v=197',
      sleepImg: './assets/cats/bumble/sleep.webp?v=197',
      spot: { left: '38.5%', bottom: '11.5%', width: '8.8%' },
      favPlant: 'lemon',
      lureSunCost: 88,
      passiveCoinsPerMin: 3.1,
      growthBonus: 0.11,
      quotes: [
        'Бзз-мрр! Я не пчела, но мёд и солнечный свет чую за километр!',
        'Крылышки вязаные, зато энтузиазм совершенно настоящий.',
        'Трудишься как пчёлка — держи двойную порцию уютного мурчания!'
      ]
    },
    clover: {
      id: 'clover',
      name: 'Клевер',
      chestTier: 'wood',
      title: 'Рыжий счастливчик в берете с клевером',
      img: './assets/cats/clover/sit.webp?v=197',
      sadImg: './assets/cats/clover/sad.webp?v=197',
      sleepImg: './assets/cats/clover/sleep.webp?v=197',
      spot: { left: '30.5%', bottom: '11.0%', width: '7.6%' },
      favPlant: 'camellia',
      lureSunCost: 58,
      passiveCoinsPerMin: 1.9,
      growthBonus: 0.05,
      quotes: [
        'Четырёхлистный клевер на берете приносит удачу на каждом тесте!',
        'Мрр… на этой доске самый тёплый лучик солнца.',
        'Если подаришь нежную камелию, я поделюсь с тобой удачей!'
      ]
    },
    berry: {
      id: 'berry',
      name: 'Ежевичка',
      female: true,
      chestTier: 'floral',
      title: 'Сиреневая кошечка в ягодном чепчике',
      img: './assets/cats/berry/sit.webp?v=197',
      sadImg: './assets/cats/berry/sad.webp?v=197',
      sleepImg: './assets/cats/berry/sleep.webp?v=197',
      spot: { left: '46.5%', bottom: '10.8%', width: '7.6%' },
      favPlant: 'blueberry',
      lureSunCost: 76,
      passiveCoinsPerMin: 2.5,
      growthBonus: 0.08,
      quotes: [
        'Я вышила ягодки на чепчике, чтобы не забывать о сладких перерывах.',
        'Мрр… кружевной воротничок создан для уютного чаепития.',
        'Голубика в нашей оранжерее пахнет сказкой!'
      ]
    },
    maple: {
      id: 'maple',
      name: 'Клёник',
      chestTier: 'sun',
      title: 'Пушистый романтик в полосатом шарфе',
      img: './assets/cats/maple/sit.webp?v=197',
      sadImg: './assets/cats/maple/sad.webp?v=197',
      sleepImg: './assets/cats/maple/sleep.webp?v=197',
      spot: { left: '61.5%', bottom: '11.5%', width: '7.8%' },
      favPlant: 'pumpkin',
      lureSunCost: 92,
      passiveCoinsPerMin: 3.3,
      growthBonus: 0.12,
      quotes: [
        'Шуршать сухими листочками так же приятно, как листать чистую тетрадь.',
        'В моём тёплом шарфе никакая контрольная не страшна!',
        'Тыковки с огорода и тёплый чай — лучший рецепт вечера.'
      ]
    },
    hazel: {
      id: 'hazel',
      name: 'Хейзел',
      female: true,
      chestTier: 'wood',
      title: 'Уютная кофейная малышка с колокольчиком-жёлудем',
      img: './assets/cats/hazel/sit.webp?v=201',
      sadImg: './assets/cats/hazel/sad.webp?v=201',
      sleepImg: './assets/cats/hazel/sleep.webp?v=201',
      spot: { left: '53.0%', bottom: '11.2%', width: '7.6%' },
      favPlant: 'lotus',
      lureSunCost: 62,
      passiveCoinsPerMin: 2.0,
      growthBonus: 0.06,
      quotes: [
        'Дзынь-мрр… мой золотой жёлудь звенит, когда ты рядом с цветами.',
        'У пруда с нежными лотосами так спокойно повторять конспекты!',
        'Вязаный бантик согревает даже в самый дождливый день.'
      ]
    },
    biscuit: {
      id: 'biscuit',
      name: 'Бисквит',
      chestTier: 'floral',
      title: 'Дымчатый джентльмен в сливочном бантике',
      img: './assets/cats/biscuit/sit.webp?v=201',
      sadImg: './assets/cats/biscuit/sad.webp?v=201',
      sleepImg: './assets/cats/biscuit/sleep.webp?v=201',
      spot: { left: '57.0%', bottom: '12.0%', width: '7.6%' },
      favPlant: 'moonOrchid',
      lureSunCost: 80,
      passiveCoinsPerMin: 2.7,
      growthBonus: 0.09,
      quotes: [
        'Сливочный бантик поправлен — пора проверять, как цветут орхидеи.',
        'Я всегда знаю, в какой чашке остыл самый вкусный вечерний чай.',
        'Спокойный шаг и мягкие лапки помогают в любой сложной задаче!'
      ]
    },
    poppy: {
      id: 'poppy',
      name: 'Поппи',
      female: true,
      chestTier: 'sun',
      title: 'Нежная трёхцветная кошечка с бантиком-маком',
      img: './assets/cats/poppy/sit.webp?v=223',
      sadImg: './assets/cats/poppy/sad.webp?v=223',
      sleepImg: './assets/cats/poppy/sleep.webp?v=223',
      spot: { left: '72.5%', bottom: '11.2%', width: '7.6%' },
      favPlant: 'hydrangea',
      lureSunCost: 76,
      passiveCoinsPerMin: 2.6,
      growthBonus: 0.08,
      quotes: [
        'Цветочек на бантике всегда поворачивается туда, где греет солнышко.',
        'Пышные голубые гортензии — мои самые любимые цветы в оранжерее!',
        'Когда мы рядом, даже самая сложная задачка расцветает как сад.'
      ]
    },
    pearl: {
      id: 'pearl',
      name: 'Жемчужинка',
      female: true,
      chestTier: 'floral',
      title: 'Кремово-голубая неженка с бантиком-ландышем',
      img: './assets/cats/pearl/sit.webp?v=225',
      sadImg: './assets/cats/pearl/sad.webp?v=225',
      sleepImg: './assets/cats/pearl/sleep.webp?v=225',
      spot: { left: '67.0%', bottom: '11.4%', width: '7.6%' },
      favPlant: 'lilyValley',
      lureSunCost: 78,
      passiveCoinsPerMin: 2.7,
      growthBonus: 0.08,
      quotes: [
        'Колокольчик-ландыш тихо звенит, когда в оранжерее распускается новый бутон.',
        'У тебя самый уютный сад — здесь даже солнечные зайчики пахнут ванилью.',
        'Мы с Клевером всегда проверяем, все ли цветы политы вовремя!'
      ]
    }
  };

  // ===== Collectible Chests & Achievements (Surprise Cats & Seeds — Zero Spoilers!) =====
  const WATER_MAX_CHARGES = 15;

  const CHEST_ROTATION = ['dish', 'decor', 'seed', 'cat'];

  const CHESTS = {
    dish: {
      id: 'dish',
      name: 'Кулинарный сундук',
      shortLabel: '🍰 Рецепты',
      rarityLabel: 'Рецепты 🍰',
      img: './assets/chest-dish.png?v=88',
      desc: 'Внутри — новый секретный рецепт для кухни!',
      revealMs: 950
    },
    decor: {
      id: 'decor',
      name: 'Сундук уюта и декора',
      shortLabel: '🎀 Декор',
      rarityLabel: 'Декор 🎀',
      img: './assets/chest-decor.png?v=88',
      desc: 'Внутри — новое редкое украшение, мебель или свет для твоих комнат!',
      revealMs: 950
    },
    seed: {
      id: 'seed',
      name: 'Ботанический сундук',
      shortLabel: '🌱 Семена',
      rarityLabel: 'Семена 🌱',
      img: './assets/chest-seed.png?v=88',
      desc: 'Внутри — новое редкое семя для оранжереи!',
      revealMs: 950
    },
    cat: {
      id: 'cat',
      name: 'Кошачий сундук',
      shortLabel: '🐾 Котики',
      rarityLabel: 'Котики 🐾',
      img: './assets/chest-cat.png?v=88',
      desc: 'Внутри — новый тайный пушистый котик, который сразу прибежит в гости!',
      revealMs: 1050
    }
  };

  function buildInfiniteTarget(baseTargets, baseStep, stepGrowth, tier) {
    const t = Math.max(0, Math.floor(Number(tier) || 0));
    if (t < baseTargets.length) return baseTargets[t];
    let val = baseTargets[baseTargets.length - 1];
    const extraCount = t - baseTargets.length + 1;
    for (let i = 0; i < extraCount; i += 1) {
      val += baseStep + i * stepGrowth;
    }
    return val;
  }

  function countCollectedDecorItems(s) {
    const ghOwned = Math.max(0, (Array.isArray(s?.decor?.owned) ? s.decor.owned.length : 0) - 6);
    const roomOwned = Array.isArray(s?.roomDecor?.owned) ? s.roomDecor.owned.length : 0;
    const bgOwned = Array.isArray(s?.ownedRoomBackgrounds) ? s.ownedRoomBackgrounds.length : 0;
    const catAccByCat = s?.ownedCatAccessoriesByCat && typeof s.ownedCatAccessoriesByCat === 'object'
      ? Object.values(s.ownedCatAccessoriesByCat).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0)
      : 0;
    const catAccOwned = catAccByCat > 0
      ? catAccByCat
      : (Array.isArray(s?.ownedCatAccessories) ? s.ownedCatAccessories.length : 0);
    const extraOutfits = Math.max(0, (Array.isArray(s?.home?.ownedOutfits) ? s.home.ownedOutfits.length : 0) - 3);
    const extraHairs = Math.max(0, (Array.isArray(s?.home?.ownedHairstyles) ? s.home.ownedHairstyles.length : 0) - 3);
    const slots = s?.slotUpgrades || {};
    const slotBuys = (slots.pots || 0) + (slots.gardenBeds || 0) + (slots.cafeTables || 0) + (slots.kettle || 0) + (slots.pot || 0) + (slots.oven || 0);
    return ghOwned + roomOwned + bgOwned + catAccOwned + extraOutfits + extraHairs + slotBuys;
  }

  // Endless multi-tier achievements (14 tracks, infinite scaling, rotating across all 4 themed chests)
  const ACHIEVEMENTS = [
    {
      id: 'study',
      icon: '📚',
      titles: ['Первые шаги в учёбе', 'Уверенный ритм', 'Сияние знаний', 'Железная воля', 'Легенда сессии', 'Магистр оранжереи', 'Архитектор знаний', 'Звезда университета'],
      baseTargets: [2, 5, 10, 18, 30],
      baseStep: 15,
      stepGrowth: 5,
      chestStartIdx: 0,
      desc: (t) => `Сдай ${t.toLocaleString('ru-RU')} учебных задач`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.totalSubmissions) || 0))
    },
    {
      id: 'harvest',
      icon: '🌿',
      titles: ['Уютный огород', 'Пышный урожай', 'Мастер теплицы', 'Цветочная фея', 'Золотые ручки', 'Хранительница сада', 'Ботаническая легенда'],
      baseTargets: [12, 28, 60, 100, 150],
      baseStep: 60,
      stepGrowth: 20,
      chestStartIdx: 1,
      desc: (t) => `Собери ${t.toLocaleString('ru-RU')} урожаев со стола`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.totalHarvests) || 0))
    },
    {
      id: 'cafe',
      icon: '☕',
      titles: ['Любимое местечко', 'Душа оранжереи', 'Уютное бистро', 'Хозяйка года', 'Звезда кофейни', 'Легендарное кафе'],
      baseTargets: [8, 20, 40, 70, 110],
      baseStep: 45,
      stepGrowth: 15,
      chestStartIdx: 3,
      desc: (t) => `Обслужи ${t.toLocaleString('ru-RU')} гостей в Кафешке`,
      getVal: (s) => Math.max(0, Math.floor((Number(s?.cafe?.totalServed) || 0) + (Number(s?.bouquetShop?.totalSold) || 0)))
    },
    {
      id: 'cats_tamed',
      icon: '🐱',
      titles: ['Два пушистых друга', 'Кошачья королева', 'Магнит для мурлык', 'Приют счастья', 'Повелительница котиков', 'Императрица мурчания'],
      baseTargets: [2, 4, 6, 8, 10],
      baseStep: 2,
      stepGrowth: 0,
      chestStartIdx: 1,
      desc: (t) => `Приручи ${t.toLocaleString('ru-RU')} котиков навсегда (100/100 ♥)`,
      getVal: (s) => Object.values(s?.cats || {}).filter((c) => c && c.permanent).length
    },
    {
      id: 'cooking',
      icon: '🍲',
      titles: ['Первая выпечка', 'Ароматная кухня', 'Шеф-кондитер', 'Мастер десертов', 'Звезда Мишлен', 'Легенда кухни'],
      baseTargets: [5, 15, 30, 50, 80],
      baseStep: 35,
      stepGrowth: 15,
      chestStartIdx: 0,
      desc: (t) => `Приготовь ${t.toLocaleString('ru-RU')} блюд или напитков на кухне`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.totalCooked) || 0))
    },
    {
      id: 'perfect_cook',
      icon: '🔥',
      titles: ['Тонкое чутьё', 'Идеальный жар', 'Золотая лопатка', 'Виртуоз плиты', 'Магия вкуса', 'Безупречный шеф'],
      baseTargets: [3, 8, 16, 28, 45],
      baseStep: 20,
      stepGrowth: 10,
      chestStartIdx: 2,
      desc: (t) => `Приготовь ${t.toLocaleString('ru-RU')} блюд с «идеальным жаром»`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.perfectDishes) || 0))
    },
    {
      id: 'cat_care',
      icon: '💖',
      titles: ['Нежные поглаживания', 'Мурлычный рай', 'Лучшая подруга котов', 'Хранительница лапок', 'Океан мурчания', 'Вечная любовь котиков'],
      baseTargets: [8, 20, 40, 70, 110],
      baseStep: 50,
      stepGrowth: 20,
      chestStartIdx: 3,
      desc: (t) => `Погладь или угости котиков ${t.toLocaleString('ru-RU')} раз`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.catCareActions) || 0))
    },
    {
      id: 'watering',
      icon: '💧',
      titles: ['Капля заботы', 'Весенний дождик', 'Живая вода', 'Садовая фея', 'Повелительница росы', 'Источник жизни'],
      baseTargets: [10, 25, 50, 90, 140],
      baseStep: 60,
      stepGrowth: 25,
      chestStartIdx: 2,
      desc: (t) => `Полей ростки из лейки ${t.toLocaleString('ru-RU')} раз`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.totalWaters) || 0))
    },
    {
      id: 'chests_opened',
      icon: '🗝️',
      titles: ['Первые сокровища', 'Ключница тайн', 'Искательница чудес', 'Коллекционерка ларцов', 'Хранительница кладов', 'Повелительница сундуков'],
      baseTargets: [4, 10, 20, 35, 55],
      baseStep: 25,
      stepGrowth: 10,
      chestStartIdx: 1,
      desc: (t) => `Открой ${t.toLocaleString('ru-RU')} сундуков через карточки учёбы`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.chestsOpened) || 0))
    },
    {
      id: 'urgent_orders',
      icon: '⚡',
      titles: ['Быстрая помощь', 'Молниеносная подача', 'Спасительница дня', 'Экспресс-хозяйка', 'Героиня кафешки', 'Легенда скорости'],
      baseTargets: [2, 5, 10, 18, 30],
      baseStep: 15,
      stepGrowth: 5,
      chestStartIdx: 0,
      desc: (t) => `Выполни ${t.toLocaleString('ru-RU')} срочных заказов дня`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.urgentOrdersDone) || 0))
    },
    {
      id: 'decor_collector',
      icon: '🏡',
      titles: ['Уютные детали', 'Стильная хозяйка', 'Дизайнер интерьеров', 'Декоратор от души', 'Муза эстетики', 'Архитектор мечты'],
      baseTargets: [10, 18, 28, 40, 54],
      baseStep: 16,
      stepGrowth: 4,
      chestStartIdx: 1,
      desc: (t) => `Собери ${t.toLocaleString('ru-RU')} предметов декора, фонов, нарядов или слотов`,
      getVal: (s) => countCollectedDecorItems(s)
    },
    {
      id: 'wealth',
      icon: '🪙',
      titles: ['Первые накопления', 'Звонкая копилка', 'Цветущий бизнес', 'Золотая оранжерея', 'Казна процветания', 'Империя уюта'],
      baseTargets: [500, 1500, 3500, 7000, 12000],
      baseStep: 6000,
      stepGrowth: 3000,
      chestStartIdx: 3,
      desc: (t) => `Заработай ${t.toLocaleString('ru-RU')} 🪙 за всё время`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.totalCoinsEarned) || 0))
    },
    {
      id: 'level_master',
      icon: '⭐',
      titles: ['Начинающая садовница', 'Опытная хозяйка', 'Мастер оранжереи', 'Хранительница солнца', 'Звёздный уровень', 'Легенда оранжереи'],
      baseTargets: [5, 10, 15, 20, 26],
      baseStep: 7,
      stepGrowth: 2,
      chestStartIdx: 2,
      desc: (t) => `Достигни ${t.toLocaleString('ru-RU')}-го уровня оранжереи`,
      getVal: (s) => Math.max(1, Math.floor(Number(s?.level) || 1))
    },
    {
      id: 'ogorod_harvest',
      icon: '🥕',
      titles: ['Первая грядка', 'Уютный огородник', 'Овощная корзина', 'Хозяйка урожая', 'Королева огорода', 'Легенда плодородия'],
      baseTargets: [4, 12, 25, 45, 75],
      baseStep: 35,
      stepGrowth: 15,
      chestStartIdx: 2,
      desc: (t) => `Собери ${t.toLocaleString('ru-RU')} овощей с грядок в Огороде`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.stats?.gardenHarvests) || 0))
    },
    {
      id: 'quizzes',
      icon: '🧠',
      titles: ['Разминка для ума', 'Острый ум', 'Мастер квизов', 'Эрудит HIT', 'Академик оранжереи', 'Непобедимый интеллект'],
      baseTargets: [4, 10, 18, 30, 45],
      baseStep: 20,
      stepGrowth: 5,
      chestStartIdx: 0,
      desc: (t) => `Пройди ${t.toLocaleString('ru-RU')} учебных мини-квизов`,
      getVal: (s) => Math.max(0, Math.floor(Number(s?.totalQuizzesCompleted) || 0))
    }
  ];

  const LEGACY_ACHIEVEMENT_TIERS = {
    sub_2: { track: 'study', tier: 1 },
    sub_5: { track: 'study', tier: 2 },
    sub_10: { track: 'study', tier: 3 },
    sub_18: { track: 'study', tier: 4 },
    sub_30: { track: 'study', tier: 5 },
    harv_12: { track: 'harvest', tier: 1 },
    harv_28: { track: 'harvest', tier: 2 },
    harv_60: { track: 'harvest', tier: 3 },
    cafe_8: { track: 'cafe', tier: 1 },
    cafe_20: { track: 'cafe', tier: 2 },
    cat_2: { track: 'cats_tamed', tier: 1 },
    cat_4: { track: 'cats_tamed', tier: 2 },
    lvl_5: { track: 'level_master', tier: 1 }
  };

  function migrateLegacyAchievementTiers(rawTiers, legacyClaimed) {
    const out = {};
    if (rawTiers && typeof rawTiers === 'object') {
      Object.entries(rawTiers).forEach(([k, v]) => {
        const n = Math.max(0, Math.floor(Number(v) || 0));
        if (n > 0) out[k] = n;
      });
    }
    if (Array.isArray(legacyClaimed)) {
      legacyClaimed.forEach((legacyId) => {
        const mapped = LEGACY_ACHIEVEMENT_TIERS[legacyId];
        if (!mapped) return;
        out[mapped.track] = Math.max(out[mapped.track] || 0, mapped.tier);
      });
    }
    return out;
  }

  function getAchievementTarget(ach, tier) {
    return buildInfiniteTarget(ach.baseTargets, ach.baseStep, ach.stepGrowth, tier);
  }

  function getAchievementTitle(ach, tier) {
    const t = Math.max(0, Math.floor(Number(tier) || 0));
    const list = ach.titles || ['Достижение'];
    if (t < list.length) return list[t];
    return `${list[list.length - 1]} · этап ${t + 1}`;
  }

  function getAchievementChest(ach, tier) {
    const t = Math.max(0, Math.floor(Number(tier) || 0));
    return CHEST_ROTATION[((ach.chestStartIdx || 0) + t) % CHEST_ROTATION.length];
  }

  function getAchievementClaimedTier(achId, st = state) {
    return Math.max(0, Math.floor(Number(st?.achievementTiers?.[achId]) || 0));
  }

  function countReadyTiersForTrack(ach, st = state) {
    const val = ach.getVal(st);
    const startTier = getAchievementClaimedTier(ach.id, st);
    let ready = 0;
    while (ready < 100 && val >= getAchievementTarget(ach, startTier + ready)) {
      ready += 1;
    }
    return ready;
  }

  function getTotalClaimedAchievementsCount(st = state) {
    return ACHIEVEMENTS.reduce((sum, ach) => sum + getAchievementClaimedTier(ach.id, st), 0);
  }

  function ensureStateStats(st = state) {
    if (!st.stats || typeof st.stats !== 'object') {
      st.stats = {
        totalCooked: 0,
        perfectDishes: 0,
        catCareActions: 0,
        totalWaters: 0,
        chestsOpened: 0,
        urgentOrdersDone: 0,
        totalCoinsEarned: 0,
        gardenHarvests: 0
      };
    }
    return st.stats;
  }

  function addEarnedCoinsStat(amount) {
    const n = Math.max(0, Number(amount) || 0);
    if (n <= 0) return;
    const st = ensureStateStats();
    st.totalCoinsEarned = Math.round((Number(st.totalCoinsEarned) || 0) + n);
  }

  const MAX_GROWTH_BUFF_MS = 60 * 60 * 1000; // Макс. 60 минут временного бафа «Рост ×2»
  const MAX_COIN_BUFF_MS = 45 * 60 * 1000;   // Макс. 45 минут временного бафа на монеты
  // Truly unpredictable café visitor pauses (3m–72m, hidden from the player!)
  function rollRandomCafeArrivalMs() {
    const r = Math.random();
    let minMin;
    let maxMin;
    if (r < 0.25) {
      minMin = 3; maxMin = 8;    // Быстро кто-то заглянул (3–8 мин)
    } else if (r < 0.55) {
      minMin = 10; maxMin = 22;  // Обычная спокойная пауза (10–22 мин)
    } else if (r < 0.80) {
      minMin = 25; maxMin = 45;  // Затишье в кафешке (25–45 мин)
    } else {
      minMin = 48; maxMin = 72;  // Долгий тихий перерыв (~час)
    }
    return Math.round((minMin + Math.random() * (maxMin - minMin)) * 60 * 1000);
  }
  const BASE_POT_COUNT = 4;
  const MAX_POT_COUNT = 9;
  const BASE_GARDEN_BEDS = 6;
  const MAX_GARDEN_BEDS = 9;
  const BASE_CAFE_TABLES = 2;
  const MAX_CAFE_TABLES = 4;

  // Expandable slots for big coins (starting at 5,000 🪙, escalating steeply each buy)
  const SLOT_UPGRADES = {
    pots: {
      id: 'pots',
      name: 'Новый горшок на столе',
      icon: '🪴',
      baseCount: BASE_POT_COUNT,
      prices: [5000, 9000, 14000, 21000, 30000],
      desc: 'Открывает дополнительное постоянное место для семян на столе оранжереи (с 4 базовых до 9 горшков сеткой 3×3).'
    },
    gardenBeds: {
      id: 'gardenBeds',
      name: 'Новая лунка на грядке',
      icon: '🥕',
      baseCount: BASE_GARDEN_BEDS,
      prices: [5000, 10000, 18000],
      desc: 'Добавляет ещё одну плодородную лунку в деревянных грядках «🥕 Огорода» (с 6 базовых до 9 овощей одновременно!).'
    },
    cafeTables: {
      id: 'cafeTables',
      name: 'Новый столик в кафешке',
      icon: '🪑',
      img: './assets/cafe-extra-table.png?v=88',
      baseCount: BASE_CAFE_TABLES,
      prices: [5000, 12000],
      desc: 'Ставит уютный деревянный столик со стулом в зале кафешки (до 4 столиков) — больше гостей и чаевых одновременно!'
    },
    kettle: {
      id: 'kettle',
      name: 'Дополнительный чайничек',
      icon: '🫖',
      baseCount: 1,
      prices: [5000, 11000, 20000],
      desc: 'Позволяет заваривать сразу несколько напитков параллельно на чайной конфорке.'
    },
    pot: {
      id: 'pot',
      name: 'Дополнительная кастрюлька',
      icon: '🍲',
      baseCount: 1,
      prices: [5000, 11000, 20000],
      desc: 'Позволяет варить несколько супов и горячих блюд одновременно.'
    },
    oven: {
      id: 'oven',
      name: 'Дополнительный противень в духовке',
      icon: '🧁',
      baseCount: 1,
      prices: [5000, 11000, 20000],
      desc: 'Позволяет печь сразу несколько тортов, пирогов и печений одновременно.'
    }
  };
  const SLOT_UPGRADE_ORDER = ['pots', 'gardenBeds', 'cafeTables', 'kettle', 'pot', 'oven'];

  const UPGRADES = [
    {
      id: 'wateringCan',
      name: 'Латунная лейка',
      icon: '🚿',
      maxLevel: 5,
      baseSun: 55,
      baseCoins: 35,
      desc: 'Усиливает каждый ручной полив из лейки на +2% (только когда тратишь заряды полива за учёбу).'
    },
    {
      id: 'sunGlass',
      name: 'Солнечное стекло',
      icon: '🪟',
      maxLevel: 5,
      baseSun: 70,
      baseCoins: 45,
      desc: 'Продлевает временный «Солнечный поток ×2» после задачи (+4 мин, до 60м) и даёт +6% ☀️ за учёбу.'
    },
    {
      id: 'richSoil',
      name: 'Плодородная почва',
      icon: '🪴',
      maxLevel: 5,
      baseSun: 60,
      baseCoins: 40,
      desc: 'Повышает шанс двойного урожая растений в корзинку (+8% за уровень, для готовки и котов).'
    },
    {
      id: 'cozyCushions',
      name: 'Мягкие подушки',
      icon: '🎀',
      maxLevel: 5,
      baseSun: 50,
      baseCoins: 35,
      desc: 'Коты гостят на 10 мин дольше и быстрее привыкают к тебе при поглаживании.'
    }
  ];

  // Perspective wooden potting table layouts (4 base pots spanning table + 5 expandable paid slots = full 3×3 grid!)
  // Verified against greenhouse-bg.jpg 5%-grid & pots_10_check.png (all 9 bases strictly inside wooden tabletop!)
  const POT_LAYOUTS = {
    // Calibrated strictly onto the grounded v167 honey-wood Greenhouse table (left 53.5%, bottom 5.5%, width 31%)
    diamond: [
      { left: '45.5%', bottom: '37.8%', width: '5.2%', z: 14, pillTop: true },
      { left: '54.2%', bottom: '39.5%', width: '5.2%', z: 14, pillTop: true },
      { left: '50.2%', bottom: '33.2%', width: '5.5%', z: 16 },
      { left: '60.5%', bottom: '35.5%', width: '5.5%', z: 17 },
      { left: '43.8%', bottom: '34.6%', width: '5.3%', z: 15, pillTop: true },
      { left: '59.5%', bottom: '40.5%', width: '5.2%', z: 15, pillTop: true },
      { left: '50.0%', bottom: '40.8%', width: '5.1%', z: 14, pillTop: true },
      { left: '54.8%', bottom: '36.2%', width: '5.4%', z: 15, pillTop: true },
      { left: '55.6%', bottom: '32.8%', width: '5.5%', z: 17 }
    ],
    line: [
      { left: '43.2%', bottom: '36.5%', width: '5.2%', z: 14, pillTop: true },
      { left: '49.5%', bottom: '37.4%', width: '5.3%', z: 15, pillTop: true },
      { left: '55.8%', bottom: '38.2%', width: '5.4%', z: 16, pillTop: true },
      { left: '62.0%', bottom: '38.8%', width: '5.4%', z: 17 },
      { left: '46.8%', bottom: '40.2%', width: '5.1%', z: 14, pillTop: true },
      { left: '53.5%', bottom: '40.8%', width: '5.2%', z: 15, pillTop: true },
      { left: '60.0%', bottom: '41.2%', width: '5.2%', z: 15, pillTop: true },
      { left: '48.8%', bottom: '33.2%', width: '5.5%', z: 16 },
      { left: '56.5%', bottom: '34.2%', width: '5.5%', z: 17 }
    ],
    corners: [
      { left: '44.5%', bottom: '38.6%', width: '5.2%', z: 14, pillTop: true },
      { left: '60.8%', bottom: '40.2%', width: '5.2%', z: 14, pillTop: true },
      { left: '48.5%', bottom: '33.0%', width: '5.5%', z: 16 },
      { left: '61.0%', bottom: '35.0%', width: '5.5%', z: 17 },
      { left: '52.8%', bottom: '40.4%', width: '5.2%', z: 15, pillTop: true },
      { left: '54.8%', bottom: '33.8%', width: '5.5%', z: 16 },
      { left: '46.2%', bottom: '35.8%', width: '5.3%', z: 15, pillTop: true },
      { left: '53.8%', bottom: '36.8%', width: '5.4%', z: 15, pillTop: true },
      { left: '60.5%', bottom: '37.6%', width: '5.4%', z: 16 }
    ]
  };

  // ===== Mini-Shop Customization Catalog (Bought with Coins 🪙) =====
  const SHOP_CATALOG = {
    walls: [
      { id: 'honey', name: 'Медовое утро', price: 0, icon: '☀️', swatch: 'linear-gradient(135deg,#fff5d6,#f5d8a8)', desc: 'Тёплый золотистый свет по умолчанию.' },
      { id: 'storm_cozy', name: 'Грозовой уют', price: 195, icon: '🌧️', swatch: 'linear-gradient(135deg,#b8ced9,#6d8ea3)', desc: 'Глубокий дождливый уютный свет для всех комнат и дождик за окнами (после покупки переносится в меню ☀️ сверху).' },
      { id: 'winter_frost', name: 'Морозный хрусталь', price: 210, icon: '❄️', swatch: 'linear-gradient(135deg,#e6f3fc,#bfdcf0)', desc: 'Мягкий зимний свет для всех комнат и падающий снег за окнами (после покупки переносится в меню ☀️ сверху).' }
    ],
    outdoor: [
      { id: 'none', name: 'Чистые стёкла', price: 0, icon: '🪟', swatch: 'linear-gradient(135deg,#f8f3e8,#e9e2d2)', desc: 'Спокойный вид на летний сад без лишнего.' },
      { id: 'xmas_arch', name: '🎄 Новогодняя хвойная арка', price: 180, img: './assets/gh2/shop-xmas-arch-morning.png?v=167', desc: 'Изящная карандашная хвойная гирлянда с бантиками, шишками и колокольчиками вдоль верхних балок оранжереи.' },
      { id: 'wisteria', name: 'Глициния и фонарики', price: 140, img: './assets/gh2/shop-garland-morning.png?v=182', desc: 'Пышные гроздья розово-сиреневой глицинии и мягкие фонарики вдоль верхних арок.' }
    ],
    table: [
      { id: 'oak', name: 'Тёплый дуб', price: 0, icon: '🪵', swatch: 'linear-gradient(135deg,#e3bd90,#c49464)', desc: 'Натуральный деревянный садовый стол.' },
      { id: 'xmas_tartan', name: '🎄 Новогодняя скатерть с остролистом', price: 190, img: './assets/flat/gh-cloth-xmas.png?v=201', desc: 'Уютная клетчатая новогодняя скатерть с кружевом и веточками остролиста на стол оранжереи.' },
      { id: 'gingham', name: 'Розовая скатерть-клетка', price: 160, img: './assets/flat/gh-cloth-gingham.png?v=201', desc: 'Уютная розово-кремовая клетчатая скатерть с кружевом.' },
      { id: 'mint_lace', name: 'Мятная кружевная скатерть', price: 210, img: './assets/flat/gh-cloth-mint.png?v=201', desc: 'Нежная шалфейно-кремовая скатерть с кружевным краем.' }
    ],
    pots: [
      { id: 'classic', name: 'Классическая керамика', price: 0, icon: '🪴', swatch: 'linear-gradient(135deg,#e8c6a6,#b8cdb5)', desc: 'Природные терракотовые и шалфейные горшочки.' },
      { id: 'porcelain', name: 'Розовый фарфор', price: 130, img: './assets/pot-skin-porcelain.png?v=164', desc: 'Нежные пудрово-розовые фарфоровые горшки с розочкой и блюдцем на каждом месте.' },
      { id: 'gold_mint', name: 'Мята с золотом', price: 180, img: './assets/pot-skin-gold_mint.png?v=164', desc: 'Шалфейно-мятные керамические горшки с золотой каёмкой и блюдцем.' },
      { id: 'celestial_gold', name: 'Звёздное золото', price: 290, img: './assets/pot-skin-celestial_gold.png?v=164', chestOnly: true, chestTier: 'sun', desc: 'Редчайшая коллекция: крем-лавандовые горшки с золотым полумесяцем и звёздочками.' }
    ],
    wateringCan: [
      { id: 'default', name: 'Жёлтая лейка', price: 0, icon: '🚿', img: './assets/gh2/starter-can-yellow-morning.png?v=181', swatch: 'linear-gradient(135deg,#ffebb3,#f2c86b)', bonusPct: 0, desc: 'Классическая жёлтая лейка на тумбе.' },
      { id: 'pink_porcelain', name: 'Розовая фарфоровая лейка', price: 140, img: './assets/gh2/shop-can-pink-morning.png?v=181', bonusPct: 1, desc: 'Нежная розовая лейка с ромашкой (+1% к каждому поливу в перерыве).' },
      { id: 'vintage_gold', name: 'Золотая лейка с бантом', price: 250, img: './assets/gh2/shop-can-gold-morning.png?v=181', bonusPct: 2, desc: 'Винтажная медово-золотая лейка (+2% к каждому поливу в перерыве).' }
    ],
    props: [
      { id: 'xmas_tree_gh', name: '🎄 Нарядная новогодняя ёлочка', price: 240, img: './assets/gh2/shop-xmas-tree-morning.png?v=198', desc: 'Пушистая новогодняя ёлочка в корзинке с бантиками, шарами, золотой звёздочкой и тёплыми огоньками.' },
      { id: 'xmas_nutcracker_gh', name: '💂 Щелкунчик на полочку', price: 155, img: './assets/gh2/shop-nutcracker-morning.png?v=167', desc: 'Сказочный расписной деревянный Щелкунчик на верхнюю полку шкафа.' },
      { id: 'xmas_figurines_gh', name: '⛄ Новогодние фигурки и снеговичок', price: 165, img: './assets/gh2/shop-figurines-morning.png?v=167', desc: 'Уютная зимняя композиция со снеговичком, мини-ёлочками и подарочком на шкафчик.' },
      { id: 'cat_bowls', name: 'Керамические мисочки для котиков', price: 165, img: './assets/gh2/shop-catbowls-morning.png?v=167', desc: 'Две пастельные керамические мисочки (корм и водичка с рыбкой) на плетёном коврике.' },
      { id: 'cat_scratcher', name: 'Когтеточка с помпоном', price: 240, img: './assets/gh2/shop-scratcher-morning.png?v=167', desc: 'Уютная деревянная когтеточка с джутом, мягкой лежанкой и розовым помпончиком.' },
      { id: 'vase_roses', name: 'Ваза с розовыми розами', price: 110, img: './assets/gh2/shop-vase-morning.png?v=184', desc: 'Поставить фарфоровую вазу с букетом роз на солнечный подоконник оранжереи.' },
      { id: 'woven_rug', name: 'Садовый фонарь и корзинка', price: 150, img: './assets/gh2/shop-lantern-morning.png?v=184', desc: 'Поставить тёплый латунный фонарик со свечой и корзинку лаванды у дверей сада.' },
      { id: 'gh_music_box', name: 'Шкатулка-теплица с розами', price: 215, chestOnly: true, chestTier: 'wood', img: './assets/decor-gh-musicbox.png?v=185', desc: 'Миниатюрная шалфейная шкатулка-оранжерея с розами, ключиком и фарфоровым кроликом на шкаф.' },
      { id: 'gh_birdcage_planter', name: 'Клетка-фонарик с плющом', price: 285, chestOnly: true, chestTier: 'sun', img: './assets/decor-gh-birdcage.png?v=183', desc: 'Ажурная подвесная клетка-террариум с плющом, розами и тёплым фонариком у верхнего окна.' },
      { id: 'xmas_star_lamp', name: '🎄 Бумажная звезда-светильник', price: 290, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/star-lamp-lit.png?v=201', place: [9, 28, 64, 11], desc: 'Резная бумажная звезда с хвойной веточкой мягко светится под крышей.' },
      { id: 'xmas_lantern', name: '🎄 Зимний фонарь со свечой', price: 210, chestOnly: true, chestTier: 'wood', season: 'ny', img: './assets/ny/lantern-lit.png?v=201', place: [5.4, 67, 11, 12], desc: 'Латунный фонарь со свечой, еловой веточкой и розовым бантом.' },
      { id: 'xmas_snowglobe', name: '🎄 Снежный шар с теплицей', price: 230, chestOnly: true, chestTier: 'floral', season: 'ny', img: './assets/ny/snowglobe.png?v=201', place: [5.4, 84, 36, 10], desc: 'Внутри шара стоит крошечная оранжерея, и над ней всегда идёт снег.' },
      { id: 'xmas_tree_mini', name: '🎄 Ёлочка в горшке', price: 250, chestOnly: true, chestTier: 'wood', season: 'ny', img: './assets/ny/tree-mini.png?v=201', place: [9.5, 27, 14, 12], desc: 'Маленькая живая ёлочка в горшке со звёздами.' },
      { id: 'xmas_curtain', name: '🎄 Штора из огоньков', price: 320, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/lights-curtain-lit.png?v=201', place: [27, 50, 56, 5], desc: 'Нити тёплых огоньков, звёздочек и снежинок на окно.' },
      { id: 'merchant_clock', name: '🕰 Винтажные карманные часики', price: 1900, merchantOnly: true, img: './assets/gh2/shop-merchant-clock-morning.png?v=181', desc: 'Редкий антиквариат от Бродячего торговца на полку оранжереи (+5% к монетам за сбор урожая).' }
    ]
  };

  // ===== Individual Shops for Bouquets, Kitchen, Cafe & Home (all with Live Try-On!) =====
  const ROOM_SHOP_CATALOG = {
    bouquets: {
      title: '🛍 Магазин мастерской букетов',
      intro: 'Украшай цветочную стойку и открывай красивую упаковку для букетов!',
      themes: [],
      styleLabel: 'Упаковка и ленты (повышают цену букетов)',
      styles: [
        { id: 'craft', name: 'Крафт-бумага', price: 0, icon: '🎀', bonus: 0, swatch: 'linear-gradient(135deg,#f4e4ce,#dec3a0)', desc: 'Уютная натуральная бумага с бантиком.' },
        { id: 'silk', name: 'Шёлковые ленты', price: 170, img: './assets/style-bq-silk.png?v=88', bonus: 0.10, desc: 'Деревянные катушки с пастельными шёлковыми лентами и ножницами на стойке (+10% к букетам!).' },
        { id: 'royal', name: 'Кружевная вуаль', price: 270, img: './assets/style-bq-royal.png?v=88', bonus: 0.20, desc: 'Рулон кремового кружева с бантом и шкатулка жемчужных булавок на стойке (+20% к букетам!).' }
      ],
      props: [
        { id: 'florist_sign', name: 'Штендер «Свежие цветы»', price: 130, img: './assets/decor-bq-easel.png?v=88', css: 'room-bouquets-easel', desc: 'Мятно-кремовый деревянный штендер с акварельным букетом у входа.' },
        { id: 'ribbon_wreath', name: 'Венок из сухоцветов на дверь', price: 155, img: './assets/decor-bq-wreath.png?v=183', css: 'room-bouquets-wreath', desc: 'Нежный венок из роз, лаванды и шёлкового банта прямо на стеклянной двери.' },
        { id: 'petals_shower', name: 'Дождь из лепестков', price: 210, icon: '🌸', chestOnly: true, chestTier: 'floral', swatch: 'linear-gradient(135deg,#ffe4ee,#fff4dd)', desc: 'Парящие розовые лепестки пионов по всей мастерской.' }
      ]
    },
    kitchen: {
      title: '🛍 Магазин кухни',
      intro: 'Настраивай уют кухни и покупай красивую посуду для более дорогих блюд!',
      themes: [],
      styleLabel: 'Посуда и подача (повышают цену блюд)',
      styles: [
        { id: 'ceramic', name: 'Домашняя керамика', price: 0, icon: '🍽️', bonus: 0, swatch: 'linear-gradient(135deg,#f8efe4,#e6d4bc)', desc: 'Классические уютные тарелки.' },
        { id: 'porcelain', name: 'Фарфор с розами', price: 185, img: './assets/style-kt-porcelain.png?v=178', bonus: 0.10, desc: 'Фарфоровый чайник, тарелочки и чашка с розочками прямо на острове (+10% к цене блюд!).' },
        { id: 'copper', name: 'Медная посуда шефа', price: 290, img: './assets/style-kt-copper.png?v=178', bonus: 0.20, desc: 'Винтажный медный сотейник и половник в керамической подставке (+20% к цене блюд!).' }
      ],
      props: [
        { id: 'xmas_arch_kt', name: '🎄 Новогодняя хвойная гирлянда', price: 180, img: './assets/decor-xmas-arch-kt.png?v=182', css: 'decor-xmas-arch-kt', desc: 'Тонкая хвойная гирлянда с бантиками вдоль верхних балок и арки кухни — не закрывает полки и посуду.' },
        { id: 'xmas_runner_kt', name: '🎄 Новогодний раннер на остров', price: 165, img: './assets/decor-xmas-runner-kt.png?v=177', css: 'decor-xmas-runner-kt', desc: 'Уютная клетчатая новогодняя дорожка с кружевным краем и веточками остролиста прямо на кухонном острове.' },
        { id: 'xmas_rug_kt', name: '🎄 Новогодний коврик на пол', price: 155, img: './assets/decor-xmas-rug-kt.png?v=198', css: 'decor-xmas-rug-kt', desc: 'Уютный плетёный клетчатый новогодний коврик со снежинками и кисточками на полу у духовки.' },
        { id: 'xmas_towels_kt', name: '🧣 Новогодние полотенечка на духовку', price: 135, img: './assets/decor-xmas-towels-kt.png?v=177', css: 'decor-xmas-towels-kt', desc: 'Льняные клетчатые новогодние полотенечка с веточкой ели прямо на ручке духовки.' },
        { id: 'xmas_gingerbread_kt', name: '🍪 Пряничный домик на остров', price: 190, img: './assets/decor-xmas-gingerbread-kt.png?v=185', css: 'decor-xmas-gingerbread-kt', desc: 'Уютный имбирный пряничный домик в глазури на деревянном острове кухни.' },
        { id: 'xmas_nutcracker_kt', name: '💂 Щелкунчик на кухню', price: 150, img: './assets/decor-xmas-nutcracker-kt.png?v=167', css: 'decor-xmas-nutcracker-kt', desc: 'Винтажный резной деревянный Щелкунчик на деревянной столешнице рядом с тостером.' },
        { id: 'kitchen_fairy_lights', name: 'Тёплая гирлянда-фонарики', price: 175, img: './assets/decor-kt-fairy.png?v=199', litImg: './assets/decor-kt-fairy-lit.png?v=199', css: 'room-fairy-lights', desc: 'Уютная нить тёплых золотых фонариков под балками кухни — мягко освещает комнату в дождь, снег и на закате.' },
        { id: 'kitchen_cat_jar', name: 'Баночка с печеньем для котиков', price: 160, img: './assets/decor-kt-catjar.png?v=167', css: 'room-kitchen-catjar', desc: 'Стеклянная баночка с розовой крышкой-ушками и печеньками-рыбками на столешнице.' },
        { id: 'bakery_stand', name: 'Клубничный торт под колпаком на остров', price: 145, img: './assets/decor-kt-cakestand.png?v=200', css: 'room-kitchen-cakestand', desc: 'Фарфоровая подставка под стеклом с клубничным тортом.' },
        { id: 'herb_bundle', name: 'Связка трав и медная сковородка', price: 165, img: './assets/decor-kt-herbs.png?v=195', css: 'room-kitchen-herbs', desc: 'Ароматная лаванда, розмарин, ромашка и сковородка под балкой.' },
        { id: 'kitchen_bread_basket', name: 'Корзинка с багетами и травами', price: 195, chestOnly: true, chestTier: 'wood', img: './assets/decor-kt-basket.png?v=165', css: 'room-kitchen-breadbasket', desc: 'Плетёная корзинка с хрустящими мини-багетами, розмарином и маслёнкой на край кухонного острова.' },
        { id: 'kitchen_herb_clock', name: 'Винтажные часы с ромашками', price: 210, chestOnly: true, chestTier: 'wood', img: './assets/decor-kt-clock.png?v=208', place: [6.4, 33.0, 58.0, 7], desc: 'Уютные настенные часики с венком из ромашек и лаванды на кухонную стену.' },
        { id: 'xmas_candles', name: '🎄 Свечи на срезе дерева', price: 220, img: './assets/ny/candles-lit.png?v=201', place: [7.6, 72, 42, 11], desc: 'Три свечи, корица, апельсин и веточки ели.' },
        { id: 'xmas_wreath', name: '🎄 Хвойный венок с апельсинами', price: 240, chestOnly: true, chestTier: 'floral', season: 'ny', img: './assets/ny/wreath.png?v=201', place: [8, 63.5, 65, 7], desc: 'Пышный венок с дольками апельсина, шишками и бантом.' },
        { id: 'xmas_stockings', name: '🎄 Носочки для подарков', price: 230, img: './assets/ny/stockings.png?v=201', place: [14, 32, 56, 7], desc: 'Три вязаных носочка на полочке с хвоей.' },
        { id: 'xmas_advent', name: '🎄 Домик-календарь', price: 300, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/advent.png?v=201', place: [10.5, 88, 20, 8], desc: 'Деревянный домик с ящичками, по одному на каждый день декабря.' },
        { id: 'merchant_suncatcher', name: '🎐 Стеклянный ловец солнца', price: 1700, merchantOnly: true, img: './assets/merchant-decor-suncatcher.png?v=152', css: 'room-kitchen-merchant-suncatcher', desc: 'Эксклюзив Бродячего торговца на кухонное окно (+5% к ценности всех блюд).' }
      ]
    },
    cafe: {
      title: '🛍 Магазин кафешки',
      intro: 'Создавай атмосферу в кафешке и поднимай чаевые от гостей!',
      themes: [],
      styleLabel: 'Сервировка столиков (повышает чаевые)',
      styles: [
        { id: 'bistro', name: 'Уютное бистро', price: 0, icon: '☕', bonus: 0, swatch: 'linear-gradient(135deg,#f7ead9,#e3ccb0)', desc: 'Классическая сервировка кафе.' },
        { id: 'lace', name: 'Кружевные салфетки', price: 195, img: './assets/style-cf-lace.png?v=198', bonus: 0.12, desc: 'Вязаные салфетки, розовые бантики и вазочки с розами на столиках кафе (+12% к чаевым!).' },
        { id: 'porcelain', name: 'Фарфоровый сервиз', price: 320, img: './assets/style-cf-porcelain.png?v=198', bonus: 0.22, desc: 'Деревянные подносы с цветочным фарфоровым сервизом на столиках кафе (+22% к чаевым!).' }
      ],
      props: [
        { id: 'xmas_arch_cf', name: '🎄 Новогодние арки и гирлянды кафе', price: 185, img: './assets/decor-xmas-arch-cf.png?v=182', css: 'decor-xmas-arch-cf', desc: 'Изящная хвойная гирлянда с бантиками вдоль потолочных балок кафешки.' },
        { id: 'xmas_tree_cf', name: '🎄 Новогодняя ёлочка в уголок кафе', price: 245, img: './assets/decor-xmas-tree-cf.png?v=198', css: 'decor-xmas-tree-cf', desc: 'Высокая пушистая новогодняя ёлочка в корзинке на полу в уголке у окна кафешки.' },
        { id: 'xmas_nutcracker_cf', name: '💂 Щелкунчик на стойку кафе', price: 155, img: './assets/decor-xmas-nutcracker-cf.png?v=167', css: 'decor-xmas-nutcracker-cf', desc: 'Винтажный резной деревянный Щелкунчик на деревянной крышке витрины кафе.' },
        { id: 'xmas_figurines_cf', name: '⛄ Зимние фигурки на подоконник', price: 165, img: './assets/decor-xmas-figurines-cf.png?v=167', css: 'decor-xmas-figurines-cf', desc: 'Уютный снеговичок, мини-ёлочки и подарочек на подоконнике кафешки.' },
        { id: 'cafe_table_candles', name: 'Свечки на столиках гостей', price: 165, img: './assets/decor-cf-candle.png?v=183', desc: 'Уютные горящие свечки на пастельных блюдцах с лавандой на каждом столике кафешки — мягко освещают зал!' },
        { id: 'cafe_cat_house', name: 'Плетёный домик для котиков', price: 260, img: './assets/decor-cf-cathouse.png?v=167', css: 'room-cafe-cathouse', fg: true, desc: 'Уютный круглый плетёный домик с кошачьими ушками и мягкой розовой подушечкой внутри.' },
        { id: 'cafe_cat_cushions', name: 'Стёганые подушки-пуфы', price: 190, img: './assets/decor-cf-cushions.png?v=146', css: 'room-cafe-cushions', desc: 'Стопка из двух мягких пастельных стёганых подушек с кисточками на полу кафе.' },
        { id: 'cafe_chalkboard', name: 'Пастельное меню на стену', price: 150, img: './assets/decor-cf-menu.png?v=190', css: 'room-cafe-menu', desc: 'Нежная акварельная табличка в светлой раме с чашечкой кофе и тортиком.' },
        { id: 'cafe_gramophone', name: 'Винтажная настольная лампа', price: 185, img: './assets/decor-cf-lamp.png?v=198', css: 'room-cafe-lamp', desc: 'Тёплая лампа с кремовым абажуром и вазочка с розочками на стойке.' },
        { id: 'fairy_lights_cafe', name: 'Огоньки звёздной гирлянды', price: 310, img: './assets/decor-cf-fairy.png?v=199', litImg: './assets/decor-cf-fairy-lit.png?v=199', css: 'room-fairy-lights', chestOnly: true, chestTier: 'sun', desc: 'Волшебные тёплые огоньки и звёздные блики под потолком.' },
        { id: 'cafe_flower_basket', name: 'Корзина с пионами на подоконник', price: 225, chestOnly: true, chestTier: 'floral', img: './assets/decor-cf-basket.png?v=183', css: 'room-cafe-flowerbasket', desc: 'Плетёная корзинка с пионами, ромашками, лавандой и розовым бантом на окно кафешки.' },
        { id: 'xmas_fireplace', name: '🎄 Камин с гирляндой', price: 380, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/fireplace-mini.png?v=201', place: [18, 50, 21, 5], desc: 'Настоящий живой огонь, хвойная гирлянда и носочки.' },
        { id: 'xmas_tree_tall', name: '🎄 Высокая ёлка с бантами', price: 360, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/tree-tall-lit.png?v=201', place: [14.5, 67, 18, 6], desc: 'Ёлка до самых балок: банты, шары и дольки апельсина.' },
        { id: 'xmas_gifts', name: '🎄 Горка подарков', price: 210, img: './assets/ny/gifts-pile.png?v=201', place: [9.5, 42, 8, 12], desc: 'Коробки в клетку и крафтовой бумаге, перевязанные лентами.' },
        { id: 'xmas_cushions', name: '🎄 Зимние подушки и плед', price: 200, chestOnly: true, chestTier: 'floral', season: 'ny', img: './assets/ny/cushions.png?v=201', place: [11, 82, 31.5, 10], desc: 'Вязаная подушка с ёлочкой, подушка в клетку и тёплый плед.' },
        { id: 'xmas_garland_lights', name: '🎄 Гирлянда со звёздами', price: 260, chestOnly: true, chestTier: 'floral', season: 'ny', img: './assets/ny/lights-garland-lit.png?v=201', place: [34, 50, 70, 11], desc: 'Длинная нить со звёздами, снежинками и тёплыми лампочками.' },
        { id: 'merchant_teapot', name: '🫖 Фарфоровый чайничек с колокольчиками', price: 1800, merchantOnly: true, img: './assets/merchant-decor-teapot.png?v=198', css: 'room-cafe-merchant-teapot', desc: 'Эксклюзив Бродячего торговца на стойку кафе (+5% к чаевым гостей).' }
      ]
    },
    ogorod: {
      title: '🛍 Магазин огорода',
      intro: 'Украшай уютный огород и открывай новые лунки на грядках!',
      themes: [],
      props: [
        { id: 'xmas_arch_og', name: '🎄 Новогодние гирлянды оранжереи и калитки', price: 165, img: './assets/decor-xmas-arch-og.png?v=182', css: 'decor-xmas-arch-og', desc: 'Хвойные гирлянды с бантиками на крыше входа в оранжерею и на деревянной арке садовой калитки.' },
        { id: 'xmas_tree_og', name: '🎄 Новогодняя ёлочка у входа в оранжерею', price: 220, img: './assets/decor-xmas-tree-og.png?v=198', css: 'decor-xmas-tree-og', desc: 'Нарядная садовая ёлочка со звёздочкой прямо у стеклянных дверей оранжереи.' },
        { id: 'xmas_snowman_og', name: '⛄ Снеговичок и фонарик у лавочки', price: 180, img: './assets/decor-xmas-snowman-og.png?v=191', css: 'decor-xmas-snowman-og', desc: 'Добродушный снеговичок в вязаном шарфе с тёплым фонариком рядом с лавочкой.' },
        { id: 'xmas_lamppost', name: '🎄 Фонарный столб в снегу', price: 320, img: './assets/ny/og-lamppost-lit.png?v=201', place: [8, 39, 20, 7], desc: 'Чугунный фонарь с хвойной гирляндой и красным бантом.' },
        { id: 'xmas_mailbox', name: '🎄 Почтовый ящик для писем', price: 230, img: './assets/ny/og-mailbox.png?v=201', place: [8, 85, 19, 6], desc: 'Ящик со снежной шапкой, полный новогодних писем.' },
        { id: 'xmas_reindeer', name: '🎄 Плетёный олень с огоньками', price: 340, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/og-reindeer.png?v=201', place: [13, 22, 9, 12], desc: 'Олень из лозы в тёплом шарфе и с гирляндой на рогах.' },
        { id: 'xmas_sleigh', name: '🎄 Сани с подарками', price: 330, chestOnly: true, chestTier: 'sun', season: 'ny', img: './assets/ny/og-sleigh.png?v=201', place: [19, 52, 10, 13], desc: 'Деревянные сани с подарками, пледом и веточками ели.' },
        { id: 'xmas_tree_snow', name: '🎄 Заснеженная ёлка', price: 300, chestOnly: true, chestTier: 'floral', season: 'ny', img: './assets/ny/tree-outdoor-snow.png?v=201', place: [17, 70, 24, 5], desc: 'Высокая садовая ёлка под снегом, в шишках и огоньках.' },
        { id: 'ogorod_birdhouse', name: 'Садовый скворечник с розой', price: 220, chestOnly: true, chestTier: 'floral', img: './assets/decor-og-birdhouse.png?v=209', place: [5.5, 79.0, 34.2, 6], desc: 'Уютный шалфейный скворечник на деревянном столбике с вьющейся розочкой у забора.' },
        { id: 'merchant_sundial', name: '🌞 Садовые солнечные часы', price: 1750, merchantOnly: true, img: './assets/merchant-decor-sundial.png?v=196', css: 'room-ogorod-merchant-sundial', desc: 'Эксклюзив Бродячего торговца на садовую дорожку огорода (+5% к монетам за сбор урожая с грядок).' }
      ]
    },
    study: {
      title: '🛍 Магазин учебной',
      intro: 'Обставь учебную комнату, чтобы за стол хотелось садиться.',
      themes: [],
      props: [
        { id: 'study_globe', name: 'Глобус на подставке', price: 160, img: './assets/study/globe.png?v=211', place: [4.6, 49.5, 34, 11], desc: 'Старый глобус в тёплой латунной дуге для стола.' },
        { id: 'study_clock', name: 'Круглые настенные часы', price: 130, img: './assets/study/clock.png?v=211', place: [5.2, 48.6, 62, 6], desc: 'Деревянные часы над столом.' },
        { id: 'study_pinboard', name: 'Пробковая доска с цветами', price: 190, img: './assets/study/pinboard.png?v=211', place: [12.5, 58.5, 57, 6], desc: 'Сухоцветы, ленточки и карточки для заметок.' },
        { id: 'study_armchair', name: 'Розовое кресло с пледом', price: 260, img: './assets/study/armchair.png?v=211', place: [14.5, 21, 15, 9], desc: 'Мягкое кресло для чтения у окна.' },
        { id: 'study_ficus', name: 'Фикус в кремовом горшке', price: 150, img: './assets/study/ficus.png?v=211', place: [8.4, 9, 16, 8], desc: 'Высокий фикус для светлого угла.' },
        { id: 'study_rug', name: 'Плетёный зелёный ковёр', price: 210, img: './assets/study/rug.png?v=211', place: [30, 57, 6, 4], desc: 'Овальный ковёр под письменный стол.' },
        { id: 'study_telescope', name: 'Латунный телескоп', price: 330, chestOnly: true, chestTier: 'sun', img: './assets/study/item-a.png?v=211', place: [11, 86.6, 14, 9], desc: 'Телескоп на деревянной треноге.' },
        { id: 'study_herbarium', name: 'Полка с гербарием', price: 240, chestOnly: true, chestTier: 'floral', img: './assets/study/item-b.png?v=211', place: [13, 38, 66, 7], desc: 'Полка с цветами в рамках и книжками.' },
        { id: 'study_ladder', name: 'Библиотечная лесенка', price: 250, chestOnly: true, chestTier: 'floral', img: './assets/study/item-c.png?v=211', place: [7.4, 46, 17, 7], desc: 'Лесенка на колёсиках для верхних полок.' },
        { id: 'study_gramophone', name: 'Граммофон на столике', price: 340, chestOnly: true, chestTier: 'sun', img: './assets/study/item-d.png?v=211', place: [9.6, 74.5, 14.5, 9], desc: 'Граммофон и стопка пластинок.' },
        { id: 'study_book_garden', name: 'Книга с бумажным садом', price: 290, chestOnly: true, chestTier: 'sun', img: './assets/study/item-e.png?v=211', place: [6.2, 20, 37.6, 7], desc: 'Раскрытая книга, внутри которой растёт сад.' },
        { id: 'study_xmas_garland', name: '🎄 Хвойная гирлянда с огоньками', price: 185, season: 'ny', img: './assets/study/xmas-garland.png?v=219', place: [37, 50.0, 72.5, 6], light: { kind: 'string', at: [[0.042, 0.318], [0.114, 0.545], [0.152, 0.402], [0.21, 0.24], [0.268, 0.398], [0.276, 0.775], [0.304, 0.84], [0.338, 0.735], [0.427, 0.545], [0.65, 0.872], [0.732, 0.365], [0.84, 0.22], [0.865, 0.555], [0.942, 0.382]] }, desc: 'Пушистая еловая гирлянда с пыльно-розовыми бантиками, шишками и тёплыми огоньками под потолком учебной.' },
        { id: 'study_xmas_tree', name: '🎄 Новогодняя ёлочка в корзинке', price: 255, season: 'ny', img: './assets/study/xmas-tree.png?v=219', place: [14.2, 91.5, 16.0, 8], light: { kind: 'tree', at: [[0.495, 0.048], [0.505, 0.148], [0.642, 0.2], [0.44, 0.225], [0.34, 0.256], [0.61, 0.312], [0.482, 0.354], [0.725, 0.346], [0.314, 0.41], [0.672, 0.416], [0.496, 0.458], [0.276, 0.53], [0.48, 0.556], [0.716, 0.548], [0.148, 0.656], [0.23, 0.692], [0.64, 0.722], [0.768, 0.702], [0.902, 0.67]] }, desc: 'Уютная новогодняя ёлочка в плетёной корзинке с бантиками, огоньками и маленькими подарками.' },
        { id: 'study_xmas_wreath', name: '🎄 Хвойный венок с апельсинами', price: 210, chestOnly: true, chestTier: 'wood', season: 'ny', img: './assets/study/xmas-wreath.png?v=219', place: [10.0, 50.0, 50.5, 6], desc: 'Ароматный венок из веточек ели, сушёных апельсинов, корицы и кремового банта на стену учебной.' },
        { id: 'study_xmas_snowglobe', name: '🎄 Снежный шар с книгами и лампой', price: 260, chestOnly: true, chestTier: 'floral', season: 'ny', img: './assets/study/xmas-snowglobe.png?v=219', place: [5.2, 23.0, 36.2, 8], light: { kind: 'paper', at: [[0.429, 0.33]] }, desc: 'Волшебный снежный шар со стопкой книг, уютной лампой и заснеженной ёлочкой.' }
      ]
    },
    home: {
      title: '🛍 Магазин домика',
      intro: 'Выбирай наряды, причёски и уютный декор — всё можно примерить!',
      themes: [],
      props: [
        { id: 'home_plush', name: 'Плюшевый мишка на диванчике', price: 145, img: './assets/decor-hm-plush.png?v=88', css: 'room-home-plush', desc: 'Вязаный карамельный мишка в розовом шарфике со звёздочкой на диване.' },
        { id: 'home_books', name: 'Стопка книг со свечкой', price: 135, img: './assets/decor-hm-books.png?v=88', css: 'room-home-books', desc: 'Три пастельные книжки с закладкой и тёплой свечой на круглом столике.' },
        { id: 'home_dreamcatcher', name: 'Ловец снов со звёздочками', price: 175, img: './assets/decor-hm-mobile.png?v=198', css: 'room-home-mobile', desc: 'Фетровый полумесяц с подвесными звёздочками и помпонами над окном.' }
      ]
    }
  };

  // ===== Multi-Room World Catalogs (Greenhouse, Ogorod, Kitchen, Cafe — v124) =====
  const ZONE_IDS = ['greenhouse', 'ogorod', 'kitchen', 'cafe', 'study'];
  // Cats live everywhere except the study room
  const CAT_ZONE_IDS = ZONE_IDS.filter((z) => z !== 'study');
  const STUDY_CHEST_MS = 30 * 60 * 1000; // One chest for every 30 minutes without distractions
  const STUDY_DEFAULT_ITEMS = ['st_desk', 'st_bookcase', 'st_books', 'st_lamp', 'st_plant'];

  const ZONES = {
    greenhouse: { id: 'greenhouse', name: 'Оранжерея', icon: '🌿', bg: './assets/flat/shell-greenhouse.png?v=168' },
    ogorod:     { id: 'ogorod',     name: 'Огород',    icon: '🥕', bg: './assets/flat/shell-ogorod-summer.jpg?v=168' },
    kitchen:    { id: 'kitchen',    name: 'Кухня',     icon: '🍲', bg: './assets/flat/shell-kitchen.png?v=168' },
    cafe:       { id: 'cafe',       name: 'Кафешка',   icon: '☕', bg: './assets/flat/shell-cafe.png?v=168' },
    study:      { id: 'study',      name: 'Учебная',   icon: '📖', bg: './assets/flat/shell-study.png?v=211' }
  };

  // Flat straight-on empty rooms + transparent seasonal window views (v168!)
  const ROOM_BACKGROUNDS = {
    greenhouse: [
      { id: 'sky',     name: 'Чистое голубое небо', icon: '☁️', price: 0, img: './assets/gh2/out-sky-morning.jpg?v=169', desc: 'Мягкое чистое голубое небо за прозрачными стёклами.' },
      { id: 'default', name: 'Солнечное лето', icon: '☀️', price: 0, img: './assets/gh2/out-summer-morning.jpg?v=169', desc: 'Базовый летний вид на зелёный цветущий сад.' },
      { id: 'sakura',  name: 'Цветение сакуры', icon: '🌸', price: 0, img: './assets/gh2/out-sakura-morning.jpg?v=169', desc: 'За всеми арками пышно цветёт розовая сакура.' },
      { id: 'rain',    name: 'Дождливый уют',   icon: '🌧️', price: 0, img: './assets/gh2/out-rain-morning.jpg?v=169', desc: 'Мягкий дождь и влажный изумрудный сад за окнами.' },
      { id: 'winter',  name: 'Зимняя сказка',   icon: '❄️', price: 0, img: './assets/gh2/out-winter-morning.jpg?v=169', desc: 'Заснеженные ели и зимнее небо за окнами.' }
    ],
    cafe: [
      { id: 'sky',     name: 'Чистое небо',     icon: '☁️', price: 0, img: './assets/gh2/out-sky-morning.jpg?v=169', desc: 'Чистое светлое небо за арочными окнами кафе.' },
      { id: 'default', name: 'Летнее кафе',     icon: '☀️', price: 0, img: './assets/gh2/out-summer-morning.jpg?v=169', desc: 'Солнечный летний сад за арочными окнами кафе.' },
      { id: 'sakura',  name: 'Цветение сакуры', icon: '🌸', price: 0, img: './assets/gh2/out-sakura-morning.jpg?v=169', desc: 'За всеми арочными окнами цветёт розовая сакура.' },
      { id: 'rain',    name: 'Дождливый уют',   icon: '🌧️', price: 0, img: './assets/gh2/out-rain-morning.jpg?v=169', desc: 'Уютный дождик за арочными окнами кофейни.' },
      { id: 'winter',  name: 'Зимняя сказка',   icon: '❄️', price: 0, img: './assets/gh2/out-winter-morning.jpg?v=169', desc: 'Заснеженные ели и падающий снег за окнами.' }
    ],
    kitchen: [
      { id: 'sky',     name: 'Чистое небо',     icon: '☁️', price: 0, img: './assets/gh2/out-sky-morning.jpg?v=169', desc: 'Светлое небо за кухонным окном.' },
      { id: 'default', name: 'Утренняя кухня',  icon: '☀️', price: 0, img: './assets/gh2/out-summer-morning.jpg?v=169', desc: 'Светлый летний сад за кухонным окном.' },
      { id: 'sakura',  name: 'Цветение сакуры', icon: '🌸', price: 0, img: './assets/gh2/out-sakura-morning.jpg?v=169', desc: 'Розовые ветки сакуры за кухонным окном.' },
      { id: 'rain',    name: 'Дождливый уют',   icon: '🌧️', price: 0, img: './assets/gh2/out-rain-morning.jpg?v=169', desc: 'Тихий дождь за окном кухни.' },
      { id: 'winter',  name: 'Зимняя пекарня',  icon: '❄️', price: 0, img: './assets/gh2/out-winter-morning.jpg?v=169', desc: 'Живой снегопад и заснеженные ёлки за окном.' }
    ],
    study: [
      { id: 'sky',     name: 'Чистое небо',     icon: '☁️', price: 0, img: './assets/gh2/out-sky-morning.jpg?v=169', desc: 'Спокойное светлое небо за окнами учебной.' },
      { id: 'default', name: 'Летний сад',      icon: '☀️', price: 0, img: './assets/gh2/out-summer-morning.jpg?v=169', desc: 'Зелёный сад за окнами учебной.' },
      { id: 'sakura',  name: 'Цветение сакуры', icon: '🌸', price: 0, img: './assets/gh2/out-sakura-morning.jpg?v=169', desc: 'Розовая сакура за окнами учебной.' },
      { id: 'rain',    name: 'Дождливый уют',   icon: '🌧️', price: 0, img: './assets/gh2/out-rain-morning.jpg?v=169', desc: 'Тихий дождь, под который хорошо учиться.' },
      { id: 'winter',  name: 'Зимний сад',      icon: '❄️', price: 0, img: './assets/gh2/out-winter-morning.jpg?v=169', desc: 'Заснеженные ели за окнами учебной.' }
    ],
    ogorod: [
      { id: 'default', name: 'Солнечный огород', icon: '☀️', price: 0, img: './assets/flat/shell-ogorod-summer.jpg?v=169', desc: 'Тёплый летний пустой двор с оранжереей.' },
      { id: 'sakura',  name: 'Цветение сакуры',  icon: '🌸', price: 0, img: './assets/flat/shell-ogorod-sakura.jpg?v=169', desc: 'Сад в цветущей розовой сакуре и лепестках.' },
      { id: 'rain',    name: 'Дождливый уют',    icon: '🌧️', price: 0, img: './assets/flat/shell-ogorod-rain.jpg?v=169', desc: 'Тихий дождик, влажная дорожка и уютная оранжерея.' },
      { id: 'winter',  name: 'Зимний огород',    icon: '❄️', price: 0, img: './assets/flat/shell-ogorod-winter.jpg?v=169', desc: 'Пушистый снег на крыше оранжереи и чистой лужайке.' }
    ]
  };

  // Buyable New Year Holiday Gourmet Cat Treats (each cat has a signature favorite!)
  const NEW_YEAR_CAT_TREATS = [
    {
      id: 'ny_salmon',
      name: 'Новогодний лососёвый тарт',
      icon: '🐟',
      price: 85,
      img: './assets/treat-ny-salmon.png?v=125',
      favCats: ['peach', 'mochi'],
      desc: 'Сливочный новогодний мини-киш с лососем, укропом и клюквинкой — особенно обожают Персик и Моти!'
    },
    {
      id: 'ny_milk',
      name: 'Тёплое молочко с зефирками',
      icon: '☕',
      price: 80,
      img: './assets/treat-ny-milk.png?v=125',
      favCats: ['zefir', 'cloud'],
      desc: 'Кружечка тёплого сливочного молочка с розовыми зефирками и корицей — зимний фаворит Зефирки и Облачка!'
    },
    {
      id: 'ny_gingerfish',
      name: 'Имбирные рыбки в глазури',
      icon: '🍪',
      price: 75,
      img: './assets/treat-ny-gingerfish.png?v=125',
      favCats: ['muffin', 'noir'],
      desc: 'Хрустящие пряничные рыбки с белой глазурью и веточкой остролиста — любимое угощение Маффина и Уголька!'
    },
    {
      id: 'ny_pate',
      name: 'Праздничный паштет с клюквой',
      icon: '🍖',
      price: 90,
      img: './assets/treat-ny-pate.png?v=125',
      favCats: ['baron', 'minty'],
      desc: 'Нежный запечённый новогодний паштет с розмарином и клюквой — выбор гурманов Барона и Мятки!'
    },
    {
      id: 'ny_pudding',
      name: 'Звёздный сливочный пудинг',
      icon: '🍮',
      price: 95,
      img: './assets/treat-ny-pudding.png?v=125',
      favCats: ['stella', 'miso'],
      desc: 'Воздушный ванильный новогодний пудинг со звёздочками и мятой — волшебное лакомство Стеллы и Матча!'
    },
    {
      id: 'ny_mandarin',
      name: 'Медовые кексики-мандаринки',
      icon: '🍊',
      price: 95,
      img: './assets/treat-ny-mandarin.png?v=125',
      favCats: ['yuzu', 'bumble'],
      desc: 'Ароматные зимние медовые кексики со сливочным кремом и долькой сладкого мандарина!'
    }
  ];

  function getHolidayTreatById(treatId) {
    return NEW_YEAR_CAT_TREATS.find((t) => t.id === treatId) || null;
  }

  function getFavoriteHolidayTreatForCat(catId) {
    return NEW_YEAR_CAT_TREATS.find((t) => Array.isArray(t.favCats) && t.favCats.includes(catId)) || NEW_YEAR_CAT_TREATS[0];
  }

  // Dry colored-pencil baked-in cat looks (v137 — 4 bespoke full-cat redrawn sprites per cat, ZERO floating stickers!)
  const CAT_ACCESSORIES = [
    // --- Персик ---
    { id: 'peach_wreath',     catId: 'peach',  group: 'signature', name: 'Персиковый веночек',         icon: '🍑', price: 210, img: './assets/cats/peach/peach_wreath.webp?v=197',     desc: 'Нежный веночек из цветов персика и мини-персика, врисованный прямо в рыжую шёрстку Персика.' },
    { id: 'peach_starfish',   catId: 'peach',  group: 'signature', name: 'Морская звёздочка на капюшон',icon: '⭐', price: 240, img: './assets/cats/peach/peach_starfish.webp?v=197',   desc: 'Коралловая морская звёздочка с жемчужинкой, аккуратно пришитая на его вязаную шапочку-акулу.' },
    { id: 'peach_xmas',       catId: 'peach',  group: 'holiday',   name: 'Новогодний колпачок Персика', icon: '🎄', price: 260, img: './assets/cats/peach/peach_xmas.webp?v=197',       desc: 'Уютный вязаный красно-кремовый колпачок с помпоном и зимний шарфик для самого сонного котика.' },
    { id: 'peach_ny_sweater', catId: 'peach', group: 'holiday', name: 'Снежный свитер Персика', icon: '🎄', price: 270, img: './assets/cats/peach/peach_ny_sweater.webp?v=203', desc: 'Мятный вязаный свитер со снежинками: в таком спят до самой весны.' },
    { id: 'peach_bow',        catId: 'peach',  group: 'classic',   name: 'Нежный розовый бантик',       icon: '🎀', price: 150, img: './assets/cats/peach/peach_bow.webp?v=197',        desc: 'Пудрово-розовый шёлковый бантик за рыжим ушком Персика.' },

    // --- Зефирка ---
    { id: 'zefir_peony',      catId: 'zefir',  group: 'signature', name: 'Пионовый бантик Зефирки',     icon: '🌸', price: 220, img: './assets/cats/zefir/zefir_peony.webp?v=197',      desc: 'Пышный пудровый пион с лентами, вшитый в её розовый вязаный чепчик.' },
    { id: 'zefir_pearls',     catId: 'zefir',  group: 'signature', name: 'Жемчужная диадема',           icon: '🤍', price: 270, img: './assets/cats/zefir/zefir_pearls.webp?v=197',     desc: 'Изящная жемчужная тиара между белоснежными ушками.' },
    { id: 'zefir_xmas',       catId: 'zefir',  group: 'holiday',   name: 'Зимний капюшон с мехом',      icon: '🎄', price: 260, img: './assets/cats/zefir/zefir_xmas.webp?v=197',       desc: 'Мягкий ягодно-красный зимний капюшон с кремовым мехом и веточкой остролиста.' },
    { id: 'zefir_ny_coat', catId: 'zefir', group: 'holiday', name: 'Зимняя шубка Зефирки', icon: '🎄', price: 280, img: './assets/cats/zefir/zefir_ny_coat.webp?v=203', desc: 'Розовая шубка с мягкой опушкой и берет с золотой звёздочкой.' },
    { id: 'zefir_crown',      catId: 'zefir',  group: 'classic',   name: 'Веночек из ромашек',          icon: '🌼', price: 190, img: './assets/cats/zefir/zefir_crown.webp?v=197',      desc: 'Нежный садовый веночек из белых ромашек.' },

    // --- Барон ---
    { id: 'baron_cap',        catId: 'baron',  group: 'signature', name: 'Академическая шапочка',       icon: '🎓', price: 250, img: './assets/cats/baron/baron_cap.webp?v=197',        desc: 'Шоколадная бархатная конфедератка с золотой кисточкой для главного профессора оранжереи.' },
    { id: 'baron_tophat',     catId: 'baron',  group: 'signature', name: 'Цилиндр с веточкой лаванды',  icon: '🎩', price: 280, img: './assets/cats/baron/baron_tophat.webp?v=197',     desc: 'Винтажный фетровый цилиндр джентльмена с любимой лавандой Барона за лентой.' },
    { id: 'baron_xmas',       catId: 'baron',  group: 'holiday',   name: 'Праздничный берет и шарфик',  icon: '🎄', price: 260, img: './assets/cats/baron/baron_xmas.webp?v=197',       desc: 'Клетчатый шотландский берет с остролистом и тёплый зимний шарфик под его мантию.' },
    { id: 'baron_crown',      catId: 'baron',  group: 'classic',   name: 'Ботанический веночек',        icon: '🌼', price: 190, img: './assets/cats/baron/baron_crown.webp?v=197',      desc: 'Уютный веночек из ромашек и листьев шалфея на ушках интеллигента.' },

    // --- Маффин ---
    { id: 'muffin_chef',      catId: 'muffin', group: 'signature', name: 'Колпак шефа-кондитера',       icon: '👨‍🍳', price: 240, img: './assets/cats/muffin/muffin_chef.webp?v=197',      desc: 'Пышный кремовый поварской колпак с золотым круассаном для главного дегустатора Маффина.' },
    { id: 'muffin_tulip',     catId: 'muffin', group: 'signature', name: 'Брошь-тюльпан на берет',      icon: '🌷', price: 210, img: './assets/cats/muffin/muffin_tulip.webp?v=197',     desc: 'Нежный пастельный тюльпан с бантиком, приколотый прямо к французскому берету Маффина.' },
    { id: 'muffin_xmas',      catId: 'muffin', group: 'holiday',   name: 'Новогодний берет с омелой',   icon: '🎄', price: 250, img: './assets/cats/muffin/muffin_xmas.webp?v=197',      desc: 'Ягодно-красный вязаный зимний берет с кремовым помпоном и веточкой остролиста.' },
    { id: 'muffin_straw',     catId: 'muffin', group: 'classic',   name: 'Садовая соломенная шляпка',   icon: '👒', price: 210, img: './assets/cats/muffin/muffin_straw.webp?v=197',     desc: 'Плетёная летняя шляпка с пыльно-розовой лентой для пикника с круассанами.' },

    // --- Мятка ---
    { id: 'minty_berry',      catId: 'minty',  group: 'signature', name: 'Веточка мяты и голубики',     icon: '🫐', price: 210, img: './assets/cats/minty/minty_berry.webp?v=197',      desc: 'Свежие мятные листочки и три спелые голубички за лентой панамки садовницы Мятки.' },
    { id: 'minty_sunflower',  catId: 'minty',  group: 'signature', name: 'Солнечный подсолнух',         icon: '🌻', price: 230, img: './assets/cats/minty/minty_sunflower.webp?v=197',  desc: 'Тёплый пастельный подсолнух на полях её соломенной шляпки.' },
    { id: 'minty_xmas',       catId: 'minty',  group: 'holiday',   name: 'Зимняя шапочка садовницы',    icon: '🎄', price: 250, img: './assets/cats/minty/minty_xmas.webp?v=197',       desc: 'Тёплая хвойно-зелёная вязаная шапочка с красным помпоном и ягодками.' },
    { id: 'minty_bow',        catId: 'minty',  group: 'classic',   name: 'Розовый садовый бантик',      icon: '🎀', price: 150, img: './assets/cats/minty/minty_bow.webp?v=197',        desc: 'Пыльно-розовый льняной бантик за полосатым ушком Мятки.' },

    // --- Моти ---
    { id: 'mochi_hydrangea',  catId: 'mochi',  group: 'signature', name: 'Облачко гортензии',           icon: '💠', price: 230, img: './assets/cats/mochi/mochi_hydrangea.webp?v=197',  desc: 'Небесно-сиреневая гортензия за ушком трёхцветного принца.' },
    { id: 'mochi_bow',        catId: 'mochi',  group: 'signature', name: 'Сакуровый бантик-моти',       icon: '🍡', price: 220, img: './assets/cats/mochi/mochi_bow.webp?v=197',        desc: 'Пудровый шёлковый бант с жемчужинкой у его ушка.' },
    { id: 'mochi_xmas',       catId: 'mochi',  group: 'holiday',   name: 'Новогодний чепчик с бубенцом',icon: '🎄', price: 260, img: './assets/cats/mochi/mochi_xmas.webp?v=197',       desc: 'Ягодный зимний чепчик с пушистой кремовой опушкой и золотым колокольчиком на ленте.' },
    { id: 'mochi_tiara',      catId: 'mochi',  group: 'classic',   name: 'Золотая корона принца',       icon: '👑', price: 240, img: './assets/cats/mochi/mochi_tiara.webp?v=197',      desc: 'Миниатюрная золотая корона с жемчужинами между трёхцветными ушками.' },

    // --- Уголёк ---
    { id: 'noir_deerstalker', catId: 'noir',   group: 'signature', name: 'Кепи сыщика в клетку',        icon: '🕵️', price: 250, img: './assets/cats/noir/noir_deerstalker.webp?v=197', desc: 'Уютная клетчатая шляпа детектива, сидящая ровно между ушками Уголька.' },
    { id: 'noir_badge',       catId: 'noir',   group: 'signature', name: 'Кепка и значок детектива',    icon: '🔍', price: 230, img: './assets/cats/noir/noir_badge.webp?v=197',       desc: 'Твидовая кепка с эмблемой и латунная звезда сыщика на его жёлтом шарфике.' },
    { id: 'noir_xmas',        catId: 'noir',   group: 'holiday',   name: 'Зимний колпак и шарф сыщика', icon: '🎄', price: 260, img: './assets/cats/noir/noir_xmas.webp?v=197',        desc: 'Праздничная ягодная шапочка с кремовой опушкой и полосатый зимний шарф.' },
    { id: 'noir_beret',       catId: 'noir',   group: 'classic',   name: 'Клубничный беретик',          icon: '🍓', price: 190, img: './assets/cats/noir/noir_beret.webp?v=197',       desc: 'Уютный вязаный ягодный беретик с зелёным листочком набекрень.' },

    // --- Юзу ---
    { id: 'yuzu_crown',       catId: 'yuzu',   group: 'signature', name: 'Корона Солнечного Короля',    icon: '👑', price: 320, img: './assets/cats/yuzu/yuzu_crown.webp?v=197',       desc: 'Золотая королевская корона с цветами апельсина, созданная точно под ушки Юзу.' },
    { id: 'yuzu_halo',        catId: 'yuzu',   group: 'signature', name: 'Солнечные лучики Юзу',        icon: '☀️', price: 280, img: './assets/cats/yuzu/yuzu_halo.webp?v=197',        desc: 'Золотистый цветочный ободок-сияние с жасмином вокруг его любимой мандаринки.' },
    { id: 'yuzu_xmas',        catId: 'yuzu',   group: 'holiday',   name: 'Новогодняя хвойная корона',   icon: '🎄', price: 290, img: './assets/cats/yuzu/yuzu_xmas.webp?v=197',        desc: 'Хвойный веночек с золотыми звёздочками и ягодками остролиста.' },
    { id: 'yuzu_beret',       catId: 'yuzu',   group: 'classic',   name: 'Ягодный берет короля',        icon: '🍓', price: 200, img: './assets/cats/yuzu/yuzu_beret.webp?v=197',       desc: 'Мягкий вязаный ягодный берет с зелёным листочком для самого солнечного кота.' },

    // --- Стелла ---
    { id: 'stella_moon',      catId: 'stella', group: 'signature', name: 'Полумесяц чародейки',         icon: '🌙', price: 260, img: './assets/cats/stella/stella_moon.webp?v=197',      desc: 'Золотой месяц и подвеска-звёздочка, вплетенные прямо в её лавандовую шляпку.' },
    { id: 'stella_crystal',   catId: 'stella', group: 'signature', name: 'Лавандовый кристалл звёзд',   icon: '🔮', price: 290, img: './assets/cats/stella/stella_crystal.webp?v=197',   desc: 'Аметистовая звёздная диадема с золотыми искорками между мягкими ушками Стеллы.' },
    { id: 'stella_xmas',      catId: 'stella', group: 'holiday',   name: 'Звёздный новогодний колпак',  icon: '🎄', price: 270, img: './assets/cats/stella/stella_xmas.webp?v=197',      desc: 'Сливовый вязаный колпак волшебницы в золотых звёздах с кремовым помпоном.' },
    { id: 'stella_bow',       catId: 'stella', group: 'classic',   name: 'Шёлковый звёздный бантик',    icon: '🎀', price: 170, img: './assets/cats/stella/stella_bow.webp?v=197',       desc: 'Нежный сиренево-розовый шёлковый бант с золотой звёздочкой у ушка.' },

    // --- Матча (miso) ---
    { id: 'miso_lily',        catId: 'miso',   group: 'signature', name: 'Кувшинка с ромашкой',         icon: '🪷', price: 220, img: './assets/cats/miso/miso_lily.webp?v=197',        desc: 'Листочек кувшинки с белой ромашкой прямо на макушке его лягушачьего капюшона.' },
    { id: 'miso_bow',         catId: 'miso',   group: 'signature', name: 'Чайный бантик матча',         icon: '🍵', price: 210, img: './assets/cats/miso/miso_bow.webp?v=197',         desc: 'Шалфейно-кремовый бант с золотым чайным листочком у ушка.' },
    { id: 'miso_xmas',        catId: 'miso',   group: 'holiday',   name: 'Зимний капюшон с бубенцом',   icon: '🎄', price: 250, img: './assets/cats/miso/miso_xmas.webp?v=197',        desc: 'Хвойно-зелёный вязаный зимний капюшон с ягодками и золотым колокольчиком.' },
    { id: 'miso_straw',       catId: 'miso',   group: 'classic',   name: 'Чайная соломенная шляпка',    icon: '👒', price: 210, img: './assets/cats/miso/miso_straw.webp?v=197',       desc: 'Плетёная садовая шляпка с шалфейной лентой для чаепитий на солнышке.' },

    // --- Облачко (cloud) ---
    { id: 'cloud_nightcap',   catId: 'cloud',  group: 'signature', name: 'Облачный колпачок для сна',   icon: '☁️', price: 240, img: './assets/cats/cloud/cloud_nightcap.webp?v=197',   desc: 'Мягкий голубой вязаный колпачок с пушистым помпоном-облачком для сладкой сони.' },
    { id: 'cloud_sakura',     catId: 'cloud',  group: 'signature', name: 'Веточка сакуры и звёзд',      icon: '🌸', price: 260, img: './assets/cats/cloud/cloud_sakura.webp?v=197',     desc: 'Хрупкая веточка цветущей сакуры с золотыми звёздочками у её ушка.' },
    { id: 'cloud_xmas',       catId: 'cloud',  group: 'holiday',   name: 'Снежный зимний чепчик',       icon: '🎄', price: 260, img: './assets/cats/cloud/cloud_xmas.webp?v=197',       desc: 'Пушистый бело-голубой зимний чепчик со снежинкой и красной ленточкой.' },
    { id: 'cloud_tiara',      catId: 'cloud',  group: 'classic',   name: 'Жемчужная мини-корона',       icon: '👑', price: 240, img: './assets/cats/cloud/cloud_tiara.webp?v=197',      desc: 'Миниатюрная золотая корона с жемчужинками между пушистыми ушками.' },

    // --- Шмелик (bumble) ---
    { id: 'bumble_antennae',  catId: 'bumble', group: 'signature', name: 'Усики весёлого шмелика',      icon: '🐝', price: 250, img: './assets/cats/bumble/bumble_antennae.webp?v=197',  desc: 'Пушистые усики-помпоны на ободке — идеальная пара к медовому воротничку.' },
    { id: 'bumble_bow',       catId: 'bumble', group: 'signature', name: 'Медовый бантик с лимончиком', icon: '🍋', price: 230, img: './assets/cats/bumble/bumble_bow.webp?v=197',       desc: 'Солнечный бантик в медовую клеточку с цветком лимона у ушка.' },
    { id: 'bumble_xmas',      catId: 'bumble', group: 'holiday',   name: 'Праздничный медовый колпачок',icon: '🎄', price: 260, img: './assets/cats/bumble/bumble_xmas.webp?v=197',      desc: 'Уютный ягодный новогодний колпак с кремовым помпоном набекрень.' },
    { id: 'bumble_crown',     catId: 'bumble', group: 'classic',   name: 'Веночек из ромашек',          icon: '🌼', price: 200, img: './assets/cats/bumble/bumble_crown.webp?v=197',     desc: 'Солнечный веночек из полевых ромашек вокруг рыжих ушек.' },

    // --- Клевер ---
    { id: 'clover_sweater', catId: 'clover', group: 'holiday', name: 'Свитер садового везунчика', icon: '🎄', price: 280, img: './assets/cats/clover/clover_sweater.webp?v=197', desc: 'Зелёно-красный вязаный свитер со снежинками и тёплая красная шапочка с помпоном.' },
    { id: 'clover_wreath', catId: 'clover', group: 'signature', name: 'Венок из белого клевера', icon: '🍀', price: 220, img: './assets/cats/clover/clover_wreath.webp?v=197', desc: 'Венок из белых цветков клевера, который он собрал сам.' },
    { id: 'clover_xmas', catId: 'clover', group: 'holiday', name: 'Зелёная шапка с помпоном', icon: '🎄', price: 250, img: './assets/cats/clover/clover_xmas.webp?v=197', desc: 'Вязаная зелёная шапка с кремовым помпоном для зимних прогулок.' },
    { id: 'clover_straw', catId: 'clover', group: 'classic', name: 'Шляпка для пикника', icon: '👒', price: 210, img: './assets/cats/clover/clover_straw.webp?v=197', desc: 'Лёгкая соломенная шляпка для тёплых полян.' },
    { id: 'clover_crown', catId: 'clover', group: 'classic', name: 'Корона счастливчика', icon: '👑', price: 240, img: './assets/cats/clover/clover_crown.webp?v=197', desc: 'Маленькая золотая корона для того, кому всегда везёт.' },

    // --- Ежевичка ---
    { id: 'berry_cape', catId: 'berry', group: 'holiday', name: 'Ягодная накидка с бантом', icon: '🎄', price: 290, img: './assets/cats/berry/berry_cape.webp?v=197', desc: 'Бордовая накидка с кремовым мехом, бантом и золотым колокольчиком.' },
    { id: 'berry_wreath', catId: 'berry', group: 'signature', name: 'Венок из ежевичных листьев', icon: '🌿', price: 220, img: './assets/cats/berry/berry_wreath.webp?v=197', desc: 'Тонкий венок из листьев ежевики с её любимой грядки.' },
    { id: 'berry_xmas', catId: 'berry', group: 'holiday', name: 'Сиреневая зимняя шапка', icon: '🎄', price: 260, img: './assets/cats/berry/berry_xmas.webp?v=197', desc: 'Сиреневая вязаная шапка с кремовым помпоном в тон шёрстке.' },
    { id: 'berry_straw', catId: 'berry', group: 'classic', name: 'Шляпка ягодницы', icon: '👒', price: 210, img: './assets/cats/berry/berry_straw.webp?v=197', desc: 'Соломенная шляпка, в которой удобно собирать ягоды.' },
    { id: 'berry_crown', catId: 'berry', group: 'classic', name: 'Корона ягодной принцессы', icon: '👑', price: 240, img: './assets/cats/berry/berry_crown.webp?v=197', desc: 'Маленькая золотая корона для сиреневой принцессы.' },

    // --- Клёник ---
    { id: 'maple_sweater', catId: 'maple', group: 'holiday', name: 'Свитер со снежинками и рожками', icon: '🎄', price: 290, img: './assets/cats/maple/maple_sweater.webp?v=197', desc: 'Кремовый свитер с красными снежинками и ободок с оленьими рожками.' },
    { id: 'maple_wreath', catId: 'maple', group: 'signature', name: 'Венок из осенних листьев', icon: '🍁', price: 220, img: './assets/cats/maple/maple_wreath.webp?v=197', desc: 'Венок из рыжих и золотых листьев, собранных в саду.' },
    { id: 'maple_xmas', catId: 'maple', group: 'holiday', name: 'Рыжая зимняя шапка', icon: '🎄', price: 250, img: './assets/cats/maple/maple_xmas.webp?v=197', desc: 'Тёплая рыжая вязаная шапка с кремовым помпоном.' },
    { id: 'maple_straw', catId: 'maple', group: 'classic', name: 'Шляпка прогулок по саду', icon: '👒', price: 210, img: './assets/cats/maple/maple_straw.webp?v=197', desc: 'Соломенная шляпка для долгих прогулок по листве.' },
    { id: 'maple_crown', catId: 'maple', group: 'classic', name: 'Корона осеннего короля', icon: '👑', price: 240, img: './assets/cats/maple/maple_crown.webp?v=197', desc: 'Маленькая золотая корона короля листопада.' },

    // --- Хейзел ---
    { id: 'hazel_acorn',  catId: 'hazel', group: 'signature', name: 'Берет с золотыми желудями',   icon: '🌰', price: 230, img: './assets/cats/hazel/hazel_acorn.webp?v=201',  desc: 'Мягкий мшистый вязаный беретик с дубовым листочком и парой золотых желудей.' },
    { id: 'hazel_basket', catId: 'hazel', group: 'signature', name: 'Садовая шляпка с орешком',    icon: '👒', price: 260, img: './assets/cats/hazel/hazel_basket.webp?v=201', desc: 'Плетёная кремовая шляпка с пыльно-розовой лентой и лесным орешком на полях.' },
    { id: 'hazel_xmas',   catId: 'hazel', group: 'holiday',   name: 'Ягодный зимний капюшон',      icon: '🎄', price: 260, img: './assets/cats/hazel/hazel_xmas.webp?v=201',   desc: 'Бордовый вязаный капюшон-накидка с пушистым кремовым мехом и шишечкой у застёжки.' },
    { id: 'hazel_bow',    catId: 'hazel', group: 'classic',   name: 'Персиковый шёлковый бантик',  icon: '🎀', price: 170, img: './assets/cats/hazel/hazel_bow.webp?v=201',    desc: 'Нежный персиково-розовый шёлковый бантик с жемчужинкой за ушком.' },

    // --- Бисквит ---
    { id: 'biscuit_chef',  catId: 'biscuit', group: 'signature', name: 'Колпачок пекаря с лавандой', icon: '🥐', price: 250, img: './assets/cats/biscuit/biscuit_chef.webp?v=201',  desc: 'Пышный сливочный колпачок кондитера с веточкой душистой лаванды на ленте.' },
    { id: 'biscuit_vest',  catId: 'biscuit', group: 'signature', name: 'Шалфейный вязаный жилет',    icon: '🧶', price: 280, img: './assets/cats/biscuit/biscuit_vest.webp?v=201',  desc: 'Уютный жилет крупной вязки с латунными пуговками и брошкой-чайничком.' },
    { id: 'biscuit_xmas',  catId: 'biscuit', group: 'holiday',   name: 'Зимняя шапка со снежинками', icon: '🎄', price: 260, img: './assets/cats/biscuit/biscuit_xmas.webp?v=201',  desc: 'Тёмно-синяя вязаная шапочка с белыми снежинками, помпоном и полосатым шарфиком.' },
    { id: 'biscuit_crown', catId: 'biscuit', group: 'classic',   name: 'Корона дымчатого лорда',     icon: '👑', price: 240, img: './assets/cats/biscuit/biscuit_crown.webp?v=201', desc: 'Изящная ажурная золотая корона с жемчужинками между бархатных ушек.' },

    // --- Поппи ---
    { id: 'poppy_apron',   catId: 'poppy',   group: 'signature', name: 'Фартучек садовницы с маками', icon: '🌷', price: 260, img: './assets/cats/poppy/poppy_apron.webp?v=223', desc: 'Кремовый садовый фартучек на шалфейных лямках с вышитыми маками и росточком в кармашке.' },
    { id: 'poppy_beret',   catId: 'poppy',   group: 'signature', name: 'Розовый беретик с лавандой',   icon: '🎨', price: 240, img: './assets/cats/poppy/poppy_beret.webp?v=223', desc: 'Мягкий пыльно-розовый берет с нежной вышивкой веточки лаванды.' },
    { id: 'poppy_xmas',    catId: 'poppy',   group: 'holiday',   name: 'Ягодная вязаная пелерина',     icon: '🎄', price: 280, img: './assets/cats/poppy/poppy_xmas.webp?v=223',  desc: 'Тёплая бордовая накидка с кремовым мехом и золотым бубенчиком на зиму.' },
    { id: 'poppy_straw',   catId: 'poppy',   group: 'classic',   name: 'Соломенная шляпка с маком',    icon: '👒', price: 210, img: './assets/cats/poppy/poppy_straw.webp?v=223', desc: 'Лёгкая плетёная шляпка с коралловой лентой и алым маком у ушка.' },

    // --- Жемчужинка (pearl) ---
    { id: 'pearl_cape',    catId: 'pearl',   group: 'signature', name: 'Кружевная мятная пелерина',   icon: '🧶', price: 260, img: './assets/cats/pearl/pearl_cape.webp?v=225',  desc: 'Нежная вязаная пелерина шалфейного цвета с ажурным кружевом и жемчужной пуговкой.' },
    { id: 'pearl_hood',    catId: 'pearl',   group: 'signature', name: 'Кружевной чепчик с бантиком', icon: '🎀', price: 240, img: './assets/cats/pearl/pearl_hood.webp?v=225',  desc: 'Воздушный сливочный чепчик с вышивкой и небесно-голубым шёлковым бантом.' },
    { id: 'pearl_xmas',    catId: 'pearl',   group: 'holiday',   name: 'Зимний комплект со снежинкой',icon: '🎄', price: 270, img: './assets/cats/pearl/pearl_xmas.webp?v=225',  desc: 'Пушистая голубая шапочка со снежинками и полосатый вязаный шарфик.' },
    { id: 'pearl_tiara',   catId: 'pearl',   group: 'classic',   name: 'Ажурная жемчужная диадема',   icon: '👑', price: 250, img: './assets/cats/pearl/pearl_tiara.webp?v=225', desc: 'Тонкая филигранная диадема с маленькими жемчужинками между бархатных ушек.' }
  ];

  function getCatAccessoryById(accId) {
    if (!accId) return null;
    return CAT_ACCESSORIES.find((a) => a.id === accId) || null;
  }

  // Picture width relative to the cat place, per pose
  const CAT_ART = {
    baron: {walk1: 1.488, walk2: 1.467, stretch: 1.424, wash: 1.076, loaf: 1.433, play: 1.565, sit: 1.05, baron_cap: 1.037, baron_crown: 1.042, baron_tophat: 1.05, baron_xmas: 1.046, sad: 1.054, sleep: 1.237, 'baron_cap-walk1':1.843, 'baron_cap-walk2':1.82, 'baron_cap-stretch':1.768, 'baron_cap-wash':1.339, 'baron_cap-loaf':1.786, 'baron_cap-play':1.946, 'baron_cap-sleep':1.814, 'baron_cap-sad':1.202, 'baron_crown-walk1':1.514, 'baron_crown-walk2':1.576, 'baron_crown-stretch':1.436, 'baron_crown-wash':1.176, 'baron_crown-loaf':1.467, 'baron_crown-play':1.758, 'baron_crown-sleep':1.535, 'baron_crown-sad':1.098, 'baron_tophat-walk1':1.871, 'baron_tophat-walk2':1.842, 'baron_tophat-stretch':1.79, 'baron_tophat-wash':1.356, 'baron_tophat-loaf':1.808, 'baron_tophat-play':1.964, 'baron_tophat-sleep':1.825, 'baron_tophat-sad':1.332, 'baron_xmas-walk1':1.601, 'baron_xmas-walk2':1.679, 'baron_xmas-stretch':1.551, 'baron_xmas-wash':1.195, 'baron_xmas-loaf':1.546, 'baron_xmas-play':1.785, 'baron_xmas-sleep':1.529, 'baron_xmas-sad':1.118},
    berry: {walk1: 1.486, walk2: 1.507, stretch: 1.437, wash: 1.09, loaf: 1.462, play: 1.557, sit: 1.072, sad: 1.064, sleep: 1.24, berry_wreath: 1.08, berry_crown: 1.076, berry_straw: 1.1, berry_xmas: 1.064, 'berry_cape-walk1':1.845, 'berry_cape-walk2':1.879, 'berry_cape-stretch':1.79, 'berry_cape-wash':1.356, 'berry_cape-loaf':1.818, 'berry_cape-play':1.934, 'berry_cape-sleep':1.712, 'berry_cape-sad':1.156, berry_cape: 1.089, 'berry_crown-walk1':1.61, 'berry_crown-walk2':1.688, 'berry_crown-stretch':1.494, 'berry_crown-wash':1.174, 'berry_crown-loaf':1.494, 'berry_crown-play':1.693, 'berry_crown-sleep':1.51, 'berry_crown-sad':0.965, 'berry_straw-walk1':1.721, 'berry_straw-walk2':1.626, 'berry_straw-stretch':1.463, 'berry_straw-wash':1.2, 'berry_straw-loaf':1.537, 'berry_straw-play':1.71, 'berry_straw-sleep':1.526, 'berry_straw-sad':1.147, 'berry_wreath-walk1':1.774, 'berry_wreath-walk2':1.7, 'berry_wreath-stretch':1.705, 'berry_wreath-wash':1.292, 'berry_wreath-loaf':1.748, 'berry_wreath-play':1.891, 'berry_wreath-sleep':1.705, 'berry_wreath-sad':1.149, 'berry_xmas-walk1':1.634, 'berry_xmas-walk2':1.671, 'berry_xmas-stretch':1.511, 'berry_xmas-wash':1.116, 'berry_xmas-loaf':1.474, 'berry_xmas-play':1.693, 'berry_xmas-sleep':1.565, 'berry_xmas-sad':1.164},
    bumble: {walk1: 1.511, walk2: 1.481, stretch: 1.468, wash: 1.233, loaf: 1.433, play: 1.638, sit: 0.97, bumble_antennae: 0.97, bumble_bow: 0.975, bumble_crown: 0.995, bumble_xmas: 0.975, sad: 0.995, sleep: 1.22, 'bumble_antennae-walk1':1.858, 'bumble_antennae-walk2':1.823, 'bumble_antennae-stretch':1.806, 'bumble_antennae-wash':1.51, 'bumble_antennae-loaf':1.765, 'bumble_antennae-play':2.008, 'bumble_antennae-sleep':1.777, 'bumble_antennae-sad':1.186, 'bumble_bow-walk1':1.563, 'bumble_bow-walk2':1.63, 'bumble_bow-stretch':1.46, 'bumble_bow-wash':1.157, 'bumble_bow-loaf':1.404, 'bumble_bow-play':1.702, 'bumble_bow-sleep':1.471, 'bumble_bow-sad':1.121, 'bumble_crown-walk1':1.79, 'bumble_crown-walk2':1.801, 'bumble_crown-stretch':1.74, 'bumble_crown-wash':1.451, 'bumble_crown-loaf':1.751, 'bumble_crown-play':1.94, 'bumble_crown-sleep':1.734, 'bumble_crown-sad':1.14, 'bumble_xmas-walk1':1.853, 'bumble_xmas-walk2':1.819, 'bumble_xmas-stretch':1.807, 'bumble_xmas-wash':1.517, 'bumble_xmas-loaf':1.767, 'bumble_xmas-play':2.01, 'bumble_xmas-sleep':1.772, 'bumble_xmas-sad':1.21},
    cloud: {walk1: 1.458, walk2: 1.516, stretch: 1.366, wash: 1.109, loaf: 1.553, play: 1.599, sit: 1.119, cloud_nightcap: 1.078, cloud_sakura: 1.069, cloud_tiara: 1.069, cloud_xmas: 1.057, sad: 1.107, sleep: 1.268, 'cloud_nightcap-walk1':1.69, 'cloud_nightcap-walk2':1.728, 'cloud_nightcap-stretch':1.468, 'cloud_nightcap-wash':1.203, 'cloud_nightcap-loaf':1.506, 'cloud_nightcap-play':1.745, 'cloud_nightcap-sleep':1.512, 'cloud_nightcap-sad':1.219, 'cloud_sakura-walk1':1.559, 'cloud_sakura-walk2':1.626, 'cloud_sakura-stretch':1.44, 'cloud_sakura-wash':1.176, 'cloud_sakura-loaf':1.512, 'cloud_sakura-play':1.647, 'cloud_sakura-sleep':1.471, 'cloud_sakura-sad':1.14, 'cloud_tiara-walk1':1.756, 'cloud_tiara-walk2':1.828, 'cloud_tiara-stretch':1.694, 'cloud_tiara-wash':1.349, 'cloud_tiara-loaf':1.828, 'cloud_tiara-play':1.934, 'cloud_tiara-sleep':1.627, 'cloud_tiara-sad':1.198, 'cloud_xmas-walk1':1.709, 'cloud_xmas-walk2':1.78, 'cloud_xmas-stretch':1.65, 'cloud_xmas-wash':1.308, 'cloud_xmas-loaf':1.775, 'cloud_xmas-play':1.878, 'cloud_xmas-sleep':1.617, 'cloud_xmas-sad':1.123},
    clover: {sit: 1.109, sad: 1.134, sleep: 1.262, walk1: 1.437, walk2: 1.458, stretch: 1.361, wash: 1.15, loaf: 1.466, play: 1.534, clover_wreath: 1.113, clover_crown: 1.109, clover_straw: 1.143, clover_xmas: 1.109, 'clover_crown-walk1':1.77, 'clover_crown-walk2':1.798, 'clover_crown-stretch':1.675, 'clover_crown-wash':1.416, 'clover_crown-loaf':1.81, 'clover_crown-play':1.86, 'clover_crown-sleep':1.658, 'clover_crown-sad':1.242, 'clover_straw-walk1':1.793, 'clover_straw-walk2':1.81, 'clover_straw-stretch':1.67, 'clover_straw-wash':1.412, 'clover_straw-loaf':1.86, 'clover_straw-play':1.939, 'clover_straw-sleep':1.754, 'clover_straw-sad':1.289, 'clover_sweater-walk1':1.695, 'clover_sweater-walk2':1.729, 'clover_sweater-stretch':1.604, 'clover_sweater-wash':1.331, 'clover_sweater-loaf':1.706, 'clover_sweater-play':1.758, 'clover_sweater-sleep':1.655, 'clover_sweater-sad':1.194, clover_sweater: 1.115, 'clover_wreath-walk1':1.664, 'clover_wreath-walk2':1.696, 'clover_wreath-stretch':1.574, 'clover_wreath-wash':1.331, 'clover_wreath-loaf':1.706, 'clover_wreath-play':1.764, 'clover_wreath-sleep':1.69, 'clover_wreath-sad':1.204, 'clover_xmas-walk1':1.573, 'clover_xmas-walk2':1.562, 'clover_xmas-stretch':1.419, 'clover_xmas-wash':1.122, 'clover_xmas-loaf':1.425, 'clover_xmas-play':1.727, 'clover_xmas-sleep':1.546, 'clover_xmas-sad':1.084},
    duos: {baron_muffin: {together: 1.792, sleep: 1.802}, minty_mochi: {together: 2.057, sleep: 1.891}, peach_zefir: {together: 1.932, sleep: 1.877}, stella_cloud: {together: 1.649, sleep: 1.568}, maple_muffin: {together: 1.978, sleep: 1.993}, miso_bumble: {together: 1.962, sleep: 1.958}, noir_yuzu: {together: 1.558, sleep: 1.535}, berry_stella: {together: 1.661, sleep: 1.655}, clover_bumble: {together: 1.904, sleep: 1.897}, hazel_minty: {together: 2.036, sleep: 2.132}, biscuit_mochi: {together: 1.8, sleep: 1.907}, poppy_cloud: {together: 2.029, sleep: 2.107}, pearl_clover: {together: 2.054, sleep: 2.211}},
    pearl: {sit: 1.067, sad: 1.114, sleep: 1.45, walk1: 1.407, walk2: 1.386, stretch: 1.352, wash: 1.114, loaf: 1.39, play: 1.237, pearl_cape: 1.071, 'pearl_cape-sad': 1.114, 'pearl_cape-sleep': 1.45, 'pearl_cape-walk1': 1.407, 'pearl_cape-walk2': 1.386, 'pearl_cape-stretch': 1.352, 'pearl_cape-wash': 1.114, 'pearl_cape-loaf': 1.399, 'pearl_cape-play': 1.237, pearl_hood: 1.105, 'pearl_hood-sad': 1.114, 'pearl_hood-sleep': 1.454, 'pearl_hood-walk1': 1.407, 'pearl_hood-walk2': 1.386, 'pearl_hood-stretch': 1.352, 'pearl_hood-wash': 1.114, 'pearl_hood-loaf': 1.399, 'pearl_hood-play': 1.241, pearl_tiara: 1.067, 'pearl_tiara-sad': 1.115, 'pearl_tiara-sleep': 1.442, 'pearl_tiara-walk1': 1.404, 'pearl_tiara-walk2': 1.39, 'pearl_tiara-stretch': 1.347, 'pearl_tiara-wash': 1.11, 'pearl_tiara-loaf': 1.394, 'pearl_tiara-play': 1.233, pearl_xmas: 1.067, 'pearl_xmas-sad': 1.115, 'pearl_xmas-sleep': 1.442, 'pearl_xmas-walk1': 1.404, 'pearl_xmas-walk2': 1.39, 'pearl_xmas-stretch': 1.347, 'pearl_xmas-wash': 1.11, 'pearl_xmas-loaf': 1.394, 'pearl_xmas-play': 1.233},
    poppy: {sit: 1.203, sad: 1.229, sleep: 1.463, walk1: 1.454, walk2: 1.475, stretch: 1.361, wash: 1.22, loaf: 1.48, play: 1.31, poppy_straw: 1.203, 'poppy_straw-sad': 1.229, 'poppy_straw-sleep': 1.48, 'poppy_straw-walk1': 1.454, 'poppy_straw-walk2': 1.48, 'poppy_straw-stretch': 1.361, 'poppy_straw-wash': 1.224, 'poppy_straw-loaf': 1.48, 'poppy_straw-play': 1.31, poppy_apron: 1.203, 'poppy_apron-sad': 1.229, 'poppy_apron-sleep': 1.463, 'poppy_apron-walk1': 1.454, 'poppy_apron-walk2': 1.475, 'poppy_apron-stretch': 1.361, 'poppy_apron-wash': 1.224, 'poppy_apron-loaf': 1.48, 'poppy_apron-play': 1.31, poppy_xmas: 1.203, 'poppy_xmas-sad': 1.229, 'poppy_xmas-sleep': 1.463, 'poppy_xmas-walk1': 1.454, 'poppy_xmas-walk2': 1.48, 'poppy_xmas-stretch': 1.361, 'poppy_xmas-wash': 1.224, 'poppy_xmas-loaf': 1.48, 'poppy_xmas-play': 1.31, poppy_beret: 1.203, 'poppy_beret-sad': 1.229, 'poppy_beret-sleep': 1.45, 'poppy_beret-walk1': 1.454, 'poppy_beret-walk2': 1.48, 'poppy_beret-stretch': 1.361, 'poppy_beret-wash': 1.224, 'poppy_beret-loaf': 1.48, 'poppy_beret-play': 1.31},
    biscuit: {sit: 1.016, sad: 1.059, sleep: 1.378, walk1: 1.322, walk2: 1.318, stretch: 1.233, wash: 1.037, loaf: 1.356, play: 1.301, biscuit_chef: 1.029, biscuit_crown: 1.037, biscuit_vest: 1.016, biscuit_xmas: 1.042, 'biscuit_chef-loaf': 1.454, 'biscuit_chef-play': 1.395, 'biscuit_chef-sad': 1.135, 'biscuit_chef-sleep': 1.48, 'biscuit_chef-stretch': 1.314, 'biscuit_chef-walk1': 1.424, 'biscuit_chef-walk2': 1.416, 'biscuit_chef-wash': 1.114, 'biscuit_crown-loaf': 1.454, 'biscuit_crown-play': 1.395, 'biscuit_crown-sad': 1.135, 'biscuit_crown-sleep': 1.48, 'biscuit_crown-stretch': 1.314, 'biscuit_crown-walk1': 1.424, 'biscuit_crown-walk2': 1.416, 'biscuit_crown-wash': 1.114, 'biscuit_vest-loaf': 1.458, 'biscuit_vest-play': 1.395, 'biscuit_vest-sad': 1.135, 'biscuit_vest-sleep': 1.48, 'biscuit_vest-stretch': 1.314, 'biscuit_vest-walk1': 1.429, 'biscuit_vest-walk2': 1.416, 'biscuit_vest-wash': 1.114, 'biscuit_xmas-loaf': 1.454, 'biscuit_xmas-play': 1.395, 'biscuit_xmas-sad': 1.135, 'biscuit_xmas-sleep': 1.48, 'biscuit_xmas-stretch': 1.314, 'biscuit_xmas-walk1': 1.424, 'biscuit_xmas-walk2': 1.42, 'biscuit_xmas-wash': 1.114},
    hazel: {sit: 1.199, sad: 1.25, sleep: 1.463, walk1: 1.403, walk2: 1.424, stretch: 1.293, wash: 1.237, loaf: 1.437, play: 1.382, hazel_acorn: 1.212, hazel_basket: 1.241, hazel_bow: 1.203, hazel_xmas: 1.237, 'hazel_acorn-loaf': 1.484, 'hazel_acorn-play': 1.412, 'hazel_acorn-sad': 1.288, 'hazel_acorn-sleep': 1.569, 'hazel_acorn-stretch': 1.556, 'hazel_acorn-walk1': 1.454, 'hazel_acorn-walk2': 1.378, 'hazel_acorn-wash': 1.28, 'hazel_basket-loaf': 1.488, 'hazel_basket-play': 1.437, 'hazel_basket-sad': 1.305, 'hazel_basket-sleep': 1.539, 'hazel_basket-stretch': 1.335, 'hazel_basket-walk1': 1.454, 'hazel_basket-walk2': 1.471, 'hazel_basket-wash': 1.28, 'hazel_bow-loaf': 1.488, 'hazel_bow-play': 1.463, 'hazel_bow-sad': 1.288, 'hazel_bow-sleep': 1.518, 'hazel_bow-stretch': 1.339, 'hazel_bow-walk1': 1.45, 'hazel_bow-walk2': 1.505, 'hazel_bow-wash': 1.28, 'hazel_xmas-loaf': 1.488, 'hazel_xmas-play': 1.424, 'hazel_xmas-sad': 1.288, 'hazel_xmas-sleep': 1.518, 'hazel_xmas-stretch': 1.335, 'hazel_xmas-walk1': 1.45, 'hazel_xmas-walk2': 1.471, 'hazel_xmas-wash': 1.284},
    maple: {walk1: 1.454, walk2: 1.53, stretch: 1.429, wash: 1.132, loaf: 1.441, play: 1.543, sit: 1.054, maple_wreath: 1.054, maple_crown: 1.054, maple_straw: 1.093, maple_xmas: 1.05, sad: 1.071, sleep: 1.246, 'maple_crown-walk1':1.543, 'maple_crown-walk2':1.617, 'maple_crown-stretch':1.512, 'maple_crown-wash':1.197, 'maple_crown-loaf':1.527, 'maple_crown-play':1.638, 'maple_crown-sleep':1.506, 'maple_crown-sad':1.139, 'maple_straw-walk1':1.766, 'maple_straw-walk2':1.859, 'maple_straw-stretch':1.701, 'maple_straw-wash':1.449, 'maple_straw-loaf':1.766, 'maple_straw-play':1.909, 'maple_straw-sleep':1.723, 'maple_straw-sad':1.143, 'maple_sweater-walk1':1.646, 'maple_sweater-walk2':1.726, 'maple_sweater-stretch':1.618, 'maple_sweater-wash':1.28, 'maple_sweater-loaf':1.629, 'maple_sweater-play':1.749, 'maple_sweater-sleep':1.629, 'maple_sweater-sad':1.212, maple_sweater: 1.115, 'maple_wreath-walk1':1.497, 'maple_wreath-walk2':1.569, 'maple_wreath-stretch':1.466, 'maple_wreath-wash':1.179, 'maple_wreath-loaf':1.482, 'maple_wreath-play':1.589, 'maple_wreath-sleep':1.456, 'maple_wreath-sad':1.128, 'maple_xmas-walk1':1.486, 'maple_xmas-walk2':1.549, 'maple_xmas-stretch':1.412, 'maple_xmas-wash':1.123, 'maple_xmas-loaf':1.444, 'maple_xmas-play':1.648, 'maple_xmas-sleep':1.512, 'maple_xmas-sad':1.05},
    minty: {walk1: 1.552, walk2: 1.587, stretch: 1.415, wash: 1.174, loaf: 1.459, play: 1.56, sit: 1.057, minty_berry: 1.082, minty_bow: 1.057, minty_sunflower: 1.073, minty_xmas: 1.057, sad: 1.053, sleep: 1.259, 'minty_berry-walk1':1.721, 'minty_berry-walk2':1.758, 'minty_berry-stretch':1.568, 'minty_berry-wash':1.325, 'minty_berry-loaf':1.652, 'minty_berry-play':1.758, 'minty_berry-sleep':1.673, 'minty_berry-sad':1.198, 'minty_bow-walk1':1.807, 'minty_bow-walk2':1.851, 'minty_bow-stretch':1.656, 'minty_bow-wash':1.373, 'minty_bow-loaf':1.707, 'minty_bow-play':1.823, 'minty_bow-sleep':1.684, 'minty_bow-sad':1.223, 'minty_sunflower-walk1':1.765, 'minty_sunflower-walk2':1.803, 'minty_sunflower-stretch':1.603, 'minty_sunflower-wash':1.355, 'minty_sunflower-loaf':1.678, 'minty_sunflower-play':1.786, 'minty_sunflower-sleep':1.657, 'minty_sunflower-sad':1.171, 'minty_xmas-walk1':1.624, 'minty_xmas-walk2':1.771, 'minty_xmas-stretch':1.55, 'minty_xmas-wash':1.135, 'minty_xmas-loaf':1.414, 'minty_xmas-play':2.027, 'minty_xmas-sleep':1.561, 'minty_xmas-sad':1.135},
    miso: {walk1: 1.449, walk2: 1.466, stretch: 1.4, wash: 1.068, loaf: 1.371, play: 1.47, sit: 1.024, miso_bow: 1.037, miso_lily: 1.045, miso_straw: 1.069, miso_xmas: 1.049, sad: 1.049, sleep: 1.196, 'miso_bow-walk1':1.601, 'miso_bow-walk2':1.601, 'miso_bow-stretch':1.429, 'miso_bow-wash':1.19, 'miso_bow-loaf':1.393, 'miso_bow-play':1.677, 'miso_bow-sleep':1.449, 'miso_bow-sad':1.089, 'miso_lily-walk1':1.795, 'miso_lily-walk2':1.79, 'miso_lily-stretch':1.74, 'miso_lily-wash':1.317, 'miso_lily-loaf':1.706, 'miso_lily-play':1.812, 'miso_lily-sleep':1.528, 'miso_lily-sad':1.2, 'miso_straw-walk1':1.859, 'miso_straw-walk2':1.893, 'miso_straw-stretch':1.737, 'miso_straw-wash':1.392, 'miso_straw-loaf':1.743, 'miso_straw-play':1.865, 'miso_straw-sleep':1.665, 'miso_straw-sad':1.18, 'miso_xmas-walk1':1.788, 'miso_xmas-walk2':1.81, 'miso_xmas-stretch':1.733, 'miso_xmas-wash':1.318, 'miso_xmas-loaf':1.694, 'miso_xmas-play':1.81, 'miso_xmas-sleep':1.694, 'miso_xmas-sad':1.268},
    mochi: {walk1: 1.481, walk2: 1.521, stretch: 1.468, wash: 1.146, loaf: 1.464, play: 1.649, sit: 1.033, mochi_bow: 1.037, mochi_hydrangea: 1.033, mochi_tiara: 1.037, mochi_xmas: 1.033, sad: 1.037, sleep: 1.17, 'mochi_bow-walk1':1.58, 'mochi_bow-walk2':1.59, 'mochi_bow-stretch':1.491, 'mochi_bow-wash':1.142, 'mochi_bow-loaf':1.491, 'mochi_bow-play':1.694, 'mochi_bow-sleep':1.522, 'mochi_bow-sad':1.105, 'mochi_hydrangea-walk1':1.581, 'mochi_hydrangea-walk2':1.618, 'mochi_hydrangea-stretch':1.465, 'mochi_hydrangea-wash':1.145, 'mochi_hydrangea-loaf':1.507, 'mochi_hydrangea-play':1.77, 'mochi_hydrangea-sleep':1.476, 'mochi_hydrangea-sad':1.045, 'mochi_tiara-walk1':1.867, 'mochi_tiara-walk2':1.921, 'mochi_tiara-stretch':1.849, 'mochi_tiara-wash':1.447, 'mochi_tiara-loaf':1.843, 'mochi_tiara-play':2.078, 'mochi_tiara-sleep':1.717, 'mochi_tiara-sad':1.135, 'mochi_xmas-walk1':1.788, 'mochi_xmas-walk2':1.84, 'mochi_xmas-stretch':1.771, 'mochi_xmas-wash':1.38, 'mochi_xmas-loaf':1.771, 'mochi_xmas-play':1.989, 'mochi_xmas-sleep':1.708, 'mochi_xmas-sad':1.138},
    muffin: {walk1: 1.512, walk2: 1.53, stretch: 1.446, wash: 1.134, loaf: 1.464, play: 1.705, sit: 1.072, muffin_chef: 1.068, muffin_straw: 1.111, muffin_tulip: 1.072, muffin_xmas: 1.072, sad: 1.068, sleep: 1.255, 'muffin_chef-walk1':1.715, 'muffin_chef-walk2':1.751, 'muffin_chef-stretch':1.648, 'muffin_chef-wash':1.265, 'muffin_chef-loaf':1.66, 'muffin_chef-play':1.952, 'muffin_chef-sleep':1.709, 'muffin_chef-sad':0.973, 'muffin_straw-walk1':1.831, 'muffin_straw-walk2':1.859, 'muffin_straw-stretch':1.702, 'muffin_straw-wash':1.383, 'muffin_straw-loaf':1.825, 'muffin_straw-play':2.111, 'muffin_straw-sleep':1.741, 'muffin_straw-sad':1.243, 'muffin_tulip-walk1':1.646, 'muffin_tulip-walk2':1.613, 'muffin_tulip-stretch':1.712, 'muffin_tulip-wash':1.156, 'muffin_tulip-loaf':1.514, 'muffin_tulip-play':1.822, 'muffin_tulip-sleep':1.519, 'muffin_tulip-sad':1.007, 'muffin_xmas-walk1':1.662, 'muffin_xmas-walk2':1.714, 'muffin_xmas-stretch':1.639, 'muffin_xmas-wash':1.179, 'muffin_xmas-loaf':1.478, 'muffin_xmas-play':1.863, 'muffin_xmas-sleep':1.564, 'muffin_xmas-sad':1.139},
    noir: {walk1: 1.458, walk2: 1.458, stretch: 1.399, wash: 1.089, loaf: 1.357, play: 1.607, sit: 1.048, noir_badge: 1.048, noir_beret: 1.048, noir_deerstalker: 1.048, noir_xmas: 1.048, sad: 1.048, sleep: 1.221, 'noir_beret-walk1':1.832, 'noir_beret-walk2':1.826, 'noir_beret-stretch':1.757, 'noir_beret-wash':1.371, 'noir_beret-loaf':1.699, 'noir_beret-play':2.016, 'noir_beret-sleep':1.705, 'noir_beret-sad':1.118, 'noir_xmas-walk1':1.872, 'noir_xmas-walk2':1.872, 'noir_xmas-stretch':1.795, 'noir_xmas-wash':1.395, 'noir_xmas-loaf':1.736, 'noir_xmas-play':2.06, 'noir_xmas-sleep':1.754, 'noir_xmas-sad':1.224, 'noir_badge-walk1':1.535, 'noir_badge-walk2':1.572, 'noir_badge-stretch':1.446, 'noir_badge-wash':1.215, 'noir_badge-loaf':1.435, 'noir_badge-play':1.588, 'noir_badge-sleep':1.514, 'noir_badge-sad':1.109, 'noir_deerstalker-walk1':1.766, 'noir_deerstalker-walk2':1.766, 'noir_deerstalker-stretch':1.694, 'noir_deerstalker-wash':1.316, 'noir_deerstalker-loaf':1.644, 'noir_deerstalker-play':1.944, 'noir_deerstalker-sleep':1.672, 'noir_deerstalker-sad':1.155},
    peach: {'peach_ny_sweater-walk1': 1.712, 'peach_ny_sweater-walk2': 1.692, 'peach_ny_sweater-stretch': 1.516, 'peach_ny_sweater-wash': 1.3, 'peach_ny_sweater-loaf': 1.552, 'peach_ny_sweater-play': 1.666, 'peach_ny_sweater-sleep': 1.547, 'peach_ny_sweater-sad': 1.14, 'peach_ny_sweater': 1.073, walk1: 1.551, walk2: 1.537, stretch: 1.49, wash: 1.241, loaf: 1.498, play: 1.611, sit: 1.082, peach_bow: 1.143, peach_starfish: 1.139, peach_wreath: 1.152, peach_xmas: 1.134, sad: 1.134, sleep: 1.281, 'peach_bow-walk1':1.737, 'peach_bow-walk2':1.726, 'peach_bow-stretch':1.673, 'peach_bow-wash':1.398, 'peach_bow-loaf':1.689, 'peach_bow-play':1.79, 'peach_bow-sleep':1.647, 'peach_bow-sad':1.25, 'peach_starfish-walk1':1.974, 'peach_starfish-walk2':1.962, 'peach_starfish-stretch':1.907, 'peach_starfish-wash':1.589, 'peach_starfish-loaf':1.919, 'peach_starfish-play':2.1, 'peach_starfish-sleep':1.715, 'peach_starfish-sad':1.252, 'peach_wreath-walk1':1.77, 'peach_wreath-walk2':1.764, 'peach_wreath-stretch':1.705, 'peach_wreath-wash':1.424, 'peach_wreath-loaf':1.721, 'peach_wreath-play':1.861, 'peach_wreath-sleep':1.581, 'peach_wreath-sad':1.246, 'peach_xmas-walk1':1.882, 'peach_xmas-walk2':1.865, 'peach_xmas-stretch':1.813, 'peach_xmas-wash':1.51, 'peach_xmas-loaf':1.83, 'peach_xmas-play':1.933, 'peach_xmas-sleep':1.722, 'peach_xmas-sad':1.195},
    stella: {walk1: 1.47, walk2: 1.491, stretch: 1.374, wash: 1.035, loaf: 1.441, play: 1.567, sit: 0.981, stella_bow: 0.946, stella_crystal: 0.942, stella_moon: 0.977, stella_xmas: 0.942, sad: 0.996, sleep: 1.152, 'stella_moon-walk1':1.478, 'stella_moon-walk2':1.463, 'stella_moon-stretch':1.377, 'stella_moon-wash':1.053, 'stella_moon-loaf':1.357, 'stella_moon-play':1.6, 'stella_moon-sleep':1.382, 'stella_moon-sad':1.068, 'stella_xmas-walk1':1.518, 'stella_xmas-walk2':1.543, 'stella_xmas-stretch':1.533, 'stella_xmas-wash':1.139, 'stella_xmas-loaf':1.528, 'stella_xmas-play':1.675, 'stella_xmas-sleep':1.457, 'stella_xmas-sad':1.083, 'stella_bow-walk1':1.445, 'stella_bow-walk2':1.474, 'stella_bow-stretch':1.46, 'stella_bow-wash':1.079, 'stella_bow-loaf':1.455, 'stella_bow-play':1.595, 'stella_bow-sleep':1.378, 'stella_bow-sad':0.988, 'stella_crystal-walk1':1.433, 'stella_crystal-walk2':1.462, 'stella_crystal-stretch':1.448, 'stella_crystal-wash':1.07, 'stella_crystal-loaf':1.443, 'stella_crystal-play':1.581, 'stella_crystal-sleep':1.328, 'stella_crystal-sad':0.97},
    yuzu: {walk1: 1.507, walk2: 1.511, stretch: 1.489, wash: 1.129, loaf: 1.359, play: 1.568, sit: 1.003, yuzu_beret: 0.998, yuzu_crown: 1.003, yuzu_halo: 0.994, yuzu_xmas: 1.003, sad: 1.011, sleep: 1.22, 'yuzu_beret-walk1':1.545, 'yuzu_beret-walk2':1.611, 'yuzu_beret-stretch':1.392, 'yuzu_beret-wash':1.128, 'yuzu_beret-loaf':1.331, 'yuzu_beret-play':1.687, 'yuzu_beret-sleep':1.408, 'yuzu_beret-sad':1.103, 'yuzu_crown-walk1':1.538, 'yuzu_crown-walk2':1.548, 'yuzu_crown-stretch':1.416, 'yuzu_crown-wash':1.091, 'yuzu_crown-loaf':1.386, 'yuzu_crown-play':1.69, 'yuzu_crown-sleep':1.416, 'yuzu_crown-sad':1.076, 'yuzu_halo-walk1':1.752, 'yuzu_halo-walk2':1.757, 'yuzu_halo-stretch':1.735, 'yuzu_halo-wash':1.287, 'yuzu_halo-loaf':1.599, 'yuzu_halo-play':1.823, 'yuzu_halo-sleep':1.571, 'yuzu_halo-sad':1.144, 'yuzu_xmas-walk1':1.687, 'yuzu_xmas-walk2':1.693, 'yuzu_xmas-stretch':1.677, 'yuzu_xmas-wash':1.276, 'yuzu_xmas-loaf':1.54, 'yuzu_xmas-play':1.782, 'yuzu_xmas-sleep':1.587, 'yuzu_xmas-sad':1.213},
    zefir: {'zefir_ny_coat-walk1': 1.687, 'zefir_ny_coat-walk2': 1.676, 'zefir_ny_coat-stretch': 1.613, 'zefir_ny_coat-wash': 1.307, 'zefir_ny_coat-loaf': 1.655, 'zefir_ny_coat-play': 1.771, 'zefir_ny_coat-sleep': 1.645, 'zefir_ny_coat-sad': 1.197, 'zefir_ny_coat': 1.128, walk1: 1.454, walk2: 1.45, stretch: 1.399, wash: 1.122, loaf: 1.424, play: 1.534, sit: 1.095, zefir_crown: 1.095, zefir_pearls: 1.095, zefir_peony: 1.1, zefir_xmas: 1.104, sad: 1.104, sleep: 1.258, 'zefir_crown-walk1':1.563, 'zefir_crown-walk2':1.542, 'zefir_crown-stretch':1.466, 'zefir_crown-wash':1.191, 'zefir_crown-loaf':1.482, 'zefir_crown-play':1.677, 'zefir_crown-sleep':1.493, 'zefir_crown-sad':1.17, 'zefir_pearls-walk1':1.765, 'zefir_pearls-walk2':1.76, 'zefir_pearls-stretch':1.699, 'zefir_pearls-wash':1.368, 'zefir_pearls-loaf':1.732, 'zefir_pearls-play':1.859, 'zefir_pearls-sleep':1.649, 'zefir_pearls-sad':1.208, 'zefir_peony-walk1':1.805, 'zefir_peony-walk2':1.794, 'zefir_peony-stretch':1.732, 'zefir_peony-wash':1.399, 'zefir_peony-loaf':1.766, 'zefir_peony-play':1.895, 'zefir_peony-sleep':1.743, 'zefir_peony-sad':1.252, 'zefir_xmas-walk1':1.823, 'zefir_xmas-walk2':1.811, 'zefir_xmas-stretch':1.754, 'zefir_xmas-wash':1.413, 'zefir_xmas-loaf':1.783, 'zefir_xmas-play':1.92, 'zefir_xmas-sleep':1.726, 'zefir_xmas-sad':1.287}
  };

  function getCatDisplayImg(cat, accId, opts = {}) {
    if (!cat) return '';
    // Every outfit has its own sad and sleeping pictures, so clothes never vanish
    const dressed = accId && (opts.sulking ? 'sad' : (opts.sleeping ? 'sleep' : ''));
    if (dressed && CAT_ART[cat.id]?.[`${accId}-${dressed}`]) return catArtUrl(cat.id, `${accId}-${dressed}`);
    if (opts.sulking && cat.sadImg) return cat.sadImg;
    if (opts.sleeping && cat.sleepImg) return cat.sleepImg;
    if (accId) {
      const acc = getCatAccessoryById(accId);
      if (acc && acc.catId === cat.id && acc.img) return acc.img;
    }
    return cat.img;
  }

  function getAccessoriesForCat(catId) {
    return {
      exclusive: CAT_ACCESSORIES.filter((a) => a.catId === catId && a.group !== 'classic'),
      classic: CAT_ACCESSORIES.filter((a) => a.catId === catId && a.group === 'classic')
    };
  }

  function getCatOwnedAccessories(catId, st = state) {
    const map = st?.ownedCatAccessoriesByCat;
    if (map && Array.isArray(map[catId])) return map[catId];
    return [];
  }

  function catOwnsAccessory(catId, accId, st = state) {
    return getCatOwnedAccessories(catId, st).includes(accId);
  }

  // Verified grounded spots on the flat straight-on floor strip (v168 — also draggable in «Расстановка»!)
  // Height of the study desk picture on the stage, in % of the stage height
  const STUDY_DESK_HEIGHT = 22.9;
  const HERO_ROOM_SPOTS = {
    greenhouse: { left: '27.0%', bottom: '15.0%', width: '11.8%' },
    ogorod:     { left: '34.0%', bottom: '17.0%', width: '11.8%' },
    kitchen:    { left: '84.0%', bottom: '15.0%', width: '11.8%' },
    cafe:       { left: '39.0%', bottom: '15.0%', width: '11.8%' },
    study:      { left: '70.0%', bottom: '15.0%', width: '11.8%' }
  };

  // Distinct cozy floor/furniture spots in each room so cats sit naturally, uniformly sized,
  // clear of guests/furniture, with >= 20px breathing room above bottom HUD on 1440x900 & 1024x768!
  const MAX_CATS_PER_ROOM = 4;
  const MAX_FAV_CATS = 4;
  const CAT_GARDEN_ROOM = 'garden';
  const CAT_ROTATE_MIN_MS = 10 * 60 * 1000;
  const CAT_ROTATE_MAX_MS = 15 * 60 * 1000;
  // Poses and trips between rooms change at most once in this time
  const CAT_CALM_MS = 5 * 60 * 1000;
  let catNextTripAt = Date.now() + CAT_CALM_MS;

  const ROOM_CAT_SPOTS = {
    greenhouse: [
      { left: '15.0%', bottom: '12.5%', width: '7.4%' },
      { left: '66.0%', bottom: '12.5%', width: '7.4%' },
      { left: '78.0%', bottom: '13.5%', width: '7.4%' },
      { left: '44.0%', bottom: '12.5%', width: '7.4%' },
      { left: '14.0%', bottom: '13.5%', width: '7.4%' },
      { left: '88.0%', bottom: '13.0%', width: '7.4%' }
    ],
    ogorod: [
      { left: '20.0%', bottom: '14.5%', width: '7.4%' },
      { left: '44.0%', bottom: '14.5%', width: '7.4%' },
      { left: '68.0%', bottom: '14.5%', width: '7.4%' },
      { left: '82.0%', bottom: '14.5%', width: '7.4%' },
      { left: '30.0%', bottom: '21.0%', width: '7.2%' },
      { left: '56.0%', bottom: '21.0%', width: '7.2%' }
    ],
    kitchen: [
      { left: '24.0%', bottom: '12.5%', width: '7.4%' },
      { left: '48.0%', bottom: '12.5%', width: '7.4%' },
      { left: '62.0%', bottom: '12.5%', width: '7.4%' },
      { left: '36.0%', bottom: '13.5%', width: '7.4%' },
      { left: '74.0%', bottom: '13.5%', width: '7.4%' },
      { left: '14.0%', bottom: '13.5%', width: '7.4%' }
    ],
    cafe: [
      { left: '15.0%', bottom: '12.5%', width: '7.4%' },
      { left: '62.0%', bottom: '12.5%', width: '7.4%' },
      { left: '84.0%', bottom: '12.5%', width: '7.4%' },
      { left: '27.0%', bottom: '13.0%', width: '7.4%' },
      { left: '84.0%', bottom: '13.0%', width: '7.4%' },
      { left: '12.0%', bottom: '13.5%', width: '7.4%' }
    ]
  };

  const BOUQUET_RECIPES = {
    lavMini: {
      id: 'lavMini',
      name: 'Лавандовый пучок Прованса',
      starter: true,
      img: './assets/bouquet-lavender.png?v=88',
      ingredients: { lavender: 2 },
      craftSec: 25 * 60,
      sellCoins: 46,
      xp: 18,
      desc: 'Ароматные веточки лаванды в тёплом крафте с сиреневой лентой.'
    },
    peonyMorning: {
      id: 'peonyMorning',
      name: 'Пионовое утро',
      chestTier: 'wood',
      img: './assets/bouquet-pastel.png?v=88',
      ingredients: { peony: 2, lavender: 1 },
      craftSec: 30 * 60,
      sellCoins: 88,
      xp: 32,
      desc: 'Пышные розовые и кремовые пионы с веточками лаванды — любимый букет мастерской!'
    },
    summerMeadow: {
      id: 'summerMeadow',
      name: 'Ромашковая полянка',
      chestTier: 'wood',
      img: './assets/bouquet-summer.png?v=88',
      ingredients: { chamomile: 2 },
      altIngredients: { tulip: 2 },
      craftSec: 30 * 60,
      sellCoins: 68,
      xp: 26,
      desc: 'Персиковые тюльпаны, белые ромашки и черника в мятной обёртке.'
    },
    cloudHydrangea: {
      id: 'cloudHydrangea',
      name: 'Небесная гортензия',
      chestTier: 'floral',
      img: './assets/bouquet-hydrangea.png?v=88',
      ingredients: { hydrangea: 2, peony: 1 },
      craftSec: 35 * 60,
      sellCoins: 138,
      xp: 48,
      desc: 'Воздушное облако голубой и лиловой гортензии в кремовом льне с голубым бантом.'
    },
    sakuraSpark: {
      id: 'sakuraSpark',
      name: 'Весенняя ветка сакуры',
      chestTier: 'floral',
      img: './assets/bouquet-sakura.png?v=88',
      ingredients: { sakura: 2 },
      altIngredients: { starflower: 2 },
      craftSec: 35 * 60,
      sellCoins: 185,
      xp: 62,
      desc: 'Тонкие цветущие ветви розовой сакуры в нежной креповой бумаге.'
    },
    dreamRoyal: {
      id: 'dreamRoyal',
      name: 'Королевский букет мечты',
      chestTier: 'sun',
      img: './assets/bouquet-royal.png?v=88',
      ingredients: { rainbowRose: 1, lotus: 1 },
      craftSec: 40 * 60,
      sellCoins: 270,
      xp: 90,
      desc: 'Сказочный букет из редчайших роз, гортензии и сакуры в кружеве — гордость мастерской!'
    }
  };

  const STOVE_STATIONS = {
    kettle: {
      id: 'kettle',
      name: 'Чайничек',
      emoji: '🫖',
      toolEmoji: '🫖',
      verb: 'Завари аромат',
      stirHint: 'Води кругами по чайничку, чтобы раскрылся аромат',
      left: '15.2%',
      top: '47.6%',
      width: '8.8%',
      height: '14.0%',
      steam: true
    },
    pot: {
      id: 'pot',
      name: 'Кастрюлька',
      emoji: '🍲',
      toolEmoji: '🥄',
      verb: 'Помешай супчик',
      stirHint: 'Мешай деревянной ложкой по кругу (или кликай)',
      left: '23.1%',
      top: '48.8%',
      width: '8.6%',
      height: '11.5%',
      steam: true
    },
    oven: {
      id: 'oven',
      name: 'Духовка',
      emoji: '🧁',
      toolEmoji: '🥄',
      verb: 'Взбей тесто',
      stirHint: 'Взбивай тесто кругами в миске перед духовкой',
      left: '19.6%',
      top: '69.2%',
      width: '15.2%',
      height: '15.2%',
      steam: false
    }
  };
  const STOVE_ORDER = ['kettle', 'pot', 'oven'];
  const STIR_COOLDOWN_MS = 3 * 60 * 1000;

  const KITCHEN_RECIPES = {
    lavTea: {
      id: 'lavTea',
      name: 'Травяной чай с лавандой',
      station: 'kettle',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f4dfb4, #d29c68 62%, #a86f46 100%)',
      forCats: false,
      starter: true,
      img: './assets/dish-tea.png?v=162',
      ingredients: { lavender: 2 },
      cookSec: 25 * 60,
      sellCoins: 42,
      xp: 16,
      desc: 'Тёплый ароматный чай с веточкой лаванды в фарфоровой чашке.'
    },
    berryTart: {
      id: 'berryTart',
      name: 'Клубничный торт',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff3f4, #f7c5ce 62%, #e692a6 100%)',
      forCats: false,
      chestTier: 'wood',
      img: './assets/dish-tart.png?v=162',
      ingredients: { strawberry: 2 },
      cookSec: 30 * 60,
      sellCoins: 72,
      xp: 26,
      desc: 'Нежный домашний клубничный тортик со взбитыми сливками.'
    },
    tomatoSoup: {
      id: 'tomatoSoup',
      name: 'Томатный суп-крем',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f28d64, #d95a3a 62%, #b53f26 100%)',
      forCats: false,
      chestTier: 'wood',
      img: './assets/dish-soup.png?v=162',
      ingredients: { tomato: 2 },
      cookSec: 35 * 60,
      sellCoins: 96,
      xp: 34,
      desc: 'Бархатный томатный суп со свежим базиликом и круассаном.'
    },
    lemonCake: {
      id: 'lemonCake',
      name: 'Лимонно-голубичный кекс',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff8d2, #f5d882 62%, #deb654 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-lemoncake.png?v=162',
      ingredients: { lemon: 1, blueberry: 1 },
      cookSec: 35 * 60,
      sellCoins: 122,
      xp: 44,
      desc: 'Воздушный домашний кекс с лимонной глазурью и сладкой голубикой.'
    },
    peachPie: {
      id: 'peachPie',
      name: 'Персиковый пирог',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #ffe8cc, #f2b77c 62%, #d98c4e 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-peachpie.png?v=162',
      ingredients: { peachTree: 2 },
      cookSec: 40 * 60,
      sellCoins: 152,
      xp: 54,
      desc: 'Румяный тёплый пирог из садовых персиков с корицей.'
    },
    chamomileTea: {
      id: 'chamomileTea',
      name: 'Ромашково-медовый чай',
      station: 'kettle',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff5c4, #f0c966 62%, #d19b38 100%)',
      forCats: false,
      chestTier: 'wood',
      img: './assets/dish-chamomile.png?v=162',
      ingredients: { chamomile: 2 },
      cookSec: 26 * 60,
      sellCoins: 88,
      xp: 32,
      desc: 'Золотистый травяной чай с ромашкой и каплей тёплого цветочного мёда.'
    },
    peonyJam: {
      id: 'peonyJam',
      name: 'Цветочное варенье с пионом',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #ffd6e0, #ec8aa3 62%, #c95a78 100%)',
      forCats: false,
      chestTier: 'wood',
      img: './assets/dish-peonyjam.png?v=162',
      ingredients: { peony: 1, tulip: 1 },
      cookSec: 32 * 60,
      sellCoins: 112,
      xp: 40,
      desc: 'Нежное розовое варенье из лепестков пиона и тюльпана с хрустящими тостами.'
    },
    sakuraMochi: {
      id: 'sakuraMochi',
      name: 'Нежные моти с сакурой',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #ffeaf0, #f5b8c9 62%, #de8ba3 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-sakuramochi.png?v=162',
      ingredients: { sakura: 2 },
      cookSec: 34 * 60,
      sellCoins: 144,
      xp: 50,
      desc: 'Воздушные розовые моти в весенних листочках сакуры на фарфоровом блюдце.'
    },
    lotusPudding: {
      id: 'lotusPudding',
      name: 'Сливочный пудинг с лотосом',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f4edff, #cbb9ef 62%, #9a85cb 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-lotuspudding.png?v=162',
      ingredients: { lotus: 1, hydrangea: 1 },
      cookSec: 38 * 60,
      sellCoins: 168,
      xp: 58,
      desc: 'Шёлковый молочный пудинг с нежным сиропом из лотоса и голубой гортензии.'
    },
    starTart: {
      id: 'starTart',
      name: 'Звёздный медовый тарт',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #e5e8ff, #9fa8e8 62%, #6872bd 100%)',
      forCats: false,
      chestTier: 'sun',
      img: './assets/dish-startart.png?v=162',
      ingredients: { starflower: 2 },
      cookSec: 40 * 60,
      sellCoins: 198,
      xp: 68,
      desc: 'Хрустящий золотистый тарт с ягодным кремом и мерцающими звёздными цветами.'
    },
    rainbowLatte: {
      id: 'rainbowLatte',
      name: 'Радужный розовый латте',
      station: 'kettle',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff0f8, #f2a8d4 62%, #c986d9 100%)',
      forCats: false,
      chestTier: 'sun',
      img: './assets/dish-rainbowlatte.png?v=162',
      ingredients: { rainbowRose: 1, chamomile: 1 },
      cookSec: 36 * 60,
      sellCoins: 220,
      xp: 76,
      desc: 'Пышный сливочный латте с лепестками радужной розы и нежной пенкой.'
    },
    lavenderScone: {
      id: 'lavenderScone',
      name: 'Лавандовые сконы с голубикой',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f8eeff, #d9baf2 62%, #ab84cf 100%)',
      forCats: false,
      chestTier: 'wood',
      img: './assets/dish-lavenderscone.png?v=165',
      ingredients: { lavender: 1, blueberry: 1 },
      cookSec: 28 * 60,
      sellCoins: 118,
      xp: 42,
      desc: 'Тёплые рассыпчатые сконы с нежной лавандовой глазурью и свежими ягодами голубики.'
    },
    pumpkinSoup: {
      id: 'pumpkinSoup',
      name: 'Тыквенный крем-суп с булочкой',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #ffe8b8, #f2a64c 62%, #cc7224 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-pumpkinsoup.png?v=198',
      ingredients: { pumpkin: 1, carrot: 1 },
      cookSec: 36 * 60,
      sellCoins: 310,
      xp: 96,
      desc: 'Бархатный солнечный тыквенный суп со сливками, семечками, шалфеем и румяной булочкой.'
    },
    cornChowder: {
      id: 'cornChowder',
      name: 'Кукурузный суп в хлебном горшочке',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff3c4, #f2c864 62%, #cc9430 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-cornchowder.png?v=194',
      ingredients: { corn: 1, potato: 1 },
      cookSec: 40 * 60,
      sellCoins: 345,
      xp: 105,
      desc: 'Нежный сливочный суп со сладкой золотой кукурузой и картошечкой в хрустящем хлебном горшочке.'
    },
    camelliaTea: {
      id: 'camelliaTea',
      name: 'Цветочный улун с камелией',
      station: 'kettle',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff3ec, #f2b7a8 62%, #d48278 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-camelliatea.png?v=208',
      ingredients: { camellia: 1, peachTree: 1 },
      cookSec: 30 * 60,
      sellCoins: 158,
      xp: 56,
      desc: 'Нежный сливочный улун с лепестками пудровой камелии, садовым персиком и песочным печеньем.'
    },
    eggplantGratin: {
      id: 'eggplantGratin',
      name: 'Рататуй с баклажаном и томатами',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #ffdcb8, #d86c4e 62%, #9a3e2e 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-eggplantgratin.png?v=208',
      ingredients: { eggplant: 1, tomato: 1 },
      cookSec: 38 * 60,
      sellCoins: 365,
      xp: 112,
      desc: 'Запечённые кружочки бархатного баклажана, солнечных томатов и цуккини с базиликом и тёплой булочкой.'
    },
    borscht: {
      id: 'borscht',
      name: 'Домашний борщ со сметаной',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f8a2b0, #c84258 64%, #8e2438 100%)',
      forCats: false,
      starter: true,
      img: './assets/dish-borscht.png?v=200',
      ingredients: { beet: 1, potato: 1 },
      cookSec: 36 * 60,
      sellCoins: 290,
      xp: 90,
      desc: 'Ароматный рубиновый борщ из свежей свёколки и молодой картошечки со сметаной и укропом!'
    },
    carrotCake: {
      id: 'carrotCake',
      name: 'Морковный торт с корицей',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff4dc, #e8a262 62%, #b86c34 100%)',
      forCats: false,
      starter: true,
      img: './assets/dish-carrotcake.png?v=162',
      ingredients: { carrot: 2 },
      cookSec: 34 * 60,
      sellCoins: 260,
      xp: 82,
      desc: 'Нежный пряный морковный бисквит со сливочным кремом, орешками и сахарной морковкой.'
    },
    bakedPotato: {
      id: 'bakedPotato',
      name: 'Картошечка с редисом и зеленью',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff8de, #e6c678 62%, #b89248 100%)',
      forCats: false,
      starter: true,
      img: './assets/dish-bakedpotato.png?v=162',
      ingredients: { potato: 1, radish: 1 },
      cookSec: 30 * 60,
      sellCoins: 245,
      xp: 78,
      desc: 'Запечённая до золотистой корочки молодая картошечка с хрустящей редиской, маслом и укропом.'
    },
    catTreat: {
      id: 'catTreat',
      name: 'Сливочное печенье для котов',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff6e2, #ecd0a4 62%, #cfa672 100%)',
      forCats: true,
      starter: true,
      img: './assets/dish-cattreat.png?v=162',
      ingredients: { strawberry: 1, lavender: 1 },
      altIngredients: { tomato: 1, strawberry: 1 },
      cookSec: 25 * 60,
      sellCoins: 35,
      xp: 22,
      desc: 'Мисочка печенек-рыбок и лапок! Угости любого кота в «🐱 Коты» → сразу +18 ♥ доверия!'
    },
    nyCocoa: {
      id: 'nyCocoa',
      name: 'Какао с маршмеллоу',
      station: 'kettle',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f3dcc4, #a9744f 62%, #6f4630 100%)',
      forCats: false,
      season: 'ny',
      chestTier: 'wood',
      img: './assets/ny/dish-cocoa.png?v=201',
      ingredients: { lavender: 1, strawberry: 1 },
      cookSec: 26 * 60,
      sellCoins: 78,
      xp: 26,
      desc: 'Густое какао со взбитыми сливками, маршмеллоу и карамельной тросточкой.'
    },
    nyCookies: {
      id: 'nyCookies',
      name: 'Имбирное печенье',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #ffe9c8, #d99a5b 62%, #a96a35 100%)',
      forCats: false,
      season: 'ny',
      chestTier: 'wood',
      img: './assets/ny/dish-cookies.png?v=201',
      ingredients: { carrot: 1, strawberry: 1 },
      cookSec: 30 * 60,
      sellCoins: 190,
      xp: 60,
      desc: 'Пряничный человечек, ёлочка, звезда и снежинка в сахарной глазури.'
    },
    nyMandarin: {
      id: 'nyMandarin',
      name: 'Мандариновый торт',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff0cf, #f2ab54 62%, #cf7a2c 100%)',
      forCats: false,
      season: 'ny',
      chestTier: 'floral',
      img: './assets/ny/dish-mandarin-cake.png?v=201',
      ingredients: { lemon: 2 },
      cookSec: 34 * 60,
      sellCoins: 150,
      xp: 48,
      desc: 'Нежный торт с дольками мандарина и сливочным кремом.'
    },
    nyPunch: {
      id: 'nyPunch',
      name: 'Безалкогольный глинтвейн',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #e58b86, #a3303c 62%, #6d1a28 100%)',
      forCats: false,
      season: 'ny',
      chestTier: 'floral',
      img: './assets/ny/dish-mulledwine.png?v=201',
      ingredients: { blueberry: 1, strawberry: 1 },
      cookSec: 28 * 60,
      sellCoins: 118,
      xp: 38,
      desc: 'Горячий ягодный напиток с апельсином, корицей и бадьяном.'
    },
    nyOlivier: {
      id: 'nyOlivier',
      name: 'Салат оливье',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fbf4d8, #dfd08d 62%, #a9b765 100%)',
      forCats: false,
      season: 'ny',
      chestTier: 'floral',
      img: './assets/ny/dish-olivier.png?v=201',
      ingredients: { potato: 1, carrot: 1 },
      cookSec: 32 * 60,
      sellCoins: 280,
      xp: 88,
      desc: 'Тот самый салат в красивой салатнице. Без него Новый год не наступает.'
    },
    nyLog: {
      id: 'nyLog',
      name: 'Рождественское полено',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f1d9bd, #8f5a3a 62%, #5c3523 100%)',
      forCats: false,
      season: 'ny',
      chestTier: 'sun',
      img: './assets/ny/dish-yulelog.png?v=201',
      ingredients: { peachTree: 1, strawberry: 1 },
      cookSec: 36 * 60,
      sellCoins: 140,
      xp: 45,
      desc: 'Шоколадный рулет в виде полена с кремом, клюквой и грибочками из безе.'
    },
    moonTart: {
      id: 'moonTart',
      name: 'Тарталетка лунной орхидеи',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f4ebff, #cdb8f0 62%, #8e74c4 100%)',
      forCats: false,
      merchantOnly: true,
      img: './assets/dish-moon-tart.png?v=162',
      ingredients: { moonOrchid: 1, wildBlueberry: 1 },
      altIngredients: { moonOrchid: 1, blueberry: 2 },
      cookSec: 36 * 60,
      sellCoins: 215,
      xp: 66,
      desc: 'Эксклюзивный рецепт Бродячего торговца: хрустящая тарталетка с лавандовым кремом, дикой голубикой и лепестком лунной орхидеи.'
    },
    artichokeBake: {
      id: 'artichokeBake',
      name: 'Запечённый артишок с лимоном',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #f4f7d8, #c2cf8a 62%, #869e56 100%)',
      forCats: false,
      chestTier: 'sun',
      img: './assets/dish-artichokebake.png?v=214',
      ingredients: { artichoke: 1, lemon: 1 },
      cookSec: 38 * 60,
      sellCoins: 380,
      xp: 118,
      desc: 'Нежные половинки запечённого артишока с травами, сливочным маслом и дольками солнечного лимона.'
    },
    peaSoup: {
      id: 'peaSoup',
      name: 'Крем-суп из зелёного горошка',
      station: 'pot',
      liquidColor: 'radial-gradient(circle at 38% 34%, #eef6dc, #a8c98a 62%, #6d9458 100%)',
      forCats: false,
      chestTier: 'floral',
      img: './assets/dish-peasoup.png?v=218',
      ingredients: { peas: 1, potato: 1 },
      cookSec: 34 * 60,
      sellCoins: 325,
      xp: 100,
      desc: 'Нежный бархатный крем-суп из сахарного горошка со сливками, хрустящими гренками и веточкой зелени.'
    },
    lilyPavlova: {
      id: 'lilyPavlova',
      name: 'Павлова с клубникой и ландышем',
      station: 'oven',
      liquidColor: 'radial-gradient(circle at 38% 34%, #fff8fa, #f6c4d0 62%, #d87a92 100%)',
      forCats: false,
      chestTier: 'floral',
      season: ['spring', 'tea_party'],
      img: './assets/dish-lilypavlova.png?v=227',
      ingredients: { lilyValley: 1, strawberry: 1 },
      cookSec: 34 * 60,
      sellCoins: 148,
      xp: 52,
      desc: 'Воздушная хрустящая меренга со взбитыми сливками, спелой клубникой и жемчужными цветочками ландыша.'
    }
  };

  // Café Guests (order ONLY Kitchen food & drinks, or visit to pet cats! More VIP guests unlock with levels!)
  const CAFE_GUESTS = {
    student: {
      id: 'student',
      name: 'Даня',
      role: 'Сонный студент-инженер',
      minLevel: 1,
      tipBonus: 0,
      img: './assets/guest-student.png?v=169',
      fullImg: './assets/guest-student-full.png?v=169',
      seatedImg: './assets/guest-student-seated.png?v=186',
      winterImg: './assets/ny/guest-student.png?v=201',
      favDishes: ['lavTea', 'berryTart', 'tomatoSoup', 'chamomileTea', 'peonyJam', 'lavenderScone', 'pumpkinSoup', 'cornChowder'],
      favBouquets: ['lavMini', 'summerMeadow'],
      quotes: [
        'После комплексного анализа мне срочно нужен чай и тишина…',
        'У вас тут пахнет так, будто я уже сдал все экзамены на 95!',
        'Можно ещё кусочек? Я честно решил целых три задачи сегодня.'
      ]
    },
    artist: {
      id: 'artist',
      name: 'Лина',
      female: true,
      role: 'Художница в розовом берете',
      minLevel: 1,
      tipBonus: 0,
      img: './assets/guest-artist.png?v=198',
      fullImg: './assets/guest-artist-full.png?v=169',
      seatedImg: './assets/guest-artist-seated.png?v=186',
      winterImg: './assets/ny/guest-artist.png?v=201',
      favDishes: ['berryTart', 'lavTea', 'lemonCake', 'peonyJam', 'sakuraMochi', 'rainbowLatte', 'lavenderScone'],
      favBouquets: ['peonyMorning', 'lavMini', 'summerMeadow', 'cloudHydrangea'],
      quotes: [
        'Какой свет у вас в окнах! Можно я зарисую ваши букетики?',
        'Палитра этого клубничного торта просто идеальна для моей акварели.',
        'Обожаю, когда мимо столика важно проходит пушистый кот!'
      ]
    },
    granny: {
      id: 'granny',
      name: 'Марта',
      female: true,
      role: 'Бабушка-ботаник (+15% чаевых)',
      minLevel: 2,
      tipBonus: 0.15,
      img: './assets/guest-granny.png?v=169',
      fullImg: './assets/guest-granny-full.png?v=169',
      seatedImg: './assets/guest-granny-seated.png?v=186',
      winterImg: './assets/ny/guest-granny.png?v=201',
      favDishes: ['lavTea', 'tomatoSoup', 'peachPie', 'chamomileTea', 'peonyJam', 'lotusPudding', 'pumpkinSoup', 'cornChowder'],
      favBouquets: ['peonyMorning', 'cloudHydrangea', 'sakuraSpark'],
      quotes: [
        'Деточка, твои цветы растут от чистого сердца — сразу видно!',
        'Томатный суп просто как в детстве, спасибо тебе, солнышко.',
        'Оставляю тебе щедрые чаевые, ты большая умница!'
      ]
    },
    musician: {
      id: 'musician',
      name: 'Акира',
      role: 'VIP-гость · инди-музыкант (+30% чаевых)',
      minLevel: 4,
      tipBonus: 0.30,
      img: './assets/guest-musician.png?v=169',
      fullImg: './assets/guest-musician-full.png?v=169',
      seatedImg: './assets/guest-musician-seated.png?v=186',
      winterImg: './assets/ny/guest-musician.png?v=201',
      favDishes: ['berryTart', 'lemonCake', 'lavTea', 'peachPie', 'sakuraMochi', 'lotusPudding', 'rainbowLatte', 'lavenderScone'],
      favBouquets: ['summerMeadow', 'sakuraSpark', 'peonyMorning'],
      quotes: [
        'Под вашу музыку и аромат выпечки я написал лучший припев за месяц!',
        'Этот кекс звучит как идеальный джазовый аккорд.',
        'Держи большие чаевые — здесь самая душевная атмосфера в городе!'
      ]
    },
    astrologer: {
      id: 'astrologer',
      name: 'Селеста',
      female: true,
      role: 'VIP-гость · звёздный астролог (+50% чаевых)',
      minLevel: 6,
      tipBonus: 0.50,
      img: './assets/guest-astrologer.png?v=169',
      fullImg: './assets/guest-astrologer-full.png?v=169',
      seatedImg: './assets/guest-astrologer-seated.png?v=186',
      winterImg: './assets/ny/guest-astrologer.png?v=201',
      favDishes: ['peachPie', 'lemonCake', 'berryTart', 'tomatoSoup', 'starTart', 'lotusPudding', 'rainbowLatte', 'pumpkinSoup', 'cornChowder'],
      favBouquets: ['dreamRoyal', 'sakuraSpark', 'cloudHydrangea', 'peonyMorning'],
      quotes: [
        'Звёзды подсказали, что сегодня здесь подают нечто волшебное ✨',
        'Твои коты и букеты сияют мягче лунного света!',
        'Возьми щедрый звёздный дар за такой чудесный приём!'
      ]
    },
    // A new guest every 2-3 levels
    theo: {
      id: 'theo',
      name: 'Тео',
      role: 'Почтальон с письмами (+20% чаевых)',
      minLevel: 8,
      tipBonus: 0.20,
      img: './assets/guest-theo.png?v=201',
      fullImg: './assets/guest-theo-full.png?v=201',
      seatedImg: './assets/guest-theo-seated.png?v=201',
      favDishes: ['pumpkinSoup', 'bakedPotato', 'berryTart', 'cornChowder'],
      favBouquets: ['summerMeadow', 'lavMini'],
      quotes: [
        'Вам письмо! Обратный адрес: «от солнышка».',
        'Обошёл весь город, а пахнет вкусно только у вас.',
        'Коты уже знают мою сумку. Там точно была печенька.'
      ]
    },
    sofi: {
      id: 'sofi',
      name: 'Софи',
      female: true,
      role: 'Библиотекарь с гербарием (+25% чаевых)',
      minLevel: 10,
      tipBonus: 0.25,
      img: './assets/guest-sofi.png?v=201',
      fullImg: './assets/guest-sofi-full.png?v=201',
      seatedImg: './assets/guest-sofi-seated.png?v=201',
      favDishes: ['lavTea', 'chamomileTea', 'lavenderScone', 'peonyJam'],
      favBouquets: ['cloudHydrangea', 'lavMini'],
      quotes: [
        'Тишина, чай и кот на коленях: идеальный читальный зал.',
        'Можно мне лепесток с пола? Он ляжет ровно на сто двадцатую страницу.',
        'Я принесла вам закладку. Она пахнет лавандой.'
      ]
    },
    oskar: {
      id: 'oskar',
      name: 'Оскар',
      role: 'Старый пекарь (+35% чаевых)',
      minLevel: 12,
      tipBonus: 0.35,
      img: './assets/guest-oskar.png?v=201',
      fullImg: './assets/guest-oskar-full.png?v=201',
      seatedImg: './assets/guest-oskar-seated.png?v=201',
      favDishes: ['peachPie', 'lemonCake', 'berryTart', 'tomatoSoup'],
      favBouquets: ['peonyMorning', 'summerMeadow'],
      quotes: [
        'Корочка поёт! Уж я-то в корочках понимаю.',
        'Сорок лет пеку хлеб, а за добавкой хожу к вам.',
        'Секрет простой: тёплые руки и никуда не спешить.'
      ]
    },
    yuna: {
      id: 'yuna',
      name: 'Юна',
      female: true,
      role: 'Маленькая гостья с вертушкой (+40% чаевых)',
      minLevel: 15,
      tipBonus: 0.40,
      size: 0.8,
      img: './assets/guest-yuna.png?v=201',
      fullImg: './assets/guest-yuna-full.png?v=201',
      seatedImg: './assets/guest-yuna-seated.png?v=201',
      favDishes: ['sakuraMochi', 'rainbowLatte', 'lemonCake', 'berryTart'],
      favBouquets: ['sakuraSpark', 'lavMini'],
      quotes: [
        'А можно погладить вообще всех котов? По очереди!',
        'Я копила на пирожное целых три дня.',
        'Моя вертушка крутится быстрее, когда тут весело!'
      ]
    },
    rafael: {
      id: 'rafael',
      name: 'Рафаэль',
      role: 'Часовщик (+50% чаевых)',
      minLevel: 18,
      tipBonus: 0.50,
      img: './assets/guest-rafael.png?v=201',
      fullImg: './assets/guest-rafael-full.png?v=201',
      seatedImg: './assets/guest-rafael-seated.png?v=201',
      favDishes: ['starTart', 'lotusPudding', 'lavTea', 'peachPie'],
      favBouquets: ['dreamRoyal', 'cloudHydrangea'],
      quotes: [
        'По моим часам сейчас ровно время чая.',
        'У вас время идёт мягче. Проверял трижды.',
        'Хороший пирог, как хороший механизм: ничего лишнего.'
      ]
    },
    aurora: {
      id: 'aurora',
      name: 'Аврора',
      female: true,
      role: 'Балерина после репетиции (+60% чаевых)',
      minLevel: 21,
      tipBonus: 0.60,
      img: './assets/guest-aurora.png?v=201',
      fullImg: './assets/guest-aurora-full.png?v=201',
      seatedImg: './assets/guest-aurora-seated.png?v=201',
      favDishes: ['lotusPudding', 'sakuraMochi', 'rainbowLatte', 'peonyJam'],
      favBouquets: ['peonyMorning', 'sakuraSpark', 'dreamRoyal'],
      quotes: [
        'После репетиции ноги несут меня только сюда.',
        'Ваша кошка тянется лучше всей нашей труппы.',
        'Белые розы сегодня для вас, а не со сцены.'
      ]
    }
  };

  const HERO_OUTFITS = [
    { id: 'cozy',    name: 'Уютный свитер',        badge: '☕ Уютный свитер',  price: 0,   css: 'outfit-cozy',    img: './assets/avatar-outfit-cozy.png?v=101',    desc: 'Тёплый кремовый вязаный свитер, розовая юбка, пушистые тапочки и кружка чая.' },
    { id: 'florist', name: 'Фартук флориста',      badge: '🌸 Флорист',       price: 0,   css: 'outfit-florist', img: './assets/avatar-outfit-florist.png?v=117', desc: 'Шалфейный льняной фартук с ножницами, букетик цветов и ботиночки.' },
    { id: 'barista', name: 'Фартук бариста',       badge: '🥐 Бариста',       price: 0,   css: 'outfit-barista', img: './assets/avatar-outfit-barista.png?v=101', desc: 'Полосатый кофейный фартук, шоколадная юбка, туфельки и чашечка латте.' },
    { id: 'bonnet',  name: 'Розовый кардиган и платье', badge: '🎀 Нежное платье', price: 95,  css: 'outfit-florist', img: './assets/avatar-outfit-bonnet.png?v=101',  desc: 'Розовый вязаный кардиган поверх кружевного платья, сердечко и тапочки-зайки.' },
    { id: 'wreath',  name: 'Сарафан с ромашками',  badge: '🌼 Летний сарафан',price: 130, css: 'outfit-cozy',    img: './assets/avatar-outfit-wreath.png?v=101',  desc: 'Солнечный пастельный сарафан с вышитыми ромашками и плетёная корзинка.' },
    { id: 'star',    name: 'Звёздный кардиган',    badge: '✨ Звёздный образ',price: 175, css: 'outfit-star',    img: './assets/avatar-outfit-star.png?v=101',    desc: 'Сиреневый кардиган со звёздами и луной, лавандовые ботинки и баночка звёздного света.' },
    { id: 'velvet',  name: 'Шалфейный сарафан с клубничкой', badge: '🍓 Шалфейный сарафан', price: 210, chestOnly: true, chestTier: 'floral', css: 'outfit-florist', img: './assets/avatar-outfit-velvet.png?v=197', desc: 'Скрытый образ из сундука: вельветовый шалфейный сарафан с вышитой клубничкой и корзинкой лаванды.' },
    { id: 'moon',    name: 'Звёздная накидка с фонариком', badge: '🌙 Звёздная накидка', price: 260, chestOnly: true, chestTier: 'sun', css: 'outfit-star', img: './assets/avatar-outfit-moon.png?v=197', desc: 'Скрытый образ из сундука: вязаная голубая накидка со звёздами, плиссированная юбка и тёплый фонарик.' },
    { id: 'chamomile_dress', name: 'Ромашковое платье с передником', badge: '🌼 Ромашковое платье', price: 235, chestOnly: true, chestTier: 'floral', css: 'outfit-cozy', img: './assets/avatar-outfit-chamomile_dress.png?v=218', desc: 'Скрытый образ из сундука: пудрово-розовый сарафан с вышитыми ромашками, кремовая блуза и корзинка цветов.' },
    { id: 'ny_dress', name: 'Красный сарафан со снежинками', badge: '🎄 Новогодний сарафан', price: 280, css: 'outfit-florist', img: './assets/avatar-outfit-ny_dress.png?v=201', desc: 'Тёплый сарафан с меховой оторочкой, вязаный свитер, сапожки и корзинка с подарками.' }
  ];

  const HERO_HAIRSTYLES = [
    { id: 'waves',       name: 'Длинные кудряшки',       price: 0,   img: './assets/avatar-hair-waves.png?v=198',       desc: 'Пышные тёмно-каштановые волны и мягкая чёлка.' },
    { id: 'high_bun',    name: 'Уютный высокий пучок',   price: 0,   img: './assets/avatar-hair-high_bun.png?v=198',    desc: 'Аккуратный пучок на макушке с лёгкими прядками у лица.' },
    { id: 'buns',        name: 'Два пучка с бантиками',  price: 0,   img: './assets/avatar-hair-buns.png?v=198',        desc: 'Милые двойные пучки, перевязанные розовыми шёлковыми лентами.' },
    { id: 'bob',         name: 'Пышное каре с заколкой', price: 85,  img: './assets/avatar-hair-bob.png?v=198',         desc: 'Короткое волнистое каре с золотой заколкой-листиком.' },
    { id: 'braids',      name: 'Косички с ромашками',    price: 105, img: './assets/avatar-hair-braids.png?v=198',      desc: 'Две уютные косички с вплетёнными ромашками и бантиками.' },
    { id: 'bonnet_hair', name: 'Пушистый розовый чепчик',price: 120, img: './assets/avatar-hair-bonnet_hair.png?v=198', desc: 'Вязаный розовый чепчик на завязках с мягкими локонами.' },
    { id: 'beret_hair',  name: 'Звёздный сиреневый берет',price: 150, img: './assets/avatar-hair-beret_hair.png?v=198', desc: 'Сказочный сиреневый берет с золотым полумесяцем и звёздочками.' },
    { id: 'flower_crown', name: 'Веночек из ромашек и роз', price: 185, chestOnly: true, chestTier: 'wood', img: './assets/avatar-hair-flower_crown.png?v=198', desc: 'Скрытая причёска из сундука: воздушные локоны с нежным венком из ромашек и розочек.' },
    { id: 'ribbon_ponytail', name: 'Хвостик с розовым бантом', price: 215, chestOnly: true, chestTier: 'floral', img: './assets/avatar-hair-ribbon_ponytail.png?v=198', desc: 'Скрытая причёска из сундука: мягкий кудрявый хвостик на плече с бархатным розовым бантом.' },
    { id: 'lavender_braid', name: 'Коса-ободок с лавандой', price: 230, chestOnly: true, chestTier: 'floral', img: './assets/avatar-hair-lavender_braid.png?v=214', desc: 'Скрытая причёска из сундука: мягкие локоны с аккуратной косой-ободком, веточками лаванды и сиреневым бантиком.' },
    { id: 'ny_buns', name: 'Пучки с остролистом', price: 220, img: './assets/avatar-hair-ny_buns.png?v=201', desc: 'Два пучка с зелёными лентами и веточками остролиста.' }
  ];

  function renderAvatarCompositeHtml(outfitId, hairId, extraClass = '') {
    const o = HERO_OUTFITS.find((x) => x.id === outfitId) || HERO_OUTFITS[0];
    const h = HERO_HAIRSTYLES.find((x) => x.id === hairId) || HERO_HAIRSTYLES[0];
    return `
      <div class="avatar-composite ${extraClass}">
        <img class="avatar-layer avatar-layer-outfit" src="${o.img}" alt="${o.name}" draggable="false" />
        <img class="avatar-layer avatar-layer-hair" src="${h.img}" alt="${h.name}" draggable="false" />
      </div>
    `;
  }

  const HOME_MOODS = [
    { id: 'morning', name: 'Тёплое утро',    icon: '☀️', desc: 'Яркие золотые лучи и свежий сад за окном.' },
    { id: 'sunset',  name: 'Розовый закат',  icon: '🌅', desc: 'Медово-персиковое вечернее свечение и уют.' },
    { id: 'starry',  name: 'Звёздная ночь',  icon: '🌙', desc: 'Мягкий лавандовый полумрак и тёплая лампа на полке.' }
  ];

  // Level-based decor price scaling (+15% per level above 1, rounded to nearest 5 coins)
  const DECOR_PRICE_LEVEL_STEP = 0.15;
  function getDecorPriceMultiplier(level = state.level) {
    const lvl = Math.max(1, Math.floor(Number(level) || 1));
    return 1 + (lvl - 1) * DECOR_PRICE_LEVEL_STEP;
  }
  function getDecorPrice(basePrice, level = state.level) {
    const base = Math.max(0, Number(basePrice) || 0);
    if (base <= 0) return 0;
    const raw = base * getDecorPriceMultiplier(level);
    return Math.max(base, Math.round(raw / 5) * 5);
  }

  // ===== Default State (Clean start: Sunlight comes strictly from studying!) =====
  function createInitialState() {
    const now = Date.now();
    return {
      sunlight: 0,
      coins: 0,
      level: 1,
      xp: 0,
      soundOn: true,
      musicOn: true,
      gardenVolume: 0.42,
      pianoVolume: 0.56,
      unlockedTracks: ['ny_deck_halls', 'ny_wish_bg', 'jazz_backbay', 'jazz_bossa', 'piano_gymnopedie', 'nature_fireplace', 'nature_rain'],
      activeTrackId: 'ny_deck_halls',
      musicPlaylistMode: 'all',
      musicAutoRotate: true,
      holidayTreats: {},
      roomAudioMix: {
        greenhouse: { ambient: 0.78, melody: 0.36 },
        bouquets:   { ambient: 0.78, melody: 0.36 },
        kitchen:    { ambient: 0.78, melody: 0.36 },
        cafe:       { ambient: 0.78, melody: 0.36 },
        home:       { ambient: 0.78, melody: 0.36 }
      },
      boostUntil: 0,
      quizCoinBuffUntil: 0,
      quizCoinBuffPct: 0,
      totalQuizzesCompleted: 0,
      perfectQuizzes: 0,
      sessionUntil: 0,
      sessionAutoPaused: false,
      breakUntil: 0,
      breakWatersLeft: 0,
      breakWatersMax: 15,
      breakDropsLeft: 0,
      breakChores: [],
      totalSubmissions: 0,
      totalHarvests: 0,
      submittedHashes: [],
      v18HashResetDone: true,
      lastTickAt: now,
      lastVisitAt: now,
      lastCatCareAt: now,
      lastCleanedAt: now,
      windowsDusty: false,
      lastDustCoinDrainAt: 0,
      lastDustFriendDrainAt: 0,
      freezeTokens: 0,
      freezeUntil: 0,
      streak: { days: 0, best: 0, lastStudyDay: null, lastRewardDay: null },
      urgentOrder: null,
      pots: [
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false }
      ],
      gardenBeds: [
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false },
        { plantId: null, progress: 0, readyAt: 0, wilted: false }
      ],
      basket: {
        peony: 0,
        lavender: 0,
        strawberry: 0,
        tomato: 0,
        chamomile: 0,
        lemon: 0,
        sakura: 0,
        lotus: 0,
        tulip: 0,
        blueberry: 0,
        hydrangea: 0,
        peachTree: 0,
        starflower: 0,
        rainbowRose: 0,
        radish: 0,
        carrot: 0,
        beet: 0,
        potato: 0,
        eggplant: 0,
        pumpkin: 0,
        corn: 0,
        artichoke: 0,
        moonOrchid: 0,
        wildBlueberry: 0
      },
      unlockedPlants: ['lavender', 'strawberry', 'peony', 'tomato', 'radish', 'carrot', 'beet', 'potato'],
      unlockedCats: ['peach', 'zefir', 'baron'],
      unlockedDishes: ['lavTea', 'catTreat'],
      unlockedBouquets: ['lavMini'],
      unlockedDecor: [],
      chests: { dish: 0, decor: 0, seed: 0, cat: 0 },
      chestRotationIdx: 0,
      forcedDishChestsLeft: 0,
      v108DishBoostApplied: false,
      claimedAchievements: [],
      achievementTiers: {},
      stats: {
        totalCooked: 0,
        perfectDishes: 0,
        catCareActions: 0,
        totalWaters: 0,
        chestsOpened: 0,
        urgentOrdersDone: 0,
        totalCoinsEarned: 0,
        gardenHarvests: 0,
        shinyHarvests: 0,
        masterpieceDishes: 0
      },
      recipeMastery: {},
      masterpieceDishes: {},
      chestQuizStats: {},
      weeklyGoals: null,
      dailyTasks: null,
      merchantPurchases: {},
      merchantStock: null,
      catPlacePins: {},
      cookFilterCanNow: true,
      recentStudyQuizzes: [],
      likedQuizCards: [],
      dislikedQuizCards: [],
      chestSubjectQueue: [],
      lastChestSubject: null,
      chestQuizSeen: [],
      lastChestKind: 'seed',
      chestStreakCount: 0,
      currentZone: 'greenhouse',
      bouquets: {},
      dishes: {},
      kitchenQueue: [
        { station: 'kettle', recipeId: null, progress: 0, lastStirAt: 0, perfect: false, readyAt: 0, spoiled: false },
        { station: 'pot', recipeId: null, progress: 0, lastStirAt: 0, perfect: false, readyAt: 0, spoiled: false },
        { station: 'oven', recipeId: null, progress: 0, lastStirAt: 0, perfect: false, readyAt: 0, spoiled: false }
      ],
      bouquetQueue: [
        { recipeId: null, progress: 0, readyAt: 0, wilted: false },
        { recipeId: null, progress: 0, readyAt: 0, wilted: false }
      ],
      bouquetShop: {
        customer: null,
        totalSold: 0
      },
      cafe: {
        seats: [null, null],
        seatCooldowns: [0, 0],
        unseenArrival: false,
        friendship: Object.keys(CAFE_GUESTS).reduce((acc, id) => ({ ...acc, [id]: 0 }), {}),
        totalServed: 0,
        lastCatTipAt: 0
      },
      roomDecor: {
        owned: [],
        bouquets: { theme: 'default', style: 'craft', activeProps: [] },
        ogorod:   { theme: 'default', style: 'classic', activeProps: [] },
        kitchen:  { theme: 'default', style: 'ceramic', activeProps: [] },
        cafe:     { theme: 'default', style: 'bistro', activeProps: [] },
        home:     { activeProps: [] },
        study:    { theme: 'default', style: 'default', activeProps: [] }
      },
      home: {
        avatarName: 'Хозяйка',
        outfit: 'cozy',
        ownedOutfits: ['cozy', 'florist', 'barista'],
        hairstyle: 'waves',
        ownedHairstyles: ['waves', 'high_bun', 'buns'],
        mood: 'morning',
        vases: [null, null]
      },
      globalLight: 'home:morning',
      roomLights: { greenhouse: null, ogorod: null, kitchen: null, cafe: null, study: null },
      roomLampSwitches: { greenhouse: false, ogorod: false, kitchen: false, cafe: false, study: false },
      roomBackgrounds: { greenhouse: 'default', ogorod: 'default', kitchen: 'default', cafe: 'default', study: 'default' },
      roomLayout: {
        greenhouse: {
          furn_cabinet: true,
          furn_bench: true,
          furn_table: true,
          starter_vines: true,
          starter_cab_top: true,
          starter_teacups: true,
          starter_jars_mid: true,
          starter_jars_bot: true,
          starter_can_yellow: true,
          starter_cab_bottom: true,
          starter_side_pots: true,
          starter_pillows: true,
          starter_fg_left: true,
          starter_fg_right: true
        }
      },
      studyRoom: { session: null, pending: null, totalMinutes: 0 },
      clothArt201: true,
      roomTransforms: { greenhouse: {}, ogorod: {}, kitchen: {}, cafe: {}, study: {} },
      roomSandbox: { greenhouse: [], ogorod: [], kitchen: [], cafe: [], study: [...STUDY_DEFAULT_ITEMS] },
      roomSandboxV168Done: true,
      catGifts: {
        pending: null,
        nextGiftAt: 0,
        dayKey: '',
        productsToday: 0,
        puzzleDayKey: ''
      },
      puzzles: {
        diorama: true,
        ownedPieces: { sakura_garden: [], winter_pines: [], sunset_meadow: [] },
        framedId: null
      },
      ownedRoomBackgrounds: [],
      ownedCatAccessories: [],
      ownedCatAccessoriesByCat: {},
      catAccessories: {},
      decor: {
        owned: ['wall:honey', 'outdoor:none', 'table:oak', 'layout:diamond', 'pots:classic', 'can:default'],
        wallTheme: 'honey',
        outdoorDecor: 'none',
        tableStyle: 'oak',
        potLayout: 'diamond',
        potStyle: 'classic',
        wateringCanSkin: 'default',
        activeProps: []
      },
      // Built from the catalog: a new cat can never appear without its own record
      cats: Object.keys(CATS).reduce((acc, id) => {
        acc[id] = { presentUntil: 0, permanent: false, trust: 0, lastPetAt: 0, lastTreatAt: 0, room: 'greenhouse', nextMoveAt: 0 };
        return acc;
      }, {}),
      catDisplayMode: 'rotate', // 'rotate' (living rotation + favorites) | 'custom' (hand-picked squad)
      favoriteCats: [],
      activeSquadCats: [],
      upgrades: {
        wateringCan: 0,
        sunGlass: 0,
        richSoil: 0,
        cozyCushions: 0
      },
      slotUpgrades: {
        pots: 0,
        gardenBeds: 0,
        cafeTables: 0,
        kettle: 0,
        pot: 0,
        oven: 0
      }
    };
  }

  let persistenceEnabled = SAVE_ENABLED_BY_DEFAULT;
  let notifyV18HashReset = false;
  // Declared before loadState() runs, because the save migration needs it.
  const PUZZLE_PIECES = 20;
  let state = loadState();
  let activeDrawer = null;
  let activeShopRoom = 'greenhouse';
  let activeShopTab = 'walls';
  let activeAlbumTab = 'cats';        // 'cats' | 'guests' | 'puzzles'
  let activeChestsTab = 'chests';     // 'chests' | 'achievements' | 'weekly'
  let activeCafeBoardTab = 'today';   // 'today' | 'merchant'
  let activeWardrobeTab = 'outfits';  // 'outfits' | 'hair' | 'profile'
  let activeCatwearTab = 'signature'; // 'signature' | 'classic' | 'holiday'
  let activeUpgradesTab = 'slots';    // 'slots' | 'tools'
  let activeRoomSubTab = { ogorod: 'bg', kitchen: 'bg', cafe: 'bg', study: 'bg' };
  let shopPreview = null; // Live try-on overrides while Shop drawer is open (blocks gameplay until exited)
  let activeCatShopId = null; // Selected cat in the «🎀 Котикам» personal boutique
  let catwearPreview = null;  // Live try-on preview { catId, accId } in Cat Boutique & room scene
  let activePotIndex = null;
  let openTreatCatId = null;
  let pendingImageDataUrl = null;
  let pendingImageFile = null;
  let deferredInstallPrompt = null;
  let audioCtx = null;

  // ===== Persistence (Active — localStorage + unload backup) =====
  function getUnlockedPotCount(slotUpgrades = state?.slotUpgrades) {
    const extra = Math.max(0, Math.min(SLOT_UPGRADES.pots.prices.length, Math.floor(Number(slotUpgrades?.pots) || 0)));
    return Math.min(MAX_POT_COUNT, BASE_POT_COUNT + extra);
  }

  function getUnlockedGardenBedCount(slotUpgrades = state?.slotUpgrades) {
    const extra = Math.max(0, Math.min(SLOT_UPGRADES.gardenBeds.prices.length, Math.floor(Number(slotUpgrades?.gardenBeds) || 0)));
    return Math.min(MAX_GARDEN_BEDS, BASE_GARDEN_BEDS + extra);
  }

  function getUnlockedCafeTableCount(slotUpgrades = state?.slotUpgrades) {
    const extra = Math.max(0, Math.min(SLOT_UPGRADES.cafeTables.prices.length, Math.floor(Number(slotUpgrades?.cafeTables) || 0)));
    return Math.min(MAX_CAFE_TABLES, BASE_CAFE_TABLES + extra);
  }

  function ensureCafeSeatsSynced() {
    const target = getUnlockedCafeTableCount(state?.slotUpgrades);
    if (!state.cafe) state.cafe = { seats: [], seatCooldowns: [], unseenArrival: false, friendship: {}, totalServed: 0 };
    if (!Array.isArray(state.cafe.seats)) state.cafe.seats = [];
    if (!Array.isArray(state.cafe.seatCooldowns)) state.cafe.seatCooldowns = [];
    while (state.cafe.seats.length < target) state.cafe.seats.push(null);
    if (state.cafe.seats.length > target) state.cafe.seats.length = target;
    while (state.cafe.seatCooldowns.length < target) state.cafe.seatCooldowns.push(0);
    if (state.cafe.seatCooldowns.length > target) state.cafe.seatCooldowns.length = target;
    return target;
  }

  function getStationCapacity(station, slotUpgrades = state?.slotUpgrades) {
    const cfg = SLOT_UPGRADES[station];
    if (!cfg) return 1;
    const extra = Math.max(0, Math.min(cfg.prices.length, Math.floor(Number(slotUpgrades?.[station]) || 0)));
    return cfg.baseCount + extra;
  }

  function getSlotUpgradeNextPrice(slotKey) {
    const cfg = SLOT_UPGRADES[slotKey];
    if (!cfg) return null;
    const lvl = Math.max(0, Math.floor(Number(state.slotUpgrades?.[slotKey]) || 0));
    if (lvl >= cfg.prices.length) return null;
    return cfg.prices[lvl];
  }

  function normalizeKitchenQueue(raw, slotUpgrades = state?.slotUpgrades) {
    const slots = [];
    STOVE_ORDER.forEach((station) => {
      const cap = getStationCapacity(station, slotUpgrades);
      for (let i = 0; i < cap; i += 1) {
        slots.push({
          station,
          recipeId: null,
          progress: 0,
          lastStirAt: 0,
          perfect: false,
          readyAt: 0,
          spoiled: false
        });
      }
    });
    if (!Array.isArray(raw)) return slots;
    raw.forEach((entry) => {
      if (!entry || !entry.recipeId) return;
      const rec = KITCHEN_RECIPES[entry.recipeId];
      const st = entry.station || rec?.station || 'oven';
      const target = slots.find((s) => s.station === st && !s.recipeId) || slots.find((s) => !s.recipeId);
      if (target && !target.recipeId) {
        target.recipeId = entry.recipeId;
        target.progress = Number(entry.progress) || 0;
        target.lastStirAt = Number(entry.lastStirAt) || 0;
        target.perfect = Boolean(entry.perfect);
        target.readyAt = Number(entry.readyAt) || 0;
        target.spoiled = Boolean(entry.spoiled);
      }
    });
    return slots;
  }

  function ensureKitchenQueueSynced() {
    const expectedTotal = STOVE_ORDER.reduce((sum, st) => sum + getStationCapacity(st), 0);
    const valid = Array.isArray(state.kitchenQueue) &&
      state.kitchenQueue.length === expectedTotal &&
      STOVE_ORDER.every((st) => state.kitchenQueue.filter((s) => s && s.station === st).length === getStationCapacity(st));
    if (!valid) {
      state.kitchenQueue = normalizeKitchenQueue(state.kitchenQueue, state.slotUpgrades);
    }
  }

  function getKitchenStationSlots(station) {
    ensureKitchenQueueSynced();
    const result = [];
    let slotNum = 0;
    state.kitchenQueue.forEach((slot, queueIdx) => {
      if (slot.station === station) {
        slotNum += 1;
        result.push({ slot, queueIdx, slotNum });
      }
    });
    return result;
  }

  function getFreeKitchenStationSlot(station) {
    const list = getKitchenStationSlots(station);
    return list.find((item) => !item.slot.recipeId) || null;
  }

  function getKitchenStationSlot(station, queueIdx = null) {
    ensureKitchenQueueSynced();
    if (Number.isInteger(queueIdx) && queueIdx >= 0 && queueIdx < state.kitchenQueue.length) {
      return state.kitchenQueue[queueIdx];
    }
    const list = getKitchenStationSlots(station);
    const busy = list.find((item) => item.slot.recipeId);
    return (busy || list[0])?.slot || null;
  }

  function buySlotUpgrade(slotKey) {
    const cfg = SLOT_UPGRADES[slotKey];
    if (!cfg) return;
    if (!state.slotUpgrades) state.slotUpgrades = { pots: 0, gardenBeds: 0, cafeTables: 0, kettle: 0, pot: 0, oven: 0 };
    const price = getSlotUpgradeNextPrice(slotKey);
    if (price === null) {
      showToast(`${cfg.icon} «${cfg.name}» уже открыто на максимум!`);
      return;
    }
    if (Math.floor(state.coins) < price) {
      showToast(`Нужно ${price.toLocaleString('ru-RU')} 🪙 — копи монетки в Кафешке и за урожай!`);
      return;
    }
    state.coins -= price;
    state.slotUpgrades[slotKey] = (state.slotUpgrades[slotKey] || 0) + 1;
    if (slotKey === 'pots') {
      const targetPots = getUnlockedPotCount(state.slotUpgrades);
      while (state.pots.length < targetPots) {
        state.pots.push({ plantId: null, progress: 0, readyAt: 0, wilted: false });
      }
    } else if (slotKey === 'gardenBeds') {
      if (!Array.isArray(state.gardenBeds)) state.gardenBeds = [];
      const targetBeds = getUnlockedGardenBedCount(state.slotUpgrades);
      while (state.gardenBeds.length < targetBeds) {
        state.gardenBeds.push({ plantId: null, progress: 0, readyAt: 0, wilted: false });
      }
    } else if (slotKey === 'cafeTables') {
      ensureCafeSeatsSynced();
      placeBoughtCafeTable();
      syncRoomVisitors();
    } else {
      state.kitchenQueue = normalizeKitchenQueue(state.kitchenQueue, state.slotUpgrades);
    }
    addXp(45);
    SFX.sunburst();
    const newTotal = slotKey === 'pots'
      ? getUnlockedPotCount()
      : slotKey === 'gardenBeds'
        ? getUnlockedGardenBedCount()
        : slotKey === 'cafeTables'
          ? getUnlockedCafeTableCount()
          : getStationCapacity(slotKey);
    const nextPrice = getSlotUpgradeNextPrice(slotKey);
    spawnFx(50, 32, slotKey === 'cafeTables' ? `🪑 +1 столик! Теперь: ${newTotal}` : `${cfg.icon} +1 слот! Теперь: ${newTotal}`);
    showToast(
      nextPrice !== null
        ? `${cfg.icon} ${slotKey === 'cafeTables' ? `Поставлен ${newTotal}-й столик в кафешке!` : `Куплен новый слот! Теперь доступно: ${newTotal}.`} Следующий стоит ${nextPrice.toLocaleString('ru-RU')} 🪙.`
        : `${cfg.icon} ${slotKey === 'cafeTables' ? `Поставлен последний ${newTotal}-й столик — зал кафешки полностью обставлен!` : `Куплен последний слот! Теперь у тебя максимум (${newTotal})!`}`
    );
    renderHud();
    renderPlanters();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function createSlotUpgradeCard(slotKey) {
    const cfg = SLOT_UPGRADES[slotKey];
    const bought = Math.max(0, Math.floor(Number(state.slotUpgrades?.[slotKey]) || 0));
    const maxExtra = cfg.prices.length;
    const currentCount = cfg.baseCount + bought;
    const maxCount = cfg.baseCount + maxExtra;
    const price = getSlotUpgradeNextPrice(slotKey);
    const maxed = price === null;
    const canBuy = !maxed && Math.floor(state.coins) >= price;
    const nextAfter = !maxed && bought + 1 < maxExtra ? cfg.prices[bought + 1] : null;
    const unitBadge = slotKey === 'cafeTables'
      ? `${currentCount}/${maxCount} стол.`
      : slotKey === 'gardenBeds'
        ? `${currentCount}/${maxCount} лун.`
        : `${currentCount}/${maxCount} слот.`;
    const nextHintLabel = slotKey === 'pots'
      ? `Дальше (${currentCount + 2}-й горшок):`
      : slotKey === 'gardenBeds'
        ? `Дальше (${currentCount + 2}-я лунка):`
        : slotKey === 'cafeTables'
          ? `Дальше (${currentCount + 2}-й столик):`
          : 'После этого следующий слот:';
    const buyBtnLabel = slotKey === 'pots'
      ? `Открыть ${currentCount + 1}-й горшок`
      : slotKey === 'gardenBeds'
        ? `Открыть ${currentCount + 1}-ю лунку`
        : slotKey === 'cafeTables'
        ? `Поставить ${currentCount + 1}-й столик`
        : '+1 слот';
    const thumbHtml = cfg.img
      ? `<div class="item-thumb"><img src="${cfg.img}" alt="${cfg.name}" /></div>`
      : `<div class="item-thumb" style="font-size:28px">${cfg.icon}</div>`;

    const card = document.createElement('div');
    card.className = `item-card slot-upgrade-card${maxed ? ' equipped-card' : ''}`;
    card.innerHTML = `
      ${thumbHtml}
      <div class="item-meta">
        <div class="item-title">
          ${cfg.name}
          <span class="mini-badge">${unitBadge}</span>
        </div>
        <div class="item-desc">${cfg.desc}</div>
        ${!maxed && nextAfter ? `<div class="item-desc" style="opacity:0.78">${nextHintLabel} ${nextAfter.toLocaleString('ru-RU')} 🪙</div>` : ''}
        <div class="item-actions">
          ${maxed
            ? '<span class="tag-chip veg">Максимум открыто ✨</span>'
            : `<button type="button" class="btn-soft small ${canBuy ? 'chest-open-btn' : ''}" data-slot-buy="${slotKey}" ${canBuy ? '' : 'disabled'}>${buyBtnLabel} · ${price.toLocaleString('ru-RU')} 🪙</button>`
          }
        </div>
      </div>
    `;
    const btn = card.querySelector('[data-slot-buy]');
    if (btn) {
      btn.addEventListener('click', () => buySlotUpgrade(slotKey));
    }
    return card;
  }

  function loadState() {
    if (!persistenceEnabled) {
      try {
        localStorage.removeItem('sun_greenhouse_save_v1');
      } catch {}
      return createInitialState();
    }
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      const merged = {
        ...base,
        ...parsed,
        basket: { ...base.basket, ...(parsed.basket || {}) },
        upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
        slotUpgrades: {
          pots: Math.max(0, Math.min(SLOT_UPGRADES.pots.prices.length, Math.floor(Number(parsed.slotUpgrades?.pots) || 0))),
          gardenBeds: Math.max(0, Math.min(SLOT_UPGRADES.gardenBeds.prices.length, Math.floor(Number(parsed.slotUpgrades?.gardenBeds) || 0))),
          cafeTables: Math.max(0, Math.min(SLOT_UPGRADES.cafeTables.prices.length, Math.floor(Number(parsed.slotUpgrades?.cafeTables) || 0))),
          kettle: Math.max(0, Math.min(SLOT_UPGRADES.kettle.prices.length, Math.floor(Number(parsed.slotUpgrades?.kettle) || 0))),
          pot: Math.max(0, Math.min(SLOT_UPGRADES.pot.prices.length, Math.floor(Number(parsed.slotUpgrades?.pot) || 0))),
          oven: Math.max(0, Math.min(SLOT_UPGRADES.oven.prices.length, Math.floor(Number(parsed.slotUpgrades?.oven) || 0)))
        },
        decor: {
          ...base.decor,
          ...(parsed.decor || {}),
          owned: Array.isArray(parsed.decor?.owned) ? Array.from(new Set([...base.decor.owned, ...parsed.decor.owned])) : [...base.decor.owned],
          activeProps: Array.isArray(parsed.decor?.activeProps) ? parsed.decor.activeProps : []
        },
        unlockedPlants: Array.isArray(parsed.unlockedPlants)
          ? Array.from(new Set([...base.unlockedPlants, ...parsed.unlockedPlants]))
          : [...base.unlockedPlants],
        unlockedCats: Array.isArray(parsed.unlockedCats)
          ? Array.from(new Set([...base.unlockedCats, ...parsed.unlockedCats]))
          : [...base.unlockedCats],
        unlockedDishes: Array.isArray(parsed.unlockedDishes)
          ? Array.from(new Set([...base.unlockedDishes, ...parsed.unlockedDishes]))
          : [...base.unlockedDishes],
        unlockedBouquets: Array.isArray(parsed.unlockedBouquets)
          ? Array.from(new Set([...base.unlockedBouquets, ...parsed.unlockedBouquets]))
          : [...base.unlockedBouquets],
        unlockedDecor: Array.isArray(parsed.unlockedDecor)
          ? Array.from(new Set(parsed.unlockedDecor))
          : [],
        chests: (() => {
          const rawC = parsed.chests || {};
          const next = {
            dish: Math.max(0, Math.floor(Number(rawC.dish) || 0)),
            decor: Math.max(0, Math.floor(Number(rawC.decor) || 0)),
            seed: Math.max(0, Math.floor(Number(rawC.seed) || 0)),
            cat: Math.max(0, Math.floor(Number(rawC.cat) || 0))
          };
          // Seamless 1-to-1 migration of any leftover legacy wood/floral/sun chests into the 4-chest rotation!
          const legacyTotal =
            Math.max(0, Math.floor(Number(rawC.wood) || 0)) +
            Math.max(0, Math.floor(Number(rawC.floral) || 0)) +
            Math.max(0, Math.floor(Number(rawC.sun) || 0));
          let rot = Number.isInteger(parsed.chestRotationIdx) ? ((parsed.chestRotationIdx % 4) + 4) % 4 : 0;
          for (let i = 0; i < legacyTotal; i++) {
            const t = CHEST_ROTATION[rot % CHEST_ROTATION.length];
            next[t] += 1;
            rot = (rot + 1) % CHEST_ROTATION.length;
          }
          return next;
        })(),
        chestRotationIdx: (() => {
          const rawC = parsed.chests || {};
          const legacyTotal =
            Math.max(0, Math.floor(Number(rawC.wood) || 0)) +
            Math.max(0, Math.floor(Number(rawC.floral) || 0)) +
            Math.max(0, Math.floor(Number(rawC.sun) || 0));
          const baseRot = Number.isInteger(parsed.chestRotationIdx) ? ((parsed.chestRotationIdx % 4) + 4) % 4 : 0;
          return (baseRot + legacyTotal) % CHEST_ROTATION.length;
        })(),
        forcedDishChestsLeft: (() => {
          if (parsed.v108DishBoostApplied) {
            return Math.max(0, Math.floor(Number(parsed.forcedDishChestsLeft) || 0));
          }
          const plantsCount = Array.isArray(parsed.unlockedPlants) ? parsed.unlockedPlants.length : base.unlockedPlants.length;
          const dishesCount = Array.isArray(parsed.unlockedDishes) ? parsed.unlockedDishes.length : base.unlockedDishes.length;
          if (plantsCount >= 6 && dishesCount <= 6) {
            return 3;
          }
          return Math.max(0, Math.floor(Number(parsed.forcedDishChestsLeft) || 0));
        })(),
        v108DishBoostApplied: (() => {
          if (parsed.v108DishBoostApplied) return true;
          const plantsCount = Array.isArray(parsed.unlockedPlants) ? parsed.unlockedPlants.length : base.unlockedPlants.length;
          const dishesCount = Array.isArray(parsed.unlockedDishes) ? parsed.unlockedDishes.length : base.unlockedDishes.length;
          return plantsCount >= 6 && dishesCount <= 6;
        })(),
        claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
        achievementTiers: migrateLegacyAchievementTiers(parsed.achievementTiers, parsed.claimedAchievements),
        stats: {
          totalCooked: Math.max(0, Math.floor(Number(parsed.stats?.totalCooked) || 0)),
          perfectDishes: Math.max(0, Math.floor(Number(parsed.stats?.perfectDishes) || 0)),
          catCareActions: Math.max(0, Math.floor(Number(parsed.stats?.catCareActions) || 0)),
          totalWaters: Math.max(0, Math.floor(Number(parsed.stats?.totalWaters) || 0)),
          chestsOpened: Math.max(0, Math.floor(Number(parsed.stats?.chestsOpened) || 0)),
          urgentOrdersDone: Math.max(0, Math.floor(Number(parsed.stats?.urgentOrdersDone) || 0)),
          totalCoinsEarned: Math.max(0, Math.floor(Number(parsed.stats?.totalCoinsEarned) || 0)),
          gardenHarvests: Math.max(0, Math.floor(Number(parsed.stats?.gardenHarvests) || 0)),
          shinyHarvests: Math.max(0, Math.floor(Number(parsed.stats?.shinyHarvests) || 0)),
          masterpieceDishes: Math.max(0, Math.floor(Number(parsed.stats?.masterpieceDishes) || 0))
        },
        recipeMastery: (parsed.recipeMastery && typeof parsed.recipeMastery === 'object') ? { ...parsed.recipeMastery } : {},
        masterpieceDishes: (parsed.masterpieceDishes && typeof parsed.masterpieceDishes === 'object') ? { ...parsed.masterpieceDishes } : {},
        chestQuizStats: (parsed.chestQuizStats && typeof parsed.chestQuizStats === 'object') ? { ...parsed.chestQuizStats } : {},
        dailyTasks: (parsed.dailyTasks && typeof parsed.dailyTasks === 'object') ? { ...parsed.dailyTasks } : null,
        weeklyGoals: (parsed.weeklyGoals && typeof parsed.weeklyGoals === 'object') ? { ...parsed.weeklyGoals } : null,
        catPlacePins: (parsed.catPlacePins && typeof parsed.catPlacePins === 'object') ? parsed.catPlacePins : {},
        merchantStock: (parsed.merchantStock && Array.isArray(parsed.merchantStock.ids)) ? { ...parsed.merchantStock } : null,
        merchantPurchases: (parsed.merchantPurchases && typeof parsed.merchantPurchases === 'object') ? { ...parsed.merchantPurchases } : {},
        cookFilterCanNow: parsed.cookFilterCanNow === undefined ? true : Boolean(parsed.cookFilterCanNow),
        recentStudyQuizzes: Array.isArray(parsed.recentStudyQuizzes)
          ? parsed.recentStudyQuizzes.filter((x) => x && typeof x.q === 'string' && Array.isArray(x.options) && x.options.length >= 2).slice(0, 40)
          : [],
        likedQuizCards: Array.isArray(parsed.likedQuizCards)
          ? [...new Set(parsed.likedQuizCards.filter((s) => typeof s === 'string' && s.trim()))].slice(-500)
          : [],
        dislikedQuizCards: Array.isArray(parsed.dislikedQuizCards)
          ? [...new Set(parsed.dislikedQuizCards.filter((s) => typeof s === 'string' && s.trim()))].slice(-500)
          : [],
        chestSubjectQueue: Array.isArray(parsed.chestSubjectQueue)
          ? parsed.chestSubjectQueue.filter((s) => typeof s === 'string')
          : [],
        lastChestSubject: typeof parsed.lastChestSubject === 'string' ? parsed.lastChestSubject : null,
        chestQuizSeen: Array.isArray(parsed.chestQuizSeen)
          ? parsed.chestQuizSeen.filter((s) => typeof s === 'string').slice(-120)
          : [],
        lastChestKind: parsed.lastChestKind || 'seed',
        holidayTreats: (parsed.holidayTreats && typeof parsed.holidayTreats === 'object') ? { ...parsed.holidayTreats } : {},
        unlockedTracks: (() => {
          const starters = ['ny_deck_halls', 'ny_wish_bg', 'jazz_backbay', 'jazz_bossa', 'piano_gymnopedie', 'nature_fireplace', 'nature_rain'];
          const legacyBonusMap = {
            ny_nutcracker_lullaby: 'ny_silent_night',
            jazz_coffee_steam: 'jazz_smooth',
            jazz_velvet_cat: 'jazz_airport',
            jazz_sakura_breeze: 'jazz_lobby',
            jazz_starlight_library: 'piano_touching',
            ny_sleigh_bells_soft: 'ny_silent_night'
          };
          const validIds = new Set([...starters, 'ny_silent_night', 'jazz_smooth', 'jazz_airport', 'jazz_lobby', 'piano_touching']);
          const raw = Array.isArray(parsed.unlockedTracks)
            ? parsed.unlockedTracks.map((x) => legacyBonusMap[x] || x).filter((x) => validIds.has(x))
            : [];
          return [...new Set([...starters, ...raw])];
        })(),
        activeTrackId: (() => {
          const validIds = new Set(['ny_deck_halls', 'ny_wish_bg', 'jazz_backbay', 'jazz_bossa', 'piano_gymnopedie', 'nature_fireplace', 'nature_rain', 'ny_silent_night', 'jazz_smooth', 'jazz_airport', 'jazz_lobby', 'piano_touching']);
          return typeof parsed.activeTrackId === 'string' && validIds.has(parsed.activeTrackId) ? parsed.activeTrackId : 'ny_deck_halls';
        })(),
        musicPlaylistMode: ['all', 'holiday', 'jazz', 'piano', 'nature'].includes(parsed.musicPlaylistMode) ? parsed.musicPlaylistMode : 'all',
        musicAutoRotate: parsed.musicAutoRotate === undefined ? true : Boolean(parsed.musicAutoRotate),
        currentZone: ZONE_IDS.includes(parsed.currentZone) ? parsed.currentZone : 'greenhouse',
        roomAudioMix: ZONE_IDS.reduce((acc, z) => {
          const fallbackAmb = Number.isFinite(parsed.gardenVolume) ? parsed.gardenVolume : base.gardenVolume;
          const fallbackMel = Number.isFinite(parsed.pianoVolume) ? parsed.pianoVolume : base.pianoVolume;
          const saved = parsed.roomAudioMix?.[z];
          acc[z] = {
            ambient: Number.isFinite(saved?.ambient) ? saved.ambient : fallbackAmb,
            melody: Number.isFinite(saved?.melody) ? saved.melody : fallbackMel
          };
          return acc;
        }, {}),
        bouquets: { ...(parsed.bouquets || {}) },
        dishes: { ...(parsed.dishes || {}) },
        kitchenQueue: normalizeKitchenQueue(parsed.kitchenQueue, {
          pots: Math.max(0, Math.min(SLOT_UPGRADES.pots.prices.length, Math.floor(Number(parsed.slotUpgrades?.pots) || 0))),
          kettle: Math.max(0, Math.min(SLOT_UPGRADES.kettle.prices.length, Math.floor(Number(parsed.slotUpgrades?.kettle) || 0))),
          pot: Math.max(0, Math.min(SLOT_UPGRADES.pot.prices.length, Math.floor(Number(parsed.slotUpgrades?.pot) || 0))),
          oven: Math.max(0, Math.min(SLOT_UPGRADES.oven.prices.length, Math.floor(Number(parsed.slotUpgrades?.oven) || 0)))
        }),
        bouquetQueue: Array.isArray(parsed.bouquetQueue) && parsed.bouquetQueue.length === 2 ? parsed.bouquetQueue : base.bouquetQueue,
        bouquetShop: (() => {
          const bs = { ...base.bouquetShop, ...(parsed.bouquetShop || {}) };
          if (bs.customer && typeof bs.customer === 'object') {
            bs.customer = { phase: 'ordering', progress: 0, payout: 0, ...bs.customer };
          }
          return bs;
        })(),
        cafe: (() => {
          const tableTarget = getUnlockedCafeTableCount({
            cafeTables: Math.max(0, Math.min(SLOT_UPGRADES.cafeTables.prices.length, Math.floor(Number(parsed.slotUpgrades?.cafeTables) || 0)))
          });
          const rawSeats = Array.isArray(parsed.cafe?.seats) ? parsed.cafe.seats : base.cafe.seats;
          const seats = [];
          for (let i = 0; i < tableTarget; i += 1) {
            const seat = rawSeats[i];
            if (!seat || typeof seat !== 'object' || seat.orderKind === 'bouquet') seats.push(null);
            else seats.push({ phase: 'ordering', progress: 0, payout: 0, ...seat });
          }
          const rawCd = Array.isArray(parsed.cafe?.seatCooldowns) ? parsed.cafe.seatCooldowns : [];
          const seatCooldowns = [];
          for (let i = 0; i < tableTarget; i += 1) {
            seatCooldowns.push(Math.max(0, Number(rawCd[i]) || 0));
          }
          return {
            ...base.cafe,
            ...(parsed.cafe || {}),
            seats,
            seatCooldowns,
            unseenArrival: Boolean(parsed.cafe?.unseenArrival),
            friendship: { ...base.cafe.friendship, ...(parsed.cafe?.friendship || {}) }
          };
        })(),
        roomDecor: {
          owned: Array.isArray(parsed.roomDecor?.owned) ? parsed.roomDecor.owned : [],
          bouquets: { ...base.roomDecor.bouquets, ...(parsed.roomDecor?.bouquets || {}), activeProps: Array.isArray(parsed.roomDecor?.bouquets?.activeProps) ? parsed.roomDecor.bouquets.activeProps : [] },
          ogorod: { ...base.roomDecor.ogorod, ...(parsed.roomDecor?.ogorod || {}), activeProps: Array.isArray(parsed.roomDecor?.ogorod?.activeProps) ? parsed.roomDecor.ogorod.activeProps : [] },
          kitchen: { ...base.roomDecor.kitchen, ...(parsed.roomDecor?.kitchen || {}), activeProps: Array.isArray(parsed.roomDecor?.kitchen?.activeProps) ? parsed.roomDecor.kitchen.activeProps : [] },
          cafe: { ...base.roomDecor.cafe, ...(parsed.roomDecor?.cafe || {}), activeProps: Array.isArray(parsed.roomDecor?.cafe?.activeProps) ? parsed.roomDecor.cafe.activeProps : [] },
          home: { activeProps: Array.isArray(parsed.roomDecor?.home?.activeProps) ? parsed.roomDecor.home.activeProps : [] },
          study: { ...base.roomDecor.study, activeProps: Array.isArray(parsed.roomDecor?.study?.activeProps) ? parsed.roomDecor.study.activeProps : [] }
        },
        roomBackgrounds: {
          greenhouse: typeof parsed.roomBackgrounds?.greenhouse === 'string' ? parsed.roomBackgrounds.greenhouse : 'default',
          ogorod: typeof parsed.roomBackgrounds?.ogorod === 'string' ? parsed.roomBackgrounds.ogorod : 'default',
          kitchen: typeof parsed.roomBackgrounds?.kitchen === 'string' ? parsed.roomBackgrounds.kitchen : 'default',
          cafe: typeof parsed.roomBackgrounds?.cafe === 'string' ? parsed.roomBackgrounds.cafe : 'default',
          study: typeof parsed.roomBackgrounds?.study === 'string' ? parsed.roomBackgrounds.study : 'default'
        },
        roomLampSwitches: (() => {
          const out = {};
          const raw = parsed.roomLampSwitches && typeof parsed.roomLampSwitches === 'object' ? parsed.roomLampSwitches : {};
          ZONE_IDS.forEach((zId) => {
            // v129: Every room starts OFF by default until user flips the physical wall switch ON
            out[zId] = typeof raw[zId] === 'boolean' ? raw[zId] : false;
          });
          return out;
        })(),
        ownedRoomBackgrounds: Array.isArray(parsed.ownedRoomBackgrounds)
          ? parsed.ownedRoomBackgrounds.filter((s) => typeof s === 'string')
          : [],
        ownedCatAccessories: Array.isArray(parsed.ownedCatAccessories)
          ? parsed.ownedCatAccessories.filter((s) => typeof s === 'string')
          : [],
        ownedCatAccessoriesByCat: (() => {
          const out = {};
          const rawByCat = parsed.ownedCatAccessoriesByCat;
          if (rawByCat && typeof rawByCat === 'object') {
            Object.entries(rawByCat).forEach(([cid, list]) => {
              if (CATS[cid] && Array.isArray(list)) {
                out[cid] = [...new Set(list.filter((s) => typeof s === 'string' && getCatAccessoryById(s)?.catId === cid))];
              }
            });
          }
          if (parsed.catAccessories && typeof parsed.catAccessories === 'object') {
            Object.entries(parsed.catAccessories).forEach(([cid, accId]) => {
              if (CATS[cid] && typeof accId === 'string' && getCatAccessoryById(accId)?.catId === cid) {
                if (!Array.isArray(out[cid])) out[cid] = [];
                if (!out[cid].includes(accId)) out[cid].push(accId);
              }
            });
          }
          return out;
        })(),
        catAccessories: (() => {
          const out = {};
          if (parsed.catAccessories && typeof parsed.catAccessories === 'object') {
            Object.entries(parsed.catAccessories).forEach(([cid, accId]) => {
              if (CATS[cid] && typeof accId === 'string' && getCatAccessoryById(accId)?.catId === cid) {
                out[cid] = accId;
              }
            });
          }
          return out;
        })(),
        home: {
          ...base.home,
          ...(parsed.home || {}),
          ownedOutfits: Array.isArray(parsed.home?.ownedOutfits)
            ? Array.from(new Set([...base.home.ownedOutfits, ...parsed.home.ownedOutfits]))
            : [...base.home.ownedOutfits],
          hairstyle: HERO_HAIRSTYLES.some((h) => h.id === parsed.home?.hairstyle) ? parsed.home.hairstyle : 'waves',
          ownedHairstyles: Array.isArray(parsed.home?.ownedHairstyles)
            ? Array.from(new Set([...base.home.ownedHairstyles, ...parsed.home.ownedHairstyles]))
            : [...base.home.ownedHairstyles],
          vases: Array.isArray(parsed.home?.vases) && parsed.home.vases.length === 2 ? parsed.home.vases : [null, null]
        },
        cats: Object.keys(base.cats).reduce((acc, id) => {
          acc[id] = { sulking: false, ...base.cats[id], ...(parsed.cats?.[id] || parsed.catsCopy?.[id] || {}) };
          if (!CAT_ZONE_IDS.includes(acc[id].room)) acc[id].room = 'greenhouse';
          return acc;
        }, {}),
        // Cats that came out of a chest whose opening was cut short (no record in the save): their reveal is still owed
        owedCatReveals: Array.from(new Set([
          ...(Array.isArray(parsed.owedCatReveals) ? parsed.owedCatReveals : []),
          // A tab with a game older than v202 drops the records of new cats when it saves: those are in catsCopy
          ...(parsed.cats && Array.isArray(parsed.unlockedCats) && (parsed.catsCopy || !Array.isArray(parsed.owedCatReveals))
            ? parsed.unlockedCats.filter((id) => !parsed.cats[id] && !parsed.catsCopy?.[id]) : [])
        ])).filter((id) => CATS[id])
      };
      const nowInit = Date.now();
      // Clamp any legacy stacked temporary buffs so growth/coin buffs stay strictly temporary!
      if ((merged.boostUntil || 0) > nowInit + MAX_GROWTH_BUFF_MS) {
        merged.boostUntil = nowInit + MAX_GROWTH_BUFF_MS;
      }
      if ((merged.quizCoinBuffUntil || 0) > nowInit + MAX_COIN_BUFF_MS) {
        merged.quizCoinBuffUntil = nowInit + MAX_COIN_BUFF_MS;
      }
      merged.lastVisitAt = Number(parsed.lastVisitAt) || Number(parsed.lastTickAt) || nowInit;
      merged.lastCatCareAt = Number(parsed.lastCatCareAt) || merged.lastVisitAt;
      merged.lastCleanedAt = Number(parsed.lastCleanedAt) || Number(parsed.lastVisitAt) || nowInit;
      merged.windowsDusty = Boolean(parsed.windowsDusty);
      merged.lastDustCoinDrainAt = Number(parsed.lastDustCoinDrainAt) || (merged.windowsDusty ? nowInit : 0);
      merged.lastDustFriendDrainAt = Number(parsed.lastDustFriendDrainAt) || (merged.windowsDusty ? nowInit : 0);
      merged.freezeTokens = Math.max(0, Math.min(99, Math.floor(Number(parsed.freezeTokens) || 0)));
      merged.freezeUntil = Math.max(0, Number(parsed.freezeUntil) || 0);
      merged.streak = {
        days: Math.max(0, Math.floor(Number(parsed.streak?.days) || 0)),
        best: Math.max(0, Math.floor(Number(parsed.streak?.best) || 0)),
        lastStudyDay: typeof parsed.streak?.lastStudyDay === 'string' ? parsed.streak.lastStudyDay : null,
        lastRewardDay: typeof parsed.streak?.lastRewardDay === 'string' ? parsed.streak.lastRewardDay : null
      };
      merged.urgentOrder = parsed.urgentOrder && typeof parsed.urgentOrder === 'object' && parsed.urgentOrder.kind !== 'bouquet'
        ? { ...parsed.urgentOrder }
        : null;
      merged.cloudRev = Math.max(0, Math.floor(Number(parsed.cloudRev) || 0));
      merged.cloudRestoreId = Math.max(0, Number(parsed.cloudRestoreId) || 0);
      const basketTotal = Object.values(merged.basket).reduce((a, b) => a + (Number(b) || 0), 0);
      merged.totalHarvests = Math.max(Number(parsed.totalHarvests || 0), Math.floor(basketTotal / 2));
      const rawPots = Array.isArray(parsed.pots) ? parsed.pots : [];
      const unlockedPots = getUnlockedPotCount(merged.slotUpgrades);
      merged.pots = Array.from({ length: unlockedPots }, (_, i) => {
        const p = rawPots[i];
        if (!p || typeof p !== 'object') return { plantId: null, progress: 0, readyAt: 0, wilted: false };
        const readyAt = p.plantId && p.progress >= 1 ? (Number(p.readyAt) || nowInit) : 0;
        return { plantId: p.plantId || null, progress: Number(p.progress) || 0, readyAt, wilted: Boolean(p.wilted) };
      });
      const rawBeds = Array.isArray(parsed.gardenBeds) ? parsed.gardenBeds : [];
      const unlockedBeds = getUnlockedGardenBedCount(merged.slotUpgrades);
      merged.gardenBeds = Array.from({ length: unlockedBeds }, (_, i) => {
        const b = rawBeds[i];
        if (!b || typeof b !== 'object') return { plantId: null, progress: 0, readyAt: 0, wilted: false };
        const readyAt = b.plantId && b.progress >= 1 ? (Number(b.readyAt) || nowInit) : 0;
        return { plantId: b.plantId || null, progress: Number(b.progress) || 0, readyAt, wilted: Boolean(b.wilted) };
      });
      // Safely preserve any live plant from legacy extra pots if base pot count was lowered
      for (let i = unlockedPots; i < rawPots.length; i += 1) {
        const extraPot = rawPots[i];
        if (!extraPot || !extraPot.plantId || extraPot.wilted) continue;
        const emptyIdx = merged.pots.findIndex((slot) => !slot.plantId);
        if (emptyIdx !== -1) {
          const readyAt = extraPot.progress >= 1 ? (Number(extraPot.readyAt) || nowInit) : 0;
          merged.pots[emptyIdx] = {
            plantId: extraPot.plantId,
            progress: Number(extraPot.progress) || 0,
            readyAt,
            wilted: false
          };
        } else if (merged.basket && Object.prototype.hasOwnProperty.call(merged.basket, extraPot.plantId)) {
          merged.basket[extraPot.plantId] = (Number(merged.basket[extraPot.plantId]) || 0) + 1;
        }
      }
      merged.kitchenQueue = (merged.kitchenQueue || []).map((s) => ({
        ...s,
        readyAt: s.recipeId && s.progress >= 1 ? (Number(s.readyAt) || nowInit) : 0,
        spoiled: Boolean(s.spoiled)
      }));
      merged.bouquetQueue = (merged.bouquetQueue || []).map((s) => ({
        recipeId: s.recipeId || null,
        progress: Number(s.progress) || 0,
        readyAt: s.recipeId && s.progress >= 1 ? (Number(s.readyAt) || nowInit) : 0,
        wilted: Boolean(s.wilted)
      }));
      // Migrate legacy duplicated room prop IDs to unique v41 per-room decor props (zero coin loss!)
      const legacyPropMap = {
        bouquets: { wisteria_arch: 'ribbon_wreath', woven_rug: 'florist_sign' },
        kitchen:  { vase_island: 'bakery_stand', garland_lights: 'herb_bundle' },
        cafe:     { wisteria_cafe: 'cafe_chalkboard', vase_counter: 'cafe_gramophone' },
        home:     { rug_flower: 'home_plush', vase_wardrobe: 'home_books', garland_window: 'home_dreamcatcher' }
      };
      Object.entries(legacyPropMap).forEach(([rId, map]) => {
        const rd = merged.roomDecor?.[rId];
        if (rd && Array.isArray(rd.activeProps)) {
          rd.activeProps = Array.from(new Set(rd.activeProps.map((id) => map[id] || id)));
        }
        if (Array.isArray(merged.roomDecor?.owned)) {
          merged.roomDecor.owned = Array.from(new Set(merged.roomDecor.owned.map((k) => {
            const prefix = `${rId}:prop:`;
            if (k.startsWith(prefix)) {
              const oldId = k.slice(prefix.length);
              if (map[oldId]) return `${prefix}${map[oldId]}`;
            }
            return k;
          })));
        }
      });
      if (!Array.isArray(merged.submittedHashes)) {
        merged.submittedHashes = [];
      }
      if (!Array.isArray(merged.breakChores)) {
        merged.breakChores = [];
      }
      // v134: Unified Global Lighting ONLY (3 base modes + Storm Cozy & Winter Frost once bought; purge all legacy room color filters!)
      const rOwnedLegacy = new Set(merged.roomDecor?.owned || []);
      ['storm_cozy', 'winter_frost'].forEach((sid) => {
        const boughtAnywhere =
          (merged.decor?.owned || []).includes(`wall:${sid}`) ||
          ['kitchen', 'cafe', 'ogorod', 'bouquets', 'home'].some((r) => rOwnedLegacy.has(`${r}:theme:${sid}`));
        if (boughtAnywhere && !merged.decor.owned.includes(`wall:${sid}`)) {
          merged.decor.owned.push(`wall:${sid}`);
        }
      });
      const allowedLights = new Set(['home:morning', 'home:sunset', 'home:starry', 'wall:storm_cozy', 'wall:winter_frost']);
      const normalizeSpecialKey = (k) => {
        if (typeof k !== 'string') return null;
        if (k.endsWith(':storm_cozy')) return 'wall:storm_cozy';
        if (k.endsWith(':winter_frost')) return 'wall:winter_frost';
        if (k.endsWith(':midnight_fireflies')) return 'home:starry';
        return allowedLights.has(k) ? k : null;
      };
      const pickedGlobal = normalizeSpecialKey(parsed.globalLight);
      if (pickedGlobal) {
        merged.globalLight = pickedGlobal;
      } else {
        const m = merged.home?.mood || 'morning';
        merged.globalLight = (m === 'sunset' || m === 'starry') ? `home:${m}` : 'home:morning';
      }
      merged.roomLights = { greenhouse: null, ogorod: null, kitchen: null, cafe: null, study: null };
      if (!['honey', 'storm_cozy', 'winter_frost'].includes(merged.decor.wallTheme)) {
        merged.decor.wallTheme = 'honey';
      }
      if (['fireflies', 'butterflies'].includes(merged.decor.outdoorDecor)) {
        merged.decor.outdoorDecor = 'none';
      }
      merged.roomDecor.cafe.activeProps = merged.roomDecor.cafe.activeProps.filter((id) => id !== 'butterflies_cafe');
      // Things taken out of the shop in v205: the coins come back once
      merged.retiredDecorRefund205 = true;
      if (!parsed.retiredDecorRefund205) {
        const bought = [...(parsed.decor?.owned || []), ...(parsed.roomDecor?.owned || [])];
        const prices = { 'outdoor:butterflies': 165, 'cafe:prop:butterflies_cafe': 160, 'layout:line': 80, 'layout:corners': 95 };
        const refund = Object.keys(prices).filter((key) => bought.includes(key)).reduce((sum, key) => sum + getDecorPrice(prices[key], merged.level), 0);
        if (refund > 0) {
          merged.coins += refund;
          setTimeout(() => showToast(`🪙 Бабочки и расстановка горшков убраны из игры. Вернулось монет: ${refund}!`), 4000);
        }
      }
      merged.catDisplayMode = parsed.catDisplayMode === 'custom' ? 'custom' : 'rotate';
      merged.favoriteCats = Array.isArray(parsed.favoriteCats)
        ? Array.from(new Set(parsed.favoriteCats.filter((id) => Boolean(CATS[id])))).slice(0, MAX_FAV_CATS)
        : [];
      merged.activeSquadCats = Array.isArray(parsed.activeSquadCats)
        ? Array.from(new Set(parsed.activeSquadCats.filter((id) => Boolean(CATS[id]))))
        : [];
      // v148: Preserve all existing saves cleanly & initialize modular roomLayout defaults
      const defGhLayout = {
        furn_cabinet: true,
        furn_bench: true,
        furn_table: true,
        starter_vines: true,
        starter_cab_top: true,
        starter_teacups: true,
        starter_jars_mid: true,
        starter_jars_bot: true,
        starter_can_yellow: true,
        starter_cab_bottom: true,
        starter_side_pots: true,
        starter_pillows: true,
        starter_fg_left: true,
        starter_fg_right: true
      };
      merged.roomLayout = {
        ...(parsed.roomLayout && typeof parsed.roomLayout === 'object' ? parsed.roomLayout : {}),
        greenhouse: {
          ...defGhLayout,
          ...(parsed.roomLayout?.greenhouse && typeof parsed.roomLayout.greenhouse === 'object' ? parsed.roomLayout.greenhouse : {})
        }
      };
      // v168: Empty bare-room flat sandbox state (starts 100% empty walls & floor, all furniture/props toggleable & draggable!)
      const rawT = parsed.roomTransforms && typeof parsed.roomTransforms === 'object' ? parsed.roomTransforms : {};
      // v201: the tablecloths were redrawn wider; a cloth already placed keeps its upper edge, so the pots still stand on it
      if (!parsed.clothArt201 && rawT.greenhouse) {
        [['gh_cloth_gingham', 25.6, 21.6], ['gh_cloth_mint', 26.4, 22.7], ['gh_cloth_xmas', 26.4, 23.1]].forEach(([key, width, oldHeight]) => {
          const t = rawT.greenhouse[key];
          if (!t) return;
          const oldScale = t.scale || 1;
          t.scale = +(oldScale * 1.07 * 22.8 / width).toFixed(3);
          if (typeof t.bottom === 'number') t.bottom = +(t.bottom + oldHeight * oldScale - 22.8 * t.scale).toFixed(2);
        });
      }
      merged.clothArt201 = true;
      merged.studyRoom = { ...base.studyRoom, ...(parsed.studyRoom || {}) };
      // 2026-12-29 only: a recipe found that day replaced the pumpkin soup before the dish was fixed for the day
      const wrongDish = merged.cafe.dishOfDay;
      if (wrongDish?.dayKey === '2026-12-29' && wrongDish.id !== 'pumpkinSoup' && merged.unlockedDishes.includes('pumpkinSoup')) {
        merged.cafe.seats.forEach((seat) => {
          if (seat?.phase === 'ordering' && seat.orderKind === 'dish' && seat.orderId === wrongDish.id) seat.orderId = 'pumpkinSoup';
        });
        merged.cafe.dishOfDay = { dayKey: wrongDish.dayKey, id: 'pumpkinSoup', served: false };
      }
      // Closed in the middle of studying: a quick reload is fine, a longer absence is an interruption
      const savedStudy = merged.studyRoom.session;
      if (savedStudy?.phase === 'run' && Date.now() - savedStudy.lastSeenAt > 10000) {
        merged.studyRoom.session = { ...savedStudy, phase: 'pause', pausedAt: savedStudy.lastSeenAt, focusMs: keepStudyBlocks(savedStudy.focusMs) };
      }
      const rawSb = parsed.roomSandbox && typeof parsed.roomSandbox === 'object' ? parsed.roomSandbox : {};
      if (!parsed.roomSandboxV168Done) {
        // One-time v168 migration: start all 4 rooms completely bare & clear old diagonal transforms (keeps 100% of owned items & coins!)
        merged.roomSandbox = { greenhouse: [], ogorod: [], kitchen: [], cafe: [], study: [] };
        merged.roomTransforms = { greenhouse: {}, ogorod: {}, kitchen: {}, cafe: {}, study: {} };
        merged.decor.activeProps = [];
        ['ogorod', 'kitchen', 'cafe'].forEach((z) => {
          if (merged.roomDecor?.[z]) merged.roomDecor[z].activeProps = [];
        });
        merged.roomSandboxV168Done = true;
      } else {
        merged.roomTransforms = {
          greenhouse: rawT.greenhouse && typeof rawT.greenhouse === 'object' ? { ...rawT.greenhouse } : {},
          ogorod: rawT.ogorod && typeof rawT.ogorod === 'object' ? { ...rawT.ogorod } : {},
          kitchen: rawT.kitchen && typeof rawT.kitchen === 'object' ? { ...rawT.kitchen } : {},
          cafe: rawT.cafe && typeof rawT.cafe === 'object' ? { ...rawT.cafe } : {},
          study: rawT.study && typeof rawT.study === 'object' ? { ...rawT.study } : {}
        };
        merged.roomSandbox = {
          greenhouse: Array.isArray(rawSb.greenhouse) ? [...rawSb.greenhouse] : [],
          ogorod: Array.isArray(rawSb.ogorod) ? [...rawSb.ogorod] : [],
          kitchen: Array.isArray(rawSb.kitchen) ? [...rawSb.kitchen] : [],
          cafe: Array.isArray(rawSb.cafe) ? [...rawSb.cafe] : [],
          study: Array.isArray(rawSb.study) ? [...rawSb.study] : [...STUDY_DEFAULT_ITEMS]
        };
        merged.roomSandboxV168Done = true;
      }
      // v150: Daily cat gifts (non-stacking) & collectible 6-piece wall puzzles
      merged.catGifts = {
        pending: parsed.catGifts?.pending && typeof parsed.catGifts.pending === 'object' ? parsed.catGifts.pending : null,
        nextGiftAt: Number(parsed.catGifts?.nextGiftAt) || 0,
        dayKey: typeof parsed.catGifts?.dayKey === 'string' ? parsed.catGifts.dayKey : '',
        productsToday: Math.max(0, Math.floor(Number(parsed.catGifts?.productsToday) || 0)),
        puzzleDayKey: typeof parsed.catGifts?.puzzleDayKey === 'string' ? parsed.catGifts.puzzleDayKey : ''
      };
      const rawPieces = parsed.puzzles?.ownedPieces && typeof parsed.puzzles.ownedPieces === 'object' ? parsed.puzzles.ownedPieces : {};
      const isDiorama = parsed.puzzles?.diorama === true;
      merged.puzzles = {
        diorama: true,
        ownedPieces: {
          sakura_garden: migratePuzzlePieces(rawPieces.sakura_garden, isDiorama),
          winter_pines: migratePuzzlePieces(rawPieces.winter_pines, isDiorama),
          sunset_meadow: migratePuzzlePieces(rawPieces.sunset_meadow, isDiorama)
        },
        framedId: typeof parsed.puzzles?.framedId === 'string' ? parsed.puzzles.framedId : null
      };
      // One-time v18 unlock: clear hashes from pre-fix v16 HTTP-500 fallback while keeping all progress
      if (!parsed.v18HashResetDone) {
        if (merged.submittedHashes.length > 0) {
          merged.submittedHashes = [];
          notifyV18HashReset = true;
        }
        merged.v18HashResetDone = true;
      }
      return merged;
    } catch (err) {
      // Never lose a save silently: keep the raw copy so it can be recovered.
      console.error('Save could not be read', err);
      try {
        const rawSave = localStorage.getItem(SAVE_KEY);
        if (rawSave) localStorage.setItem(`${SAVE_KEY}__unreadable`, rawSave);
      } catch {}
      return createInitialState();
    }
  }

  let cloudSyncTimer = null;
  let cloudSyncInFlight = false;
  let cloudInitialSynced = false;
  // A tab that was in the background may hold an old copy: it must compare itself with the cloud before pushing.
  let cloudTabStale = false;
  let cloudHiddenAt = 0;
  let cloudPullRetryTimer = null;
  let cloudPullInFlight = false;
  // Time of the last real play in this copy. lastTickAt is refreshed on every load, so it cannot tell which copy is newer.
  let localPlayedAt = Number(state.lastTickAt) || 0;
  let cloudLastSavedAt = null;
  let cloudLastPayloadHash = '';
  let cloudSyncState = 'idle'; // 'idle' | 'syncing' | 'ok' | 'offline'

  function computeLocalProgressScore(st) {
    if (!st || typeof st !== 'object') return 0;
    const lvl = Math.max(1, Math.floor(Number(st.level) || 1));
    const xp = Math.max(0, Math.floor(Number(st.xp) || 0));
    const subs = Math.max(0, Math.floor(Number(st.totalSubmissions) || 0));
    const harvests = Math.max(0, Math.floor(Number(st.totalHarvests) || 0));
    const served = Math.max(0, Math.floor(Number(st.cafe?.totalServed) || 0));
    const soldB = Math.max(0, Math.floor(Number(st.bouquetShop?.totalSold) || 0));
    const coins = Math.max(0, Math.floor(Number(st.coins) || 0));
    const unlocked =
      (Array.isArray(st.unlockedPlants) ? st.unlockedPlants.length : 0) +
      (Array.isArray(st.unlockedCats) ? st.unlockedCats.length : 0) +
      (Array.isArray(st.unlockedDishes) ? st.unlockedDishes.length : 0) +
      (Array.isArray(st.unlockedBouquets) ? st.unlockedBouquets.length : 0) +
      (Array.isArray(st.decor?.owned) ? st.decor.owned.length : 0) +
      (Array.isArray(st.roomDecor?.owned) ? st.roomDecor.owned.length : 0);
    return lvl * 100000 + subs * 10000 + harvests * 500 + (served + soldB) * 400 + unlocked * 250 + xp * 10 + coins;
  }

  function isFreshEmptyState(st) {
    if (!st || typeof st !== 'object') return true;
    return (
      (Number(st.level) || 1) <= 1 &&
      (Number(st.xp) || 0) === 0 &&
      (Number(st.coins) || 0) < 10 &&
      (Number(st.totalSubmissions) || 0) === 0 &&
      (Number(st.totalHarvests) || 0) === 0
    );
  }

  function formatCloudTime(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  function updateCloudStatusUI() {
    const el = document.getElementById('cloudSyncStatus');
    if (!el) return;
    el.classList.remove('cloud-ok', 'cloud-offline', 'cloud-syncing');
    if (cloudSyncState === 'syncing') {
      el.classList.add('cloud-syncing');
      el.textContent = '☁️ Синхронизируемся с облаком Supabase…';
    } else if (cloudSyncState === 'offline') {
      el.classList.add('cloud-offline');
      el.textContent = '📡 Нет интернета — всё сохранено локально и улетит в облако, как только вернётся сеть.';
    } else if (cloudSyncState === 'ok' && cloudLastSavedAt) {
      el.classList.add('cloud-ok');
      const t = formatCloudTime(cloudLastSavedAt);
      el.textContent = `☁️ Облако Supabase защищено · синхронизировано${t ? ` в ${t}` : ''} (Ур. ${state.level}, ${Math.floor(state.coins)} 🪙)`;
    } else {
      el.textContent = '☁️ Облачное автосохранение Supabase активно.';
    }
  }

  function applyCloudState(cloudState, updatedAt, silentToast = false) {
    if (!cloudState || typeof cloudState !== 'object') return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(cloudState));
    } catch {}
    state = loadState();
    if (!cloudState.v108DishBoostApplied && state.v108DishBoostApplied) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      } catch {}
    }
    reconcileCatRooms(Date.now());
    lastNotifiedReadyAch = getReadyAchievementRewardCount();
    cloudLastPayloadHash = JSON.stringify(state);
    if (updatedAt) cloudLastSavedAt = updatedAt;
    cloudSyncState = 'ok';
    switchZone(state.currentZone || 'greenhouse');
    renderHud();
    if (activeDrawer) renderDrawerContent();
    updateCloudStatusUI();
    if (!silentToast) {
      showToast(`☁️ Прогресс загружен из облака (Ур. ${state.level}, ${Math.floor(state.coins)} 🪙)`);
    }
  }

  async function pushCloudSave({ forceReset = false, keepalive = false, showFeedback = false } = {}) {
    if (!persistenceEnabled) return false;
    if ((!cloudInitialSynced || cloudTabStale) && !forceReset && !showFeedback) return false;
    if (cloudSyncInFlight && !keepalive) return false;
    if (!navigator.onLine) {
      cloudSyncState = 'offline';
      updateCloudStatusUI();
      if (showFeedback) showToast('📡 Нет интернета — копия уже в браузере, в облако улетит автоматически.');
      return false;
    }

    if (!forceReset && !showFeedback && JSON.stringify(state) === cloudLastPayloadHash) {
      return true;
    }
    // Raise the revision before sending, so this copy is never behind anything it has pushed itself.
    state.cloudRev = (Number(state.cloudRev) || 0) + 1;
    localPlayedAt = Number(state.lastTickAt) || Date.now();
    const payloadStr = JSON.stringify(state);
    try {
      localStorage.setItem(SAVE_KEY, payloadStr);
    } catch {}

    cloudSyncInFlight = true;
    if (!keepalive) {
      cloudSyncState = 'syncing';
      updateCloudStatusUI();
    }
    try {
      const res = await fetch(VERIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: Boolean(keepalive),
        body: JSON.stringify({
          action: 'cloud_save',
          slot_key: CLOUD_SLOT_KEY,
          state,
          client_updated_at: state.lastTickAt || Date.now(),
          force_reset: Boolean(forceReset)
        })
      });
      const data = await res.json().catch(() => null);
      if (data?.ok && data.saved) {
        cloudLastPayloadHash = payloadStr;
        cloudLastSavedAt = data.updated_at || new Date().toISOString();
        cloudSyncState = 'ok';
        updateCloudStatusUI();
        if (showFeedback) showToast('☁️ Прогресс надёжно сохранён в облако Supabase!');
        return true;
      }
      if ((data?.guard === 'empty_blocked' || data?.guard === 'stale_blocked') && data.cloud_state) {
        applyCloudState(data.cloud_state, data.updated_at, false);
        return true;
      }
      cloudSyncState = 'offline';
      updateCloudStatusUI();
      if (showFeedback) showToast('☁️ Облако временно недоступно — локальное сохранение в порядке.');
      return false;
    } catch {
      cloudSyncState = 'offline';
      updateCloudStatusUI();
      if (showFeedback) showToast('📡 Не удалось достучаться до облака — прогресс сохранён в браузере.');
      return false;
    } finally {
      cloudSyncInFlight = false;
    }
  }

  function scheduleCloudSave(delayMs = 6000) {
    if (!persistenceEnabled || !cloudInitialSynced) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      cloudSyncTimer = null;
      pushCloudSave();
    }, delayMs);
  }

  async function pullCloudSyncOnBoot() {
    if (!persistenceEnabled) return;
    if (!navigator.onLine) {
      cloudSyncState = 'offline';
      updateCloudStatusUI();
      return;
    }
    if (cloudPullInFlight) return;
    cloudPullInFlight = true;
    cloudSyncState = 'syncing';
    updateCloudStatusUI();
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const to = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
      const res = await fetch(VERIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({ action: 'cloud_load', slot_key: CLOUD_SLOT_KEY })
      });
      if (to) clearTimeout(to);
      const data = await res.json().catch(() => null);
      // Without a real answer we cannot know which copy is newer: stay local and ask again later.
      if (!data?.ok) throw new Error('cloud_load failed');
      cloudInitialSynced = true;
      cloudTabStale = false;

      if (data?.ok && data.found && data.state) {
        const localScore = computeLocalProgressScore(state);
        const cloudScore = Number(data.progress_score) || computeLocalProgressScore(data.state);
        const localUpdated = localPlayedAt;
        const cloudUpdated = Number(data.client_updated_at) || 0;

        const localRestoreId = Math.max(0, Number(state.cloudRestoreId) || 0);
        const cloudRestoreId = Math.max(0, Number(data.state?.cloudRestoreId) || 0);
        const localRev = Math.max(0, Number(state.cloudRev) || 0);
        const cloudRev = Math.max(0, Number(data.state?.cloudRev) || 0);
        let cloudIsNewer;
        if (localRev > 0 && cloudRev > 0 && localRev !== cloudRev) {
          // Offline play does not raise the revision, so a clearly richer local copy still wins.
          cloudIsNewer = cloudRev > localRev && localScore <= cloudScore + 20000;
        } else if (localRev > 0 && localRev === cloudRev) {
          cloudIsNewer = cloudScore > localScore && cloudUpdated > localUpdated + 10000;
        } else {
          cloudIsNewer = cloudScore > localScore || (cloudScore === localScore && cloudUpdated > localUpdated + 10000);
        }
        const shouldRestoreCloud =
          cloudRestoreId > localRestoreId ||
          (isFreshEmptyState(state) && !isFreshEmptyState(data.state)) ||
          cloudIsNewer;

        if (shouldRestoreCloud) {
          applyCloudState(data.state, data.updated_at, false);
          return;
        }
        state.cloudRev = Math.max(localRev, cloudRev);

        cloudLastSavedAt = data.updated_at || null;
        if (localScore > cloudScore || localUpdated > cloudUpdated + 5000) {
          await pushCloudSave();
        } else {
          cloudLastPayloadHash = JSON.stringify(state);
          cloudSyncState = 'ok';
          updateCloudStatusUI();
        }
        return;
      }

      if (data?.ok && !data.found && !isFreshEmptyState(state)) {
        await pushCloudSave();
      } else {
        cloudSyncState = 'ok';
        updateCloudStatusUI();
      }
    } catch {
      cloudSyncState = 'offline';
      updateCloudStatusUI();
      clearTimeout(cloudPullRetryTimer);
      cloudPullRetryTimer = setTimeout(pullCloudSyncOnBoot, 30000);
    } finally {
      cloudPullInFlight = false;
    }
  }

  // Actions reach the cloud in a few seconds; the idle autosave only refreshes the cloud copy every few minutes
  const CLOUD_IDLE_PUSH_MS = 3 * 60 * 1000;
  function autoSaveState() {
    if (!persistenceEnabled) return;
    if (cloudSyncState === 'offline' || Date.now() - (Date.parse(cloudLastSavedAt || '') || 0) >= CLOUD_IDLE_PUSH_MS) {
      saveState();
      return;
    }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  // Second copy of the cat records under a name that older versions keep untouched
  function copyCatRecords() {
    state.catsCopy = JSON.parse(JSON.stringify(Object.fromEntries((state.unlockedCats || []).filter((id) => state.cats[id]).map((id) => [id, state.cats[id]]))));
  }

  function saveState() {
    if (!persistenceEnabled) return;
    copyCatRecords();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    scheduleCloudSave();
  }

  // ===== Subtle Cozy WebAudio =====
  function playTone(freqs, duration = 0.18, gainPeak = 0.055, type = 'sine') {
    if (!state.soundOn) return;
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + idx * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + duration + 0.02);
      });
    } catch {
      // Audio blocked before gesture
    }
  }

  const SFX = {
    water: () => playTone([523.25, 659.25], 0.14, 0.045, 'triangle'),
    plant: () => playTone([392, 523.25], 0.16, 0.045, 'sine'),
    harvest: () => playTone([523.25, 659.25, 783.99, 1046.5], 0.22, 0.055, 'triangle'),
    pet: () => playTone([440, 554.37, 659.25], 0.2, 0.04, 'sine'),
    sunburst: () => playTone([392, 493.88, 587.33, 783.99, 987.77], 0.34, 0.065, 'triangle'),
    coin: () => playTone([880, 1174.66], 0.14, 0.04, 'sine'),
    cafeBell: () => {
      // Crisp, warm audible brass café door chime («динь-динь!») so you hear new visitors even away from screen!
      playTone([1046.5, 1318.51, 1567.98], 0.24, 0.095, 'sine');
      setTimeout(() => playTone([1318.51, 1567.98], 0.34, 0.085, 'triangle'), 160);
    },
    chestTap: (p = 0) => {
      const ratio = Math.max(0, Math.min(1, Number(p) || 0));
      const base = 310 + ratio * 340;
      playTone([base, base * 1.26], 0.11, 0.048, 'triangle');
    },
    cipherStep: (idx = 0) => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const f = notes[idx % notes.length];
      playTone([f, f * 1.5], 0.15, 0.045, 'sine');
    },
    cipherUnlock: () => playTone([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.22, 0.052, 'triangle'),
    cipherWrong: () => playTone([260, 215], 0.14, 0.04, 'sine'),
    quizCorrect: () => playTone([587.33, 739.99, 880], 0.19, 0.05, 'triangle'),
    quizWrong: () => playTone([311.13, 261.63], 0.18, 0.038, 'sine'),
    quizComplete: () => playTone([523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98], 0.28, 0.056, 'triangle'),
    lightSwitch: (isOn = true) => {
      if (!state.soundOn) return;
      try {
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) return;
        if (!audioCtx) audioCtx = new AudioContextCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        // Crisp vintage mechanical toggle click-clack
        const makeClick = (tOffset, freq, dur, amp) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + tOffset);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + tOffset + dur);
          gain.gain.setValueAtTime(0.0001, now + tOffset);
          gain.gain.linearRampToValueAtTime(amp, now + tOffset + 0.004);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + tOffset + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + tOffset);
          osc.stop(now + tOffset + dur + 0.01);
        };
        if (isOn) {
          makeClick(0.00, 920, 0.032, 0.062);
          makeClick(0.028, 1380, 0.038, 0.048);
          playTone([659.25, 880], 0.14, 0.022, 'sine');
        } else {
          makeClick(0.00, 760, 0.030, 0.058);
          makeClick(0.026, 460, 0.042, 0.046);
        }
      } catch {
        // Audio blocked before gesture
      }
    },
    levelUp: () => {
      if (!state.soundOn) return;
      try {
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) return;
        if (!audioCtx) audioCtx = new AudioContextCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        // Cheerful ascending cozy-RPG fanfare: C5 -> E5 -> G5 -> A5 -> C6 + sparkling major-9th bell chord
        const melody = [
          { f: 523.25, t: 0.00, d: 0.18, g: 0.060, type: 'triangle' },
          { f: 659.25, t: 0.08, d: 0.18, g: 0.062, type: 'triangle' },
          { f: 783.99, t: 0.16, d: 0.18, g: 0.065, type: 'triangle' },
          { f: 880.00, t: 0.25, d: 0.16, g: 0.060, type: 'triangle' },
          { f: 1046.50, t: 0.34, d: 0.56, g: 0.075, type: 'triangle' },
          // Sparkling harmonic bell chord at the peak
          { f: 1318.51, t: 0.36, d: 0.54, g: 0.042, type: 'sine' },
          { f: 1567.98, t: 0.39, d: 0.56, g: 0.038, type: 'sine' },
          { f: 2093.00, t: 0.44, d: 0.48, g: 0.025, type: 'sine' }
        ];
        melody.forEach((n) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = n.type;
          osc.frequency.setValueAtTime(n.f, now + n.t);
          gain.gain.setValueAtTime(0.0001, now + n.t);
          gain.gain.exponentialRampToValueAtTime(n.g, now + n.t + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.03);
        });
      } catch {
        // Audio blocked before user gesture
      }
    },
    catTamed: () => {
      if (!state.soundOn) return;
      try {
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) return;
        if (!audioCtx) audioCtx = new AudioContextCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        // Warm pastel heart-chime harp arpeggio (F5 -> A5 -> C6 -> D6 -> F6)
        const notes = [
          { f: 698.46, t: 0.00, d: 0.22, g: 0.052, type: 'sine' },
          { f: 880.00, t: 0.09, d: 0.22, g: 0.054, type: 'sine' },
          { f: 1046.50, t: 0.18, d: 0.24, g: 0.058, type: 'triangle' },
          { f: 1174.66, t: 0.27, d: 0.22, g: 0.052, type: 'sine' },
          { f: 1396.91, t: 0.36, d: 0.56, g: 0.062, type: 'triangle' },
          { f: 1760.00, t: 0.40, d: 0.50, g: 0.034, type: 'sine' }
        ];
        notes.forEach((n) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = n.type;
          osc.frequency.setValueAtTime(n.f, now + n.t);
          gain.gain.setValueAtTime(0.0001, now + n.t);
          gain.gain.exponentialRampToValueAtTime(n.g, now + n.t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.03);
        });
      } catch {
        // Audio blocked before user gesture
      }
    }
  };

  // ===== Helpers & Level Rewards =====
  const BREAK_CHORES = {
    birds: {
      id: 'birds',
      label: '🐦 Покормить птичек',
      left: '16%',
      top: '44%',
      rewardType: 'coins',
      amount: 8,
      xp: 6,
      toast: '🐦 Птички у окна радостно зачирикали! (+8 🪙, +6 XP)'
    },
    glass: {
      id: 'glass',
      label: '✨ Протереть стекло',
      left: '50%',
      top: '21%',
      rewardType: 'sun',
      amount: 4,
      xp: 6,
      toast: '✨ Стекло сияет — в оранжерею попало больше лучей! (+4 ☀️, +6 XP)'
    },
    leaves: {
      id: 'leaves',
      label: '🌿 Поправить листья',
      left: '84%',
      top: '47%',
      rewardType: 'coins',
      amount: 8,
      xp: 6,
      toast: '🌿 Растения расправили листочки! (+8 🪙, +6 XP)'
    }
  };

  function xpForLevel(lvl) {
    const n = Math.max(1, Math.floor(lvl || 1));
    const raw = 60 + (n - 1) * 65 + Math.pow(n - 1, 2) * 18;
    return Math.round(raw / 10) * 10;
  }

  function getLevelTitle(lvl) {
    const titles = {
      1: 'Первое утро',
      2: 'Пробуждение ростка',
      3: 'Тёплое стекло',
      4: 'Любимица котов',
      5: 'Хозяйка оранжереи',
      6: 'Золотые руки'
    };
    return titles[lvl] || 'Хранительница солнца';
  }

  function peekNextRotatingChest(offset = 0) {
    const forced = Math.max(0, Math.floor(Number(state?.forcedDishChestsLeft) || 0));
    if (offset < forced) return 'dish';
    const idx = Number.isInteger(state?.chestRotationIdx) ? state.chestRotationIdx : 0;
    const rotOffset = offset - forced;
    const pos = ((idx + rotOffset) % CHEST_ROTATION.length + CHEST_ROTATION.length) % CHEST_ROTATION.length;
    return CHEST_ROTATION[pos];
  }

  function awardNextRotatingChest(count = 1) {
    if (!state.chests) state.chests = { dish: 0, decor: 0, seed: 0, cat: 0 };
    const granted = [];
    for (let i = 0; i < count; i++) {
      if ((state.forcedDishChestsLeft || 0) > 0) {
        state.chests.dish = (state.chests.dish || 0) + 1;
        state.forcedDishChestsLeft = Math.max(0, (state.forcedDishChestsLeft || 0) - 1);
        granted.push('dish');
      } else {
        const t = peekNextRotatingChest(0);
        state.chests[t] = (state.chests[t] || 0) + 1;
        state.chestRotationIdx = ((Number(state.chestRotationIdx) || 0) + 1) % CHEST_ROTATION.length;
        granted.push(t);
      }
    }
    return granted;
  }

  function formatGrantedChests(types) {
    return (types || []).map((t) => CHESTS[t]?.name || 'Сундук').join(' + ');
  }

  function getLevelReward(targetLvl) {
    const offset = Math.max(0, targetLvl - (state?.level || 1) - 1);
    const nextChest = peekNextRotatingChest(offset);
    const table = {
      2: {
        chest: nextChest,
        guestUnlock: 'granny',
        title: 'Пробуждение ростка',
        perk: '☕ Новый гость: Марта (+15% чаевых!) · +25 ☀️ премия'
      },
      3: {
        chest: nextChest,
        title: 'Тёплое стекло',
        perk: '💧 +1 полив в лейку после каждой задачи · +30 ☀️ премия'
      },
      4: {
        chest: nextChest,
        guestUnlock: 'musician',
        title: 'Любимица котов',
        perk: '☀️ +5% света за учёбу · ☕ VIP-гость: Акира (+30% чаевых!)'
      },
      5: {
        chest: nextChest,
        title: 'Хозяйка оранжереи',
        perk: '💧 +1 полив в лейку после каждой задачи · +35 ☀️ премия'
      },
      6: {
        chest: nextChest,
        guestUnlock: 'astrologer',
        title: 'Золотые руки',
        perk: '🌟 +5% крит света за учёбу · ☕ VIP-гость: Селеста (+50% чаевых!)'
      }
    };
    if (table[targetLvl]) return table[targetLvl];
    const newGuest = Object.values(CAFE_GUESTS).find((g) => g.minLevel === targetLvl);
    if (newGuest) {
      return {
        chest: nextChest,
        guestUnlock: newGuest.id,
        title: 'Новое лицо в кафешке',
        perk: `☕ Новый гость (+${Math.round(newGuest.tipBonus * 100)}% чаевых!) · +35 ☀️ премия`
      };
    }
    return {
      chest: nextChest,
      title: 'Хранительница солнца',
      perk: '🎁 Сундук по очереди · +35 ☀️ разовая премия при повышении уровня'
    };
  }

  function getLevelPerks(lvl = state.level) {
    return {
      growthBonus: 0,
      coinBonus: 0,
      studySunBonus: lvl >= 4 ? 0.05 : 0,
      extraBreakWaters: (lvl >= 3 ? 1 : 0) + (lvl >= 5 ? 1 : 0),
      critBonus: lvl >= 6 ? 0.05 : 0
    };
  }

  let pendingLevelUpTimer = null;

  function closeLevelUpModal() {
    if (pendingLevelUpTimer) {
      clearTimeout(pendingLevelUpTimer);
      pendingLevelUpTimer = null;
    }
    if (levelUpModalEl) levelUpModalEl.hidden = true;
    flushPendingCatTamedModal();
  }

  let pendingCatTamedQueue = [];
  let pendingCatTamedTimer = null;

  function closeCatTamedModal() {
    if (pendingCatTamedTimer) {
      clearTimeout(pendingCatTamedTimer);
      pendingCatTamedTimer = null;
    }
    if (catTamedModalEl) catTamedModalEl.hidden = true;
    if (pendingCatTamedQueue.length > 0) {
      pendingCatTamedTimer = setTimeout(() => {
        pendingCatTamedTimer = null;
        flushPendingCatTamedModal();
      }, 220);
    }
  }

  function enqueueCatTamedCelebration(catId) {
    if (!catId || !CATS[catId]) return;
    if (!pendingCatTamedQueue.includes(catId)) {
      pendingCatTamedQueue.push(catId);
    }
    flushPendingCatTamedModal();
  }

  function flushPendingCatTamedModal() {
    if (!catTamedModalEl || !catTamedModalInnerEl) return;
    if (pendingCatTamedQueue.length === 0) return;
    if (!catTamedModalEl.hidden) return;
    // Wait cleanly if level-up modal is open or about to pop
    if ((levelUpModalEl && !levelUpModalEl.hidden) || pendingLevelUpTimer) return;
    if (pendingCatTamedTimer) return;

    const catId = pendingCatTamedQueue.shift();
    const cat = CATS[catId];
    if (!cat) return;

    const accId = state.catAccessories?.[cat.id] || null;
    const tamedCatImg = getCatDisplayImg(cat, accId);

    const tamedCount = Object.values(state.cats || {}).filter((c) => c && c.permanent).length;
    const unlockedCount = Math.max(tamedCount, (state.unlockedCats || []).length);
    const readyCatAch = getReadyAchievements().some((item) => item.ach.id === 'cats_tamed' || item.ach.id === 'cat_care');

    const ownWord = cat.female ? 'Навсегда твоя!' : 'Навсегда твой!';
    const stayedWord = cat.female ? 'осталась жить у тебя навсегда' : 'остался жить у тебя навсегда';
    const quoteText = cat.female
      ? '«Мрр… с тобой так тепло и спокойно, что я никуда больше не уйду! Это теперь мой любимый дом ♥»'
      : '«Мрр… с тобой так уютно и тепло, что я никуда больше не уйду! Это теперь мой любимый дом ♥»';

    catTamedModalInnerEl.innerHTML = `
      <button type="button" class="chest-modal-close-x" id="closeCatTamedModalBtn" aria-label="Закрыть">✕</button>
      <div class="cat-tamed-ribbon">💖 Доверие 100 / 100 · ${ownWord}</div>
      <div class="cat-tamed-portrait-stage" aria-hidden="true">
        <div class="cat-tamed-halo"></div>
        <span class="levelup-spark sp-1">💖</span>
        <span class="levelup-spark sp-2">✨</span>
        <span class="levelup-spark sp-3">🐾</span>
        <span class="levelup-spark sp-4">🌸</span>
        <div class="cat-tamed-portrait-ring">
          <div class="cat-tamed-portrait-wrap">
            <img class="cat-tamed-portrait-img" src="${tamedCatImg}" alt="${escapeHtml(cat.name)}" draggable="false" />
          </div>
          <span class="cat-tamed-heart-badge">100 ♥</span>
        </div>
      </div>
      <h2 class="cat-tamed-title" id="catTamedModalTitle">Ура! ${escapeHtml(cat.name)} ${stayedWord}!</h2>
      <p class="cat-tamed-sub">${escapeHtml(cat.title || 'Пушистый друг оранжереи')}</p>
      <div class="cat-tamed-quote">${quoteText}</div>
      <div class="cat-tamed-perks">
        <div class="cat-tamed-perk-row">
          <div class="cat-tamed-perk-icon">🏡</div>
          <div>
            <div class="cat-tamed-perk-title">Теперь живёт во всех твоих комнатах</div>
            <div class="cat-tamed-perk-sub">Таймер исчез — ${escapeHtml(cat.name)} больше не уйдёт и будет сам${cat.female ? 'а' : ''} гулять между Оранжереей, Кухней и Кафешкой.</div>
          </div>
        </div>
        <div class="cat-tamed-perk-row">
          <div class="cat-tamed-perk-icon">🎀</div>
          <div>
            <div class="cat-tamed-perk-title">Можно наряжать и радовать гостей</div>
            <div class="cat-tamed-perk-sub">В разделе «🐱 Коты» можно выбрать бантик, корону или берет, а гости в кафешке будут чаще просить погладить пушистика!</div>
          </div>
        </div>
        ${readyCatAch ? `
          <div class="cat-tamed-perk-row perk-ach">
            <div class="cat-tamed-perk-icon">🎁</div>
            <div>
              <div class="cat-tamed-perk-title">Выполнено кошачье достижение!</div>
              <div class="cat-tamed-perk-sub">Загляни в «🎁 Сундуки» внизу и забери заслуженный подарок.</div>
            </div>
          </div>
        ` : ''}
      </div>
      <div class="cat-tamed-count-pill">🐾 Приручено навсегда: ${tamedCount} из ${unlockedCount}</div>
      <div class="cat-tamed-actions">
        <button type="button" class="btn-soft" id="catTamedOpenCatsBtn">🐱 Открыть «Коты»</button>
        <button type="button" class="btn-primary" id="catTamedOkBtn">💖 Обнять и дальше!</button>
      </div>
    `;

    const closeBtn = document.getElementById('closeCatTamedModalBtn');
    const okBtn = document.getElementById('catTamedOkBtn');
    const openCatsBtn = document.getElementById('catTamedOpenCatsBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeCatTamedModal);
    if (okBtn) okBtn.addEventListener('click', closeCatTamedModal);
    if (openCatsBtn) {
      openCatsBtn.addEventListener('click', () => {
        closeCatTamedModal();
        openDrawer('cats');
      });
    }

    const delay = (quizModalEl && !quizModalEl.hidden) || (studyModalEl && !studyModalEl.hidden) ? 260 : 90;
    pendingCatTamedTimer = setTimeout(() => {
      pendingCatTamedTimer = null;
      if ((levelUpModalEl && !levelUpModalEl.hidden) || pendingLevelUpTimer) {
        // Level-up beat us to the screen — put back at front and wait for it to close
        pendingCatTamedQueue.unshift(catId);
        return;
      }
      SFX.catTamed();
      if (window.ConservatoryMusic && state.musicOn && typeof window.ConservatoryMusic.playCozyPurr === 'function') {
        window.ConservatoryMusic.playCozyPurr(true);
      }
      catTamedModalEl.hidden = false;
    }, delay);
  }

  function showLevelUpCelebrationModal(gainedLevels) {
    if (!Array.isArray(gainedLevels) || gainedLevels.length === 0) return;
    if (!levelUpModalEl || !levelUpModalInnerEl) return;

    const first = gainedLevels[0];
    const last = gainedLevels[gainedLevels.length - 1];
    const totalSun = gainedLevels.reduce((sum, g) => sum + (Number(g.reward?.sunBonus) || 0), 0);

    // Group granted chests by tier so multi-level jumps display cleanly
    const chestCounts = {};
    gainedLevels.forEach((g) => {
      const c = g.reward?.chest || 'dish';
      chestCounts[c] = (chestCounts[c] || 0) + 1;
    });

    const rewardItemsHtml = [];

    // 1. Granted chests
    Object.entries(chestCounts).forEach(([tier, qty]) => {
      const cDef = CHESTS[tier] || CHESTS.dish;
      rewardItemsHtml.push(`
        <div class="levelup-reward-row reward-chest">
          <div class="levelup-reward-thumb"><img src="${cDef.img}" alt="${escapeHtml(cDef.name)}" /></div>
          <div class="levelup-reward-meta">
            <div class="levelup-reward-title">🎁 ${escapeHtml(cDef.name)}${qty > 1 ? ` ×${qty}` : ''}</div>
            <div class="levelup-reward-sub">Ждёт в разделе «Сундуки» внизу — ответь на карточку и забирай лут!</div>
          </div>
        </div>
      `);
    });

    // 2. Sunlight bonus
    if (totalSun > 0) {
      rewardItemsHtml.push(`
        <div class="levelup-reward-row reward-sun">
          <div class="levelup-reward-thumb"><img src="./assets/sunlight-icon.png?v=198" alt="Солнечный свет" /></div>
          <div class="levelup-reward-meta">
            <div class="levelup-reward-title">☀️ +${totalSun} солнечного света</div>
            <div class="levelup-reward-sub">Разовая премия за новый уровень — уже на твоём счёте</div>
          </div>
        </div>
      `);
    }

    // 3. Any newly unlocked VIP guests
    gainedLevels.forEach((g) => {
      const gid = g.reward?.guestUnlock;
      const guestObj = gid ? CAFE_GUESTS[gid] : null;
      if (guestObj) {
        if (Array.isArray(state.cafe.announcedGuests) && !state.cafe.announcedGuests.includes(gid)) state.cafe.announcedGuests.push(gid);
        const tipPct = Math.round((guestObj.tipBonus || 0) * 100);
        rewardItemsHtml.push(`
          <div class="levelup-reward-row reward-guest">
            <div class="levelup-reward-thumb"><img src="${guestObj.img}" alt="${escapeHtml(guestObj.name)}" /></div>
            <div class="levelup-reward-meta">
              <div class="levelup-reward-title">☕ Новый гость в кафе: ${escapeHtml(guestObj.name)}</div>
              <div class="levelup-reward-sub">${escapeHtml(guestObj.role)}${tipPct > 0 ? ` · +${tipPct}% к чаевым!` : ''}</div>
            </div>
          </div>
        `);
      }
    });

    // 4. Milestone perks (levels 3, 4, 5, 6)
    gainedLevels.forEach((g) => {
      if (g.lvl === 3 || g.lvl === 5) {
        rewardItemsHtml.push(`
          <div class="levelup-reward-row reward-perk">
            <div class="levelup-reward-thumb emoji-thumb">💧</div>
            <div class="levelup-reward-meta">
              <div class="levelup-reward-title">+1 полив в лейку после каждой учёбы</div>
              <div class="levelup-reward-sub">Постоянный бонус за уровень ${g.lvl}</div>
            </div>
          </div>
        `);
      } else if (g.lvl === 4) {
        rewardItemsHtml.push(`
          <div class="levelup-reward-row reward-perk">
            <div class="levelup-reward-thumb emoji-thumb">🌤️</div>
            <div class="levelup-reward-meta">
              <div class="levelup-reward-title">+5% солнечного света за учёбу</div>
              <div class="levelup-reward-sub">Постоянный бонус за уровень 4</div>
            </div>
          </div>
        `);
      } else if (g.lvl === 6) {
        rewardItemsHtml.push(`
          <div class="levelup-reward-row reward-perk">
            <div class="levelup-reward-thumb emoji-thumb">🌟</div>
            <div class="levelup-reward-meta">
              <div class="levelup-reward-title">+5% шанс крита света за учёбу</div>
              <div class="levelup-reward-sub">Постоянный бонус за уровень 6</div>
            </div>
          </div>
        `);
      }
    });

    const lvlHeadline = gainedLevels.length > 1
      ? `Уровни ${first.lvl} → ${last.lvl}`
      : `Уровень ${last.lvl}`;

    levelUpModalInnerEl.innerHTML = `
      <button type="button" class="chest-modal-close-x" id="closeLevelUpModalBtn" aria-label="Закрыть">✕</button>
      <div class="levelup-ribbon">🎉 Повышение уровня!</div>
      <div class="levelup-crest-stage" aria-hidden="true">
        <div class="levelup-halo"></div>
        <span class="levelup-spark sp-1">✨</span>
        <span class="levelup-spark sp-2">🌸</span>
        <span class="levelup-spark sp-3">☀️</span>
        <span class="levelup-spark sp-4">⭐</span>
        <div class="levelup-medal">
          <span class="levelup-medal-label">УР.</span>
          <span class="levelup-medal-num">${last.lvl}</span>
        </div>
      </div>
      <h2 class="levelup-title" id="levelUpModalTitle">${lvlHeadline} · «${escapeHtml(last.reward?.title || 'Хранительница солнца')}»</h2>
      <p class="levelup-lead">Ты молодец! За новый уровень ты получаешь:</p>
      <div class="levelup-rewards-list">${rewardItemsHtml.join('')}</div>
      <div class="levelup-actions">
        <button type="button" class="btn-primary levelup-open-chests-btn" id="levelUpOpenChestsBtn">🎁 Открыть сундуки</button>
        <button type="button" class="btn-soft levelup-ok-btn" id="levelUpContinueBtn">✨ Круто, дальше!</button>
      </div>
    `;

    const closeBtn = document.getElementById('closeLevelUpModalBtn');
    const okBtn = document.getElementById('levelUpContinueBtn');
    const chestsBtn = document.getElementById('levelUpOpenChestsBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeLevelUpModal);
    if (okBtn) okBtn.addEventListener('click', closeLevelUpModal);
    if (chestsBtn) {
      chestsBtn.addEventListener('click', () => {
        closeLevelUpModal();
        openDrawer('chests');
      });
    }

    const revealNow = () => {
      SFX.levelUp();
      levelUpModalEl.hidden = false;
    };

    if (pendingLevelUpTimer) clearTimeout(pendingLevelUpTimer);
    // If another modal is just closing (e.g., finishing a study quiz), wait a brief 220ms beat for clean reveal
    const delay = (quizModalEl && !quizModalEl.hidden) || (studyModalEl && !studyModalEl.hidden) ? 240 : 60;
    pendingLevelUpTimer = setTimeout(revealNow, delay);
  }

  function tryUnlockBonusMelody(chance = 0.5) {
    if (!window.ConservatoryMusic || typeof window.ConservatoryMusic.getTracks !== 'function') return null;
    if (!Array.isArray(state.unlockedTracks)) {
      state.unlockedTracks = ['ny_deck_halls', 'ny_wish_bg', 'jazz_backbay', 'jazz_bossa', 'piano_gymnopedie', 'nature_fireplace', 'nature_rain'];
    }
    const allTracks = window.ConservatoryMusic.getTracks();
    const locked = allTracks.filter((t) => !t.starter && !state.unlockedTracks.includes(t.id));
    if (locked.length === 0) return null;
    if (Math.random() > chance) return null;
    // Same overall melody chance, but tracks matching the current holiday/season drop with higher weight
    const picked = pickWeighted(locked, (t) => getSeasonalWeight(t.season || (t.category === 'holiday' ? 'ny' : null)));
    if (!picked) return null;
    state.unlockedTracks.push(picked.id);
    if (typeof window.ConservatoryMusic.setUnlockedTracks === 'function') {
      window.ConservatoryMusic.setUnlockedTracks(state.unlockedTracks);
    }
    return picked;
  }

  function addXp(amount) {
    state.xp += amount;
    let gainedLevels = [];
    let unlockedMelody = null;
    while (state.xp >= xpForLevel(state.level)) {
      state.xp -= xpForLevel(state.level);
      state.level += 1;
      const [grantedChest] = awardNextRotatingChest(1);
      const sunBonus = state.level === 2 ? 25 : (state.level === 3 ? 30 : 35);
      state.sunlight += sunBonus;
      if (!unlockedMelody) {
        unlockedMelody = tryUnlockBonusMelody(state.level % 2 === 0 ? 1.0 : 0.65);
      }
      const reward = { ...getLevelReward(state.level), chest: grantedChest, sunBonus, melody: unlockedMelody };
      gainedLevels.push({ lvl: state.level, reward });
    }
    if (gainedLevels.length > 0) {
      const last = gainedLevels[gainedLevels.length - 1];
      const chestDef = CHESTS[last.reward.chest] || CHESTS.dish;
      spawnFx(50, 22, `🎉 Уровень ${last.lvl}! +1 ${chestDef.name}`);
      if (unlockedMelody) {
        showToast(`🎵 Новая мелодия за уровень: ${unlockedMelody.icon} «${unlockedMelody.name}»! Слушай в меню 🎵 сверху!`);
      }
      if (levelPopoverEl && !levelPopoverEl.hidden) renderLevelPopover();
      showLevelUpCelebrationModal(gainedLevels);
    }
    checkAchievementToast();
  }

  function isSunboostActive(now = Date.now()) {
    return (state.boostUntil || 0) > now;
  }

  function grantTemporaryGrowthBuff(minutes, now = Date.now()) {
    if (!minutes || minutes <= 0) return;
    const base = Math.max(now, state.boostUntil || 0);
    state.boostUntil = Math.min(now + MAX_GROWTH_BUFF_MS, base + minutes * 60 * 1000);
  }

  function grantTemporaryCoinBuff(pct, minutes, now = Date.now()) {
    if (!pct || pct <= 0 || !minutes || minutes <= 0) return;
    const active = (state.quizCoinBuffUntil || 0) > now && (state.quizCoinBuffPct || 0) > 0;
    const base = active ? state.quizCoinBuffUntil : now;
    state.quizCoinBuffUntil = Math.min(now + MAX_COIN_BUFF_MS, base + minutes * 60 * 1000);
    state.quizCoinBuffPct = active ? Math.max(state.quizCoinBuffPct || 0, pct) : pct;
  }

  // Quiet mode removed (v58): actions are always open freely whenever you have resources!
  function isSessionOpen() {
    return true;
  }

  function requireActiveSession() {
    if (isShopPreviewActive()) return false;
    return true;
  }

  function checkAutoSleepSession() {
    return;
  }

  function isBreakActive() {
    return false; // Rigid 5-min Pomodoro breaks replaced by the 1-hour smart Study Session Window!
  }

  function isCatPresent(catId, now = Date.now()) {
    const c = state.cats[catId];
    return Boolean(c && (c.permanent || c.presentUntil > now));
  }

  function getQuizCoinMultiplier(now = Date.now()) {
    if ((state.quizCoinBuffUntil || 0) > now && (state.quizCoinBuffPct || 0) > 0) {
      return 1 + state.quizCoinBuffPct;
    }
    return 1;
  }

  // ===== 24h Deadlines, 48h Dust/Cat Sulking, Duolingo Streak, Urgent Order & Semester Vacation =====
  const EXPIRY_24H_MS = 24 * 60 * 60 * 1000;
  const WARN_6H_MS = 6 * 60 * 60 * 1000;
  const CAT_DECAY_24H_MS = 24 * 60 * 60 * 1000;
  const CAT_SULK_48H_MS = 48 * 60 * 60 * 1000;
  const DUST_48H_MS = 48 * 60 * 60 * 1000;
  const DUST_COIN_DRAIN_PER_HOUR = 15;
  const FREEZE_PRICE = 180;
  const FREEZE_MAX_STOCK = 3;
  // Real HIT Semester A exam end: last Moed A exam is 11.02.2027 (Complex Functions) → 1 week auto-vacation 12–18 Feb 2027!
  const VACATION_WINDOWS = [
    { id: 'sem_a_2027', label: 'Каникулы после сессии (Моэд А)', start: '2027-02-12', end: '2027-02-18' }
  ];

  const STUDY_DAY_ROLLOVER_MS = 4 * 3600 * 1000; // Study day rolls over at 04:00 local time so late-night work counts for that day

  function getLocalDayKey(ms = Date.now()) {
    const d = new Date(ms);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getStudyDayKey(ms = Date.now()) {
    return getLocalDayKey(ms - STUDY_DAY_ROLLOVER_MS);
  }

  function getStudyDayEndMs(dayKey) {
    const [y, m, d] = dayKey.split('-').map(Number);
    return new Date(y, m - 1, d + 1, 4, 0, 0).getTime();
  }

  function shiftDayKey(dayKey, deltaDays) {
    const [y, m, d] = dayKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays, 12, 0, 0);
    return getLocalDayKey(dt.getTime());
  }

  function getActiveVacation(ms = Date.now()) {
    const key = getLocalDayKey(ms);
    return VACATION_WINDOWS.find((v) => key >= v.start && key <= v.end) || null;
  }

  function isDayKeyInVacation(dayKey) {
    return VACATION_WINDOWS.some((v) => dayKey >= v.start && dayKey <= v.end);
  }

  function isFreezeActive(now = Date.now()) {
    return (state.freezeUntil || 0) > now;
  }

  function isTimeProtected(now = Date.now()) {
    return Boolean(getActiveVacation(now) || isFreezeActive(now));
  }

  // How much of the interval was covered by a freeze or a vacation (overlaps are counted once)
  function getProtectedMs(from, to) {
    if (!(to > from)) return 0;
    const spans = VACATION_WINDOWS.map((v) => {
      const [ey, em, ed] = v.end.split('-').map(Number);
      return [new Date(`${v.start}T00:00:00`).getTime(), new Date(ey, em - 1, ed + 1).getTime()];
    });
    const freezeUntil = Number(state.freezeUntil) || 0;
    if (freezeUntil > 0) {
      const freezeFrom = Number(state.freezeFrom) || 0;
      spans.push([freezeFrom > 0 && freezeFrom < freezeUntil ? freezeFrom : freezeUntil - EXPIRY_24H_MS, freezeUntil]);
    }
    let total = 0;
    let covered = from;
    spans.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => {
      const start = Math.max(a, covered);
      const end = Math.min(b, to);
      if (end > start) {
        total += end - start;
        covered = end;
      }
    });
    return total;
  }

  // Moves every deadline forward by the protected time since the last tick. Safe to call twice: each moment counts once.
  function applyProtectedTime(now = Date.now()) {
    const from = Math.max(Number(state.lastTickAt) || now, Number(state.protectionAppliedAt) || 0);
    if (now <= from) return;
    state.protectionAppliedAt = now;
    const protectedMs = getProtectedMs(from, now);
    if (protectedMs <= 0) return;
    [state.pots, state.gardenBeds, state.kitchenQueue, state.bouquetQueue].forEach((list) => {
      (list || []).forEach((item) => {
        if (item && item.progress >= 1 && item.readyAt) item.readyAt += getProtectedMs(Math.max(from, item.readyAt), now);
      });
    });
    state.lastCleanedAt = (state.lastCleanedAt || now) + protectedMs;
    state.lastCatCareAt = (state.lastCatCareAt || now) + protectedMs;
    if (state.lastDustCoinDrainAt) state.lastDustCoinDrainAt += protectedMs;
    if (state.lastDustFriendDrainAt) state.lastDustFriendDrainAt += protectedMs;
    const uo = state.urgentOrder;
    if (uo && !uo.completed && !uo.expired && uo.expiresAt) uo.expiresAt += getProtectedMs(from, Math.min(now, Math.max(from, uo.expiresAt)));
  }

  function formatCountdownShort(ms) {
    const clamped = Math.max(0, ms);
    const totalMin = Math.ceil(clamped / 60000);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (h >= 24) {
      const d = Math.floor(h / 24);
      const rh = h % 24;
      return rh > 0 ? `${d}д ${rh}ч` : `${d}д`;
    }
    if (h > 0) return m > 0 ? `${h}ч ${String(m).padStart(2, '0')}м` : `${h}ч`;
    return `${Math.max(1, m)}м`;
  }

  function getNextStreakMilestone(days) {
    const d = Math.max(0, days || 0);
    const next7 = Math.floor(d / 7) * 7 + 7;
    const isLeg = next7 % 14 === 0;
    return { target: next7, left: next7 - d, isLegendary: isLeg };
  }

  function buyFreezeToken() {
    if ((state.freezeTokens || 0) >= FREEZE_MAX_STOCK) {
      showToast(`🧊 У тебя уже максимум заморозок в запасе (${FREEZE_MAX_STOCK}/${FREEZE_MAX_STOCK})!`);
      return;
    }
    if (state.coins < FREEZE_PRICE) {
      showToast(`Нужно ${FREEZE_PRICE} 🪙, чтобы купить заморозку на 1 день.`);
      return;
    }
    state.coins -= FREEZE_PRICE;
    state.freezeTokens = (state.freezeTokens || 0) + 1;
    SFX.sunburst();
    showToast(`🧊 Куплена «Заморозка на 1 день»! В запасе: ${state.freezeTokens}/${FREEZE_MAX_STOCK}.`);
    renderHud();
    if (streakPopoverEl && !streakPopoverEl.hidden) renderStreakPopover();
    if (activeDrawer === 'shop') renderDrawerContent();
    saveState();
  }

  function activateFreeze24h() {
    if ((state.freezeTokens || 0) <= 0) {
      showToast(`Сначала купи «Заморозку на 1 день» (${FREEZE_PRICE} 🪙).`);
      return;
    }
    const now = Date.now();
    state.freezeTokens -= 1;
    if (!isFreezeActive(now)) state.freezeFrom = now;
    state.freezeUntil = Math.max(now, state.freezeUntil || 0) + EXPIRY_24H_MS;
    SFX.plant();
    showToast(`🧊 Заморозка активирована на 24 часа! Все цветы, плита, коты и серия под защитой.`);
    renderHud();
    renderPlanters();
    renderRoomScene();
    if (streakPopoverEl && !streakPopoverEl.hidden) renderStreakPopover();
    if (activeDrawer === 'shop') renderDrawerContent();
    saveState();
  }

  function ensureUrgentOrder(now = Date.now()) {
    const todayKey = getLocalDayKey(now);
    const cur = state.urgentOrder;
    const stillWaiting = cur && !cur.completed && !cur.expired && (isTimeProtected(now) || now < (cur.expiresAt || 0));
    if (cur && cur.kind === 'dish' && (cur.dayKey === todayKey || stillWaiting)) {
      if (!cur.completed && !cur.expired && !isTimeProtected(now) && now >= (cur.expiresAt || 0)) {
        cur.expired = true;
      }
      return cur;
    }
    // New calendar day → generate 1 fresh Urgent Order from UNLOCKED kitchen dishes (zero spoilers, no bouquets!)
    const unlockedGuests = getUnlockedGuests();
    const guest = unlockedGuests[Math.floor(Math.random() * unlockedGuests.length)] || CAFE_GUESTS.student;
    const unlockedDishes = Object.values(KITCHEN_RECIPES).filter((r) => !r.forCats && isDishUnlocked(r.id));
    const candidates = unlockedDishes.map((r) => ({ kind: 'dish', itemId: r.id }));
    if (!candidates.length) {
      state.urgentOrder = null;
      return null;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    state.urgentOrder = {
      dayKey: todayKey,
      kind: pick.kind,
      itemId: pick.itemId,
      guestId: guest.id,
      createdAt: now,
      expiresAt: now + EXPIRY_24H_MS,
      completed: false,
      expired: false
    };
    return state.urgentOrder;
  }

  function fulfillUrgentOrder() {
    if (!requireActiveSession('отдать срочный заказ дня')) return;
    const now = Date.now();
    const uo = ensureUrgentOrder(now);
    if (!uo || uo.completed || uo.expired) return;
    const info = getOrderItemInfo(uo.kind, uo.itemId);
    const guest = CAFE_GUESTS[uo.guestId] || CAFE_GUESTS.student;
    if (!info) return;
    if (info.have <= 0) {
      const targetZone = uo.kind === 'dish' ? 'kitchen' : 'bouquets';
      showToast(uo.kind === 'dish'
        ? `Сначала приготовь «${info.name}» на 🍲 Кухне!`
        : `Сначала собери «${info.name}» на стойке 💐 Букетов!`);
      switchZone(targetZone);
      openDrawer(targetZone);
      return;
    }
    if (uo.kind === 'dish') state.dishes[uo.itemId] -= 1;
    else state.bouquets[uo.itemId] -= 1;

    const friendLvl = state.cafe.friendship[guest.id] || 0;
    const friendMult = 1 + Math.min(5, friendLvl) * 0.12 + (guest.tipBonus || 0);
    const bonusMult = (uo.kind === 'dish' ? getCafeTipMultiplier() : 1) * (1 + getLevelPerks(state.level).coinBonus) * getQuizCoinMultiplier();
    const payout = Math.round(info.baseCoins * 2.0 * friendMult * bonusMult);

    state.coins += payout;
    addEarnedCoinsStat(payout);
    const stStats = ensureStateStats();
    stStats.urgentOrdersDone = (stStats.urgentOrdersDone || 0) + 1;
    const [urgentChest] = awardNextRotatingChest(1);
    const urgentChestName = CHESTS[urgentChest]?.name || 'Сундук';
    state.cafe.friendship[guest.id] = Math.min(5, friendLvl + 1);
    if (uo.kind === 'dish') state.cafe.totalServed = (state.cafe.totalServed || 0) + 1;
    else state.bouquetShop.totalSold = (state.bouquetShop.totalSold || 0) + 1;
    uo.completed = true;
    addXp(36);
    SFX.sunburst();
    spawnFx(50, 36, `⚡ Заказ дня! +${payout} 🪙 · +1 ${urgentChestName}`);
    showToast(`⚡ Срочный заказ дня выполнен! ${guest.name} в восторге: +${payout} 🪙 (×2!) и 🎁 ${urgentChestName}`);
    syncRoomVisitors();
    renderHud();
    renderRoomScene();
    if (urgentPopoverEl) urgentPopoverEl.hidden = true;
    if (streakPopoverEl && !streakPopoverEl.hidden) renderStreakPopover();
    if (activeDrawer) renderDrawerContent();
    checkAchievementToast();
    saveState();
  }

  function applyAwayConsequences(now = Date.now()) {
    const prevVisit = Number(state.lastVisitAt) || now;
    const rawAwayMs = Math.max(0, now - prevVisit);
    const notes = [];

    // Freeze and vacation time does not count as being away
    applyProtectedTime(now);
    const protectedMs = getProtectedMs(prevVisit, now);
    const effectiveAwayMs = Math.max(0, rawAwayMs - protectedMs);

    // 1. Streak continuity check across study days (04:00–04:00 local time)
    const todayKey = getStudyDayKey(now);
    const yesterdayKey = shiftDayKey(todayKey, -1);
    if (state.streak?.days > 0 && state.streak.lastStudyDay && state.streak.lastStudyDay < yesterdayKey) {
      // Missed at least 1 full study day — check if every missed day was covered by vacation or freeze
      let allCovered = true;
      let cursor = shiftDayKey(state.streak.lastStudyDay, 1);
      let guard = 0;
      while (cursor < todayKey && guard < 40) {
        guard++;
        const dayEndMs = getStudyDayEndMs(cursor);
        const coveredByFreeze = (state.freezeUntil || 0) >= dayEndMs - 12 * 3600 * 1000;
        if (!isDayKeyInVacation(cursor) && !coveredByFreeze) {
          allCovered = false;
          break;
        }
        cursor = shiftDayKey(cursor, 1);
      }
      if (!allCovered) {
        notes.push(`🔥 Серия учёбы (${state.streak.days} дн.) погасла — сдай работу, чтобы зажечь огонёк заново`);
        state.streak.days = 0;
      }
    }

    // 2. Non-permanent cats lose 1 heart (-10 trust) per full 24h away (unprotected)
    if (effectiveAwayMs >= CAT_DECAY_24H_MS) {
      const fullDays = Math.floor(effectiveAwayMs / CAT_DECAY_24H_MS);
      let decayedCats = 0;
      Object.keys(CATS).forEach((id) => {
        const c = state.cats[id];
        if (c && !c.permanent && (c.trust || 0) > 0) {
          const nextTrust = Math.max(0, c.trust - fullDays * 10);
          if (nextTrust < c.trust) {
            c.trust = nextTrust;
            decayedCats++;
          }
        }
      });
      if (decayedCats > 0) {
        notes.push(`😿 Пока тебя не было (${fullDays} дн.), ${decayedCats} неприруч. кот(а) потеряли по ${fullDays} ♥`);
      }
    }

    // 3. Permanent cats sulk after 48h away (until given any treat!)
    if (effectiveAwayMs >= CAT_SULK_48H_MS) {
      let sulked = 0;
      Object.keys(CATS).forEach((id) => {
        const c = state.cats[id];
        if (c && c.permanent && !c.sulking) {
          c.sulking = true;
          sulked++;
        }
      });
      if (sulked > 0) {
        notes.push(`😾 Постоянные котики обиделись за 48ч без внимания — угости их вкусняшкой в «🐱 Коты»!`);
      }
    }

    // 4. Dusty windows after 48h away or 48h since last study clean (unprotected):
    //    Drains -15 coins every hour (floor at 0) + -1 guest friendship heart every 24h in dust!
    const sinceCleanMs = Math.max(0, now - (state.lastCleanedAt || now));
    if (!isTimeProtected(now) && (effectiveAwayMs >= DUST_48H_MS || (sinceCleanMs >= DUST_48H_MS && rawAwayMs > 10000))) {
      if (!state.windowsDusty) {
        state.windowsDusty = true;
        const dustStart = Math.min(now, Math.max(prevVisit + protectedMs, (state.lastCleanedAt || prevVisit) + DUST_48H_MS));
        state.lastDustCoinDrainAt = dustStart;
        state.lastDustFriendDrainAt = dustStart;
        notes.push('🕸 За 48ч окна запылились (−15 🪙/ч и −1 ♥ гостям/сутки) — сдай учёбу, чтобы протереть!');
      }
    }
    if (state.windowsDusty && !isTimeProtected(now)) {
      const coinAnchor = Number(state.lastDustCoinDrainAt) || prevVisit;
      const dustyMsForCoins = Math.max(0, now - coinAnchor);
      const drainHours = Math.floor(dustyMsForCoins / (3600 * 1000));
      if (drainHours > 0) {
        const beforeCoins = Math.floor(state.coins);
        state.coins = Math.max(0, state.coins - drainHours * DUST_COIN_DRAIN_PER_HOUR);
        const lostCoins = Math.max(0, beforeCoins - Math.floor(state.coins));
        state.lastDustCoinDrainAt = coinAnchor + drainHours * 3600 * 1000;
        if (lostCoins > 0) {
          notes.push(`💸 За простой в пыли (${drainHours}ч) списалось −${lostCoins} 🪙`);
        }
      }
      const friendAnchor = Number(state.lastDustFriendDrainAt) || prevVisit;
      const dustyMsForFriends = Math.max(0, now - friendAnchor);
      const drainDays = Math.floor(dustyMsForFriends / (24 * 3600 * 1000));
      if (drainDays > 0) {
        let affectedGuests = 0;
        Object.keys(state.cafe?.friendship || {}).forEach((gId) => {
          const curLvl = state.cafe.friendship[gId] || 0;
          if (curLvl > 0) {
            state.cafe.friendship[gId] = Math.max(0, curLvl - drainDays);
            affectedGuests++;
          }
        });
        state.lastDustFriendDrainAt = friendAnchor + drainDays * 24 * 3600 * 1000;
        if (affectedGuests > 0) {
          notes.push(`💔 За ${drainDays} сут. в пыли гости потеряли по −${drainDays} ♥ дружбы`);
        }
      }
    }

    // 5. Check 24h expiry on already-ready pots, kitchen stove slots, and bouquet workbench slots
    if (!isTimeProtected(now)) {
      let wiltedPots = 0;
      (state.pots || []).forEach((pot) => {
        if (pot.plantId && pot.progress >= 1 && !pot.wilted && pot.readyAt && now - pot.readyAt >= EXPIRY_24H_MS) {
          pot.wilted = true;
          wiltedPots++;
        }
      });
      if (wiltedPots > 0) notes.push(`🥀 Завяло цветов в горшках: ${wiltedPots}`);

      let spoiledDishes = 0;
      (state.kitchenQueue || []).forEach((slot) => {
        if (slot.recipeId && slot.progress >= 1 && !slot.spoiled && slot.readyAt && now - slot.readyAt >= EXPIRY_24H_MS) {
          slot.spoiled = true;
          spoiledDishes++;
        }
      });
      if (spoiledDishes > 0) notes.push(`💨 Подгорело блюд на плите: ${spoiledDishes}`);

      let wiltedBouquets = 0;
      (state.bouquetQueue || []).forEach((slot) => {
        if (slot.recipeId && slot.progress >= 1 && !slot.wilted && slot.readyAt && now - slot.readyAt >= EXPIRY_24H_MS) {
          slot.wilted = true;
          wiltedBouquets++;
        }
      });
      if (wiltedBouquets > 0) notes.push(`🥀 Осыпалось букетов на стойке: ${wiltedBouquets}`);
    }

    state.lastVisitAt = now;
    ensureUrgentOrder(now);

    if (notes.length > 0) {
      setTimeout(() => showToast(notes.join(' · ')), 600);
    }
  }

  function recordDailyStudyStreak(now = Date.now()) {
    const cleanedWindows = Boolean(state.windowsDusty);
    state.windowsDusty = false;
    state.lastCleanedAt = now;
    state.lastDustCoinDrainAt = 0;
    state.lastDustFriendDrainAt = 0;
    state.lastCatCareAt = now;
    state.lastVisitAt = now;

    const todayKey = getStudyDayKey(now);
    const yesterdayKey = shiftDayKey(todayKey, -1);
    if (!state.streak) state.streak = { days: 0, best: 0, lastStudyDay: null, lastRewardDay: null };

    let streakChest = null;
    if (!state.streak.lastStudyDay || state.streak.lastStudyDay < todayKey) {
      // Continue streak if studied yesterday OR protected yesterday
      const prev = state.streak.lastStudyDay;
      let canContinue = prev === yesterdayKey;
      if (!canContinue && prev && prev < yesterdayKey) {
        let allCov = true;
        let cur = shiftDayKey(prev, 1);
        let g = 0;
        while (cur < todayKey && g < 40) {
          g++;
          const dayEnd = getStudyDayEndMs(cur);
          if (!isDayKeyInVacation(cur) && (state.freezeUntil || 0) < dayEnd - 12 * 3600 * 1000) {
            allCov = false;
            break;
          }
          cur = shiftDayKey(cur, 1);
        }
        canContinue = allCov;
      }
      state.streak.days = canContinue ? (state.streak.days || 0) + 1 : 1;
      state.streak.best = Math.max(state.streak.best || 0, state.streak.days);
      state.streak.lastStudyDay = todayKey;

      // Daily rotating chest schedule: 1 chest daily, 2 every 7d, 3 every 14d (strictly alternating!)
      if (!state.streak.lastRewardDay || state.streak.lastRewardDay < todayKey) {
        const d = state.streak.days;
        const count = d % 14 === 0 ? 3 : (d % 7 === 0 ? 2 : 1);
        streakChest = awardNextRotatingChest(count);
        state.streak.lastRewardDay = todayKey;
      }
    }

    return { streakDays: state.streak.days, streakChest, cleanedWindows };
  }

  function getPassiveCoinsPerMin() {
    // No permanent passive coin generation from cats or levels — coin bonuses are strictly temporary!
    return 0;
  }

  function getGrowthSpeedMultiplier(now = Date.now()) {
    // Strictly 1.0x normally, and temporary 2.0x ONLY while study Sunboost timer is active!
    return isSunboostActive(now) ? 2.0 : 1.0;
  }

  function formatGrowTime(totalSec) {
    const sec = Math.max(1, Math.ceil(totalSec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}ч ${String(m).padStart(2, '0')}м`;
    if (m > 0) return `${m}м ${String(s).padStart(2, '0')}с`;
    return `${s}с`;
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function upgradeCost(u) {
    const lvl = state.upgrades[u.id] || 0;
    const mult = Math.pow(1.65, lvl);
    return {
      sun: Math.round(u.baseSun * mult),
      coins: Math.round(u.baseCoins * mult)
    };
  }

  // ===== DOM Elements =====
  const appEl = document.getElementById('app');
  const viewportEl = document.getElementById('viewport');
  const sceneStageEl = document.getElementById('sceneStage');
  const sceneOutsideBgEl = document.getElementById('sceneOutsideBg');
  const outsideWeatherLayerEl = document.getElementById('outsideWeatherLayer');
  const sceneBgEl = document.getElementById('sceneBg');
  const decorLayerEl = document.getElementById('decorLayer');
  const fgDecorLayerEl = document.getElementById('fgDecorLayer');
  const lampWarmLayerEl = document.getElementById('lampWarmLayer');
  const lampAmberLayerEl = document.getElementById('lampAmberLayer');
  const lampGlowLayerEl = document.getElementById('lampGlowLayer');
  const roomWallSwitchEl = document.getElementById('roomWallSwitch');
  const roomWallSwitchImgEl = document.getElementById('roomWallSwitchImg');
  const roomLayerEl = document.getElementById('roomLayer');
  const heroLayerEl = document.getElementById('heroLayer');
  const motesLayerEl = document.getElementById('motesLayer');
  const choresLayerEl = document.getElementById('choresLayer');
  const dropsLayerEl = document.getElementById('dropsLayer');
  const catsLayerEl = document.getElementById('catsLayer');
  const plantersLayerEl = document.getElementById('plantersLayer');
  const fxLayerEl = document.getElementById('fxLayer');

  const levelPopoverBtn = document.getElementById('levelPopoverBtn');
  const levelPopoverEl = document.getElementById('levelPopover');
  const levelPopoverBodyEl = document.getElementById('levelPopoverBody');
  const urgentHudBtn = document.getElementById('urgentHudBtn');
  const urgentHudImgEl = document.getElementById('urgentHudImg');
  const urgentHudTimeEl = document.getElementById('urgentHudTime');
  const urgentHudDotEl = document.getElementById('urgentHudDot');
  const urgentPopoverEl = document.getElementById('urgentPopover');
  const urgentPopoverBodyEl = document.getElementById('urgentPopoverBody');
  const levelBadgeEl = document.getElementById('levelBadge');
  const xpFillEl = document.getElementById('xpFill');
  const xpTextEl = document.getElementById('xpText');
  const sunlightValEl = document.getElementById('sunlightVal');
  const sunlightRateEl = document.getElementById('sunlightRate');
  const coinsValEl = document.getElementById('coinsVal');
  const waterPillEl = document.getElementById('waterPill');
  const waterValEl = document.getElementById('waterVal');
  const waterSubEl = document.getElementById('waterSub');
  const boostLabelEl = document.getElementById('boostLabel');
  const boostTimerEl = document.getElementById('boostTimer');
  const breakPillEl = document.getElementById('breakPill');
  const breakLabelEl = document.getElementById('breakLabel');
  const breakSubEl = document.getElementById('breakSub');
  const basketCountBadgeEl = document.getElementById('basketCountBadge');
  const catsActiveBadgeEl = document.getElementById('catsActiveBadge');
  const chestsToolBtn = document.getElementById('chestsToolBtn');
  const chestsBadgeEl = document.getElementById('chestsBadge');
  const chestModalEl = document.getElementById('chestModal');
  const chestModalInnerEl = document.getElementById('chestModalInner');
  const quizModalEl = document.getElementById('quizModal');
  const quizModalInnerEl = document.getElementById('quizModalInner');
  const levelUpModalEl = document.getElementById('levelUpModal');
  const levelUpModalInnerEl = document.getElementById('levelUpModalInner');
  if (levelUpModalEl) {
    levelUpModalEl.addEventListener('click', (e) => {
      if (e.target === levelUpModalEl) closeLevelUpModal();
    });
  }
  const catTamedModalEl = document.getElementById('catTamedModal');
  const catTamedModalInnerEl = document.getElementById('catTamedModalInner');
  if (catTamedModalEl) {
    catTamedModalEl.addEventListener('click', (e) => {
      if (e.target === catTamedModalEl) closeCatTamedModal();
    });
  }
  const cafeBoardModalEl = document.getElementById('cafeBoardModal');
  const cafeBoardModalBodyEl = document.getElementById('cafeBoardModalBody');
  const cafeBoardModalTitleEl = document.getElementById('cafeBoardModalTitle');
  const cafeBoardModalSubEl = document.getElementById('cafeBoardModalSub');
  const closeCafeBoardModalBtn = document.getElementById('closeCafeBoardModalBtn');
  if (closeCafeBoardModalBtn) closeCafeBoardModalBtn.addEventListener('click', () => closeCafeBoardModal());
  if (cafeBoardModalEl) {
    cafeBoardModalEl.addEventListener('click', (e) => {
      if (e.target === cafeBoardModalEl) closeCafeBoardModal();
    });
  }
  const cookingModalEl = document.getElementById('cookingModal');
  const cookingStationBadgeEl = document.getElementById('cookingStationBadge');
  const cookingModalTitleEl = document.getElementById('cookingModalTitle');
  const cookingModalBodyEl = document.getElementById('cookingModalBody');
  const closeCookingModalBtn = document.getElementById('closeCookingModalBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const streakPopoverBtn = document.getElementById('streakPopoverBtn');
  const streakHudIconEl = document.getElementById('streakHudIcon');
  const streakHudCountEl = document.getElementById('streakHudCount');
  const streakPopoverEl = document.getElementById('streakPopover');
  const streakPopoverBodyEl = document.getElementById('streakPopoverBody');
  const dustOverlayEl = document.getElementById('dustOverlay');
  const dustStatusPillEl = document.getElementById('dustStatusPill');
  const lightPopoverBtn = document.getElementById('lightPopoverBtn');
  const lightPopoverEl = document.getElementById('lightPopover');
  const lightPopoverBodyEl = document.getElementById('lightPopoverBody');
  const musicPopoverBtn = document.getElementById('musicPopoverBtn');
  const musicPopoverEl = document.getElementById('musicPopover');
  const musicPopoverTitleEl = document.getElementById('musicPopoverTitle');
  const musicMasterLabelEl = document.getElementById('musicMasterLabel');
  const ambientVolLabelEl = document.getElementById('ambientVolLabel');
  const melodyVolLabelEl = document.getElementById('melodyVolLabel');
  const musicRoomDescEl = document.getElementById('musicRoomDesc');
  const toggleMusicBtn = document.getElementById('toggleMusicBtn');
  const toggleSfxBtn = document.getElementById('toggleSfxBtn');
  const gardenVolSlider = document.getElementById('gardenVolSlider');
  const gardenVolPctEl = document.getElementById('gardenVolPct');
  const pianoVolSlider = document.getElementById('pianoVolSlider');
  const pianoVolPctEl = document.getElementById('pianoVolPct');
  const installPwaBtn = document.getElementById('installPwaBtn');

  const sideDrawerEl = document.getElementById('sideDrawer');
  const drawerTitleEl = document.getElementById('drawerTitle');
  const drawerBodyEl = document.getElementById('drawerBody');
  const previewBannerEl = document.getElementById('previewBanner');
  const previewBannerTextEl = document.getElementById('previewBannerText');
  const exitPreviewBtn = document.getElementById('exitPreviewBtn');
  const cafeVisitorBannerEl = document.getElementById('cafeVisitorBanner');
  const cafeBannerAvatarEl = document.getElementById('cafeBannerAvatar');
  const cafeBannerTextEl = document.getElementById('cafeBannerText');
  const cafeVisitorDotEl = document.getElementById('cafeVisitorDot');
  const potPopoverEl = document.getElementById('potPopover');
  const popoverListEl = document.getElementById('popoverList');

  const studyModalEl = document.getElementById('studyModal');
  const studyPhotoPanelEl = document.getElementById('studyPhotoPanel');
  const studyChatPanelEl = document.getElementById('studyChatPanel');
  const studyAgentPanelEl = document.getElementById('studyAgentPanel');
  const studyChatInputEl = document.getElementById('studyChatInput');
  const studyChatCharCountEl = document.getElementById('studyChatCharCount');
  const clearChatInputBtn = document.getElementById('clearChatInputBtn');
  const agentClaimsListEl = document.getElementById('agentClaimsList');
  const refreshAgentClaimsBtn = document.getElementById('refreshAgentClaimsBtn');
  const agentCodeInputEl = document.getElementById('agentCodeInput');
  const claimAgentCodeBtn = document.getElementById('claimAgentCodeBtn');
  const agentClaimBadgeEl = document.getElementById('agentClaimBadge');
  const agentTabBadgeEl = document.getElementById('agentTabBadge');
  const studyOptionsRowEl = document.getElementById('studyOptionsRow');
  const studyDropzoneEl = document.getElementById('studyDropzone');
  const studyFileInput = document.getElementById('studyFileInput');
  const dropzoneEmptyEl = document.getElementById('dropzoneEmpty');
  const dropzonePreviewEl = document.getElementById('dropzonePreview');
  const studyPreviewImg = document.getElementById('studyPreviewImg');
  const bugHunterCheck = document.getElementById('bugHunterCheck');
  const verifyModeTagEl = document.getElementById('verifyModeTag');
  const studyStatusEl = document.getElementById('studyStatus');
  const submitStudyBtn = document.getElementById('submitStudyBtn');

  const settingsModalEl = document.getElementById('settingsModal');
  const geminiKeyInput = document.getElementById('geminiKeyInput');
  const toastStackEl = document.getElementById('toastStack');
  const deviceModeBtn = document.getElementById('deviceModeBtn');
  const deviceModeIconEl = document.getElementById('deviceModeIcon');
  const deviceModeShortEl = document.getElementById('deviceModeShort');
  const deviceModePopoverEl = document.getElementById('deviceModePopover');
  const closeDeviceModePopoverBtn = document.getElementById('closeDeviceModePopoverBtn');
  const deviceAutoResetBtn = document.getElementById('deviceAutoResetBtn');
  const phonePanHintEl = document.getElementById('phonePanHint');

  // ===== Device / Screen Mode (PC / iPad / Phone — stored locally per device) =====
  const DEVICE_MODE_STORAGE = 'sungreenhouse_device_mode_v1';
  const DEVICE_MODE_META = {
    desktop: {
      short: 'ПК',
      label: 'Компьютер',
      svg: '<svg class="device-svg" viewBox="0 0 24 24" fill="none"><rect x="2.5" y="4" width="19" height="13" rx="2" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 20h7M12 17v3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
    },
    ipad: {
      short: 'iPad',
      label: 'iPad / Планшет',
      svg: '<svg class="device-svg" viewBox="0 0 24 24" fill="none"><rect x="4" y="2.8" width="16" height="18.4" rx="2.2" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="18.4" r="1" fill="currentColor"/></svg>'
    },
    phone: {
      short: 'Тел',
      label: 'Телефон',
      svg: '<svg class="device-svg" viewBox="0 0 24 24" fill="none"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2" stroke="currentColor" stroke-width="1.9"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
    }
  };
  let deviceMode = 'desktop';
  let deviceModeIsManual = false;
  let phonePanHintShown = false;
  let phonePanHintTimer = null;

  function detectAutoDeviceMode() {
    const w = window.innerWidth || document.documentElement.clientWidth || 1280;
    const h = window.innerHeight || document.documentElement.clientHeight || 800;
    const minSide = Math.min(w, h);
    const ua = navigator.userAgent || '';
    const isIpad = /iPad/i.test(ua) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
    const isPhoneUa = /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua);
    if (isPhoneUa || minSide <= 540 || w <= 640) return 'phone';
    if (isIpad || ((navigator.maxTouchPoints || 0) > 1 && w <= 1366) || w <= 1180) return 'ipad';
    return 'desktop';
  }

  function showPhonePanHintOnce() {
    if (phonePanHintShown || !phonePanHintEl) return;
    phonePanHintShown = true;
    phonePanHintEl.hidden = false;
    phonePanHintEl.classList.add('visible');
    if (phonePanHintTimer) clearTimeout(phonePanHintTimer);
    phonePanHintTimer = setTimeout(() => {
      phonePanHintEl.classList.remove('visible');
      setTimeout(() => { phonePanHintEl.hidden = true; }, 350);
    }, 3200);
  }

  function syncDeviceModeButtons() {
    const meta = DEVICE_MODE_META[deviceMode] || DEVICE_MODE_META.desktop;
    if (deviceModeIconEl) deviceModeIconEl.innerHTML = meta.svg;
    if (deviceModeShortEl) deviceModeShortEl.textContent = meta.short;
    if (deviceModeBtn) {
      deviceModeBtn.title = `Режим экрана: ${meta.label} (нажми, чтобы переключить)`;
      deviceModeBtn.dataset.mode = deviceMode;
    }
    document.querySelectorAll('[data-device-choice]').forEach((btn) => {
      const isAct = btn.getAttribute('data-device-choice') === deviceMode;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    if (deviceAutoResetBtn) {
      deviceAutoResetBtn.classList.toggle('is-auto', !deviceModeIsManual);
      deviceAutoResetBtn.textContent = deviceModeIsManual
        ? 'Вернуть автоопределение экрана'
        : 'Автоопределение активно';
    }
  }

  function applyDeviceMode(mode, { persist = false, silent = false } = {}) {
    let resolved = mode;
    if (mode === 'auto' || !DEVICE_MODE_META[mode]) {
      if (persist) {
        try { localStorage.removeItem(DEVICE_MODE_STORAGE); } catch {}
      }
      deviceModeIsManual = false;
      resolved = detectAutoDeviceMode();
    } else {
      deviceModeIsManual = persist || Boolean(localStorage.getItem(DEVICE_MODE_STORAGE));
      if (persist) {
        try { localStorage.setItem(DEVICE_MODE_STORAGE, mode); } catch {}
      }
    }
    deviceMode = resolved;
    const modes = ['desktop', 'ipad', 'phone'];
    modes.forEach((m) => {
      document.body.classList.toggle(`device-${m}`, m === deviceMode);
      if (appEl) appEl.classList.toggle(`device-${m}`, m === deviceMode);
    });
    document.body.dataset.device = deviceMode;
    if (appEl) appEl.dataset.device = deviceMode;

    syncDeviceModeButtons();
    syncStageRect(true);
    closePotPopover();

    if (!silent) {
      const msgMap = {
        desktop: 'Режим «Компьютер» — полный экран 16:9',
        ipad: 'Режим «iPad» — крупные кнопки под палец',
        phone: 'Режим «Телефон» — компактное меню и свайп комнаты'
      };
      showToast(msgMap[deviceMode] || 'Режим экрана обновлён');
    }
  }

  function initDeviceMode() {
    let saved = null;
    try { saved = localStorage.getItem(DEVICE_MODE_STORAGE); } catch {}
    if (saved && DEVICE_MODE_META[saved]) {
      deviceModeIsManual = true;
      applyDeviceMode(saved, { persist: false, silent: true });
    } else {
      deviceModeIsManual = false;
      applyDeviceMode('auto', { persist: false, silent: true });
    }

    if (viewportEl && !viewportEl.dataset.panBound) {
      viewportEl.dataset.panBound = '1';
      let panActive = false;
      let panStartX = 0;
      let panStartScroll = 0;
      viewportEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        if (!viewportEl.classList.contains('pan-x-enabled')) return;
        if (appEl && appEl.classList.contains('layout-editing')) return;
        if (e.target.closest('button, a, input, [data-edit-key]')) return;
        panActive = true;
        panStartX = e.clientX;
        panStartScroll = viewportEl.scrollLeft;
        viewportEl.classList.add('is-panning');
      });
      window.addEventListener('pointermove', (e) => {
        if (!panActive) return;
        viewportEl.scrollLeft = panStartScroll - (e.clientX - panStartX);
      });
      window.addEventListener('pointerup', () => {
        if (!panActive) return;
        panActive = false;
        viewportEl.classList.remove('is-panning');
      });
    }
  }

  // ===== Keep 16:9 Scene Coordinates Locked to Background Cover (or Full-Room Contain / Mobile Pan) =====
  function syncStageRect(centerPan = false) {
    const vw = viewportEl.clientWidth;
    const vh = viewportEl.clientHeight;
    const imgRatio = 16 / 9;
    const isPortrait = vh > vw;
    let w, h, left, top;
    let enablePanX = false;

    if (deviceMode === 'phone') {
      if (isPortrait) {
        const isLayoutOpen = isArranging();
        const topSafe = 94;
        const botSafe = isLayoutOpen ? Math.round(vh * 0.42) + 8 : 114;
        const availH = Math.max(220, vh - topSafe - botSafe);
        h = availH;
        w = Math.max(vw, Math.round(h * imgRatio));
        top = topSafe;
        left = w <= vw ? Math.round((vw - w) * 0.5) : 0;
        enablePanX = w > vw + 6;
      } else {
        const isSideOpen = (isArranging() || isShopPreviewActive() || Boolean(catwearPreview)) && vw >= 620;
        const drawerReserve = isSideOpen ? Math.min(280, Math.round(vw * 0.36)) : 0;
        const topSafe = 46;
        const botSafe = 54;
        const availW = Math.max(240, vw - drawerReserve - 8);
        const availH = Math.max(160, vh - topSafe - botSafe);
        if (availW / availH > imgRatio) {
          h = availH;
          w = h * imgRatio;
        } else {
          w = availW;
          h = w / imgRatio;
        }
        left = 4 + (availW - w) * 0.5;
        top = topSafe + (availH - h) * 0.5;
      }
    } else if (deviceMode === 'ipad') {
      if (isPortrait && vw < 900) {
        const isLayoutOpen = isArranging();
        const topSafe = 82;
        const botSafe = isLayoutOpen ? Math.round(vh * 0.38) + 8 : 92;
        const availH = Math.max(280, vh - topSafe - botSafe);
        h = Math.min(availH, Math.round(vw * 0.88));
        w = Math.max(vw, Math.round(h * imgRatio));
        top = topSafe + Math.round((availH - h) * 0.5);
        left = w <= vw ? Math.round((vw - w) * 0.5) : 0;
        enablePanX = w > vw + 6;
      } else {
        const isSideOpen = (isArranging() || isShopPreviewActive() || Boolean(catwearPreview)) && vw >= 760;
        const drawerReserve = isSideOpen ? 332 : 0;
        const padX = 12;
        const topSafe = 68;
        const botSafe = 74;
        const availW = Math.max(300, vw - drawerReserve - padX * 2);
        const availH = Math.max(220, vh - topSafe - botSafe);
        if (availW / availH > imgRatio) {
          h = availH;
          w = h * imgRatio;
        } else {
          w = availW;
          h = w / imgRatio;
        }
        left = padX + (availW - w) * 0.5;
        top = topSafe + (availH - h) * 0.5;
      }
    } else if ((isArranging() || isShopPreviewActive() || Boolean(catwearPreview)) && vw >= 860) {
      const drawerReserve = 392;
      const padX = 18;
      const topSafe = 78;
      const botSafe = 82;
      const availW = Math.max(320, vw - drawerReserve - padX * 2);
      const availH = Math.max(200, vh - topSafe - botSafe);
      if (availW / availH > imgRatio) {
        h = availH;
        w = h * imgRatio;
      } else {
        w = availW;
        h = w / imgRatio;
      }
      left = padX + (availW - w) * 0.5;
      top = topSafe + (availH - h) * 0.5;
    } else {
      const viewRatio = vw / Math.max(1, vh);
      if (viewRatio >= imgRatio) {
        h = vh;
        w = h * imgRatio;
      } else {
        w = vw;
        h = w / imgRatio;
      }
      left = (vw - w) * 0.5;
      top = (vh - h) * 0.5;
    }

    viewportEl.classList.toggle('pan-x-enabled', enablePanX);
    sceneStageEl.style.width = `${Math.round(w)}px`;
    sceneStageEl.style.height = `${Math.round(h)}px`;
    sceneStageEl.style.left = `${Math.round(left)}px`;
    sceneStageEl.style.top = `${Math.round(top)}px`;

    if (enablePanX) {
      if (centerPan) {
        requestAnimationFrame(() => {
          viewportEl.scrollLeft = Math.max(0, Math.round((w - vw) * 0.5));
        });
      }
      if (deviceMode === 'phone') showPhonePanHintOnce();
    } else if (viewportEl.scrollLeft !== 0) {
      viewportEl.scrollLeft = 0;
    }
  }

  // ===== Ambient Sunlit Dust Motes (abundant, dainty, luminous golden specks) =====
  function initMotes() {
    motesLayerEl.innerHTML = '';
    for (let i = 0; i < 48; i++) {
      const m = document.createElement('div');
      const isSpark = i % 3 === 0;
      m.className = isSpark ? 'mote spark' : 'mote';
      const size = isSpark ? (3.0 + Math.random() * 1.6) : (3.6 + Math.random() * 1.8);
      m.style.width = `${size.toFixed(1)}px`;
      m.style.height = `${size.toFixed(1)}px`;
      m.style.left = `${3 + Math.random() * 94}%`;
      m.style.top = `${6 + Math.random() * 88}%`;
      m.style.setProperty('--mote-alpha', (0.82 + Math.random() * 0.18).toFixed(2));
      m.style.animationDuration = `${6.5 + Math.random() * 9.5}s`;
      m.style.animationDelay = `${-Math.random() * 16}s`;
      motesLayerEl.appendChild(m);
    }
  }

  // Collectible sunlight (+2 ☀️) or coin (+4 🪙) drop ONLY during active Pomodoro break
  function spawnBreakDrop(forceType = null) {
    if (!isBreakActive()) return;
    if ((state.breakDropsLeft || 0) <= 0) return;
    if (dropsLayerEl.childElementCount >= 3) return;

    state.breakDropsLeft -= 1;
    const isCoin = forceType ? forceType === 'coin' : Math.random() < 0.52;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isCoin ? 'sun-drop coin-drop' : 'sun-drop';
    btn.title = isCoin ? 'Поймать монетки перерыва (+4 🪙)' : 'Поймать капельку света (+2 ☀️)';
    const leftPct = 18 + Math.random() * 64;
    const topPct = 14 + Math.random() * 20;
    btn.style.left = `${leftPct}%`;
    btn.style.top = `${topPct}%`;
    btn.innerHTML = isCoin
      ? '<span class="coin-drop-glyph">🪙</span>'
      : '<img src="./assets/sunlight-icon.png?v=198" alt="Солнечный свет" draggable="false" />';

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isCoin) {
        state.coins += 4;
        addEarnedCoinsStat(4);
        SFX.coin();
        spawnFx(leftPct, topPct + 8, '+4 🪙 · +2 XP');
      } else {
        state.sunlight += 2;
        SFX.coin();
        spawnFx(leftPct, topPct + 8, '+2 ☀️ · +2 XP');
      }
      addXp(2);
      btn.remove();
      renderHud();
      saveState();
    });
    btn.addEventListener('animationend', () => btn.remove());
    dropsLayerEl.appendChild(btn);
  }

  function renderBreakChores() {
    if (!choresLayerEl) return;
    choresLayerEl.innerHTML = '';
    if (!isBreakActive() || !Array.isArray(state.breakChores) || state.breakChores.length === 0) return;

    state.breakChores.forEach((choreId) => {
      const chore = BREAK_CHORES[choreId];
      if (!chore) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chore-btn';
      btn.style.left = chore.left;
      btn.style.top = chore.top;
      btn.textContent = chore.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.breakChores = state.breakChores.filter((id) => id !== choreId);
        if (chore.rewardType === 'sun') {
          state.sunlight += chore.amount;
          SFX.sunburst();
          spawnFx(parseFloat(chore.left), parseFloat(chore.top), `+${chore.amount} ☀️ · +${chore.xp} XP`);
        } else {
          state.coins += chore.amount;
          addEarnedCoinsStat(chore.amount);
          SFX.coin();
          spawnFx(parseFloat(chore.left), parseFloat(chore.top), `+${chore.amount} 🪙 · +${chore.xp} XP`);
        }
        addXp(chore.xp);
        showToast(chore.toast);
        renderBreakChores();
        renderHud();
        saveState();
      });
      choresLayerEl.appendChild(btn);
    });
  }

  function renderLevelPopover() {
    if (!levelPopoverBodyEl) return;
    const curLvl = state.level;
    const needXp = xpForLevel(curLvl);
    const curXp = Math.floor(state.xp);
    const leftXp = Math.max(0, needXp - curXp);
    const pct = Math.min(100, Math.round((curXp / needXp) * 100));
    const perks = getLevelPerks(curLvl);

    const activePerksList = [];
    if (perks.growthBonus > 0) activePerksList.push(`🌱 Рост растений +${Math.round(perks.growthBonus * 100)}%`);
    if (perks.coinBonus > 0) activePerksList.push(`🪙 Монеты +${Math.round(perks.coinBonus * 100)}%`);
    if (perks.studySunBonus > 0) activePerksList.push(`☀️ Свет за учёбу +${Math.round(perks.studySunBonus * 100)}%`);
    if (perks.extraBreakWaters > 0) activePerksList.push(`💧 +${perks.extraBreakWaters} полив в лейку`);
    if (perks.critBonus > 0) activePerksList.push(`🌟 Шанс крита +${Math.round(perks.critBonus * 100)}%`);

    let html = `
      <div class="level-summary-box">
        <div class="level-summary-top">
          <strong>Уровень ${curLvl} · ${getLevelTitle(curLvl)}</strong>
          <span>${curXp} / ${needXp} XP</span>
        </div>
        <div class="level-xp-bar-lg">
          <div class="level-xp-fill-lg" style="width:${pct}%"></div>
        </div>
        <div class="level-summary-sub">До Уровня ${curLvl + 1} осталось <strong>${leftXp} XP</strong> (XP дают за задачи, урожай, котов и дела в перерыве)</div>
      </div>
    `;

    if (activePerksList.length > 0) {
      html += `<div class="level-perks-active">Твои активные бонусы: ${activePerksList.join(' · ')}</div>`;
    }

    // v150: Show ONLY the next level reward cleanly (compact & readable!)
    const nextLvl = curLvl + 1;
    const r = getLevelReward(nextLvl);
    const chestDef = CHESTS[r.chest] || CHESTS.dish;
    html += `
      <div class="level-reward-card next-up">
        <div class="level-reward-head">
          <strong>🎁 Следующий · Уровень ${nextLvl} (${r.title})</strong>
          <span class="level-reward-pill">ещё ${leftXp} XP</span>
        </div>
        <div class="level-reward-loot">🎁 ${chestDef.name} (${chestDef.rarityLabel})</div>
        <div class="level-reward-perk">${r.perk}</div>
      </div>
    `;

    levelPopoverBodyEl.innerHTML = html;
  }

  function spawnFx(leftPct, topPct, text) {
    const el = document.createElement('div');
    el.className = 'fx-float';
    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;
    el.textContent = text;
    fxLayerEl.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastStackEl.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s ease';
      setTimeout(() => el.remove(), 320);
    }, 3400);
  }

  // ===== Render HUD =====
  function renderHud() {
    const now = Date.now();
    const boostOn = isSunboostActive(now);
    appEl.classList.toggle('sunboost-active', boostOn);

    levelBadgeEl.textContent = `${document.body.classList.contains('device-phone') ? 'Ур.' : 'Уровень'} ${state.level}`;
    const needXp = xpForLevel(state.level);
    const curXp = Math.floor(state.xp);
    const xpPct = Math.min(100, Math.round((curXp / needXp) * 100));
    xpFillEl.style.width = `${xpPct}%`;
    if (xpTextEl) xpTextEl.textContent = `${curXp}/${needXp}`;
    if (levelPopoverEl && !levelPopoverEl.hidden) renderLevelPopover();

    sunlightValEl.textContent = Math.floor(state.sunlight);
    sunlightRateEl.textContent = boostOn ? 'рост ×2 активен' : 'только за учёбу';
    coinsValEl.textContent = Math.floor(state.coins);

    const watersLeft = Math.max(0, Math.floor(state.breakWatersLeft || 0));
    const waterPct = 8 + getWateringCanBonus();
    if (waterValEl) waterValEl.textContent = watersLeft;
    if (waterSubEl) waterSubEl.textContent = watersLeft > 0 ? `лейка · +${waterPct}%` : 'лейка пуста';
    if (waterPillEl) waterPillEl.classList.toggle('has-water', watersLeft > 0);

    const quizBuffOn = (state.quizCoinBuffUntil || 0) > now && (state.quizCoinBuffPct || 0) > 0;
    const quizPctLabel = Math.round((state.quizCoinBuffPct || 0) * 100);
    const coinBuffShort = quizPctLabel >= 100 ? 'Монеты x2' : `Монеты +${quizPctLabel}%`;
    if (boostOn) {
      boostLabelEl.textContent = quizBuffOn ? `Рост x2 · ${coinBuffShort}` : 'Рост x2';
      boostTimerEl.textContent = quizBuffOn
        ? `${formatDuration(state.boostUntil - now)} · ${formatDuration(state.quizCoinBuffUntil - now)}`
        : `ещё ${formatDuration(state.boostUntil - now)}`;
    } else if (quizBuffOn) {
      boostLabelEl.textContent = `Бонус ${coinBuffShort}`;
      boostTimerEl.textContent = `ещё ${formatDuration(state.quizCoinBuffUntil - now)}`;
    } else {
      boostLabelEl.textContent = 'Рост x1 · Монеты x1';
      boostTimerEl.textContent = 'учёба -> x2';
    }

    if (breakPillEl) {
      breakPillEl.hidden = true;
    }

    const totalCrops = Object.values(state.basket || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    const totalDishes = Object.values(state.dishes || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    const totalBouquets = Object.values(state.bouquets || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    const totalTreats = Object.values(state.holidayTreats || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    if (basketCountBadgeEl) basketCountBadgeEl.textContent = totalCrops + totalDishes + totalBouquets + totalTreats;

    const unlockedCatIds = Object.keys(CATS).filter((id) => isCatUnlocked(id));
    const activeCats = unlockedCatIds.filter((id) => isCatPresent(id, now)).length;
    const currentRoomId = state.currentZone || 'greenhouse';
    const roomCatsCount = unlockedCatIds.filter((id) => isCatPresent(id, now) && getCatRoom(id) === currentRoomId).length;
    catsActiveBadgeEl.innerHTML = `<img class="badge-paw" src="./assets/ui/ico-paw.png?v=163" alt="" draggable="false" />${activeCats}`;
    catsActiveBadgeEl.title = `Котиков сейчас в гостях: ${activeCats} из ${unlockedCatIds.length}`;

    const chestNotif = getTotalChestNotifications();
    if (chestsBadgeEl) {
      chestsBadgeEl.hidden = chestNotif <= 0;
      chestsBadgeEl.textContent = String(chestNotif);
    }
    if (chestsToolBtn) {
      chestsToolBtn.classList.toggle('has-reward', chestNotif > 0);
    }

    const anyAudioOn = Boolean(state.musicOn || state.soundOn);
    const soundIconKey = anyAudioOn ? 'sound-on' : 'sound-off';
    if (soundToggleBtn && soundToggleBtn.dataset.icoKey !== soundIconKey) {
      soundToggleBtn.dataset.icoKey = soundIconKey;
      soundToggleBtn.innerHTML = `<img class="ui-ico ui-ico-hud" src="./assets/ui/ico-${soundIconKey}.png?v=162" alt="Звук" draggable="false" />`;
    }
    if (lightPopoverBtn) {
      const curZone = getPreviewRoom();
      const eff = resolveGlobalLight(getEffectiveLightKey(curZone));
      const baseGl = resolveGlobalLight(getGlobalLightKey());
      const zName = ZONES[curZone]?.name || 'Оранжерея';
      const lightIconKey = (eff.key.includes('starry') || eff.key.includes('midnight'))
        ? 'light'
        : (eff.key.includes('winter') ? 'snowflake' : (eff.key.includes('storm') ? 'cloud' : 'sun'));
      if (lightPopoverBtn.dataset.icoKey !== lightIconKey) {
        lightPopoverBtn.dataset.icoKey = lightIconKey;
        lightPopoverBtn.innerHTML = `<img class="ui-ico ui-ico-hud" src="./assets/ui/ico-${lightIconKey}.png?v=162" alt="Свет" draggable="false" />`;
      }
      lightPopoverBtn.title = eff.isBase
        ? `Время суток во всех комнатах: ${eff.name} (нажми, чтобы переключить)`
        : `Свет в комнате «${zName}»: ${eff.name} · общее время суток: ${baseGl.name}`;
      lightPopoverBtn.classList.toggle('custom-light', eff.key !== 'home:morning');
      syncHudSeasonBadge(curZone, eff);
    }
    if (streakPopoverBtn && streakHudIconEl && streakHudCountEl) {
      const vac = getActiveVacation(now);
      const frz = isFreezeActive(now);
      const stDays = state.streak?.days || 0;
      const doneToday = Boolean(state.streak?.lastStudyDay && state.streak.lastStudyDay >= getStudyDayKey(now));
      const streakIconKey = (vac || frz) ? 'snowflake' : 'streak';
      if (streakHudIconEl.dataset.icoKey !== streakIconKey) {
        streakHudIconEl.dataset.icoKey = streakIconKey;
        streakHudIconEl.innerHTML = `<img class="ui-ico ui-ico-hud" src="./assets/ui/ico-${streakIconKey}.png?v=162" alt="" draggable="false" />`;
      }
      streakHudCountEl.textContent = vac ? 'отпуск' : (frz ? formatCountdownShort(state.freezeUntil - now) : `${stDays}`);
      streakPopoverBtn.classList.toggle('streak-lit', doneToday && !vac && !frz);
      streakPopoverBtn.classList.toggle('streak-frozen', Boolean(frz || vac));
      streakPopoverBtn.classList.toggle('streak-dusty', Boolean(state.windowsDusty && !frz && !vac));
      streakPopoverBtn.title = vac
        ? `${vac.label} (${vac.start}..${vac.end}) — всё под защитой!`
        : frz
          ? `Заморозка активна ещё ${formatCountdownShort(state.freezeUntil - now)} · Серия: ${stDays} дн.`
          : `Серия учёбы: ${stDays} дн. · Нажми, чтобы увидеть заказ дня, заморозку и каникулы`;
      if (streakPopoverEl && !streakPopoverEl.hidden) renderStreakPopover();
    }
    refreshHudTaskBoard(now);
    renderUrgentHud(now);
    if (sceneStageEl) {
      sceneStageEl.classList.toggle('windows-dusty', Boolean(state.windowsDusty));
    }
    if (dustOverlayEl) dustOverlayEl.hidden = !state.windowsDusty;
    if (dustStatusPillEl) dustStatusPillEl.hidden = !state.windowsDusty;
    renderCafeVisitorBanner();
    if (musicPopoverBtn) {
      musicPopoverBtn.classList.toggle('playing', Boolean(state.musicOn));
    }
    if (window.ConservatoryMusic) {
      window.ConservatoryMusic.setSunBoost(boostOn);
      if (typeof window.ConservatoryMusic.setCatsState === 'function') {
        window.ConservatoryMusic.setCatsState(roomCatsCount, activeCats);
      } else {
        window.ConservatoryMusic.setActiveCatsCount(activeCats);
      }
    }
  }

  // ===== 5-Room Shop Live Try-On Preview Engine (View-Only Lock Mode) =====
  function isShopPreviewActive() {
    return Boolean(shopPreview && shopPreview.active);
  }

  function getPreviewRoom() {
    return isShopPreviewActive() ? (shopPreview.room || 'greenhouse') : state.currentZone;
  }

  function getEffectiveDecor() {
    const base = state.decor || {};
    if (!isShopPreviewActive() || shopPreview.room !== 'greenhouse') return base;
    const p = shopPreview;
    const props = new Set(Array.isArray(base.activeProps) ? base.activeProps : []);
    (p.propsAdd || []).forEach((id) => props.add(id));
    (p.propsRemove || []).forEach((id) => props.delete(id));
    return {
      ...base,
      wallTheme: p.wallTheme ?? base.wallTheme,
      outdoorDecor: p.outdoorDecor ?? base.outdoorDecor,
      tableStyle: p.tableStyle ?? base.tableStyle,
      potStyle: p.potStyle ?? base.potStyle,
      wateringCanSkin: p.wateringCanSkin ?? base.wateringCanSkin,
      activeProps: Array.from(props)
    };
  }

  function getEffectiveRoomDecor(roomId) {
    if (roomId === 'home') {
      const baseProps = new Set(Array.isArray(state.roomDecor?.home?.activeProps) ? state.roomDecor.home.activeProps : []);
      let mood = state.home?.mood || 'morning';
      let outfit = state.home?.outfit || 'cozy';
      let hairstyle = state.home?.hairstyle || 'waves';
      if (isShopPreviewActive() && shopPreview.room === 'home') {
        if (shopPreview.roomTheme !== undefined) mood = shopPreview.roomTheme;
        if (shopPreview.homeOutfit !== undefined) outfit = shopPreview.homeOutfit;
        if (shopPreview.homeHairstyle !== undefined) hairstyle = shopPreview.homeHairstyle;
        (shopPreview.propsAdd || []).forEach((id) => baseProps.add(id));
        (shopPreview.propsRemove || []).forEach((id) => baseProps.delete(id));
      }
      return { theme: mood, outfit, hairstyle, activeProps: Array.from(baseProps) };
    }
    const base = state.roomDecor?.[roomId] || { theme: 'default', style: '', activeProps: [] };
    if (!isShopPreviewActive() || shopPreview.room !== roomId) return base;
    const props = new Set(Array.isArray(base.activeProps) ? base.activeProps : []);
    (shopPreview.propsAdd || []).forEach((id) => props.add(id));
    (shopPreview.propsRemove || []).forEach((id) => props.delete(id));
    return {
      ...base,
      theme: shopPreview.roomTheme ?? base.theme,
      style: shopPreview.roomStyle ?? base.style,
      activeProps: Array.from(props)
    };
  }

  function hasAnyPreviewOverrides(p) {
    if (!p) return false;
    return Boolean(
      p.wallTheme !== undefined ||
      p.outdoorDecor !== undefined ||
      p.tableStyle !== undefined ||
      p.potStyle !== undefined ||
      p.wateringCanSkin !== undefined ||
      p.roomTheme !== undefined ||
      p.roomStyle !== undefined ||
      p.roomBg !== undefined ||
      p.homeOutfit !== undefined ||
      p.homeHairstyle !== undefined ||
      (p.propsAdd && p.propsAdd.length > 0) ||
      (p.propsRemove && p.propsRemove.length > 0)
    );
  }

  function getEffectiveHeroLook() {
    let outfit = state.home?.outfit || 'cozy';
    let hairstyle = state.home?.hairstyle || 'waves';
    if (isShopPreviewActive()) {
      if (shopPreview.homeOutfit !== undefined) outfit = shopPreview.homeOutfit;
      if (shopPreview.homeHairstyle !== undefined) hairstyle = shopPreview.homeHairstyle;
    }
    return { outfit, hairstyle };
  }

  function renderUrgentHud(now = Date.now()) {
    if (!urgentHudBtn) return;
    const uo = ensureUrgentOrder(now);
    const active = Boolean(uo && uo.kind === 'dish' && !uo.completed && !uo.expired && !isNightShiftMode());
    if (!active) {
      urgentHudBtn.hidden = true;
      if (urgentPopoverEl && !urgentPopoverEl.hidden) urgentPopoverEl.hidden = true;
      return;
    }
    const uInfo = getOrderItemInfo('dish', uo.itemId);
    const uGuest = CAFE_GUESTS[uo.guestId] || CAFE_GUESTS.student;
    if (!uInfo) {
      urgentHudBtn.hidden = true;
      return;
    }
    const uRem = Math.max(0, (uo.expiresAt || now) - now);
    const ready = uInfo.have > 0;
    urgentHudBtn.hidden = false;
    urgentHudBtn.classList.toggle('ready-urgent', ready);
    if (urgentHudImgEl) {
      urgentHudImgEl.src = uInfo.img;
      urgentHudImgEl.alt = uInfo.name;
    }
    if (urgentHudTimeEl) {
      urgentHudTimeEl.textContent = ready ? 'Готов!' : (isTimeProtected(now) ? '🧊' : formatCountdownShort(uRem));
    }
    if (urgentHudDotEl) urgentHudDotEl.hidden = !ready;
    urgentHudBtn.title = `⚡ Заказ дня: ${uGuest.name} ждёт «${uInfo.name}» (×2 🪙 + 🎁) · ${isTimeProtected(now) ? 'на паузе' : `осталось ${formatCountdownShort(uRem)}`}`;
    if (urgentPopoverEl && !urgentPopoverEl.hidden) renderUrgentPopover(now);
  }

  function renderUrgentPopover(now = Date.now()) {
    if (!urgentPopoverBodyEl) return;
    const uo = ensureUrgentOrder(now);
    if (!uo || uo.kind !== 'dish' || uo.completed || uo.expired) {
      urgentPopoverBodyEl.innerHTML = '<div class="streak-card streak-card-done"><div class="streak-card-title">⚡ Заказ дня завершён</div><div class="streak-card-sub">Новый срочный заказ появится завтра!</div></div>';
      return;
    }
    const uInfo = getOrderItemInfo('dish', uo.itemId);
    const uGuest = CAFE_GUESTS[uo.guestId] || CAFE_GUESTS.student;
    if (!uInfo) return;
    const uRem = Math.max(0, (uo.expiresAt || now) - now);
    const ready = uInfo.have > 0;
    urgentPopoverBodyEl.innerHTML = `
      <div class="urgent-pop-card${ready ? ' ready-urgent' : ''}">
        <img class="urgent-pop-img" src="${uInfo.img}" alt="${uInfo.name}" />
        <div class="urgent-pop-info">
          <div class="urgent-pop-name">${uInfo.name}</div>
          <div class="urgent-pop-sub">Заказал(а): <strong>${uGuest.name}</strong> · готово: ${uInfo.have}</div>
          <div class="urgent-pop-reward">Награда: <strong>×2 🪙 + 🎁 ${CHESTS[peekNextRotatingChest(0)]?.name || 'Сундук'}</strong></div>
          <div class="urgent-pop-timer">${isTimeProtected(now) ? '🧊 На паузе (заморозка / каникулы)' : `⏳ Осталось: ${formatCountdownShort(uRem)}`}</div>
        </div>
      </div>
      <div class="urgent-pop-actions">
        <button type="button" class="btn-soft small ${ready ? 'chest-open-btn' : ''}" id="urgentPopActionBtn">
          ${ready ? '⚡ Отдать заказ сейчас!' : '🍲 Приготовить на Кухне'}
        </button>
      </div>
    `;
    const actBtn = document.getElementById('urgentPopActionBtn');
    if (actBtn) {
      actBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (urgentPopoverEl) urgentPopoverEl.hidden = true;
        if (ready) fulfillUrgentOrder();
        else { switchZone('kitchen'); openDrawer('kitchen'); }
      });
    }
  }

  function renderHeroAvatar(zoneOverride = null) {
    if (!heroLayerEl) return;
    const zone = zoneOverride || getPreviewRoom();
    const seated = zone === 'study' && isStudyRunning() && !isShopPreviewActive() && isSandboxPlaced('study', 'st_desk');
    const spot = seated ? getStudySeatSpot() : (HERO_ROOM_SPOTS[zone] || HERO_ROOM_SPOTS.greenhouse);
    const look = getEffectiveHeroLook();
    const outfit = HERO_OUTFITS.find((o) => o.id === look.outfit) || HERO_OUTFITS[0];
    const hairstyle = HERO_HAIRSTYLES.find((h) => h.id === look.hairstyle) || HERO_HAIRSTYLES[0];
    const isPreviewingLook = isShopPreviewActive() && (shopPreview.homeOutfit !== undefined || shopPreview.homeHairstyle !== undefined);
    const isSleepyPajama = !isPreviewingLook && !seated && isRoomNightSleep(zone);
    heroLayerEl.innerHTML = '';
    decorLayerEl?.querySelectorAll('.home-avatar-spot').forEach((el) => el.remove());
    const hero = document.createElement('div');
    hero.className = `home-avatar-spot ${outfit.css}${isSleepyPajama ? ' is-sleepy-night' : ''}`;
    hero.style.left = spot.left;
    hero.style.bottom = spot.bottom;
    hero.style.width = spot.width;
    hero.title = isSleepyPajama ? 'Сонный ночной режим · нажми, чтобы открыть Гардероб' : 'Нажми, чтобы открыть Гардероб';
    const spriteMarkup = isSleepyPajama
      ? `<div class="avatar-composite home-avatar-sprite"><img class="avatar-layer avatar-layer-pajama" src="./assets/avatar-hero-pajama.png?v=163" alt="Хозяйка в пижаме" draggable="false" /></div>`
      : renderAvatarCompositeHtml(outfit.id, hairstyle.id, 'home-avatar-sprite');
    hero.innerHTML = `
      <div class="home-avatar-hover-tip">${isSleepyPajama ? 'В пижамке · Гардероб' : 'Гардероб'}</div>
      <div class="standing-guest-figure home-avatar-figure">
        <div class="standing-guest-shadow" aria-hidden="true"></div>
        ${spriteMarkup}
      </div>
    `;
    hero.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isArranging() || isShopPreviewActive()) return;
      openDrawer('wardrobe');
    });
    if (seated) {
      // She sits behind the desk, so she belongs to the furniture layer right under it
      hero.classList.add('is-studying');
      hero.style.zIndex = String(spot.z);
      decorLayerEl.appendChild(hero);
      return;
    }
    registerEditableProp(hero, zone, 'hero_avatar', '👧 Хозяйка');
    heroLayerEl.appendChild(hero);
  }

  // Any outfit works: the closed front of the desk hides everything below the waist
  function getStudySeatSpot() {
    const desk = getSandboxItemBox('study', 'st_desk');
    const deskTop = desk.bottom + STUDY_DESK_HEIGHT * desk.scale;
    return { left: `${desk.left}%`, bottom: `${(deskTop - 17.5).toFixed(2)}%`, width: '11.8%', z: Math.max(1, desk.z - 1) };
  }

  function getPreviewSummaryNames() {
    if (!isShopPreviewActive()) return [];
    const p = shopPreview;
    const names = [];
    const addName = (list, id) => {
      const found = (list || []).find((x) => x.id === id);
      if (found) names.push(found.name);
    };
    if (p.homeOutfit !== undefined) addName(HERO_OUTFITS, p.homeOutfit);
    if (p.homeHairstyle !== undefined) addName(HERO_HAIRSTYLES, p.homeHairstyle);
    if (p.roomBg !== undefined) addName(ROOM_BACKGROUNDS[p.room], p.roomBg);
    if (p.room === 'greenhouse') {
      if (p.wallTheme !== undefined) addName(SHOP_CATALOG.walls, p.wallTheme);
      if (p.outdoorDecor !== undefined) addName(SHOP_CATALOG.outdoor, p.outdoorDecor);
      if (p.tableStyle !== undefined) addName(SHOP_CATALOG.table, p.tableStyle);
      if (p.potStyle !== undefined) addName(SHOP_CATALOG.pots, p.potStyle);
      if (p.wateringCanSkin !== undefined) addName(SHOP_CATALOG.wateringCan, p.wateringCanSkin);
      (p.propsAdd || []).forEach((id) => addName(SHOP_CATALOG.props, id));
      (p.propsRemove || []).forEach((id) => addName(SHOP_CATALOG.props, id));
    } else {
      const cat = ROOM_SHOP_CATALOG[p.room];
      if (cat) {
        if (p.roomTheme !== undefined) addName(cat.themes, p.roomTheme);
        if (p.roomStyle !== undefined) addName(cat.styles, p.roomStyle);
        (p.propsAdd || []).forEach((id) => addName(cat.props, id));
        (p.propsRemove || []).forEach((id) => addName(cat.props, id));
      }
    }
    return names;
  }

  function syncPreviewModeUI() {
    const active = isShopPreviewActive();
    if (appEl) appEl.classList.toggle('preview-mode-active', active || Boolean(catwearPreview));
    syncStageRect();
    if (previewBannerEl) {
      previewBannerEl.hidden = !active;
      if (active && previewBannerTextEl) {
        const names = getPreviewSummaryNames();
        const zName = ZONES[shopPreview.room]?.name || '';
        const label = names.length <= 2 ? names.join(' + ') : `${names[0]} и ещё ${names.length - 1}`;
        previewBannerTextEl.textContent = `Примерка (${zName}): ${label} · действия на паузе`;
      }
    }
    if (active) {
      const pr = shopPreview.room || 'greenhouse';
      const zone = ZONES[pr] || ZONES.greenhouse;
      const isGh = pr === 'greenhouse';
      if (sceneBgEl) {
        sceneBgEl.src = getEffectiveRoomBgUrl(pr);
        sceneBgEl.alt = zone.name;
      }
      if (decorLayerEl) decorLayerEl.hidden = false;
      if (plantersLayerEl) plantersLayerEl.hidden = !isGh;
      if (choresLayerEl) choresLayerEl.hidden = true;
      if (roomLayerEl) roomLayerEl.hidden = isGh;
      renderDecor(pr);
      if (isGh) {
        renderPlanters();
      } else {
        renderRoomScene(pr);
      }
      renderHeroAvatar(pr);
      renderCats(pr);
    }
  }

  function ensureShopPreviewObj(roomId = 'greenhouse') {
    if (!shopPreview || shopPreview.room !== roomId) {
      const prevReturn = shopPreview?.returnZone || state.currentZone;
      shopPreview = {
        active: true,
        room: roomId,
        returnZone: prevReturn,
        propsAdd: [],
        propsRemove: []
      };
    } else {
      shopPreview.active = true;
    }
    return shopPreview;
  }

  function toggleShopPreviewSingle(field, itemId, roomId = 'greenhouse') {
    const p = ensureShopPreviewObj(roomId);
    if (p[field] === itemId) {
      delete p[field];
    } else {
      p[field] = itemId;
    }
    if (!hasAnyPreviewOverrides(p)) {
      clearShopPreview();
      return;
    }
    SFX.plant();
    closePotPopover();
    if (lightPopoverEl) lightPopoverEl.hidden = true;
    if (musicPopoverEl) musicPopoverEl.hidden = true;
    if (levelPopoverEl) levelPopoverEl.hidden = true;
    syncPreviewModeUI();
    if (activeDrawer === 'shop' || activeDrawer === 'wardrobe') renderDrawerContent();
  }

  function toggleShopPreviewProp(propId, roomId = 'greenhouse') {
    const p = ensureShopPreviewObj(roomId);
    const realList = roomId === 'greenhouse'
      ? (state.decor.activeProps || [])
      : (state.roomDecor?.[roomId]?.activeProps || []);
    const realActive = realList.includes(propId);
    const inAdd = p.propsAdd.includes(propId);
    const inRem = p.propsRemove.includes(propId);

    if (realActive) {
      if (inRem) p.propsRemove = p.propsRemove.filter((x) => x !== propId);
      else p.propsRemove.push(propId);
    } else {
      if (inAdd) p.propsAdd = p.propsAdd.filter((x) => x !== propId);
      else p.propsAdd.push(propId);
    }

    if (!hasAnyPreviewOverrides(p)) {
      clearShopPreview();
      return;
    }
    SFX.plant();
    closePotPopover();
    if (lightPopoverEl) lightPopoverEl.hidden = true;
    if (musicPopoverEl) musicPopoverEl.hidden = true;
    if (levelPopoverEl) levelPopoverEl.hidden = true;
    syncPreviewModeUI();
    if (activeDrawer === 'shop') renderDrawerContent();
  }

  function clearShopPreview(silent = false) {
    if (!shopPreview) return;
    const returnZone = shopPreview.returnZone || state.currentZone || 'greenhouse';
    shopPreview = null;
    if (appEl) appEl.classList.toggle('preview-mode-active', Boolean(catwearPreview));
    syncStageRect();
    if (previewBannerEl) previewBannerEl.hidden = true;

    const isGh = returnZone === 'greenhouse';
    const zone = ZONES[returnZone] || ZONES.greenhouse;
    if (sceneBgEl) {
      sceneBgEl.src = getEffectiveRoomBgUrl(returnZone);
      sceneBgEl.alt = zone.name;
    }
    if (decorLayerEl) decorLayerEl.hidden = false;
    if (plantersLayerEl) plantersLayerEl.hidden = !isGh;
    if (choresLayerEl) choresLayerEl.hidden = true;
    if (roomLayerEl) roomLayerEl.hidden = isGh;
    renderDecor(returnZone);
    if (isGh) {
      renderPlanters();
    } else {
      renderRoomScene(returnZone);
    }
    renderHeroAvatar(returnZone);
    renderCats(returnZone);
    if (activeDrawer === 'shop' || activeDrawer === 'wardrobe') renderDrawerContent();
    if (!silent) SFX.water();
  }

  function getActivePotSpots() {
    const tBox = getSandboxItemBox('greenhouse', 'gh_table');
    if (tBox && isSandboxPlaced('greenhouse', 'gh_table')) {
      const tw = tBox.w * tBox.scale;
      const th = (tw / 1.729) * 1.778;
      const topY = tBox.bottom + th * 0.72;
      const backY = topY + 2.4;
      const xs = [-0.36, -0.12, 0.12, 0.36, -0.26, 0.0, 0.26, -0.14, 0.14];
      const ys = [topY, topY, topY, topY, backY, backY, backY, topY - 1.6, topY - 1.6];
      return xs.map((dx, i) => ({
        left: `${(tBox.left + dx * tw).toFixed(2)}%`,
        bottom: `${ys[i].toFixed(2)}%`,
        width: '5.2%',
        z: i >= 4 && i <= 6 ? 11 : 13,
        pillTop: i < 7
      }));
    }
    // Empty bare greenhouse floor row (so player can always tend/harvest plants even before placing the table!)
    const floorXs = [36, 44, 52, 60, 40, 48, 56, 64, 32];
    return floorXs.map((x, i) => ({
      left: `${x}%`,
      bottom: `${i < 4 ? 14.5 : 18.5}%`,
      width: '5.2%',
      z: i < 4 ? 13 : 11,
      pillTop: true
    }));
  }

  function getWateringCanBonus() {
    const skinId = state.decor?.wateringCanSkin || 'default';
    const found = SHOP_CATALOG.wateringCan.find((c) => c.id === skinId);
    const skinBonus = found ? (found.bonusPct || 0) : 0;
    const upgradeBonus = (state.upgrades?.wateringCan || 0) * 2;
    return skinBonus + upgradeBonus;
  }

  function isPlantUnlocked(plantId) {
    const p = PLANTS[plantId];
    if (p && p.unlockType === 'starter') return true;
    return Array.isArray(state.unlockedPlants) && state.unlockedPlants.includes(plantId);
  }

  function isCatUnlocked(catId) {
    return Array.isArray(state.unlockedCats) && state.unlockedCats.includes(catId);
  }

  function isDishUnlocked(dishId) {
    const r = KITCHEN_RECIPES[dishId];
    if (!r) return false;
    const recipeKnown = Boolean(r.starter || (Array.isArray(state.unlockedDishes) && state.unlockedDishes.includes(dishId)));
    return recipeKnown && isRecipeUnlocked(r);
  }

  function isBouquetUnlocked(bouquetId) {
    const r = BOUQUET_RECIPES[bouquetId];
    if (!r) return false;
    const recipeKnown = Boolean(r.starter || (Array.isArray(state.unlockedBouquets) && state.unlockedBouquets.includes(bouquetId)));
    return recipeKnown && isRecipeUnlocked(r);
  }

  // Year-round multi-theme & holiday calendar (v222).
  // All themes remain in the chest/melody pools year-round; active holidays/seasons simply get higher weight.
  const SEASON_WEIGHTS = { holiday: 4.0, season: 2.5, universal: 1.2, offSeason: 0.45 };
  const TIER_WEIGHTS = { wood: 1.8, floral: 1.2, sun: 0.85 };
  const ALWAYS_ON_THEMES = new Set(['everyday', 'tea_party', 'celestial', 'rainy_day', 'botanical', 'cozy_vintage']);
  const SEASONS_CALENDAR = [
    // Fixed annual holidays / seasonal events (MM-DD ranges, may wrap past Dec 31)
    { id: 'ny',          kind: 'holiday', label: 'Новый год',            ranges: [['12-10', '01-20']] },
    { id: 'valentine',   kind: 'holiday', label: 'День влюблённых',      ranges: [['02-07', '02-16']] },
    { id: 'sakura',      kind: 'holiday', label: 'Цветение сакуры',      ranges: [['03-20', '04-15']] },
    { id: 'summer_fest', kind: 'holiday', label: 'Летний праздник',      ranges: [['06-18', '07-02']] },
    { id: 'halloween',   kind: 'holiday', label: 'Хэллоуин',             ranges: [['10-20', '11-03']] },
    // Moving Jewish/Israeli holidays (exact Hebcal dates + cozy lead-in days, YYYY-MM-DD)
    { id: 'hanukkah',      kind: 'holiday', label: 'Ханука',        exact: [['2026-12-01', '2026-12-13'], ['2027-12-20', '2028-01-02']] },
    { id: 'tu_bishvat',    kind: 'holiday', label: 'Ту би-Шват',    exact: [['2027-01-19', '2027-01-25']] },
    { id: 'purim',         kind: 'holiday', label: 'Пурим',         exact: [['2027-03-16', '2027-03-25']] },
    { id: 'pesach',        kind: 'holiday', label: 'Песах',         exact: [['2027-04-15', '2027-04-29']] },
    { id: 'shavuot',       kind: 'holiday', label: 'Шавуот',        exact: [['2027-06-04', '2027-06-13']] },
    { id: 'rosh_hashanah', kind: 'holiday', label: 'Рош ха-Шана',   exact: [['2027-09-25', '2027-10-04']] },
    { id: 'sukkot',        kind: 'holiday', label: 'Суккот',        exact: [['2027-10-10', '2027-10-23']] },
    // Ambient seasons covering all 12 months
    { id: 'winter', kind: 'season', label: 'Зима',  months: [11, 0, 1] },
    { id: 'spring', kind: 'season', label: 'Весна', months: [2, 3, 4] },
    { id: 'summer', kind: 'season', label: 'Лето',  months: [5, 6, 7] },
    { id: 'autumn', kind: 'season', label: 'Осень', months: [8, 9, 10] }
  ];

  function toIsoDay(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function toMmDd(d) {
    return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function matchesCalendarEntry(entry, d) {
    const mmdd = toMmDd(d);
    const iso = toIsoDay(d);
    if (Array.isArray(entry.ranges)) {
      for (const [start, end] of entry.ranges) {
        if (start <= end ? (mmdd >= start && mmdd <= end) : (mmdd >= start || mmdd <= end)) return true;
      }
    }
    if (Array.isArray(entry.exact)) {
      for (const [start, end] of entry.exact) {
        if (iso >= start && iso <= end) return true;
      }
    }
    if (Array.isArray(entry.months) && entry.months.includes(d.getMonth())) return true;
    return false;
  }

  function getActiveSeasonalContext(now = Date.now()) {
    const d = new Date(now);
    const holidays = new Set();
    let primaryHoliday = null;
    let season = 'summer';
    for (const entry of SEASONS_CALENDAR) {
      if (!matchesCalendarEntry(entry, d)) continue;
      if (entry.kind === 'holiday') {
        holidays.add(entry.id);
        if (!primaryHoliday) primaryHoliday = entry;
      } else if (entry.kind === 'season') {
        season = entry.id;
      }
    }
    return { holidays, season, primaryHoliday };
  }

  function isSeasonActive(seasonId, now = Date.now()) {
    if (!seasonId || ALWAYS_ON_THEMES.has(seasonId)) return true;
    const ctx = getActiveSeasonalContext(now);
    return ctx.holidays.has(seasonId) || ctx.season === seasonId;
  }

  function getSeasonalWeight(seasonTag, now = Date.now()) {
    if (!seasonTag) return SEASON_WEIGHTS.universal;
    const tags = Array.isArray(seasonTag) ? seasonTag.filter(Boolean) : [seasonTag];
    if (tags.length === 0) return SEASON_WEIGHTS.universal;
    const ctx = getActiveSeasonalContext(now);
    let best = 0;
    for (const tag of tags) {
      if (ALWAYS_ON_THEMES.has(tag)) best = Math.max(best, SEASON_WEIGHTS.universal);
      else if (ctx.holidays.has(tag)) best = Math.max(best, SEASON_WEIGHTS.holiday);
      else if (ctx.season === tag) best = Math.max(best, SEASON_WEIGHTS.season);
      else best = Math.max(best, SEASON_WEIGHTS.offSeason);
    }
    return best || SEASON_WEIGHTS.offSeason;
  }

  function pickWeighted(items, weightFn) {
    if (!Array.isArray(items) || items.length === 0) return null;
    const weights = items.map((x) => Math.max(0, Number(weightFn(x)) || 0));
    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return items[Math.floor(Math.random() * items.length)];
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i += 1) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  // Kept for compatibility with holiday UI, winter guest sprites and existing callers
  function isNewYearSeason(now = Date.now()) {
    return isSeasonActive('ny', now);
  }

  function getAllChestDecorEntries() {
    const out = [];
    [
      { list: SHOP_CATALOG.walls, prefix: 'wall', tab: 'walls' },
      { list: SHOP_CATALOG.outdoor, prefix: 'outdoor', tab: 'walls' },
      { list: SHOP_CATALOG.table, prefix: 'table', tab: 'table' },
      { list: SHOP_CATALOG.pots, prefix: 'pot', tab: 'pots' },
      { list: SHOP_CATALOG.wateringCan, prefix: 'can', tab: 'pots' },
      { list: SHOP_CATALOG.props, prefix: 'prop', tab: 'decor' }
    ].forEach(({ list, prefix, tab }) => {
      (list || []).forEach((item) => {
        if (item.chestOnly) {
          out.push({
            unlockKey: `greenhouse:${prefix}:${item.id}`,
            room: 'greenhouse',
            tab,
            chestTier: item.chestTier || 'floral',
            item
          });
        }
      });
    });
    Object.entries(ROOM_SHOP_CATALOG).forEach(([roomId, cat]) => {
      if (!ZONE_IDS.includes(roomId)) return; // Only active rooms (kitchen, cafe) drop shop decor from chests!
      [
        { list: cat.themes, kind: 'theme' },
        { list: cat.styles, kind: 'style' },
        { list: cat.props, kind: 'prop' }
      ].forEach(({ list, kind }) => {
        (list || []).forEach((item) => {
          if (item.chestOnly) {
            out.push({
              unlockKey: `${roomId}:${kind}:${item.id}`,
              room: roomId,
              tab: null,
              chestTier: item.chestTier || 'floral',
              item
            });
          }
        });
      });
    });
    HERO_OUTFITS.forEach((o) => {
      if (o.chestOnly) {
        out.push({
          unlockKey: `wardrobe:outfit:${o.id}`,
          room: 'wardrobe',
          tab: 'outfits',
          chestTier: o.chestTier || 'floral',
          item: o
        });
      }
    });
    HERO_HAIRSTYLES.forEach((h) => {
      if (h.chestOnly) {
        out.push({
          unlockKey: `wardrobe:hair:${h.id}`,
          room: 'wardrobe',
          tab: 'hair',
          chestTier: h.chestTier || 'floral',
          item: h
        });
      }
    });
    return out;
  }

  // A thing already bought is never a prize again
  function isChestDecorLocked(d) {
    if ((state.unlockedDecor || []).includes(d.unlockKey)) return false;
    if (d.room === 'wardrobe') return !(state.home[d.tab === 'hair' ? 'ownedHairstyles' : 'ownedOutfits'] || []).includes(d.item.id);
    if (d.room === 'greenhouse') return !(state.decor.owned || []).includes(d.unlockKey.replace('greenhouse:', '').replace(/^pot:/, 'pots:'));
    return !(state.roomDecor?.owned || []).includes(d.unlockKey);
  }

  // Shows how many seasonal/themed chest items remain in this room (active holiday prioritized, off-season still possible)
  function appendHolidayChestNote(room) {
    const ctx = getActiveSeasonalContext();
    const lockedInRoom = getAllChestDecorEntries().filter((d) => d.room === room && d.item.season && isChestDecorLocked(d));
    if (!lockedInRoom.length) return;
    const activeLeft = lockedInRoom.filter((d) => isSeasonActive(d.item.season)).length;
    const otherLeft = lockedInRoom.length - activeLeft;
    const note = document.createElement('p');
    note.className = 'drawer-intro';
    if (activeLeft > 0) {
      const label = ctx.primaryHoliday ? ctx.primaryHoliday.label : 'текущего сезона';
      note.textContent = `🎁 Сезонных вещей в сундуках для этой комнаты (${label}): ${activeLeft} — сейчас они выпадают чаще.${otherLeft > 0 ? ` Ещё тематических вещей других праздников: ${otherLeft} (тоже могут выпасть реже).` : ''}`;
    } else {
      note.textContent = `🎁 Тематических вещей других праздников и сезонов для этой комнаты в сундуках: ${otherLeft}. Они могут выпасть реже, а в свой сезон — с повышенным шансом.`;
    }
    drawerBodyEl.appendChild(note);
  }

  function isDecorItemUnlocked(item, unlockKey) {
    if (!item || !item.chestOnly) return true;
    return Array.isArray(state.unlockedDecor) && state.unlockedDecor.includes(unlockKey);
  }

  function getRoomStyleBonus(roomId) {
    const cat = ROOM_SHOP_CATALOG[roomId];
    let bonus = 0;
    if (cat && cat.styles) {
      const curId = state.roomDecor?.[roomId]?.style;
      const found = cat.styles.find((s) => s.id === curId);
      if (found) bonus += (found.bonus || 0);
    }
    const activeProps = state.roomDecor?.[roomId]?.activeProps || [];
    if (roomId === 'kitchen' && activeProps.includes('merchant_suncatcher')) bonus += 0.05;
    if (roomId === 'cafe' && activeProps.includes('merchant_teapot')) bonus += 0.05;
    return bonus;
  }

  // ===== v152: Balanced Gameplay Systems (Mastery, Shiny/Masterpiece, Dish of Day, Theme Days, Weekend Merchant, Weekly Goals, Spaced Repetition) =====

  function getGreenhouseHarvestCoinMult() {
    const activeGhProps = state.decor?.activeProps || [];
    return activeGhProps.includes('merchant_clock') ? 1.05 : 1.0;
  }

  function getOgorodHarvestCoinMult() {
    const activeOgProps = state.roomDecor?.ogorod?.activeProps || [];
    return activeOgProps.includes('merchant_sundial') ? 1.05 : 1.0;
  }

  function getRecipeMastery(recipeId, st = state) {
    const count = Math.max(0, Math.floor(Number(st?.recipeMastery?.[recipeId]) || 0));
    if (count >= 100) {
      return { count, stars: 3, starsText: '★★★', nextAt: null, coinMult: 1.22, cookMult: 0.90, masterpieceBonus: 0.10 };
    }
    if (count >= 50) {
      return { count, stars: 2, starsText: '★★', nextAt: 100, coinMult: 1.15, cookMult: 0.95, masterpieceBonus: 0.06 };
    }
    if (count >= 20) {
      return { count, stars: 1, starsText: '★', nextAt: 50, coinMult: 1.08, cookMult: 1.00, masterpieceBonus: 0.03 };
    }
    return { count, stars: 0, starsText: '', nextAt: 20, coinMult: 1.00, cookMult: 1.00, masterpieceBonus: 0 };
  }

  function getEffectiveCookSec(recipe) {
    if (!recipe) return 1800;
    const m = getRecipeMastery(recipe.id);
    return Math.max(60, Math.round((recipe.cookSec || 1800) * m.cookMult));
  }

  function getMasterpieceCount(recipeId) {
    const total = Math.max(0, Math.floor(Number(state.dishes?.[recipeId]) || 0));
    const mp = Math.max(0, Math.floor(Number(state.masterpieceDishes?.[recipeId]) || 0));
    return Math.min(total, mp);
  }

  function getLocalDayKey(now = Date.now()) {
    const d = new Date(now);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function simpleDayHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function getTodayDishOfDayId(now = Date.now()) {
    const unlocked = Object.values(KITCHEN_RECIPES)
      .filter((r) => !r.forCats && isDishUnlocked(r.id))
      .map((r) => r.id)
      .sort();
    if (unlocked.length === 0) return 'lavTea';
    const dayKey = getLocalDayKey(now);
    // Chosen once a day: a recipe unlocked later the same day does not change it
    const today = state.cafe?.dishOfDay;
    if (today?.dayKey === dayKey && unlocked.includes(today.id)) return today.id;
    const id = unlocked[simpleDayHash(`dod:${dayKey}`) % unlocked.length];
    if (state.cafe) state.cafe.dishOfDay = { dayKey, id, served: false };
    return id;
  }

  function isWeekendMerchantForced() {
    try {
      return new URLSearchParams(window.location.search).get('merchant') === '1';
    } catch {
      return false;
    }
  }

  function isWeekendNow(now = Date.now()) {
    if (isWeekendMerchantForced()) return true;
    const dow = new Date(now).getDay(); // Israel weekend: 5 = Fri, 6 = Sat
    return dow === 5 || dow === 6;
  }

  function getDaysUntilWeekend(now = Date.now()) {
    const dow = new Date(now).getDay();
    if (dow === 5 || dow === 6) return 0;
    return 5 - dow;
  }

  function getWeekendKey(now = Date.now()) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    const dow = d.getDay();
    const diffToFri = dow === 6 ? -1 : (5 - dow);
    d.setDate(d.getDate() + diffToFri);
    return `wknd-${getLocalDayKey(d.getTime())}`;
  }

  function getTodayCafeTheme(now = Date.now()) {
    const dow = new Date(now).getDay();
    if (isWeekendNow(now)) {
      return {
        id: 'weekend_merchant',
        icon: '🧳',
        name: 'Выходные Бродячего торговца',
        short: '🧳 Торговец',
        desc: 'Тётушка Мира заглянула в кафе с эксклюзивными диковинками (не купить в магазине и не выбить в сундуках!) + +10% к «Блюду дня».',
        bakingBonus: 0,
        teaBonus: 0,
        catBonus: 0,
        dodExtraBonus: 0.10,
        masterpieceOvenBonus: 0
      };
    }
    if (dow === 0 || dow === 3) {
      return {
        id: 'baking_day',
        icon: '🥐',
        name: 'День ароматной выпечки',
        short: '🥐 Выпечка',
        desc: 'Блюда из 🥧 Духовки приносят +15% монет у гостей в Кафешке.',
        bakingBonus: 0.15,
        teaBonus: 0,
        catBonus: 0,
        dodExtraBonus: 0,
        masterpieceOvenBonus: 0
      };
    }
    if (dow === 1 || dow === 4) {
      return {
        id: 'cat_day',
        icon: '🐾',
        name: 'Кошачий день в оранжерее',
        short: '🐾 Коты',
        desc: 'Поглаживание любого котика даёт +1 🪙 сверху, а гости, пришедшие к котам, оставляют +15% к чаевым.',
        bakingBonus: 0,
        teaBonus: 0,
        catBonus: 0.15,
        dodExtraBonus: 0,
        masterpieceOvenBonus: 0
      };
    }
    return {
      id: 'tea_day',
      icon: '☕',
      name: 'День цветочного чая и супов',
      short: '☕ Чай и суп',
      desc: 'Напитки из 🫖 Чайника и блюда из 🍲 Кастрюли приносят +15% монет в Кафешке.',
      bakingBonus: 0,
      teaBonus: 0.15,
      catBonus: 0,
      dodExtraBonus: 0,
      masterpieceOvenBonus: 0
    };
  }

  // Exclusive Weekend Wandering Merchant Catalog (6 Permanent Exclusives + 2 Balanced Travel Supplies!)
  const MERCHANT_EXCLUSIVES = [
    {
      id: 'ex_clock',
      kind: 'gh_prop',
      targetId: 'merchant_clock',
      name: '🕰 Винтажные карманные часики',
      price: 1900,
      img: './assets/merchant-decor-clock.png?v=152',
      roomLabel: '🌿 Оранжерея',
      desc: 'Антикварные латунные часики на деревянной подставке с розовым бантом. Ставятся на полку оранжереи (+5% к монетам сбора урожая).'
    },
    {
      id: 'ex_teapot',
      kind: 'room_prop',
      room: 'cafe',
      targetId: 'merchant_teapot',
      name: '🫖 Фарфоровый чайничек с колокольчиками',
      price: 1800,
      img: './assets/merchant-decor-teapot.png?v=198',
      roomLabel: '☕ Кафешка',
      desc: 'Нежный фарфоровый заварочный чайничек с сиреневыми колокольчиками на стойку кафе (+5% к чаевым гостей).'
    },
    {
      id: 'ex_suncatcher',
      kind: 'room_prop',
      room: 'kitchen',
      targetId: 'merchant_suncatcher',
      name: '🎐 Стеклянный ловец солнца',
      price: 1700,
      img: './assets/merchant-decor-suncatcher.png?v=152',
      roomLabel: '🍲 Кухня',
      desc: 'Латунный полумесяц с витражным листиком и хрустальными подвесками на кухонное окно (+5% к ценности блюд).'
    },
    {
      id: 'ex_moon_orchid',
      kind: 'plant',
      targetId: 'moonOrchid',
      name: '🌙 Семена «Лунная орхидея»',
      price: 1500,
      img: './assets/plant-moon-orchid.png?v=152',
      roomLabel: '🌿 Оранжерея',
      desc: 'Редчайший цветок — не выпадает в сундуках и не продаётся в магазине! Растёт 65 мин в Оранжерее.'
    },
    {
      id: 'ex_wild_blueberry',
      kind: 'plant',
      targetId: 'wildBlueberry',
      name: '🫐 Саженец «Дикая голубика»',
      price: 1600,
      img: './assets/plant-wild-blueberry.png?v=152',
      roomLabel: '🥕 Огород',
      desc: 'Лесной ягодный кустик для грядок Огорода — эксклюзив Тётушки Миры (не бывает в сундуках!). Растёт 2ч 45м.'
    },
    {
      id: 'ex_moon_tart',
      kind: 'recipe',
      targetId: 'moonTart',
      name: '🧁 Рецепт «Тарталетка лунной орхидеи»',
      price: 1400,
      img: './assets/dish-moon-tart.png?v=162',
      roomLabel: '🍲 Кухня · Духовка',
      desc: 'Секретный рецепт выпечки из лунной орхидеи и дикой голубики (или обычной голубики) — только у Торговца!'
    },
    {
      id: 'ex_sundial',
      kind: 'room_prop',
      room: 'ogorod',
      targetId: 'merchant_sundial',
      name: '🌞 Садовые солнечные часы',
      price: 1750,
      img: './assets/merchant-decor-sundial.png?v=196',
      roomLabel: '🥕 Огород',
      desc: 'Изящные каменные солнечные часы с латунным циферблатом и вьющимся плющом для дорожки огорода (+5% к монетам за урожай с грядок).'
    }
  ];

  const MERCHANT_SUPPLIES = [
    {
      id: 'sup_dew',
      kind: 'water',
      amount: 4,
      name: '💧 Роса странника (+4 полива)',
      price: 350,
      icon: '💧',
      desc: 'Пополняет лейку на +4 капли. Доступно 1 раз за выходные.'
    },
    {
      id: 'sup_elixir',
      kind: 'boost',
      minutes: 20,
      name: '⏳ Дорожный эликсир роста (+20 мин)',
      price: 450,
      icon: '⏳',
      desc: 'Мягкий поток роста ×2 на 20 минут. Доступно 1 раз за выходные.'
    }
  ];

  function isMerchantExclusiveOwned(ex) {
    if (ex.kind === 'gh_prop') return (state.decor?.owned || []).includes(`prop:${ex.targetId}`);
    if (ex.kind === 'room_prop') return (state.roomDecor?.owned || []).includes(`${ex.room}:prop:${ex.targetId}`);
    if (ex.kind === 'plant') return isPlantUnlocked(ex.targetId);
    if (ex.kind === 'recipe') return (state.unlockedDishes || []).includes(ex.targetId);
    return false;
  }

  function getWeekendMerchantStock(now = Date.now()) {
    const wkKey = getWeekendKey(now);
    const unowned = MERCHANT_EXCLUSIVES.filter((ex) => !isMerchantExclusiveOwned(ex));
    // The showcase is fixed for the whole weekend: a bought item stays marked as bought, nothing new takes its place
    const saved = state.merchantStock;
    if (saved && saved.wkKey === wkKey && Array.isArray(saved.ids)) {
      const exclusives = saved.ids.map((id) => MERCHANT_EXCLUSIVES.find((ex) => ex.id === id)).filter(Boolean);
      return { wkKey, exclusives, supplies: MERCHANT_SUPPLIES, remainingExclusives: unowned.length };
    }
    // Saves without a stored showcase may already hold purchases of this weekend, so the original pick is restored for them
    const pool = saved ? unowned : MERCHANT_EXCLUSIVES;
    const seed = simpleDayHash(`merchant:${wkKey}`);
    const pickedExclusives = [];
    if (pool.length <= 2) {
      pickedExclusives.push(...pool);
    } else {
      const i1 = seed % pool.length;
      const i2 = (i1 + 1 + ((seed >>> 4) % (pool.length - 1))) % pool.length;
      pickedExclusives.push(pool[i1], pool[i2]);
    }
    if (isWeekendNow(now)) {
      state.merchantStock = { wkKey, ids: pickedExclusives.map((ex) => ex.id) };
      saveState();
    }
    return { wkKey, exclusives: pickedExclusives, supplies: MERCHANT_SUPPLIES, remainingExclusives: unowned.length };
  }

  function buyMerchantItem(item, wkKey) {
    if (!isWeekendNow()) {
      showToast('🧳 Тётушка Мира приезжает только по пятницам и субботам!');
      return;
    }
    if (!state.merchantPurchases || typeof state.merchantPurchases !== 'object') state.merchantPurchases = {};
    if (item.kind === 'water' || item.kind === 'boost') {
      const key = `${wkKey}:${item.id}`;
      if (state.merchantPurchases[key]) {
        showToast('Ты уже забрала этот дорожный запас на этих выходных!');
        return;
      }
      if (state.coins < item.price) {
        showToast('Не хватает монеток 🪙!');
        return;
      }
      if (item.kind === 'boost' && (state.boostUntil || 0) - Date.now() > MAX_GROWTH_BUFF_MS - item.minutes * 60 * 1000) {
        showToast(`⏳ Поток роста и так почти на максимуме. Возьми эликсир, когда останется меньше ${Math.round(MAX_GROWTH_BUFF_MS / 60000) - item.minutes} мин.`);
        return;
      }
      state.coins -= item.price;
      state.merchantPurchases[key] = true;
      if (item.kind === 'water') {
        state.breakWatersLeft = (state.breakWatersLeft || 0) + item.amount;
        showToast(`💧 Куплено: +${item.amount} полива в лейку!`);
      } else {
        grantTemporaryGrowthBuff(item.minutes, Date.now());
        showToast(`⏳ Дорожный эликсир активирован: +${item.minutes} мин роста ×2!`);
      }
      SFX.sunburst();
      renderHud();
      renderCafeBoardModal();
      saveState();
      return;
    }

    if (wkKey !== getWeekendKey()) {
      renderCafeBoardModal();
      return;
    }
    if (isMerchantExclusiveOwned(item)) {
      showToast('Этот эксклюзив уже в твоей коллекции!');
      return;
    }
    if (state.coins < item.price) {
      showToast('Не хватает монеток 🪙!');
      return;
    }
    state.coins -= item.price;
    if (item.kind === 'gh_prop') {
      const k = `prop:${item.targetId}`;
      if (!state.decor.owned.includes(k)) state.decor.owned.push(k);
      if (!state.decor.activeProps.includes(item.targetId)) state.decor.activeProps.push(item.targetId);
      if (state.currentZone === 'greenhouse') renderDecor('greenhouse');
    } else if (item.kind === 'room_prop') {
      const k = `${item.room}:prop:${item.targetId}`;
      if (!state.roomDecor.owned.includes(k)) state.roomDecor.owned.push(k);
      if (!state.roomDecor[item.room].activeProps.includes(item.targetId)) {
        state.roomDecor[item.room].activeProps.push(item.targetId);
      }
      if (state.currentZone === item.room) renderDecor(item.room);
    } else if (item.kind === 'plant') {
      if (!state.unlockedPlants.includes(item.targetId)) state.unlockedPlants.push(item.targetId);
    } else if (item.kind === 'recipe') {
      if (!state.unlockedDishes.includes(item.targetId)) state.unlockedDishes.push(item.targetId);
    }
    addXp(18);
    SFX.sunburst();
    const recipeWaits = item.kind === 'recipe' && !isDishUnlocked(item.targetId);
    showToast(`🧳 Эксклюзив куплен: ${item.name}! (+18 XP)${recipeWaits ? ' Рецепт появится на кухне, когда откроешь растения для него.' : ''}`);
    syncRoomVisitors();
    renderHud();
    renderRoomScene();
    if (activeDrawer) renderDrawerContent();
    renderCafeBoardModal();
    saveState();
  }

  function openCafeBoardModal(tab = 'today') {
    if (!cafeBoardModalEl) return;
    activeCafeBoardTab = tab === 'merchant' ? 'merchant' : 'today';
    renderCafeBoardModal();
    cafeBoardModalEl.hidden = false;
  }

  function closeCafeBoardModal() {
    if (cafeBoardModalEl) cafeBoardModalEl.hidden = true;
  }

  function renderCafeBoardModal() {
    if (!cafeBoardModalBodyEl) return;
    const now = Date.now();
    const dodId = getTodayDishOfDayId(now);
    const dod = KITCHEN_RECIPES[dodId];
    const theme = getTodayCafeTheme(now);
    const weekendOn = isWeekendNow(now);
    const stock = getWeekendMerchantStock(now);

    if (cafeBoardModalTitleEl) {
      cafeBoardModalTitleEl.textContent = activeCafeBoardTab === 'merchant'
        ? '🧳 Лавка Бродячего торговца'
        : '📋 Новости кафешки';
    }
    if (cafeBoardModalSubEl) {
      cafeBoardModalSubEl.textContent = weekendOn
        ? 'Сегодня выходные — Тётушка Мира привезла редкие эксклюзивы!'
        : `До приезда Бродячего торговца (Пт–Сб): ${getDaysUntilWeekend(now)} дн.`;
    }

    cafeBoardModalBodyEl.innerHTML = '';

    // 2-Tab switcher inside chalkboard modal
    const tabBar = document.createElement('div');
    tabBar.className = 'shop-tabs';
    [
      { id: 'today', label: '📌 Блюдо и тема дня' },
      { id: 'merchant', label: weekendOn ? '🧳 Торговец здесь! ✨' : '🧳 Торговец (Пт–Сб)' }
    ].forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-tab-btn${activeCafeBoardTab === t.id ? ' active' : ''}`;
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        activeCafeBoardTab = t.id;
        renderCafeBoardModal();
      });
      tabBar.appendChild(btn);
    });
    cafeBoardModalBodyEl.appendChild(tabBar);

    if (activeCafeBoardTab === 'today') {
      const dodCard = document.createElement('div');
      dodCard.className = 'board-special-card';
      const haveDod = state.dishes?.[dodId] || 0;
      const dodBonusPct = Math.round((0.20 + (theme.dodExtraBonus || 0)) * 100);
      dodCard.innerHTML = `
        <div class="board-special-thumb">${dod ? `<img src="${dod.img}" alt="${escapeHtml(dod.name)}" />` : '🍽️'}</div>
        <div class="board-special-meta">
          <div class="board-special-kicker">📌 Блюдо дня · обновляется каждое утро</div>
          <div class="board-special-title">${escapeHtml(dod?.name || 'Травяной чай с лавандой')}</div>
          <div class="board-special-desc">Гости заказывают это блюдо <strong>в 2 раза чаще</strong>, а оплата за него повышена на <strong>+${dodBonusPct}%</strong>!</div>
          <div class="board-special-pills">
            <span class="dod-chip">Часто просят</span>
            <span class="mastery-chip">+${dodBonusPct}% 🪙</span>
            <span class="tag-chip ${haveDod > 0 ? 'veg' : ''}">В наличии: ${haveDod} шт.</span>
          </div>
        </div>
      `;
      cafeBoardModalBodyEl.appendChild(dodCard);

      const themeCard = document.createElement('div');
      themeCard.className = 'board-special-card is-theme';
      themeCard.innerHTML = `
        <div class="board-special-thumb">${theme.icon}</div>
        <div class="board-special-meta">
          <div class="board-special-kicker">✨ Тематический день</div>
          <div class="board-special-title">${escapeHtml(theme.name)}</div>
          <div class="board-special-desc">${escapeHtml(theme.desc)}</div>
        </div>
      `;
      cafeBoardModalBodyEl.appendChild(themeCard);

      const actionsRow = document.createElement('div');
      actionsRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;';
      const goCookBtn = document.createElement('button');
      goCookBtn.type = 'button';
      goCookBtn.className = 'btn-soft small';
      goCookBtn.textContent = '🍲 Перейти на Кухню приготовить';
      goCookBtn.addEventListener('click', () => {
        closeCafeBoardModal();
        switchZone('kitchen');
        openCookingField({ station: dod?.station || 'kettle', mode: 'pick' });
      });
      actionsRow.appendChild(goCookBtn);

      if (weekendOn) {
        const goMerchBtn = document.createElement('button');
        goMerchBtn.type = 'button';
        goMerchBtn.className = 'btn-soft small chest-open-btn';
        goMerchBtn.textContent = '🧳 Заглянуть к Бродячему торговцу';
        goMerchBtn.addEventListener('click', () => {
          activeCafeBoardTab = 'merchant';
          renderCafeBoardModal();
        });
        actionsRow.appendChild(goMerchBtn);
      }
      cafeBoardModalBodyEl.appendChild(actionsRow);
      return;
    }

    // TAB 2: Weekend Wandering Merchant (Granny Mira)
    const hero = document.createElement('div');
    hero.className = 'merchant-hero-banner';
    const ownedExCount = MERCHANT_EXCLUSIVES.filter((ex) => isMerchantExclusiveOwned(ex)).length;
    hero.innerHTML = `
      <img src="./assets/merchant-portrait.png?v=152" alt="Тётушка Мира" />
      <div class="merchant-hero-meta">
        <h3>Тётушка Мира · Бродячий торговец</h3>
        <p>${weekendOn
          ? `«Заходи, дорогая! Привезла диковинки из дальних садов — таких нет ни в магазине, ни в сундуках.» (Коллекция: ${ownedExCount}/${MERCHANT_EXCLUSIVES.length})`
          : `Сейчас в дороге за редкими семенами и антиквариатом. Вернётся в пятницу и субботу (через ${getDaysUntilWeekend(now)} дн.)! Собрано эксклюзивов: ${ownedExCount}/${MERCHANT_EXCLUSIVES.length}.`
        }</p>
      </div>
    `;
    cafeBoardModalBodyEl.appendChild(hero);

    if (!weekendOn) {
      const note = document.createElement('p');
      note.className = 'drawer-intro';
      note.style.marginTop = '4px';
      note.textContent = 'По выходным (Пт и Сб) здесь открывается витрина с эксклюзивным декором, редкими семенами и секретным рецептом — копи монетки 🪙 к пятнице!';
      cafeBoardModalBodyEl.appendChild(note);
      return;
    }

    if (stock.exclusives.length > 0) {
      const hEx = document.createElement('div');
      hEx.className = 'shop-section-title';
      hEx.textContent = '✨ Редкие эксклюзивы (ТОЛЬКО у торговца)';
      cafeBoardModalBodyEl.appendChild(hEx);

      stock.exclusives.forEach((ex) => {
        const owned = isMerchantExclusiveOwned(ex);
        const canBuy = !owned && state.coins >= ex.price;
        const card = document.createElement('div');
        card.className = `item-card${owned ? ' equipped-card' : ''}`;
        card.innerHTML = `
          <div class="item-thumb"><img src="${ex.img}" alt="${escapeHtml(ex.name)}" /></div>
          <div class="item-meta">
            <div class="item-title">
              ${escapeHtml(ex.name)}
              <span class="merchant-exclusive-tag">🧳 Эксклюзив</span>
              <span class="tag-chip">${ex.roomLabel}</span>
            </div>
            <div class="item-desc">${escapeHtml(ex.desc)}</div>
            <div class="item-actions">
              ${owned
                ? '<span class="tag-chip veg">✓ В коллекции</span>'
                : `<button type="button" class="btn-soft small ${canBuy ? 'chest-open-btn' : ''}" data-buy-merch="${ex.id}" ${canBuy ? '' : 'disabled'}>Купить · ${ex.price} 🪙</button>`
              }
            </div>
          </div>
        `;
        const btn = card.querySelector('[data-buy-merch]');
        if (btn) btn.addEventListener('click', () => buyMerchantItem(ex, stock.wkKey));
        cafeBoardModalBodyEl.appendChild(card);
      });
    } else {
      const allDone = document.createElement('p');
      allDone.className = 'drawer-intro';
      allDone.textContent = '🌟 Ты уже собрала все 6 эксклюзивных диковинок Тётушки Миры! Остались уютные дорожные припасы выходного дня.';
      cafeBoardModalBodyEl.appendChild(allDone);
    }

    const hSup = document.createElement('div');
    hSup.className = 'shop-section-title';
    hSup.textContent = '🎒 Дорожные запасы выходного дня';
    cafeBoardModalBodyEl.appendChild(hSup);

    stock.supplies.forEach((sup) => {
      const bought = Boolean(state.merchantPurchases?.[`${stock.wkKey}:${sup.id}`]);
      const canBuy = !bought && state.coins >= sup.price;
      const card = document.createElement('div');
      card.className = `item-card${bought ? ' equipped-card' : ''}`;
      card.innerHTML = `
        <div class="item-thumb" style="font-size:28px">${sup.icon}</div>
        <div class="item-meta">
          <div class="item-title">${escapeHtml(sup.name)}</div>
          <div class="item-desc">${escapeHtml(sup.desc)}</div>
          <div class="item-actions">
            ${bought
              ? '<span class="tag-chip veg">✓ Куплено на этих выходных</span>'
              : `<button type="button" class="btn-soft small ${canBuy ? 'chest-open-btn' : ''}" data-buy-sup="${sup.id}" ${canBuy ? '' : 'disabled'}>Взять · ${sup.price} 🪙</button>`
            }
          </div>
        </div>
      `;
      const btn = card.querySelector('[data-buy-sup]');
      if (btn) btn.addEventListener('click', () => buyMerchantItem(sup, stock.wkKey));
      cafeBoardModalBodyEl.appendChild(card);
    });
  }

  // ===== Weekly Mini-Goals («📅 Цели недели» inside «🎁 Сундуки»!) =====
  function getIsoWeekKey(now = Date.now()) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    const dayNum = d.getDay(); // Israel week: Sun=0 .. Sat=6
    d.setDate(d.getDate() - dayNum); // Sunday start of current week
    return `W-${getLocalDayKey(d.getTime())}`;
  }

  function getMsUntilNextWeek(now = Date.now()) {
    const d = new Date(now);
    const dayNum = d.getDay();
    const nextSun = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (7 - dayNum), 0, 0, 0, 0);
    return Math.max(0, nextSun.getTime() - now);
  }

  function ensureWeeklyGoals(now = Date.now()) {
    const weekKey = getIsoWeekKey(now);
    if (!state.weeklyGoals || state.weeklyGoals.weekKey !== weekKey || !Array.isArray(state.weeklyGoals.goals)) {
      state.weeklyGoals = {
        weekKey,
        bonusClaimed: false,
        goals: [
          { id: 'wk_harvest', icon: '🌿', title: 'Собрать урожай (цветы или грядки)', target: 8, progress: 0, rewardCoins: 35, rewardSun: 1, claimed: false },
          { id: 'wk_cook',    icon: '🍲', title: 'Приготовить блюда на кухне',       target: 4, progress: 0, rewardCoins: 40, rewardSun: 1, claimed: false },
          { id: 'wk_cafe',    icon: '☕', title: 'Обслужить гостей в Кафешке',        target: 4, progress: 0, rewardCoins: 45, rewardSun: 1, claimed: false },
          { id: 'wk_cats',    icon: '🐾', title: 'Погладить котиков (или открыть сундук)', target: 6, progress: 0, rewardCoins: 35, rewardSun: 1, claimed: false }
        ]
      };
    }
    return state.weeklyGoals;
  }

  // One goal gives coins, the chest is only for all four: say it every time
  function weeklyChestNote(wg, isDone) {
    const left = wg.goals.filter((x) => !isDone(x)).length;
    return left > 0 ? `До сундука осталось целей: ${left}.` : 'Все четыре выполнены, забирай там же сундук!';
  }

  function advanceWeeklyGoal(goalId, delta = 1) {
    if (!delta || delta <= 0) return;
    const wg = ensureWeeklyGoals();
    const g = wg.goals.find((x) => x.id === goalId);
    if (!g || g.claimed) return;
    const prevDone = g.progress >= g.target;
    g.progress = Math.min(g.target, (g.progress || 0) + delta);
    if (!prevDone && g.progress >= g.target) {
      showToast(`📅 Цель недели выполнена: «${g.title}»! ${g.rewardCoins} 🪙 ждут в «Сундуки → Цели недели». ${weeklyChestNote(wg, (x) => x.progress >= x.target)}`);
    }
  }

  // ===== Daily tasks: three different ones every day, a chest for all three =====
  const DAILY_TASKS = {
    pots:  { group: 'garden', ico: 'leaf', target: 2, label: 'Собрать цветы', hint: 'Собери созревшие растения в оранжерее.', act: () => switchZone('greenhouse') },
    beds:  { group: 'garden', ico: 'room-ogorod', target: 2, label: 'Собрать урожай', hint: 'Собери созревшие овощи с грядок в огороде.', act: () => switchZone('ogorod') },
    plant: { group: 'garden', ico: 'room-greenhouse', target: 2, label: 'Посадить растения', hint: 'Посади что-нибудь в горшок или на грядку.', act: () => switchZone('greenhouse') },
    water: { group: 'garden', ico: 'water', target: 2, label: 'Полить растения', hint: 'Нажми на растущее растение, пока в лейке есть вода.', ok: () => (state.breakWatersLeft || 0) >= 2, act: () => switchZone('greenhouse') },
    cook:  { group: 'food', ico: 'room-kitchen', target: 2, label: 'Приготовить блюда', hint: 'Приготовь на кухне и забери готовое.', act: () => switchZone('kitchen') },
    serve: { group: 'food', ico: 'room-cafe', target: 2, label: 'Накормить гостей', hint: 'Подай гостям в кафешке то, что они просят, и забери оплату.', act: () => switchZone('cafe') },
    dod:   { group: 'food', ico: 'tea', target: 1, label: 'Подать блюдо дня', hint: 'Какое блюдо сегодня главное, написано в «Вестнике».', act: () => switchZone('cafe') },
    pet:   { group: 'cats', ico: 'paw', target: 3, label: 'Погладить котиков', hint: 'Нажми на котика в любой комнате.', act: () => switchZone('greenhouse') },
    feed:  { group: 'cats', ico: 'heart', target: 1, label: 'Угостить котика', hint: 'Журнал, вкладка «Коты», кнопка «Угостить».', act: () => { activeAlbumTab = 'cats'; openDrawer('album'); } },
    study: { group: 'other', ico: 'sun', target: 1, label: 'Сдать учёбу', hint: 'Кнопка «Сдать учёбу» наверху.', act: () => openStudyModal() },
    decor: { group: 'other', ico: 'layout', target: 1, label: 'Переставить мебель', hint: 'Открой «Мебель» и передвинь любую вещь.', act: () => openDrawer('layout') }
  };

  // The choice depends only on the date, so a reload never changes the tasks
  function rollDailyTasks(dayKey, previous) {
    const pick = (list, salt) => list[simpleDayHash(`task:${dayKey}:${salt}`) % list.length];
    const groups = ['garden', 'food', 'cats', 'other'];
    // One of the four kinds rests today
    const resting = pick(groups, 'rest');
    return groups.filter((g) => g !== resting).map((g) => {
      const all = Object.keys(DAILY_TASKS).filter((id) => DAILY_TASKS[id].group === g && (!DAILY_TASKS[id].ok || DAILY_TASKS[id].ok()));
      const fresh = all.filter((id) => !previous.includes(id));
      const id = pick(fresh.length > 0 ? fresh : all, g);
      return { id, progress: id === 'study' && state.streak?.lastStudyDay === dayKey ? 1 : 0 };
    });
  }

  function ensureDailyTasks(now = Date.now()) {
    const dayKey = getLocalDayKey(now);
    const cur = state.dailyTasks;
    const valid = cur && Array.isArray(cur.list) && cur.list.length === 3 && cur.list.every((t) => t && DAILY_TASKS[t.id]);
    if (!valid || cur.dayKey !== dayKey) {
      const previous = valid ? cur.list.map((t) => t.id) : [];
      state.dailyTasks = { dayKey, list: rollDailyTasks(dayKey, previous), chest: null };
    }
    return state.dailyTasks;
  }

  function advanceDailyTask(id, delta = 1) {
    const day = ensureDailyTasks();
    const t = day.list.find((x) => x.id === id);
    if (!t || t.progress >= DAILY_TASKS[id].target) return;
    t.progress = Math.min(DAILY_TASKS[id].target, t.progress + delta);
    if (t.progress >= DAILY_TASKS[id].target) {
      const left = day.list.filter((x) => x.progress < DAILY_TASKS[x.id].target).length;
      if (left > 0) {
        showToast(`✅ Задание дня выполнено: «${DAILY_TASKS[id].label}». Осталось ${left}, и получишь сундук!`);
      } else if (!day.chest) {
        const [granted] = awardNextRotatingChest(1);
        day.chest = granted;
        SFX.sunburst();
        showToast(`🎁 Все три задания дня выполнены! Получен ${CHESTS[granted]?.name || 'сундук'}!`);
        renderHud();
      }
      saveState();
    }
    refreshHudTaskBoard();
  }

  function getReadyWeeklyGoalCount() {
    const wg = ensureWeeklyGoals();
    let ready = wg.goals.filter((g) => !g.claimed && (g.progress || 0) >= g.target).length;
    const allClaimed = wg.goals.every((g) => g.claimed);
    if (allClaimed && !wg.bonusClaimed) ready += 1;
    return ready;
  }

  function claimWeeklyGoal(goalId) {
    const wg = ensureWeeklyGoals();
    const g = wg.goals.find((x) => x.id === goalId);
    if (!g || g.claimed || (g.progress || 0) < g.target) return;
    g.claimed = true;
    state.coins += g.rewardCoins;
    addEarnedCoinsStat(g.rewardCoins);
    state.sunlight = (state.sunlight || 0) + g.rewardSun;
    addXp(16);
    SFX.sunburst();
    showToast(`📅 Цель недели закрыта! +${g.rewardCoins} 🪙 · +${g.rewardSun} ☀️ · +16 XP. ${weeklyChestNote(wg, (x) => x.claimed)}`);
    renderHud();
    if (activeDrawer === 'chests') renderDrawerContent();
    saveState();
  }

  function claimWeeklyBonusChest() {
    const wg = ensureWeeklyGoals();
    if (wg.bonusClaimed || !wg.goals.every((g) => g.claimed)) return;
    const [grantedTier] = awardNextRotatingChest(1);
    wg.bonusClaimed = true;
    const chestDef = CHESTS[grantedTier] || CHESTS.dish;
    addXp(25);
    SFX.sunburst();
    showToast(`🎁 Все цели недели выполнены! Получен ${chestDef.name} (+25 XP)!`);
    renderHud();
    if (activeDrawer === 'chests') renderDrawerContent();
    saveState();
  }

  function getReadyAchievements(st = state) {
    const ready = [];
    ACHIEVEMENTS.forEach((ach) => {
      const readyCount = countReadyTiersForTrack(ach, st);
      if (readyCount > 0) {
        const tier = getAchievementClaimedTier(ach.id, st);
        ready.push({
          ach,
          tier,
          target: getAchievementTarget(ach, tier),
          val: ach.getVal(st),
          readyCount,
          chest: getAchievementChest(ach, tier)
        });
      }
    });
    return ready;
  }

  function getReadyAchievementRewardCount(st = state) {
    return getReadyAchievements(st).reduce((sum, item) => sum + item.readyCount, 0);
  }

  function getTotalChestNotifications() {
    const c = state.chests || {};
    const unopened = CHEST_ROTATION.reduce((sum, t) => sum + (c[t] || 0), 0);
    return unopened + getReadyAchievementRewardCount() + getReadyWeeklyGoalCount();
  }

  let lastNotifiedReadyAch = 0;
  function checkAchievementToast() {
    const readyNow = getReadyAchievementRewardCount();
    if (readyNow > lastNotifiedReadyAch) {
      showToast('🎁 Новое достижение выполнено! Открой «Сундуки» внизу и забери награду!');
    }
    lastNotifiedReadyAch = readyNow;
  }

  function claimAchievement(achId) {
    const ach = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) return;
    if (!state.achievementTiers || typeof state.achievementTiers !== 'object') {
      state.achievementTiers = {};
    }
    const tier = getAchievementClaimedTier(achId);
    const target = getAchievementTarget(ach, tier);
    if (ach.getVal(state) < target) return;

    const prevScroll = drawerBodyEl ? drawerBodyEl.scrollTop : 0;
    state.achievementTiers[achId] = tier + 1;
    let grantedTier = getAchievementChest(ach, tier);
    if ((state.forcedDishChestsLeft || 0) > 0) {
      grantedTier = 'dish';
      state.forcedDishChestsLeft = Math.max(0, (state.forcedDishChestsLeft || 0) - 1);
    }
    state.chests[grantedTier] = (state.chests[grantedTier] || 0) + 1;
    lastNotifiedReadyAch = getReadyAchievementRewardCount();
    SFX.sunburst();
    const chestDef = CHESTS[grantedTier];
    const nextTarget = getAchievementTarget(ach, tier + 1);
    const nextTitle = getAchievementTitle(ach, tier + 1);
    showToast(`🎁 Получен ${chestDef.name}! Новый этап ${ach.icon} «${nextTitle}» (цель: ${nextTarget.toLocaleString('ru-RU')})`);
    renderHud();
    if (activeDrawer === 'chests') {
      renderDrawerContent();
      if (drawerBodyEl) drawerBodyEl.scrollTop = prevScroll;
    }
    saveState();
  }

  let chestRevealTimer = null;
  let activeChestSession = null;
  let chestRevealedAt = 0;

  function clearChestSession() {
    if (chestRevealTimer) {
      clearTimeout(chestRevealTimer);
      chestRevealTimer = null;
    }
    if (activeChestSession?.decayTimer) {
      clearInterval(activeChestSession.decayTimer);
      activeChestSession.decayTimer = null;
    }
    activeChestSession = null;
  }

  function closeChestModal() {
    clearChestSession();
    if (chestModalEl) chestModalEl.hidden = true;
  }

  // v159: Weighted Chest Drop Mechanics (25% Main Prize + 75% Treasure/Buffs/Water/Freeze/Jackpots = 100.000%!)
  const CHEST_MAIN_PRIZE_PROB = 0.25;
  const CHEST_TREASURE_TABLE = [
    // Temporary 30-min buffs (10.000%)
    { id: 'boost_growth',   weight: 5.000, icon: '🌱', label: 'Удвоенный рост ×2 на 30 мин!',           boostMin: 30, desc: 'Все растения, грядки, плита и гости ускоряются в 2 раза на полчаса!' },
    { id: 'boost_coins',    weight: 5.000, icon: '🪙', label: 'Удвоенные монетки ×2 на 30 мин!',        coinBuffPct: 1.0, coinBuffMin: 30, desc: 'Все монетки с урожая, кафе и поглаживаний удваиваются на 30 минут!' },
    // Coins & Sunlight tiers (40.000%)
    { id: 'coins_50',       weight: 10.000, icon: '🪙', label: 'Кошелёк на 50 монет!',                  coins: 50 },
    { id: 'sun_15',         weight: 10.000, icon: '☀️', label: 'Пучок 15 солнышек!',                    sun: 15 },
    { id: 'coins_150',      weight: 5.500,  icon: '🪙', label: 'Мешочек на 150 монет!',                 coins: 150 },
    { id: 'sun_30',         weight: 5.500,  icon: '☀️', label: 'Тёплый луч · 30 солнышек!',             sun: 30 },
    { id: 'coins_300',      weight: 2.500,  icon: '💰', label: 'Увесистая шкатулка · 300 монет!',       coins: 300 },
    { id: 'sun_60',         weight: 2.500,  icon: '☀️', label: 'Солнечный фонарик · 60 солнышек!',      sun: 60 },
    { id: 'coins_500',      weight: 1.500,  icon: '💰', label: 'Богатый клад · 500 монет!',             coins: 500, rare: true },
    { id: 'sun_120',        weight: 1.500,  icon: '🌞', label: 'Сияющий резерв · 120 солнышек!',        sun: 120, rare: true },
    { id: 'coins_1000',     weight: 0.450,  icon: '👑', label: 'Редкий сундук золота · 1 000 монет!',   coins: 1000, rare: true },
    { id: 'sun_300',        weight: 0.450,  icon: '🌟', label: 'Редкое солнце · 300 солнышек!',         sun: 300, rare: true },
    { id: 'jackpot_coins',  weight: 0.050,  icon: '🏆', label: 'ДЖЕКПОТ! 5 000 монет!',                 coins: 5000, jackpot: 'jackpot', desc: 'Невероятная удача (шанс 0.05%) — целых 5 000 монет прямо в копилку!' },
    { id: 'jackpot_sun',    weight: 0.050,  icon: '🏆', label: 'ДЖЕКПОТ! 550 солнышек!',                sun: 550, jackpot: 'jackpot', desc: 'Невероятная удача (шанс 0.05%) — 550 солнечных лучей на любые посадки!' },
    // Watering charges, Combos, Free Freeze & Mega-Jackpot (25.000% — incl. +1% on 5 waters for exact 100.000%!)
    { id: 'water_5',        weight: 11.000, icon: '💧', label: 'Роса для лейки · +5 поливов!',          waters: 5 },
    { id: 'water_10',       weight: 5.000,  icon: '💧', label: 'Полная лейка · +10 поливов!',           waters: 10 },
    { id: 'water_17',       weight: 2.800,  icon: '💧', label: 'Дождевой кувшин · +17 поливов!',        waters: 17 },
    { id: 'water_25',       weight: 1.200,  icon: '💦', label: 'Хрустальный родник · +25 поливов!',     waters: 25, rare: true },
    { id: 'water_50',       weight: 0.200,  icon: '🌊', label: 'Водопад оранжереи · +50 поливов!',      waters: 50, rare: true },
    { id: 'combo_1',        weight: 3.000,  icon: '🎁', label: 'Уютный набор хозяйки!',                 coins: 100, sun: 25, waters: 10, desc: '100 монет, 25 солнышек и 10 поливов.' },
    { id: 'combo_2',        weight: 0.800,  icon: '✨', label: 'Большой набор оранжереи!',              coins: 200, sun: 60, waters: 13, rare: true, desc: '200 монет, 60 солнышек и 13 поливов.' },
    { id: 'combo_3',        weight: 0.500,  icon: '🌟', label: 'Королевский набор хозяйки!',            coins: 300, sun: 100, waters: 20, rare: true, desc: '300 монет, 100 солнышек и 20 поливов.' },
    { id: 'free_freeze',    weight: 0.499,  icon: '🧊', label: 'Халявная заморозка на 1 день!',         freezeTokens: 1, rare: true, desc: 'Бесплатный жетон заморозки — хранится в «🔥 Серия и защита» и бережёт цветы, котов и серию!' },
    { id: 'mega_jackpot',   weight: 0.001,  icon: '👑', label: 'МЕГА-ДЖЕКПОТИЩЕ!! 5 000 🪙 + 1 000 ☀️ + 100 💧!', coins: 5000, sun: 1000, waters: 100, jackpot: 'mega_jackpot', desc: 'Шанс 0.001% — легендарный выигрыш один на сто тысяч сундуков!!' }
  ];

  const MELODY_PRIZE_SLOT = 'water_5';

  function rollChestTreasure() {
    const totalW = CHEST_TREASURE_TABLE.reduce((sum, e) => sum + e.weight, 0);
    let r = Math.random() * totalW;
    for (let i = 0; i < CHEST_TREASURE_TABLE.length; i += 1) {
      r -= CHEST_TREASURE_TABLE[i].weight;
      if (r <= 0) return { kind: 'treasure', loot: { ...CHEST_TREASURE_TABLE[i] } };
    }
    return { kind: 'treasure', loot: { ...CHEST_TREASURE_TABLE[0] } };
  }

  // Dedicated 4-Chest Reward Picker (v159):
  // - 25% chance: Chest's signature Main Prize (locked dish / decor / seed / cat)
  // - 75% chance (or fallback if category complete): Weighted Treasure/Buffs/Water/Freeze/Jackpots table!
  function pickChestReward(chestType = 'dish') {
    const seasonOf = (x) => x.season || x.item?.season || null;
    const tierOf = (x) => x.chestTier || x.item?.chestTier || 'floral';
    // Keep main-prize probability (25%) unchanged; inside each pool weight by active holiday/season + gentle tier progression.
    // Off-season and future-holiday items NEVER drop to 0% — they just drop less often than the active season!
    const pickWeightedBySeasonAndTier = (everything, filterFn) => {
      const matched = everything.filter(filterFn);
      if (!matched.length) return null;
      return pickWeighted(matched, (x) => getSeasonalWeight(seasonOf(x)) * (TIER_WEIGHTS[tierOf(x)] || 1.0));
    };

    if (Math.random() < CHEST_MAIN_PRIZE_PROB) {
      if (chestType === 'dish') {
        const unlockedRecipeIds = new Set(state.unlockedDishes || []);
        const coveredPlants = new Set();
        Object.values(KITCHEN_RECIPES).forEach((rec) => {
          if (!rec.forCats && (rec.starter || unlockedRecipeIds.has(rec.id))) {
            Object.keys(rec.ingredients || {}).forEach((pid) => coveredPlants.add(pid));
          }
        });
        const isEligibleDish = (d) => !d.merchantOnly && !unlockedRecipeIds.has(d.id) && !d.starter && isRecipeUnlocked(d);
        const allDishes = Object.values(KITCHEN_RECIPES);
        const itemUnused = pickWeightedBySeasonAndTier(
          allDishes,
          (d) => isEligibleDish(d) && Object.keys(d.ingredients || {}).some((pid) => !coveredPlants.has(pid))
        );
        const item = itemUnused || pickWeightedBySeasonAndTier(allDishes, isEligibleDish);
        if (item) return { kind: 'dish', item };
      } else if (chestType === 'decor') {
        const isLockedDecor = isChestDecorLocked;
        const allDecor = getAllChestDecorEntries();
        // Clothes are few among the decor, so every third decor prize is reserved for the wardrobe
        const clothes = Math.random() < 1 / 3 ? pickWeightedBySeasonAndTier(allDecor, (d) => d.room === 'wardrobe' && isLockedDecor(d)) : null;
        const item = clothes || pickWeightedBySeasonAndTier(allDecor, isLockedDecor);
        if (item) return { kind: 'decor', item };
      } else if (chestType === 'seed') {
        const item = pickWeightedBySeasonAndTier(
          Object.values(PLANTS),
          (p) => !p.merchantOnly && p.unlockType !== 'starter' && !isPlantUnlocked(p.id)
        );
        if (item) return { kind: 'seed', item };
      } else if (chestType === 'cat') {
        const item = pickWeightedBySeasonAndTier(
          Object.values(CATS),
          (c) => !isCatUnlocked(c.id)
        );
        if (item) return { kind: 'cat', item };
      }
    }

    const treasure = rollChestTreasure();
    // A new melody is a prize of its own: it takes the place of the most common drop
    if (treasure.loot.id === MELODY_PRIZE_SLOT) {
      const track = tryUnlockBonusMelody(1);
      if (track) return { kind: 'treasure', loot: { icon: '🎵', label: `Мелодия «${track.name}»!`, desc: 'Новая мелодия уже ждёт в музыкальной комнате.' } };
    }
    return treasure;
  }

  function recordSurpriseKind(kind) {
    if (state.lastChestKind === kind) {
      state.chestStreakCount = (state.chestStreakCount || 0) + 1;
    } else {
      state.lastChestKind = kind;
      state.chestStreakCount = 1;
    }
  }

  // ===== Rotating 7-Subject Study Flashcards Gate for Opening Chests (v105) =====
  // Strictly built from Valya's real studied HIT Semester A courses (GoodNotes notebooks & completed labs).
  const STUDY_SUBJECTS = [
    { id: 'elec',    icon: '⚡', label: 'Электротехника',      he: 'מבוא להנדסת חשמל', accent: 'subj-elec' },
    { id: 'pde',     icon: '🌊', label: 'УЧП · מד״ח',          he: 'מד״ח 20172',         accent: 'subj-pde' },
    { id: 'prob',    icon: '🎲', label: 'Вероятности',          he: 'הסתברות 20021',      accent: 'subj-prob' },
    { id: 'complex', icon: '🌀', label: 'Комплексные',          he: 'פונקציות מרוכבות',   accent: 'subj-complex' },
    { id: 'phys3',   icon: '⚛️', label: 'Физика 3 · Кванты',    he: 'פיזיקה 3',           accent: 'subj-phys3' },
    { id: 'lab2',    icon: '🔬', label: 'Лаб. физики 2',        he: 'מעבדה פיזיקה 2',     accent: 'subj-lab2' },
    { id: 'code',    icon: '💻', label: 'MATLAB и Python',      he: 'כלי תוכנה 50245',    accent: 'subj-code' }
  ];

  const STUDY_SUBJECT_MAP = STUDY_SUBJECTS.reduce((acc, s) => {
    acc[s.id] = s;
    return acc;
  }, {});

  // Questions, answers and explanations are in Hebrew, as in her courses. oldKey is the hash of the former Russian question.
  const STUDY_FLASHCARDS_BANK = [
    {"id":"elec-01","subject":"elec","oldKey":"uksx1b","topic":"תבנין ואיפוס מקורות","q":"כדי למצוא את התנגדות תבנין R_Th (ללא מקורות תלויים), מה עושים עם המקורות הבלתי תלויים?","options":["מקור מתח מוחלף בקצר, מקור זרם מוחלף בנתק","מקור מתח מוחלף בנתק, מקור זרם מוחלף בקצר","שני סוגי המקורות מוחלפים בקצר","שני סוגי המקורות מוחלפים בנתק"],"correct_index":0,"explain":"איפוס מתח V = 0 פירושו קצר, ואיפוס זרם I = 0 פירושו נתק בענף."},
    {"id":"elec-02","subject":"elec","oldKey":"9kfzg0","topic":"מצב מתמיד ב-DC (t → ∞)","q":"במעגל עם מקור קבוע (DC) עבר זמן רב (t → ∞). איך מתנהגים הסליל L והקבל C?","options":["הסליל L הוא נתק, הקבל C הוא קצר","הסליל L הוא קצר, הקבל C הוא נתק","שני הרכיבים מתנהגים כנתק","שני הרכיבים מתנהגים כקצר"],"correct_index":1,"explain":"ב-DC הנגזרות מתאפסות: v_L = L·di/dt = 0 (קצר) וגם i_C = C·dv/dt = 0 (נתק)."},
    {"id":"elec-03","subject":"elec","oldKey":"1k4yfae","topic":"מיתוג ברגע t = 0⁺","q":"ברגע המיתוג t = 0⁺, אילו שני גדלים אינם יכולים להשתנות בקפיצה (ללא הלמים אינסופיים)?","options":["המתח על הסליל v_L והזרם בקבל i_C","המתח על הקבל v_C והזרם בסליל i_L","הזרם בנגד i_R והמתח על הסליל v_L","כל המתחים והזרמים במעגל רציפים"],"correct_index":1,"explain":"האנרגיה אגורה ב-v_C (½Cv²) וב-i_L (½Li²), ולכן v_C(0⁺) = v_C(0⁻) וגם i_L(0⁺) = i_L(0⁻). לעומתם v_L ו-i_C יכולים לקפוץ."},
    {"id":"elec-04","subject":"elec","oldKey":"182i1j","topic":"קבוע הזמן τ במעגלי RC ו-RL","q":"מהם קבועי הזמן τ של מעגלי RC ו-RL מסדר ראשון?","options":["τ_RC = R/C, τ_RL = R·L","τ_RC = R·C, τ_RL = L/R","τ_RC = C/R, τ_RL = R/L","τ_RC = R·C, τ_RL = R·L"],"correct_index":1,"explain":"במעגל RC מתקיים τ = R_Th·C, ובמעגל RL מתקיים τ = L/R_Th. ככל שההתנגדות ב-RL גדולה יותר, הזרם דועך מהר יותר."},
    {"id":"elec-05","subject":"elec","oldKey":"c6xrlc","topic":"מעגל RLC מסדר שני · ריסון","q":"במעגל RLC מסדר שני התקבל α < ω₀ (מקדם הריסון קטן מתדר התהודה). איזה משטר זה?","options":["ריסון יתר (שני שורשים ממשיים)","ריסון קריטי (שורש ממשי כפול)","תת-ריסון (שורשים מרוכבים, סינוס דועך)","תנודות לא דועכות באמפליטודה קבועה"],"correct_index":2,"explain":"כאשר α < ω₀ שורשי המשוואה האופיינית הם צמודים מרוכבים: −α ± jω_d, ולכן מתקבלות תנודות דועכות."},
    {"id":"elec-06","subject":"elec","oldKey":"48dp28","topic":"אימפדנסים ב-AC (פאזורים)","q":"מהם האימפדנסים של סליל L וקבל C במישור הפאזורים בתדר ω?","options":["Z_L = 1/(jωL), Z_C = jωC","Z_L = jωL, Z_C = 1/(jωC) = −j/(ωC)","Z_L = ωL, Z_C = 1/(ωC) (שניהם ממשיים)","Z_L = −jωL, Z_C = +j/(ωC)"],"correct_index":1,"explain":"הנגזרת d/dt הופכת לכפל ב-jω, ולכן Z_L = jωL (פאזה +90°) וכן Z_C = 1/(jωC) = −j/(ωC) (פאזה −90°)."},
    {"id":"elec-07","subject":"elec","oldKey":"18ggqt7","topic":"הספק מרוכב S = P + jQ","q":"איזו נוסחה נותנת את ההספק המרוכב S בפאזורי RMS (בלי ליפול במלכודת הצמוד)?","options":["S = V · I (מכפלה רגילה של פאזורים)","S = V · I* (המתח כפול הצמוד המרוכב של הזרם)","S = |V| · |I| ללא התחשבות בפאזות","S = V* · I (הצמוד של המתח כפול הזרם)"],"correct_index":1,"explain":"רק S = V_rms · I_rms* נותן את הזווית הנכונה φ = θ_V − θ_I ואת הסימן הנכון של ההספק הריאקטיבי Q."},
    {"id":"elec-08","subject":"elec","oldKey":"18j2cm5","topic":"הסימן של Q · מאחר ומקדים","q":"העומס השראתי (הזרם מפגר אחרי המתח, Lagging / מאחר). מה הסימן של ההספק הריאקטיבי Q שלו?","options":["Q > 0 (חיובי, העומס צורך הספק ריאקטיבי)","Q < 0 (שלילי)","Q = 0 (הספק ריאקטיבי קיים רק בנגדים)","הסימן של Q תלוי רק בתדר ω"],"correct_index":0,"explain":"עומס השראתי (Lagging / מאחר) נותן Q > 0, ועומס קיבולי (Leading / מקדים) נותן Q < 0."},
    {"id":"elec-09","subject":"elec","oldKey":"ws33wx","topic":"העברת הספק מרבי ב-AC","q":"למעגל תבנין יש אימפדנס Z_Th = R_Th + jX_Th. איזה עומס Z_L יש לחבר כדי לקבל הספק ממשי מרבי?","options":["Z_L = Z_Th (שווה בדיוק)","Z_L = Z_Th* = R_Th − jX_Th (הצמוד המרוכב)","Z_L = R_Th (התנגדות בלבד, ללא jX)","Z_L = −Z_Th"],"correct_index":1,"explain":"החלק המדומה −jX_Th מבטל את ההיגב +jX_Th של המעגל, ונשארת רק ההתנגדות R_Th."},
    {"id":"elec-10","subject":"elec","oldKey":"14nddxy","topic":"סופרפוזיציה בתדרים שונים","q":"במעגל פועלים שני מקורות בתדרים שונים ω₁ ≠ ω₂ (למשל DC + AC). איך מוצאים את הזרם הכולל i(t)?","options":["מחברים ישירות את הפאזורים ואז עוברים לזמן","מחשבים פאזור לכל תדר בנפרד, מעבירים כל אחד לזמן i₁(t), i₂(t) ורק אז מחברים","לוקחים את התדר הממוצע (ω₁ + ω₂)/2 לשני המקורות","מחליפים את שני המקורות במקור אחד בתדר max(ω₁, ω₂)"],"correct_index":1,"explain":"פאזורים בתדרים שונים מסתובבים במהירויות שונות, ולכן אסור לחבר אותם ישירות. מחברים רק במישור הזמן."},
    {"id":"pde-01","subject":"pde","oldKey":"ianmfv","topic":"סדר של מד״ח · המלכודת u_xy","q":"מהו הסדר של המשוואה u_x + 3·u_xy + u² = 0?","options":["סדר ראשון (כי u_x מופיע בחזקה ראשונה)","סדר שני (בגלל הנגזרת המעורבת u_xy)","סדר שלישי (1 + 2 = 3)","הסדר אינו מוגדר בגלל האיבר u²"],"correct_index":1,"explain":"הנגזרת המעורבת u_xy = ∂²u/(∂x∂y) היא נגזרת מסדר שני, ואסור לפספס אותה."},
    {"id":"pde-02","subject":"pde","oldKey":"e4sjzq","topic":"שיטת האופייניים · Δ(s)","q":"נתונה מד״ח קווזי-ליניארית a·u_x + b·u_y = c עם עקום התחלתי Γ(s) = (f₁(s), f₂(s), f₃(s)). מתי מובטח פתרון יחיד בסביבת Γ?","options":["כאשר דטרמיננטת הטרנסוורסליות Δ(s) = a·f₂′ − b·f₁′ ≠ 0 על Γ","כאשר Δ(s) = 0 זהותית על כל העקום Γ","כאשר c = 0 (משוואה הומוגנית)","תמיד, לכל עקום חלק Γ"],"correct_index":0,"explain":"התנאי Δ(s) ≠ 0 אומר שהעקום ההתחלתי חוצה את האופייניים ולא משיק להם, ולכן הפתרון יחיד."},
    {"id":"pde-03","subject":"pde","oldKey":"1u2zagz","topic":"שיטת האופייניים · Δ(s) = 0","q":"מה קורה לבעיית קושי של מד״ח קווזי-ליניארית אם Δ(s) = 0 על כל העקום ההתחלתי?","options":["תמיד קיים פתרון והוא יחיד","יש אינסוף פתרונות (אם Γ עצמו אופייני) או שאין פתרון כלל","הפתרון חייב להיות u ≡ 0","המשוואה הופכת לליניארית מסדר שני"],"correct_index":1,"explain":"כאשר Δ = 0 העקום ההתחלתי משיק לשדה האופייניים: אם התנאי עקבי יש אינסוף פתרונות, ואם לא, אין אף פתרון."},
    {"id":"pde-04","subject":"pde","oldKey":"dahjqe","topic":"שטורם–ליוביל · גורם אינטגרציה","q":"מדוע כופלים את המשוואה a₂(x)y″ + a₁(x)y′ + (a₀(x) + λ)y = 0 בגורם האינטגרציה μ(x) = (1/a₂)·exp(∫(a₁/a₂)dx)?","options":["כדי לסלק את הפרמטר λ מהמשוואה","כדי להביא אותה לצורה הצמודה לעצמה (p(x)y′)′ + (q(x) + λr(x))y = 0 ולמצוא את המשקל r(x)","כדי לאפס את תנאי השפה","כדי להפוך את המד״ר למשוואה אלגברית"],"correct_index":1,"explain":"אחרי הכפל ב-μ(x) המשוואה מתקבלת בצורת שטורם–ליוביל, ומיד רואים את פונקציית המשקל r(x) = μ(x)."},
    {"id":"pde-05","subject":"pde","oldKey":"mebmbc","topic":"שטורם–ליוביל · אורתוגונליות","q":"בבעיית שטורם–ליוביל רגולרית עם משקל r(x), מה הקשר בין שתי פונקציות עצמיות y_n ו-y_m כאשר λ_n ≠ λ_m?","options":["∫ y_n(x)·y_m(x) dx = 0 (ללא משקל)","∫ r(x)·y_n(x)·y_m(x) dx = 0 (אורתוגונליות עם המשקל r(x))","הן תלויות ליניארית","מכפלתן שווה לקבוע λ_n − λ_m"],"correct_index":1,"explain":"זה היתרון הגדול של צורת שטורם–ליוביל: פונקציות עצמיות של ערכים עצמיים שונים אורתוגונליות ביחס למשקל r(x)."},
    {"id":"pde-06","subject":"pde","oldKey":"w7f6b3","topic":"המלכודת של נוימן טהור","q":"בבעיה y″ + λy = 0 עם תנאי נוימן y′(0) = 0, y′(L) = 0, האם λ₀ = 0 הוא ערך עצמי?","options":["לא, עבור λ = 0 יש תמיד רק הפתרון הטריוויאלי y ≡ 0","כן, עבור λ₀ = 0 יש פונקציה עצמית לא טריוויאלית y₀(x) = 1 (קבוע)","כן, עם הפונקציה העצמית y₀(x) = x","רק אם L = π"],"correct_index":1,"explain":"הנגזרת של קבוע היא 0 בשני הקצוות, ולכן בתנאי נוימן טהורים לא שוכחים את λ₀ = 0 ואת y₀ = 1."},
    {"id":"pde-07","subject":"pde","oldKey":"1h12zbh","topic":"דיריכלה טהור · λ = 0","q":"בבעיה y″ + λy = 0 עם תנאי דיריכלה y(0) = 0, y(L) = 0, האם λ = 0 הוא ערך עצמי?","options":["כן, עם הפונקציה y(x) = 1","לא: מ-y = Ax + B ומ-y(0) = y(L) = 0 נובע A = B = 0 (רק הפתרון הטריוויאלי)","כן, עם הפונקציה y(x) = sin(x)","רק אם L > 1"],"correct_index":1,"explain":"ישר Ax + B שעובר דרך (0, 0) ודרך (L, 0) חייב להיות אפס, ולכן λ = 0 אינו ערך עצמי."},
    {"id":"pde-08","subject":"pde","oldKey":"1h1ok39","topic":"משוואת החום · המלכודת של k","q":"משוואת החום נתונה בצורה u_xx = 4·u_t. מהו מקדם הדיפוזיה k בצורה הסטנדרטית u_t = k·u_xx?","options":["k = 4","k = 1/4","k = 2","k = −4"],"correct_index":1,"explain":"מלכודת קלאסית במבחן: מחלקים ב-4 ומקבלים u_t = (1/4)·u_xx, ולכן k = 1/4."},
    {"id":"pde-09","subject":"pde","oldKey":"ohd5ix","topic":"משוואת החום · תנאי שפה לא הומוגניים","q":"קצות המוט מוחזקים בטמפרטורות שונות מאפס: u(0, t) = −2, u(1, t) = 6. איך עוברים לתנאי שפה הומוגניים לצורך הפרדת משתנים?","options":["מציבים −2 ו-6 ישירות בטור הסינוסים","כותבים u(x, t) = w(x) + v(x, t), כאשר w(x) = 8x − 2 הוא הפתרון העמיד (w″ = 0)","מחליפים את u ב-u + 4","גוזרים את תנאי השפה לפי x"],"correct_index":1,"explain":"הישר העמיד w(x) סופג את הערכים −2 ו-6 בקצוות, ועבור v(x, t) = u − w מתקבלים תנאי שפה הומוגניים."},
    {"id":"prob-01","subject":"prob","oldKey":"4ztxur","topic":"הסתברות מותנית","q":"למה שווה ההסתברות המותנית P(A | B) כאשר P(B) > 0?","options":["P(A ∩ B) / P(A)","P(A ∩ B) / P(B)","P(A ∪ B) / P(B)","P(A) · P(B)"],"correct_index":1,"explain":"תמיד מחלקים בהסתברות של התנאי, כלומר של מה שכתוב אחרי הקו: P(A | B) = P(A ∩ B) / P(B)."},
    {"id":"prob-02","subject":"prob","oldKey":"1fq804k","topic":"אי-תלות מול מאורעות זרים","q":"שני מאורעות A ו-B עם P(A) > 0, P(B) > 0 הם זרים (A ∩ B = ∅). האם הם יכולים להיות בלתי תלויים?","options":["כן, מאורעות זרים הם בדיוק מאורעות בלתי תלויים","לא: P(A ∩ B) = 0 ≠ P(A)·P(B) > 0, ולכן הם תלויים","רק אם P(A) = P(B) = 0.5","תלוי אם מרחב המדגם Ω סופי"],"correct_index":1,"explain":"אם A התרחש, אז B בוודאות לא יתרחש: P(B|A) = 0 ≠ P(B). לכן מאורעות זרים בעלי הסתברות חיובית הם תמיד תלויים."},
    {"id":"prob-03","subject":"prob","oldKey":"la1naz","topic":"מעבר מ-CDF ל-PMF","q":"נתונה פונקציית ההתפלגות F_X(t) של משתנה מקרי בדיד X. איך מוצאים את P(X = k)?","options":["פשוט מציבים k: P(X = k) = F_X(k)","מוצאים את גובה הקפיצה: P(X = k) = F_X(k) − F_X(k⁻)","גוזרים: F_X′(k)","מחשבים 1 − F_X(k)"],"correct_index":1,"explain":"עבור משתנה מקרי בדיד F_X(t) היא פונקציית מדרגות, וההסתברות P(X = k) שווה לגובה הקפיצה בנקודה k."},
    {"id":"prob-04","subject":"prob","oldKey":"o5nyti","topic":"שונות של צירוף ליניארי","q":"המשתנים המקריים X ו-Y בלתי תלויים. למה שווה Var(3X − 2Y + 7)?","options":["3·Var(X) − 2·Var(Y) + 7","9·Var(X) − 4·Var(Y)","9·Var(X) + 4·Var(Y)","9·Var(X) + 4·Var(Y) + 49"],"correct_index":2,"explain":"ההזזה +7 אינה משנה את הפיזור, והמקדמים יוצאים בריבוע: (−2)² = +4, ולכן המינוס הופך לפלוס."},
    {"id":"prob-05","subject":"prob","oldKey":"rv8j7m","topic":"התפלגות גאומטרית Geom(p)","q":"להתפלגות גאומטרית X ~ Geom(p) (מספר הניסיונות עד ההצלחה הראשונה) יש תוחלת E[X] = 20. מהם p והזנב P(X > 13)?","options":["p = 1/20, P(X > 13) = (1 − p)¹³","p = 1/20, P(X > 13) = p¹³","p = 20, P(X > 13) = 1 − (1 − p)¹³","p = 1/19, P(X > 13) = (1 − p)¹²"],"correct_index":0,"explain":"מ-E[X] = 1/p מקבלים p = 1/20. המאורע {X > 13} פירושו ש-13 הניסיונות הראשונים נכשלו, כלומר (1 − p)¹³."},
    {"id":"prob-06","subject":"prob","oldKey":"60zjtn","topic":"חוסר זיכרון של Geom(p)","q":"אורך החיים של נורה בימים הוא X ~ Geom(p), והיא כבר פעלה 10 ימים. למה שווה P(X > 15 | X > 10)?","options":["P(X > 15)","P(X > 5) (תכונת חוסר הזיכרון)","P(X > 25)","P(X = 5)"],"correct_index":1,"explain":"ההתפלגות הגאומטרית אינה זוכרת את העבר: לפעול עוד 5 ימים סביר בדיוק כמו P(X > 5) מההתחלה."},
    {"id":"prob-07","subject":"prob","oldKey":"19klvml","topic":"בינומית מול היפרגאומטרית","q":"מכד עם 10 כדורים לבנים ו-6 שחורים מוציאים 5 כדורים ללא החזרה. מהי ההתפלגות של מספר הכדורים הלבנים?","options":["בינומית Bin(5, 10/16)","היפרגאומטרית Hyp(16, 10, 5)","גאומטרית Geom(10/16)","פואסון Pois(5)"],"correct_index":1,"explain":"עם החזרה (ניסויים בלתי תלויים) ההתפלגות בינומית. ללא החזרה מכד סופי היא היפרגאומטרית."},
    {"id":"prob-08","subject":"prob","oldKey":"t6bid2","topic":"סכום של שני משתני פואסון","q":"לשני קווים בלתי תלויים במוקד מגיעות X₁ ~ Pois(λ₁) ו-X₂ ~ Pois(λ₂) שיחות. מהי ההתפלגות של X₁ + X₂?","options":["Pois(λ₁ + λ₂), וכן E = Var = λ₁ + λ₂","Pois(λ₁ · λ₂)","Bin(λ₁ + λ₂, 0.5)","סכום של משתני פואסון אינו מתפלג פואסון"],"correct_index":0,"explain":"סכום של משתני פואסון בלתי תלויים הוא שוב פואסון, עם סכום הפרמטרים λ₁ + λ₂. בפואסון תמיד E = Var = λ."},
    {"id":"prob-09","subject":"prob","oldKey":"1e0y7no","topic":"שונות משותפת ואי-תלות","q":"ידוע ש-Cov(X, Y) = 0. האם אפשר להסיק בוודאות ש-X ו-Y בלתי תלויים?","options":["כן, Cov(X, Y) = 0 שקול לאי-תלות","לא: מאי-תלות נובע Cov = 0, אבל ההפך אינו נכון (ייתכן קשר לא ליניארי)","כן, אם X ו-Y בדידים","לא, כי עבור משתנים בלתי תלויים Cov(X, Y) = 1"],"correct_index":1,"explain":"מלכודת קלאסית: אי-תלות גוררת Cov = 0 (וגם ρ = 0), אבל Cov = 0 אומר רק שאין מתאם ליניארי."},
    {"id":"prob-10","subject":"prob","oldKey":"gap7zu","topic":"נוסחת השונות המשותפת ו-ρ = ±1","q":"איך מחשבים מהר את Cov(X, Y), ומתי מקדם המתאם ρ(X, Y) שווה בדיוק +1 או −1?","options":["Cov = E[XY] − E[X]E[Y]; |ρ| = 1 כאשר יש קשר ליניארי מדויק Y = aX + b","Cov = E[X]E[Y] − E[XY]; |ρ| = 1 כאשר יש אי-תלות","Cov = Var(X) + Var(Y); |ρ| = 1 רק אם X = Y","Cov = E[X + Y] − E[X] − E[Y]; |ρ| = 1 תמיד"],"correct_index":0,"explain":"Cov(X, Y) = E[XY] − E[X]E[Y]. הערכים ρ = ±1 מתקבלים בדיוק כאשר Y = aX + b: עבור a > 0 זה +1, ועבור a < 0 זה −1."},
    {"id":"complex-01","subject":"complex","oldKey":"tiiak","topic":"מודול של אקספוננט מרוכב","q":"למה שווה המודול |e^(x + iy)| עבור מספר מרוכב כלשהו z = x + iy?","options":["e^x · e^y","e^x = e^(Re z) (החלק המדומה y אינו משפיע על המודול)","e^(√(x² + y²))","1 לכל x ו-y"],"correct_index":1,"explain":"|e^(x+iy)| = |e^x|·|e^(iy)| = e^x · 1 = e^(Re z), כי e^(iy) נמצא על מעגל היחידה."},
    {"id":"complex-02","subject":"complex","oldKey":"1mfsh5t","topic":"משוואות עם אקספוננט","q":"פותרים את המשוואה e^(4z) = i. מהי הטעות הנפוצה ביותר בהוצאת לוגריתם?","options":["לשכוח להוסיף 2πki לפני החלוקה ב-4 (גם המחזור מתחלק ב-4 ונותן iπk/2)","לשכוח ש-|i| = 1","לכתוב ln(1) = 0","למשוואה e^(4z) = i אין פתרונות כלל"],"correct_index":0,"explain":"קודם כותבים 4z = i(π/2 + 2πk), ורק אחר כך מחלקים ב-4: z = i(π/8 + πk/2). אחרת מאבדים פתרונות."},
    {"id":"complex-03","subject":"complex","oldKey":"az27bt","topic":"הערך העיקרי Arg(z)","q":"המספר z = −1 − i√3 נמצא ברביע השלישי. מהו הערך העיקרי של הארגומנט Arg(z) ∈ (−π, π]?","options":["+4π/3","−2π/3","−π/3","+2π/3"],"correct_index":1,"explain":"הארגומנט העיקרי חייב להיות בתחום (−π, π]. הזווית 4π/3 גדולה מ-π, ולכן לוקחים 4π/3 − 2π = −2π/3."},
    {"id":"complex-04","subject":"complex","oldKey":"x6twr2","topic":"תנאי קושי–רימן","q":"אילו משוואות קושי–רימן קושרות בין u(x, y) ל-v(x, y) עבור f(z) = u + iv?","options":["u_x = v_x, u_y = v_y","u_x = v_y, u_y = −v_x (וגם רציפות הנגזרות החלקיות)","u_x = −v_y, u_y = v_x","u_xx + u_yy = 0 (זה מספיק לאנליטיות)"],"correct_index":1,"explain":"תנאי קושי–רימן הם u_x = v_y, u_y = −v_x. כדי שיספיקו לגזירות נדרשת גם רציפות של הנגזרות החלקיות."},
    {"id":"complex-05","subject":"complex","oldKey":"13n7uui","topic":"הרמוניות (משוואת לפלס)","q":"שואלים אותך: ״האם u(x, y) יכולה להיות החלק הממשי של פונקציה אנליטית?״. מה בודקים קודם?","options":["האם u(0, 0) = 0","את משוואת לפלס: u_xx + u_yy = 0 (אם היא לא מתקיימת, התשובה מיד לא)","האם u_x = u_y","האם u(x, y) ≥ 0"],"correct_index":1,"explain":"החלק הממשי והחלק המדומה של כל פונקציה אנליטית חייבים להיות הרמוניים: u_xx + u_yy = 0."},
    {"id":"complex-06","subject":"complex","oldKey":"64fk58","topic":"משפט קושי · המלכודת f(z) = z̄","q":"מדוע האינטגרל ∮ z̄ dz על המעגל |z| = 2 אינו מתאפס לפי משפט קושי?","options":["כי הרדיוס גדול מ-1","כי f(z) = z̄ אינה אנליטית באף נקודה (תנאי קושי–רימן לא מתקיימים), ולכן משפט קושי לא חל","כי ל-z̄ יש קוטב בראשית","הוא בעצם שווה לאפס"],"correct_index":1,"explain":"משפט קושי תקף רק לפונקציות אנליטיות. עבור z̄ משתמשים בפרמטריזציה z = 2e^(it) ומקבלים 8πi."},
    {"id":"complex-07","subject":"complex","oldKey":"1ep917q","topic":"נוסחת האינטגרל של קושי (CIF)","q":"המסלול C הוא המעגל |z| = 2 נגד כיוון השעון. למה שווה ∮ cos(z) / (z − 5) dz?","options":["2πi · cos(5)","0 (כי הנקודה הסינגולרית z₀ = 5 נמצאת מחוץ למסלול |z| = 2)","2πi · cos(0)","−2πi · sin(5)"],"correct_index":1,"explain":"תמיד בודקים קודם אם z₀ נמצאת בתוך המסלול. הנקודה 5 נמצאת בחוץ, ולכן האינטגרנד אנליטי בפנים והאינטגרל שווה 0."},
    {"id":"complex-08","subject":"complex","oldKey":"o624dr","topic":"נוסחת קושי לנגזרות","q":"למה שווה ∮ f(z) / (z − z₀)⁴ dz במסלול חיובי, אם f אנליטית בפנים ו-z₀ בפנים?","options":["2πi · f‴(z₀)","(2πi / 3!) · f‴(z₀)","(2πi / 4!) · f⁽⁴⁾(z₀)","(2πi / 3!) · f″(z₀)"],"correct_index":1,"explain":"החזקה במכנה היא n + 1 = 4, ולכן n = 3: לוקחים נגזרת שלישית ולא שוכחים לחלק ב-3! = 6."},
    {"id":"complex-09","subject":"complex","oldKey":"8li5p3","topic":"הערכת ML לאינטגרל","q":"צריך לחסום מלמעלה את |∮ 1/(z² + 1) dz| על חצי המעגל |z| = 2. איך חוסמים נכון מלמטה את המכנה |z² + 1|?","options":["|z² + 1| ≤ |z|² + 1 = 5","|z² + 1| ≥ ||z|² − 1| = 4 − 1 = 3 (אי-שוויון המשולש ההפוך, ולכן M = 1/3)","|z² + 1| = 2² + 1 = 5","מציבים z = 2i ומקבלים |−4 + 1| = 3 בלי נימוק"],"correct_index":1,"explain":"כדי לחסום שבר מלמעלה חוסמים את המכנה מלמטה בעזרת אי-שוויון המשולש ההפוך: |z² + 1| ≥ |z|² − 1 = 3."},
    {"id":"complex-10","subject":"complex","oldKey":"1qcze9m","topic":"טור לורן וסוג הסינגולריות","q":"בטור לורן של f(z) סביב z = a יש אינסוף איברים עם חזקות שליליות (z − a)⁻ⁿ. איזו נקודה זו?","options":["נקודת סינגולריות סליקה","קוטב פשוט","נקודת סינגולריות עיקרית","נקודה רגילה שבה הפונקציה אנליטית"],"correct_index":2,"explain":"אם אין חזקות שליליות הסינגולריות סליקה, אם יש מספר סופי עד חזקה m זהו קוטב מסדר m, ואם יש אינסוף היא עיקרית."},
    {"id":"phys3-01","subject":"phys3","oldKey":"1iqrxpq","topic":"האפקט הפוטואלקטרי","q":"בניסוי פוטואלקטרי (E_k,max = hf − φ) הגדילו פי 2 את עוצמת האור באותו תדר f. מה ישתנה?","options":["מתח העצירה V_stop יגדל פי 2","זרם הרוויה (מספר האלקטרונים הנפלטים) יגדל פי 2, ואילו V_stop ו-E_k,max לא ישתנו","המהירות המרבית של האלקטרונים תגדל פי √2","פונקציית העבודה φ תקטן"],"correct_index":1,"explain":"האנרגיה של פוטון בודד (וגם V_stop) נקבעת רק לפי התדר f. העוצמה קובעת את מספר הפוטונים, כלומר את הזרם."},
    {"id":"phys3-02","subject":"phys3","oldKey":"k5qils","topic":"אפקט קומפטון","q":"בנוסחת קומפטון Δλ = (h / m_e·c)·(1 − cos θ), באיזו זווית פיזור θ ההסטה Δλ מרבית?","options":["θ = 0° (הפוטון ממשיך ישר)","θ = 90°","θ = 180° (פיזור לאחור: 1 − cos 180° = 2)","Δλ אינה תלויה בזווית θ"],"correct_index":2,"explain":"כאשר θ = 180° הפוטון חוזר בדיוק לאחור ומוסר לאלקטרון אנרגיה מרבית: Δλ_max = 2h/(m_e·c)."},
    {"id":"phys3-03","subject":"phys3","oldKey":"1igt7to","topic":"גל דה ברויי","q":"מאיצים אלקטרונים במתח U. אם מגדילים את U פי 4, איך משתנה אורך גל דה ברויי λ = h/p?","options":["קטן פי 4","קטן פי 2 (כי p = √(2meU) ∝ √U)","גדל פי 2","לא משתנה"],"correct_index":1,"explain":"מ-eU = p²/(2m) מקבלים p ∝ √U, ולכן λ = h/p ∝ 1/√U. הגדלת U פי 4 מקטינה את λ פי √4 = 2."},
    {"id":"phys3-04","subject":"phys3","oldKey":"1ug45ig","topic":"אי-ודאות אנרגיה–זמן","q":"לפי הקשר ΔE·τ ≥ ħ/2, מדוע הרוחב הטבעי של מצב היסוד היציב של האטום הוא 0?","options":["כי האנרגיה שלו היא E₁ = 0","כי זמן החיים של מצב היסוד τ → ∞, ולכן ΔE → 0","כי במצב היסוד ħ = 0","כי האלקטרון אינו נע בו"],"correct_index":1,"explain":"ממצב היסוד אין לאלקטרון לאן לרדת, לכן τ = ∞ ואי-הוודאות באנרגיה היא ΔE = 0."},
    {"id":"phys3-05","subject":"phys3","oldKey":"13vrccg","topic":"בור אינסופי · מספר הצמתים","q":"בגרף של ψ(x) בבור פוטנציאל אינסופי חד-ממדי רואים בדיוק 2 צמתים פנימיים (בלי הקירות). מהם הרמה n והאנרגיה E_n?","options":["n = 2, E₂ = 4·E₁","n = 3, E₃ = 9·E₁","n = 2, E₂ = 2·E₁","n = 3, E₃ = 3·E₁"],"correct_index":1,"explain":"לרמה n יש בדיוק n − 1 צמתים פנימיים, ולכן 2 צמתים פירושם n = 3. האנרגיה בבור גדלה כמו n², ולכן E₃ = 9·E₁."},
    {"id":"phys3-06","subject":"phys3","oldKey":"wg48kz","topic":"גל עומד ואופרטור התנע","q":"האם לגל עומד ψ(x) = A·sin(kx) בבור פוטנציאל יש אנרגיה מוגדרת E ותנע מוגדר p?","options":["גם אנרגיה מוגדרת E וגם תנע מוגדר p = ħk","יש אנרגיה מוגדרת E, אבל אין תנע מוגדר (זו סופרפוזיציה של +ħk ו-−ħk)","יש תנע מוגדר, אבל אין אנרגיה מוגדרת","לא זה ולא זה"],"correct_index":1,"explain":"האופרטור p̂ = −iħ d/dx הופך את sin(kx) ל-cos(kx), ולכן זו אינה פונקציה עצמית של p̂. הנגזרת השנייה מחזירה שוב sin(kx)."},
    {"id":"phys3-07","subject":"phys3","oldKey":"ezxtj","topic":"מחסום ומנהור","q":"אלקטרון עם אנרגיה E < V₀ פוגש מחסום פוטנציאל ברוחב סופי L. איך מתנהגת ψ(x) בתוך המחסום?","options":["מתאפסת מיד בגבול המחסום","דועכת אקספוננציאלית (~ e^(−κx)), ולכן עבור L סופי יש סיכוי T > 0 לעבור","נשארת סינוסית עם תדר גבוה יותר","גדלה ליניארית עם x"],"correct_index":1,"explain":"בתחום האסור קלאסית k מדומה ו-ψ(x) דועכת אקספוננציאלית. אם המחסום סופי, חלק מהגל עובר לצד השני."},
    {"id":"phys3-08","subject":"phys3","oldKey":"1pffobc","topic":"אוסצילטור הרמוני","q":"מהי אנרגיית מצב היסוד (n = 0) של אוסצילטור הרמוני קוונטי?","options":["E₀ = 0 (כמו מטוטלת קלאסית במנוחה)","E₀ = ½·ħω (אנרגיית נקודת האפס אינה 0 בגלל עקרון אי-הוודאות)","E₀ = ħω","E₀ = 3/2·ħω"],"correct_index":1,"explain":"הרמות הן E_n = ħω(n + 1/2): גם עבור n = 0 נשאר E₀ = ½ħω, ובמצב המעורר הראשון n = 1 האנרגיה היא 3/2·ħω."},
    {"id":"phys3-09","subject":"phys3","oldKey":"1x7q3n8","topic":"אטום המימן · מספרים קוונטיים","q":"באטום מימן האלקטרון נמצא ברמה n = 3. אילו ערכים יכול לקבל המספר האורביטלי l?","options":["l = 1, 2, 3","l = 0, 1, 2 (מ-0 עד n − 1)","l = −2, −1, 0, 1, 2","רק l = 3"],"correct_index":1,"explain":"למספר הראשי n מותר l ∈ {0, 1, …, n − 1}, ולכל l המספר המגנטי הוא m ∈ {−l, …, +l}."},
    {"id":"phys3-10","subject":"phys3","oldKey":"1aagydw","topic":"מימן · הסתברות רדיאלית","q":"כדי למצוא את המרחק הסביר ביותר r מהגרעין באורביטל 1s של מימן, מחפשים מקסימום של איזו פונקציה?","options":["מקסימום של |ψ₁₀₀(r)|² (הוא בגרעין עצמו, r = 0)","מקסימום של הצפיפות הרדיאלית P(r) = 4πr²·|ψ₁₀₀(r)|² (נותן את רדיוס בוהר r = a₀)","מקסימום של ψ₁₀₀(r) עצמה","מינימום של r·ψ₁₀₀(r)"],"correct_index":1,"explain":"הנפח של קליפה כדורית דקה הוא 4πr²dr. בלי הגורם r² היינו מקבלים r = 0 במקום r_max = a₀."},
    {"id":"lab2-01","subject":"lab2","oldKey":"1ihbep9","topic":"שגיאה של הפרש","q":"מדדת שתי זוויות θ₁ ו-θ₂, לכל אחת שגיאה בלתי תלויה δθ = 1°. מהי השגיאה של ההפרש Δθ = θ₂ − θ₁?","options":["0° (השגיאות מתקזזות)","1° (כמו במדידה אחת)","√(1² + 1²) ≈ 1.41° (חיבור ריבועי של שגיאות)","2° (תמיד סכום פשוט)"],"correct_index":2,"explain":"גם בחיבור וגם בחיסור של גדלים בלתי תלויים השגיאות מתחברות ריבועית: δ(Δθ) = √(δθ₁² + δθ₂²)."},
    {"id":"lab2-02","subject":"lab2","oldKey":"1alymba","topic":"קליבר ועיגול תוצאות","q":"התקבלה התוצאה R = 1.43827 ± 0.0342 m. איך מעגלים נכון את התשובה הסופית בדו״ח?","options":["R = 1.43827 ± 0.03 m","R = 1.44 ± 0.03 m (השגיאה ל-1–2 ספרות משמעותיות, והערך לאותו מקום עשרוני)","R = 1.4 ± 0.034 m","R = 1 ± 0.03 m"],"correct_index":1,"explain":"כלל הברזל במעבדה: מספר הספרות אחרי הנקודה בתוצאה ובשגיאה שלה חייב להיות זהה."},
    {"id":"lab2-03","subject":"lab2","oldKey":"ipjmxl","topic":"עדשה דקה (מעבדה 1)","q":"שמו עצם קרוב יותר מהמוקד של עדשה מרכזת (u < f). איזו דמות תתקבל לפי 1/f = 1/u + 1/v?","options":["ממשית והפוכה (על מסך בצד השני)","מדומה, ישרה ומוגדלת (כמו בזכוכית מגדלת, v < 0)","ממשית ומוקטנת","לא נוצרת דמות כלל"],"correct_index":1,"explain":"כאשר u < f מתקבל 1/v = 1/f − 1/u < 0, ולכן v < 0: הדמות מדומה, ישרה ומוגדלת, ואי אפשר לקלוט אותה על מסך."},
    {"id":"lab2-04","subject":"lab2","oldKey":"2kxck1","topic":"ניסוי e/m · כוח לורנץ (מעבדה 9)","q":"אלקטרון נע בניצב לשדה מגנטי אחיד B במעגל ברדיוס R. האם השדה המגנטי משנה את גודל המהירות v?","options":["כן, הוא מאיץ את האלקטרון לאורך המעגל","לא: כוח לורנץ תמיד ניצב למהירות, אינו עושה עבודה ומשנה רק את הכיוון של v","כן, הוא מאט את האלקטרון בהדרגה","רק כאשר B גדול מאוד"],"correct_index":1,"explain":"מכיוון ש-F = q(v × B) ⊥ v, הכוח המגנטי רק מכופף את המסלול (qvB = mv²/R) ואינו משנה את האנרגיה הקינטית."},
    {"id":"lab2-05","subject":"lab2","oldKey":"o7uie6","topic":"ספקטרומטר · סריג (מעבדה 3)","q":"אור לבן פוגע בסריג עקיפה (d·sin θ = m·λ). איזה צבע יוסט בזווית θ הגדולה ביותר בסדר הראשון (m = 1)?","options":["סגול (יש לו λ קטן יותר)","אדום (אורך הגל λ שלו גדול יותר, ולכן גם sin θ גדול יותר)","כל הצבעים יוסטו באותה זווית","ירוק (הוא באמצע הספקטרום)"],"correct_index":1,"explain":"לפי sin θ = mλ/d הזווית גדלה עם אורך הגל: אדום (~650–700 nm) מוסט יותר מסגול (~400 nm)."},
    {"id":"lab2-06","subject":"lab2","oldKey":"1dl1zl0","topic":"טבעות ניוטון (מעבדה 4)","q":"בטבעות ניוטון באור מוחזר, מדוע במרכז (עובי האוויר d = 0) רואים כתם חשוך ולא בהיר?","options":["כי העדשה אטומה במרכז","בגלל קפיצת פאזה של π (הפרש של λ/2) בהחזרה מהזכוכית התחתונה, הצפופה יותר אופטית","כי האור אינו מגיע לשם","בגלל עקיפה בשולי העדשה"],"correct_index":1,"explain":"כאשר d = 0 הפרש הדרכים הגאומטרי הוא 0, אבל ההחזרה במעבר מאוויר לזכוכית מוסיפה פאזה π, ולכן ההתאבכות הורסת."},
    {"id":"lab2-07","subject":"lab2","oldKey":"8p658h","topic":"טריז אוויר (מעבדה 4)","q":"בטריז אוויר (שתי לוחיות זכוכית עם פיסת נייר בקצה), איך משתנה המרחק Δx בין הפסים אם לוקחים נייר עבה יותר?","options":["הפסים מתרחקים (Δx גדל)","הפסים מצטופפים (Δx קטן, כי זווית הטריז θ גדלה וכן Δx = λ / (2θ))","המרחק בין הפסים לא משתנה","הפסים נעלמים"],"correct_index":1,"explain":"המרחק Δx = λ/(2·tan θ) הפוך ביחס לזווית הטריז: נייר עבה יותר יוצר זווית גדולה יותר, והפסים מתקרבים."},
    {"id":"lab2-08","subject":"lab2","oldKey":"14yxojk","topic":"חוק מאלוס · 3 מקטבים (מעבדה 5)","q":"שני מקטבים מוצבים בזווית 90° זה לזה (האור לא עובר). הכניסו ביניהם מקטב שלישי בזווית 45°. מה יקרה?","options":["האור עדיין לא יעבור כלל (I = 0)","האור יעבור: המקטב האמצעי מסובב את מישור הקיטוב, ומתקבל I = I₀·cos²(45°)·cos²(45°) = I₀/4 (ביחס לאור שכבר מקוטב)","יעבור 100% מהאור המקורי","האור יהפוך למונוכרומטי"],"correct_index":1,"explain":"לפי חוק מאלוס המקטב האמצעי מעביר את ההיטל בזווית 45°, והיטל זה כבר אינו ניצב למקטב האחרון."},
    {"id":"lab2-09","subject":"lab2","oldKey":"pr4v99","topic":"זווית ברוסטר (מעבדה 5)","q":"אור פוגע מאוויר (n₁ = 1) בזכוכית (n₂ = n) בזווית ברוסטר θ_B. אילו שתי עובדות נכונות יחד?","options":["tan(θ_B) = n, והזווית בין הקרן המוחזרת לקרן הנשברת היא בדיוק 90°","sin(θ_B) = n, והקרן הנשברת נעלמת","cos(θ_B) = n, ושתי הקרניים מקבילות","tan(θ_B) = 1/n, והקרן המוחזרת אינה מקוטבת"],"correct_index":0,"explain":"בזווית ברוסטר tan(θ_B) = n₂/n₁, הקרן המוחזרת מקוטבת ליניארית לחלוטין וניצבת לקרן הנשברת."},
    {"id":"code-01","subject":"code","oldKey":"zs8bmh","topic":"MATLAB · clc מול clear","q":"מה ההבדל בין הפקודות clc ו-clear בתחילת סקריפט ב-MATLAB?","options":["הן עושות אותו דבר: מוחקות הכול","clc מנקה רק את חלון הפקודות, ואילו clear מוחקת משתנים מה-Workspace","clear מנקה את המסך, ואילו clc מוחקת משתנים","clc סוגרת גרפים, ואילו clear מנקה את הקונסולה"],"correct_index":1,"explain":"שלישיית הפתיחה הרגילה ב-MATLAB: clc (המסך), clear (המשתנים), close all (חלונות הגרפים)."},
    {"id":"code-02","subject":"code","oldKey":"144n22a","topic":"MATLAB · פעולות איבר-איבר","q":"נתונים שני וקטורי שורה a = [1 2 3] ו-b = [4 5 6] ב-MATLAB. מה כותבים כדי לכפול איבר-איבר ולקבל [4 10 18]?","options":["a * b","a .* b (עם נקודה לפני האופרטור)","a x b","dot(a, b)"],"correct_index":1,"explain":"בלי נקודה * הוא כפל מטריצות, ועבור שתי שורות 1×3 תתקבל שגיאת ממדים. האופרטור .* כופל איבר-איבר."},
    {"id":"code-03","subject":"code","oldKey":"1kat61d","topic":"MATLAB · מעלות ורדיאנים","q":"מה מחזירה cos(90) ב-MATLAB, ואיך מחשבים נכון קוסינוס של 90 מעלות?","options":["cos(90) מחזירה 0 (MATLAB מחשבת במעלות)","cos(90) מחשבת ברדיאנים (≈ −0.448), ולמעלות משתמשים ב-cosd(90) = 0","צריך לכתוב cos_deg(90)","MATLAB תחזיר שגיאה כי לא צוינו יחידות"],"correct_index":1,"explain":"הפונקציות sin, cos, tan ב-MATLAB עובדות ברדיאנים, והגרסאות עם האות d (sind, cosd, tand) עובדות במעלות."},
    {"id":"code-04","subject":"code","oldKey":"yy814j","topic":"MATLAB · uint8 בתמונות","q":"ב-MATLAB יש משתנים מסוג uint8 (פיקסל בתחום 0..255). למה שווה uint8(200) + uint8(100)?","options":["300","255 (רוויה: כל ערך מעל 255 נחתך ל-255)","44 (גלישה מודולו 256)","שגיאת OverflowError"],"correct_index":1,"explain":"ב-MATLAB אין ל-uint8 גלישה מחזורית אלא רוויה: ערך קטן מ-0 הופך ל-0, וערך גדול מ-255 הופך ל-255."},
    {"id":"code-05","subject":"code","oldKey":"1x46zd6","topic":"MATLAB מול Python · אינדקסים","q":"השווי חיתוכים במערך [10, 20, 30, 40]: מה מחזיר a(1:3) ב-MATLAB ומה מחזיר a[1:3] ב-Python?","options":["שניהם מחזירים [10, 20, 30]","ב-MATLAB מתקבל [10, 20, 30] (מתחילים מ-1, הסוף כלול), וב-Python מתקבל [20, 30] (מתחילים מ-0, הסוף לא כלול)","ב-MATLAB מתקבל [20, 30], וב-Python מתקבל [10, 20, 30]","שניהם מחזירים [20, 30, 40]"],"correct_index":1,"explain":"ההבדל המרכזי בקורס 50245: MATLAB סופרת מ-1 וכוללת את הסוף, Python סופרת מ-0 ואינה כוללת את הגבול הימני."},
    {"id":"code-06","subject":"code","oldKey":"1mezfck","topic":"Python · range()","q":"אילו מספרים מחזיר list(range(0, 10, 2)) ב-Python?","options":["[0, 2, 4, 6, 8, 10]","[0, 2, 4, 6, 8] (הגבול הימני 10 אינו כלול)","[2, 4, 6, 8, 10]","[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]"],"correct_index":1,"explain":"ב-Python הערך stop אף פעם אינו כלול: range(0, 10, 2) מתקדם בצעדים של 2 כל עוד המספר קטן מ-10."},
    {"id":"code-07","subject":"code","oldKey":"1ro0ls","topic":"Python · מילונים (dict)","q":"במילון d = {\"a\": 1} אין מפתח \"b\". מה ההבדל בין d.get(\"b\", 0) לבין d[\"b\"]?","options":["אין הבדל, שניהם מחזירים 0","d[\"b\"] יפיל את התוכנית עם KeyError, ואילו d.get(\"b\", 0) פשוט יחזיר 0","d.get(\"b\", 0) יוסיף למילון d את המפתח \"b\" עם הערך 0","d[\"b\"] יחזיר None"],"correct_index":1,"explain":"המתודה .get(key, default) בטוחה כשהמפתח חסר, והיא אינה משנה את המילון עצמו."},
    {"id":"code-08","subject":"code","oldKey":"hoxvfn","topic":"NumPy · view מול copy","q":"ב-NumPy יצרו חיתוך b = a[:2, 1:3] (בלי .copy()) וכתבו b[0, 0] = 77. מה יקרה למטריצה המקורית a?","options":["כלום, חיתוך יוצר עותק עצמאי","גם האיבר a[0, 1] במטריצה המקורית יהפוך ל-77 (חיתוך ב-NumPy הוא view על אותו זיכרון)","תתקבל שגיאת TypeError","כל השורה הראשונה של a תתאפס"],"correct_index":1,"explain":"בניגוד לרשימות רגילות ב-Python, חיתוך ב-NumPy הוא view על אותו זיכרון. כדי לקבל עותק צריך .copy()."},
    {"id":"code-09","subject":"code","oldKey":"jfe3x","topic":"NumPy · צורת החיתוך, 1D מול 2D","q":"נתונה מטריצה a בצורה (3, 4). במה שונה a[:, 1:2] מ-a[:, 1]?","options":["a[:, 1:2] שומר על צורת עמודה דו-ממדית (3, 1), ואילו a[:, 1] משטח למערך חד-ממדי (3,)","שניהם נותנים אותו מערך חד-ממדי (3,)","a[:, 1:2] לוקח שתי עמודות","a[:, 1] מחזיר עותק, ואילו a[:, 1:2] מחזיר view"],"correct_index":0,"explain":"נקודתיים שומרות על הציר (2D), ואילו מספר בודד מבטל את הציר ומקטין את מספר הממדים."},
    {"id":"code-10","subject":"code","oldKey":"t3f40p","topic":"NumPy · broadcasting","q":"למטריצה x יש צורה (2, 3) ולווקטור v יש צורה (2,). איך מוסיפים את v לכל עמודה של x בלי ValueError?","options":["x + v.T","x + v.reshape(2, 1) (הופכים את הווקטור לעמודה דו-ממדית)","x + v.ravel()","x @ v"],"correct_index":1,"explain":"ב-broadcasting משווים צירים מימין לשמאל: (2, 1) נמתח ל-(2, 3), ואילו .T על וקטור חד-ממדי לא משנה דבר."}
  ];

  // Homework cards saved before v217 in Russian
  const SAVED_CARDS_HE = [
    {"oldKey":"1bwm2ua","topic":"מעבדה 6 · לייזר","q":"מדוע אלומת הלייזר כמעט מקבילה (מתבדרת מעט)?","options":["בזכות שתי המראות המקבילות במהוד: מוגברות רק קרניים לאורך הציר שלו","בזכות עדשה המותקנת ביציאה מהשפופרת","בזכות המתח הגבוה על האלקטרודות, שדוחס את האור","כי לכל הפוטונים תדר שונה והם נמשכים זה לזה"],"correct_index":0,"explain":"שתי מראות מקבילות מחזירות ומגבירות שוב ושוב רק קרניים לאורך ציר המהוד, וקרניים אלכסוניות יוצאות מיד החוצה."},
    {"oldKey":"1fxugfo","topic":"מד״ח · גיליון 5 (שטורם–ליוביל)","q":"מהי המלכודת הנפוצה ביותר בכתיבת התשובה לבעיית נוימן–נוימן y″ + λy = 0, y′(0) = 0, y′(1) = 0 על [0, 1]?","options":["להשתמש בגורם האינטגרציה 1/√(1−x²)","לכתוב פלוס במקום מינוס לפני λy","לשכוח לרשום בנפרד את הערך העצמי λ₀ = 0 עם הפונקציה העצמית y₀(x) = 1 (קבוע)","לקחת n = 0 עבור sin(πnx)"],"correct_index":2,"explain":"בבעיית N–N עם q = 0 תמיד קיים הערך העצמי λ₀ = 0 (y₀ = const), וקל לפספס אותו אם בודקים רק λ > 0."},
    {"oldKey":"i0942j","topic":"הסתברות · נושא 7 (PDF/CDF)","q":"בקטע [0, 0.2] הצפיפות היא f(x) = 5, ומחוצה לו f(x) = 0. האם פונקציה כזו יכולה להיות צפיפות הסתברות?","options":["כן, f(x) יכולה להיות גדולה מ-1: חשוב רק ש-f(x) ≥ 0 ושהשטח הוא 5 × 0.2 = 1","כן, אבל רק אם המשתנה המקרי בדיד","לא, צפיפות אף פעם אינה יכולה לעלות על 1","לא, כי אורך הקטע קטן מ-1"],"correct_index":0,"explain":"f(x) היא צפיפות ולא הסתברות, ולכן בקטע צר היא יכולה להיות גדולה מ-1, כל עוד השטח הכולל שווה 1."},
    {"oldKey":"kge9cj","topic":"מד״ח · גיליון 5 (שטורם–ליוביל)","q":"בבעיה y″ + λy = 0, y(0) = 0, y′(1) = 0 על [0, 1] התקבל μₙ = π/2 + πn. מה ישתנה אם נחליף את הקטע ב-[0, L]?","options":["המספר λ = 0 יהפוך לערך עצמי","הפונקציות העצמיות יהיו קוסינוסים במקום סינוסים","התנאי cos(μL) = 0 ייתן μₙ = (π/2 + πn)/L, ו-λₙ יתחלק ב-L²","דבר לא ישתנה, λₙ יישאר (π/2 + πn)²"],"correct_index":2,"explain":"כשמחליפים את הקצה 1 ב-L, המשוואה cos(μL) = 0 מחלקת את μₙ ב-L, ולכן λₙ = μₙ² מתחלק ב-L²."},
    {"oldKey":"1a6jqkc","topic":"הסתברות · נושא 7 (PDF/CDF)","q":"איזו תכונה חייבת להתקיים עבור פונקציית ההתפלגות F(t), אבל לא חייבת להתקיים עבור הצפיפות f(x)?","options":["הפונקציה לא יורדת, 0 ≤ F(t) ≤ 1, ושואפת ל-1 כאשר t → +∞","הפונקציה יכולה לקבל ערכים גדולים מ-1","האינטגרל על כל הישר, מ-−∞ עד +∞, שווה 1","הפונקציה אי-שלילית על כל הישר"],"correct_index":0,"explain":"F(t) תמיד מונוטונית לא יורדת מ-0 עד 1, ואילו f(x) יכולה לעלות, לרדת ואף לעבור את 1."},
    {"oldKey":"dj1msa","topic":"כלי תוכנה · מבחן לדוגמה","q":"איך מחשבים ב-NumPy את הסכום של כל עמודה במטריצה A (כמו sum(A) ב-MATLAB)?","options":["np.sum(A, axis=0): ציר 0 יורד לאורך השורות ומכווץ כל עמודה למספר אחד","np.sum(A) בלי ארגומנטים: הסכימה היא אוטומטית לפי עמודות","np.sum(A, axis=1): ציר 1 סוכם לפי עמודות","A.sum('cols')"],"correct_index":0,"explain":"ב-NumPy הפקודה np.sum(A) בלי axis סוכמת את כל המטריצה. לסכום לפי עמודות צריך axis=0, ולפי שורות axis=1."},
    {"oldKey":"1cfm1m1","topic":"מעבדה 6 · לייזר","q":"איזו תמונה נוצרת על המסך כשהלייזר עובר דרך רשת שתי וערב עדינה (criss-cross) בניסוי 5?","options":["כתם עגול ובהיר אחד בלי מקסימומים משניים","טבעות צבעוניות קונצנטריות, כמו טבעות ניוטון","פס אופקי אחד של נקודות","רשת דו-ממדית של נקודות בהירות, לאורך ולרוחב"],"correct_index":3,"explain":"הרשת פועלת כמו שני סריגי עקיפה ניצבים בבת אחת, ולכן המקסימומים נוצרים בשני הצירים ומתקבלת רשת נקודות."},
    {"oldKey":"gjqkle","topic":"הסתברות · נושא 7 (PDF/CDF)","q":"מדוע עבור משתנה מקרי רציף P(a < X < b) ו-P(a ≤ X ≤ b) שוות לאותו מספר F(b) − F(a)?","options":["כי משתנה רציף מקבל רק ערכים חיוביים","כי F(t) רציפה (בלי קפיצות), וההסתברות של כל נקודה בודדת היא P(X = x₀) = 0","כי f(x) תמיד קבועה בקטע [a, b]","כי F(a) תמיד שווה 0"],"correct_index":1,"explain":"לנקודה על הציר יש רוחב אפס והסתברות אפס, ולכן אין הבדל בין אי-שוויון חזק לחלש."},
    {"oldKey":"lh21tx","topic":"הסתברות · נושא 7 (PDF/CDF)","q":"מה הקשר בין פונקציית ההתפלגות F(t) לצפיפות f(x) של משתנה מקרי רציף?","options":["f(x) היא האינטגרל של F(x), ואילו F(t) היא הנגזרת של f(t)","F(t) = 1 − f(t) לכל t","f(x) תמיד שווה להסתברות P(X = x)","F(t) היא האינטגרל של f(x) dx מ-−∞ עד t, וכן f(x) = F′(x)"],"correct_index":3,"explain":"ה-CDF צוברת את השטח מתחת לגרף הצפיפות מ-−∞ עד t, והצפיפות היא הנגזרת שלה."},
    {"oldKey":"42navh","topic":"מד״ח · גיליון 5 (שטורם–ליוביל)","q":"מדוע עבור y″ + λy = 0 על [0, 1] המספר λ = 0 הוא ערך עצמי ב-N–N (y′(0) = y′(1) = 0), אבל לא ב-D–N (y(0) = 0, y′(1) = 0)?","options":["כי עבור λ = 0 הפתרון הכללי y = Ax + B תמיד מתאפס בבעיית נוימן","כי ב-D–N הנגזרת cos(0) שווה לאפס","כי בבעיית D–N כל הערכים העצמיים שליליים","ב-N–N מתקבל A = 0 והקבוע B ≠ 0 נשאר פתרון לא טריוויאלי, ואילו y(0) = 0 מאפס גם את B"],"correct_index":3,"explain":"לקבוע שונה מאפס y(x) = B יש נגזרת אפס בשני הקצוות, אבל הוא אינו יכול להתאפס בנקודה x = 0."}
  ];

  // Kept as alias for backwards safety
  const FALLBACK_RECENT_HW_QUESTIONS = STUDY_FLASHCARDS_BANK;

  function inferStudySubjectId(topic = '', q = '') {
    const txt = `${topic} ${q}`.toLowerCase();
    if (/лаб|דו״ח|מאליוס|малюс|брюстер|поляриз|кольц|ньютон|линз|штанген|погрешн|спектрометр|холл|лоренц|מעבדה|לייזר|סריג|עקיפה|מקטב|מאלוס|ברוסטר|עדשה|טבעות ניוטון|לורנץ|שגיאה של|שגיאת המדידה/.test(txt)) return 'lab2';
    if (/matlab|python|numpy|matplotlib|כלי תוכנה|מכין|arange|broadcast|dict|uint8|clc|cosd|ndarray/.test(txt)) return 'code';
    if (/электротех|חשמל|фазор|импеданс|тевенин|катушк|конденсат|rlc|lagging|leading|реактив|мощност.*q|פאזור|אימפדנס|תבנין|סליל|הקבל|נגדים|היגב|ריאקטיבי|קבוע הזמן|קבועי הזמן|מעגלי r|הזרם הכולל/.test(txt)) return 'elec';
    if (/учп|מד״ח|штурм|лиувилл|нейман|дирихле|теплопровод|характерист|квазилиней|фурье|лаплас.*стерж|שטורם|ליוביל|נוימן|דיריכלה|משוואת החום|אופייניים|משוואת הגלים|פורייה/.test(txt)) return 'pde';
    if (/вероятн|הסתברות|пуассон|биномиал|геометрич|гипергеом|ковариац|корреляц|байес|дисперс|cdf|pmf|условн|משתנה מקרי|משתנים מקריים|פואסון|בינומי|גאומטרית|שונות|תוחלת|צפיפות הסתברות|הצפיפות f|מאורע|p\(x/.test(txt)) return 'prob';
    if (/комплекс|מרוכב|коши|лоран|тейлор|аналитич|гармонич|вычет|полюс|arg\(|экспонент.*e\^|קושי|לורן|טיילור|אנליטי|(?<!אוסצילטור )הרמוני|שארית|קוטב|ארגומנט|∮|e\^\(\d*z/.test(txt)) return 'complex';
    if (/физик.*3|פיזיקה 3|квант|шрёдингер|де бройл|фотоэффект|комптон|яма|туннел|осциллятор|водород|гейзенберг|קוונט|שרדינגר|דה ברויי|פוטואלקטר|קומפטון|מנהור|אוסצילטור|מימן|אי-?ודאות|פונקציית גל|ψ|בור פוטנציאל|גל עומד/.test(txt)) return 'phys3';
    return null;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hashCardQuestion(q) {
    let h = 5381;
    for (const ch of String(q)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
    return h.toString(36);
  }

  function hasCyrillic(text) {
    return /[а-яё]/i.test(String(text || ''));
  }

  function getCardDir(card) {
    return /[\u0590-\u05FF]/.test(card?.q || '') ? 'rtl' : 'ltr';
  }

  // Formulas and code inside Hebrew text keep their own left-to-right order
  function formatCardText(text) {
    const src = String(text ?? '');
    if (hasCyrillic(src)) return escapeHtml(src);
    return src.replace(/[^\u0590-\u05FF]+/g, (run) => {
      let a = 0;
      let b = run.length;
      const count = (re) => (run.slice(a, b).match(re) || []).length;
      for (let moved = true; moved && a < b;) {
        moved = false;
        const first = run[a];
        const last = run[b - 1];
        const diff = count(/[([{]/g) - count(/[)\]}]/g);
        if (/[\s,;:?!״·\-–]/.test(first) || (first === '.' && /\s|^$/.test(run[a + 1] || '')) || (diff < 0 && /[)\]}]/.test(first))) { a += 1; moved = true; }
        else if (/[\s.,;:?!״·\-–]/.test(last) || (diff > 0 && /[([{]/.test(last)) || (diff < 0 && /[)\]}]/.test(last))) { b -= 1; moved = true; }
        else if (diff > 0 && /[([{]/.test(first)) { a += 1; moved = true; }
      }
      const core = run.slice(a, b);
      if (!core) return escapeHtml(run);
      return `${escapeHtml(run.slice(0, a))}<bdi dir="ltr">${escapeHtml(core)}</bdi>${escapeHtml(run.slice(b))}`;
    });
  }

  function normalizeQuizCardKey(card) {
    return String(typeof card === 'string' ? card : card?.q || '').trim();
  }

  function isQuizCardDisliked(card) {
    const key = normalizeQuizCardKey(card);
    if (!key) return false;
    if (!Array.isArray(state.dislikedQuizCards)) return false;
    return state.dislikedQuizCards.includes(key) ||
      Boolean(card?.oldKey) && state.dislikedQuizCards.some((q) => hasCyrillic(q) && hashCardQuestion(q) === card.oldKey);
  }

  function rateQuizCard(card, vote, topicFallback = 'Учёба', allowPersistToRecent = true) {
    const key = normalizeQuizCardKey(card);
    if (!key || (vote !== 'like' && vote !== 'dislike')) return;
    if (!Array.isArray(state.likedQuizCards)) state.likedQuizCards = [];
    if (!Array.isArray(state.dislikedQuizCards)) state.dislikedQuizCards = [];

    if (vote === 'dislike') {
      state.likedQuizCards = state.likedQuizCards.filter((x) => x !== key);
      if (!state.dislikedQuizCards.includes(key)) {
        state.dislikedQuizCards.push(key);
        if (state.dislikedQuizCards.length > 500) {
          state.dislikedQuizCards = state.dislikedQuizCards.slice(-500);
        }
      }
      if (Array.isArray(state.recentStudyQuizzes)) {
        state.recentStudyQuizzes = state.recentStudyQuizzes.filter((x) => x && normalizeQuizCardKey(x) !== key);
      }
      if (state.chestQuizStats && typeof state.chestQuizStats === 'object') {
        delete state.chestQuizStats[key];
        if (card?.id) delete state.chestQuizStats[card.id];
      }
      if (Array.isArray(state.chestQuizSeen)) {
        state.chestQuizSeen = state.chestQuizSeen.filter((k) => k !== key && k !== card?.id);
      }
      saveState();
      return;
    }

    state.dislikedQuizCards = state.dislikedQuizCards.filter((x) => x !== key);
    if (!state.likedQuizCards.includes(key)) {
      state.likedQuizCards.push(key);
      if (state.likedQuizCards.length > 500) {
        state.likedQuizCards = state.likedQuizCards.slice(-500);
      }
    }
    if (allowPersistToRecent && card && typeof card === 'object') {
      rememberStudyQuizQuestions(card.topic || topicFallback, [card]);
    } else {
      saveState();
    }
  }

  function rememberStudyQuizQuestions(topic, questions) {
    if (!Array.isArray(questions) || questions.length === 0) return;
    if (!Array.isArray(state.recentStudyQuizzes)) state.recentStudyQuizzes = [];
    const now = Date.now();
    const incoming = questions
      .filter((item) => item && typeof item.q === 'string' && Array.isArray(item.options) && item.options.length >= 2 && !isQuizCardDisliked(item))
      .map((item) => {
        const cleanTopic = String(topic || 'Учёба').slice(0, 64);
        const cleanQ = String(item.q).trim();
        const subj = (item.subject && STUDY_SUBJECT_MAP[item.subject]) ? item.subject : inferStudySubjectId(cleanTopic, cleanQ);
        return {
          id: item.id || `user-${subj || 'mix'}-${cleanQ.slice(0, 28)}`,
          subject: subj || 'code',
          topic: cleanTopic,
          q: cleanQ,
          options: item.options.slice(0, 4).map((o) => String(o)),
          correct_index: Math.max(0, Math.min(item.options.length - 1, Number(item.correct_index) || 0)),
          explain: String(item.explain || '').trim(),
          savedAt: now
        };
      });
    if (incoming.length === 0) return;
    const seen = new Set(incoming.map((x) => x.q));
    const rest = state.recentStudyQuizzes.filter((x) => x && !seen.has(x.q));
    state.recentStudyQuizzes = [...incoming, ...rest].slice(0, 40);
    saveState();
  }

  function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function shuffleQuestionOptions(card) {
    if (!card || !Array.isArray(card.options) || card.options.length < 2) return card;
    const tagged = card.options.map((text, idx) => ({ text, isCorrect: idx === card.correct_index }));
    const mixed = shuffleArray(tagged);
    return {
      ...card,
      options: mixed.map((x) => x.text),
      correct_index: Math.max(0, mixed.findIndex((x) => x.isCorrect))
    };
  }

  function getNextRotatedSubjectId(avoidSubjectId = null) {
    const validIds = STUDY_SUBJECTS.map((s) => s.id);
    if (!Array.isArray(state.chestSubjectQueue)) state.chestSubjectQueue = [];
    // Keep only valid subject ids
    state.chestSubjectQueue = state.chestSubjectQueue.filter((id) => validIds.includes(id));

    if (state.chestSubjectQueue.length === 0) {
      let freshRound = shuffleArray(validIds);
      const lastSubj = avoidSubjectId || state.lastChestSubject;
      if (lastSubj && freshRound.length > 1 && freshRound[0] === lastSubj) {
        const swapIdx = 1 + Math.floor(Math.random() * (freshRound.length - 1));
        [freshRound[0], freshRound[swapIdx]] = [freshRound[swapIdx], freshRound[0]];
      }
      state.chestSubjectQueue = freshRound;
    }

    // Never repeat the immediate previous subject if avoidable
    const avoid = avoidSubjectId || state.lastChestSubject;
    let pickIdx = 0;
    if (avoid && state.chestSubjectQueue.length > 1 && state.chestSubjectQueue[0] === avoid) {
      pickIdx = 1;
    }
    const [chosenId] = state.chestSubjectQueue.splice(pickIdx, 1);
    state.lastChestSubject = chosenId;
    return chosenId;
  }

  function getCardsForSubject(subjectId) {
    const builtIn = STUDY_FLASHCARDS_BANK.filter((c) => c.subject === subjectId);
    const builtInIds = new Set(STUDY_FLASHCARDS_BANK.map((c) => c.id));
    const saved = (Array.isArray(state.recentStudyQuizzes) ? state.recentStudyQuizzes : [])
      .filter((item) => item && item.q && !builtInIds.has(item.id))
      .map((item) => {
        if (!hasCyrillic(item.q)) return item;
        // An old Russian card is shown in Hebrew or not at all
        const key = hashCardQuestion(item.q);
        const he = SAVED_CARDS_HE.find((c) => c.oldKey === key);
        return he ? { ...item, ...he } : null;
      })
      .filter(Boolean)
      .map((item) => {
        const subj = (item.subject && STUDY_SUBJECT_MAP[item.subject])
          ? item.subject
          : inferStudySubjectId(item.topic, item.q);
        return subj === subjectId
          ? { ...item, subject: subj, id: item.id || `saved-${subj}-${String(item.q).slice(0, 28)}` }
          : null;
      })
      .filter(Boolean);

    // Deduplicate by exact question text, keeping core bank + non-duplicate user study cards, excluding disliked cards
    const seenQ = new Set();
    const merged = [];
    [...builtIn, ...saved].forEach((c) => {
      if (!c || !c.q || seenQ.has(c.q) || isQuizCardDisliked(c)) return;
      seenQ.add(c.q);
      merged.push(c);
    });
    return merged;
  }

  function markChestCardSeen(card) {
    if (!card || !card.q) return;
    if (!Array.isArray(state.chestQuizSeen)) state.chestQuizSeen = [];
    const key = card.id || card.q;
    state.chestQuizSeen = state.chestQuizSeen.filter((k) => k !== key);
    state.chestQuizSeen.push(key);
    if (state.chestQuizSeen.length > 120) {
      state.chestQuizSeen = state.chestQuizSeen.slice(-120);
    }
  }

  function recordChestCardOutcome(card, isRight, now = Date.now()) {
    if (!card || !card.q) return;
    if (!state.chestQuizStats || typeof state.chestQuizStats !== 'object') state.chestQuizStats = {};
    const key = card.id || card.q;
    const prev = state.chestQuizStats[key] || { seen: 0, wrong: 0, streak: 0, lastSeenAt: 0, lastWrongAt: 0, nextReviewAt: 0 };
    const DAY_MS = 24 * 60 * 60 * 1000;
    prev.seen = (prev.seen || 0) + 1;
    prev.lastSeenAt = now;
    if (isRight) {
      prev.streak = (prev.streak || 0) + 1;
      const daysWait = Math.min(14, 3 * Math.pow(2, Math.max(0, prev.streak - 1)));
      prev.nextReviewAt = now + daysWait * DAY_MS;
    } else {
      prev.wrong = (prev.wrong || 0) + 1;
      prev.streak = 0;
      prev.lastWrongAt = now;
      prev.nextReviewAt = now + 3 * DAY_MS; // 3–7 day Spaced Repetition target!
    }
    state.chestQuizStats[key] = prev;
  }

  function pickSpacedRepetitionCard(usedSet, now = Date.now()) {
    const stats = state.chestQuizStats || {};
    const DAY_MS = 24 * 60 * 60 * 1000;
    const allCards = [];
    const seenQ = new Set();
    STUDY_SUBJECTS.forEach((s) => {
      getCardsForSubject(s.id).forEach((c) => {
        if (!c || !c.q || seenQ.has(c.q) || usedSet.has(c.q)) return;
        seenQ.add(c.q);
        allCards.push(c);
      });
    });

    // Priority 1: Cards answered wrong 3–7+ days ago (or due for spaced review)
    const dueWrong = [];
    const dueAged = [];
    const anyPastWrong = [];
    allCards.forEach((c) => {
      const st = stats[c.id || c.q];
      if (!st) return;
      const daysSinceWrong = st.lastWrongAt ? Math.floor((now - st.lastWrongAt) / DAY_MS) : -1;
      const daysSinceSeen = st.lastSeenAt ? Math.floor((now - st.lastSeenAt) / DAY_MS) : 0;
      if (st.wrong > 0 && daysSinceWrong >= 3 && daysSinceWrong <= 14) {
        dueWrong.push({ card: c, reason: `Повтор ошибки (${daysSinceWrong} дн. назад)` });
      } else if (st.nextReviewAt && now >= st.nextReviewAt && daysSinceSeen >= 3) {
        dueAged.push({ card: c, reason: `Повтор через ${daysSinceSeen} дн.` });
      } else if (st.wrong > 0 && st.streak === 0 && (now - (st.lastSeenAt || 0)) >= 2 * 60 * 1000) {
        anyPastWrong.push({ card: c, reason: 'Закрепляем сложную карточку' });
      }
    });

    const bucket = dueWrong.length > 0 ? dueWrong : (dueAged.length > 0 ? dueAged : anyPastWrong);
    if (bucket.length === 0) return null;
    const hit = bucket[Math.floor(Math.random() * bucket.length)];
    return { ...hit.card, isReview: true, reviewReason: hit.reason };
  }

  function pickNextChestQuestion(usedQuestions = [], avoidSubjectId = null) {
    const usedSet = new Set(usedQuestions);
    if (!Array.isArray(state.chestQuizSeen)) state.chestQuizSeen = [];

    // 35% chance to surface a Spaced Repetition review card (errors / 3–7 days ago) for balanced bonus!
    if (Math.random() < 0.35) {
      const srCard = pickSpacedRepetitionCard(usedSet, Date.now());
      if (srCard) {
        markChestCardSeen(srCard);
        saveState();
        return shuffleQuestionOptions(srCard);
      }
    }

    const subjectId = getNextRotatedSubjectId(avoidSubjectId);
    let pool = getCardsForSubject(subjectId);
    if (pool.length === 0) {
      pool = STUDY_SUBJECTS.flatMap((s) => getCardsForSubject(s.id));
    }
    if (pool.length === 0) return null;

    const seenSet = new Set(state.chestQuizSeen);
    let candidates = pool.filter((c) => !usedSet.has(c.q) && !seenSet.has(c.id || c.q) && !isQuizCardDisliked(c));

    // If every card in this subject has been seen in recent chests, clear ONLY this subject's seen keys so it cycles freshly!
    if (candidates.length === 0) {
      const subjKeys = new Set(pool.map((c) => c.id || c.q));
      state.chestQuizSeen = state.chestQuizSeen.filter((k) => !subjKeys.has(k));
      candidates = pool.filter((c) => !usedSet.has(c.q) && !isQuizCardDisliked(c));
    }
    if (candidates.length === 0) candidates = pool.filter((c) => !isQuizCardDisliked(c));
    if (candidates.length === 0) return null;

    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (!picked) return null;
    markChestCardSeen(picked);
    saveState();
    return shuffleQuestionOptions(picked);
  }

  function spawnChestTapSparkle(stageEl, tier) {
    if (!stageEl) return;
    const glyphs = tier === 'cat'
      ? ['🐾', '🐱', '✨', '💖']
      : tier === 'dish'
        ? ['🍰', '🍓', '✨', '🫖']
        : tier === 'decor'
          ? ['✨', '🎀', '🌸', '💫']
          : ['🌱', '🌷', '☀️', '✨'];
    for (let i = 0; i < 4; i++) {
      const sp = document.createElement('span');
      sp.className = 'chest-tap-sparkle';
      sp.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      const angle = (Math.random() * Math.PI * 2);
      const dist = 42 + Math.random() * 44;
      sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 12)}px`);
      stageEl.appendChild(sp);
      setTimeout(() => sp.remove(), 620);
    }
  }

  function openChest(tier) {
    const chestDef = CHESTS[tier];
    if (!chestDef || (state.chests[tier] || 0) <= 0) return;
    if (!chestModalEl || !chestModalInnerEl) return;

    clearChestSession();
    const firstQ = pickNextChestQuestion([]);
    if (!firstQ) {
      chestModalEl.hidden = false;
      finalizeAndRevealChest(tier);
      return;
    }
    activeChestSession = {
      tier,
      chestDef,
      phase: 'quiz', // 'quiz' -> 'bursting' -> 'revealed'
      question: firstQ,
      usedQs: firstQ ? [firstQ.q] : [],
      answeredIdx: null,
      wrongAnswered: false,
      attempts: 0,
      cardRating: null
    };

    const cardEl = chestModalEl.querySelector('.chest-modal-card');
    if (cardEl) cardEl.classList.toggle('legendary-burst', tier === 'cat' || tier === 'decor');

    SFX.plant();
    renderInteractiveChestModal();
    chestModalEl.hidden = false;
  }

  function handleChestQuizAnswer(optIdx) {
    const sess = activeChestSession;
    if (!sess || sess.phase !== 'quiz' || !sess.question || sess.answeredIdx !== null) return;
    sess.answeredIdx = optIdx;
    sess.attempts += 1;
    const isRight = optIdx === sess.question.correct_index;
    recordChestCardOutcome(sess.question, isRight, Date.now());

    if (isRight) {
      sess.phase = 'bursting';
      sess.wrongAnswered = false;
      SFX.cipherUnlock();
      renderInteractiveChestModal();
      const stageEl = document.getElementById('chestInteractiveStage');
      const imgEl = document.getElementById('chestClosedImg');
      if (imgEl) {
        // Keep .chest-idle-img so dimensions stay locked at 112x112 (fixes stretch-then-shrink bug!)
        imgEl.classList.remove('chest-locked-wiggle');
        imgEl.classList.add('chest-burst-pop');
      }
      spawnChestTapSparkle(stageEl, sess.tier);
      spawnChestTapSparkle(stageEl, sess.tier);
      if (sess.cardRating) {
        chestRevealTimer = setTimeout(() => {
          finalizeAndRevealChest(sess.tier);
        }, 620);
      }
    } else {
      sess.wrongAnswered = true;
      SFX.cipherWrong();
      renderInteractiveChestModal();
      const imgEl = document.getElementById('chestClosedImg');
      if (imgEl) {
        imgEl.classList.remove('chest-locked-wiggle');
        void imgEl.offsetWidth;
        imgEl.classList.add('chest-locked-wiggle');
      }
    }
  }

  function dealAnotherChestQuestion() {
    const sess = activeChestSession;
    if (!sess || sess.phase !== 'quiz' || !sess.cardRating) return;
    const prevSubj = sess.question?.subject || null;
    const nextQ = pickNextChestQuestion(sess.usedQs, prevSubj);
    if (!nextQ) {
      finalizeAndRevealChest(sess.tier);
      return;
    }
    if (!sess.usedQs.includes(nextQ.q)) sess.usedQs.push(nextQ.q);
    if (sess.usedQs.length >= 30) sess.usedQs = [nextQ.q];
    sess.question = nextQ;
    sess.answeredIdx = null;
    sess.wrongAnswered = false;
    sess.cardRating = null;
    SFX.plant();
    renderInteractiveChestModal();
  }

  function renderInteractiveChestModal() {
    const sess = activeChestSession;
    if (!sess || !chestModalInnerEl) return;
    const { tier, chestDef, phase, question, answeredIdx, wrongAnswered } = sess;
    const letters = ['A', 'B', 'C', 'D'];
    const isAnswered = answeredIdx !== null;

    const cardDir = getCardDir(question);
    const optionsHtml = (question?.options || []).map((opt, idx) => {
      let cls = 'chest-quiz-opt';
      if (isAnswered) {
        if (idx === question.correct_index) cls += ' is-correct';
        else if (idx === answeredIdx) cls += ' is-wrong';
        else cls += ' is-dim';
      }
      return `
        <button type="button" class="${cls}" dir="${cardDir}" data-chest-opt="${idx}" ${isAnswered ? 'disabled' : ''}>
          <span class="chest-quiz-letter">${letters[idx] || idx + 1}</span>
          <span class="chest-quiz-opt-text">${formatCardText(opt)}</span>
        </button>
      `;
    }).join('');

    let feedbackHtml = '';
    const hasCardRating = Boolean(sess.cardRating);
    if (phase === 'bursting') {
      feedbackHtml = `
        <div class="chest-quiz-feedback ok">
          <strong>✨ Верно! ${hasCardRating ? 'Сундук открывается…' : 'Замок открыт!'}</strong>
          ${question?.explain ? `<span class="card-explain" dir="${cardDir}">${formatCardText(question.explain)}</span>` : ''}
        </div>
        ${!hasCardRating ? '<p class="card-rate-gate-hint">Отметь 👍 или 👎 внизу карточки, чтобы открыть сундук</p>' : ''}
        <button type="button" class="btn-primary chest-next-q-btn" id="chestRevealReadyBtn" ${hasCardRating ? '' : 'disabled'}>🎁 Открыть сундук!</button>
      `;
    } else if (wrongAnswered) {
      feedbackHtml = `
        <div class="chest-quiz-feedback bad">
          <strong>Не совсем — держи разбор и пробуй другой вопрос:</strong>
          ${question?.explain ? `<span class="card-explain" dir="${cardDir}">${formatCardText(question.explain)}</span>` : ''}
        </div>
        ${!hasCardRating ? '<p class="card-rate-gate-hint">Отметь 👍 или 👎 внизу карточки, чтобы получить следующую</p>' : ''}
        <button type="button" class="btn-primary chest-next-q-btn" id="chestNextQuestionBtn" ${hasCardRating ? '' : 'disabled'}>🔄 Другой вопрос</button>
      `;
    }

    const subjInfo = STUDY_SUBJECT_MAP[question?.subject] || null;
    const subjBadgeHtml = subjInfo
      ? `<span class="chest-subj-pill ${subjInfo.accent}">${subjInfo.icon} <bdi>${escapeHtml(subjInfo.he)}</bdi></span>${question?.topic && !hasCyrillic(question.topic) ? `<span class="chest-topic-sub" dir="rtl">${formatCardText(question.topic)}</span>` : ''}`
      : `<span class="chest-subj-pill subj-code">📚 Карточка</span><span class="chest-topic-sub">${escapeHtml(question?.topic || 'Учёба')}</span>`;

    const srBannerHtml = question?.isReview
      ? `<div class="chest-sr-badge">🔁 Умное повторение · ${escapeHtml(question.reviewReason || 'Закрепление')}</div>`
      : '';

    const rateLabel = sess.cardRating === 'like'
      ? '✅ Сохранена на следующие разы'
      : sess.cardRating === 'dislike'
        ? '🗑 Забудем — больше не покажем'
        : 'Оставить на следующие разы?';

    chestModalInnerEl.innerHTML = `
      <button type="button" class="chest-modal-close-x" id="chestCancelBtn" title="Закрыть (сундук останется у тебя)" aria-label="Закрыть">✕</button>
      <span class="chest-rarity-tag rarity-${tier}">${chestDef.name} · ${chestDef.rarityLabel}</span>
      <div class="chest-stage-visual chest-interactive-stage compact-chest-stage" id="chestInteractiveStage">
        <div class="chest-burst-aura" id="chestInteractiveAura"></div>
        <img class="chest-idle-img" id="chestClosedImg" src="${chestDef.img}" alt="${chestDef.name}" draggable="false" />
      </div>
      <h2 class="chest-reveal-title chest-quiz-heading" id="chestModalTitle">${phase === 'bursting' ? '✨ Замок открыт!' : 'Учебная карточка · открой сундук'}</h2>
      ${srBannerHtml}
      <div class="chest-quiz-box rarity-${tier}">
        <div class="chest-quiz-topic">${subjBadgeHtml}</div>
        <div class="chest-quiz-q" dir="${cardDir}">${formatCardText(question?.q || '')}</div>
        <div class="chest-quiz-opts">${optionsHtml}</div>
        <div class="card-rate-bar compact" role="group" aria-label="Оценка карточки">
          <span class="card-rate-label">${rateLabel}</span>
          <div class="card-rate-actions">
            <button type="button" class="card-rate-btn like ${sess.cardRating === 'like' ? 'is-active' : ''}" data-chest-rate="like">👍 Лайк</button>
            <button type="button" class="card-rate-btn dislike ${sess.cardRating === 'dislike' ? 'is-active' : ''}" data-chest-rate="dislike">👎 Дизлайк</button>
          </div>
        </div>
      </div>
      ${feedbackHtml}
    `;

    const cancelBtn = document.getElementById('chestCancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', closeChestModal);

    chestModalInnerEl.querySelectorAll('[data-chest-opt]').forEach((btn) => {
      btn.addEventListener('click', () => handleChestQuizAnswer(Number(btn.dataset.chestOpt)));
    });

    chestModalInnerEl.querySelectorAll('[data-chest-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vote = btn.dataset.chestRate;
        if (!sess.question) return;
        sess.cardRating = vote;
        rateQuizCard(sess.question, vote, sess.question?.topic || 'Учёба', true);
        SFX.plant();
        renderInteractiveChestModal();
      });
    });

    const revealReadyBtn = document.getElementById('chestRevealReadyBtn');
    if (revealReadyBtn) {
      revealReadyBtn.addEventListener('click', () => {
        if (!sess.cardRating) return;
        if (chestRevealTimer) {
          clearTimeout(chestRevealTimer);
          chestRevealTimer = null;
        }
        finalizeAndRevealChest(sess.tier);
      });
    }

    const nextQBtn = document.getElementById('chestNextQuestionBtn');
    if (nextQBtn) nextQBtn.addEventListener('click', dealAnotherChestQuestion);
  }

  // A chest is spent only together with its reward: if anything fails on the way, everything is rolled back
  function finalizeAndRevealChest(tier, owedCatId = null) {
    const before = JSON.stringify(state);
    try {
      openChestAndReveal(tier, owedCatId);
    } catch (err) {
      console.error('Chest could not be opened', err);
      state = JSON.parse(before);
      if (owedCatId) state.owedCatReveals = state.owedCatReveals.filter((id) => id !== owedCatId);
      closeChestModal();
      renderHud();
      if (activeDrawer) renderDrawerContent();
      saveState();
      if (!owedCatId) showToast('Сундук не открылся, но он остался у тебя. Попробуй ещё раз!');
    }
  }

  // Shows the cats whose chest was spent before the reward window could appear
  function revealOwedCats() {
    if (!state.owedCatReveals?.length || document.hidden || isShopPreviewActive()) return;
    if (!cloudInitialSynced && cloudSyncState !== 'offline' && persistenceEnabled) return;
    if ([...document.querySelectorAll('.modal-backdrop')].some((el) => el.getClientRects().length > 0)) return;
    const [catId] = state.owedCatReveals;
    clearChestSession();
    chestModalEl.hidden = false;
    finalizeAndRevealChest('cat', catId);
  }

  function openChestAndReveal(tier, owedCatId) {
    const chestDef = CHESTS[tier];
    if (!chestDef || (!owedCatId && (state.chests[tier] || 0) <= 0)) {
      closeChestModal();
      return;
    }

    if (owedCatId) {
      state.owedCatReveals = state.owedCatReveals.filter((id) => id !== owedCatId);
    } else {
      state.chests[tier] -= 1;
      const chestStats = ensureStateStats();
      chestStats.chestsOpened = (chestStats.chestsOpened || 0) + 1;
      advanceWeeklyGoal('wk_cats', 1);
    }
    const reward = owedCatId ? { kind: 'cat', item: CATS[owedCatId] } : pickChestReward(tier);
    const now = Date.now();
    if (reward.kind === 'cat' || reward.kind === 'seed' || reward.kind === 'dish' || reward.kind === 'bouquet' || reward.kind === 'decor') {
      if (reward.kind === 'cat') {
        const cat = reward.item;
        if (!state.unlockedCats.includes(cat.id)) state.unlockedCats.push(cat.id);
        recordSurpriseKind('cat');
        state.cats[cat.id].presentUntil = Math.max(now, state.cats[cat.id].presentUntil || 0) + 45 * 60 * 1000;
        if (window.ConservatoryMusic && state.musicOn && typeof window.ConservatoryMusic.playCatArrival === 'function') {
          window.ConservatoryMusic.playCatArrival();
        }
      } else if (reward.kind === 'seed') {
        const plant = reward.item;
        if (!state.unlockedPlants.includes(plant.id)) state.unlockedPlants.push(plant.id);
        recordSurpriseKind('seed');
      } else if (reward.kind === 'dish') {
        const dish = reward.item;
        if (!state.unlockedDishes.includes(dish.id)) state.unlockedDishes.push(dish.id);
        recordSurpriseKind('dish');
      } else if (reward.kind === 'bouquet') {
        const bq = reward.item;
        if (!Array.isArray(state.unlockedBouquets)) state.unlockedBouquets = ['lavMini'];
        if (!state.unlockedBouquets.includes(bq.id)) state.unlockedBouquets.push(bq.id);
        recordSurpriseKind('bouquet');
      } else if (reward.kind === 'decor') {
        const dec = reward.item;
        if (!Array.isArray(state.unlockedDecor)) state.unlockedDecor = [];
        if (!state.unlockedDecor.includes(dec.unlockKey)) state.unlockedDecor.push(dec.unlockKey);
        recordSurpriseKind('decor');
      }

    } else {
      const l = reward.loot;
      if (l.coins) { state.coins += l.coins; addEarnedCoinsStat(l.coins); }
      if (l.sun) { state.sunlight += l.sun; }
      if (l.waters) { state.breakWatersLeft = (state.breakWatersLeft || 0) + l.waters; }
      if (l.boostMin) {
        grantTemporaryGrowthBuff(l.boostMin, now);
      }
      if (l.coinBuffPct && l.coinBuffMin) {
        grantTemporaryCoinBuff(l.coinBuffPct, l.coinBuffMin, now);
      }
      if (l.freezeTokens) {
        state.freezeTokens = Math.min(99, (state.freezeTokens || 0) + l.freezeTokens);
      }
      if (l.xp) { addXp(l.xp); }
    }

    if (activeChestSession) activeChestSession.phase = 'revealed';
    checkAchievementToast();
    saveState();
    renderHud();
    renderCats();
    renderZoneTabs();
    if (activeDrawer) renderDrawerContent();

    if (!chestModalEl || !chestModalInnerEl) return;
    SFX.sunburst();
    if (reward.kind === 'cat') {
      const cat = reward.item;
      const fav = PLANTS[cat.favPlant];
      const favKnown = fav && isPlantUnlocked(fav.id);
      chestModalInnerEl.innerHTML = `
        <span class="chest-rarity-tag rarity-${tier}">🐱 Новый кот · ${chestDef.rarityLabel}</span>
        <div class="chest-stage-visual">
          <div class="chest-burst-aura"></div>
          <img class="chest-reveal-sprite" src="${cat.img}" alt="${cat.name}" />
        </div>
        <h2 class="chest-reveal-title" id="chestModalTitle">${cat.name}!</h2>
        <p class="chest-reveal-sub">${cat.title}</p>
        <p class="chest-reveal-desc">
          Уже прибежал${cat.female ? 'а' : ''} в оранжерею на 45 минут!
          🐾 Привлекает гостей в кафешку · +🪙 за поглаживание${favKnown ? ` · ❤️ любит: ${fav.name}` : ' · ❤️ любит редкое лакомство'}
        </p>
        <button type="button" class="btn-primary" id="closeChestRevealBtn">Познакомиться ✨</button>
      `;
    } else if (reward.kind === 'seed') {
      const plant = reward.item;
      chestModalInnerEl.innerHTML = `
        <span class="chest-rarity-tag rarity-${tier}">🌱 Новое семя · ${chestDef.rarityLabel}</span>
        <div class="chest-stage-visual">
          <div class="chest-burst-aura"></div>
          <img class="chest-reveal-sprite" src="${plant.img}" alt="${plant.name}" />
        </div>
        <h2 class="chest-reveal-title" id="chestModalTitle">${plant.name}!</h2>
        <p class="chest-reveal-sub">${plant.category} · ${Math.round(plant.growSec / 60)} мин · +${plant.harvestCoins} 🪙 за урожай</p>
        <p class="chest-reveal-desc">${plant.desc}</p>
        <button type="button" class="btn-primary" id="closeChestRevealBtn">Ура, в семена ✨</button>
      `;
    } else if (reward.kind === 'dish') {
      const dish = reward.item;
      chestModalInnerEl.innerHTML = `
        <span class="chest-rarity-tag rarity-${tier}">🍲 Новый рецепт кухни · ${chestDef.rarityLabel}</span>
        <div class="chest-stage-visual">
          <div class="chest-burst-aura"></div>
          <img class="chest-reveal-sprite" src="${dish.img}" alt="${dish.name}" />
        </div>
        <h2 class="chest-reveal-title" id="chestModalTitle">${dish.name}!</h2>
        <p class="chest-reveal-sub">Кухня · готовится ${Math.round((dish.cookSec || 1800) / 60)} мин · ~${dish.sellCoins} 🪙</p>
        <p class="chest-reveal-desc">${dish.desc}</p>
        <button type="button" class="btn-primary" id="closeChestRevealBtn">Открыть на Кухне ✨</button>
      `;
    } else if (reward.kind === 'bouquet') {
      const bq = reward.item;
      chestModalInnerEl.innerHTML = `
        <span class="chest-rarity-tag rarity-${tier}">💐 Новый букет мастерской · ${chestDef.rarityLabel}</span>
        <div class="chest-stage-visual">
          <div class="chest-burst-aura"></div>
          <img class="chest-reveal-sprite" src="${bq.img}" alt="${bq.name}" />
        </div>
        <h2 class="chest-reveal-title" id="chestModalTitle">${bq.name}!</h2>
        <p class="chest-reveal-sub">Мастерская букетов · ${Math.round((bq.craftSec || 1800) / 60)} мин · ~${bq.sellCoins} 🪙</p>
        <p class="chest-reveal-desc">${bq.desc}</p>
        <button type="button" class="btn-primary" id="closeChestRevealBtn">Ура, в Букеты ✨</button>
      `;
    } else if (reward.kind === 'decor') {
      const dec = reward.item;
      const dItem = dec.item;
      const isWardrobe = dec.room === 'wardrobe';
      const z = isWardrobe ? { icon: '👗', name: 'Гардероб' } : (ZONES[dec.room] || ZONES.greenhouse);
      const visualHtml = dItem.img
        ? `<img class="chest-reveal-sprite" src="${dItem.img}" alt="${dItem.name}" />`
        : `<div class="swatch-thumb" style="width:94px;height:94px;font-size:40px;border-radius:26px;background:${dItem.swatch};box-shadow:0 10px 24px rgba(104,72,44,0.2)">${dItem.icon || '✨'}</div>`;
      const tagLabel = isWardrobe
        ? (dec.tab === 'hair' ? `💇‍♀️ Новая причёска в Гардеробе · ${chestDef.rarityLabel}` : `👗 Новый образ в Гардеробе · ${chestDef.rarityLabel}`)
        : `🛍 Новый декор в магазине · ${chestDef.rarityLabel}`;
      chestModalInnerEl.innerHTML = `
        <span class="chest-rarity-tag rarity-${tier}">${tagLabel}</span>
        <div class="chest-stage-visual">
          <div class="chest-burst-aura"></div>
          ${visualHtml}
        </div>
        <h2 class="chest-reveal-title" id="chestModalTitle">${dItem.name}!</h2>
        <p class="chest-reveal-sub">${z.icon} ${isWardrobe ? 'Раздел «Гардероб»' : `Магазин «${z.name}»`} · цена ${getDecorPrice(dItem.price)} 🪙</p>
        <p class="chest-reveal-desc">${dItem.desc} ${isWardrobe ? 'Скрытый стиль открыт в Гардеробе — можно примерить прямо сейчас!' : 'Вещь открылась в магазине — можешь примерить её и купить за монетки, если понравится!'}</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn-primary" id="openUnlockedDecorShopBtn">${isWardrobe ? '👗 Примерить в Гардеробе' : '🛍 Примерить в магазине'}</button>
          <button type="button" class="btn-soft" id="closeChestRevealBtn">Потом ✨</button>
        </div>
      `;
      const goShopBtn = document.getElementById('openUnlockedDecorShopBtn');
      if (goShopBtn) {
        goShopBtn.addEventListener('click', () => {
          closeChestModal();
          if (isWardrobe) {
            activeWardrobeTab = dec.tab || 'outfits';
          } else {
            if (state.currentZone !== dec.room) switchZone(dec.room);
            if (dec.tab) activeShopTab = dec.tab;
          }
          openDrawer('shop', isWardrobe ? 'wardrobe' : dec.room);
        });
      }
    } else {
      const l = reward.loot || {};
      const isMega = l.jackpot === 'mega_jackpot';
      const isJackpot = l.jackpot === 'jackpot' || isMega;
      const badgeTxt = isMega
        ? '👑 МЕГА-ДЖЕКПОТИЩЕ · 0.001%!!'
        : isJackpot
          ? '🏆 ДЖЕКПОТ · 0.05%!'
          : (l.rare ? `✨ Редкая добыча · ${chestDef.rarityLabel}` : `✨ Награда сундука · ${chestDef.rarityLabel}`);
      const iconHtml = l.icon
        ? `<div class="chest-treasure-emblem${isMega ? ' is-mega' : isJackpot ? ' is-jackpot' : ''}">${l.icon}</div>`
        : `<img class="chest-reveal-sprite" src="${chestDef.img}" alt="${chestDef.name}" />`;
      if (isJackpot && typeof SFX.levelUp === 'function') SFX.levelUp();
      chestModalInnerEl.innerHTML = `
        <span class="chest-rarity-tag rarity-${tier}${isJackpot ? ' is-jackpot-tag' : ''}">${badgeTxt}</span>
        <div class="chest-stage-visual${isMega ? ' chest-reveal-megajackpot' : isJackpot ? ' chest-reveal-jackpot' : ''}">
          <div class="chest-burst-aura"></div>
          ${iconHtml}
        </div>
        <h2 class="chest-reveal-title" id="chestModalTitle">${escapeHtml(l.label || 'Подарок оранжереи!')}</h2>
        <p class="chest-reveal-desc">${escapeHtml(l.desc || 'Приятный дроп из сундука — главный приз (25%) обязательно ждёт в следующих сундуках ✨')}</p>
        <button type="button" class="btn-primary" id="closeChestRevealBtn">${isJackpot ? 'УРА, ЗАБИРАЮ!! 🏆' : 'Забрать ✨'}</button>
      `;
    }
    const btn = document.getElementById('closeChestRevealBtn');
    if (btn) btn.addEventListener('click', dismissChestReveal);
    chestRevealedAt = Date.now();
  }

  // The second click of a double click must not close the reward before it is seen
  function dismissChestReveal() {
    if (Date.now() - chestRevealedAt < 700) return;
    closeChestModal();
  }

  // ===== Unified Global Lighting (v134 — 3 Base Modes + Storm Cozy & Winter Frost ONLY, all in top ☀️ menu!) =====
  const BASE_GLOBAL_LIGHTS = [
    { key: 'home:morning', cssClass: 'home-mood-morning', icon: '☀️', name: 'Тёплое утро',            swatch: 'linear-gradient(135deg,#fff6de,#f2dcb2)', isBase: true },
    { key: 'home:sunset',  cssClass: 'home-mood-sunset',  icon: '🌅', name: 'Розовый закат',          swatch: 'linear-gradient(135deg,#ffe2d4,#f6bca8)', isBase: true },
    { key: 'home:starry',  cssClass: 'home-mood-starry',  icon: '✨', name: 'Полночь со светлячками', swatch: 'linear-gradient(135deg,#4f5b8f,#2a3158)', isBase: true }
  ];

  const SPECIAL_GLOBAL_LIGHTS = [
    { key: 'wall:storm_cozy',   id: 'storm_cozy',   cssClass: 'theme-storm_cozy',   icon: '🌧️', name: 'Грозовой уют',      swatch: 'linear-gradient(135deg,#b8ced9,#6d8ea3)', isBase: false },
    { key: 'wall:winter_frost', id: 'winter_frost', cssClass: 'theme-winter_frost', icon: '❄️', name: 'Морозный хрусталь', swatch: 'linear-gradient(135deg,#e6f3fc,#bfdcf0)', isBase: false }
  ];

  function isBaseGlobalLightKey(key) {
    return key === 'home:morning' || key === 'home:sunset' || key === 'home:starry';
  }

  function isAllowedGlobalLightKey(key) {
    return isBaseGlobalLightKey(key) || key === 'wall:storm_cozy' || key === 'wall:winter_frost';
  }

  function getGlobalLightKey() {
    return isAllowedGlobalLightKey(state.globalLight) ? state.globalLight : 'home:morning';
  }

  function ensureRoomLightsMap() {
    state.roomLights = { greenhouse: null, ogorod: null, kitchen: null, cafe: null, study: null };
    return state.roomLights;
  }

  function getRoomCustomLightKey() {
    return null;
  }

  function getEffectiveLightKey() {
    return getGlobalLightKey();
  }

  function isNightShiftMode() {
    return getGlobalLightKey() === 'home:starry';
  }

  function isRoomNightSleep(zoneOverride = null) {
    const z = zoneOverride || getPreviewRoom();
    const eff = resolveGlobalLight(getEffectiveLightKey(z));
    const cls = eff?.cssClass || '';
    return cls === 'home-mood-starry' || cls === 'theme-midnight_fireflies' || cls === 'room-theme-midnight_fireflies';
  }

  function resolveGlobalLight(lightKey) {
    const key = typeof lightKey === 'string' ? lightKey : 'home:morning';
    if (key.endsWith(':midnight_fireflies')) return BASE_GLOBAL_LIGHTS[2];
    const baseHit = BASE_GLOBAL_LIGHTS.find((b) => b.key === key);
    if (baseHit) return baseHit;
    const specHit = SPECIAL_GLOBAL_LIGHTS.find((s) => s.key === key || key.endsWith(`:${s.id}`));
    if (specHit) return specHit;
    return BASE_GLOBAL_LIGHTS[0];
  }

  function getOwnedRoomLightOptions() {
    const ghOwned = new Set(state.decor?.owned || []);
    const rOwned = new Set(state.roomDecor?.owned || []);
    const purchased = SPECIAL_GLOBAL_LIGHTS.filter((s) =>
      ghOwned.has(s.key) || ['kitchen', 'cafe', 'ogorod', 'bouquets', 'home'].some((r) => rOwned.has(`${r}:theme:${s.id}`))
    );
    return { base: BASE_GLOBAL_LIGHTS, purchased };
  }

  function selectGlobalLight(lightKey, silentToast = false) {
    const wasNight = isNightShiftMode();
    const targetKey = isAllowedGlobalLightKey(lightKey) ? lightKey : 'home:morning';
    const meta = resolveGlobalLight(targetKey);
    state.globalLight = meta.key;
    if (meta.key.startsWith('home:')) state.home.mood = meta.key.slice(5);
    else state.home.mood = 'morning';
    state.roomLights = { greenhouse: null, ogorod: null, kitchen: null, cafe: null, study: null };
    resetRoomLampSwitches();
    if (shopPreview && (shopPreview.wallTheme !== undefined || shopPreview.roomTheme !== undefined)) {
      delete shopPreview.wallTheme;
      delete shopPreview.roomTheme;
      if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true);
      else syncPreviewModeUI();
    }
    const isNowNight = isNightShiftMode();
    syncRoomVisitors();
    SFX.plant();
    renderDecor(getPreviewRoom());
    renderHeroAvatar(getPreviewRoom());
    renderCats(getPreviewRoom());
    renderRoomScene();
    renderHud();
    if (lightPopoverEl && !lightPopoverEl.hidden) renderLightPopover();
    if (activeDrawer === 'shop' || activeDrawer === 'wardrobe' || activeDrawer === 'cafe') {
      renderDrawerContent();
    }
    saveState();
    if (!silentToast) {
      if (!wasNight && isNowNight) {
        showToast('✨ Полночь со светлячками: кафешка закрыта до рассвета — тишина, светлячки и спящие котики');
      } else if (wasNight && !isNowNight) {
        showToast(`${meta.icon} Режим для всех комнат: ${meta.name} · кафешка снова открыта!`);
      } else {
        showToast(`${meta.icon} Режим для всех комнат: ${meta.name}`);
      }
    }
  }

  function selectRoomLight(zoneId, lightKey, silentToast = false) {
    selectGlobalLight(lightKey || 'home:morning', silentToast);
  }

  function renderLightPopover() {
    if (!lightPopoverBodyEl) return;
    const globalKey = getGlobalLightKey();
    const { base, purchased } = getOwnedRoomLightOptions();
    const allModes = [...base, ...purchased];

    const makeChip = (opt) => {
      const isActive = globalKey === opt.key;
      return `
        <button type="button" class="light-chip${isActive ? ' active' : ''}" data-base-light-key="${opt.key}">
          <span class="light-chip-swatch" style="background:${opt.swatch}">${opt.icon}</span>
          <span class="light-chip-name">${opt.name}</span>
          ${opt.key === 'home:starry' ? '<span class="light-chip-sub">Тишина · котики спят</span>' : ''}
          ${isActive ? '<span class="light-chip-tag">✓ Включено</span>' : ''}
        </button>
      `;
    };

    const unboughtCount = SPECIAL_GLOBAL_LIGHTS.length - purchased.length;
    let html = `
      <div class="light-section-label">Свет и время суток (для всех комнат)</div>
      <div class="light-grid">${allModes.map(makeChip).join('')}</div>
    `;
    if (unboughtCount > 0) {
      html += `<p class="light-empty-hint">Ещё можно купить в Магазине Оранжереи: Грозовой уют и Морозный хрусталь — после покупки они появятся прямо здесь ✨</p>`;
    }

    lightPopoverBodyEl.innerHTML = html;
    lightPopoverBodyEl.querySelectorAll('[data-base-light-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectGlobalLight(btn.dataset.baseLightKey);
      });
    });
  }

  function renderStreakPopover() {
    if (!streakPopoverBodyEl) return;
    const now = Date.now();
    const todayKey = getStudyDayKey(now);
    const st = state.streak || { days: 0, best: 0, lastStudyDay: null };
    const doneToday = Boolean(st.lastStudyDay && st.lastStudyDay >= todayKey);
    const mile = getNextStreakMilestone(st.days);
    const pct = Math.min(100, Math.round(((st.days % 7 || (st.days > 0 && st.days % 7 === 0 ? 7 : 0)) / 7) * 100));
    const vac = getActiveVacation(now);
    const frz = isFreezeActive(now);
    const tokens = state.freezeTokens || 0;
    const uo = ensureUrgentOrder(now);

    let urgentHtml = '';
    if (uo) {
      const info = getOrderItemInfo(uo.kind, uo.itemId);
      const guest = CAFE_GUESTS[uo.guestId] || CAFE_GUESTS.student;
      const roomLabel = uo.kind === 'dish' ? '☕ Кафешка' : '💐 Букеты';
      if (uo.completed) {
        urgentHtml = `
          <div class="streak-card streak-card-done">
            <div class="streak-card-title">⚡ Заказ дня выполнен!</div>
            <div class="streak-card-sub">Ты успела порадовать ${guest.name} и забрала ×2 🪙 + бонусный сундук 🎁. Новый срочный заказ придёт завтра!</div>
          </div>
        `;
      } else if (uo.expired) {
        urgentHtml = `
          <div class="streak-card streak-card-warn">
            <div class="streak-card-title">⏳ Срочный заказ дня истёк</div>
            <div class="streak-card-sub">${guest.name} не дождался «${info?.name || 'заказ'}» за 24ч. Завтра придёт новый заказ дня!</div>
          </div>
        `;
      } else if (info) {
        const remMs = Math.max(0, (uo.expiresAt || now) - now);
        urgentHtml = `
          <div class="streak-card streak-card-urgent">
            <div class="streak-card-title">⚡ Заказ дня · ⏳ ${formatCountdownShort(remMs)}</div>
            <div class="streak-card-sub">${guest.name} ждёт «<strong>${info.name}</strong>» (готово: ${info.have}) → награда <strong>×2 🪙 + 🎁 ${CHESTS[peekNextRotatingChest(0)]?.name || 'Сундук'}</strong>!</div>
            <button type="button" class="btn-soft small" data-streak-act="go-urgent">Перейти в ${roomLabel} →</button>
          </div>
        `;
      }
    }

    const dustRemMs = Math.max(0, DUST_48H_MS - (now - (state.lastCleanedAt || now)));
    const dustFreshPct = Math.max(0, Math.min(100, Math.round((dustRemMs / DUST_48H_MS) * 100)));
    const dustHtml = state.windowsDusty
      ? `<div class="streak-card streak-card-warn"><div class="streak-card-title">🕸 Окна оранжереи запылились (48ч)</div><div class="streak-card-sub">Каждый час уходит <strong>−${DUST_COIN_DRAIN_PER_HOUR} 🪙</strong> (до 0) и каждые сутки <strong>−1 ♥ дружбы</strong> у гостей. Сдай любую учебную работу, чтобы навести чистоту!</div></div>`
      : `<div class="streak-card streak-card-done">
           <div class="streak-card-title">✨ Окна оранжереи чистые · штрафа нет</div>
           <div class="streak-card-sub">${isTimeProtected(now)
             ? '🧊 На паузе (заморозка / каникулы) — пыль не садится!'
             : `До запыления (48ч): осталось <strong>${formatCountdownShort(dustRemMs)}</strong> (потом −${DUST_COIN_DRAIN_PER_HOUR} 🪙/ч и −1 ♥ гостям/сут.)`}</div>
           <div class="streak-bar dust-fresh-bar"><div class="streak-bar-fill dust-fresh-fill" style="width:${dustFreshPct}%"></div></div>
         </div>`;

    const freezeHtml = `
      <div class="streak-card streak-card-ice">
        <div class="streak-card-title">🧊 Заморозка на 1 день (в запасе: ${tokens}/${FREEZE_MAX_STOCK})</div>
        <div class="streak-card-sub">${frz
          ? `Активна ещё <strong>${formatCountdownShort(state.freezeUntil - now)}</strong> — цветы, плита, букеты, коты, окна и серия на паузе!`
          : 'На случай болезни или выходного: ставит на паузу ВСЕ 24ч/48ч таймеры, котов и серию на 24 часа.'}</div>
        <div class="streak-card-actions">
          <button type="button" class="btn-soft small" data-streak-act="buy-freeze" ${tokens >= FREEZE_MAX_STOCK || state.coins < FREEZE_PRICE ? 'disabled' : ''}>
            Купить · ${FREEZE_PRICE} 🪙
          </button>
          <button type="button" class="btn-soft small ${tokens > 0 ? 'chest-open-btn' : ''}" data-streak-act="use-freeze" ${tokens <= 0 ? 'disabled' : ''}>
            ${frz ? '+24ч к заморозке' : 'Активировать 24ч'}
          </button>
        </div>
      </div>
    `;

    const vacInfo = VACATION_WINDOWS[0];
    const vacHtml = `
      <div class="streak-card streak-card-vac">
        <div class="streak-card-title">${vac ? '🏖 Сейчас активны каникулы!' : '🏖 Авто-отпуск после сессии'}</div>
        <div class="streak-card-sub">Фиксированные даты после последнего экзамена (11.02.2027): <strong>12–18 февраля 2027</strong> (${vacInfo.label}). В эту неделю всё автоматически заморожено — отдыхай спокойно!</div>
      </div>
    `;

    streakPopoverBodyEl.innerHTML = `
      <div class="streak-hero-box${doneToday ? ' lit' : ''}">
        <div class="streak-flame">${doneToday ? '🔥' : '🕯️'} <strong>${st.days}</strong> <span>дн. подряд</span></div>
        <div class="streak-status-tag">${doneToday ? '✅ Зачтено сегодня!' : '⏳ Сдай учёбу сегодня, чтобы не погас!'}</div>
        <div class="streak-best">Рекорд: ${st.best || 0} дн. · До ${mile.isLegendary ? '🎁 ×3 сундуков' : '🎁 ×2 сундуков'}: ещё <strong>${mile.left} дн.</strong></div>
        <div class="streak-bar"><div class="streak-bar-fill" style="width:${pct}%"></div></div>
        <div class="streak-ladder">День считается до 04:00 · +1 сундук в день · 7 дн.: ×2 · 14 дн.: ×3</div>
      </div>
      ${urgentHtml}
      ${dustHtml}
      ${freezeHtml}
      ${vacHtml}
    `;

    const goBtn = streakPopoverBodyEl.querySelector('[data-streak-act="go-urgent"]');
    if (goBtn && uo) {
      goBtn.addEventListener('click', () => {
        streakPopoverEl.hidden = true;
        switchZone('cafe');
      });
    }
    const buyFrzBtn = streakPopoverBodyEl.querySelector('[data-streak-act="buy-freeze"]');
    if (buyFrzBtn) buyFrzBtn.addEventListener('click', buyFreezeToken);
    const useFrzBtn = streakPopoverBodyEl.querySelector('[data-streak-act="use-freeze"]');
    if (useFrzBtn) useFrzBtn.addEventListener('click', activateFreeze24h);
  }

  function getEffectiveRoomBgId(zoneId) {
    const z = zoneId || getPreviewRoom();
    if (isShopPreviewActive() && shopPreview.room === z && shopPreview.roomBg !== undefined) {
      return shopPreview.roomBg;
    }
    return state.roomBackgrounds?.[z] || 'default';
  }

  function getEffectiveRoomBgUrl(zoneId) {
    const z = zoneId || getPreviewRoom();
    const bgId = getEffectiveRoomBgId(z);
    const list = ROOM_BACKGROUNDS[z] || [];
    const found = list.find((b) => b.id === bgId);
    return found?.img || ZONES[z]?.bg || './assets/greenhouse-bg.jpg';
  }

  // Exact straight-on flat window pane cutouts per room (v168!)
  const ROOM_WINDOW_PANES = {
    greenhouse: [
      { left: 4.5,  top: 20.0, width: 15.0, height: 43.0, arch: true },
      { left: 23.0, top: 20.0, width: 15.0, height: 43.0, arch: true },
      { left: 41.5, top: 19.0, width: 17.0, height: 59.0, arch: true },
      { left: 62.0, top: 20.0, width: 15.0, height: 43.0, arch: true },
      { left: 80.5, top: 20.0, width: 15.0, height: 43.0, arch: true },
      { left: 2.0,  top: 0.0,  width: 96.0, height: 12.0, arch: false }
    ],
    kitchen: [
      { left: 41.0, top: 19.0, width: 18.0, height: 45.0, arch: false }
    ],
    cafe: [
      { left: 11.5, top: 17.0, width: 17.5, height: 46.0, arch: true },
      { left: 41.2, top: 17.0, width: 17.5, height: 46.0, arch: true },
      { left: 71.0, top: 17.0, width: 17.5, height: 46.0, arch: true }
    ],
    study: [
      { left: 13.4, top: 20.3, width: 14.0, height: 40.3, arch: true },
      { left: 72.6, top: 20.3, width: 14.0, height: 40.3, arch: true }
    ],
    ogorod: [
      { left: 0, top: 0, width: 100, height: 100, arch: false, fullOutdoor: true }
    ]
  };

  function appendWindowWeatherEffects(zone, lightClassName, roomBgId) {
    if (!decorLayerEl) return;
    const isMidnightFireflies = (
      lightClassName === 'home-mood-starry' ||
      lightClassName === 'theme-midnight_fireflies' ||
      lightClassName === 'room-theme-midnight_fireflies'
    );

    // 1. Magical fireflies inside room ONLY for "Полночь со светлячками" — render ABOVE night darkness (in lampGlowLayerEl) so they genuinely glow!
    if (isMidnightFireflies) {
      const fireflyHost = lampGlowLayerEl || decorLayerEl;
      // Many tiny lights, evenly scattered (golden-ratio steps), no large glowing balls
      for (let idx = 0; idx < 64; idx += 1) {
        const orb = document.createElement('span');
        const size = 5 + (idx % 4);
        orb.className = 'decor-firefly-orb';
        orb.style.left = `${(3 + ((idx * 61.803) % 94)).toFixed(1)}%`;
        orb.style.top = `${(10 + ((idx * 38.197 + (idx % 7) * 4) % 74)).toFixed(1)}%`;
        orb.style.width = `${size}px`;
        orb.style.height = `${size}px`;
        orb.style.animationDelay = `-${(idx * 0.65).toFixed(2)}s`;
        orb.style.animationDuration = `${(4.8 + (idx % 5) * 0.9).toFixed(2)}s`;
        fireflyHost.appendChild(orb);
      }
    }

    // 2. Outdoor weather (snow / rain / sakura petals) clipped STRICTLY inside window panes!
    // Pure clear sky-blue glass ('sky') deliberately has ZERO outdoor trees or weather particles.
    let outdoorWeather = null;
    if (roomBgId === 'sky') {
      outdoorWeather = null;
    } else if (roomBgId === 'winter' || lightClassName === 'theme-winter_frost' || lightClassName === 'room-theme-winter_frost') {
      outdoorWeather = 'snow';
    } else if (roomBgId === 'rain' || lightClassName === 'theme-storm_cozy' || lightClassName === 'room-theme-storm_cozy') {
      outdoorWeather = 'rain';
    } else if (roomBgId === 'sakura') {
      outdoorWeather = 'sakura';
    }

    const panes = ROOM_WINDOW_PANES[zone] || [];
    if (outsideWeatherLayerEl) outsideWeatherLayerEl.innerHTML = '';
    if (zone === 'greenhouse' && outsideWeatherLayerEl) {
      // Greenhouse 2.0: render snow / rain / sakura petals PHYSICALLY BEHIND the transparent glass window frames!
      if (outdoorWeather) {
        const count = outdoorWeather === 'rain' ? 28 : outdoorWeather === 'snow' ? 30 : 20;
        for (let i = 0; i < count; i += 1) {
          const el = document.createElement('span');
          const seed = 31 + i * 11;
          if (outdoorWeather === 'snow') {
            el.className = 'window-snow-flake';
            const sz = 3.4 + (seed % 4) * 1.15;
            el.style.width = `${sz}px`;
            el.style.height = `${sz}px`;
            el.style.left = `${(12 + (i + 0.5) * (88 / count) + ((seed % 5) - 2) * 1.6).toFixed(1)}%`;
            const dur = 5.2 + (seed % 4) * 0.95;
            el.style.animationDelay = `-${((seed * 0.41) % dur).toFixed(2)}s`;
            el.style.animationDuration = `${dur.toFixed(2)}s`;
          } else if (outdoorWeather === 'rain') {
            el.className = 'window-rain-drop';
            el.style.left = `${(12 + (i + 0.4) * (88 / count) + ((seed % 3) - 1) * 1.8).toFixed(1)}%`;
            const dur = 0.95 + (seed % 4) * 0.14;
            el.style.animationDelay = `-${((seed * 0.19) % dur).toFixed(2)}s`;
            el.style.animationDuration = `${dur.toFixed(2)}s`;
          } else {
            el.className = 'window-sakura-petal';
            el.style.left = `${(12 + (i + 0.5) * (88 / count)).toFixed(1)}%`;
            const dur = 6.2 + (seed % 4) * 1.05;
            el.style.animationDelay = `-${((seed * 0.67) % dur).toFixed(2)}s`;
            el.style.animationDuration = `${dur.toFixed(2)}s`;
          }
          outsideWeatherLayerEl.appendChild(el);
        }
      }
    } else if (outdoorWeather && panes.length > 0) {
      panes.forEach((pane, pIdx) => {
        const box = document.createElement('div');
        box.className = `window-weather-pane${pane.arch ? ' arch-pane' : ''}${pane.fullOutdoor ? ' outdoor-pane' : ''}`;
        box.style.left = `${pane.left}%`;
        box.style.top = `${pane.top}%`;
        box.style.width = `${pane.width}%`;
        box.style.height = `${pane.height}%`;

        const count = pane.fullOutdoor
          ? (outdoorWeather === 'rain' ? 24 : outdoorWeather === 'snow' ? 24 : 16)
          : outdoorWeather === 'rain'
            ? Math.min(8, Math.max(4, Math.round(pane.width * 0.28)))
            : outdoorWeather === 'snow'
              ? Math.min(9, Math.max(4, Math.round(pane.width * 0.30)))
              : Math.min(5, Math.max(2, Math.round(pane.width * 0.16)));

        for (let i = 0; i < count; i += 1) {
          const el = document.createElement('span');
          const seed = pIdx * 17 + i * 7;
          if (outdoorWeather === 'snow') {
            el.className = 'window-snow-flake';
            const sz = (pane.fullOutdoor ? 3.6 : 3.2) + (seed % 4) * 1.15;
            el.style.width = `${sz}px`;
            el.style.height = `${sz}px`;
            el.style.left = `${((i + 0.5) * (100 / count) + ((seed % 5) - 2) * 2.2).toFixed(1)}%`;
            const dur = pane.fullOutdoor ? (7.8 + (seed % 4) * 1.15) : (4.4 + (seed % 4) * 0.85);
            el.style.animationDelay = `-${((seed * 0.41) % dur).toFixed(2)}s`;
            el.style.animationDuration = `${dur.toFixed(2)}s`;
          } else if (outdoorWeather === 'rain') {
            el.className = 'window-rain-drop';
            el.style.left = `${((i + 0.4) * (100 / count) + ((seed % 3) - 1) * 2.5).toFixed(1)}%`;
            const dur = pane.fullOutdoor ? (1.15 + (seed % 4) * 0.16) : (0.85 + (seed % 4) * 0.14);
            el.style.animationDelay = `-${((seed * 0.19) % dur).toFixed(2)}s`;
            el.style.animationDuration = `${dur.toFixed(2)}s`;
          } else {
            el.className = 'window-sakura-petal';
            el.style.left = `${((i + 0.5) * (100 / count)).toFixed(1)}%`;
            const dur = pane.fullOutdoor ? (8.5 + (seed % 4) * 1.25) : (5.5 + (seed % 4) * 0.9);
            el.style.animationDelay = `-${((seed * 0.67) % dur).toFixed(2)}s`;
            el.style.animationDuration = `${dur.toFixed(2)}s`;
          }
          box.appendChild(el);
        }
        decorLayerEl.appendChild(box);
      });
    }

    // 3. Per-Room Physical Wall Light Switch + Automatic 2-Layer Night/Rain Cozy Lighting (Style Bible v12 Ref 18 & 19):
    const isDarkWeather = (
      roomBgId === 'rain' ||
      roomBgId === 'winter' ||
      lightClassName === 'theme-storm_cozy' ||
      lightClassName === 'room-theme-storm_cozy' ||
      lightClassName === 'theme-winter_frost' ||
      lightClassName === 'room-theme-winter_frost'
    );
    const canUseWallSwitch = Boolean(ROOM_WALL_SWITCH_POS[zone]);
    const swVal = state.roomLampSwitches?.[zone];
    const isLampsOn = canUseWallSwitch && swVal === true;

    lastWallSwitchContext = { zone, canUseWallSwitch, isLampsOn, isMidnightFireflies };

    sceneStageEl.classList.toggle('has-dark-weather', isDarkWeather);
    sceneStageEl.classList.toggle('cozy-lamps-lit', isLampsOn);
    sceneStageEl.classList.toggle('room-lamps-switched-off', canUseWallSwitch && !isLampsOn);

    if (lampWarmLayerEl && canUseWallSwitch) {
      const amb = document.createElement('div');
      amb.className = `room-switch-ambient-glow room-switch-ambient-${zone}`;
      lampWarmLayerEl.appendChild(amb);
    }

    updateRoomWallSwitchUI(zone, canUseWallSwitch, isLampsOn);
  }

  function resetRoomLampSwitches(targetZone = null) {
    if (!state.roomLampSwitches || typeof state.roomLampSwitches !== 'object') {
      state.roomLampSwitches = {};
    }
    if (targetZone && ZONES[targetZone]) {
      state.roomLampSwitches[targetZone] = false;
    } else {
      ZONE_IDS.forEach((zId) => { state.roomLampSwitches[zId] = false; });
    }
  }

  // Storybook Self-Illuminated Lighting Engine (v139 — lit fixtures ABOVE darkness + dynamic shadow carving + silky borderless radiant spread!)
  let activeLightCarves = [];

  function addLightCarve(xPct, yTopPct, rxPct, ryPct, minAlpha = 0.06) {
    activeLightCarves.push({ x: xPct, y: yTopPct, rx: rxPct, ry: ryPct, minA: minAlpha });
  }

  function applyLampDarknessCarve() {
    if (!sceneStageEl) return;
    if (!activeLightCarves.length) {
      sceneStageEl.style.removeProperty('--lamp-carve-mask');
      return;
    }
    const masks = activeLightCarves.map((c) => {
      const midA = Math.min(0.62, c.minA + 0.36);
      return `radial-gradient(ellipse ${c.rx}% ${c.ry}% at ${c.x}% ${c.y}%, rgba(0,0,0,${c.minA.toFixed(2)}) 0%, rgba(0,0,0,${midA.toFixed(2)}) 46%, rgba(0,0,0,1) 88%)`;
    });
    sceneStageEl.style.setProperty('--lamp-carve-mask', masks.join(', '));
  }

  const pendingLitFixtures = [];

  function addLitFixture(className, src, styleObj = null, editKey = null, zone = null) {
    if (!decorLayerEl) return;
    const img = document.createElement('img');
    img.className = `${className} lit-fixture`;
    img.src = src;
    img.alt = '';
    img.draggable = false;
    if (styleObj) {
      Object.entries(styleObj).forEach(([k, v]) => { img.style[k] = v; });
    }
    if (editKey) {
      img.dataset.editLitKey = editKey;
      const tr = zone ? state.roomTransforms?.[zone]?.[editKey] : null;
      if (tr) applyTransformToNode(img, tr);
    }
    // Added after the unlit item, right over it: people and cats in front of a lamp stay in front
    pendingLitFixtures.push(img);
  }

  function placeLitFixtures() {
    pendingLitFixtures.splice(0).forEach((img) => decorLayerEl.appendChild(img));
  }

  // Decor with `place: [width, left, bottom, layer]` (in % of the stage) needs no CSS of its own
  function addPlacedDecor(zone, def) {
    const [w, left, bottom, z] = def.place;
    const img = document.createElement('img');
    img.className = 'decor-prop placed-decor';
    img.src = def.img;
    img.alt = '';
    img.draggable = false;
    Object.assign(img.style, {
      width: `${w}%`, height: 'auto', left: `${left}%`, bottom: `${bottom}%`, zIndex: String(z),
      transform: 'translateX(-50%)', transformOrigin: 'bottom center'
    });
    registerEditableProp(img, zone, def.id, def.name);
    decorLayerEl.appendChild(img);
  }

  // ===== Light engine (style bible, section 6.1) =====
  // Every glowing item describes only WHERE its light sits on its own picture and WHAT kind of light it is.
  // The engine measures the picture on the stage, so the light follows any move, scale or flip by itself.
  // New glowing decor: add `light: { kind, at: [[x, y], ...] }` to its catalog entry (x, y = 0..1 of the picture).
  // Sizes are in % of the stage width: amber = honey light on surfaces, halo = glow around the source, cone / floor = where it falls.
  const LIGHT_KINDS = {
    pendant: { amber: 21, halo: 7.5, cone: 30, power: 1, drop: 6 },
    lamp:    { amber: 17, halo: 7,   cone: 17, power: 1, drop: 1.5 },
    lantern: { amber: 13, halo: 5.5, floor: 13, power: 0.95, drop: 0.5 },
    post:    { amber: 19, halo: 7,   cone: 20, floor: 15, power: 1, drop: 3 },
    candle:  { amber: 9,  halo: 4,   floor: 6, power: 0.9, drop: 0.5, flicker: true },
    paper:   { amber: 11, halo: 5,   power: 0.8, drop: 2 },
    string:  { amber: 0,  halo: 2.1, group: 0.95 },
    tree:    { amber: 0,  halo: 1.5, group: 0.85, floor: 11 }
  };
  const TREE_LIGHTS = [[0.5, 0.09], [0.52, 0.33], [0.4, 0.42], [0.56, 0.5], [0.36, 0.62], [0.6, 0.62], [0.48, 0.66], [0.3, 0.72], [0.7, 0.7], [0.55, 0.76]];
  const FAIRY_LIGHTS = [[0.044,0.501],[0.087,0.671],[0.133,0.671],[0.176,0.501],[0.239,0.542],[0.282,0.743],[0.328,0.743],[0.371,0.542],[0.434,0.486],[0.477,0.644],[0.523,0.644],[0.566,0.486],[0.629,0.532],[0.672,0.725],[0.718,0.725],[0.761,0.532],[0.824,0.512],[0.867,0.689],[0.913,0.689],[0.956,0.512]];
  const LIGHT_SPECS = {
    st_lamp: { kind: 'lamp', at: [[0.5, 0.3]] },
    kt_pendant_lamp: { kind: 'pendant', at: [[0.5, 0.88]] },
    og_lamp: { kind: 'post', at: [[0.5, 0.22]] },
    'shop-lantern': { kind: 'lantern', at: [[0.3, 0.64]] },
    'shop-garland': { kind: 'paper', at: [[0.13, 0.44], [0.26, 0.505], [0.415, 0.41], [0.585, 0.41], [0.74, 0.525], [0.87, 0.44]] },
    'shop-xmas-tree': { kind: 'tree', at: TREE_LIGHTS },
    xmas_tree_cf: { kind: 'tree', at: TREE_LIGHTS },
    xmas_tree_og: { kind: 'tree', at: TREE_LIGHTS },
    gh_birdcage_planter: { kind: 'candle', at: [[0.605, 0.62]] },
    cafe_gramophone: { kind: 'lamp', at: [[0.41, 0.3]] },
    cafe_table_candles: { kind: 'candle', at: [[0.43, 0.16]] },
    xmas_snowman_og: { kind: 'lantern', at: [[0.855, 0.68]] },
    xmas_curtain: { kind: 'string', at: [[0.074, 0.244], [0.074, 0.56], [0.188, 0.923], [0.432, 0.372], [0.561, 0.627], [0.687, 0.333], [0.687, 0.885], [0.921, 0.783], [0.171, 0.225], [0.298, 0.256], [0.544, 0.251], [0.829, 0.222], [0.209, 0.358], [0.095, 0.462], [0.791, 0.336], [0.903, 0.528], [0.452, 0.636], [0.708, 0.606], [0.67, 0.724], [0.941, 0.633], [0.209, 0.774]] },
    xmas_garland_lights: { kind: 'string', at: [[0.108, 0.697], [0.181, 0.867], [0.275, 0.937], [0.368, 0.841], [0.44, 0.628], [0.559, 0.631], [0.631, 0.84], [0.725, 0.937], [0.819, 0.868], [0.892, 0.694]] },
    xmas_star_lamp: { kind: 'paper', at: [[0.5, 0.6]] },
    xmas_lantern: { kind: 'lantern', at: [[0.5, 0.6]] },
    xmas_tree_mini: { kind: 'tree', at: TREE_LIGHTS.map(([x, y]) => [x, 0.06 + y * 0.72]) },
    xmas_candles: { kind: 'candle', at: [[0.3, 0.42], [0.51, 0.2], [0.69, 0.5]] },
    xmas_fireplace: { kind: 'lantern', at: [[0.48, 0.76]] },
    xmas_tree_tall: { kind: 'tree', at: TREE_LIGHTS },
    xmas_lamppost: { kind: 'post', at: [[0.5, 0.15]] },
    xmas_reindeer: { kind: 'tree', at: [[0.15, 0.08], [0.32, 0.12], [0.72, 0.1], [0.86, 0.06], [0.55, 0.62], [0.68, 0.6], [0.8, 0.66], [0.62, 0.72], [0.75, 0.74]] },
    xmas_tree_snow: { kind: 'tree', at: TREE_LIGHTS },
    kitchen_fairy_lights: { kind: 'string', at: FAIRY_LIGHTS },
    fairy_lights_cafe: { kind: 'string', at: FAIRY_LIGHTS }
  };

  function getLightSpec(zone, key) {
    if (!key) return null;
    const def = getSandboxDef(zone, key)
      || (ROOM_SHOP_CATALOG[zone]?.props || []).find((x) => x.id === key)
      || SHOP_CATALOG.props.find((x) => x.id === key);
    // An item with a lit picture but no description still shines from its upper half
    return def?.light || LIGHT_SPECS[key] || (def?.litImg ? { kind: 'lamp', at: [[0.5, 0.35]] } : null);
  }

  function addLightShape(host, cls, x, y, w, h, power, delay) {
    const el = document.createElement('div');
    el.className = `light-shape ${cls}`;
    el.style.cssText = `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;width:${w.toFixed(2)}%;height:${h.toFixed(2)}%;--p:${power};animation-delay:-${delay}s`;
    host.appendChild(el);
  }

  let lightsFrame = 0;
  function scheduleLights() {
    if (lightsFrame) return;
    lightsFrame = requestAnimationFrame(() => { lightsFrame = 0; rebuildLights(); });
  }

  function rebuildLights() {
    if (!sceneStageEl || !lampAmberLayerEl || !lampGlowLayerEl) return;
    lampAmberLayerEl.innerHTML = '';
    lampGlowLayerEl.querySelectorAll('.light-shape').forEach((x) => x.remove());
    decorLayerEl.querySelectorAll('.light-rim').forEach((x) => { x.classList.remove('light-rim'); x.style.removeProperty('--rim-filter'); });
    activeLightCarves = [];
    const st = lampAmberLayerEl.getBoundingClientRect();
    if (!st.width || !sceneStageEl.classList.contains('cozy-lamps-lit')) { applyLampDarknessCarve(); return; }
    const zone = getPreviewRoom();
    const ar = st.width / st.height;
    const px = (r) => ({ l: (r.left - st.left) / st.width * 100, t: (r.top - st.top) / st.height * 100, w: r.width / st.width * 100, h: r.height / st.height * 100 });
    const sources = [];
    let n = 0;
    sceneStageEl.querySelectorAll('[data-edit-key], [data-light-key]').forEach((el) => {
      const key = el.dataset.lightKey || el.dataset.editKey;
      const spec = getLightSpec(zone, key);
      if (!spec) return;
      if (el.tagName === 'IMG' && !el.naturalWidth) { el.addEventListener('load', scheduleLights, { once: true }); return; }
      const k = LIGHT_KINDS[spec.kind] || LIGHT_KINDS.lamp;
      const b = px(el.getBoundingClientRect());
      if (!b.w || !b.h) return;
      const tr = state.roomTransforms?.[zone]?.[key] || {};
      const s = Math.max(0.6, Math.min(1.7, Math.sqrt(typeof tr.scale === 'number' ? tr.scale : 1)));
      const power = k.power || k.group || 1;
      const pts = spec.at.map(([fx, fy]) => [b.l + b.w * (tr.flipX ? 1 - fx : fx), b.t + b.h * fy]);
      pts.forEach(([x, y], i) => {
        n += 1;
        const halo = k.halo * s * (spec.kind === 'tree' && i === 0 ? 2 : 1);
        addLightShape(lampGlowLayerEl, `light-halo${k.flicker ? ' is-candle' : ''}`, x, y, halo * 2, halo * 2 * ar, 1, (n * 0.7) % 4);
        if (!k.amber) return;
        const r = k.amber * s;
        const cy = y + (k.drop || 0) * ar;
        addLightShape(lampAmberLayerEl, 'light-amber', x, cy, r * 2, r * 2 * ar, power, (n * 0.5) % 4);
        if (k.cone) {
          const c = k.cone * s;
          addLightShape(lampGlowLayerEl, 'light-cone', x, y, c * 1.5, c * ar, power, 0);
        }
        addLightCarve(+x.toFixed(2), +cy.toFixed(2), +r.toFixed(1), +(r * ar).toFixed(1), 0.12);
        sources.push({ el, x, y: cy, r: r * 1.15 });
      });
      if (k.group) {
        // Many tiny bulbs share one soft light, so a garland stays as cheap as a single lamp
        const cx = b.l + b.w / 2;
        const cy = b.t + b.h / 2;
        const rx = b.w / 2 + (spec.kind === 'tree' ? 7 : 4) * s;
        const ry = b.h / 2 + 13 * s;
        addLightShape(lampAmberLayerEl, 'light-amber', cx, cy, rx * 2, ry * 2, power, 0.4);
        addLightCarve(+cx.toFixed(2), +cy.toFixed(2), +rx.toFixed(1), +ry.toFixed(1), 0.2);
        if (spec.kind === 'tree') sources.push({ el, x: cx, y: cy, r: rx * 1.2 });
      }
      if (k.floor) {
        const f = k.floor * s;
        addLightShape(lampAmberLayerEl, 'light-floor', b.l + b.w * (spec.at.length === 1 ? (tr.flipX ? 1 - spec.at[0][0] : spec.at[0][0]) : 0.5), b.t + b.h * 0.98, f * 2, f * 0.62 * ar, power, 0);
      }
    });
    if (zone === 'ogorod') {
      // The lit greenhouse door is painted on the garden background
      addLightShape(lampAmberLayerEl, 'light-amber', 27, 49, 24, 40, 0.7, 0);
      addLightShape(lampGlowLayerEl, 'light-halo', 27, 49, 16, 34, 0.6, 1.2);
      addLightCarve(27, 49, 14, 24, 0.3);
    } else {
      // Room light from the wall switch; it steps back when real lamps are placed, so far corners stay cool
      addLightCarve(50, 54, 40, 34, sources.length ? 0.5 : 0.24);
    }
    applyLampDarknessCarve();
    addLightRims(sources, px);
  }

  // Golden edge on the side of the furniture that faces the nearest lamp
  function addLightRims(sources, px) {
    if (!sources.length || sceneStageEl.classList.contains('home-mood-morning')) return;
    const items = [...decorLayerEl.querySelectorAll('img.decor-prop[data-edit-key]')].filter((el) => el.naturalWidth && !sources.some((s) => s.el === el));
    const found = [];
    items.forEach((el) => {
      const b = px(el.getBoundingClientRect());
      if (b.w > 45 || !b.w) return;
      let best = null;
      sources.forEach((s) => {
        const nx = Math.max(b.l, Math.min(b.l + b.w, s.x));
        const ny = Math.max(b.t, Math.min(b.t + b.h, s.y));
        const near = 1 - Math.hypot(nx - s.x, (ny - s.y) * 0.5625) / s.r;
        if (near > 0.12 && (!best || near > best.near)) best = { near, dx: s.x - (b.l + b.w / 2), dy: (s.y - (b.t + b.h / 2)) * 0.5625 };
      });
      if (best) found.push([el, best, getComputedStyle(el).filter]);
    });
    found.forEach(([el, best, base]) => {
      const len = Math.hypot(best.dx, best.dy) || 1;
      const a = Math.min(0.85, 0.3 + best.near * 0.6).toFixed(2);
      el.style.setProperty('--rim-filter', `${base === 'none' ? '' : base} drop-shadow(${(best.dx / len * 1.6).toFixed(1)}px ${(best.dy / len * 1.6).toFixed(1)}px 0.6px rgba(255, 204, 112, ${a}))`);
      el.classList.add('light-rim');
    });
  }

  const ROOM_WALL_SWITCH_POS = {
    greenhouse: { left: '39.6%', top: '48.2%', width: '1.65%' },
    ogorod:     { left: '20.6%', top: '48.5%', width: '1.65%' },
    kitchen:    { left: '65.8%', top: '42.5%', width: '1.90%' },
    cafe:       { left: '36.2%', top: '46.0%', width: '1.85%' },
    study:      { left: '68.6%', top: '46.0%', width: '1.85%' }
  };

  let lastWallSwitchContext = {
    zone: 'greenhouse',
    canUseWallSwitch: true,
    isLampsOn: false,
    isMidnightFireflies: false
  };

  function getGh2LightMode(lightClassName) {
    if (lightClassName === 'home-mood-sunset') return 'sunset';
    if (lightClassName === 'home-mood-starry' || lightClassName === 'theme-midnight_fireflies' || lightClassName === 'room-theme-midnight_fireflies') return 'starry';
    if (lightClassName === 'theme-storm_cozy' || lightClassName === 'room-theme-storm_cozy') return 'storm';
    if (lightClassName === 'theme-winter_frost' || lightClassName === 'room-theme-winter_frost') return 'winter';
    return 'morning';
  }

  function getGh2OutsideSeason(bgId) {
    if (bgId === 'sky' || bgId === 'sakura' || bgId === 'rain' || bgId === 'winter') return bgId;
    return 'summer';
  }

  function gh2Asset(name, lightMode) {
    // v167: Unified light dry colored-pencil master PNGs (zero white holes, lit dynamically!)
    return `./assets/gh2/${name}-morning.png?v=198`;
  }

  // ===== v168 Flat Straight-On Empty-Room Sandbox Catalog & Layout Engine =====
  let selectedEditKey = null;
  let selectedEditZone = null;
  let layoutDragBound = false;
  let layoutDrawerTab = 'furniture';

  const FLAT_SANDBOX_CATALOG = {
    greenhouse: [
      // Furniture
      { id: 'gh_cabinet',       group: 'furn', name: 'Шкаф с полками',      img: './assets/flat/gh-cabinet.png?v=168',       w: 18.0, left: 14.0, bottom: 19.0, z: 6,  preset: true },
      { id: 'gh_table',         group: 'furn', name: 'Рабочий стол',        img: './assets/flat/gh-table.png?v=188',         w: 21.6, left: 50.0, bottom: 13.0, z: 8,  preset: true },
      { id: 'gh_bench',         group: 'furn', name: 'Скамья с матрасом',   img: './assets/flat/gh-bench.png?v=168',         w: 22.0, left: 84.0, bottom: 19.0, z: 6,  preset: true },
      // Tablecloths, Dishes & Small Props
      { id: 'gh_cloth_gingham', group: 'prop', name: 'Розовая скатерть',    img: './assets/flat/gh-cloth-gingham.png?v=201', w: 25.6, left: 50.0, bottom: 12.6, z: 9,  preset: false },
      { id: 'gh_cloth_mint',    group: 'prop', name: 'Мятная скатерть',     img: './assets/flat/gh-cloth-mint.png?v=201',    w: 26.4, left: 50.0, bottom: 12.6, z: 9,  preset: false },
      { id: 'gh_cloth_xmas',    group: 'prop', name: 'Новогодняя скатерть', img: './assets/flat/gh-cloth-xmas.png?v=201',    w: 26.4, left: 50.0, bottom: 12.6, z: 9,  preset: false },
      { id: 'gh_teacups',       group: 'prop', name: 'Чайные чашечки',      img: './assets/flat/cf-teacups.png?v=168',       w: 5.8,  left: 14.0, bottom: 52.0, z: 10, preset: true },
      { id: 'gh_jars_mid',      group: 'prop', name: 'Баночки (полка)',     img: './assets/flat/kt-jam-jars.png?v=168',      w: 6.4,  left: 14.0, bottom: 43.0, z: 10, preset: true },
      { id: 'gh_can_yellow',    group: 'prop', name: 'Жёлтая лейка',        img: './assets/gh2/starter-can-yellow-morning.png?v=181', w: 6.2, left: 17.5, bottom: 35.0, z: 10, preset: true },
      { id: 'gh_herb_pots',     group: 'prop', name: 'Горшочки с травами',  img: './assets/flat/kt-herb-pots.png?v=195',     w: 6.8,  left: 14.0, bottom: 63.0, z: 10, preset: true },
      { id: 'gh_flower_vase',   group: 'prop', name: 'Ваза с цветами',      img: './assets/flat/cf-flower-vase.png?v=195',   w: 4.0,  left: 33.0, bottom: 35.5, z: 10, preset: true },
      { id: 'gh_pillows',       group: 'prop', name: 'Подушки на скамью',   img: './assets/flat/cf-pillows.png?v=168',       w: 7.6,  left: 84.0, bottom: 28.0, z: 10, preset: true },
      { id: 'gh_floor_plant_1', group: 'prop', name: 'Растение в горшке',   img: './assets/flat/kt-floor-plant.png?v=195',   w: 8.2,  left: 94.0, bottom: 14.0, z: 12, preset: true },
      { id: 'gh_floor_plant_2', group: 'prop', name: 'Тропическое растение',img: './assets/flat/cf-floor-plant.png?v=195',   w: 8.8,  left: 5.0,  bottom: 14.0, z: 12, preset: false },
      { id: 'gh_hang_plant_1',  group: 'prop', name: 'Подвесное кашпо 1',   img: './assets/flat/cf-hang-plant.png?v=195',    w: 6.5,  left: 29.0, bottom: 69.0, z: 11, preset: false },
      { id: 'gh_hang_plant_2',  group: 'prop', name: 'Подвесное кашпо 2',   img: './assets/flat/cf-hang-plant.png?v=195',    w: 6.5,  left: 71.0, bottom: 69.0, z: 11, preset: false },
      { id: 'gh_ivy_1',         group: 'prop', name: 'Плющ на потолок 1',   img: './assets/flat/cf-ivy-garland.png?v=174',   w: 28.0, left: 26.0, bottom: 75.0, z: 11, preset: true },
      { id: 'gh_ivy_2',         group: 'prop', name: 'Плющ на потолок 2',   img: './assets/flat/cf-ivy-garland.png?v=174',   w: 28.0, left: 74.0, bottom: 75.0, z: 11, preset: true }
    ],
    kitchen: [
      // Furniture (exact matching flat orthographic counter height — zero perspective seams!)
      { id: 'kt_drawer_cab',    group: 'furn', name: 'Тумба с ящиками 1',   img: './assets/flat/kt-drawer-cab.png?v=190',    w: 15.1, left: 13.5,  bottom: 20.0, z: 6,  preset: true },
      { id: 'kt_stove',         group: 'furn', name: 'Плита и духовка',     img: './assets/flat/kt-stove.png?v=190',         w: 10.8, left: 26.45, bottom: 20.0, z: 6,  preset: true },
      { id: 'kt_sink_cab',      group: 'furn', name: 'Тумба с раковиной',   img: './assets/flat/kt-sink-cabinet.png?v=190',  w: 15.1, left: 39.4,  bottom: 20.0, z: 6,  preset: true },
      { id: 'kt_drawer_cab_2',  group: 'furn', name: 'Тумба с ящиками 2',   img: './assets/flat/kt-drawer-cab.png?v=190',    w: 15.1, left: 54.5,  bottom: 20.0, z: 6,  preset: true },
      { id: 'kt_island',        group: 'furn', name: 'Кухонный остров',     img: './assets/flat/kt-island.png?v=190',        w: 17.2, left: 72.0,  bottom: 11.0, z: 9,  preset: true },
      { id: 'kt_wall_shelf_1',  group: 'furn', name: 'Настенная полка 1',   img: './assets/flat/kt-wall-shelf.png?v=190',    w: 14.6, left: 18.0,  bottom: 58.0, z: 6,  preset: true },
      { id: 'kt_wall_shelf_2',  group: 'furn', name: 'Настенная полка 2',   img: './assets/flat/kt-wall-shelf.png?v=190',    w: 14.6, left: 78.0,  bottom: 58.0, z: 6,  preset: true },
      { id: 'kt_pendant_lamp',  group: 'furn', name: 'Подвесная лампа',     img: './assets/flat/kt-pendant-lamp.png?v=168',  litImg: './assets/flat/kt-pendant-lamp-lit.png?v=190', w: 9.0, left: 72.0, bottom: 71.0, z: 11, preset: true },
      { id: 'kt_pink_rug',      group: 'furn', name: 'Розовый коврик',      img: './assets/flat/kt-pink-rug.png?v=190',      w: 20.0, left: 32.0,  bottom: 9.5, z: 4,  ratio: 3, preset: true },
      // Kitchenware & Small Props
      { id: 'kt_kettle',        group: 'prop', name: 'Медный чайник',       img: './assets/flat/kt-kettle.png?v=168',        w: 4.4,  left: 24.5, bottom: 44.5, z: 10, preset: true },
      { id: 'kt_pot',           group: 'prop', name: 'Розовая кастрюля',    img: './assets/flat/kt-pot.png?v=191',           w: 5.7,  left: 29.5, bottom: 44.5, z: 10, preset: true },
      { id: 'kt_board_crock',   group: 'prop', name: 'Доска и ложки',       img: './assets/flat/kt-board-crock.png?v=191',   w: 4.8,  left: 10.0, bottom: 42.1, z: 10, preset: true },
      { id: 'kt_toaster',       group: 'prop', name: 'Ретро-тостер',        img: './assets/flat/kt-toaster.png?v=168',       w: 5.2,  left: 59.3, bottom: 42.1, z: 10, preset: true },
      { id: 'kt_bowls_stack',   group: 'prop', name: 'Стопка мисок',        img: './assets/flat/kt-bowls-stack.png?v=168',   w: 5.2,  left: 15.0, bottom: 63.0, z: 10, preset: true },
      { id: 'kt_jam_jars',      group: 'prop', name: 'Баночки с вареньем',  img: './assets/flat/kt-jam-jars.png?v=168',      w: 6.7,  left: 78.0, bottom: 63.0, z: 10, preset: true },
      { id: 'kt_mix_bowl',      group: 'prop', name: 'Розовая миска',       img: './assets/flat/kt-mix-bowl.png?v=168',      w: 3.9,  left: 17.5, bottom: 42.1, z: 10, preset: true },
      { id: 'kt_herb_pots',     group: 'prop', name: 'Горшочки на окно',    img: './assets/flat/kt-herb-pots.png?v=195',     w: 6.8,  left: 49.5, bottom: 42.1, z: 10, preset: true },
      { id: 'kt_herb_rail',     group: 'prop', name: 'Вешалка с травами',   img: './assets/flat/kt-herb-rail.png?v=195',     w: 10.2, left: 50.0, bottom: 69.0, z: 10, preset: true },
      { id: 'kt_floor_plant',   group: 'prop', name: 'Растение в горшке',   img: './assets/flat/kt-floor-plant.png?v=195',   w: 8.2,  left: 93.0, bottom: 16.0, z: 10, preset: true },
      { id: 'kt_towel_bar',     group: 'prop', name: 'Кухонные полотенца',  img: './assets/flat/kt-towel-bar.png?v=168',     w: 7.0,  left: 27.0, bottom: 29.0, z: 10, preset: true }
    ],
    cafe: [
      // Furniture
      { id: 'cf_bar_counter',   group: 'furn', name: 'Барная стойка',       img: './assets/flat/cf-bar-counter.png?v=188',   w: 25.2, left: 20.0, bottom: 15.0, z: 7,  preset: true },
      { id: 'cf_display_case',  group: 'furn', name: 'Стеклянная витрина',  img: './assets/flat/cf-display-case.png?v=190',  w: 12.1, left: 15.5, bottom: 34.4, z: 9,  preset: true },
      { id: 'cf_sideboard',     group: 'furn', name: 'Буфет у стены',       img: './assets/flat/cf-sideboard.png?v=188',     w: 16.3, left: 14.0, bottom: 22.0, z: 5,  preset: false },
      { id: 'cf_banquette',     group: 'furn', name: 'Диванчик кафе',       img: './assets/flat/cf-banquette.png?v=168',     w: 23.9, left: 82.0, bottom: 20.0, z: 6,  preset: true },
      { id: 'cf_mug_shelf',     group: 'furn', name: 'Полка с кружками',    img: './assets/flat/cf-mug-shelf.png?v=188',     w: 12.3, left: 65.5, bottom: 60.0, z: 6,  preset: true },
      { id: 'cf_wall_shelf',    group: 'furn', name: 'Настенная полка',     img: './assets/flat/kt-wall-shelf.png?v=188',    w: 13.5, left: 35.0, bottom: 44.0, z: 6,  preset: false },
      { id: 'cf_table_1',       group: 'furn', name: 'Столик кафе 1',       img: './assets/flat/cf-round-table.png?v=179',   w: 12.6, left: 56.0, bottom: 12.0, z: 9,  preset: true },
      { id: 'cf_table_2',       group: 'furn', name: 'Столик кафе 2',       img: './assets/flat/cf-round-table.png?v=179',   w: 12.6, left: 78.0, bottom: 12.0, z: 9,  preset: true },
      { id: 'cf_table_3',       group: 'furn', name: 'Столик кафе 3',       img: './assets/flat/cf-round-table.png?v=179',   w: 12.6, left: 39.0, bottom: 12.0, z: 9,  preset: false },
      { id: 'cf_table_4',       group: 'furn', name: 'Столик кафе 4',       img: './assets/flat/cf-round-table.png?v=179',   w: 12.6, left: 91.0, bottom: 12.0, z: 9,  preset: false },
      { id: 'cf_chair_1',       group: 'furn', name: 'Стул гостя 1',        img: './assets/flat/cf-chair.png?v=174',         w: 7.2,  left: 48.0, bottom: 12.0, z: 8,  preset: true },
      { id: 'cf_chair_2',       group: 'furn', name: 'Стул гостя 2',        img: './assets/flat/cf-chair.png?v=174',         w: 7.2,  left: 70.0, bottom: 12.0, z: 8,  preset: true },
      { id: 'cf_chair_3',       group: 'furn', name: 'Стул гостя 3',        img: './assets/flat/cf-chair.png?v=174',         w: 7.2,  left: 31.0, bottom: 12.0, z: 8,  preset: false },
      { id: 'cf_chair_4',       group: 'furn', name: 'Стул гостя 4',        img: './assets/flat/cf-chair.png?v=174',         w: 7.2,  left: 84.0, bottom: 12.0, z: 8,  preset: false },
      // Caféware, Cups & Small Props
      { id: 'cf_espresso',      group: 'prop', name: 'Кофемашина',          img: './assets/flat/cf-espresso.png?v=191',      w: 6.2,  left: 27.5, bottom: 34.4, z: 10, preset: true },
      { id: 'cf_chalkboard',    group: 'prop', name: 'Меловая доска',       img: './assets/flat/cf-chalkboard.png?v=168',    w: 6.8,  left: 33.0, bottom: 56.0, z: 7,  preset: true },
      { id: 'cf_teacups',       group: 'prop', name: 'Чашечки и блюдца',    img: './assets/flat/cf-teacups.png?v=168',       w: 5.7,  left: 62.5, bottom: 65.5, z: 10, preset: true },
      { id: 'cf_coffee_jars',   group: 'prop', name: 'Банки с кофе',        img: './assets/flat/cf-coffee-jars.png?v=168',   w: 6.8,  left: 68.5, bottom: 65.5, z: 10, preset: true },
      { id: 'cf_milk_spoons',   group: 'prop', name: 'Молочник и ложки',    img: './assets/flat/cf-milk-spoons.png?v=191',   w: 4.8,  left: 10.0, bottom: 38.0, z: 10, preset: true },
      { id: 'cf_flower_vase',   group: 'prop', name: 'Вазочка с цветами',   img: './assets/flat/cf-flower-vase.png?v=195',   w: 3.7,  left: 56.0, bottom: 31.5, z: 11, preset: true },
      { id: 'cf_gingham_cloth', group: 'prop', name: 'Скатерть на стойку',  img: './assets/flat/cf-gingham-cloth.png?v=189', w: 26.2, left: 20.0, bottom: 22.0, z: 8,  preset: false },
      { id: 'cf_pillows',       group: 'prop', name: 'Подушки на диван',    img: './assets/flat/cf-pillows.png?v=168',       w: 7.6,  left: 82.0, bottom: 33.0, z: 10, preset: true },
      { id: 'cf_hang_plant',    group: 'prop', name: 'Подвесной плющ',      img: './assets/flat/cf-hang-plant.png?v=195',    w: 6.7,  left: 65.0, bottom: 69.0, z: 11, preset: true },
      { id: 'cf_floor_plant',   group: 'prop', name: 'Растение в горшке',   img: './assets/flat/cf-floor-plant.png?v=195',   w: 9.2,  left: 93.0, bottom: 18.0, z: 10, preset: true },
      { id: 'cf_ivy_1',         group: 'prop', name: 'Плющ на потолок 1',   img: './assets/flat/cf-ivy-garland.png?v=174',   w: 26.0, left: 26.0, bottom: 76.0, z: 11, preset: true },
      { id: 'cf_ivy_2',         group: 'prop', name: 'Плющ на потолок 2',   img: './assets/flat/cf-ivy-garland.png?v=174',   w: 26.0, left: 74.0, bottom: 76.0, z: 11, preset: true }
    ],
    study: [
      { id: 'st_desk',     group: 'furn', name: 'Письменный стол',    img: './assets/study/desk.png?v=211',     w: 21.0, left: 57.0, bottom: 13.0, z: 9,  preset: true },
      { id: 'st_bookcase', group: 'furn', name: 'Книжный шкаф',       img: './assets/study/bookcase.png?v=211', w: 14.5, left: 38.0, bottom: 20.0, z: 6,  preset: true },
      { id: 'st_books',    group: 'prop', name: 'Тетрадь и учебники', img: './assets/study/books.png?v=211',    w: 8.4,  left: 56.5, bottom: 33.4, z: 11, preset: true },
      { id: 'st_lamp',     group: 'prop', name: 'Настольная лампа',   img: './assets/study/lamp.png?v=211',     litImg: './assets/study/lamp-lit.png?v=211', w: 4.8, left: 64.5, bottom: 33.8, z: 11, preset: true },
      { id: 'st_plant',    group: 'prop', name: 'Растение в горшке',  img: './assets/flat/cf-floor-plant.png?v=195', w: 8.8, left: 94.0, bottom: 15.0, z: 10, preset: true }
    ],
    ogorod: [
      // Furniture
      { id: 'og_bed_1',         group: 'furn', name: 'Грядка 1',            img: './assets/flat/og-raised-bed.png?v=190',    w: 22.0, left: 55.0, bottom: 13.0, z: 7,  preset: true },
      { id: 'og_bed_2',         group: 'furn', name: 'Грядка 2',            img: './assets/flat/og-raised-bed.png?v=190',    w: 22.0, left: 82.0, bottom: 13.0, z: 7,  preset: true },
      { id: 'og_bench',         group: 'furn', name: 'Садовая скамья',      img: './assets/flat/og-bench.png?v=174',         w: 17.7, left: 16.0, bottom: 20.0, z: 6,  preset: true },
      { id: 'og_pergola',       group: 'furn', name: 'Садовая пергола',     img: './assets/flat/og-pergola-arch.png?v=190',  w: 21.5, left: 87.0, bottom: 30.0, z: 5,  preset: true },
      // Garden Small Props
      { id: 'og_herb_pots',     group: 'prop', name: 'Горшки с травами',    img: './assets/flat/og-herb-pots.png?v=195',     w: 7.3,  left: 6.0,  bottom: 19.0, z: 8,  preset: true },
      { id: 'og_lamp',          group: 'prop', name: 'Садовый фонарь',      img: './assets/decor-og-lamp.png?v=191',         litImg: './assets/decor-og-lamp-lit.png?v=191', w: 7.5, left: 28.0, bottom: 25.0, z: 8, preset: true }
    ]
  };

  function ensureRoomSandbox(zone) {
    if (!state.roomSandbox || typeof state.roomSandbox !== 'object') {
      state.roomSandbox = { greenhouse: [], ogorod: [], kitchen: [], cafe: [], study: [] };
    }
    if (!Array.isArray(state.roomSandbox[zone])) state.roomSandbox[zone] = [];
    return state.roomSandbox[zone];
  }

  function getSandboxDef(zone, itemId) {
    return (FLAT_SANDBOX_CATALOG[zone] || []).find((x) => x.id === itemId) || null;
  }

  function isSandboxPlaced(zone, itemId) {
    return ensureRoomSandbox(zone).includes(itemId);
  }

  function getSandboxItemBox(zone, itemId) {
    const def = getSandboxDef(zone, itemId);
    if (!def) return null;
    const tr = state.roomTransforms?.[zone]?.[itemId] || {};
    return {
      left: typeof tr.left === 'number' ? tr.left : def.left,
      bottom: typeof tr.bottom === 'number' ? tr.bottom : def.bottom,
      w: def.w,
      scale: typeof tr.scale === 'number' ? tr.scale : 1,
      z: typeof tr.z === 'number' ? tr.z : (def.z || 8)
    };
  }

  function refreshGameplayForMovedKey(zone, key) {
    scheduleLights();
    if (zone === 'greenhouse' && key === 'gh_table') renderPlanters();
    if (zone === 'ogorod' && (key === 'og_bed_1' || key === 'og_bed_2')) renderRoomScene('ogorod');
    if (zone === 'kitchen' && (key === 'kt_stove' || key === 'kt_kettle' || key === 'kt_pot')) renderRoomScene('kitchen');
    if (zone === 'cafe' && (key === 'cf_display_case' || key === 'cf_chalkboard' || /^cf_(chair|table|serving|candle)_/.test(key))) {
      renderRoomScene('cafe');
    }
  }

  // How many copies of a piece the player owns: cafe tables are bought one by one, the rest is free to place
  function getSandboxCopyLimit(itemId, copies) {
    return itemId.startsWith('cf_table_') ? Math.min(copies, getUnlockedCafeTableCount()) : copies;
  }

  function placeBoughtCafeTable() {
    const arr = ensureRoomSandbox('cafe');
    const tables = FLAT_SANDBOX_CATALOG.cafe.filter((x) => x.id.startsWith('cf_table_'));
    const free = tables.find((x) => !arr.includes(x.id));
    if (free && tables.filter((x) => arr.includes(x.id)).length < getUnlockedCafeTableCount()) arr.push(free.id);
    renderDecor();
  }

  function toggleSandboxItem(zone, itemId) {
    const arr = ensureRoomSandbox(zone);
    const idx = arr.indexOf(itemId);
    if (idx < 0 && itemId.startsWith('cf_table_')
      && arr.filter((id) => id.startsWith('cf_table_')).length >= getUnlockedCafeTableCount()) {
      const price = getSlotUpgradeNextPrice('cafeTables');
      showToast(price === null
        ? '🪑 Все столики уже стоят в зале!'
        : `🪑 Ещё один столик сначала нужно купить: Журнал → Улучшения, ${price.toLocaleString('ru-RU')} 🪙`);
      return;
    }
    let added = false;
    if (idx >= 0) {
      arr.splice(idx, 1);
      if (selectedEditZone === zone && selectedEditKey === itemId) selectLayoutItem(zone, null);
    } else {
      arr.push(itemId);
      added = true;
    }
    SFX.plant();
    renderDecor(zone);
    if (zone === 'greenhouse') renderPlanters();
    else renderRoomScene(zone);
    if (added) selectLayoutItem(zone, itemId);
    renderDrawerContent();
    saveState();
  }

  const GH_PROP_BY_KEY = {
    'shop-nutcracker': 'xmas_nutcracker_gh', 'shop-figurines': 'xmas_figurines_gh', 'shop-lantern': 'woven_rug',
    'shop-xmas-tree': 'xmas_tree_gh', 'shop-scratcher': 'cat_scratcher', 'shop-catbowls': 'cat_bowls',
    'shop-vase': 'vase_roses', 'shop-merchant-clock': 'merchant_clock'
  };

  function removeEditableItemFromRoom(zone, itemKey) {
    if (!itemKey || itemKey === 'hero_avatar' || itemKey.startsWith('cat_')) return;
    const key = GH_PROP_BY_KEY[itemKey] || itemKey;
    // A thing that is only being tried on is simply taken off
    if (isShopPreviewActive() && shopPreview.room === zone) {
      if (shopPreview.propsAdd.includes(key)) {
        selectLayoutItem(zone, null);
        toggleShopPreviewProp(key, zone);
        return;
      }
      const field = key.startsWith('kt_style_') ? 'roomStyle' : (key === 'shop-xmas-arch' || key === 'shop-garland') ? 'outdoorDecor' : null;
      if (field && shopPreview[field] !== undefined) {
        selectLayoutItem(zone, null);
        toggleShopPreviewSingle(field, shopPreview[field], zone);
        return;
      }
    }
    const arr = ensureRoomSandbox(zone);
    const sbIdx = arr.indexOf(key);
    if (sbIdx >= 0) {
      arr.splice(sbIdx, 1);
    } else if (zone === 'greenhouse') {
      if (Array.isArray(state.decor?.activeProps)) {
        state.decor.activeProps = state.decor.activeProps.filter((id) => id !== key);
      }
      if (key === 'shop-xmas-arch' || key === 'shop-garland') state.decor.outdoorDecor = 'none';
      if (key === 'gh_puzzle_frame' && state.puzzles) state.puzzles.framedId = null;
    } else if (key.startsWith('kt_style_')) {
      state.roomDecor.kitchen.style = ROOM_SHOP_CATALOG.kitchen.styles[0].id;
    } else if (state.roomDecor?.[zone]?.activeProps) {
      state.roomDecor[zone].activeProps = state.roomDecor[zone].activeProps.filter((id) => id !== key);
    }
    selectLayoutItem(zone, null);
    SFX.plant();
    renderDecor(zone);
    if (zone === 'greenhouse') renderPlanters();
    else renderRoomScene(zone);
    renderDrawerContent();
    saveState();
  }

  function applySandboxPreset(zone) {
    const list = FLAT_SANDBOX_CATALOG[zone] || [];
    state.roomSandbox[zone] = list.filter((x) => x.preset).map((x) => x.id);
    if (state.roomTransforms) state.roomTransforms[zone] = {};
    selectLayoutItem(zone, null);
  }

  function clearSandboxRoom(zone) {
    state.roomSandbox[zone] = [];
    if (zone === 'greenhouse') {
      if (state.decor) { state.decor.activeProps = []; state.decor.outdoorDecor = 'none'; }
    } else if (state.roomDecor?.[zone]) {
      state.roomDecor[zone].activeProps = [];
    }
    selectLayoutItem(zone, null);
  }

  const EDIT_ITEM_LABELS = {
    'hero_avatar': '👧 Хозяйка',
    'shop-nutcracker': '💂 Щелкунчик',
    'shop-figurines': '⛄ Снеговичок и ёлочки',
    'shop-can-pink': '🚿 Розовая лейка',
    'shop-can-gold': '🚿 Золотая лейка',
    'shop-garland': '✨ Глициния и фонарики',
    'shop-xmas-arch': '🎄 Новогодняя арка',
    'shop-lantern': '🏮 Садовый фонарик',
    'shop-xmas-tree': '🎄 Новогодняя ёлочка',
    'shop-scratcher': '🐾 Когтеточка',
    'shop-catbowls': '🥣 Мисочки котиков',
    'shop-vase': '💐 Ваза с розами',
    'shop-merchant-clock': '🕰 Карманные часики',
    'gh_music_box': '🎵 Шкатулка-теплица',
    'gh_birdcage_planter': '🕊 Клетка-фонарик'
  };

  function ensureRoomTransforms(zone) {
    if (!state.roomTransforms || typeof state.roomTransforms !== 'object') {
      state.roomTransforms = { greenhouse: {}, ogorod: {}, kitchen: {}, cafe: {}, study: {} };
    }
    if (!state.roomTransforms[zone] || typeof state.roomTransforms[zone] !== 'object') {
      state.roomTransforms[zone] = {};
    }
    return state.roomTransforms[zone];
  }

  function applyTransformToNode(el, tr) {
    if (!el || !tr) return;
    if (typeof tr.left === 'number') el.style.setProperty('left', `${tr.left.toFixed(2)}%`, 'important');
    if (typeof tr.bottom === 'number') {
      el.style.setProperty('bottom', `${tr.bottom.toFixed(2)}%`, 'important');
      el.style.setProperty('top', 'auto', 'important');
    } else if (typeof tr.top === 'number') {
      el.style.setProperty('top', `${tr.top.toFixed(2)}%`, 'important');
      el.style.setProperty('bottom', 'auto', 'important');
    }
    const sc = typeof tr.scale === 'number' ? tr.scale : 1;
    const sx = (tr.flipX ? -1 : 1) * sc;
    const rot = typeof tr.rotate === 'number' ? tr.rotate : 0;
    if (tr.flipX || sc !== 1 || rot !== 0 || typeof tr.left === 'number') {
      el.style.setProperty('transform', `translateX(-50%) scale(${sx.toFixed(3)}, ${sc.toFixed(3)}) rotate(${rot}deg)`, 'important');
      el.style.setProperty('transform-origin', 'bottom center', 'important');
    }
    if (typeof tr.z === 'number') el.style.setProperty('z-index', String(tr.z), 'important');
  }

  function registerEditableProp(el, zone, editKey, label) {
    if (!el || !editKey) return;
    el.dataset.editKey = editKey;
    el.dataset.editZone = zone;
    const sbDef = getSandboxDef(zone, editKey);
    el.dataset.editLabel = label || sbDef?.name || EDIT_ITEM_LABELS[editKey] || editKey;
    const tr = state.roomTransforms?.[zone]?.[editKey];
    if (tr) applyTransformToNode(el, tr);
    if (isArranging() && selectedEditZone === zone && selectedEditKey === editKey) {
      el.classList.add('layout-selected');
    }
  }

  function syncPairedLitTransform(zone, editKey, tr) {
    if (!decorLayerEl) return;
    scheduleLights();
    decorLayerEl.querySelectorAll(`[data-edit-lit-key="${editKey}"]`).forEach((litEl) => {
      if (tr) applyTransformToNode(litEl, tr);
      else {
        ['left', 'bottom', 'top', 'transform', 'z-index'].forEach((p) => litEl.style.removeProperty(p));
      }
    });
  }

  function renderLayoutFloatingBar() {
    const bar = document.getElementById('layoutFloatingBar');
    if (!bar) return;
    const zone = state.currentZone || 'greenhouse';
    if (!isArranging() || !selectedEditKey || selectedEditZone !== zone) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    const targetEl = sceneStageEl?.querySelector(`[data-edit-key="${CSS.escape(selectedEditKey)}"]`);
    if (!targetEl) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    const label = targetEl.dataset.editLabel || selectedEditKey;
    const map = ensureRoomTransforms(zone);
    const tr = map[selectedEditKey] || {};
    const rot = tr.rotate || 0;
    const scPct = Math.round((tr.scale || 1) * 100);
    const canRemove = selectedEditKey !== 'hero_avatar'
      && !selectedEditKey.startsWith('cat_')
      && !selectedEditKey.startsWith('pot_slot_')
      && !selectedEditKey.startsWith('og_slot_')
      && !selectedEditKey.startsWith('kt_station_')
      && !/^cf_(serving|candle)_/.test(selectedEditKey);
    const catPlace = Number(selectedEditKey.match(/^cat_place_(\d)$/)?.[1] || 0);
    bar.hidden = false;
    bar.innerHTML = `
      <span class="layout-fb-label">${label} · ${scPct}%${rot ? ` · ${rot}°` : ''}</span>
      <button type="button" class="layout-fb-btn${tr.flipX ? ' is-active' : ''}" data-fb="flip" title="Отразить по горизонтали">Отразить</button>
      <button type="button" class="layout-fb-btn" data-fb="rotL" title="Повернуть влево на 5°">↺</button>
      <button type="button" class="layout-fb-btn" data-fb="rotR" title="Повернуть вправо на 5°">↻</button>
      <button type="button" class="layout-fb-btn" data-fb="scDown" title="Уменьшить">−</button>
      <button type="button" class="layout-fb-btn" data-fb="scUp" title="Увеличить">+</button>
      <button type="button" class="layout-fb-btn" data-fb="zDown" title="На слой назад">↓ Слой</button>
      <button type="button" class="layout-fb-btn" data-fb="zUp" title="На слой вперёд">↑ Слой</button>
      <button type="button" class="layout-fb-btn" data-fb="reset" title="Сбросить сдвиг и размер">Сброс</button>
      ${catPlace ? `<select class="layout-fb-select" data-fb="cat" title="Кто живёт на этом месте">${getCatPlaceOptionsHtml(zone, catPlace)}</select>` : ''}
      ${canRemove ? '<button type="button" class="layout-fb-btn danger" data-fb="remove" title="Убрать из комнаты">Убрать</button>' : ''}
    `;
    const mutate = (fn) => {
      const m = ensureRoomTransforms(zone);
      const boxBefore = getSandboxItemBox(zone, selectedEditKey);
      const joinBefore = boxBefore ? snapFurnitureToNeighbour(zone, selectedEditKey, boxBefore.left, boxBefore.bottom) : null;
      const wasJoined = Boolean(joinBefore?.neighbour) && Math.abs(joinBefore.left - boxBefore.left) < 0.15 && Math.abs(joinBefore.bottom - boxBefore.bottom) < 0.15;
      if (!m[selectedEditKey]) m[selectedEditKey] = {};
      const scaleBefore = m[selectedEditKey].scale || 1;
      fn(m[selectedEditKey], m);
      // A resized piece keeps touching the neighbour it was joined to
      if (wasJoined && m[selectedEditKey] && (m[selectedEditKey].scale || 1) !== scaleBefore) {
        const joined = snapFurnitureToNeighbour(zone, selectedEditKey, boxBefore.left, boxBefore.bottom);
        m[selectedEditKey].left = joined.left;
        m[selectedEditKey].bottom = joined.bottom;
      }
      const cur = m[selectedEditKey];
      if (cur) {
        applyTransformToNode(targetEl, cur);
        syncPairedLitTransform(zone, selectedEditKey, cur);
      } else {
        ['left', 'bottom', 'top', 'transform', 'transform-origin', 'z-index'].forEach((p) => targetEl.style.removeProperty(p));
        const sbDef = getSandboxDef(zone, selectedEditKey);
        if (sbDef) {
          targetEl.style.left = `${sbDef.left}%`;
          targetEl.style.bottom = `${sbDef.bottom}%`;
          targetEl.style.zIndex = String(sbDef.z || 8);
        }
        syncPairedLitTransform(zone, selectedEditKey, null);
      }
      refreshGameplayForMovedKey(zone, selectedEditKey);
      renderLayoutFloatingBar();
      saveState();
    };
    const catSelect = bar.querySelector('[data-fb="cat"]');
    if (catSelect) catSelect.onchange = () => pinCatToPlace(zone, catPlace, catSelect.value || null);
    bar.querySelector('[data-fb="flip"]').onclick = () => mutate((t) => { t.flipX = !t.flipX; });
    bar.querySelector('[data-fb="rotL"]').onclick = () => mutate((t) => { t.rotate = Math.max(-180, (t.rotate || 0) - 5); });
    bar.querySelector('[data-fb="rotR"]').onclick = () => mutate((t) => { t.rotate = Math.min(180, (t.rotate || 0) + 5); });
    bar.querySelector('[data-fb="scDown"]').onclick = () => mutate((t) => { t.scale = Math.max(0.45, +((t.scale || 1) - 0.08).toFixed(2)); });
    bar.querySelector('[data-fb="scUp"]').onclick = () => mutate((t) => { t.scale = Math.min(2.0, +((t.scale || 1) + 0.08).toFixed(2)); });
    bar.querySelector('[data-fb="zDown"]').onclick = () => mutate((t) => {
      const baseZ = typeof t.z === 'number' ? t.z : (parseInt(getComputedStyle(targetEl).zIndex, 10) || 8);
      t.z = Math.max(3, baseZ - 1);
    });
    bar.querySelector('[data-fb="zUp"]').onclick = () => mutate((t) => {
      const baseZ = typeof t.z === 'number' ? t.z : (parseInt(getComputedStyle(targetEl).zIndex, 10) || 8);
      t.z = Math.min(24, baseZ + 1);
    });
    bar.querySelector('[data-fb="reset"]').onclick = () => mutate((_, m) => { delete m[selectedEditKey]; });
    const rmBtn = bar.querySelector('[data-fb="remove"]');
    if (rmBtn) rmBtn.onclick = () => removeEditableItemFromRoom(zone, selectedEditKey);
  }

  function selectLayoutItem(zone, editKey) {
    sceneStageEl?.querySelectorAll('.layout-selected').forEach((n) => n.classList.remove('layout-selected'));
    selectedEditZone = zone;
    selectedEditKey = editKey;
    if (editKey && sceneStageEl) {
      const el = sceneStageEl.querySelector(`[data-edit-key="${CSS.escape(editKey)}"]`);
      if (el) el.classList.add('layout-selected');
    }
    renderLayoutFloatingBar();
  }

  // Kitchen buttons stay hidden while playing and appear when the mouse is over the kettle, pot or oven
  let stagePointer = null;

  function getStationAreas() {
    const rectOf = (id) => {
      const node = isSandboxPlaced('kitchen', id) ? sceneStageEl.querySelector(`[data-edit-key="${id}"]`) : null;
      return node ? node.getBoundingClientRect() : null;
    };
    const stove = rectOf('kt_stove');
    const topPart = (from, to) => stove && {
      left: stove.left + stove.width * from, right: stove.left + stove.width * to,
      top: stove.top - stove.height * 0.18, bottom: stove.top + stove.height * 0.2
    };
    return {
      kettle: rectOf('kt_kettle') || topPart(0, 0.5),
      pot: rectOf('kt_pot') || topPart(0.5, 1),
      oven: stove && { left: stove.left, right: stove.right, top: stove.top + stove.height * 0.2, bottom: stove.bottom }
    };
  }

  function getHoveredStation() {
    if (!stagePointer || !sceneStageEl) return null;
    const { x, y } = stagePointer;
    const inside = (r, pad) => r && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    const spots = Array.from(sceneStageEl.querySelectorAll('.stove-hotspot'));
    const overButton = spots.find((el) => inside(el.getBoundingClientRect(), 0));
    if (overButton) return overButton.dataset.stationId;
    const areas = getStationAreas();
    const overObject = ['kettle', 'pot', 'oven'].find((id) => inside(areas[id], 0));
    if (overObject) return overObject;
    return spots.find((el) => inside(el.getBoundingClientRect(), 26))?.dataset.stationId || null;
  }

  function updateStationHover() {
    const spots = sceneStageEl?.querySelectorAll('.stove-hotspot');
    if (!spots?.length) return;
    const hovered = getHoveredStation();
    spots.forEach((el) => el.classList.toggle('is-near', el.dataset.stationId === hovered));
    sceneStageEl.classList.toggle('station-hovered', Boolean(hovered) && !isArranging());
  }

  let stationHoverBound = false;

  function initStationHover() {
    if (stationHoverBound || !sceneStageEl) return;
    stationHoverBound = true;
    sceneStageEl.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      stagePointer = { x: e.clientX, y: e.clientY };
      updateStationHover();
    });
    sceneStageEl.addEventListener('pointerleave', () => {
      stagePointer = null;
      updateStationHover();
      sceneStageEl.classList.remove('station-hovered');
    });
    // A click on the kettle, pot or oven itself works like a click on its button
    sceneStageEl.addEventListener('click', (e) => {
      if (state.currentZone !== 'kitchen' || isArranging()) return;
      if (e.target.closest('button, a, input, .cats-layer > *, .hero-layer > *')) return;
      stagePointer = { x: e.clientX, y: e.clientY };
      const station = getHoveredStation();
      if (e.pointerType === 'touch') stagePointer = null;
      if (station) sceneStageEl.querySelector(`.stove-hotspot[data-station-id="${station}"]`)?.click();
    });
  }

  // Which pieces may line up with each other: floor pieces with floor pieces, shelves with shelves
  function getSnapFamily(zone, id) {
    const def = getSandboxDef(zone, id);
    if (!def || def.group !== 'furn') return null;
    if (/_rug$|_lamp$|_display_case$/.test(id)) return null;
    return /_shelf/.test(id) ? 'wall' : 'floor';
  }

  // Visible size of a piece in % of the stage; `top` is the height of its worktop
  function getSnapBox(zone, id, left, bottom) {
    const node = sceneStageEl?.querySelector(`[data-edit-key="${CSS.escape(id)}"]`);
    const box = getSandboxItemBox(zone, id);
    if (!node || !box || !node.offsetWidth || !node.offsetHeight) return null;
    const rotate = state.roomTransforms?.[zone]?.[id]?.rotate || 0;
    if (rotate % 360 !== 0) return null;
    const stage = sceneStageEl.getBoundingClientRect();
    const w = (node.offsetWidth * box.scale / stage.width) * 100;
    const h = (node.offsetHeight * box.scale / stage.height) * 100;
    // The tap and the hob stick out above the worktop; tall and soft pieces line up by the floor only
    const topShare = /_sink_cab/.test(id) ? 0.775 : /_stove/.test(id) ? 0.85 : 1;
    return {
      left: typeof left === 'number' ? left : box.left,
      bottom: typeof bottom === 'number' ? bottom : box.bottom,
      half: w / 2,
      // Round tabletops narrow towards the tip, so they need a slightly deeper joint
      inset: w * (/cf_table_/.test(id) ? 0.014 : 0.006),
      top: h * topShare,
      floorOnly: /_chair_|_cabinet$|_bench$|_banquette$|_pergola$/.test(id)
    };
  }

  function snapFurnitureToNeighbour(zone, key, left, bottom) {
    const free = { left, bottom, neighbour: null };
    const family = getSnapFamily(zone, key);
    const me = family ? getSnapBox(zone, key, left, bottom) : null;
    if (!me) return free;
    const isChair = /_chair_/.test(key);
    const JOIN_X = 4.5;
    const JOIN_Y = 7;
    const LEVEL_Y = 1.6;
    let join = null;
    let level = null;
    ensureRoomSandbox(zone).forEach((oid) => {
      if (oid === key || getSnapFamily(zone, oid) !== family) return;
      const other = getSnapBox(zone, oid);
      if (!other) return;
      const levels = [other.bottom];
      const worktop = other.bottom + other.top - me.top;
      if (!me.floorOnly && !other.floorOnly && Math.abs(worktop - other.bottom) > 0.6) levels.push(worktop);
      const y = levels.reduce((best, v) => (Math.abs(v - bottom) < Math.abs(best - bottom) ? v : best));
      const dy = Math.abs(y - bottom);
      // The nearest piece decides which floor line to follow
      const far = Math.abs(other.left - left);
      if (dy < LEVEL_Y && (!level || far < level.far)) level = { y, far };
      // Chairs slide under the tables, so they only share the floor line
      if (isChair || /_chair_/.test(oid) || dy > JOIN_Y) return;
      const reach = me.half + other.half - me.inset - other.inset;
      [other.left + reach, other.left - reach].forEach((x) => {
        const dx = Math.abs(x - left);
        if (dx <= JOIN_X && (!join || dx + dy * 0.4 < join.cost)) join = { x, y, cost: dx + dy * 0.4, id: oid };
      });
    });
    if (join) return { left: +join.x.toFixed(2), bottom: +join.y.toFixed(2), neighbour: join.id };
    if (level) return { left, bottom: +level.y.toFixed(2), neighbour: null };
    return free;
  }

  // Candles and table settings are small and stand among cats, guests and tables, so they are found by their own box
  function pickTablewareAt(x, y) {
    const inside = [...sceneStageEl.querySelectorAll('[data-edit-key^="cf_candle_"], [data-edit-key^="cf_serving_"]')].filter((el) => {
      const r = el.getBoundingClientRect();
      const candle = el.dataset.editKey.startsWith('cf_candle_');
      // The empty lower part of a table setting picture still belongs to the table
      return x >= r.left && x <= r.right && y >= r.top && y <= r.top + r.height * (candle ? 1 : 0.8);
    });
    return inside.find((el) => el.dataset.editKey.startsWith('cf_candle_')) || inside[0] || null;
  }

  function initLayoutCanvasDrag() {
    if (layoutDragBound || !sceneStageEl) return;
    layoutDragBound = true;
    let drag = null;

    sceneStageEl.addEventListener('pointerdown', (e) => {
      if (!isArranging()) return;
      if (e.target.closest('#layoutFloatingBar')) return;
      const zone = state.currentZone || 'greenhouse';
      const item = pickTablewareAt(e.clientX, e.clientY) || e.target.closest('[data-edit-key]');
      if (!item) {
        selectLayoutItem(zone, null);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const key = item.dataset.editKey;
      selectLayoutItem(zone, key);
      const stRect = sceneStageEl.getBoundingClientRect();
      const itRect = item.getBoundingClientRect();
      const map = ensureRoomTransforms(zone);
      const existing = map[key] || {};
      const startLeftPct = typeof existing.left === 'number'
        ? existing.left
        : ((itRect.left + itRect.width / 2 - stRect.left) / stRect.width) * 100;
      const startBottomPct = typeof existing.bottom === 'number'
        ? existing.bottom
        : ((stRect.bottom - itRect.bottom) / stRect.height) * 100;
      drag = {
        zone,
        key,
        item,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startLeftPct,
        startBottomPct,
        stRect,
        moved: false
      };
      item.classList.add('layout-dragging');
      try { item.setPointerCapture(e.pointerId); } catch (_) {}
    });

    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dxPct = ((e.clientX - drag.startX) / drag.stRect.width) * 100;
      const dyPct = ((drag.startY - e.clientY) / drag.stRect.height) * 100;
      if (Math.abs(dxPct) > 0.15 || Math.abs(dyPct) > 0.15) drag.moved = true;
      let nextLeft = Math.max(2, Math.min(98, +(drag.startLeftPct + dxPct).toFixed(2)));
      let nextBottom = Math.max(-4, Math.min(94, +(drag.startBottomPct + dyPct).toFixed(2)));
      // Furniture joins its neighbour edge to edge and on the same level (hold Alt to move freely)
      if (!e.altKey) {
        const snapped = snapFurnitureToNeighbour(drag.zone, drag.key, nextLeft, nextBottom);
        nextLeft = snapped.left;
        nextBottom = snapped.bottom;
      }
      const map = ensureRoomTransforms(drag.zone);
      map[drag.key] = { ...(map[drag.key] || {}), left: nextLeft, bottom: nextBottom };
      delete map[drag.key].top;
      applyTransformToNode(drag.item, map[drag.key]);
      syncPairedLitTransform(drag.zone, drag.key, map[drag.key]);
    });

    const endDrag = (e) => {
      if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.pointerId)) return;
      drag.item.classList.remove('layout-dragging');
      if (drag.moved) {
        refreshGameplayForMovedKey(drag.zone, drag.key);
        advanceDailyTask('decor');
        saveState();
      }
      drag = null;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (!isArranging() || !selectedEditKey) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      const zone = state.currentZone || 'greenhouse';
      const item = sceneStageEl.querySelector(`[data-edit-key="${CSS.escape(selectedEditKey)}"]`);
      if (!item) return;
      e.preventDefault();
      const step = e.shiftKey ? 1.5 : 0.4;
      const stRect = sceneStageEl.getBoundingClientRect();
      const itRect = item.getBoundingClientRect();
      const map = ensureRoomTransforms(zone);
      const cur = map[selectedEditKey] || {};
      const curL = typeof cur.left === 'number' ? cur.left : ((itRect.left + itRect.width / 2 - stRect.left) / stRect.width) * 100;
      const curB = typeof cur.bottom === 'number' ? cur.bottom : ((stRect.bottom - itRect.bottom) / stRect.height) * 100;
      const nl = Math.max(2, Math.min(98, +(curL + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0)).toFixed(2)));
      const nb = Math.max(-4, Math.min(94, +(curB + (e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0)).toFixed(2)));
      map[selectedEditKey] = { ...cur, left: nl, bottom: nb };
      delete map[selectedEditKey].top;
      applyTransformToNode(item, map[selectedEditKey]);
      syncPairedLitTransform(zone, selectedEditKey, map[selectedEditKey]);
      refreshGameplayForMovedKey(zone, selectedEditKey);
      saveState();
    });
  }

  function getGreenhouseLayout() {
    if (!state.roomLayout || typeof state.roomLayout !== 'object') state.roomLayout = {};
    if (!state.roomLayout.greenhouse || typeof state.roomLayout.greenhouse !== 'object') {
      state.roomLayout.greenhouse = {
        furn_cabinet: true, furn_bench: true, furn_table: true,
        starter_vines: true, starter_cab_top: true, starter_teacups: true,
        starter_jars_mid: true, starter_jars_bot: true, starter_can_yellow: true,
        starter_cab_bottom: true, starter_side_pots: true, starter_pillows: true,
        starter_fg_left: true, starter_fg_right: true,
        show_tablecloth: true, show_arch: true
      };
    }
    return state.roomLayout.greenhouse;
  }

  function updateRoomWallSwitchUI(zone, canUse, isOn, gh2LightMode = null) {
    if (!roomWallSwitchEl || !roomWallSwitchImgEl) return;
    const pos = ROOM_WALL_SWITCH_POS[zone];
    if (!canUse || !pos) {
      roomWallSwitchEl.hidden = true;
      return;
    }
    roomWallSwitchEl.hidden = false;
    roomWallSwitchEl.style.left = pos.left;
    roomWallSwitchEl.style.top = pos.top;
    roomWallSwitchEl.style.width = pos.width;
    roomWallSwitchEl.classList.toggle('is-on', Boolean(isOn));
    roomWallSwitchEl.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    roomWallSwitchEl.title = isOn
      ? 'Выключатель фонариков · Вкл (нажми, чтобы выключить)'
      : 'Выключатель фонариков · Выкл (нажми, чтобы включить)';
    const targetSrc = (zone === 'greenhouse' && gh2LightMode)
      ? gh2Asset(isOn ? 'shop-switch-on' : 'shop-switch-off', gh2LightMode)
      : (isOn ? './assets/wall-switch-on.png?v=167' : './assets/wall-switch-off.png?v=167');
    if (roomWallSwitchImgEl.getAttribute('src') !== targetSrc) {
      roomWallSwitchImgEl.src = targetSrc;
    }
  }

  function toggleRoomWallSwitch() {
    const ctx = lastWallSwitchContext;
    if (!ctx || !ctx.canUseWallSwitch) return;
    const zone = ctx.zone || getPreviewRoom();
    if (!state.roomLampSwitches || typeof state.roomLampSwitches !== 'object') {
      state.roomLampSwitches = {};
    }
    const nextOn = !Boolean(ctx.isLampsOn);
    state.roomLampSwitches[zone] = nextOn ? true : 'manual_off';
    SFX.lightSwitch(nextOn);
    renderDecor(zone);
    const pos = ROOM_WALL_SWITCH_POS[zone];
    if (pos) {
      spawnFx(parseFloat(pos.left), Math.max(10, parseFloat(pos.top) - 6), nextOn ? 'Фонарики вкл' : 'Фонарики выкл');
    }
    saveState();
  }

  function renderDecor(zoneOverride = null) {
    if (!sceneStageEl || !decorLayerEl) return;
    const zone = zoneOverride || getPreviewRoom();
    if (sceneBgEl && zone !== 'greenhouse') {
      const targetBg = getEffectiveRoomBgUrl(zone);
      if (sceneBgEl.getAttribute('src') !== targetBg) {
        sceneBgEl.src = targetBg;
      }
    }
    sceneStageEl.classList.remove(
      'theme-honey', 'theme-sakura', 'theme-sage', 'theme-lavender',
      'theme-storm_cozy', 'theme-midnight_fireflies', 'theme-winter_frost',
      'theme-peach_blossom', 'theme-moonlight_glass',
      'pots-classic', 'pots-porcelain', 'pots-gold_mint', 'pots-celestial_gold',
      'home-mood-morning', 'home-mood-sunset', 'home-mood-starry',
      'room-theme-default', 'room-theme-blush', 'room-theme-mint',
      'room-theme-golden', 'room-theme-evening', 'room-theme-lavender', 'room-theme-berry',
      'room-theme-storm_cozy', 'room-theme-midnight_fireflies', 'room-theme-winter_frost',
      'room-theme-champagne', 'room-theme-cinnamon', 'room-theme-paris_rose', 'room-theme-aurora_dream'
    );
    decorLayerEl.innerHTML = '<div class="decor-wall-tint"></div>';
    if (fgDecorLayerEl) fgDecorLayerEl.innerHTML = '';
    pendingLitFixtures.length = 0;
    if (lampWarmLayerEl) lampWarmLayerEl.innerHTML = '';
    if (lampGlowLayerEl) lampGlowLayerEl.innerHTML = '';
    activeLightCarves = [];
    const glowHost = lampGlowLayerEl || decorLayerEl;

    // Unified global lighting/time-of-day applies identically across ALL 5 rooms,
    // EXCEPT when the player is actively previewing a lighting theme in a Shop (Try-On always shows cleanly!).
    const isPreviewingRoomOwnTheme = isShopPreviewActive() && shopPreview.room === zone && (
      (zone === 'greenhouse' && shopPreview.wallTheme !== undefined) ||
      (zone !== 'greenhouse' && shopPreview.roomTheme !== undefined)
    );

    let appliedLightClass = 'home-mood-morning';
    const applyRoomEffectiveLightClass = () => {
      const eff = resolveGlobalLight(getEffectiveLightKey(zone));
      if (eff && eff.cssClass && eff.cssClass !== 'home-mood-morning') {
        sceneStageEl.classList.add(eff.cssClass);
        appliedLightClass = eff.cssClass;
      } else {
        sceneStageEl.classList.add('home-mood-morning');
        appliedLightClass = 'home-mood-morning';
      }
    };

    // ===== v168 Unified Flat Straight-On Empty-Room Sandbox Renderer (ALL 4 rooms!) =====
    const isIndoorFlat = zone === 'greenhouse' || zone === 'kitchen' || zone === 'cafe' || zone === 'study';
    const d = getEffectiveDecor();
    const rd = zone === 'greenhouse' ? d : getEffectiveRoomDecor(zone);
    if (isPreviewingRoomOwnTheme) {
      if (zone === 'greenhouse') {
        if (d.wallTheme && d.wallTheme !== 'honey') {
          appliedLightClass = `theme-${d.wallTheme}`;
          sceneStageEl.classList.add(appliedLightClass);
        }
      } else if (['morning', 'sunset', 'starry'].includes(rd.theme)) {
        appliedLightClass = `home-mood-${rd.theme}`;
        sceneStageEl.classList.add(appliedLightClass);
      } else if (rd.theme && rd.theme !== 'default') {
        appliedLightClass = `room-theme-${rd.theme}`;
        sceneStageEl.classList.add(appliedLightClass);
      }
    } else {
      applyRoomEffectiveLightClass();
    }
    const curRoomBgId = getEffectiveRoomBgId(zone);
    const lightMode = getGh2LightMode(appliedLightClass);
    let outSeason = getGh2OutsideSeason(curRoomBgId);
    // Storm and frost lights promise rain and snow behind the windows; a season she picked on purpose stays
    if (outSeason === 'summer' || outSeason === 'sky') {
      if (lightMode === 'storm') outSeason = 'rain';
      else if (lightMode === 'winter') outSeason = 'winter';
    }
    appEl?.classList.toggle('night-ui', appliedLightClass === 'home-mood-starry' || appliedLightClass === 'theme-midnight_fireflies' || appliedLightClass === 'room-theme-midnight_fireflies');

    sceneStageEl.classList.add('flat-sandbox-room');
    if (isIndoorFlat) {
      sceneStageEl.classList.add('modular-room-v2');
      if (sceneOutsideBgEl) {
        const outUrl = `./assets/gh2/out-${outSeason}-${lightMode === 'starry' ? 'starry' : 'morning'}.jpg?v=168`;
        sceneOutsideBgEl.hidden = false;
        if (sceneOutsideBgEl.getAttribute('src') !== outUrl) sceneOutsideBgEl.src = outUrl;
      }
      if (sceneBgEl) {
        const shellUrl = `./assets/flat/shell-${zone}.png?v=188`;
        if (sceneBgEl.getAttribute('src') !== shellUrl) sceneBgEl.src = shellUrl;
      }
    } else {
      sceneStageEl.classList.remove('modular-room-v2');
      if (sceneOutsideBgEl) sceneOutsideBgEl.hidden = true;
      if (outsideWeatherLayerEl) outsideWeatherLayerEl.innerHTML = '';
      if (sceneBgEl) {
        const ogUrl = getEffectiveRoomBgUrl(zone);
        if (sceneBgEl.getAttribute('src') !== ogUrl) sceneBgEl.src = ogUrl;
      }
    }

    appendWindowWeatherEffects(zone, appliedLightClass, curRoomBgId);
    if (zone === 'greenhouse') {
      updateRoomWallSwitchUI('greenhouse', true, lastWallSwitchContext.isLampsOn, lightMode);
      sceneStageEl.classList.add(`pots-${d.potStyle || 'classic'}`);
    }

    // --- Layer 2: User-placed Modular Flat Furniture & Small Props from «🛋 Расстановка» (100% empty by default!) ---
    const placedIds = ensureRoomSandbox(zone);
    placedIds.forEach((itemId) => {
      const def = getSandboxDef(zone, itemId);
      if (!def) return;
      const img = document.createElement('img');
      img.className = `decor-prop flat-sb-item flat-sb-${def.group}`;
      img.src = def.img;
      img.alt = def.name;
      img.draggable = false;
      img.style.width = `${def.w}%`;
      img.style.left = `${def.left}%`;
      img.style.bottom = `${def.bottom}%`;
      if (def.ratio && !state.roomTransforms?.[zone]?.[itemId]) img.style.aspectRatio = String(def.ratio);
      img.style.zIndex = String(def.z || 8);
      registerEditableProp(img, zone, def.id, def.name);
      decorLayerEl.appendChild(img);

      if (def.litImg) {
        const box = getSandboxItemBox(zone, def.id);
        addLitFixture('decor-prop flat-sb-item', def.litImg, {
          width: `${def.w}%`,
          left: `${box.left}%`,
          bottom: `${box.bottom}%`,
          zIndex: String((box.z || 10) + 1)
        }, def.id, zone);
      }
    });

    // --- Layer 3: User-activated Shop / Event Decor (only when turned ON in «🛋 Расстановка») ---
    if (zone === 'greenhouse') {
      const activeProps = Array.isArray(d.activeProps) ? d.activeProps : [];
      const addGhShop = (cls, assetName, label) => {
        const img = document.createElement('img');
        img.className = `decor-prop gh2-layer ${cls}`;
        img.src = gh2Asset(assetName, lightMode);
        img.alt = '';
        img.draggable = false;
        registerEditableProp(img, 'greenhouse', assetName, label);
        decorLayerEl.appendChild(img);
        return img;
      };
      if (d.outdoorDecor === 'xmas_arch') {
        addGhShop('decor-xmas-arch-gh', 'shop-xmas-arch', '🎄 Новогодняя арка');
      } else if (d.outdoorDecor === 'wisteria') {
        addGhShop('decor-garland', 'shop-garland', '✨ Глициния и фонарики');
        addLitFixture('decor-prop decor-garland', './assets/gh2/shop-garland-lit.png?v=182', null, 'shop-garland', 'greenhouse');
      }
      if (activeProps.includes('xmas_nutcracker_gh')) addGhShop('decor-xmas-nutcracker-gh', 'shop-nutcracker', '💂 Щелкунчик');
      if (activeProps.includes('xmas_figurines_gh')) addGhShop('decor-xmas-figurines-gh', 'shop-figurines', '⛄ Снеговичок и ёлочки');
      if (activeProps.includes('woven_rug')) {
        addGhShop('decor-gh-lantern', 'shop-lantern', '🏮 Садовый фонарик');
        addLitFixture('decor-prop decor-gh-lantern', './assets/gh2/shop-lantern-lit.png?v=191', null, 'shop-lantern', 'greenhouse');
      }
      if (activeProps.includes('xmas_tree_gh')) {
        addGhShop('decor-xmas-tree-gh', 'shop-xmas-tree', '🎄 Новогодняя ёлочка');
      }
      if (activeProps.includes('cat_scratcher')) addGhShop('decor-gh-scratcher', 'shop-scratcher', '🐾 Когтеточка');
      if (activeProps.includes('cat_bowls')) addGhShop('decor-gh-catbowls', 'shop-catbowls', '🥣 Мисочки котиков');
      if (activeProps.includes('vase_roses')) addGhShop('decor-vase', 'shop-vase', '💐 Ваза с розами');
      if (activeProps.includes('merchant_clock')) addGhShop('decor-gh-merchant-clock', 'shop-merchant-clock', '🕰 Карманные часики');
      if (activeProps.includes('gh_music_box')) {
        const mb = document.createElement('img');
        mb.className = 'decor-prop decor-gh-musicbox';
        mb.src = './assets/decor-gh-musicbox.png?v=185';
        mb.alt = ''; mb.draggable = false;
        registerEditableProp(mb, 'greenhouse', 'gh_music_box', '🎵 Шкатулка-теплица');
        decorLayerEl.appendChild(mb);
      }
      if (activeProps.includes('gh_birdcage_planter')) {
        const bc = document.createElement('img');
        bc.className = 'decor-prop decor-gh-birdcage';
        bc.src = './assets/decor-gh-birdcage.png?v=183';
        bc.alt = ''; bc.draggable = false;
        registerEditableProp(bc, 'greenhouse', 'gh_birdcage_planter', '🕊 Клетка-фонарик');
        decorLayerEl.appendChild(bc);
      }
      SHOP_CATALOG.props.forEach((p) => {
        if (p.place && activeProps.includes(p.id)) addPlacedDecor('greenhouse', p);
      });
      if (state.puzzles?.framedId && CAT_PUZZLES[state.puzzles.framedId]) {
        const pz = CAT_PUZZLES[state.puzzles.framedId];
        const ownedP = state.puzzles?.ownedPieces?.[pz.id] || [];
        if (ownedP.length >= PUZZLE_PIECES) {
          const fr = document.createElement('div');
          fr.className = 'gh2-puzzle-frame';
          fr.title = `🖼 Собранный пазл: ${pz.name}`;
          fr.innerHTML = renderPuzzleScene(pz, ownedP);
          registerEditableProp(fr, 'greenhouse', 'gh_puzzle_frame', '🖼 Рамка с пазлом');
          decorLayerEl.appendChild(fr);
        }
      }
    } else {
      const cat = ROOM_SHOP_CATALOG[zone];
      // Render Kitchen table/cookware style (Фарфор с розами / Медная посуда шефа) cleanly on island or counter (also works in Live Try-On & Layout Drag!)
      if (zone === 'kitchen' && rd.style && rd.style !== 'ceramic') {
        const stDef = (cat?.styles || []).find((s) => s.id === rd.style);
        if (stDef && stDef.img) {
          const stImg = document.createElement('img');
          stImg.className = `decor-prop flat-sb-prop room-kitchen-style-${rd.style}`;
          stImg.src = stDef.img;
          stImg.alt = stDef.name;
          stImg.draggable = false;
          // The left wall shelf keeps the set clear of the treats on the island
          const shelf = isSandboxPlaced('kitchen', 'kt_wall_shelf_1') ? getSandboxItemBox('kitchen', 'kt_wall_shelf_1') : null;
          const isl = isSandboxPlaced('kitchen', 'kt_island') ? getSandboxItemBox('kitchen', 'kt_island') : null;
          stImg.style.position = 'absolute';
          stImg.style.left = `${shelf ? (shelf.left + 3.6 * shelf.scale).toFixed(2) : isl ? (isl.left - 2.0).toFixed(2) : '70.0'}%`;
          stImg.style.bottom = `${shelf ? (shelf.bottom + 5.0 * shelf.scale).toFixed(2) : isl ? (isl.bottom + 18.2 * isl.scale).toFixed(2) : '29.2'}%`;
          stImg.style.width = shelf ? '5.6%' : rd.style === 'copper' ? '7.8%' : '6.8%';
          stImg.style.height = 'auto';
          stImg.style.transform = 'translateX(-50%)';
          stImg.style.transformOrigin = 'bottom center';
          stImg.style.zIndex = '11';
          registerEditableProp(stImg, 'kitchen', `kt_style_${rd.style}`, stDef.name);
          decorLayerEl.appendChild(stImg);
        }
      }
      if (cat && Array.isArray(cat.props)) {
        (rd.activeProps || []).forEach((pid) => {
          const propDef = cat.props.find((x) => x.id === pid);
          if (!propDef) return;
          // Table candles are drawn on the guest tables by renderRoomScene
          if (pid === 'cafe_table_candles') return;
          if (propDef.place) {
            addPlacedDecor(zone, propDef);
            return;
          }
          if (propDef.img) {
            if (pid === 'cafe_gramophone') {
              addLitFixture('decor-prop room-cafe-lamp', './assets/decor-cf-lamp-lit.png?v=198', null, 'cafe_gramophone', 'cafe');
            } else if (pid === 'xmas_snowman_og') {
              addLitFixture('decor-prop decor-xmas-snowman-og', './assets/decor-xmas-snowman-og-lit.png?v=191', null, 'xmas_snowman_og', 'ogorod');
            } else if (propDef.litImg) {
              addLitFixture(`decor-prop ${propDef.css || ''}`, propDef.litImg, null, pid, zone);
            }
            const img = document.createElement('img');
            img.className = `decor-prop ${propDef.css || ''}`;
            // A rug she has already moved keeps the look it had there
            if (pid === 'xmas_rug_kt' && !state.roomTransforms?.[zone]?.[pid]) img.style.aspectRatio = '3';
            img.src = propDef.img;
            img.alt = '';
            img.draggable = false;
            registerEditableProp(img, zone, pid, propDef.name);
            decorLayerEl.appendChild(img);
          }
        });
      }
    }

    placeLitFixtures();
    if (zone === 'study') renderHeroAvatar('study');
    renderDiegeticHotspots(zone);
    rebuildLights();
  }
  // ===== Multi-Room Engine, Smart Room Cap (<=4/room), Living Rotation & Custom Squad (v96) =====
  function isCatCafePetting(catId, now = Date.now()) {
    return (state.cats?.[catId]?.cafeVisitUntil || 0) > now;
  }

  function isCatFavorite(catId) {
    return Array.isArray(state.favoriteCats) && state.favoriteCats.includes(catId);
  }

  function isCatInSquad(catId) {
    return Array.isArray(state.activeSquadCats) && state.activeSquadCats.includes(catId);
  }

  function getCatRoom(catId, now = Date.now()) {
    const cState = state.cats[catId];
    if (!cState) return 'greenhouse';
    if (isCatCafePetting(catId, now)) return 'cafe';
    if (!cState.permanent) {
      if (CAT_ZONE_IDS.includes(cState.room)) return cState.room;
      return 'greenhouse';
    }
    if (CAT_ZONE_IDS.includes(cState.room) || cState.room === CAT_GARDEN_ROOM) return cState.room;
    cState.room = 'greenhouse';
    return cState.room;
  }

  function getRoomCatCounts(now = Date.now(), excludeCatId = null) {
    const counts = { greenhouse: 0, ogorod: 0, kitchen: 0, cafe: 0 };
    Object.keys(CATS).forEach((id) => {
      if (id === excludeCatId) return;
      if (!isCatUnlocked(id) || !isCatPresent(id, now)) return;
      const r = getCatRoom(id, now);
      if (CAT_ZONE_IDS.includes(r)) counts[r] = (counts[r] || 0) + 1;
    });
    return counts;
  }

  function pickRoomWithSpace(preferredZone = null, excludeCatId = null, now = Date.now(), allowGarden = true) {
    const counts = getRoomCatCounts(now, excludeCatId);
    if (preferredZone && CAT_ZONE_IDS.includes(preferredZone) && counts[preferredZone] < MAX_CATS_PER_ROOM) {
      return preferredZone;
    }
    const ordered = [...CAT_ZONE_IDS].sort((a, b) => counts[a] - counts[b]);
    if (counts[ordered[0]] < MAX_CATS_PER_ROOM) return ordered[0];
    return allowGarden ? CAT_GARDEN_ROOM : ordered[0];
  }

  function ensureCustomSquadSeeded(now = Date.now()) {
    if (!Array.isArray(state.activeSquadCats)) state.activeSquadCats = [];
    if (state.activeSquadCats.length > 0) return;
    const candidates = Object.keys(CATS).filter((id) => isCatUnlocked(id) && isCatPresent(id, now));
    const favFirst = [
      ...candidates.filter((id) => isCatFavorite(id)),
      ...candidates.filter((id) => !isCatFavorite(id))
    ];
    state.activeSquadCats = favFirst.slice(0, 6);
  }

  function reconcileCatRooms(now = Date.now()) {
    let changed = false;
    const mode = state.catDisplayMode === 'custom' ? 'custom' : 'rotate';
    const presentIds = Object.keys(CATS).filter((id) => isCatUnlocked(id) && isCatPresent(id, now));

    // Step 0: a cat with its own place always lives in that room
    presentIds.forEach((id) => {
      const pin = getCatPinnedPlace(id);
      if (pin && state.cats[id] && state.cats[id].room !== pin.zone) {
        state.cats[id].room = pin.zone;
        changed = true;
      }
    });

    // Step 1: In custom mode, send unchecked permanent cats (not currently being petted in cafe) to garden
    if (mode === 'custom') {
      presentIds.forEach((id) => {
        const cState = state.cats[id];
        if (!cState) return;
        if (isCatCafePetting(id, now)) return;
        const shouldBeInRooms = !cState.permanent || isCatInSquad(id) || Boolean(getCatPinnedPlace(id));
        if (!shouldBeInRooms && cState.room !== CAT_GARDEN_ROOM) {
          cState.room = CAT_GARDEN_ROOM;
          changed = true;
        } else if (shouldBeInRooms && !CAT_ZONE_IDS.includes(cState.room)) {
          cState.room = pickRoomWithSpace(state.currentZone, id, now, false);
          changed = true;
        }
      });
    } else {
      // Rotation mode: favorites must ALWAYS stay in a real room (never resting in garden)
      presentIds.forEach((id) => {
        const cState = state.cats[id];
        if (!cState) return;
        if (isCatFavorite(id) && !CAT_ZONE_IDS.includes(cState.room)) {
          cState.room = pickRoomWithSpace(state.currentZone, id, now, false);
          changed = true;
        }
      });
    }

    // Step 2: Enforce MAX_CATS_PER_ROOM = 4 in every room (zero stacking!)
    CAT_ZONE_IDS.forEach((z) => {
      const inRoom = presentIds.filter((id) => getCatRoom(id, now) === z);
      if (inRoom.length <= MAX_CATS_PER_ROOM) return;
      // Keep priority order: cafe-petting > pinned favorites > recently summoned/permanent > others
      const ranked = [...inRoom].sort((a, b) => {
        const score = (id) => {
          let s = 0;
          if (isCatCafePetting(id, now)) s += 1000;
          if (getCatPinnedPlace(id)?.zone === z) s += 800;
          if (isCatFavorite(id)) s += 500;
          if ((state.cats[id]?.pinnedUntil || 0) > now) s += 250;
          if (state.cats[id]?.permanent) s += 50;
          return s;
        };
        return score(b) - score(a);
      });
      const overflow = ranked.slice(MAX_CATS_PER_ROOM);
      overflow.forEach((id) => {
        const cState = state.cats[id];
        if (!cState || isCatCafePetting(id, now) || getCatPinnedPlace(id)) return;
        const counts = getRoomCatCounts(now, id);
        const freeZones = CAT_ZONE_IDS.filter((oz) => oz !== z && counts[oz] < MAX_CATS_PER_ROOM)
          .sort((a, b) => counts[a] - counts[b]);
        if (freeZones.length > 0) {
          cState.room = freeZones[0];
          changed = true;
        } else if (cState.permanent && !isCatFavorite(id)) {
          cState.room = CAT_GARDEN_ROOM;
          changed = true;
        }
      });
    });

    // Step 3: In rotation mode, pull resting garden cats back into rooms if free slots exist
    if (mode === 'rotate') {
      const gardenCats = presentIds.filter((id) => state.cats[id]?.permanent && getCatRoom(id, now) === CAT_GARDEN_ROOM);
      gardenCats.forEach((id) => {
        const counts = getRoomCatCounts(now, id);
        const freeZones = CAT_ZONE_IDS.filter((z) => counts[z] < MAX_CATS_PER_ROOM)
          .sort((a, b) => counts[a] - counts[b]);
        if (freeZones.length > 0) {
          state.cats[id].room = freeZones[0];
          changed = true;
        }
      });
    }

    return changed;
  }

  function summonCatToRoom(catId, targetZone = state.currentZone, options = {}) {
    const now = Date.now();
    const cat = CATS[catId];
    const cState = state.cats[catId];
    const zone = CAT_ZONE_IDS.includes(targetZone) ? targetZone : 'greenhouse';
    if (!cat || !cState) return false;
    // Calling a cat to another room by hand frees its reserved place
    const pin = getCatPinnedPlace(catId);
    if (pin && pin.zone !== zone && !options.silent) delete state.catPlacePins[pin.zone][pin.place];

    if (state.catDisplayMode === 'custom' && cState.permanent && !isCatInSquad(catId)) {
      if (!Array.isArray(state.activeSquadCats)) state.activeSquadCats = [];
      state.activeSquadCats.push(catId);
    }

    // If target room is already full (4 cats), gently shift 1 non-priority cat to another room or garden
    const othersInTarget = Object.keys(CATS).filter(
      (id) => id !== catId && isCatUnlocked(id) && isCatPresent(id, now) && getCatRoom(id, now) === zone
    );
    if (othersInTarget.length >= MAX_CATS_PER_ROOM) {
      const candidate = [...othersInTarget].sort((a, b) => {
        const score = (id) => (isCatCafePetting(id, now) ? 1000 : 0) + (isCatFavorite(id) ? 500 : 0) + (getCatPinnedPlace(id)?.zone === zone ? 800 : 0) + ((state.cats[id]?.pinnedUntil || 0) > now ? 200 : 0);
        return score(a) - score(b);
      })[0];
      if (candidate && !isCatCafePetting(candidate, now)) {
        const counts = getRoomCatCounts(now, candidate);
        const freeOthers = CAT_ZONE_IDS.filter((oz) => oz !== zone && counts[oz] < MAX_CATS_PER_ROOM)
          .sort((a, b) => counts[a] - counts[b]);
        if (freeOthers.length > 0) {
          state.cats[candidate].room = freeOthers[0];
        } else if (state.cats[candidate].permanent) {
          state.cats[candidate].room = CAT_GARDEN_ROOM;
        }
      }
    }

    cState.room = zone;
    cState.pinnedUntil = now + 12 * 60 * 1000;
    cState.nextMoveAt = Math.max(cState.nextMoveAt || 0, now + 12 * 60 * 1000);
    if (options.cafeVisitMs) {
      cState.cafeVisitUntil = now + options.cafeVisitMs;
    }

    reconcileCatRooms(now);
    if (!options.silent) {
      SFX.pet();
      if (window.ConservatoryMusic && state.musicOn && typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      }
      showToast(`🐾 ${cat.name} прибежал${cat.female ? 'а' : ''} в «${ZONES[zone].icon} ${ZONES[zone].name}»!`);
      renderCats();
      renderZoneTabs();
      renderHud();
      if (activeDrawer === 'cats') renderDrawerContent();
      saveState();
    }
    return true;
  }

  function setCatDisplayMode(nextMode) {
    const mode = nextMode === 'custom' ? 'custom' : 'rotate';
    if (state.catDisplayMode === mode) return;
    const now = Date.now();
    state.catDisplayMode = mode;
    if (mode === 'custom') {
      ensureCustomSquadSeeded(now);
    }
    reconcileCatRooms(now);
    renderCats();
    renderZoneTabs();
    renderHud();
    if (activeDrawer === 'cats') renderDrawerContent();
    showToast(mode === 'custom'
      ? '☑️ Режим «Свой состав»: отметь котиков галочкой, остальные отдыхают в саду (бонусы идут!).'
      : '🔄 Режим «Живая ротация»: котики сами гуляют по комнатам (до 4 в комнате), любимчики ⭐ всегда на виду!');
    saveState();
  }

  function toggleFavoriteCat(catId) {
    if (!CATS[catId]) return;
    if (!Array.isArray(state.favoriteCats)) state.favoriteCats = [];
    const idx = state.favoriteCats.indexOf(catId);
    if (idx !== -1) {
      state.favoriteCats.splice(idx, 1);
      showToast(`☆ ${CATS[catId].name} снят${CATS[catId].female ? 'а' : ''} с закрепа любимчиков.`);
    } else {
      if (state.favoriteCats.length >= MAX_FAV_CATS) {
        showToast(`Можно закрепить до ${MAX_FAV_CATS} любимчиков ⭐ — сначала сними звёздочку с одного из них.`);
        return;
      }
      state.favoriteCats.push(catId);
      const cState = state.cats[catId];
      if (cState && cState.room === CAT_GARDEN_ROOM) {
        summonCatToRoom(catId, state.currentZone, { silent: true });
      }
      showToast(`⭐ ${CATS[catId].name} теперь любимчик — всегда на виду в комнатах!`);
    }
    reconcileCatRooms(Date.now());
    renderCats();
    renderZoneTabs();
    if (activeDrawer === 'cats') renderDrawerContent();
    saveState();
  }

  function toggleSquadCat(catId) {
    if (!CATS[catId]) return;
    const now = Date.now();
    if (!Array.isArray(state.activeSquadCats)) state.activeSquadCats = [];
    const idx = state.activeSquadCats.indexOf(catId);
    if (idx !== -1) {
      state.activeSquadCats.splice(idx, 1);
      const pin = getCatPinnedPlace(catId);
      if (pin) delete state.catPlacePins[pin.zone][pin.place];
      if (state.cats[catId]?.permanent && !isCatCafePetting(catId, now)) {
        state.cats[catId].room = CAT_GARDEN_ROOM;
      }
      showToast(`🌿 ${CATS[catId].name} пош${CATS[catId].female ? 'ла' : 'ёл'} отдохнуть в сад (бонусы и монетки активны!).`);
    } else {
      state.activeSquadCats.push(catId);
      summonCatToRoom(catId, state.currentZone, { silent: true });
      showToast(`☑️ ${CATS[catId].name} снова в доме — ждёт тебя в «${ZONES[getCatRoom(catId, now)].name}»!`);
    }
    reconcileCatRooms(now);
    renderCats();
    renderZoneTabs();
    renderHud();
    if (activeDrawer === 'cats') renderDrawerContent();
    saveState();
  }

  function tickCatWandering(now = Date.now()) {
    const curRoom = state.currentZone || 'greenhouse';
    const beforeInCur = new Set(
      Object.keys(CATS).filter((id) => isCatUnlocked(id) && isCatPresent(id, now) && getCatRoom(id, now) === curRoom)
    );
    let moved = reconcileCatRooms(now);
    const mode = state.catDisplayMode === 'custom' ? 'custom' : 'rotate';

    const eligibleReady = [];
    Object.keys(CATS).forEach((id) => {
      const cState = state.cats[id];
      if (!cState || !cState.permanent || !isCatUnlocked(id)) return;
      if (isCatCafePetting(id, now) || getCatPinnedPlace(id)) return;
      if (mode === 'custom' && !isCatInSquad(id)) return;
      if ((cState.pinnedUntil || 0) > now) return;

      if (!cState.nextMoveAt) {
        cState.nextMoveAt = now + CAT_ROTATE_MIN_MS + Math.random() * (CAT_ROTATE_MAX_MS - CAT_ROTATE_MIN_MS);
        return;
      }
      if (now < cState.nextMoveAt) return;
      eligibleReady.push(id);
    });

    // Pick the most overdue ready cat so early keys in CATS never starve later ones (e.g. noir)
    if (now >= catNextTripAt && eligibleReady.length > 0) {
      eligibleReady.sort((a, b) => (state.cats[a].nextMoveAt || 0) - (state.cats[b].nextMoveAt || 0));
      const id = eligibleReady[0];
      const cState = state.cats[id];
      cState.nextMoveAt = now + CAT_ROTATE_MIN_MS + Math.random() * (CAT_ROTATE_MAX_MS - CAT_ROTATE_MIN_MS);
      const curCatRoom = getCatRoom(id, now);
      if (curCatRoom !== CAT_GARDEN_ROOM) {
        let handled = false;
        // In rotation mode, if there are permanent cats resting in garden and this cat is NOT a favorite, swap one in!
        if (mode === 'rotate' && !isCatFavorite(id)) {
          const resting = Object.keys(CATS).filter(
            (oid) => oid !== id && isCatUnlocked(oid) && state.cats[oid]?.permanent && getCatRoom(oid, now) === CAT_GARDEN_ROOM
          );
          if (resting.length > 0 && Math.random() < 0.55) {
            const incoming = resting[Math.floor(Math.random() * resting.length)];
            state.cats[incoming].room = curCatRoom;
            state.cats[incoming].nextMoveAt = now + CAT_ROTATE_MIN_MS + Math.random() * (CAT_ROTATE_MAX_MS - CAT_ROTATE_MIN_MS);
            cState.room = CAT_GARDEN_ROOM;
            catNextTripAt = now + CAT_CALM_MS;
            moved = true;
            handled = true;
          }
        }
        if (!handled) {
          // Otherwise stroll into another room that has free capacity (< MAX_CATS_PER_ROOM)
          const counts = getRoomCatCounts(now, id);
          const openOthers = CAT_ZONE_IDS.filter((z) => z !== curCatRoom && counts[z] < MAX_CATS_PER_ROOM);
          if (openOthers.length > 0) {
            cState.room = openOthers[Math.floor(Math.random() * openOthers.length)];
            catNextTripAt = now + CAT_CALM_MS;
            moved = true;
          }
        }
      }
    }

    if (moved) {
      reconcileCatRooms(now);
      const afterInCur = new Set(
        Object.keys(CATS).filter((id) => isCatUnlocked(id) && isCatPresent(id, now) && getCatRoom(id, now) === curRoom)
      );
      let curRoomChanged = beforeInCur.size !== afterInCur.size;
      let enteredCurrentRoom = false;
      afterInCur.forEach((id) => {
        if (!beforeInCur.has(id)) {
          curRoomChanged = true;
          enteredCurrentRoom = true;
        }
      });
      if (curRoomChanged) renderCats();
      renderZoneTabs();
      renderHud();
      if (enteredCurrentRoom && window.ConservatoryMusic && state.musicOn && typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      }
      if (activeDrawer === 'cats') renderDrawerContent();
      saveState();
    }
  }

  function renderZoneTabs() {
    const now = Date.now();
    const countsByZone = { greenhouse: 0, ogorod: 0, kitchen: 0, cafe: 0 };
    Object.keys(CATS).forEach((id) => {
      if (isCatUnlocked(id) && isCatPresent(id, now)) {
        const z = getCatRoom(id);
        countsByZone[z] = (countsByZone[z] || 0) + 1;
      }
    });
    document.querySelectorAll('.zone-tab').forEach((tab) => {
      const z = tab.dataset.zone;
      tab.classList.toggle('active', z === state.currentZone);
      const badge = tab.querySelector(`[data-zone-paws="${z}"]`);
      if (badge) {
        const cnt = countsByZone[z] || 0;
        badge.hidden = cnt <= 0;
        badge.textContent = cnt > 1 ? `🐾${cnt}` : '🐾';
      }
    });
  }

  function renderCafeVisitorBanner() {
    const waitingSeats = (state.cafe?.seats || []).filter((s) => s && s.phase === 'ordering' && CAFE_GUESTS[s.guestId]);
    if (waitingSeats.length === 0 && state.cafe?.unseenArrival) {
      state.cafe.unseenArrival = false;
    }
    const show = Boolean(
      state.cafe?.unseenArrival &&
      state.currentZone !== 'cafe' &&
      !isShopPreviewActive() &&
      waitingSeats.length > 0
    );
    if (cafeVisitorDotEl) cafeVisitorDotEl.hidden = !show;
    if (!cafeVisitorBannerEl) return;
    cafeVisitorBannerEl.hidden = !show;
    if (!show) return;

    if (waitingSeats.length === 1) {
      const g = CAFE_GUESTS[waitingSeats[0].guestId];
      if (cafeBannerAvatarEl) {
        cafeBannerAvatarEl.innerHTML = `<img src="${g.img}" alt="${g.name}" />`;
      }
      if (cafeBannerTextEl) {
        cafeBannerTextEl.textContent = g.female
          ? `В кафешку зашла посетительница — ${g.name}!`
          : `В кафешку зашёл посетитель — ${g.name}!`;
      }
    } else {
      if (cafeBannerAvatarEl) cafeBannerAvatarEl.textContent = '🔔';
      if (cafeBannerTextEl) {
        cafeBannerTextEl.textContent = `В кафешку зашли посетители (${waitingSeats.length})!`;
      }
    }
  }

  function switchZone(zoneId) {
    if (isShopPreviewActive()) return;
    if (!ZONES[zoneId]) zoneId = 'greenhouse';
    if (zoneId !== 'study' && isStudyRunning()) {
      askLeaveStudy(zoneId);
      return;
    }
    state.currentZone = zoneId;
    if (zoneId === 'cafe' && state.cafe) {
      state.cafe.unseenArrival = false;
    }
    closePotPopover();

    const zone = ZONES[zoneId];
    if (sceneBgEl) {
      sceneBgEl.src = getEffectiveRoomBgUrl(zoneId);
      sceneBgEl.alt = zone.name;
    }

    const isGh = zoneId === 'greenhouse';
    if (decorLayerEl) decorLayerEl.hidden = false;
    if (plantersLayerEl) plantersLayerEl.hidden = !isGh;
    if (choresLayerEl) choresLayerEl.hidden = true;
    if (roomLayerEl) roomLayerEl.hidden = isGh;

    renderDecor(zoneId);
    if (isGh) {
      renderPlanters();
    } else {
      syncRoomVisitors();
      renderRoomScene(zoneId);
    }
    renderHeroAvatar(zoneId);
    renderCats(zoneId);
    renderZoneTabs();
    renderHud();
    if (window.ConservatoryMusic) {
      window.ConservatoryMusic.setGardenVolume(Number.isFinite(state.gardenVolume) ? state.gardenVolume : 0.42);
      window.ConservatoryMusic.setPianoVolume(Number.isFinite(state.pianoVolume) ? state.pianoVolume : 0.56);
      window.ConservatoryMusic.setRoom(zoneId);
    }
    renderMusicPopover();
    renderStudyPanel(true);
    if (lightPopoverEl && !lightPopoverEl.hidden) renderLightPopover();
    if (viewportEl && viewportEl.classList.contains('pan-x-enabled')) {
      syncStageRect(true);
    }
    if (isArranging()) selectLayoutItem(zoneId, null);
    if (activeDrawer === 'shop') {
      if (ZONE_IDS.includes(activeShopRoom)) activeShopRoom = zoneId;
      renderDrawerContent();
    } else if (activeDrawer === 'layout') {
      renderDrawerContent();
    }
    saveState();
  }

  function checkIngredients(ing) {
    if (!ing) return false;
    return Object.entries(ing).every(([plantId, qty]) => (state.basket[plantId] || 0) >= qty);
  }

  function getMatchingIngredients(recipe) {
    if (checkIngredients(recipe.ingredients)) return recipe.ingredients;
    if (recipe.altIngredients && checkIngredients(recipe.altIngredients)) return recipe.altIngredients;
    return null;
  }

  function formatIngredientList(ing) {
    return Object.entries(ing).map(([pid, qty]) => {
      const p = PLANTS[pid];
      const have = state.basket[pid] || 0;
      return `${p ? p.name : pid} ${have}/${qty}`;
    }).join(' + ');
  }

  function isRecipeUnlocked(recipe) {
    if (!recipe) return false;
    const okMain = recipe.ingredients && Object.keys(recipe.ingredients).every((pid) => isPlantUnlocked(pid));
    const okAlt = recipe.altIngredients && Object.keys(recipe.altIngredients).every((pid) => isPlantUnlocked(pid));
    return Boolean(okMain || okAlt);
  }

  function getUnlockedGuests() {
    return Object.values(CAFE_GUESTS).filter((g) => (state.level || 1) >= (g.minLevel || 1));
  }

  // Guests who have never been served come first more often, and nobody comes twice in a row
  function pickCafeGuest(pool) {
    const rested = pool.filter((g) => g.id !== state.cafe.lastGuestId);
    const list = rested.length > 0 ? rested : pool;
    const fresh = list.filter((g) => !state.cafe.friendship[g.id] && !(state.cafe.metGuests || []).includes(g.id));
    const from = fresh.length > 0 && Math.random() < 0.6 ? fresh : list;
    const guest = from[Math.floor(Math.random() * from.length)];
    state.cafe.lastGuestId = guest.id;
    state.cafe.metGuests = Array.from(new Set([...(state.cafe.metGuests || []), guest.id]));
    return guest;
  }

  // Tells once about guests added for levels the player has already passed
  function announceNewGuests() {
    const known = Array.isArray(state.cafe.announcedGuests)
      ? state.cafe.announcedGuests
      : Object.values(CAFE_GUESTS).filter((g) => g.minLevel <= 6).map((g) => g.id);
    const fresh = getUnlockedGuests().filter((g) => !known.includes(g.id));
    state.cafe.announcedGuests = Array.from(new Set([...known, ...getUnlockedGuests().map((g) => g.id)]));
    if (fresh.length > 0) showToast(`☕ В кафешку теперь заходят новые гости: ${fresh.map((g) => g.name).join(', ')}!`);
  }

  // ===== Timed Bouquet Crafting (25-40m synced with plants) =====
  function startCraftingBouquet(recipeId) {
    if (!requireActiveSession('сборка букета')) return;
    const r = BOUQUET_RECIPES[recipeId];
    if (!r || !isBouquetUnlocked(recipeId)) return;
    const freeIdx = (state.bouquetQueue || []).findIndex((s) => !s.recipeId);
    if (freeIdx < 0) {
      showToast('Оба места на цветочном верстаке заняты — дождись, пока соберутся текущие букеты!');
      return;
    }
    const matched = getMatchingIngredients(r);
    if (!matched) {
      showToast('Не хватает цветов в корзинке — вырасти их в Оранжерее!');
      return;
    }
    Object.entries(matched).forEach(([pid, qty]) => { state.basket[pid] -= qty; });
    state.bouquetQueue[freeIdx] = { recipeId, progress: 0.01 };
    SFX.plant();
    const min = Math.round((r.craftSec || 1800) / 60);
    spawnFx(66, 56, `💐 Ставим собирать: ${r.name} (${min}м)`);
    showToast(`💐 Букет «${r.name}» собирается на стойке (~${min} мин, синхронно с оранжереей)!`);
    renderHud();
    renderRoomScene();
    if (activeDrawer) renderDrawerContent();
    saveState();
    checkAutoSleepSession();
  }

  function collectBouquetSlot(slotIdx) {
    const slot = state.bouquetQueue?.[slotIdx];
    if (!slot || !slot.recipeId || slot.progress < 1) return;
    if (slot.wilted) {
      const r = BOUQUET_RECIPES[slot.recipeId];
      state.bouquetQueue[slotIdx] = { recipeId: null, progress: 0, readyAt: 0, wilted: false };
      SFX.plant();
      showToast(`🥀 Осыпавшийся букет «${r?.name || 'букет'}» убран со стойки (0 🪙).`);
      renderHud();
      renderRoomScene();
      if (activeDrawer) renderDrawerContent();
      saveState();
      return;
    }
    if (!requireActiveSession('забрать готовый букет')) return;
    const r = BOUQUET_RECIPES[slot.recipeId];
    state.bouquets[slot.recipeId] = (state.bouquets[slot.recipeId] || 0) + 1;
    state.bouquetQueue[slotIdx] = { recipeId: null, progress: 0, readyAt: 0, wilted: false };
    addXp(r.xp);
    SFX.harvest();
    spawnFx(66, 56, `✨ Готов: ${r.name} (+${r.xp} XP)`);
    showToast(`💐 Букет «${r.name}» готов! Покупатели у стойки уже смотрят на него!`);
    syncRoomVisitors();
    renderHud();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  // ===== Interactive Kitchen Cooking Field ("Поле готовки") + Timed Stove Simmering =====
  let cookingCtx = null;

  function closeCookingField() {
    if (cookingCtx?.rafId) {
      cancelAnimationFrame(cookingCtx.rafId);
    }
    cookingCtx = null;
    if (cookingModalEl) cookingModalEl.hidden = true;
  }

  function isSlotStirReady(slot, now = Date.now()) {
    return Boolean(slot && slot.recipeId && slot.progress < 1 && now - (slot.lastStirAt || 0) >= STIR_COOLDOWN_MS);
  }

  function commitCookingDish(recipeId, { perfect = false, startProgress = 0.1 } = {}) {
    if (!requireActiveSession('приготовить блюдо')) return false;
    const r = KITCHEN_RECIPES[recipeId];
    if (!r || !isDishUnlocked(recipeId)) return false;
    const stId = r.station || 'oven';
    const freeEntry = getFreeKitchenStationSlot(stId);
    const slot = freeEntry?.slot;
    if (!slot) {
      const cap = getStationCapacity(stId);
      showToast(`${STOVE_STATIONS[stId]?.emoji || '🍲'} ${STOVE_STATIONS[stId]?.name || 'Эта зона плиты'} занята (${cap}/${cap})! Можно докупить ещё слот в «✨ Улучшения».`);
      return false;
    }
    const matched = getMatchingIngredients(r);
    if (!matched) {
      showToast('Не хватает урожая в корзинке — вырасти его в Оранжерее!');
      return false;
    }
    Object.entries(matched).forEach(([pid, qty]) => { state.basket[pid] -= qty; });
    slot.recipeId = recipeId;
    slot.progress = Math.min(0.95, Math.max(0.05, startProgress));
    slot.lastStirAt = Date.now();
    slot.perfect = Boolean(perfect);
    slot.readyAt = 0;
    slot.spoiled = false;
    SFX.plant();
    const speed = getGrowthSpeedMultiplier();
    const remMin = Math.max(1, Math.round(((1 - slot.progress) * getEffectiveCookSec(r)) / (60 * speed)));
    const st = STOVE_STATIONS[stId];
    spawnFx(parseFloat(st.left), parseFloat(st.top), `${perfect ? '✨ Шеф!' : st.emoji} ${r.name} (~${remMin}м)`);
    showToast(
      perfect
        ? `✨ Идеальный жар! «${r.name}» уже в ${st.name.toLowerCase()} (~${remMin} мин, +20% XP и +12 🪙 за мастерство)!`
        : `${st.emoji} «${r.name}» томится (${st.name.toLowerCase()}, ~${remMin} мин). Заходи помешать каждые 3 мин!`
    );
    renderHud();
    renderRoomScene();
    if (activeDrawer) renderDrawerContent();
    saveState();
    checkAutoSleepSession();
    return true;
  }

  function applyQuickStir(station, queueIdx = null) {
    if (!requireActiveSession('помешать блюдо')) return;
    let slot = Number.isInteger(queueIdx) ? state.kitchenQueue?.[queueIdx] : null;
    if (!slot || !slot.recipeId || slot.progress >= 1) {
      const found = getKitchenStationSlots(station).find((x) => x.slot.recipeId && x.slot.progress < 1 && isSlotStirReady(x.slot));
      slot = found?.slot || getKitchenStationSlot(station);
    }
    if (!slot || !slot.recipeId || slot.progress >= 1) return;
    const r = KITCHEN_RECIPES[slot.recipeId];
    const st = STOVE_STATIONS[slot.station || station];
    slot.progress = Math.min(1, slot.progress + 0.1);
    slot.lastStirAt = Date.now();
    if (slot.progress >= 1 && !slot.readyAt) slot.readyAt = Date.now();
    SFX.water();
    spawnFx(parseFloat(st.left), parseFloat(st.top) - 4, slot.progress >= 1 ? '✨ Готово!' : '🥄 +10% готовности!');
    showToast(
      slot.progress >= 1
        ? `✨ После помешивания «${r?.name || 'блюдо'}» полностью готово! Нажми, чтобы забрать.`
        : `🥄 Помешала «${r?.name || 'блюдо'}» — стало ещё ароматнее (+10% к готовности)!`
    );
    renderHud();
    renderRoomScene();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function startCookingDish(recipeId) {
    const r = KITCHEN_RECIPES[recipeId];
    if (!r || !isDishUnlocked(recipeId)) return;
    const stId = r.station || 'oven';
    const freeEntry = getFreeKitchenStationSlot(stId);
    if (!freeEntry) {
      const cap = getStationCapacity(stId);
      showToast(`${STOVE_STATIONS[stId].emoji} ${STOVE_STATIONS[stId].name} занята (${cap}/${cap}) — дождись готовности или докупи ещё слот!`);
      return;
    }
    if (!getMatchingIngredients(r)) {
      showToast('Не хватает урожая в корзинке — вырасти его в Оранжерее!');
      return;
    }
    if (!requireActiveSession('приготовить блюдо')) return;
    if (activeDrawer) closeDrawer();
    openCookingField({ station: stId, recipeId, mode: 'cook' });
  }

  function spawnCookBoardSpark(boardEl, xPct, yPct, text) {
    if (!boardEl) return;
    const el = document.createElement('span');
    el.className = 'cook-spark-fx';
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    el.textContent = text;
    boardEl.appendChild(el);
    setTimeout(() => el.remove(), 880);
  }

  function openCookingField({ station = 'kettle', recipeId = null, mode = 'pick', slotIdx = null } = {}) {
    if (!cookingModalEl || !cookingModalBodyEl) return;
    if (cookingCtx?.rafId) cancelAnimationFrame(cookingCtx.rafId);

    const st = STOVE_STATIONS[station] || STOVE_STATIONS.kettle;
    cookingCtx = {
      station: st.id,
      recipeId,
      slotIdx: Number.isInteger(slotIdx) ? slotIdx : null,
      mode,
      step: 1,
      itemsToDrop: [],
      dropped: [],
      stirProgress: 0,
      lastAngle: null,
      swirlDeg: 0,
      heatPos: 15,
      heatDir: 1,
      heatDone: false,
      rafId: null
    };

    if (mode === 'cook' && recipeId) {
      const r = KITCHEN_RECIPES[recipeId];
      const matched = r ? getMatchingIngredients(r) : null;
      if (!r || !matched) {
        cookingCtx.mode = 'pick';
      } else {
        const list = [];
        Object.entries(matched).forEach(([pid, qty]) => {
          for (let i = 0; i < qty; i += 1) {
            list.push({ id: `${pid}_${i}`, pid, added: false });
          }
        });
        cookingCtx.itemsToDrop = list;
      }
    }

    cookingModalEl.hidden = false;
    renderCookingField();
  }

  function renderCookingField() {
    if (!cookingCtx || !cookingModalBodyEl) return;
    if (cookingCtx.rafId) {
      cancelAnimationFrame(cookingCtx.rafId);
      cookingCtx.rafId = null;
    }
    const st = STOVE_STATIONS[cookingCtx.station] || STOVE_STATIONS.kettle;
    const stationSlots = getKitchenStationSlots(st.id);
    const cap = stationSlots.length;
    const busySlots = stationSlots.filter((x) => x.slot.recipeId);
    const freeCount = cap - busySlots.length;
    const speed = getGrowthSpeedMultiplier();
    cookingStationBadgeEl.textContent = cap > 1 ? `${st.emoji} ${st.name} (${busySlots.length}/${cap})` : `${st.emoji} ${st.name}`;
    cookingModalBodyEl.innerHTML = '';

    // MODE 1: Station Picker ("Выбери блюдо на этой конфорке")
    if (cookingCtx.mode === 'pick') {
      cookingModalTitleEl.textContent = cap > 1 ? `Плита · ${st.name} (${freeCount} своб. из ${cap})` : `Плита · ${st.name}`;
      const tabs = document.createElement('div');
      tabs.className = 'cook-station-tabs';
      STOVE_ORDER.forEach((sid) => {
        const info = STOVE_STATIONS[sid];
        const sList = getKitchenStationSlots(sid);
        const sBusy = sList.filter((x) => x.slot.recipeId);
        const sReady = sBusy.filter((x) => x.slot.progress >= 1).length;
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = `cook-station-tab${sid === st.id ? ' active' : ''}`;
        let statusTxt = 'свободно';
        if (sList.length > 1) {
          statusTxt = sReady > 0 ? `готово ${sReady} ✨ (${sBusy.length}/${sList.length})` : `${sBusy.length}/${sList.length} занято`;
        } else if (sBusy.length > 0) {
          statusTxt = sReady > 0 ? 'готово ✨' : 'готовится 🔥';
        }
        tab.textContent = `${info.emoji} ${info.name} · ${statusTxt}`;
        tab.addEventListener('click', () => openCookingField({ station: sid, mode: 'pick' }));
        tabs.appendChild(tab);
      });
      cookingModalBodyEl.appendChild(tabs);

      // Show live card for EVERY currently busy slot on this station
      busySlots.forEach(({ slot, queueIdx, slotNum }) => {
        const activeR = KITCHEN_RECIPES[slot.recipeId];
        if (!activeR) return;
        const done = slot.progress >= 1;
        const spoiled = Boolean(done && slot.spoiled);
        const canStir = isSlotStirReady(slot);
        const rem = Math.ceil(((1 - slot.progress) * getEffectiveCookSec(activeR)) / speed);
        const pct = Math.round(slot.progress * 100);
        const slotTag = cap > 1 ? ` #${slotNum}` : '';
        const busyCard = document.createElement('div');
        busyCard.className = `item-card${done ? ' equipped-card' : ''}`;
        busyCard.innerHTML = `
          <div class="item-thumb"><img src="${activeR.img}" alt="${activeR.name}" /></div>
          <div class="item-meta">
            <div class="item-title">${activeR.name}${slotTag} <span class="tag-chip ${done ? 'veg' : ''}">${spoiled ? '💨 Подгорело' : (done ? 'Готово ✨' : `${pct}% · ${formatGrowTime(rem)}`)}</span></div>
            <div class="item-desc">${spoiled ? 'Блюдо подгорело за 24ч — убери, чтобы освободить слот.' : (done ? 'Аромат стоит на всю кухню — можно снимать с плиты!' : (canStir ? 'Можно помешать и проверить жар (+10% к готовности)!' : 'Спокойно томится на плите — следующее помешивание скоро откроется.'))}</div>
            <div class="item-actions">
              ${done ? `<button type="button" class="btn-soft small chest-open-btn" data-act="collect">${spoiled ? '💨 Убрать' : '🍽 Забрать блюдо'}</button>` : ''}
              ${!done && canStir ? '<button type="button" class="btn-soft small chest-open-btn" data-act="stir">🥄 Помешать сейчас (+10%)</button>' : ''}
            </div>
          </div>
        `;
        const colBtn = busyCard.querySelector('[data-act="collect"]');
        if (colBtn) {
          colBtn.addEventListener('click', () => {
            collectKitchenSlot(queueIdx);
            if (cap > 1) renderCookingField();
            else closeCookingField();
          });
        }
        const stirBtn = busyCard.querySelector('[data-act="stir"]');
        if (stirBtn) {
          stirBtn.addEventListener('click', () => {
            if (!requireActiveSession('помешать блюдо')) return;
            openCookingField({ station: st.id, recipeId: slot.recipeId, mode: 'stir', slotIdx: queueIdx });
          });
        }
        cookingModalBodyEl.appendChild(busyCard);
      });

      const recipesForStation = Object.values(KITCHEN_RECIPES).filter((r) => (r.station || 'oven') === st.id);
      const visible = recipesForStation.filter((r) => isDishUnlocked(r.id));
      const cookableOnStation = visible.filter((r) => Boolean(getMatchingIngredients(r)));
      const filterCanNow = state.cookFilterCanNow !== false;
      const dodIdToday = getTodayDishOfDayId();

      // v152: «✅ Можно приготовить сейчас» Filter Bar (ON by default, remembers user toggle!)
      const filterBar = document.createElement('div');
      filterBar.className = 'cook-filter-bar';
      filterBar.innerHTML = `
        <label class="cook-filter-toggle">
          <input type="checkbox" id="cookCanNowToggle" ${filterCanNow ? 'checked' : ''} />
          <span>✅ Можно приготовить сейчас</span>
        </label>
        <span class="cook-filter-count">доступно ${cookableOnStation.length} из ${visible.length}</span>
      `;
      filterBar.querySelector('#cookCanNowToggle').addEventListener('change', (e) => {
        state.cookFilterCanNow = Boolean(e.target.checked);
        saveState();
        renderCookingField();
      });
      cookingModalBodyEl.appendChild(filterBar);

      const listToShow = filterCanNow ? cookableOnStation : visible;
      const grid = document.createElement('div');
      grid.className = 'cook-recipe-grid';

      if (visible.length === 0) {
        const emptyNote = document.createElement('p');
        emptyNote.className = 'drawer-intro';
        emptyNote.textContent = `Рецепты для «${st.name}» откроются из сундуков, когда вырастут нужные плоды. Пока можно переключиться на другую вкладку плиты сверху!`;
        grid.appendChild(emptyNote);
      } else if (listToShow.length === 0 && filterCanNow) {
        const otherHints = STOVE_ORDER
          .filter((sid) => sid !== st.id)
          .map((sid) => {
            const cnt = Object.values(KITCHEN_RECIPES).filter((r) => (r.station || 'oven') === sid && isDishUnlocked(r.id) && Boolean(getMatchingIngredients(r))).length;
            return cnt > 0 ? `${STOVE_STATIONS[sid].emoji} ${STOVE_STATIONS[sid].name} (${cnt})` : null;
          })
          .filter(Boolean);
        const emptyBox = document.createElement('div');
        emptyBox.className = 'cook-empty-filter-box';
        emptyBox.innerHTML = `
          <p>Для «${st.name}» пока не хватает урожая в корзинке.</p>
          ${otherHints.length > 0 ? `<p>Зато сейчас можно приготовить на: <strong>${otherHints.join(' · ')}</strong></p>` : ''}
          <button type="button" class="btn-soft small" id="cookShowAllBtn">Показать все рецепты (${visible.length})</button>
        `;
        emptyBox.querySelector('#cookShowAllBtn').addEventListener('click', () => {
          state.cookFilterCanNow = false;
          saveState();
          renderCookingField();
        });
        grid.appendChild(emptyBox);
      } else {
        listToShow.forEach((r) => {
          const haveDish = state.dishes[r.id] || 0;
          const haveMp = getMasterpieceCount(r.id);
          const mastery = getRecipeMastery(r.id);
          const isDod = !r.forCats && r.id === dodIdToday;
          const cookingNow = (state.kitchenQueue || []).filter((s) => s && s.recipeId === r.id).length;
          const stockLabel = cookingNow > 0
            ? `🧺 В корзинке: ${haveDish} шт. (+${cookingNow} на плите)`
            : `🧺 В корзинке: ${haveDish} шт.`;
          const canCook = freeCount > 0 && Boolean(getMatchingIngredients(r));
          const effMin = Math.round(getEffectiveCookSec(r) / 60);
          const ingText = formatIngredientList(r.ingredients) + (r.altIngredients && Object.keys(r.altIngredients).every((pid) => isPlantUnlocked(pid)) ? ` ИЛИ ${formatIngredientList(r.altIngredients)}` : '');
          const masteryBadge = mastery.stars > 0
            ? `<span class="mastery-chip" title="Мастерство: +${Math.round((mastery.coinMult - 1) * 100)}% 🪙${mastery.nextAt ? ` · приготовлено ${mastery.count}, следующая ★ на ${mastery.nextAt}` : ' · Максимум!'}">Мастерство ${mastery.starsText}${mastery.nextAt ? ` ${mastery.count}/${mastery.nextAt}` : ''}</span>`
            : `<span class="tag-chip" title="Приготовь блюдо 20 раз, и получишь ★: +8% монет">Мастерство ${mastery.count}/20</span>`;
          const card = document.createElement('div');
          card.className = `item-card${r.forCats ? ' rare-card' : ''}`;
          card.innerHTML = `
            <div class="item-thumb"><img src="${r.img}" alt="${r.name}" /></div>
            <div class="item-meta">
              <div class="item-title">
                <span>${r.name}</span>
                ${masteryBadge}
                ${isDod ? '<span class="dod-chip">📌 Блюдо дня +20%</span>' : ''}
                ${haveMp > 0 ? `<span class="masterpiece-chip">🌟 шедевров: ${haveMp}</span>` : ''}
                <span class="tag-chip ${r.forCats ? '' : 'veg'}">${r.forCats ? 'Для котов 🐱' : `⏱ ${effMin}м`}</span>
                <span class="tag-chip dish-stock-chip${haveDish > 0 ? ' has-stock' : ''}">${stockLabel}</span>
              </div>
              <div class="item-desc"><strong>Нужно:</strong> ${ingText}</div>
              <div class="item-actions">
                <button type="button" class="btn-soft small ${canCook ? 'chest-open-btn' : ''}" data-act="start" ${canCook ? '' : 'disabled'}>
                  ${freeCount === 0 ? `${st.name} занята (${cap}/${cap})` : (getMatchingIngredients(r) ? '👩‍🍳 Открыть поле готовки' : 'Не хватает урожая')}
                </button>
              </div>
            </div>
          `;
          card.querySelector('[data-act="start"]').addEventListener('click', () => {
            if (!requireActiveSession('приготовить блюдо')) return;
            openCookingField({ station: st.id, recipeId: r.id, mode: 'cook' });
          });
          grid.appendChild(card);
        });
      }
      cookingModalBodyEl.appendChild(grid);
      return;
    }

    const r = KITCHEN_RECIPES[cookingCtx.recipeId];
    if (!r) { closeCookingField(); return; }

    // MODE 2: Quick Interactive Stir while already cooking on the stove
    if (cookingCtx.mode === 'stir') {
      cookingModalTitleEl.textContent = `Помешать: ${r.name}`;
      const board = document.createElement('div');
      board.className = 'cook-board';
      const ringCircumference = 2 * Math.PI * 98;
      board.innerHTML = `
        <p class="cook-instruction">${st.toolEmoji} ${st.verb} — ускорь готовку на +10%!</p>
        <p class="cook-sub-hint">${st.stirHint}</p>
        <div class="cook-vessel-stage stir-active" id="cookVesselStage">
          <svg class="cook-progress-ring" viewBox="0 0 214 214">
            <circle class="cook-ring-bg" cx="107" cy="107" r="98"></circle>
            <circle class="cook-ring-fill" id="cookRingFill" cx="107" cy="107" r="98" stroke-dasharray="${ringCircumference}" stroke-dashoffset="${ringCircumference}"></circle>
          </svg>
          <div class="cook-vessel vessel-${st.id}" id="cookVessel">
            <div class="cook-liquid" style="--cook-liquid-color:${r.liquidColor}">
              <div class="cook-swirl-lines" id="cookSwirlLines"></div>
            </div>
            <div class="cook-spoon" id="cookSpoon">${st.toolEmoji}</div>
          </div>
        </div>
        <button type="button" class="btn-soft small chest-open-btn" id="cookTapStirBtn">${st.toolEmoji} Помешать (0%)</button>
      `;
      cookingModalBodyEl.appendChild(board);
      const targetSlotIdx = cookingCtx.slotIdx;
      attachStirHandlers(board, ringCircumference, () => {
        applyQuickStir(st.id, targetSlotIdx);
        setTimeout(() => closeCookingField(), 420);
      }, 1.65);
      return;
    }

    // MODE 3: Full 3-Step Interactive Cooking Minigame ("Поле готовки")
    cookingModalTitleEl.textContent = `Готовим: ${r.name}`;
    const stepBar = document.createElement('div');
    stepBar.className = 'cook-step-bar';
    const stepsMeta = [
      { n: 1, label: '1. Ингредиенты' },
      { n: 2, label: `2. ${st.verb}` },
      { n: 3, label: '3. Поймай жар' }
    ];
    stepsMeta.forEach((sm) => {
      const p = document.createElement('div');
      p.className = `cook-step-pill${cookingCtx.step === sm.n ? ' active' : ''}${cookingCtx.step > sm.n ? ' done' : ''}`;
      p.textContent = cookingCtx.step > sm.n ? `✓ ${sm.label}` : sm.label;
      stepBar.appendChild(p);
    });
    cookingModalBodyEl.appendChild(stepBar);

    const board = document.createElement('div');
    board.className = 'cook-board';
    const ringCircumference = 2 * Math.PI * 98;
    const droppedHtml = cookingCtx.dropped.map((pid) => {
      const plant = PLANTS[pid];
      return plant ? `<img src="${plant.img}" alt="${plant.name}" draggable="false" />` : '';
    }).join('');

    if (cookingCtx.step === 1) {
      const remainingCount = cookingCtx.itemsToDrop.filter((it) => !it.added).length;
      const donePct = cookingCtx.itemsToDrop.length > 0 ? (cookingCtx.dropped.length / cookingCtx.itemsToDrop.length) : 1;
      board.innerHTML = `
        <p class="cook-instruction">🥣 Нажми на ингредиенты, чтобы закинуть их в ${st.id === 'kettle' ? 'чайничек' : (st.id === 'pot' ? 'кастрюльку' : 'миску')} (осталось: ${remainingCount})</p>
        <div class="cook-vessel-stage">
          <svg class="cook-progress-ring" viewBox="0 0 214 214">
            <circle class="cook-ring-bg" cx="107" cy="107" r="98"></circle>
            <circle class="cook-ring-fill" cx="107" cy="107" r="98" stroke-dasharray="${ringCircumference}" stroke-dashoffset="${ringCircumference * (1 - donePct)}"></circle>
          </svg>
          <div class="cook-vessel vessel-${st.id}" id="cookVessel">
            <div class="cook-liquid" style="--cook-liquid-color:${cookingCtx.dropped.length > 0 ? r.liquidColor : 'radial-gradient(circle at 38% 34%, #fff8eb, #e8d4b8)'}">
              <div class="cook-dropped-items">${droppedHtml}</div>
            </div>
          </div>
        </div>
        <div class="cook-ingredients-tray" id="cookIngTray"></div>
      `;
      const tray = board.querySelector('#cookIngTray');
      cookingCtx.itemsToDrop.forEach((it) => {
        const plant = PLANTS[it.pid];
        if (!plant) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cook-ing-chip${it.added ? ' added' : ''}`;
        btn.disabled = it.added;
        btn.innerHTML = `<img src="${plant.img}" alt="${plant.name}" draggable="false" /><span>${it.added ? 'Добавлено ✓' : `+ ${plant.name}`}</span>`;
        btn.addEventListener('click', () => {
          if (it.added || !cookingCtx) return;
          it.added = true;
          cookingCtx.dropped.push(it.pid);
          SFX.water();
          spawnCookBoardSpark(board, 50 + (Math.random() - 0.5) * 20, 44, '✨');
          if (cookingCtx.itemsToDrop.every((x) => x.added)) {
            cookingCtx.step = 2;
            cookingCtx.stirProgress = 0;
            cookingCtx.lastAngle = null;
            setTimeout(() => renderCookingField(), 320);
          } else {
            renderCookingField();
          }
        });
        tray.appendChild(btn);
      });
      cookingModalBodyEl.appendChild(board);
      return;
    }

    if (cookingCtx.step === 2) {
      board.innerHTML = `
        <p class="cook-instruction">${st.toolEmoji} ${st.verb} до 100%!</p>
        <p class="cook-sub-hint">${st.stirHint}</p>
        <div class="cook-vessel-stage stir-active" id="cookVesselStage">
          <svg class="cook-progress-ring" viewBox="0 0 214 214">
            <circle class="cook-ring-bg" cx="107" cy="107" r="98"></circle>
            <circle class="cook-ring-fill" id="cookRingFill" cx="107" cy="107" r="98" stroke-dasharray="${ringCircumference}" stroke-dashoffset="${ringCircumference}"></circle>
          </svg>
          <div class="cook-vessel vessel-${st.id}" id="cookVessel">
            <div class="cook-liquid" style="--cook-liquid-color:${r.liquidColor}">
              <div class="cook-swirl-lines" id="cookSwirlLines"></div>
              <div class="cook-dropped-items" style="opacity:0.55">${droppedHtml}</div>
            </div>
            <div class="cook-spoon" id="cookSpoon">${st.toolEmoji}</div>
          </div>
        </div>
        <button type="button" class="btn-soft small chest-open-btn" id="cookTapStirBtn">${st.toolEmoji} Помешать (0%)</button>
      `;
      cookingModalBodyEl.appendChild(board);
      attachStirHandlers(board, ringCircumference, () => {
        if (!cookingCtx) return;
        cookingCtx.step = 3;
        cookingCtx.heatPos = 18;
        cookingCtx.heatDir = 1;
        cookingCtx.heatDone = false;
        setTimeout(() => renderCookingField(), 360);
      }, 1.0);
      return;
    }

    // STEP 3: Catch the Golden Heat!
    board.innerHTML = `
      <p class="cook-instruction">🔥 Поймай «Идеальный жар» для бонуса шеф-повара!</p>
      <p class="cook-sub-hint">Золотая зона даёт +18% стартовой готовности, +20% XP и +12 🪙 сверху.</p>
      <div class="cook-vessel-stage" style="height:178px">
        <div class="cook-vessel vessel-${st.id}" id="cookVessel">
          <div class="cook-liquid" style="--cook-liquid-color:${r.liquidColor}">
            <img src="${r.img}" alt="${r.name}" style="width:86px;height:86px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(84,52,28,0.22))" draggable="false" />
          </div>
        </div>
      </div>
      <div class="cook-heat-wrap">
        <div class="cook-heat-bar" id="cookHeatBar">
          <div class="cook-heat-sweet">Жар</div>
          <div class="cook-heat-needle" id="cookHeatNeedle" style="left:18%"></div>
        </div>
        <button type="button" class="btn-primary" id="cookLockHeatBtn">🔥 Поставить на плиту!</button>
      </div>
    `;
    cookingModalBodyEl.appendChild(board);

    const needleEl = board.querySelector('#cookHeatNeedle');
    const heatBarEl = board.querySelector('#cookHeatBar');
    const lockBtn = board.querySelector('#cookLockHeatBtn');
    let lastTs = performance.now();

    function animateHeat(ts) {
      if (!cookingCtx || cookingCtx.step !== 3 || cookingCtx.heatDone) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      cookingCtx.heatPos += cookingCtx.heatDir * dt * 88;
      if (cookingCtx.heatPos >= 94) { cookingCtx.heatPos = 94; cookingCtx.heatDir = -1; }
      if (cookingCtx.heatPos <= 6) { cookingCtx.heatPos = 6; cookingCtx.heatDir = 1; }
      if (needleEl) needleEl.style.left = `${cookingCtx.heatPos}%`;
      cookingCtx.rafId = requestAnimationFrame(animateHeat);
    }
    cookingCtx.rafId = requestAnimationFrame(animateHeat);

    function finishHeat() {
      if (!cookingCtx || cookingCtx.heatDone) return;
      cookingCtx.heatDone = true;
      if (cookingCtx.rafId) cancelAnimationFrame(cookingCtx.rafId);
      const perfect = cookingCtx.heatPos >= 37 && cookingCtx.heatPos <= 63;
      if (lockBtn) {
        lockBtn.disabled = true;
        lockBtn.textContent = perfect ? '✨ Шедевр от шефа! Ставим на плиту…' : '💛 Вкусно и уютно! Ставим на плиту…';
      }
      spawnCookBoardSpark(board, 50, 42, perfect ? '✨ Шеф!' : '🔥 Готовится!');
      const ok = commitCookingDish(r.id, { perfect, startProgress: perfect ? 0.18 : 0.10 });
      setTimeout(() => closeCookingField(), ok ? 680 : 200);
    }

    if (heatBarEl) heatBarEl.addEventListener('click', finishHeat);
    if (lockBtn) lockBtn.addEventListener('click', finishHeat);
  }

  function attachStirHandlers(board, ringCircumference, onComplete, speedFactor = 1.0) {
    const stage = board.querySelector('#cookVesselStage');
    const ring = board.querySelector('#cookRingFill');
    const spoon = board.querySelector('#cookSpoon');
    const swirl = board.querySelector('#cookSwirlLines');
    const vessel = board.querySelector('#cookVessel');
    const tapBtn = board.querySelector('#cookTapStirBtn');
    let completed = false;
    let pointerDown = false;
    let lastSoundAt = 0;

    function addStir(amount, angleRad = null) {
      if (completed || !cookingCtx) return;
      cookingCtx.stirProgress = Math.min(100, cookingCtx.stirProgress + amount * speedFactor);
      cookingCtx.swirlDeg += amount * 5.2;
      if (ring) {
        ring.style.strokeDashoffset = String(ringCircumference * (1 - cookingCtx.stirProgress / 100));
      }
      if (swirl) {
        swirl.style.transform = `rotate(${cookingCtx.swirlDeg}deg)`;
      }
      if (spoon) {
        const ang = angleRad !== null ? angleRad : (cookingCtx.swirlDeg * Math.PI) / 180;
        const rx = Math.cos(ang) * 34;
        const ry = Math.sin(ang) * 34;
        spoon.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) rotate(${(cookingCtx.swirlDeg * 0.4).toFixed(1)}deg)`;
      }
      if (tapBtn) {
        tapBtn.textContent = `${STOVE_STATIONS[cookingCtx.station]?.toolEmoji || '🥄'} Помешать (${Math.round(cookingCtx.stirProgress)}%)`;
      }
      const now = Date.now();
      if (now - lastSoundAt > 260) {
        lastSoundAt = now;
        SFX.water();
        spawnCookBoardSpark(board, 50 + (Math.random() - 0.5) * 26, 46 + (Math.random() - 0.5) * 16, '🫧');
      }
      if (cookingCtx.stirProgress >= 100) {
        completed = true;
        SFX.harvest();
        spawnCookBoardSpark(board, 50, 40, '✨ Ароматно!');
        if (vessel) vessel.classList.add('splash-pop');
        onComplete();
      }
    }

    function handleMove(clientX, clientY) {
      if (completed || !stage || !cookingCtx) return;
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      if (Math.hypot(dx, dy) < 12) return;
      const ang = Math.atan2(dy, dx);
      if (cookingCtx.lastAngle !== null) {
        let delta = Math.abs(ang - cookingCtx.lastAngle);
        if (delta > Math.PI) delta = 2 * Math.PI - delta;
        if (delta > 0.04 && delta < 1.4) {
          addStir(delta * 8.5, ang);
        }
      }
      cookingCtx.lastAngle = ang;
    }

    if (stage) {
      stage.addEventListener('pointerdown', (e) => {
        pointerDown = true;
        if (cookingCtx) cookingCtx.lastAngle = null;
        handleMove(e.clientX, e.clientY);
        addStir(7.5);
      });
      stage.addEventListener('pointermove', (e) => {
        if (!pointerDown && e.pointerType === 'touch') return;
        handleMove(e.clientX, e.clientY);
      });
      window.addEventListener('pointerup', () => { pointerDown = false; }, { passive: true });
    }
    if (tapBtn) {
      tapBtn.addEventListener('click', () => addStir(14));
    }
  }

  function collectKitchenSlot(stationOrIdx) {
    ensureKitchenQueueSynced();
    const slot = typeof stationOrIdx === 'string'
      ? (getKitchenStationSlots(stationOrIdx).find((x) => x.slot.recipeId && x.slot.progress >= 1)?.slot || getKitchenStationSlot(stationOrIdx))
      : state.kitchenQueue?.[stationOrIdx];
    if (!slot || !slot.recipeId || slot.progress < 1) return;
    if (slot.spoiled) {
      const r = KITCHEN_RECIPES[slot.recipeId];
      slot.recipeId = null;
      slot.progress = 0;
      slot.lastStirAt = 0;
      slot.perfect = false;
      slot.readyAt = 0;
      slot.spoiled = false;
      SFX.plant();
      showToast(`💨 Подгоревшее блюдо «${r?.name || 'блюдо'}» убрано с плиты (0 🪙).`);
      renderHud();
      renderRoomScene();
      if (activeDrawer) renderDrawerContent();
      saveState();
      return;
    }
    if (!requireActiveSession('забрать блюдо с плиты')) return;
    const r = KITCHEN_RECIPES[slot.recipeId];
    const wasPerfect = Boolean(slot.perfect);
    const st = STOVE_STATIONS[slot.station || r?.station || 'oven'];
    state.dishes[slot.recipeId] = (state.dishes[slot.recipeId] || 0) + 1;
    const cookStats = ensureStateStats();
    cookStats.totalCooked = (cookStats.totalCooked || 0) + 1;
    if (wasPerfect) cookStats.perfectDishes = (cookStats.perfectDishes || 0) + 1;

    // v152: Recipe Mastery (★ / ★★ / ★★★) + Masterpiece ★ Dish roll (no duplicate inventory cards!)
    if (!state.recipeMastery || typeof state.recipeMastery !== 'object') state.recipeMastery = {};
    const prevMastery = getRecipeMastery(slot.recipeId);
    state.recipeMastery[slot.recipeId] = (state.recipeMastery[slot.recipeId] || 0) + 1;
    const nextMastery = getRecipeMastery(slot.recipeId);
    const leveledMastery = nextMastery.stars > prevMastery.stars;

    const todayTheme = getTodayCafeTheme();
    const mpChance = !r.forCats ? 0.03 : 0;
    const isMasterpiece = !r.forCats && Math.random() < mpChance;
    if (isMasterpiece) {
      if (!state.masterpieceDishes || typeof state.masterpieceDishes !== 'object') state.masterpieceDishes = {};
      state.masterpieceDishes[slot.recipeId] = (state.masterpieceDishes[slot.recipeId] || 0) + 1;
      cookStats.masterpieceDishes = (cookStats.masterpieceDishes || 0) + 1;
    }
    advanceWeeklyGoal('wk_cook', 1);
    advanceDailyTask('cook');

    slot.recipeId = null;
    slot.progress = 0;
    slot.lastStirAt = 0;
    slot.perfect = false;
    slot.readyAt = 0;
    slot.spoiled = false;
    const bonusXp = wasPerfect ? Math.round(r.xp * 1.2) : r.xp;
    addXp(bonusXp);
    if (wasPerfect) {
      state.coins += 12;
      addEarnedCoinsStat(12);
    }
    if (isMasterpiece) SFX.sunburst(); else SFX.harvest();
    const mpTag = isMasterpiece ? '🌟 Шедевр ★! ' : '';
    const mastTag = leveledMastery ? ` · Мастерство ${nextMastery.starsText}!` : '';
    spawnFx(parseFloat(st.left), parseFloat(st.top), `${mpTag}✨ ${r.name} (+${bonusXp} XP${wasPerfect ? ', +12 🪙' : ''})`);
    showToast(
      r.forCats
        ? `🐱 Готово «${r.name}»${wasPerfect ? ' (идеальный жар · +12 🪙!)' : ''}${mastTag}! Открой «📖 Альбом → Коты» (+18 ♥ доверия)!`
        : `${isMasterpiece ? '🌟 Получилось блюдо-шедевр ★' : '🍲 Готово'} «${r.name}»${isMasterpiece ? ' (×1.5 монет при подаче гостю!)' : ''}${wasPerfect ? ' · идеальный жар +12 🪙' : ''}${mastTag}!`
    );
    syncRoomVisitors();
    renderHud();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function getCafeTipMultiplier() {
    return 1 + getRoomStyleBonus('cafe');
  }

  function getOrderItemInfo(kind, id) {
    if (kind === 'bouquet') {
      const b = BOUQUET_RECIPES[id];
      return b ? { name: b.name, img: b.img, baseCoins: Math.round(b.sellCoins * (1 + getRoomStyleBonus('bouquets'))), xp: Math.round(b.xp * 0.8), have: state.bouquets[id] || 0 } : null;
    }
    const d = KITCHEN_RECIPES[id];
    const m = d ? getRecipeMastery(d.id) : { coinMult: 1 };
    return d ? { name: d.name, img: d.img, baseCoins: Math.round(d.sellCoins * (1 + getRoomStyleBonus('kitchen')) * m.coinMult), xp: Math.round(d.xp * 0.8), have: state.dishes[id] || 0, station: d.station || 'oven' } : null;
  }

  function hasAnyBasketItems() {
    return Object.values(state.basket || {}).some((q) => (Number(q) || 0) > 0);
  }

  function hasAnyReadyDishes() {
    return Object.entries(state.dishes || {}).some(([id, q]) => q > 0 && KITCHEN_RECIPES[id] && !KITCHEN_RECIPES[id].forCats);
  }

  function hasAnyReadyBouquets() {
    return Object.values(state.bouquets || {}).some((q) => (Number(q) || 0) > 0);
  }

  function getPresentCatsList(roomOnly = null) {
    const now = Date.now();
    return Object.values(CATS).filter((c) =>
      isCatUnlocked(c.id) && isCatPresent(c.id, now) && (!roomOnly || getCatRoom(c.id) === roomOnly)
    );
  }

  function getAvailableDishIdsForGuests() {
    // ONLY unlocked kitchen recipes (not cat treats) that player either already cooked OR has ingredients/unlocked crops for
    return Object.values(KITCHEN_RECIPES)
      .filter((r) => !r.forCats && isDishUnlocked(r.id))
      .filter((r) => (state.dishes[r.id] || 0) > 0 || Boolean(getMatchingIngredients(r)) || Object.keys(r.ingredients).some((pid) => (state.basket[pid] || 0) > 0))
      .map((r) => r.id);
  }

  function getAvailableBouquetIdsForGuests() {
    return Object.values(BOUQUET_RECIPES)
      .filter((r) => isBouquetUnlocked(r.id))
      .filter((r) => (state.bouquets[r.id] || 0) > 0 || Boolean(getMatchingIngredients(r)) || Object.keys(r.ingredients).some((pid) => (state.basket[pid] || 0) > 0))
      .map((r) => r.id);
  }

  // ===== Collectible Daily Cat Puzzles & Non-Stacking Cat Gifts (v150) =====
  // Item-by-item dioramas: piece 0 is the background, every other piece is one drawn object.
  // Item layout: [sprite, left center %, bottom %, width %, z, optional height %]
  const CAT_PUZZLES = {
    sakura_garden: {
      id: 'sakura_garden',
      name: '🌸 Горячий источник',
      dir: 'hotspring',
      paper: '#fdf3e2',
      desc: 'Капибара греется с юдзу на голове, котёнок спит в кадушке, а чай уже заварен.',
      items: [
        ['cherry', 4.08, 11.46, 25.69, 27.66],
        ['fence', 2.86, 38.08, 19.79, 14.81],
        ['chime', 23.18, 35.65, 7.2, 19.1],
        ['pine', 70.75, 12.38, 24.13, 31.71],
        ['stonelamp', 68.84, 35.42, 10.59, 18.29],
        ['fountain', 80.82, 37.5, 15.97, 19.79],
        ['bathhouse', 29.17, 8.45, 41.58, 37.85],
        ['iris', 20.4, 66.78, 10.07, 15.97],
        ['bridge', 3.21, 53.13, 23.96, 22.57],
        ['pool', 28.47, 45.37, 42.88, 32.87],
        ['umbrella', 73.52, 55.67, 15.45, 18.87],
        ['rock', 84.11, 70.37, 12.07, 10.19],
        ['towels', 71.61, 75.46, 11.46, 14.35],
        ['sandals', 82.55, 84.61, 12.15, 10.42],
        ['dango', 58.33, 85.3, 11.37, 9.38],
        ['teatable', 38.8, 78.36, 18.84, 17.36],
        ['frog', 24.57, 82.41, 11.55, 12.04],
        ['cattub', 4.86, 77.55, 16.58, 17.59],
        ['lanterns', 0, 0, 100, 14.58]
      ]
    },
    winter_pines: {
      id: 'winter_pines',
      name: '❄️ Пряничный каток',
      dir: 'rink',
      paper: '#eceef7',
      desc: 'Пингвин катается у пряничного домика, лисёнок спит под пледом, какао дымится.',
      items: [
        ['firtree', 5.56, 10.19, 19.88, 36.11],
        ['candylamp', 24.22, 24.54, 9.55, 30.79],
        ['gingerhouse', 34.03, 7.99, 33.25, 38.54],
        ['mailbox', 67.62, 32.52, 9.29, 20.37],
        ['birch', 73.44, 9.38, 18.23, 36.11],
        ['feeder', 83.85, 39.93, 13.72, 23.61],
        ['cart', 2.78, 46.99, 16.58, 26.74],
        ['sled', 16.06, 63.19, 17.36, 17.59],
        ['penguin', 28.65, 50.12, 42.27, 25.12],
        ['snowman', 71.7, 51.04, 13.54, 22.92],
        ['logs', 83.33, 65.39, 14.32, 13.89],
        ['fox', 2.95, 78.82, 19.01, 17.25],
        ['gingerman', 22.48, 82.18, 9.11, 14.58],
        ['hedgehog', 33.16, 80.09, 12.07, 15.97],
        ['cocoa', 47.4, 83.91, 10.07, 11.92],
        ['snowglobe', 58.68, 77.55, 10.68, 17.94],
        ['basket', 71.44, 75.69, 10.76, 16.09],
        ['skates', 82.99, 80.44, 12.41, 15.16],
        ['lights', 0, 0, 100, 11.69]
      ]
    },
    sunset_meadow: {
      id: 'sunset_meadow',
      name: '🐚 Подводный садик',
      dir: 'seabed',
      paper: '#dcebe8',
      desc: 'Домик-ракушка, сонный кит в цветочке и осьминожка с чашкой чая.',
      items: [
        ['whale', 3.99, 8.1, 27.08, 21.06],
        ['fishes', 34.03, 9.72, 15.28, 16.09],
        ['submarine', 57.03, 6.48, 18.49, 20.72],
        ['jellyfish', 79.17, 6.94, 13.72, 26.39],
        ['pufferfish', 22.05, 31.6, 14.84, 15.74],
        ['coral', 3.82, 31.83, 16.75, 22.92],
        ['shellhouse', 37.59, 22.11, 27.17, 50.81],
        ['seahorse', 66.84, 29.75, 10.07, 23.73],
        ['seaweed', 80.3, 33.68, 15.36, 23.61],
        ['anemone', 3.82, 57.75, 14.32, 18.75],
        ['turtle', 19.36, 55.9, 17.97, 17.48],
        ['octopus', 62.67, 57.29, 18.14, 23.26],
        ['teapot', 81.77, 60.07, 14.58, 14.35],
        ['anchor', 5.21, 78.59, 10.24, 16.78],
        ['chest', 17.01, 77.2, 14.84, 19.33],
        ['crab', 34.29, 77.31, 15.8, 18.17],
        ['starfish', 54.34, 81.6, 11.28, 14.35],
        ['bottle', 68.23, 80.67, 10.94, 16.2],
        ['clam', 81.25, 76.74, 14.15, 19.33]
      ]
    }
  };

  // Every puzzle is one drawn picture. A missing object is covered by its dashed silhouette,
  // and until the background piece is found the owned objects lie on plain paper.
  function renderPuzzleScene(pz, owned) {
    const dir = `./assets/puzzle/${pz.dir}`;
    const full = `${dir}/full.webp?v=193`;
    const hasBackground = owned.includes(0);
    const pieces = pz.items.map(([name, x, y, w, h], i) => {
      const has = owned.includes(i + 1);
      const shape = `${dir}/${name}.webp?v=193`;
      const box = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;`;
      if (!has) return `<img class="puzzle-piece missing" src="${shape}" alt="" draggable="false" style="${box}" />`;
      if (hasBackground) return '';
      const cut = `background-image:url('${full}');background-size:${(10000 / w).toFixed(2)}% ${(10000 / h).toFixed(2)}%;`
        + `background-position:${w < 100 ? ((x / (100 - w)) * 100).toFixed(2) : 0}% ${((y / (100 - h)) * 100).toFixed(2)}%;`
        + `-webkit-mask-image:url('${shape}');mask-image:url('${shape}');`;
      return `<span class="puzzle-piece" style="${box}${cut}"></span>`;
    }).join('');
    const bg = hasBackground ? `<img class="puzzle-bg" src="${full}" alt="" draggable="false" />` : '';
    return `<div class="puzzle-scene" style="background-color:${pz.paper}">${bg}${pieces}</div>`;
  }

  function migratePuzzlePieces(raw, isDiorama) {
    const limit = isDiorama ? PUZZLE_PIECES : 6;
    const list = Array.isArray(raw) ? Array.from(new Set(raw.filter((n) => Number.isInteger(n) && n >= 0 && n < limit))) : [];
    if (isDiorama) return list;
    return Array.from({ length: Math.round((list.length * PUZZLE_PIECES) / 6) }, (_, i) => i);
  }

  const CAT_GIFT_MIN_GAP_MS = 2.5 * 60 * 60 * 1000; // 2.5ч минимум после сбора подарка (не сразу!)
  const CAT_GIFT_MAX_GAP_MS = 4.5 * 60 * 60 * 1000; // 4.5ч максимум → 1–3 раза в день в разное время
  const CAT_GIFTS_MAX_PRODUCTS_PER_DAY = 3;

  function ensureCatGiftsState() {
    if (!state.catGifts || typeof state.catGifts !== 'object') {
      state.catGifts = { pending: null, nextGiftAt: 0, dayKey: '', productsToday: 0, puzzleDayKey: '' };
    }
    if (!state.puzzles || typeof state.puzzles !== 'object') {
      state.puzzles = { diorama: true, ownedPieces: { sakura_garden: [], winter_pines: [], sunset_meadow: [] }, framedId: null };
    }
    if (!state.puzzles.ownedPieces || typeof state.puzzles.ownedPieces !== 'object') {
      state.puzzles.ownedPieces = { sakura_garden: [], winter_pines: [], sunset_meadow: [] };
    }
    Object.keys(CAT_PUZZLES).forEach((pid) => {
      if (!Array.isArray(state.puzzles.ownedPieces[pid])) state.puzzles.ownedPieces[pid] = [];
    });
    return state.catGifts;
  }

  function findNextMissingPuzzlePiece() {
    ensureCatGiftsState();
    for (const pid of Object.keys(CAT_PUZZLES)) {
      const owned = state.puzzles.ownedPieces[pid] || [];
      for (let idx = 0; idx < PUZZLE_PIECES; idx++) {
        if (!owned.includes(idx)) return { puzzleId: pid, pieceIdx: idx };
      }
    }
    return null;
  }

  function tickCatGifts(now = Date.now()) {
    const cg = ensureCatGiftsState();
    const today = getLocalDayKey(now);
    if (cg.dayKey !== today) {
      cg.dayKey = today;
      cg.productsToday = 0;
    }
    // Strictly NO stacking: if a gift is already waiting for pickup, do NOT spawn a new one!
    if (cg.pending) return false;

    const presentCats = Object.values(CATS).filter((c) => isCatUnlocked(c.id) && isCatPresent(c.id, now) && !state.cats[c.id]?.sulking);
    if (presentCats.length === 0) return false;

    // First-time init: schedule first gift in ~20-40 min (or if never set and player already has permanent cats, within 2 min so it feels alive!)
    if (!cg.nextGiftAt) {
      const hasPerm = presentCats.some((c) => state.cats[c.id]?.permanent);
      cg.nextGiftAt = now + (hasPerm ? 25 * 1000 : 18 * 60 * 1000);
      return false;
    }
    if (now < cg.nextGiftAt) return false;

    const canPuzzleToday = cg.puzzleDayKey !== today && Boolean(findNextMissingPuzzlePiece());
    const canProductToday = (cg.productsToday || 0) < CAT_GIFTS_MAX_PRODUCTS_PER_DAY;
    if (!canPuzzleToday && !canProductToday) {
      // Done for today; check again tomorrow morning
      cg.nextGiftAt = now + 2 * 60 * 60 * 1000;
      return false;
    }

    // Prefer permanent cats as gift-bringers, fallback to any present cat
    const permPresent = presentCats.filter((c) => state.cats[c.id]?.permanent);
    const pool = permPresent.length > 0 ? permPresent : presentCats;
    const carrier = pool[Math.floor(Math.random() * pool.length)];

    // Bring daily puzzle piece once per day (priority if available and random roll or first gift of day)
    if (canPuzzleToday && (!canProductToday || cg.productsToday === 0 || Math.random() < 0.55)) {
      const nextP = findNextMissingPuzzlePiece();
      if (nextP) {
        cg.pending = {
          kind: 'puzzle',
          catId: carrier.id,
          puzzleId: nextP.puzzleId,
          pieceIdx: nextP.pieceIdx,
          createdAt: now
        };
        renderCats();
        if (activeDrawer === 'album') renderDrawerContent();
        saveState();
        return true;
      }
    }

    // Otherwise bring an ordinary useful product (unlocked crop/veg or cooked dish — NEVER mystery chest loot!)
    const unlockedPlants = Object.values(PLANTS).filter((p) => isPlantUnlocked(p.id));
    const unlockedDishes = Object.values(KITCHEN_RECIPES).filter((r) => isDishUnlocked(r.id));
    if (unlockedDishes.length > 0 && Math.random() < 0.35) {
      const dish = unlockedDishes[Math.floor(Math.random() * unlockedDishes.length)];
      cg.pending = { kind: 'dish', catId: carrier.id, itemId: dish.id, qty: 1, createdAt: now };
    } else if (unlockedPlants.length > 0) {
      const pl = unlockedPlants[Math.floor(Math.random() * unlockedPlants.length)];
      cg.pending = { kind: 'plant', catId: carrier.id, itemId: pl.id, qty: pl.gardenOnly ? 1 : 2, createdAt: now };
    } else {
      return false;
    }
    renderCats();
    if (activeDrawer === 'album') renderDrawerContent();
    saveState();
    return true;
  }

  function collectCatGift() {
    const now = Date.now();
    const cg = ensureCatGiftsState();
    const gift = cg.pending;
    if (!gift) return;
    const today = getLocalDayKey(now);
    const cat = CATS[gift.catId];
    const catName = cat ? cat.name : 'Котик';

    if (gift.kind === 'puzzle') {
      const pz = CAT_PUZZLES[gift.puzzleId];
      if (pz) {
        const list = state.puzzles.ownedPieces[pz.id];
        // A gift queued before a save migration may point at a piece she already owns
        const freeIdx = Array.from({ length: PUZZLE_PIECES }, (_, i) => i).find((i) => !list.includes(i));
        const pieceIdx = list.includes(gift.pieceIdx) ? freeIdx : gift.pieceIdx;
        if (pieceIdx !== undefined) list.push(pieceIdx);
        cg.puzzleDayKey = today;
        SFX.sunburst();
        const doneNow = list.length >= PUZZLE_PIECES;
        showToast(doneNow
          ? `🧩 ${catName} ${catBrought(catName)} последнюю деталь пазла «${pz.name}»! Пазл собран — повесь его в рамочку в 📖 Альбоме!`
          : `🧩 ${catName} ${catBrought(catName)} деталь пазла «${pz.name}» (${list.length}/${PUZZLE_PIECES})! Смотри в 📖 Альбом → Пазлы.`);
        addXp(14);
      }
    } else if (gift.kind === 'dish') {
      const dish = KITCHEN_RECIPES[gift.itemId];
      if (dish) {
        state.dishes[dish.id] = (state.dishes[dish.id] || 0) + (gift.qty || 1);
        cg.productsToday = (cg.productsToday || 0) + 1;
        SFX.harvest();
        showToast(`🎁 ${catName} ${catBrought(catName)} тебе в подарок: ${dish.name} ×${gift.qty || 1} (убрано в 🎒 Инвентарь)!`);
        addXp(8);
      }
    } else if (gift.kind === 'plant') {
      const pl = PLANTS[gift.itemId];
      if (pl) {
        state.basket[pl.id] = (state.basket[pl.id] || 0) + (gift.qty || 1);
        cg.productsToday = (cg.productsToday || 0) + 1;
        SFX.harvest();
        showToast(`🎁 ${catName} ${catBrought(catName)} тебе свежий подарок: ${pl.name} ×${gift.qty || 1} (убрано в 🎒 Инвентарь)!`);
        addXp(8);
      }
    }

    // Clear pending gift & set random 2.5–4.5h cooldown so the next gift NEVER appears immediately!
    cg.pending = null;
    cg.nextGiftAt = now + CAT_GIFT_MIN_GAP_MS + Math.random() * (CAT_GIFT_MAX_GAP_MS - CAT_GIFT_MIN_GAP_MS);
    renderCats();
    renderHud();
    if (activeDrawer === 'album' || activeDrawer === 'basket') renderDrawerContent();
    saveState();
  }

  function syncRoomVisitors(now = Date.now(), opts = {}) {
    const notifyLive = Boolean(opts && opts.notifyLive);
    // Starry Night is peaceful sleep/quiet mode: no new guests arrive until daytime!
    const nightClosed = isNightShiftMode();
    const studyBreak = isCafeOnStudyBreak();
    const tableCount = ensureCafeSeatsSynced();
    // 1. Sync Café Guests (ONLY food/drinks from Kitchen, OR cat-visit if no dish orders possible & cats exist!)
    const unlockedGuests = getUnlockedGuests();
    const availDishes = getAvailableDishIdsForGuests();
    const hasFoodStuff = hasAnyReadyDishes() || availDishes.length > 0 || hasAnyBasketItems();
    const canServeFood = hasFoodStuff && availDishes.length > 0;
    const presentCats = getPresentCatsList();
    const cafeCats = getPresentCatsList('cafe');

    // Guests who had not been served before nightfall return in the morning with the same order
    if (!state.cafe.nightSeats || typeof state.cafe.nightSeats !== 'object') state.cafe.nightSeats = {};
    const nightSeats = state.cafe.nightSeats;
    if (!nightClosed) {
      Object.keys(nightSeats).forEach((i) => {
        if (Number(i) < tableCount && !state.cafe.seats[i]) state.cafe.seats[i] = nightSeats[i];
        delete nightSeats[i];
      });
    }

    for (let i = 0; i < tableCount; i++) {
      const seat = state.cafe.seats[i];
      // Keep guests who are actively eating/petting or waiting to pay (even after night falls!)
      if (seat && (seat.phase === 'eating' || seat.phase === 'done')) continue;
      if (nightClosed) {
        if (seat && seat.phase === 'ordering') {
          nightSeats[i] = seat;
          state.cafe.seats[i] = null;
        }
        continue;
      }
      // Validate existing ordering seat
      if (seat && seat.orderKind === 'dish') {
        if (!isDishUnlocked(seat.orderId) || (!canServeFood && !studyBreak)) {
          state.cafe.seats[i] = null;
        }
      } else if (seat && seat.orderKind === 'catVisit') {
        if (presentCats.length === 0 || canServeFood) {
          state.cafe.seats[i] = null;
        }
      }
    }

    let spawnedCount = 0;

    if (studyBreak && !nightClosed) {
      // Guests who are already seated stay, nobody new comes in
    } else if (!nightClosed && canServeFood) {
      const wantCount = (hasAnyReadyDishes() || presentCats.length > 0 || availDishes.length >= 2) ? tableCount : Math.min(tableCount, 1);
      for (let i = 0; i < wantCount; i++) {
        if (state.cafe.seats[i]) continue;
        // Respect hidden random pause between guests so visits feel spontaneous!
        if ((state.cafe.seatCooldowns[i] || 0) > now) continue;
        // Stagger additional seats so multiple guests don't all pop in simultaneously
        if (i > 0 && spawnedCount > 0 && (state.cafe.seatCooldowns[i] || 0) === 0) {
          state.cafe.seatCooldowns[i] = now + rollRandomCafeArrivalMs();
          continue;
        }
        state.cafe.seatCooldowns[i] = 0;
        const seatedIds = new Set(
          state.cafe.seats.filter((s, sIdx) => sIdx !== i && s && s.guestId).map((s) => s.guestId)
        );
        const gPool = unlockedGuests.filter((g) => !seatedIds.has(g.id));
        const chosen = pickCafeGuest(gPool.length > 0 ? gPool : unlockedGuests);
        const favAvail = (chosen.favDishes || []).filter((id) => availDishes.includes(id));
        const basePool = favAvail.length > 0 ? favAvail : availDishes;
        const dodToday = getTodayDishOfDayId(now);
        // Dish of the Day is ordered often, even when its ingredients still have to be grown;
        // only one guest at a time waits for it, so the other tables stay varied
        const dodWaiting = state.cafe.seats.some((s) => s && s.phase === 'ordering' && s.orderId === dodToday);
        // Until it has been served today, the next free guest always asks for it
        const dodChance = dodWaiting ? 0 : !state.cafe.dishOfDay?.served ? 1 : (state.dishes[dodToday] || 0) > 0 ? 0.6 : 0.4;
        const plainPool = basePool.filter((id) => id !== dodToday);
        const dishId = isDishUnlocked(dodToday) && (Math.random() < dodChance || plainPool.length === 0)
          ? dodToday
          : (plainPool.length > 0 ? plainPool : basePool)[Math.floor(Math.random() * (plainPool.length || basePool.length))];
        state.cafe.seats[i] = { guestId: chosen.id, orderKind: 'dish', orderId: dishId, phase: 'ordering', progress: 0, payout: 0 };
        spawnedCount += 1;
      }
    } else if (!nightClosed && presentCats.length > 0) {
      // Pantry empty, but cats are here! 1 guest visits specifically to pet the cats!
      if (!state.cafe.seats[0] && (state.cafe.seatCooldowns[0] || 0) <= now) {
        state.cafe.seatCooldowns[0] = 0;
        const chosen = pickCafeGuest(unlockedGuests);
        const targetCat = (cafeCats.length > 0 ? cafeCats : presentCats)[0];
        state.cafe.seats[0] = { guestId: chosen.id, orderKind: 'catVisit', orderId: targetCat.id, phase: 'ordering', progress: 0, payout: 16 };
        spawnedCount += 1;
      }
      for (let i = 1; i < tableCount; i++) {
        if (state.cafe.seats[i] && state.cafe.seats[i].phase === 'ordering') {
          state.cafe.seats[i] = null;
        }
      }
    } else {
      // Night shift OR (pantry empty AND no cats) → no new ordering guests
      for (let i = 0; i < tableCount; i++) {
        if (state.cafe.seats[i] && state.cafe.seats[i].phase === 'ordering') state.cafe.seats[i] = null;
      }
    }

    if (spawnedCount > 0) {
      if (state.currentZone !== 'cafe') {
        state.cafe.unseenArrival = true;
      } else {
        state.cafe.unseenArrival = false;
      }
      // v150: Always chime the cozy café door bell whenever a new visitor arrives live (even if looking away from screen!)
      if (notifyLive) SFX.cafeBell();
    } else if (state.currentZone === 'cafe') {
      state.cafe.unseenArrival = false;
    }

    // Bouquet Shop disabled in v60 (no background bouquet customers)
    if (state.bouquetShop) state.bouquetShop.customer = null;
    renderCafeVisitorBanner();
    return spawnedCount;
  }

  function serveCafeGuest(seatIdx) {
    if (!requireActiveSession('обслужить гостя в кафе')) return;
    const seat = state.cafe.seats[seatIdx];
    if (!seat) return;
    if (!seat.phase) seat.phase = 'ordering';
    if (seat.phase !== 'ordering') return;
    const guest = CAFE_GUESTS[seat.guestId];
    if (!guest) return;

    if (seat.orderKind === 'catVisit') {
      const now = Date.now();
      const catId = seat.orderId;
      const catObj = CATS[catId];
      const cState = state.cats?.[catId];
      if (!catObj || !cState || !isCatPresent(catId, now)) {
        showToast('Котик уже убежал — позови пушистика в Оранжерею!');
        state.cafe.seats[seatIdx] = null;
        syncRoomVisitors(now);
        renderRoomScene();
        saveState();
        return;
      }

      // Physically bring the cat right into the Café (even from garden/other room!) while respecting room cap
      summonCatToRoom(catId, 'cafe', { silent: true, cafeVisitMs: 7 * 60 * 1000 });

      const friendLvl = state.cafe.friendship[guest.id] || 0;
      const catTheme = getTodayCafeTheme(now);
      const catDayMult = 1 + (catTheme.catBonus || 0);
      const tip = Math.round(16 * (1 + Math.min(5, friendLvl) * 0.1 + (guest.tipBonus || 0)) * getCafeTipMultiplier() * getQuizCoinMultiplier() * catDayMult);
      seat.phase = 'eating';
      seat.progress = 0.01;
      seat.payout = tip;
      seat.eatSec = 5 * 60; // 5 minutes of cozy cat petting, then tips + table cooldown!

      SFX.pet();
      if (window.ConservatoryMusic && state.musicOn && typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      }
      showToast(`🐾 ${catObj.name} прибежал${catObj.female ? 'а' : ''} в Кафешку! ${guest.name} с радостью гладит пушистика (~5 мин, +${tip} 🪙).`);
      spawnFx(65, 42, `🐾 ${catObj.name} здесь!`);
      renderCats();
      renderZoneTabs();
      renderHud();
      renderRoomScene();
      if (activeDrawer) renderDrawerContent();
      saveState();
      checkAutoSleepSession();
      return;
    }

    const info = getOrderItemInfo('dish', seat.orderId);
    if (!info || info.have <= 0) {
      showToast(`Сначала приготовь «${info?.name || 'блюдо'}» на 🍲 Кухне!`);
      return;
    }

    state.dishes[seat.orderId] -= 1;
    // Auto-serve Masterpiece ★ portion first if in stock (+50% coins, zero inventory clutter!)
    let servedMasterpiece = false;
    if (getMasterpieceCount(seat.orderId) > 0) {
      state.masterpieceDishes[seat.orderId] = Math.max(0, (state.masterpieceDishes[seat.orderId] || 0) - 1);
      servedMasterpiece = true;
    }
    const nowServe = Date.now();
    const dodId = getTodayDishOfDayId(nowServe);
    const themeNow = getTodayCafeTheme(nowServe);
    const isDod = seat.orderId === dodId;
    const dodMult = isDod ? (1.20 + (themeNow.dodExtraBonus || 0)) : 1.0;
    const themeStationMult = (info.station === 'oven' && themeNow.bakingBonus)
      ? (1 + themeNow.bakingBonus)
      : ((info.station === 'kettle' || info.station === 'pot') && themeNow.teaBonus)
        ? (1 + themeNow.teaBonus)
        : 1.0;
    const mpMult = servedMasterpiece ? 1.50 : 1.0;

    const friendLvl = state.cafe.friendship[guest.id] || 0;
    const friendMult = 1 + Math.min(5, friendLvl) * 0.12 + (guest.tipBonus || 0);
    const vaseMult = getCafeTipMultiplier();
    const perks = getLevelPerks(state.level);
    const quizMult = getQuizCoinMultiplier();
    const payout = Math.round(info.baseCoins * 1.25 * friendMult * vaseMult * (1 + perks.coinBonus) * quizMult * dodMult * themeStationMult * mpMult);

    // Guest now sits and enjoys eating (~25 min, synced with plants & cooking!)
    seat.phase = 'eating';
    seat.progress = 0.01;
    seat.payout = payout;
    seat.eatSec = 25 * 60;

    if (servedMasterpiece) SFX.sunburst(); else SFX.plant();
    const extraTags = [];
    if (servedMasterpiece) extraTags.push('🌟 шедевр ×1.5');
    if (isDod && state.cafe.dishOfDay) state.cafe.dishOfDay.served = true;
    if (isDod) advanceDailyTask('dod');
    if (isDod) extraTags.push(`📌 блюдо дня +${Math.round((dodMult - 1) * 100)}%`);
    if (themeStationMult > 1) extraTags.push(`${themeNow.icon} +${Math.round((themeStationMult - 1) * 100)}%`);
    const tagStr = extraTags.length > 0 ? ` (${extraTags.join(' · ')})` : '';
    showToast(`🍽 ${guest.name} в восторге от «${info.name}»${tagStr}! Оплата +${payout} 🪙 будет готова через ~25 мин.`);
    spawnFx(seatIdx === 0 ? 66 : 84, 40, `${servedMasterpiece ? '🌟 Шедевр! ' : '🍽 '}${info.name}`);
    renderHud();
    renderRoomScene();
    saveState();
    checkAutoSleepSession();
  }

  function collectCafeSeat(seatIdx) {
    if (!requireActiveSession('забрать чаевые в кафе')) return;
    const seat = state.cafe.seats[seatIdx];
    if (!seat || seat.phase !== 'done') return;
    const guest = CAFE_GUESTS[seat.guestId];
    const payout = seat.payout || 50;
    state.coins += payout;
    addEarnedCoinsStat(payout);
    if (guest) {
      state.cafe.friendship[guest.id] = Math.min(5, (state.cafe.friendship[guest.id] || 0) + 1);
    }
    state.cafe.totalServed = (state.cafe.totalServed || 0) + 1;
    advanceWeeklyGoal('wk_cafe', 1);
    advanceDailyTask('serve');
    addXp(24);
    SFX.sunburst();

    const waitMs = rollRandomCafeArrivalMs();
    ensureCafeSeatsSynced();
    state.cafe.seatCooldowns[seatIdx] = Date.now() + waitMs;

    const quote = guest ? guest.quotes[Math.floor(Math.random() * guest.quotes.length)] : 'Было невероятно вкусно!';
    showToast(`☕ ${guest?.name || 'Гость'}: «${quote}» (+${payout} 🪙, дружба ♥ ${state.cafe.friendship[guest?.id] || 1}/5)`);
    spawnFx(seatIdx === 0 ? 66 : 84, 40, `+${payout} 🪙 · ♥`);

    state.cafe.seats[seatIdx] = null;
    syncRoomVisitors();
    renderHud();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function serveBouquetCustomer() {
    if (!requireActiveSession('вручить букет покупателю')) return;
    const cust = state.bouquetShop?.customer;
    if (!cust || cust.phase !== 'ordering') return;
    const guest = CAFE_GUESTS[cust.guestId];
    const info = getOrderItemInfo('bouquet', cust.bouquetId);
    if (!guest || !info) return;
    if (info.have <= 0) {
      showToast(`Сначала собери «${info.name}» на верстаке Букетов!`);
      return;
    }
    state.bouquets[cust.bouquetId] -= 1;
    const friendLvl = state.cafe.friendship[guest.id] || 0;
    const mult = 1 + Math.min(5, friendLvl) * 0.12 + (guest.tipBonus || 0) + getLevelPerks(state.level).coinBonus;
    const payout = Math.round(info.baseCoins * 1.28 * mult * getQuizCoinMultiplier());

    state.coins += payout;
    state.cafe.friendship[guest.id] = Math.min(5, friendLvl + 1);
    state.bouquetShop.totalSold = (state.bouquetShop.totalSold || 0) + 1;
    addXp(info.xp + 14);
    SFX.sunburst();
    showToast(`💐 ${guest.name} в восторге от букета «${info.name}»! (+${payout} 🪙)`);
    spawnFx(42, 42, `💐 +${payout} 🪙`);

    state.bouquetShop.customer = null;
    syncRoomVisitors();
    renderHud();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function setHomeVase(slotIdx, bouquetId) {
    if (!Array.isArray(state.home.vases) || state.home.vases.length !== 2) {
      state.home.vases = [null, null];
    }
    const prev = state.home.vases[slotIdx];
    if (prev === bouquetId) return;
    if (bouquetId) {
      if ((state.bouquets[bouquetId] || 0) <= 0) {
        showToast('Сначала собери этот букет в «💐 Букетах»!');
        return;
      }
      state.bouquets[bouquetId] -= 1;
    }
    if (prev) {
      state.bouquets[prev] = (state.bouquets[prev] || 0) + 1;
    }
    state.home.vases[slotIdx] = bouquetId || null;
    SFX.plant();
    showToast(bouquetId ? `💐 Букет поставлен в вазу Домика! (+10% к чаевым в Кафешке)` : 'Букет убран обратно в запас.');
    renderRoomScene();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function renderRoomScene(zoneOverride = null) {
    if (!roomLayerEl) return;
    roomLayerEl.innerHTML = '';
    const zone = zoneOverride || getPreviewRoom();
    if (zone === 'greenhouse') return;
    const speed = getGrowthSpeedMultiplier();

    if (zone === 'ogorod') {
      if (!Array.isArray(state.gardenBeds)) {
        const cap = getUnlockedGardenBedCount();
        state.gardenBeds = Array.from({ length: cap }, () => ({ plantId: null, progress: 0, readyAt: 0, wilted: false }));
      }
      const b1 = isSandboxPlaced('ogorod', 'og_bed_1') ? getSandboxItemBox('ogorod', 'og_bed_1') : null;
      const b2 = isSandboxPlaced('ogorod', 'og_bed_2') ? getSandboxItemBox('ogorod', 'og_bed_2') : null;
      const makeBedRow = (box, fallbackL, fallbackB) => {
        if (!box) return [
          { left: `${fallbackL - 7}%`, bottom: `${fallbackB}%`, width: '7.4%' },
          { left: `${fallbackL}%`,     bottom: `${fallbackB}%`, width: '7.4%' },
          { left: `${fallbackL + 7}%`, bottom: `${fallbackB}%`, width: '7.4%' }
        ];
        const bw = box.w * box.scale;
        const bh = (bw / 2.023) * 1.778;
        const soilY = box.bottom + bh * 0.72;
        return [-0.30, 0, 0.30].map((dx) => ({
          left: `${(box.left + dx * bw).toFixed(2)}%`,
          bottom: `${soilY.toFixed(2)}%`,
          width: '7.2%'
        }));
      };
      const row1 = makeBedRow(b1, 52, 16);
      const row2 = makeBedRow(b2, 78, 16);
      const bedSpots = [
        row1[0], row1[1], row1[2],
        row2[0], row2[1], row2[2],
        { left: row1[0].left, bottom: `${(parseFloat(row1[0].bottom) + 5.5).toFixed(2)}%`, width: '6.8%' },
        { left: row1[2].left, bottom: `${(parseFloat(row1[2].bottom) + 5.5).toFixed(2)}%`, width: '6.8%' },
        { left: row2[1].left, bottom: `${(parseFloat(row2[1].bottom) + 5.5).toFixed(2)}%`, width: '6.8%' }
      ];

      state.gardenBeds.forEach((bed, idx) => {
        const spot = bedSpots[idx];
        if (!spot) return;
        const slot = document.createElement('div');
        slot.className = 'garden-bed-slot';
        slot.dataset.bedIdx = String(idx);
        slot.style.left = spot.left;
        slot.style.bottom = spot.bottom;
        slot.style.width = spot.width;
        const bVal = parseFloat(spot.bottom) || 25;
        slot.style.zIndex = String(Math.max(8, Math.min(15, Math.round(16 - bVal / 5))));

        if (!bed || !bed.plantId || !PLANTS[bed.plantId]) {
          slot.classList.add('is-empty');
          slot.innerHTML = `
            <button type="button" class="garden-bed-empty-mound" title="Посадить овощ в землю на грядке">
              <span>+ Посадить</span>
            </button>
          `;
          slot.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isArranging()) return;
            openGardenBedPopover(idx, slot);
          });
        } else {
          const plant = PLANTS[bed.plantId];
          const isReady = bed.progress >= 1;
          const isWilted = Boolean(isReady && bed.wilted);
          const remainingSec = Math.ceil(((1 - bed.progress) * plant.growSec) / speed);
          const stageImg = isReady
            ? plant.img
            : (bed.progress < 0.55 ? './assets/veg-sprout.png?v=124' : plant.img);
          const stageClass = isWilted
            ? 'is-wilted'
            : (isReady ? 'is-ready' : (bed.progress < 0.55 ? 'is-sprout' : 'is-growing-mature'));
          const pillText = isWilted
            ? '🥀 Убрать'
            : isReady
              ? '✨ Собрать'
              : ((state.breakWatersLeft || 0) > 0 ? `💧 ${formatGrowTime(remainingSec)}` : formatGrowTime(remainingSec));

          const hoverText = isWilted
            ? `${plant.name} · завяло`
            : isReady
              ? `${plant.name} · готово!`
              : `${plant.name} · ${formatGrowTime(remainingSec)}`;

          slot.classList.add(stageClass);
          slot.title = hoverText;
          slot.innerHTML = `
            <div class="garden-bed-hover-tip">${escapeHtml(hoverText)}</div>
            <img class="garden-bed-sprite" src="${stageImg}" alt="${escapeHtml(plant.name)}" draggable="false" />
            <div class="garden-bed-pill${isReady && !isWilted ? ' ready' : ''}${isWilted ? ' wilted' : ''}">${pillText}</div>
          `;
          slot.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isArranging()) return;
            if (bed.progress >= 1) harvestGardenBed(idx);
            else inspectGrowingGardenBed(idx, slot);
          });
        }
        registerEditableProp(slot, 'ogorod', `og_slot_${idx}`, `🌱 Лунка ${idx + 1}`);
        roomLayerEl.appendChild(slot);
      });
      return;
    }

    if (zone === 'bouquets') {
      // 1. Bouquet Customer right beside the gorgeous curved florist stand!
      const cust = state.bouquetShop?.customer;
      if (cust && CAFE_GUESTS[cust.guestId] && BOUQUET_RECIPES[cust.bouquetId]) {
        const guest = CAFE_GUESTS[cust.guestId];
        const info = getOrderItemInfo('bouquet', cust.bouquetId);
        const fl = state.cafe.friendship[guest.id] || 0;
        const estPay = Math.round(info.baseCoins * 1.28 * (1 + Math.min(5, fl) * 0.12 + (guest.tipBonus || 0) + getLevelPerks(state.level).coinBonus) * getQuizCoinMultiplier());
        const hasB = info.have > 0;
        const wrap = document.createElement('div');
        wrap.className = 'cafe-guest-spot bouquet-standing-guest';
        wrap.style.left = '38.5%';
        wrap.style.bottom = '11.5%';
        wrap.style.width = '13.2%';
        wrap.innerHTML = `
          <div class="cafe-order-bubble ${hasB ? 'ready-order' : ''}">
            <div class="cafe-order-top">
              <img src="${info.img}" alt="${info.name}" />
              <span>${info.name}</span>
            </div>
            <div class="cafe-order-reward">+${estPay} 🪙 · готово: ${info.have}</div>
            <button type="button" class="btn-soft small ${hasB ? 'chest-open-btn' : ''}" data-bq-act="${hasB ? 'serve' : 'open'}">
              ${hasB ? '💐 Вручить букет' : '🎀 Собрать на стойке'}
            </button>
          </div>
          <div class="standing-guest-figure">
            <div class="standing-guest-shadow" aria-hidden="true"></div>
            <img class="cafe-guest-sprite standing-guest-sprite" src="${guest.fullImg || guest.img}" alt="${guest.name}" draggable="false" />
          </div>
          <div class="cafe-guest-name">${guest.name} · ♥ ${fl}/5</div>
        `;
        wrap.querySelector('[data-bq-act]').addEventListener('click', (e) => {
          e.stopPropagation();
          if (hasB) serveBouquetCustomer();
          else openDrawer('bouquets');
        });
        wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => {
          const quote = guest.quotes[Math.floor(Math.random() * guest.quotes.length)];
          showToast(`💬 ${guest.name} (${guest.role}): «${quote}»`);
        });
        roomLayerEl.appendChild(wrap);
      } else if (isNightShiftMode()) {
        const sign = document.createElement('div');
        sign.className = 'cafe-empty-sign night-closed-sign bouquets-night-sign';
        sign.innerHTML = `
          <strong>Букетная закрыта</strong>
          <span>Покупатели придут утром — можно спокойно собирать букеты в тишине под звёздами</span>
          <button type="button" class="btn-soft small night-reopen-btn"><img class="ui-ico ui-ico-xs" src="./assets/ui/ico-sun.png?v=163" alt="" draggable="false" /> Открыть с рассветом</button>
        `;
        sign.querySelector('.night-reopen-btn').addEventListener('click', () => selectGlobalLight('home:morning'));
        roomLayerEl.appendChild(sign);
      }

      // 2. Active timed crafting slots + ready bouquets on the lace florist counter!
      const counterSpots = [
        { left: '60%', bottom: '32%', width: '9.4%' },
        { left: '72%', bottom: '30%', width: '9.6%' },
        { left: '83%', bottom: '28%', width: '9.4%' }
      ];
      let spotCursor = 0;

      (state.bouquetQueue || []).forEach((slot, idx) => {
        if (!slot.recipeId || spotCursor >= counterSpots.length) return;
        const r = BOUQUET_RECIPES[slot.recipeId];
        if (!r) return;
        const sp = counterSpots[spotCursor++];
        const done = slot.progress >= 1;
        const wilted = Boolean(done && slot.wilted);
        const nowMs = Date.now();
        const remExpireMs = done && !wilted && slot.readyAt ? Math.max(0, EXPIRY_24H_MS - (nowMs - slot.readyAt)) : EXPIRY_24H_MS;
        const warnExpire = done && !wilted && !isTimeProtected(nowMs) && remExpireMs <= WARN_6H_MS;
        const remSec = Math.ceil(((1 - slot.progress) * (r.craftSec || 1800)) / speed);
        const el = document.createElement('div');
        el.className = `room-display-item ${wilted ? 'item-wilted' : (done ? 'ready-pulse' : '')}${warnExpire ? ' expire-warn' : ''}`;
        el.style.left = sp.left;
        el.style.bottom = sp.bottom;
        el.style.width = sp.width;
        const tagText = wilted
          ? `🥀 Осыпался — убрать`
          : done
            ? (warnExpire ? `⚠️ Осыпается: ${r.name}` : `✨ Забрать: ${r.name}`)
            : `🎀 ${formatGrowTime(remSec)}`;
        const hoverTipHtml = done && !wilted
          ? `<span class="expire-hover-tip">${isTimeProtected(nowMs) ? '🧊 Заморозка — не осыплется' : `⏳ Свежий ещё: ${formatCountdownShort(remExpireMs)}`}</span>`
          : '';
        el.innerHTML = `
          ${hoverTipHtml}
          <img src="${r.img}" alt="${r.name}" draggable="false" style="${done ? '' : 'opacity:0.78'}" />
          <span class="room-display-tag">${tagText}</span>
        `;
        el.addEventListener('click', () => (done ? collectBouquetSlot(idx) : openDrawer('bouquets')));
        roomLayerEl.appendChild(el);
      });

      // Urgent Order of the Day Banner (if today's urgent order is a Bouquet!)
      const uoBq = ensureUrgentOrder(Date.now());
      if (uoBq && uoBq.kind === 'bouquet' && !uoBq.completed && !uoBq.expired && !isNightShiftMode()) {
        const uInfo = getOrderItemInfo('bouquet', uoBq.itemId);
        const uGuest = CAFE_GUESTS[uoBq.guestId] || CAFE_GUESTS.student;
        if (uInfo) {
          const uRem = Math.max(0, (uoBq.expiresAt || Date.now()) - Date.now());
          const banner = document.createElement('div');
          banner.className = `urgent-order-banner${uInfo.have > 0 ? ' ready-urgent' : ''}`;
          banner.innerHTML = `
            <img src="${uInfo.img}" alt="${uInfo.name}" />
            <div class="urgent-order-meta">
              <div class="urgent-order-head">⚡ Заказ дня · ⏳ ${isTimeProtected() ? '🧊 пауза' : formatCountdownShort(uRem)}</div>
              <div class="urgent-order-desc">${uGuest.name}: <strong>${uInfo.name}</strong> → <strong>×2 🪙 + 🎁</strong></div>
            </div>
            <button type="button" class="btn-soft small ${uInfo.have > 0 ? 'chest-open-btn' : ''}">${uInfo.have > 0 ? '⚡ Отдать!' : 'Собрать'}</button>
          `;
          banner.querySelector('button').addEventListener('click', (e) => {
            e.stopPropagation();
            if (uInfo.have > 0) fulfillUrgentOrder();
            else openDrawer('bouquets');
          });
          roomLayerEl.appendChild(banner);
        }
      }

      const crafted = Object.entries(state.bouquets || {}).filter(([, qty]) => qty > 0);
      crafted.forEach(([id, qty]) => {
        if (spotCursor >= counterSpots.length) return;
        const r = BOUQUET_RECIPES[id];
        if (!r) return;
        const sp = counterSpots[spotCursor++];
        const el = document.createElement('div');
        el.className = 'room-display-item';
        el.style.left = sp.left;
        el.style.bottom = sp.bottom;
        el.style.width = sp.width;
        el.innerHTML = `<img src="${r.img}" alt="${r.name}" draggable="false" /><span class="room-display-tag">${r.name} ×${qty}</span>`;
        el.addEventListener('click', () => openDrawer('bouquets'));
        roomLayerEl.appendChild(el);
      });

      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'room-action-pill';
      cta.style.left = '71%';
      cta.style.top = '82%';
      const readyTotal = crafted.reduce((s, [, q]) => s + q, 0);
      cta.textContent = readyTotal > 0 ? `💐 Стойка букетов (готово: ${readyTotal})` : '💐 Собрать букетик';
      cta.addEventListener('click', () => openDrawer('bouquets'));
      roomLayerEl.appendChild(cta);
      return;
    }

    if (zone === 'kitchen') {
      // 1. Directly clickable stove stations right on the painted kettle, pink pot & cream oven (supports 1..4 slots per station!)
      const nowMs = Date.now();
      STOVE_ORDER.forEach((stId) => {
        const st = STOVE_STATIONS[stId];
        const stationSlots = getKitchenStationSlots(stId);
        const cap = stationSlots.length;
        const busyList = stationSlots.filter((x) => x.slot.recipeId);
        const readyList = busyList.filter((x) => x.slot.progress >= 1);
        const spoiledList = readyList.filter((x) => x.slot.spoiled);
        const stirList = busyList.filter((x) => isSlotStirReady(x.slot, nowMs));
        const primaryEntry = spoiledList[0] || readyList[0] || stirList[0] || busyList[0] || stationSlots[0];
        const slot = primaryEntry?.slot;
        const activeRecipe = slot?.recipeId ? KITCHEN_RECIPES[slot.recipeId] : null;
        const done = readyList.length > 0;
        const stirReady = stirList.length > 0;
        const capSuffix = cap > 1 ? ` (${busyList.length}/${cap})` : '';

        const spot = document.createElement('button');
        spot.type = 'button';
        spot.className = `stove-hotspot station-${stId}${done || stirReady ? ' needs-hand' : ''}${busyList.length > 0 ? (done ? ' ready' : ' cooking') : ''}${stirReady ? ' stir-ready' : ''}`;
        spot.dataset.stationId = stId;
        const stoveBox = isSandboxPlaced('kitchen', 'kt_stove') ? getSandboxItemBox('kitchen', 'kt_stove') : null;
        const kettleBox = isSandboxPlaced('kitchen', 'kt_kettle') ? getSandboxItemBox('kitchen', 'kt_kettle') : null;
        const potBox = isSandboxPlaced('kitchen', 'kt_pot') ? getSandboxItemBox('kitchen', 'kt_pot') : null;
        spot.style.top = 'auto';
        spot.style.width = 'auto';
        spot.style.height = 'auto';
        spot.style.transform = 'translateX(-50%)';
        if (stId === 'kettle') {
          if (kettleBox) {
            spot.style.left = `${(kettleBox.left - 3).toFixed(2)}%`;
            spot.style.bottom = `${Math.min(88, kettleBox.bottom + 8.5).toFixed(2)}%`;
          } else if (stoveBox) {
            spot.style.left = `${(stoveBox.left - stoveBox.w * stoveBox.scale * 0.36).toFixed(2)}%`;
            spot.style.bottom = `${Math.min(88, stoveBox.bottom + 27).toFixed(2)}%`;
          } else {
            spot.style.left = '22%';
            spot.style.bottom = '16%';
          }
        } else if (stId === 'pot') {
          if (potBox) {
            spot.style.left = `${(potBox.left + 3.2).toFixed(2)}%`;
            spot.style.bottom = `${Math.min(88, potBox.bottom + 8.5).toFixed(2)}%`;
          } else if (stoveBox) {
            spot.style.left = `${(stoveBox.left + stoveBox.w * stoveBox.scale * 0.36).toFixed(2)}%`;
            spot.style.bottom = `${Math.min(88, stoveBox.bottom + 27).toFixed(2)}%`;
          } else {
            spot.style.left = '38%';
            spot.style.bottom = '16%';
          }
        } else {
          if (stoveBox) {
            spot.style.left = `${stoveBox.left.toFixed(2)}%`;
            spot.style.bottom = `${Math.max(8, stoveBox.bottom + 5).toFixed(2)}%`;
          } else {
            spot.style.left = '54%';
            spot.style.bottom = '16%';
          }
        }
        spot.title = activeRecipe
          ? (done ? `Забрать: ${activeRecipe.name}${capSuffix}` : (stirReady ? `Помешать: ${activeRecipe.name}${capSuffix}` : `${activeRecipe.name} готовится${capSuffix}`))
          : `Нажми на ${st.name.toLowerCase()}${capSuffix}, чтобы открыть поле готовки`;

        let pillHtml = '';
        const spoiled = spoiledList.length > 0;
        const remExpireMs = activeRecipe && done && !spoiled && slot.readyAt ? Math.max(0, EXPIRY_24H_MS - (nowMs - slot.readyAt)) : EXPIRY_24H_MS;
        const warnExpire = Boolean(activeRecipe && done && !spoiled && !isTimeProtected(nowMs) && remExpireMs <= WARN_6H_MS);
        if (spoiled) {
          pillHtml = `<span class="stove-pill spoiled-pill">💨 Подгорело (${activeRecipe.name})${capSuffix} — убрать</span>`;
        } else if (activeRecipe && done) {
          const expText = isTimeProtected(nowMs) ? '🧊 Заморозка — не подгорит' : `⏳ До подгорания: ${formatCountdownShort(remExpireMs)}`;
          const extraNote = busyList.length > 1 ? ` · всего ${busyList.length}/${cap}` : capSuffix;
          pillHtml = `<span class="stove-pill done-pill${warnExpire ? ' warn-pill' : ''}"><span class="stove-pill-main"><img src="${activeRecipe.img}" alt="" />${warnExpire ? `⚠️ Скорей: ${activeRecipe.name}` : `✨ Забрать: ${activeRecipe.name}`}${extraNote}</span><span class="stove-expire-sub">${expText}</span></span>`;
        } else if (activeRecipe) {
          const remSec = Math.ceil(((1 - slot.progress) * getEffectiveCookSec(activeRecipe)) / speed);
          const extraNote = busyList.length > 1 ? ` (+${busyList.length - 1})` : (cap > 1 ? ` · ${busyList.length}/${cap}` : '');
          pillHtml = stirReady
            ? `<span class="stove-pill stir-ready"><span class="stove-pill-main"><img src="${activeRecipe.img}" alt="" />🥄 Помешать: ${activeRecipe.name}${extraNote} · ${formatGrowTime(remSec)}</span></span>`
            : `<span class="stove-pill"><span class="stove-pill-main"><img src="${activeRecipe.img}" alt="" />${activeRecipe.name}${extraNote} · 🔥 ${formatGrowTime(remSec)}</span></span>`;
        } else {
          pillHtml = `<span class="stove-pill">${st.emoji} ${st.name}${cap > 1 ? ` · 0/${cap}` : ''}</span>`;
        }

        const steamHtml = spoiled
          ? '<span class="burnt-smoke" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'
          : (busyList.length > 0 && st.steam ? '<span class="stove-steam" aria-hidden="true"><i></i><i></i><i></i></span>' : '');
        spot.innerHTML = `${steamHtml}${pillHtml}`;

        spot.addEventListener('click', () => {
          if (isArranging() || isShopPreviewActive()) return;
          if (cap === 1 && activeRecipe && done) {
            collectKitchenSlot(primaryEntry.queueIdx);
          } else if (cap === 1 && activeRecipe && stirReady) {
            if (!requireActiveSession('помешать блюдо')) return;
            openCookingField({ station: stId, recipeId: activeRecipe.id, mode: 'stir', slotIdx: primaryEntry.queueIdx });
          } else {
            openCookingField({ station: stId, mode: 'pick' });
          }
        });
        registerEditableProp(spot, 'kitchen', `kt_station_${stId}`, `${st.emoji} ${st.name}`);
        roomLayerEl.appendChild(spot);
      });

      initStationHover();
      updateStationHover();

      // Finished dishes now live inside the glass bakery display showcase on the Café counter!
      return;
    }

    if (zone === 'cafe') {
      const tableCount = ensureCafeSeatsSynced();
      // An empty café shows the same message on its own card further down
      if (isCafeOnStudyBreak() && !isNightShiftMode() && state.cafe.seats.some(Boolean)) {
        const sign = document.createElement('div');
        sign.className = 'cafe-study-break';
        sign.innerHTML = '<strong>Перерыв в кафе</strong><span>Хозяйка учится, новые гости придут позже</span>';
        roomLayerEl.appendChild(sign);
      }

      // Interactive Café Daily Board hotspot: ONLY active as a clean invisible hitbox on placed cf_chalkboard (no ugly floating pill on empty wall — Gazette is also right inside Журнал -> Гости!)
      const nowCafe = Date.now();
      const dodIdCafe = getTodayDishOfDayId(nowCafe);
      const dodObjCafe = KITCHEN_RECIPES[dodIdCafe];
      const themeCafe = getTodayCafeTheme(nowCafe);
      const weekendCafe = isWeekendNow(nowCafe);
      const hasChalk = isSandboxPlaced('cafe', 'cf_chalkboard');
      const chalkBox = hasChalk ? getSandboxItemBox('cafe', 'cf_chalkboard') : null;
      if (chalkBox) {
        const boardBtn = document.createElement('button');
        boardBtn.type = 'button';
        boardBtn.className = `cafe-daily-board-hotspot is-on-chalk${weekendCafe ? ' has-merchant' : ''}`;
        boardBtn.id = 'cafeDailyBoardBtn';
        const cw = chalkBox.w * chalkBox.scale;
        const ch = (cw / 0.653) * 1.778;
        boardBtn.style.left = `${chalkBox.left.toFixed(2)}%`;
        boardBtn.style.bottom = `${chalkBox.bottom.toFixed(2)}%`;
        boardBtn.style.top = 'auto';
        boardBtn.style.width = `${cw.toFixed(2)}%`;
        boardBtn.style.height = `${ch.toFixed(2)}%`;
        boardBtn.style.transform = 'translateX(-50%)';
        boardBtn.title = weekendCafe
          ? `Вестник оранжереи · Блюдо дня: ${dodObjCafe?.name || 'Чай'} · 🧳 Бродячий торговец в гостях!`
          : `Вестник оранжереи · Блюдо дня: ${dodObjCafe?.name || 'Чай'} · ${themeCafe.name}`;
        boardBtn.innerHTML = weekendCafe ? '<span class="cafe-board-pill">🧳 Торговец!</span>' : '';
        boardBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (isArranging()) return;
          openCafeBoardModal(weekendCafe ? 'merchant' : 'today');
        });
        roomLayerEl.appendChild(boardBtn);
      }

      // 0. Bakery Display Showcase — follows cf_display_case cleanly whenever placed!
      const showcaseDishes = Object.entries(state.dishes || {})
        .filter(([id, qty]) => qty > 0 && KITCHEN_RECIPES[id] && !KITCHEN_RECIPES[id].forCats);
      const hasDisplay = isSandboxPlaced('cafe', 'cf_display_case');
      const dispBox = hasDisplay ? getSandboxItemBox('cafe', 'cf_display_case') : null;
      if (dispBox) {
        const dw = dispBox.w * dispBox.scale;
        const dh = (dw / 1.229) * 1.778;
        const showcaseHit = document.createElement('button');
        showcaseHit.type = 'button';
        showcaseHit.className = 'cafe-showcase-hotspot';
        showcaseHit.style.left = `${(dispBox.left - dw * 0.48).toFixed(2)}%`;
        showcaseHit.style.bottom = `${dispBox.bottom.toFixed(2)}%`;
        showcaseHit.style.top = 'auto';
        showcaseHit.style.width = `${(dw * 0.96).toFixed(2)}%`;
        showcaseHit.style.height = `${dh.toFixed(2)}%`;
        showcaseHit.title = showcaseDishes.length > 0
          ? 'Витрина кафе с готовыми блюдами — нажми, чтобы открыть Прилавок'
          : 'Витрина кафе пока пуста — приготовь угощения на Кухне!';
        showcaseHit.addEventListener('click', (e) => {
          e.stopPropagation();
          if (isArranging()) return;
          openDrawer('cafe');
        });
        roomLayerEl.appendChild(showcaseHit);

        // Portions stand on the middle of the 3 shelves; the most visible shelf fills first
        const showcaseSpots = [0.385, 0.62, 0.13].flatMap((dy) => [0, -0.27, 0.27].map((dx) => ({ dx, dy })));
        const portions = [];
        for (let round = 0; round < 3 && portions.length < showcaseSpots.length; round += 1) {
          showcaseDishes.forEach((dish) => {
            if (dish[1] > round && portions.length < showcaseSpots.length) portions.push(dish);
          });
        }
        portions.sort((a, b) => showcaseDishes.indexOf(a) - showcaseDishes.indexOf(b));
        portions.forEach(([id, qty], idx) => {
          const r = KITCHEN_RECIPES[id];
          const sp = showcaseSpots[idx];
          const el = document.createElement('div');
          el.className = 'cafe-showcase-dish';
          el.style.left = `${(dispBox.left + sp.dx * dw).toFixed(2)}%`;
          el.style.bottom = `${(dispBox.bottom + sp.dy * dh).toFixed(2)}%`;
          el.style.width = `${Math.max(2.4, dw * 0.27).toFixed(2)}%`;
          el.style.height = `${(dh * 0.215).toFixed(2)}%`;
          el.style.zIndex = String((dispBox.z || 9) + 1);
          el.innerHTML = `
            <div class="showcase-dish-wrap"><img src="${r.img}" alt="${r.name}" draggable="false" /></div>
            <span class="showcase-dish-tag">${r.name}${qty > 1 ? ` ×${qty}` : ''}</span>
          `;
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isArranging()) return;
            openDrawer('cafe');
          });
          roomLayerEl.appendChild(el);
        });
      }

      // Dynamic Café Guests (v168): sit DEAD-CENTER on user-placed cf_chair_1..4, or stand cleanly on bare floor if chair not placed yet!
      const fallbackFloorSeats = [
        { left: 52, bottom: 15.0 },
        { left: 72, bottom: 15.0 },
        { left: 32, bottom: 15.0 },
        { left: 86, bottom: 15.0 }
      ];
      let anyGuest = false;
      (state.cafe?.seats || []).forEach((seat, idx) => {
        if (!seat || idx >= 4) return;
        const guest = CAFE_GUESTS[seat.guestId];
        if (!guest) return;
        anyGuest = true;
        const chairKey = `cf_chair_${idx + 1}`;
        const hasChair = isSandboxPlaced('cafe', chairKey);
        const chairBox = hasChair ? getSandboxItemBox('cafe', chairKey) : null;
        const seatedSrc = hasChair ? ((isNewYearSeason() && guest.winterImg) || guest.seatedImg || guest.fullImg || guest.img) : (guest.fullImg || guest.img);
        const friendLvl = state.cafe.friendship[guest.id] || 0;
        const wrap = document.createElement('div');
        wrap.className = `cafe-guest-spot${hasChair ? ' seated-on-chair' : ' standing-guest'}`;
        wrap.dataset.seatIdx = String(idx);
        if (chairBox) {
          const chairH = (chairBox.w * chairBox.scale / 0.492) * 1.778;
          wrap.style.left = `${chairBox.left.toFixed(2)}%`;
          wrap.style.bottom = `${chairBox.bottom.toFixed(2)}%`;
          wrap.style.width = 'auto';
          wrap.style.height = `${(chairH * 1.268 * (guest.size || 1)).toFixed(2)}%`;
          wrap.style.zIndex = String((chairBox.z || 8) + 2);
        } else {
          const fl = fallbackFloorSeats[idx];
          wrap.style.left = `${fl.left}%`;
          wrap.style.bottom = `${fl.bottom}%`;
          wrap.style.width = 'auto';
          wrap.style.height = `${(35.2 * (guest.size || 1)).toFixed(2)}%`;
          wrap.style.zIndex = '11';
        }

        if (seat.orderKind === 'catVisit') {
          const catObj = CATS[seat.orderId];
          const catName = catObj ? catObj.name : 'котика';
          if (seat.phase === 'eating') {
            const remSec = Math.ceil(((1 - (seat.progress || 0)) * (seat.eatSec || 300)) / speed);
            wrap.innerHTML = `
              <div class="cafe-order-bubble">
                <div class="cafe-order-top">${catObj ? `<img src="${catObj.img}" alt="${catName}" />` : ''}<span>🐾 Гладит ${catName}…</span></div>
                <div class="cafe-order-reward">Осталось ${formatGrowTime(remSec)} · +${seat.payout} 🪙</div>
              </div>
              <img class="cafe-guest-sprite" src="${seatedSrc}" alt="${guest.name}" draggable="false" />
              <div class="cafe-guest-name">${guest.name} · ♥ ${friendLvl}/5</div>
            `;
            wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => {
              showToast(`🐾 ${guest.name} умиляется и гладит ${catName} — скоро оставит чаевые (+${seat.payout} 🪙)!`);
            });
          } else if (seat.phase === 'done') {
            wrap.classList.add('guest-action-ready');
            wrap.innerHTML = `
              <div class="cafe-order-bubble ready-order">
                <div class="cafe-order-top">${catObj ? `<img src="${catObj.img}" alt="${catName}" />` : ''}<span>В восторге от ${catName}!</span></div>
                <div class="cafe-order-reward">Оставил +${seat.payout} 🪙</div>
                <button type="button" class="btn-soft small chest-open-btn" data-guest-act="collect">🪙 Забрать чаевые</button>
              </div>
              <img class="cafe-guest-sprite" src="${seatedSrc}" alt="${guest.name}" draggable="false" />
              <div class="cafe-guest-name">${guest.name} · ♥ ${friendLvl}/5</div>
            `;
            wrap.querySelector('[data-guest-act]').addEventListener('click', (e) => {
              e.stopPropagation();
              collectCafeSeat(idx);
            });
            wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => collectCafeSeat(idx));
          } else {
            const estTip = Math.round(16 * (1 + Math.min(5, friendLvl) * 0.1 + (guest.tipBonus || 0)) * getCafeTipMultiplier() * getQuizCoinMultiplier());
            wrap.classList.add('guest-action-ready');
            wrap.innerHTML = `
              <div class="cafe-order-bubble ready-order">
                <div class="cafe-order-top">${catObj ? `<img src="${catObj.img}" alt="${catName}" />` : ''}<span>🐾 Зашёл к котикам!</span></div>
                <div class="cafe-order-reward">Хочет погладить ${catName}</div>
                <button type="button" class="btn-soft small chest-open-btn" data-guest-act="cat">🐾 Позвать ${catName} (+${estTip} 🪙)</button>
              </div>
              <img class="cafe-guest-sprite" src="${seatedSrc}" alt="${guest.name}" draggable="false" />
              <div class="cafe-guest-name">${guest.name} · ♥ ${friendLvl}/5</div>
            `;
            wrap.querySelector('[data-guest-act]').addEventListener('click', (e) => {
              e.stopPropagation();
              serveCafeGuest(idx);
            });
            wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => serveCafeGuest(idx));
          }
        } else {
          const info = getOrderItemInfo('dish', seat.orderId);
          if (!info) return;
          if (seat.phase === 'eating') {
            const remSec = Math.ceil(((1 - (seat.progress || 0)) * (seat.eatSec || 1500)) / speed);
            wrap.innerHTML = `
              <div class="cafe-order-bubble">
                <div class="cafe-order-top"><img src="${info.img}" alt="${info.name}" /><span>🍽 Кушает…</span></div>
                <div class="cafe-order-reward">Осталось ${formatGrowTime(remSec)} · +${seat.payout} 🪙</div>
              </div>
              <img class="cafe-guest-sprite" src="${seatedSrc}" alt="${guest.name}" draggable="false" />
              <div class="cafe-guest-name">${guest.name} · ♥ ${friendLvl}/5</div>
            `;
            wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => {
              const q = guest.quotes[Math.floor(Math.random() * guest.quotes.length)];
              showToast(`💬 ${guest.name} (${guest.role}): «${q}»`);
            });
          } else if (seat.phase === 'done') {
            wrap.classList.add('guest-action-ready');
            wrap.innerHTML = `
              <div class="cafe-order-bubble ready-order">
                <div class="cafe-order-top"><img src="${info.img}" alt="${info.name}" /><span>Было вкусно!</span></div>
                <div class="cafe-order-reward">Оставил +${seat.payout} 🪙</div>
                <button type="button" class="btn-soft small chest-open-btn" data-guest-act="collect">🪙 Забрать чаевые</button>
              </div>
              <img class="cafe-guest-sprite" src="${seatedSrc}" alt="${guest.name}" draggable="false" />
              <div class="cafe-guest-name">${guest.name} · ♥ ${friendLvl}/5</div>
            `;
            wrap.querySelector('[data-guest-act]').addEventListener('click', (e) => {
              e.stopPropagation();
              collectCafeSeat(idx);
            });
            wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => collectCafeSeat(idx));
          } else {
            const dodTodayEst = getTodayDishOfDayId();
            const themeEst = getTodayCafeTheme();
            const isDodEst = seat.orderId === dodTodayEst;
            const dodMultEst = isDodEst ? (1.20 + (themeEst.dodExtraBonus || 0)) : 1.0;
            const stMultEst = (info.station === 'oven' && themeEst.bakingBonus)
              ? (1 + themeEst.bakingBonus)
              : ((info.station === 'kettle' || info.station === 'pot') && themeEst.teaBonus)
                ? (1 + themeEst.teaBonus)
                : 1.0;
            const hasMpEst = getMasterpieceCount(seat.orderId) > 0;
            const mpMultEst = hasMpEst ? 1.50 : 1.0;
            const estPayout = Math.round(info.baseCoins * 1.25 * (1 + Math.min(5, friendLvl) * 0.12 + (guest.tipBonus || 0)) * getCafeTipMultiplier() * (1 + getLevelPerks(state.level).coinBonus) * getQuizCoinMultiplier() * dodMultEst * stMultEst * mpMultEst);
            const hasItem = info.have > 0;
            if (hasItem) wrap.classList.add('guest-action-ready');
            wrap.innerHTML = `
              <div class="cafe-order-bubble ${hasItem ? 'ready-order' : ''}">
                <div class="cafe-order-top"><img src="${info.img}" alt="${info.name}" /><span>${info.name}</span></div>
                ${isDodEst ? '<div class="cafe-order-dod-tag">📌 Блюдо дня +20%</div>' : ''}
                ${hasMpEst ? '<div class="cafe-order-dod-tag" style="background:#fff2cc;color:#7d480a;">🌟 Подадим шедевр ×1.5</div>' : ''}
                <div class="cafe-order-reward">+${estPayout} 🪙 · готово: ${info.have}</div>
                <button type="button" class="btn-soft small ${hasItem ? 'chest-open-btn' : ''}" data-guest-act="${hasItem ? 'serve' : 'go'}">
                  ${hasItem ? '🍽 Подать блюдо' : '→ На Кухню'}
                </button>
              </div>
              <img class="cafe-guest-sprite" src="${seatedSrc}" alt="${guest.name}" draggable="false" />
              <div class="cafe-guest-name">${guest.name} · ♥ ${friendLvl}/5</div>
            `;
            wrap.querySelector('[data-guest-act]').addEventListener('click', (e) => {
              e.stopPropagation();
              if (hasItem) serveCafeGuest(idx);
              else { switchZone('kitchen'); openDrawer('kitchen'); }
            });
            wrap.querySelector('.cafe-guest-sprite').addEventListener('click', () => {
              if (hasItem) {
                serveCafeGuest(idx);
              } else {
                const q = guest.quotes[Math.floor(Math.random() * guest.quotes.length)];
                showToast(`💬 ${guest.name} (${guest.role}): «${q}»`);
              }
            });
          }
        }
        roomLayerEl.appendChild(wrap);
        const gSprite = wrap.querySelector('.cafe-guest-sprite');
        if (gSprite) gSprite.style.animationDelay = `-${(idx * 1.45).toFixed(2)}s`;
      });

      // Foreground Table Settings & Tabletop Candles dynamically anchored to user-placed cf_table_1..4!
      const cafeRd = getEffectiveRoomDecor('cafe');
      const hasCafeTableCandles = (cafeRd?.activeProps || []).includes('cafe_table_candles');
      const activeCafeTables = ['cf_table_1', 'cf_table_2', 'cf_table_3', 'cf_table_4']
        .filter((tid) => isSandboxPlaced('cafe', tid))
        .map((tid) => ({ ...getSandboxItemBox('cafe', tid), num: tid.slice(-1) }));
      // Tableware can be arranged by hand and still travels together with its table
      const registerTableware = (el, tb, key, label) => {
        const tr = state.roomTransforms?.cafe?.[key];
        if (tr && typeof tr.left === 'number') {
          const tableTop = tb.bottom + (tb.w * tb.scale / 1.246) * 1.778;
          if (typeof tr.tableLeft === 'number') {
            tr.left = +(tr.left + tb.left - tr.tableLeft).toFixed(2);
            tr.bottom = +(tr.bottom + tableTop - tr.tableTop).toFixed(2);
          }
          tr.tableLeft = tb.left;
          tr.tableTop = tableTop;
        }
        registerEditableProp(el, 'cafe', key, label);
      };
      const styleImgMap = {
        lace: './assets/style-cf-lace.png?v=198',
        porcelain: './assets/style-cf-porcelain.png?v=198'
      };
      const styleImg = styleImgMap[cafeRd?.style] || null;
      if (styleImg) {
        activeCafeTables.forEach((tb) => {
          const tw = tb.w * tb.scale;
          const th = (tw / 1.246) * 1.778;
          const holder = document.createElement('div');
          holder.className = `cafe-table-decor-prop style-${cafeRd.style}`;
          if (cafeRd.style === 'lace') {
            const laceW = tw * 0.97;
            const laceH = laceW * 0.925 * 1.778;
            holder.style.left = `${tb.left.toFixed(2)}%`;
            holder.style.bottom = `${(tb.bottom + th * 0.96 - laceH * 0.28).toFixed(2)}%`;
            holder.style.width = `${laceW.toFixed(2)}%`;
          } else {
            holder.style.left = `${(hasCafeTableCandles ? tb.left - tw * 0.10 : tb.left).toFixed(2)}%`;
            holder.style.bottom = `${(tb.bottom + th * 0.93).toFixed(2)}%`;
            holder.style.width = `${(tw * 0.66).toFixed(2)}%`;
          }
          holder.style.zIndex = String((tb.z || 9) + 1);
          holder.innerHTML = `<img src="${styleImg}" alt="" draggable="false" />`;
          registerTableware(holder, tb, `cf_serving_${cafeRd.style}_${tb.num}`, `Сервировка · столик ${tb.num}`);
          roomLayerEl.appendChild(holder);
        });
      }
      if (hasCafeTableCandles) {
        activeCafeTables.forEach((tb, ci) => {
          const tw = tb.w * tb.scale;
          const th = (tw / 1.246) * 1.778;
          const cEl = document.createElement('div');
          cEl.className = 'cafe-table-candle on-base-table';
          cEl.style.left = `${(styleImg ? tb.left + tw * 0.24 : tb.left).toFixed(2)}%`;
          cEl.style.bottom = `${(tb.bottom + th * 0.94).toFixed(2)}%`;
          cEl.style.width = `${(tw * 0.26).toFixed(2)}%`;
          cEl.style.zIndex = String((tb.z || 9) + 2);
          cEl.innerHTML = `<span class="cafe-candle-glow" style="animation-delay:-${(ci * 0.7).toFixed(1)}s" aria-hidden="true"></span><img src="./assets/decor-cf-candle.png?v=183" alt="" data-light-key="cafe_table_candles" draggable="false" />`;
          registerTableware(cEl, tb, `cf_candle_${tb.num}`, `Свеча · столик ${tb.num}`);
          roomLayerEl.appendChild(cEl);
        });
        scheduleLights();
      }

      if (!anyGuest) {
        const nowCafe = Date.now();
        const activeCooldowns = (state.cafe?.seatCooldowns || []).filter((t) => t > nowCafe);
        const nextArrivalMs = activeCooldowns.length > 0 ? Math.min(...activeCooldowns) - nowCafe : 0;
        const sign = document.createElement('div');
        if (isNightShiftMode()) {
          sign.className = 'cafe-empty-sign night-closed-sign';
          sign.innerHTML = `
            <strong>Кафешка закрыта</strong>
            <span>Гости ушли спать — сейчас только тишина, ты, растения и мурчащие котики</span>
            <button type="button" class="btn-soft small night-reopen-btn"><img class="ui-ico ui-ico-xs" src="./assets/ui/ico-sun.png?v=163" alt="" draggable="false" /> Открыть с рассветом</button>
          `;
          sign.querySelector('.night-reopen-btn').addEventListener('click', () => selectGlobalLight('home:morning'));
        } else if (isCafeOnStudyBreak()) {
          sign.className = 'cafe-empty-sign';
          sign.innerHTML = '<strong>Перерыв в кафе</strong><span>Хозяйка учится, новые гости придут после учёбы.</span>';
        } else if (nextArrivalMs > 0) {
          sign.className = 'cafe-empty-sign';
          sign.innerHTML = '<strong>В кафешке тихо</strong><span>Столики свободны — новые гости заглянут в любой момент.</span>';
        } else {
          sign.className = 'cafe-empty-sign';
          sign.innerHTML = '<strong>Кафешка пока тихая</strong><span>Вырасти урожай в корзинку или позови котиков — гости сразу заглянут на угощения и погладить пушистиков.</span>';
        }
        roomLayerEl.appendChild(sign);
      } else if (isNightShiftMode()) {
        const badge = document.createElement('div');
        badge.className = 'night-last-guest-pill';
        badge.textContent = '🌙 Закрыто на ночь · последний гость спокойно доедает';
        roomLayerEl.appendChild(badge);
      }
      return;
    }
  }

  // In-place timer updates for Café & Kitchen so sprites NEVER re-mount and snap their breathing animations!
  function updateRoomTimersOnly(zone) {
    if (!roomLayerEl) return;
    const now = Date.now();
    const speed = getGrowthSpeedMultiplier(now);

    if (zone === 'ogorod') {
      (state.gardenBeds || []).forEach((bed, idx) => {
        if (!bed || !bed.plantId || !PLANTS[bed.plantId]) return;
        const slot = roomLayerEl.querySelector(`.garden-bed-slot[data-bed-idx="${idx}"]`);
        if (!slot) return;
        const pill = slot.querySelector('.garden-bed-pill');
        if (!pill) return;
        const plant = PLANTS[bed.plantId];
        if (bed.progress >= 1 && bed.wilted) {
          pill.textContent = '🥀 Убрать';
        } else if (bed.progress >= 1) {
          pill.textContent = '✨ Собрать';
        } else {
          const remSec = Math.ceil(((1 - bed.progress) * plant.growSec) / speed);
          pill.textContent = (state.breakWatersLeft || 0) > 0 ? `💧 ${formatGrowTime(remSec)}` : formatGrowTime(remSec);
        }
      });
      return;
    }

    if (zone === 'cafe') {
      (state.cafe?.seats || []).forEach((seat, idx) => {
        if (!seat || seat.phase !== 'eating') return;
        const wrap = roomLayerEl.querySelector(`.cafe-guest-spot[data-seat-idx="${idx}"]`);
        if (!wrap) return;
        const remEl = wrap.querySelector('.cafe-order-reward');
        if (!remEl) return;
        const totalSec = seat.eatSec || (seat.orderKind === 'catVisit' ? 300 : 1500);
        const remSec = Math.ceil(((1 - (seat.progress || 0)) * totalSec) / speed);
        remEl.textContent = `Осталось ${formatGrowTime(remSec)} · +${seat.payout} 🪙`;
      });
      return;
    }

    if (zone === 'kitchen') {
      STOVE_ORDER.forEach((stId) => {
        const spot = roomLayerEl.querySelector(`.stove-hotspot[data-station-id="${stId}"]`);
        if (!spot) return;
        const stationSlots = getKitchenStationSlots(stId);
        const cap = stationSlots.length;
        const busyList = stationSlots.filter((x) => x.slot.recipeId);
        if (busyList.length === 0) return;
        const readyList = busyList.filter((x) => x.slot.progress >= 1);
        if (readyList.length > 0) return; // ready/spoiled state triggers full render on completion
        const stirList = busyList.filter((x) => isSlotStirReady(x.slot, now));
        const primary = stirList[0] || busyList[0];
        const slot = primary?.slot;
        const activeRecipe = slot?.recipeId ? KITCHEN_RECIPES[slot.recipeId] : null;
        if (!activeRecipe) return;
        const stirReady = stirList.length > 0;
        const hadStir = spot.classList.contains('stir-ready');
        if (stirReady !== hadStir) {
          renderRoomScene('kitchen');
          return;
        }
        const remSec = Math.ceil(((1 - slot.progress) * getEffectiveCookSec(activeRecipe)) / speed);
        const extraNote = busyList.length > 1 ? ` (+${busyList.length - 1})` : (cap > 1 ? ` · ${busyList.length}/${cap}` : '');
        const mainEl = spot.querySelector('.stove-pill-main');
        if (mainEl) {
          mainEl.innerHTML = stirReady
            ? `<img src="${activeRecipe.img}" alt="" />🥄 Помешать: ${activeRecipe.name}${extraNote} · ${formatGrowTime(remSec)}`
            : `<img src="${activeRecipe.img}" alt="" />${activeRecipe.name}${extraNote} · 🔥 ${formatGrowTime(remSec)}`;
        }
      });
    }
  }

  // ===== Render Planters on the Wooden Table =====
  function renderPlanters() {
    const now = Date.now();
    const speed = getGrowthSpeedMultiplier(now);
    const spots = getActivePotSpots();
    const effPotStyle = getEffectiveDecor().potStyle || 'classic';
    const potSkinMap = {
      porcelain: './assets/pot-skin-porcelain.png?v=164',
      gold_mint: './assets/pot-skin-gold_mint.png?v=164',
      celestial_gold: './assets/pot-skin-celestial_gold.png?v=164'
    };
    const potSkinImg = potSkinMap[effPotStyle] || '';
    plantersLayerEl.innerHTML = '';

    state.pots.forEach((pot, idx) => {
      const spot = spots[idx];
      const slot = document.createElement('div');
      slot.className = 'planter-slot';
      slot.style.left = spot.left;
      slot.style.bottom = spot.bottom;
      if (spot.width) slot.style.width = spot.width;
      if (spot.z) slot.style.zIndex = String(spot.z);
      if (spot.pillTop) slot.classList.add('pill-top');
      slot.dataset.potIdx = String(idx);

      if (!pot.plantId) {
        if (potSkinImg) {
          slot.innerHTML = `
            <div class="empty-pot-skin">
              <img src="${potSkinImg}" alt="" draggable="false" />
              <span class="empty-pot-plus">+ Посадить</span>
            </div>
          `;
        } else {
          slot.innerHTML = `<div class="empty-coaster" title="Посадить">+<span class="coaster-word"> Посадить</span></div>`;
        }
        slot.addEventListener('click', (e) => {
          e.stopPropagation();
          if (isArranging()) return;
          openPotPopover(idx, slot);
        });
      } else {
        const plant = PLANTS[pot.plantId];
        const ready = pot.progress >= 1;
        const wilted = Boolean(ready && pot.wilted);
        const canWaterNow = !ready && (state.breakWatersLeft || 0) > 0;
        const waterPct = 8 + getWateringCanBonus();
        const remExpireMs = ready && !wilted && pot.readyAt ? Math.max(0, EXPIRY_24H_MS - (now - pot.readyAt)) : EXPIRY_24H_MS;
        const warnExpire = Boolean(ready && !wilted && !isTimeProtected(now) && remExpireMs <= WARN_6H_MS);
        slot.classList.add(wilted ? 'wilted' : (ready ? 'ready' : 'growing'));
        if (warnExpire) slot.classList.add('expire-warn');
        if (canWaterNow) slot.classList.add('can-water');
        const spriteSrc = ready ? plant.img : './assets/plant-sprout.png?v=88';
        const remainingSec = Math.ceil(((1 - pot.progress) * plant.growSec) / speed);
        const pct = Math.min(100, Math.round(pot.progress * 100));
        const statusText = wilted
          ? `🥀 Завяло (${plant.name}) — убрать`
          : ready
            ? (warnExpire ? `⚠️ Вянет: ${plant.name}` : `✨ Собрать: ${plant.name}`)
            : `${plant.name} · ${formatGrowTime(remainingSec)}`;
        const expireSubHtml = ready && !wilted
          ? `<span class="plant-expire-sub">${isTimeProtected(now) ? '🧊 Заморозка — не завянет' : `⏳ Осталось жить: ${formatCountdownShort(remExpireMs)}`}</span>`
          : '';
        const potSkinFrontMap = {
          porcelain: './assets/pot-skin-porcelain-front.png?v=164',
          gold_mint: './assets/pot-skin-gold_mint-front.png?v=164',
          celestial_gold: './assets/pot-skin-celestial_gold-front.png?v=164'
        };
        const potSkinFrontImg = potSkinFrontMap[effPotStyle] || '';
        const potBackHtml = potSkinImg
          ? `<img class="pot-skin-back" src="${potSkinImg}" alt="" draggable="false" />`
          : '';
        const potCoverHtml = potSkinFrontImg
          ? `<img class="pot-skin-cover" src="${potSkinFrontImg}" alt="" draggable="false" />`
          : '';

        slot.title = statusText;
        slot.innerHTML = `
          ${canWaterNow ? `<div class="pot-water-badge" title="Нажми на горшок, чтобы полить (+${waterPct}%)">💧 +${waterPct}%</div>` : ''}
          <div class="plant-sprite-wrap">
            ${potBackHtml}
            <img class="plant-sprite" src="${spriteSrc}" alt="${plant.name}" draggable="false" />
            ${potCoverHtml}
          </div>
          <div class="plant-status-pill">
            <span class="plant-status-label">${statusText}</span>
            ${expireSubHtml}
            ${ready ? '' : `<div class="plant-progress-bar"><div class="plant-progress-fill" style="width:${pct}%"></div></div>`}
          </div>
        `;

        slot.addEventListener('click', (e) => {
          e.stopPropagation();
          if (isArranging()) return;
          closePotPopover();
          if (pot.progress >= 1) {
            harvestPot(idx);
          } else {
            inspectGrowingPot(idx, slot);
          }
        });
      }

      registerEditableProp(slot, 'greenhouse', `pot_slot_${idx}`, `🪴 Горшок ${idx + 1}`);
      plantersLayerEl.appendChild(slot);
    });

    // Pots standing close together (on the table, tablet, phone): keep only «+» so the labels do not overlap
    plantersLayerEl.classList.remove('compact-coasters');
    const boxes = Array.from(plantersLayerEl.querySelectorAll('.empty-coaster')).map((el) => el.getBoundingClientRect());
    const overlaps = boxes.some((a, i) => boxes.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    plantersLayerEl.classList.toggle('compact-coasters', overlaps);
  }

  function updatePlanterTimersOnly() {
    const now = Date.now();
    const speed = getGrowthSpeedMultiplier(now);
    let needFullRerender = false;

    state.pots.forEach((pot, idx) => {
      if (!pot.plantId) return;
      const slot = plantersLayerEl.querySelector(`[data-pot-idx="${idx}"]`);
      if (!slot) return;
      const isReadyNow = pot.progress >= 1;
      const isWiltedNow = Boolean(isReadyNow && pot.wilted);
      const wasReady = slot.classList.contains('ready') || slot.classList.contains('wilted');
      const wasWilted = slot.classList.contains('wilted');
      const canWaterNow = !isReadyNow && (state.breakWatersLeft || 0) > 0;
      const hadWaterBadge = slot.classList.contains('can-water');
      if (isReadyNow !== wasReady || isWiltedNow !== wasWilted || canWaterNow !== hadWaterBadge) {
        needFullRerender = true;
        return;
      }
      if (!isReadyNow) {
        const plant = PLANTS[pot.plantId];
        const remainingSec = Math.ceil(((1 - pot.progress) * plant.growSec) / speed);
        const pct = Math.min(100, Math.round(pot.progress * 100));
        const label = slot.querySelector('.plant-status-label');
        const fill = slot.querySelector('.plant-progress-fill');
        if (label) label.textContent = `${plant.name} · ${formatGrowTime(remainingSec)}`;
        if (fill) fill.style.width = `${pct}%`;
      } else if (!isWiltedNow && pot.readyAt) {
        const plant = PLANTS[pot.plantId];
        const remExpireMs = Math.max(0, EXPIRY_24H_MS - (now - pot.readyAt));
        const warnExpire = !isTimeProtected(now) && remExpireMs <= WARN_6H_MS;
        slot.classList.toggle('expire-warn', warnExpire);
        const label = slot.querySelector('.plant-status-label');
        if (label) {
          label.textContent = warnExpire ? `⚠️ Вянет: ${plant.name}` : `✨ Собрать: ${plant.name}`;
        }
        const tip = slot.querySelector('.plant-expire-sub');
        if (tip) {
          tip.textContent = isTimeProtected(now)
            ? '🧊 Заморозка — не завянет'
            : `⏳ Осталось жить: ${formatCountdownShort(remExpireMs)}`;
        }
      }
    });

    if (needFullRerender) renderPlanters();
  }

  function plantInPot(potIdx, plantId) {
    if (!requireActiveSession('посадить растение')) return;
    const plant = PLANTS[plantId];
    if (!plant) return;
    if (state.sunlight < plant.seedCost) {
      showToast(`Нужно ${plant.seedCost} ☀️ — сдай решённую задачу, чтобы получить свет.`);
      return;
    }
    if (state.pots[potIdx].plantId) {
      showToast('Этот горшок уже занят!');
      return;
    }
    state.sunlight -= plant.seedCost;
    state.pots[potIdx] = { plantId, progress: 0.01, readyAt: 0, wilted: false };
    SFX.plant();
    advanceDailyTask('plant');
    const spot = getActivePotSpots()[potIdx];
    spawnFx(parseFloat(spot.left), 72, `🌱 ${plant.name}`);
    closePotPopover();
    renderHud();
    renderPlanters();
    if (activeDrawer) renderDrawerContent();
    saveState();
    checkAutoSleepSession();
  }

  // Persistent watering charges earned from studying — never expire!
  function inspectGrowingPot(potIdx, slotEl) {
    if (isShopPreviewActive()) return;
    const pot = state.pots[potIdx];
    if (!pot || !pot.plantId || pot.progress >= 1) return;
    const plant = PLANTS[pot.plantId];
    const spot = getActivePotSpots()[potIdx];

    slotEl.classList.remove('watered');
    void slotEl.offsetWidth;
    slotEl.classList.add('watered');

    if ((state.breakWatersLeft || 0) > 0) {
      if (!requireActiveSession('полить росток')) return;
      state.breakWatersLeft -= 1;
      const waterStats = ensureStateStats();
      waterStats.totalWaters = (waterStats.totalWaters || 0) + 1;
      advanceDailyTask('water');
      const waterPct = 8 + getWateringCanBonus();
      pot.progress = Math.min(1, pot.progress + waterPct / 100);
      addXp(2);
      SFX.water();
      spawnFx(parseFloat(spot.left), 68, `💧 Полив +${waterPct}% (в лейке: ${state.breakWatersLeft})`);
      if (pot.progress >= 1 || state.breakWatersLeft === 0) {
        renderPlanters();
      } else {
        updatePlanterTimersOnly();
      }
      renderHud();
      checkAchievementToast();
      saveState();
      checkAutoSleepSession();
      return;
    }

    const remainingSec = Math.ceil(((1 - pot.progress) * plant.growSec) / getGrowthSpeedMultiplier());
    spawnFx(
      parseFloat(spot.left),
      68,
      isSunboostActive()
        ? `☀️ Растёт ×2 · ещё ${formatGrowTime(remainingSec)}`
        : `🌱 Растёт спокойно · ещё ${formatGrowTime(remainingSec)}`
    );
  }

  function harvestPot(potIdx) {
    const pot = state.pots[potIdx];
    if (!pot || !pot.plantId || pot.progress < 1) return;
    const plant = PLANTS[pot.plantId];
    if (pot.wilted) {
      state.pots[potIdx] = { plantId: null, progress: 0, readyAt: 0, wilted: false };
      SFX.plant();
      const spot = getActivePotSpots()[potIdx];
      spawnFx(parseFloat(spot.left), 68, `🥀 Убрано (0 🪙)`);
      showToast(`🥀 Завядшее растение «${plant.name}» убрано — горшок снова свободен!`);
      renderHud();
      renderPlanters();
      if (activeDrawer) renderDrawerContent();
      saveState();
      return;
    }
    if (!requireActiveSession('собрать урожай')) return;
    const doubleChance = (state.upgrades.richSoil || 0) * 0.08;
    const isDouble = Math.random() < doubleChance;
    const yieldCount = plant.harvestYield * (isDouble ? 2 : 1);
    const shinyChance = 0.03;
    const isShiny = Math.random() < shinyChance;
    const coinGain = Math.round(plant.harvestCoins * getQuizCoinMultiplier() * getGreenhouseHarvestCoinMult() * (isShiny ? 2 : 1));

    state.basket[plant.id] = (state.basket[plant.id] || 0) + yieldCount;
    state.totalHarvests = (state.totalHarvests || 0) + 1;
    if (isShiny) {
      const hStats = ensureStateStats();
      hStats.shinyHarvests = (hStats.shinyHarvests || 0) + 1;
    }
    advanceWeeklyGoal('wk_harvest', 1);
    advanceDailyTask('pots');
    state.coins += coinGain;
    addEarnedCoinsStat(coinGain);
    state.pots[potIdx] = { plantId: null, progress: 0, readyAt: 0, wilted: false };
    addXp(plant.xp);
    if (isShiny) SFX.sunburst(); else SFX.harvest();

    const spot = getActivePotSpots()[potIdx];
    spawnFx(
      parseFloat(spot.left),
      68,
      `${isShiny ? '🌟 Сияющий ★! ' : ''}${isDouble ? '✨ ×2! ' : ''}+${yieldCount} ${plant.name} · +${coinGain} 🪙`
    );
    if (isShiny) {
      showToast(`🌟 Сияющий урожай ★ «${plant.name}»! +${yieldCount} шт. и ×2 монет (+${coinGain} 🪙)!`);
    }

    syncRoomVisitors();
    renderHud();
    renderPlanters();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  // ===== Render Cats inside Active Room =====
  // Every room has MAX_CATS_PER_ROOM movable cat places; a place may be reserved for one cat
  const catPlaceMemory = {};

  function ensureCatPlacePins(zone) {
    if (!state.catPlacePins || typeof state.catPlacePins !== 'object') state.catPlacePins = {};
    if (!state.catPlacePins[zone] || typeof state.catPlacePins[zone] !== 'object') state.catPlacePins[zone] = {};
    return state.catPlacePins[zone];
  }

  function getCatPinnedPlace(catId) {
    for (const zone of CAT_ZONE_IDS) {
      const pins = state.catPlacePins?.[zone];
      const place = pins && Object.keys(pins).find((n) => pins[n] === catId);
      if (place) return { zone, place: Number(place) };
    }
    return null;
  }

  // Positions of cats moved by hand in earlier versions become the first places of the room
  function migrateCatPlaces() {
    ZONE_IDS.forEach((zone) => {
      const map = state.roomTransforms?.[zone];
      if (!map) return;
      const old = Object.keys(map).filter((k) => k.startsWith('cat_') && !k.startsWith('cat_place_'));
      if (!old.length) return;
      let place = 1;
      old.forEach((k) => {
        const tr = map[k];
        const near = Object.keys(map).some((o) => o.startsWith('cat_place_') && Math.abs(map[o].left - tr.left) < 6);
        while (map[`cat_place_${place}`]) place += 1;
        if (place <= MAX_CATS_PER_ROOM && typeof tr.left === 'number' && !near) {
          map[`cat_place_${place}`] = { ...tr, bottom: Math.max(2, tr.bottom || 2) };
        }
        delete map[k];
      });
    });
  }

  function assignCatPlaces(zone, cats) {
    const pins = ensureCatPlacePins(zone);
    const memory = catPlaceMemory[zone] || (catPlaceMemory[zone] = {});
    const result = {};
    const taken = new Set();
    const put = (catId, place) => { result[catId] = place; taken.add(place); };
    const places = Array.from({ length: MAX_CATS_PER_ROOM }, (_, i) => i + 1);
    cats.forEach((cat) => {
      const own = places.find((n) => pins[n] === cat.id);
      if (own) put(cat.id, own);
    });
    const rest = cats.filter((cat) => !result[cat.id]);
    rest.forEach((cat) => {
      const last = memory[cat.id];
      if (last && !taken.has(last) && !pins[last]) put(cat.id, last);
    });
    rest.filter((cat) => !result[cat.id]).forEach((cat) => {
      const free = places.find((n) => !taken.has(n) && !pins[n]) || places.find((n) => !taken.has(n)) || 1;
      put(cat.id, free);
    });
    catPlaceMemory[zone] = { ...result };
    return result;
  }

  function pinCatToPlace(zone, place, catId) {
    ZONE_IDS.forEach((z) => {
      const pins = ensureCatPlacePins(z);
      Object.keys(pins).forEach((n) => { if (catId && pins[n] === catId) delete pins[n]; });
    });
    if (catId) ensureCatPlacePins(zone)[place] = catId;
    else delete ensureCatPlacePins(zone)[place];
    reconcileCatRooms();
    renderCats();
    renderZoneTabs();
    renderLayoutFloatingBar();
    if (activeDrawer === 'layout') renderDrawerContent();
    saveState();
  }

  function getCatPlaceOptionsHtml(zone, place) {
    const current = ensureCatPlacePins(zone)[place] || '';
    return `<option value="">Любой котик</option>${Object.values(CATS).filter((c) => isCatUnlocked(c.id)).map((c) => {
      const other = getCatPinnedPlace(c.id);
      const note = other && other.zone !== zone ? ` (сейчас: ${ZONES[other.zone].name})` : '';
      return `<option value="${c.id}"${current === c.id ? ' selected' : ''}>${c.name}${note}</option>`;
    }).join('')}`;
  }

  // ===== Cat poses: naps, washing, walks and scenes for two =====
  const CAT_DUOS = [
    { id: 'peach_zefir', cats: ['peach', 'zefir'] },
    { id: 'baron_muffin', cats: ['baron', 'muffin'] },
    { id: 'minty_mochi', cats: ['minty', 'mochi'] },
    { id: 'noir_yuzu', cats: ['noir', 'yuzu'] },
    { id: 'stella_cloud', cats: ['stella', 'cloud'] },
    { id: 'miso_bumble', cats: ['miso', 'bumble'] },
    { id: 'clover_bumble', cats: ['clover', 'bumble'] },
    { id: 'berry_stella', cats: ['berry', 'stella'] },
    { id: 'maple_muffin', cats: ['maple', 'muffin'] },
    { id: 'hazel_minty', cats: ['hazel', 'minty'] },
    { id: 'biscuit_mochi', cats: ['biscuit', 'mochi'] },
    { id: 'poppy_cloud', cats: ['poppy', 'cloud'] },
    { id: 'pearl_clover', cats: ['pearl', 'clover'] }
  ];
  const CAT_POSE_PLAN = [
    { pose: 'sit', weight: 34 },
    { pose: 'sleep', weight: 22 },
    { pose: 'loaf', weight: 14 },
    { pose: 'walk', weight: 14 },
    { pose: 'wash', weight: 7 },
    { pose: 'play', weight: 6 },
    { pose: 'stretch', weight: 3 }
  ];
  const catActs = {};
  const catDuoActs = {};
  // One calm period per room: { until, night, walker }
  const catPoseSlots = {};
  // Drawn looking to the left; all other cats look to the right
  const CAT_LOOKS_LEFT = ['minty', 'noir', 'clover', 'peach', 'zefir', 'miso', 'maple'];

  function catArtUrl(folder, pose) {
    return `./assets/cats/${folder}/${pose}.webp?v=197`;
  }

  // Picture name of a pose in the clothes the cat wears now
  function getCatPoseKey(catId, pose) {
    const accId = state.catAccessories?.[catId];
    if (!accId) return pose;
    return pose === 'sit' ? accId : `${accId}-${pose}`;
  }

  function getCatArtRatio(catId, key) {
    const art = CAT_ART[catId] || {};
    return art[key] || art[String(key).split('-').pop()] || art.sit || 1;
  }

  function catBrought(name) {
    return Object.values(CATS).find((c) => c.name === name)?.female ? 'принесла' : 'принёс';
  }

  function hasCatPose(catId, pose) {
    return pose === 'sit' || Boolean(CAT_ART[catId]?.[getCatPoseKey(catId, pose)]);
  }

  function getCatPoseUrl(catId, pose) {
    return pose === 'sit' ? getCatDisplayImg(CATS[catId], state.catAccessories?.[catId]) : catArtUrl(catId, getCatPoseKey(catId, pose));
  }

  function isCatFreeToAct(catId) {
    const cState = state.cats[catId];
    return Boolean(cState) && !cState.sulking && state.catGifts?.pending?.catId !== catId;
  }

  function getCatPose(catId) {
    if (isArranging() || isShopPreviewActive()) return 'sit';
    const act = catActs[catId];
    if (!act || act.pose === 'walk') return 'sit';
    return isCatFreeToAct(catId) && hasCatPose(catId, act.pose) ? act.pose : 'sit';
  }

  // Scenes for any two cats in any clothes: [pose of the left cat, pose of the right cat]
  const CAT_DUO_SCENES = {
    sleep: ['sleep', 'sleep'],
    together: ['sit', 'sit'],
    wash: ['wash', 'loaf'],
    play: ['play', 'loaf'],
    rest: ['loaf', 'loaf']
  };

  function pickCatDuo(ids, night) {
    const free = ids.filter((id) => isCatFreeToAct(id) && (catActs[id]?.pose !== 'walk' || catActs[id].until < Date.now()));
    if (free.length < 2) return null;
    const first = free[Math.floor(Math.random() * free.length)];
    const friend = CAT_DUOS.find((d) => d.cats.includes(first))?.cats.find((id) => id !== first);
    const others = free.filter((id) => id !== first);
    const second = others.includes(friend) && Math.random() < 0.7 ? friend : others[Math.floor(Math.random() * others.length)];
    const painted = CAT_DUOS.find((d) => d.cats.includes(first) && d.cats.includes(second));
    const cats = painted ? painted.cats : [first, second];
    const kinds = Object.keys(CAT_DUO_SCENES).filter((k) => (night ? k === 'sleep' : true)
      && CAT_DUO_SCENES[k].every((pose, i) => hasCatPose(cats[i], pose)));
    if (!kinds.length) return null;
    return { cats, scene: kinds[Math.floor(Math.random() * kinds.length)] };
  }

  // A scene drawn as one picture exists for close friends without accessories
  function getPaintedDuo(duo) {
    const painted = CAT_DUOS.find((d) => d.cats[0] === duo.cats[0] && d.cats[1] === duo.cats[1]);
    return painted && CAT_ART.duos?.[painted.id]?.[duo.scene] && duo.cats.every((id) => !state.catAccessories?.[id])
      ? painted.id : null;
  }

  function getActiveDuo(zone, visibleIds, now = Date.now()) {
    if (isArranging() || isShopPreviewActive()) return null;
    const duo = catDuoActs[zone];
    if (!duo) return null;
    return duo.cats.every((id, i) => visibleIds.includes(id) && isCatFreeToAct(id)
      && !(catActs[id]?.pose === 'walk' && catActs[id].until > now)
      && hasCatPose(id, CAT_DUO_SCENES[duo.scene][i])) ? duo : null;
  }

  // Two cats side by side, looking at each other
  function getCatDuoHtml(duo, delay) {
    const painted = getPaintedDuo(duo);
    if (painted) {
      const ratio = CAT_ART.duos[painted][duo.scene];
      return `<img class="cat-sprite" style="width:${(ratio * 100).toFixed(1)}%;margin-left:${((1 - ratio) * 50).toFixed(1)}%;animation-delay:${delay}" src="${catArtUrl('duos', `${painted}_${duo.scene}`)}" alt="" draggable="false" />`;
    }
    const overlap = 0.14;
    const parts = duo.cats.map((id, i) => {
      const pose = CAT_DUO_SCENES[duo.scene][i];
      const looksLeft = CAT_LOOKS_LEFT.includes(id);
      return { url: getCatPoseUrl(id, pose), ratio: getCatArtRatio(id, getCatPoseKey(id, pose)), flip: i === 0 ? looksLeft : !looksLeft };
    });
    const total = parts[0].ratio + parts[1].ratio - overlap;
    return parts.map((p, i) => `<img class="cat-sprite${i ? ' cat-sprite-mate' : ''}" style="width:${(p.ratio * 100).toFixed(1)}%;${i ? 'left' : 'margin-left'}:${((1 - total) * 50 + (i ? (parts[0].ratio - overlap) * 100 : 0)).toFixed(1)}%;${p.flip ? 'scale:-1 1;' : ''}animation-delay:${i ? `calc(${delay} - 1.7s)` : delay}" src="${p.url}" alt="" draggable="false" />`).join('');
  }

  function pickCatPose(catId) {
    const plan = CAT_POSE_PLAN.filter((p) => hasCatPose(catId, p.pose === 'walk' ? 'walk1' : p.pose));
    let roll = Math.random() * plan.reduce((sum, p) => sum + p.weight, 0);
    const chosen = plan.find((p) => { roll -= p.weight; return roll <= 0; }) || plan[0];
    return { pose: chosen.pose };
  }

  // A short stroll along the floor and back to the cat's own place
  function startCatWalk(spotEl, catId) {
    const wrap = spotEl.querySelector('.cat-sprite-wrap');
    const img = spotEl.querySelector('.cat-sprite');
    const stage = sceneStageEl?.offsetWidth || 0;
    if (!wrap || !img || !stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const left = parseFloat(spotEl.style.left) || 50;
    const bottom = parseFloat(spotEl.style.bottom) || 12;
    if (bottom > 17.5) return false;
    const goRight = left < 20 || (left < 80 && Math.random() < 0.5);
    const span = 9 + Math.random() * 9;
    const px = (span / 100) * stage * (goRight ? 1 : -1);
    const legMs = Math.round(span * 420);
    const mirrored = Boolean(state.roomTransforms?.[spotEl.dataset.editZone]?.[spotEl.dataset.editKey]?.flipX);
    const scale = Math.abs(state.roomTransforms?.[spotEl.dataset.editZone]?.[spotEl.dataset.editKey]?.scale || 1);
    catActs[catId] = { pose: 'walk', until: Date.now() + legMs * 2 + 1600 };
    spotEl.classList.add('cat-walking');
    let step = 0;
    const face = (right) => { img.style.scale = right !== mirrored ? '1 1' : '-1 1'; };
    const showStep = () => { step = step === 1 ? 2 : 1; setCatSprite(spotEl, catId, `walk${step}`); };
    const travel = (toPx) => {
      wrap.style.transition = `transform ${legMs}ms linear`;
      wrap.style.transform = `translateX(${(mirrored ? -toPx : toPx) / scale}px)`;
    };
    showStep();
    const legs = setInterval(() => {
      if (!spotEl.isConnected) { clearInterval(legs); return; }
      if (!spotEl.classList.contains('cat-paused')) showStep();
    }, 300);
    face(goRight);
    requestAnimationFrame(() => travel(px));
    setTimeout(() => {
      if (!spotEl.isConnected) return;
      spotEl.classList.add('cat-paused');
      setCatSprite(spotEl, catId, 'sit');
    }, legMs);
    setTimeout(() => {
      if (!spotEl.isConnected) return;
      spotEl.classList.remove('cat-paused');
      face(!goRight);
      travel(0);
    }, legMs + 1200);
    setTimeout(() => {
      clearInterval(legs);
      catActs[catId] = { pose: 'sit' };
      if (!spotEl.isConnected) return;
      spotEl.classList.remove('cat-walking');
      img.style.scale = '';
      wrap.style.transition = '';
      wrap.style.transform = '';
      setCatSprite(spotEl, catId, 'sit');
    }, legMs * 2 + 1300);
    return true;
  }

  // Kept pictures: a pose already loaded once is shown without waiting
  const catPictures = new Map();
  function loadCatPicture(url) {
    if (!catPictures.has(url)) {
      const pic = new Image();
      pic.src = url;
      const ready = pic.decode().then(() => { catPictures.get(url).done = true; });
      ready.catch(() => catPictures.delete(url));
      catPictures.set(url, { pic, ready, done: false });
    }
    return catPictures.get(url);
  }

  // The picture and its width change together, only when the new picture is loaded:
  // otherwise the old one is stretched to the new width for a moment
  function setCatSprite(spotEl, catId, pose) {
    const img = spotEl.querySelector('.cat-sprite');
    if (!img) return;
    const ratio = getCatArtRatio(catId, getCatPoseKey(catId, pose));
    const url = getCatPoseUrl(catId, pose);
    img.dataset.wanted = url;
    const show = () => {
      if (img.dataset.wanted !== url) return;
      img.src = url;
      img.style.width = `${(ratio * 100).toFixed(1)}%`;
      img.style.marginLeft = `${((1 - ratio) * 50).toFixed(1)}%`;
    };
    const picture = loadCatPicture(url);
    if (picture.done) show();
    else picture.ready.then(show, () => {});
  }

  // Gives every cat of the room a pose and keeps it for the whole calm period
  function ensureCatPoses(zone, ids, now = Date.now()) {
    if (isArranging() || isShopPreviewActive() || catwearPreview) return;
    const night = isRoomNightSleep(zone);
    const isWalking = (id) => catActs[id]?.pose === 'walk' && catActs[id].until > now;
    const slot = catPoseSlots[zone];
    const isNewSlot = !slot || slot.until <= now || slot.night !== night;
    if (isNewSlot) {
      catPoseSlots[zone] = { until: now + CAT_CALM_MS, night, walker: null };
      catDuoActs[zone] = Math.random() < 0.4 ? pickCatDuo(ids, night) : null;
    }
    ids.forEach((id) => {
      if (isWalking(id) || (!isNewSlot && catActs[id] && catActs[id].pose !== 'walk')) return;
      let next = pickCatPose(id);
      if (next.pose === 'walk') {
        if (isNewSlot && !night && !catPoseSlots[zone].walker && !catDuoActs[zone]?.cats.includes(id)) catPoseSlots[zone].walker = id;
        next = { pose: 'sit' };
      }
      catActs[id] = next;
    });
  }

  function tickCatPoses() {
    if (document.hidden || isArranging() || isShopPreviewActive() || catwearPreview) return;
    const zone = getPreviewRoom();
    const isBusy = () => [...catsLayerEl.querySelectorAll('.cat-spot[data-cat-id]')]
      .some((el) => el.classList.contains('cat-walking') || el.querySelector('.cat-bubble'));
    if (isBusy()) return;
    if (!catPoseSlots[zone] || catPoseSlots[zone].until <= Date.now()) renderCats();
    const slot = catPoseSlots[zone];
    if (!slot?.walker) return;
    const walker = slot.walker;
    slot.walker = null;
    const el = [...catsLayerEl.querySelectorAll('.cat-spot[data-cat-id]')].find((x) => x.dataset.catId === walker && !x.dataset.duoMate);
    if (!el || !isCatFreeToAct(walker) || slot.night) return;
    // The stroll starts when all its pictures are ready
    Promise.all(['walk1', 'walk2', 'sit'].map((pose) => loadCatPicture(getCatPoseUrl(walker, pose)).ready)).then(() => {
      if (el.isConnected && isCatFreeToAct(walker) && !isArranging() && !isShopPreviewActive() && !el.classList.contains('cat-walking')) startCatWalk(el, walker);
    }, () => {});
  }

  function renderCats(zoneOverride = null) {
    const now = Date.now();
    migrateCatPlaces();
    const zone = zoneOverride || getPreviewRoom();
    const visibleCats = Object.values(CATS).filter(
      (cat) => isCatUnlocked(cat.id) && isCatPresent(cat.id, now) && getCatRoom(cat.id, now) === zone
    );
    const pendingGift = state.catGifts?.pending || null;

    // v150: Center-Stage Live Cat Try-On — if previewing an accessory in Shop → Котикам,
    // bring that cat right in front of the player's eyes even if it's not currently visiting this room!
    const previewCatId = catwearPreview?.catId || null;
    const renderList = visibleCats.filter((c) => c.id !== previewCatId);

    ensureCatPoses(zone, visibleCats.map((c) => c.id), now);
    const placeByCat = assignCatPlaces(zone, renderList);
    // A cat on a stroll keeps its element, otherwise every redraw would throw it back to its place
    const strolling = new Set();
    [...catsLayerEl.children].forEach((el) => {
      const id = el.dataset.catId;
      const keep = !previewCatId && !isArranging() && el.classList.contains('cat-walking')
        && el.dataset.editZone === zone && el.dataset.editKey === `cat_place_${placeByCat[id]}` && isCatFreeToAct(id);
      if (keep) strolling.add(id);
      else el.remove();
    });
    const duo = previewCatId ? null : getActiveDuo(zone, renderList.map((c) => c.id), now);
    if (duo) {
      // Of the two places the friends take the one with more free floor around
      const leftOf = (n) => state.roomTransforms?.[zone]?.[`cat_place_${n}`]?.left ?? parseFloat(ROOM_CAT_SPOTS[zone][n - 1].left);
      const heroLeft = state.roomTransforms?.[zone]?.hero_avatar?.left ?? parseFloat(HERO_ROOM_SPOTS[zone]?.left);
      const around = [heroLeft, ...Object.keys(placeByCat).filter((id) => !duo.cats.includes(id)).map((id) => leftOf(placeByCat[id]))];
      const room = (n) => Math.min(...around.map((x) => Math.abs(x - leftOf(n))));
      const [a, b] = duo.cats.map((id) => placeByCat[id]);
      if (room(b) > room(a)) {
        placeByCat[duo.cats[0]] = b;
        placeByCat[duo.cats[1]] = a;
      }
    }
    const isLayoutMode = activeDrawer === 'layout';
    if (isLayoutMode) {
      const busy = new Set(Object.values(placeByCat));
      ROOM_CAT_SPOTS[zone].slice(0, MAX_CATS_PER_ROOM).forEach((spot, i) => {
        if (busy.has(i + 1)) return;
        const marker = document.createElement('div');
        const pinned = CATS[ensureCatPlacePins(zone)[i + 1]];
        marker.className = 'cat-place-marker';
        marker.style.left = spot.left;
        marker.style.bottom = spot.bottom;
        marker.style.width = spot.width;
        marker.innerHTML = `<img src="./assets/ui/ico-paw.png?v=163" alt="" draggable="false" /><span>${pinned ? pinned.name : `Место ${i + 1}`}</span>`;
        registerEditableProp(marker, zone, `cat_place_${i + 1}`, `Место ${i + 1}`);
        catsLayerEl.appendChild(marker);
      });
    }

    const catIds = Object.keys(CATS);
    renderList.forEach((cat) => {
      if (strolling.has(cat.id) || (duo && duo.cats[1] === cat.id)) return;
      const isDuo = Boolean(duo && duo.cats[0] === cat.id);
      const cState = state.cats[cat.id];
      const place = placeByCat[cat.id];
      const spot = ROOM_CAT_SPOTS[zone][place - 1];
      const bottomNum = parseFloat(spot.bottom) || 10;

      const spotEl = document.createElement('div');
      spotEl.className = 'cat-spot';
      spotEl.style.left = spot.left;
      spotEl.style.bottom = spot.bottom;
      spotEl.style.width = spot.width;
      // Subtle 2.5D depth sorting strictly below sunbeams (17) & light wash (18)
      spotEl.style.zIndex = String(bottomNum >= 20 ? 12 : (bottomNum >= 12 ? 13 : 14));
      spotEl.dataset.catId = cat.id;

      const pose = isDuo ? duo.scene : getCatPose(cat.id);
      const duoMate = isDuo ? CATS[duo.cats[1]] : null;
      const duoMateState = duoMate ? state.cats[duoMate.id] : null;
      const isNightAsleep = !cState.sulking && Boolean(cat.sleepImg) && (isRoomNightSleep(zone) || pose === 'sleep');
      const canPetGiftMain = !cState.sulking && now - (cState.lastPetAt || 0) >= CAT_PET_COOLDOWN_MS;
      const canPetGiftMate = Boolean(duoMateState && !duoMateState.sulking && now - (duoMateState.lastPetAt || 0) >= CAT_PET_COOLDOWN_MS);
      const canPetGift = canPetGiftMain || canPetGiftMate;
      const holdsGift = Boolean(pendingGift && (pendingGift.catId === cat.id || (duoMate && pendingGift.catId === duoMate.id)));
      if (canPetGift) spotEl.classList.add('has-gift');
      if (cState.sulking) spotEl.classList.add('cat-sulking');
      if (isNightAsleep) spotEl.classList.add('cat-sleeping');

      const accId = state.catAccessories?.[cat.id] || null;
      // Tied to the clock: a redraw continues the breath instead of starting it again
      const animDelayStr = `-${(performance.now() / 1000 + catIds.indexOf(cat.id) * 0.85).toFixed(2)}s`;
      const shownPose = cState.sulking ? 'sad' : (isNightAsleep ? 'sleep' : pose);
      if (duoMate) {
        spotEl.dataset.duoMate = duoMate.id;
        spotEl.title = `Нажми слева (${cat.name}) или справа (${duoMate.name}), чтобы погладить каждого`;
      }
      let spriteHtml = '';
      if (isDuo) {
        spriteHtml = getCatDuoHtml(duo, animDelayStr);
      } else {
        const ratio = getCatArtRatio(cat.id, getCatPoseKey(cat.id, shownPose));
        const url = ['sit', 'sad', 'sleep'].includes(shownPose)
          ? getCatDisplayImg(cat, accId, { sulking: cState.sulking, sleeping: isNightAsleep })
          : getCatPoseUrl(cat.id, shownPose);
        spriteHtml = `<img class="cat-sprite" style="width:${(ratio * 100).toFixed(1)}%;margin-left:${((1 - ratio) * 50).toFixed(1)}%;animation-delay:${animDelayStr}" src="${url}" alt="${cat.name}" draggable="false" />`;
      }

      const giftBadgeHtml = holdsGift
        ? `<button type="button" class="cat-gift-badge${pendingGift.kind === 'puzzle' ? ' is-puzzle' : ''}" data-collect-cat-gift="1">${pendingGift.kind === 'puzzle' ? '🧩 Пазлик!' : '🎁 Подарок!'}</button>`
        : '';

      spotEl.innerHTML = `
        ${giftBadgeHtml}
        ${cState.sulking ? '<div class="cat-sulk-badge" aria-hidden="true">😿 грустит</div>' : ''}
        ${isNightAsleep ? `<div class="cat-sleep-zzz" aria-hidden="true"><span class="zzz-1">z</span><span class="zzz-2">z</span><span class="zzz-3">Z</span></div>` : ''}
        <div class="cat-sprite-wrap">
          <div class="cat-ground-shadow" aria-hidden="true"></div>
          ${spriteHtml}
        </div>
        <div class="cat-tag">${duoMate ? `${cat.name} и ${duoMate.name}${isNightAsleep ? ' 💤' : ''}` : cState.sulking ? `😿 ${cat.name} обидел${cat.female ? 'ась' : 'ся'} · дай вкусняшку` : (isNightAsleep ? `${cat.name} 💤` : `${cat.name} ${cState.permanent ? '♥' : '· ' + formatDuration(cState.presentUntil - now)}`)}</div>
      `;

      const giftBtn = spotEl.querySelector('[data-collect-cat-gift]');
      if (giftBtn) {
        giftBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          collectCatGift();
        });
      }

      spotEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isArranging()) return;
        if (holdsGift) {
          collectCatGift();
          return;
        }
        if (duoMate) {
          const rect = spotEl.getBoundingClientRect();
          const hasMateSprite = Boolean(spotEl.querySelector('.cat-sprite-mate'));
          const isMateClick = e.target?.classList?.contains('cat-sprite-mate')
            ? true
            : (hasMateSprite && e.target?.classList?.contains('cat-sprite')
              ? false
              : (e.clientX - rect.left) >= rect.width / 2);
          petCat(isMateClick ? duoMate.id : cat.id, spotEl, isMateClick ? 'right' : 'left');
          return;
        }
        petCat(cat.id, spotEl);
      });

      registerEditableProp(spotEl, zone, `cat_place_${place}`, `Место ${place} · ${cat.name}`);
      catsLayerEl.appendChild(spotEl);
    });

    // Render live center-stage try-on cat right in front of the user's eyes!
    if (previewCatId && CATS[previewCatId] && isCatUnlocked(previewCatId)) {
      const pCat = CATS[previewCatId];
      const pAccObj = getCatAccessoryById(catwearPreview.accId);
      const pSpotEl = document.createElement('div');
      pSpotEl.className = 'cat-spot cat-preview-stage';
      pSpotEl.dataset.catId = pCat.id;
      pSpotEl.dataset.previewCat = '1';
      const pImgUrl = getCatDisplayImg(pCat, catwearPreview.accId, { sulking: false, sleeping: false });
      pSpotEl.innerHTML = `
        <div class="cat-sprite-wrap">
          <div class="cat-ground-shadow" aria-hidden="true"></div>
          <img class="cat-sprite" style="width:${(getCatArtRatio(pCat.id, catwearPreview.accId || 'sit') * 100).toFixed(1)}%;margin-left:${((1 - getCatArtRatio(pCat.id, catwearPreview.accId || 'sit')) * 50).toFixed(1)}%" src="${pImgUrl}" alt="${pCat.name}" draggable="false" />
        </div>
        <div class="cat-tag">👀 Примерка · ${pCat.name}${pAccObj ? ` (${pAccObj.icon})` : ''}</div>
      `;
      catsLayerEl.appendChild(pSpotEl);
    }
  }

  function petCat(catId, spotEl, duoSide = null) {
    if (isShopPreviewActive()) return;
    const cat = CATS[catId];
    const cState = state.cats[catId];
    const now = Date.now();
    SFX.pet();
    if (window.ConservatoryMusic && state.musicOn) {
      window.ConservatoryMusic.playCozyPurr(true);
    }

    spotEl.classList.remove('petted');
    void spotEl.offsetWidth;
    spotEl.classList.add('petted');
    if (spotEl._petTimer) clearTimeout(spotEl._petTimer);
    spotEl._petTimer = setTimeout(() => {
      spotEl.classList.remove('petted');
    }, 580);

    // Speech bubble (in a duo, each cat keeps its own bubble on its own side)
    const existingBubble = duoSide
      ? spotEl.querySelector(`.cat-bubble[data-duo-side="${duoSide}"]`)
      : spotEl.querySelector('.cat-bubble');
    if (existingBubble) existingBubble.remove();
    const bubble = document.createElement('div');
    bubble.className = `cat-bubble${duoSide ? ` cat-bubble-${duoSide}` : ''}`;
    if (duoSide) bubble.dataset.duoSide = duoSide;
    const namePrefix = duoSide ? `${cat.name}: ` : '';
    if (cState.sulking) {
      bubble.textContent = `${namePrefix}Фырк… меня 48ч не гладили! Дай вкусняшку в «🐱 Коты», и я сразу растаю…`;
      spotEl.appendChild(bubble);
      setTimeout(() => bubble.remove(), 3800);
      return;
    }
    if (spotEl.classList.contains('cat-sleeping')) {
      const sleepyQuotes = [
        'Мррр… з-з-з… тихонько мурчит сквозь сон 🌙',
        'Сквозь сон потягивает лапки и улыбается… 💤',
        'Мр-р-р… снится тёплая оранжерея и вкусняшки ✨'
      ];
      bubble.textContent = namePrefix + sleepyQuotes[Math.floor(Math.random() * sleepyQuotes.length)];
    } else {
      bubble.textContent = namePrefix + cat.quotes[Math.floor(Math.random() * cat.quotes.length)];
    }
    spotEl.appendChild(bubble);
    setTimeout(() => bubble.remove(), 3600);

    const fxOffsetX = duoSide === 'left' ? -4.5 : (duoSide === 'right' ? 4.5 : 0);
    const fxTopPct = 100 - (parseFloat(spotEl.style.bottom) || parseFloat(cat.spot.bottom)) - 14;
    const fxLeftPct = (parseFloat(spotEl.style.left) || parseFloat(cat.spot.left)) + fxOffsetX;

    if (now - (cState.lastPetAt || 0) >= CAT_PET_COOLDOWN_MS) {
      cState.lastPetAt = now;
      state.lastCatCareAt = now;
      const trustGain = 4 + state.upgrades.cozyCushions;
      const isCatThemeDay = getTodayCafeTheme(now).id === 'cat_day';
      const catDayExtraCoin = isCatThemeDay ? 1 : 0;
      const bonusCoins = (cState.permanent
        ? 3
        : Math.round((4 + state.upgrades.cozyCushions * 2) * getQuizCoinMultiplier())) + catDayExtraCoin;
      state.coins += bonusCoins;
      addEarnedCoinsStat(bonusCoins);
      const petStats = ensureStateStats();
      petStats.catCareActions = (petStats.catCareActions || 0) + 1;
      advanceWeeklyGoal('wk_cats', 1);
      advanceDailyTask('pet');
      let sunGift = 0;
      if (cState.trust < CAT_MAX_TRUST) {
        cState.trust = Math.min(CAT_MAX_TRUST, cState.trust + trustGain);
        if (cState.trust >= CAT_MAX_TRUST && !cState.permanent) {
          cState.permanent = true;
          showToast(`💖 ${cat.name} полностью доверяет тебе и остал${cat.female ? 'ась' : 'ся'} жить в оранжерее навсегда!`);
          enqueueCatTamedCelebration(cat.id);
        }
      } else if (cState.permanent) {
        // Permanent cats (100/100 trust): reward petting with exact +3 coins & +1 sunlight!
        sunGift = 1;
        state.sunlight = (state.sunlight || 0) + sunGift;
      }
      addXp(8);
      const duoIds = [spotEl.dataset.catId, spotEl.dataset.duoMate].filter(Boolean);
      const stillReady = duoIds.some((id) => {
        const st = state.cats[id];
        return st && !st.sulking && now - (st.lastPetAt || 0) >= CAT_PET_COOLDOWN_MS;
      });
      if (!stillReady) spotEl.classList.remove('has-gift');
      spawnFx(
        fxLeftPct,
        fxTopPct,
        sunGift > 0
          ? `${namePrefix}+${bonusCoins} 🪙 · +${sunGift} ☀️ · 💖`
          : `${namePrefix}♥ +${trustGain} доверия · +${bonusCoins} 🪙`
      );
      renderHud();
      renderZoneTabs();
      checkAchievementToast();
      if (activeDrawer === 'cats' || activeDrawer === 'album') renderDrawerContent();
      saveState();
    } else {
      const waitMin = Math.ceil((CAT_PET_COOLDOWN_MS - (now - (cState.lastPetAt || 0))) / 60000);
      spawnFx(
        fxLeftPct,
        fxTopPct,
        `${namePrefix}♥ мрр… (доверие через ${waitMin}м)`
      );
    }
  }

  function buyHolidayTreat(treatId, qty = 1) {
    const tr = getHolidayTreatById(treatId);
    if (!tr) return false;
    const cost = tr.price * qty;
    if (Math.floor(state.coins) < cost) {
      showToast(`Нужно ${cost} 🪙 для «${tr.name}»!`);
      return false;
    }
    state.coins -= cost;
    if (!state.holidayTreats || typeof state.holidayTreats !== 'object') state.holidayTreats = {};
    state.holidayTreats[tr.id] = (state.holidayTreats[tr.id] || 0) + qty;
    SFX.coin();
    renderHud();
    saveState();
    return true;
  }

  function feedCatWithHolidayTreat(catId, treatId, autoBuy = false) {
    const cat = CATS[catId];
    const tr = getHolidayTreatById(treatId);
    const cState = state.cats[catId];
    if (!cat || !tr || !cState) return;
    const now = Date.now();
    if (!cState.sulking && now - (cState.lastTreatAt || 0) < CAT_TREAT_COOLDOWN_MS) {
      const waitMin = Math.ceil((CAT_TREAT_COOLDOWN_MS - (now - cState.lastTreatAt)) / 60000);
      showToast(`${cat.name} пока сыт${cat.female ? 'а' : ''} — угости через ${waitMin} мин.`);
      return;
    }
    if (!state.holidayTreats || typeof state.holidayTreats !== 'object') state.holidayTreats = {};
    if ((state.holidayTreats[tr.id] || 0) <= 0) {
      if (!autoBuy || !buyHolidayTreat(tr.id, 1)) return;
    }
    state.holidayTreats[tr.id] = Math.max(0, (state.holidayTreats[tr.id] || 1) - 1);
    cState.lastTreatAt = now;
    advanceDailyTask('feed');
    state.lastCatCareAt = now;
    const hStats = ensureStateStats();
    hStats.catCareActions = (hStats.catCareActions || 0) + 1;
    const wasSulking = Boolean(cState.sulking);
    cState.sulking = false;
    const isFav = Array.isArray(tr.favCats) && tr.favCats.includes(catId);
    const trustGain = isFav ? 20 : 14;
    const wasPresent = isCatPresent(catId, now);
    const wasPermanent = Boolean(cState.permanent);
    if (cState.trust < CAT_MAX_TRUST) {
      cState.trust = Math.min(CAT_MAX_TRUST, cState.trust + trustGain);
      if (cState.trust >= CAT_MAX_TRUST) cState.permanent = true;
    }
    const stayMinutes = (isFav ? 75 : 55) + state.upgrades.cozyCushions * 10;
    cState.presentUntil = Math.max(now, cState.presentUntil || 0) + stayMinutes * 60 * 1000;
    summonCatToRoom(catId, state.currentZone, { silent: true });
    openTreatCatId = null;
    addXp(isFav ? 24 : 18);
    SFX.sunburst();
    if (window.ConservatoryMusic && state.musicOn) {
      if (!wasPresent && typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      } else {
        window.ConservatoryMusic.playCozyPurr(true);
      }
    }
    if (wasSulking) {
      showToast(`🎄💖 ${cat.name} растаял${cat.female ? 'а' : ''} от новогоднего угощения «${tr.name}»!`);
    } else if (cState.permanent && !wasPermanent) {
      showToast(`🎄💖 ${cat.name} в восторге от «${tr.name}» и теперь живёт с тобой навсегда!`);
      enqueueCatTamedCelebration(cat.id);
    } else {
      showToast(`🎄 ${cat.name} в восторге от новогоднего угощения «${tr.name}»! (+${trustGain} ♥ доверия, ${cState.trust}/${CAT_MAX_TRUST})`);
    }
    renderHud();
    renderCats();
    renderZoneTabs();
    checkAchievementToast();
    renderDrawerContent();
    saveState();
  }

  function feedCatWithGourmetTreat(catId) {
    const cat = CATS[catId];
    const cState = state.cats[catId];
    if (!cat || !cState) return;
    const now = Date.now();
    if (!cState.sulking && now - (cState.lastTreatAt || 0) < CAT_TREAT_COOLDOWN_MS) {
      const waitMin = Math.ceil((CAT_TREAT_COOLDOWN_MS - (now - cState.lastTreatAt)) / 60000);
      showToast(`${cat.name} пока сыт${cat.female ? 'а' : ''} — угости через ${waitMin} мин.`);
      return;
    }
    if ((state.dishes?.catTreat || 0) <= 0) {
      showToast('Испеки «Сливочное печенье для котов» на 🍲 Кухне!');
      return;
    }
    state.dishes.catTreat -= 1;
    cState.lastTreatAt = now;
    advanceDailyTask('feed');
    state.lastCatCareAt = now;
    const gourmetStats = ensureStateStats();
    gourmetStats.catCareActions = (gourmetStats.catCareActions || 0) + 1;
    const wasSulking = Boolean(cState.sulking);
    cState.sulking = false;
    const wasPresent = isCatPresent(catId, now);
    const wasPermanent = cState.permanent;
    if (cState.trust < CAT_MAX_TRUST) {
      cState.trust = Math.min(CAT_MAX_TRUST, cState.trust + 18);
      if (cState.trust >= CAT_MAX_TRUST) cState.permanent = true;
    }
    const stayMinutes = 60 + state.upgrades.cozyCushions * 10;
    cState.presentUntil = Math.max(now, cState.presentUntil || 0) + stayMinutes * 60 * 1000;
    summonCatToRoom(catId, state.currentZone, { silent: true });
    openTreatCatId = null;
    addXp(18);
    SFX.sunburst();
    if (window.ConservatoryMusic && state.musicOn) {
      if (!wasPresent && typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      } else {
        window.ConservatoryMusic.playCozyPurr(true);
      }
    }
    if (wasSulking) {
      showToast(`💖 ${cat.name} растаял${cat.female ? 'а' : ''} от печенья, простил${cat.female ? 'а' : ''} обиду и снова мурчит рядом!`);
    } else if (cState.permanent && !wasPermanent) {
      showToast(`💖 ${cat.name} в восторге от печенья с кухни и теперь живёт во всех твоих комнатах навсегда!`);
      enqueueCatTamedCelebration(cat.id);
    } else {
      showToast(`🐱 ${cat.name} в полном восторге от печенья с кухни! (+18 ♥ доверия, ${cState.trust}/${CAT_MAX_TRUST})`);
    }
    renderHud();
    renderCats();
    renderZoneTabs();
    checkAchievementToast();
    renderDrawerContent();
    saveState();
  }

  function getTreatEffect(catId, plantId) {
    const cat = CATS[catId];
    const isFav = cat && cat.favPlant === plantId;
    const baseByPlant = {
      lavender:    { trust: 2,  stayMin: 20, xp: 4 },
      chamomile:   { trust: 3,  stayMin: 22, xp: 5 },
      tulip:       { trust: 3,  stayMin: 24, xp: 5 },
      strawberry:  { trust: 3,  stayMin: 25, xp: 5 },
      blueberry:   { trust: 4,  stayMin: 27, xp: 6 },
      lemon:       { trust: 4,  stayMin: 28, xp: 6 },
      peony:       { trust: 4,  stayMin: 30, xp: 6 },
      hydrangea:   { trust: 6,  stayMin: 34, xp: 8 },
      tomato:      { trust: 5,  stayMin: 35, xp: 7 },
      peachTree:   { trust: 7,  stayMin: 38, xp: 9 },
      sakura:      { trust: 8,  stayMin: 40, xp: 10 },
      starflower:  { trust: 9,  stayMin: 42, xp: 11 },
      lotus:       { trust: 10, stayMin: 45, xp: 12 },
      rainbowRose: { trust: 11, stayMin: 48, xp: 14 }
    };
    const favBonus = {
      lavender:    { trust: 11, stayMin: 45, xp: 12 },
      strawberry:  { trust: 12, stayMin: 45, xp: 12 },
      tulip:       { trust: 12, stayMin: 45, xp: 12 },
      blueberry:   { trust: 13, stayMin: 48, xp: 13 },
      peony:       { trust: 13, stayMin: 45, xp: 12 },
      hydrangea:   { trust: 14, stayMin: 50, xp: 14 },
      tomato:      { trust: 14, stayMin: 45, xp: 12 },
      peachTree:   { trust: 15, stayMin: 52, xp: 15 },
      starflower:  { trust: 16, stayMin: 55, xp: 18 },
      rainbowRose: { trust: 18, stayMin: 60, xp: 20 }
    };
    // Plants without a hand-tuned entry scale with growing time: the longer it grows, the more a cat values it.
    const growMin = (PLANTS[plantId]?.growSec || 0) / 60;
    const growTrust = Math.max(2, Math.round(growMin <= 120 ? growMin / 11 : 11 + (growMin - 120) / 40));
    const growBase = { trust: growTrust, stayMin: Math.min(60, Math.round(20 + growTrust * 2.4)), xp: Math.min(20, Math.round(growTrust * 1.15) + 2) };
    const growFav = { trust: Math.max(12, growTrust + 6), stayMin: Math.max(45, growBase.stayMin), xp: Math.max(12, growBase.xp) };
    const cfg = isFav ? (favBonus[plantId] || growFav) : (baseByPlant[plantId] || growBase);
    return { ...cfg, isFav };
  }

  function feedCat(catId, plantId) {
    const cat = CATS[catId];
    const plant = PLANTS[plantId];
    const cState = state.cats[catId];
    if (!cat || !plant || !cState) return;
    const now = Date.now();

    if (!cState.sulking && now - (cState.lastTreatAt || 0) < CAT_TREAT_COOLDOWN_MS) {
      const waitMin = Math.ceil((CAT_TREAT_COOLDOWN_MS - (now - cState.lastTreatAt)) / 60000);
      showToast(`${cat.name} пока сыт${cat.female ? 'а' : ''} — угости через ${waitMin} мин.`);
      return;
    }
    if ((state.basket[plantId] || 0) < CAT_TREAT_COST_QTY) {
      showToast(`Нужно ${CAT_TREAT_COST_QTY} шт. «${plant.name}» в корзинке.`);
      return;
    }

    const eff = getTreatEffect(catId, plantId);
    state.basket[plantId] -= CAT_TREAT_COST_QTY;
    cState.lastTreatAt = now;
    advanceDailyTask('feed');
    state.lastCatCareAt = now;
    const treatStats = ensureStateStats();
    treatStats.catCareActions = (treatStats.catCareActions || 0) + 1;
    const wasSulking = Boolean(cState.sulking);
    cState.sulking = false;

    const wasPresent = isCatPresent(catId, now);
    const wasPermanent = cState.permanent;
    if (cState.trust < CAT_MAX_TRUST) {
      cState.trust = Math.min(CAT_MAX_TRUST, cState.trust + eff.trust);
      if (cState.trust >= CAT_MAX_TRUST) cState.permanent = true;
    }

    const stayMinutes = eff.stayMin + state.upgrades.cozyCushions * 10;
    cState.presentUntil = Math.max(now, cState.presentUntil || 0) + stayMinutes * 60 * 1000;
    summonCatToRoom(catId, state.currentZone, { silent: true });
    openTreatCatId = null;

    addXp(eff.xp);
    SFX.pet();
    if (window.ConservatoryMusic && state.musicOn) {
      if (!wasPresent && typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      } else {
        window.ConservatoryMusic.playCozyPurr(true);
      }
    }

    if (wasSulking) {
      showToast(`💖 ${cat.name} схрумкал${cat.female ? 'а' : ''} «${plant.name}», простил${cat.female ? 'а' : ''} обиду и снова дарит свои бонусы!`);
    } else if (cState.permanent && !wasPermanent) {
      showToast(`💖 ${cat.name} в восторге и теперь живёт в твоей оранжерее навсегда!`);
      enqueueCatTamedCelebration(cat.id);
    } else if (eff.isFav) {
      showToast(`💖 ${cat.name} обожает «${plant.name}»! (+${eff.trust} доверия, ${cState.trust}/${CAT_MAX_TRUST} · +${eff.xp} XP)`);
    } else {
      showToast(`🐱 ${cat.name} вежливо похрустел${cat.female ? 'а' : ''} «${plant.name}» (+${eff.trust} доверия, ${cState.trust}/${CAT_MAX_TRUST} · любимое: ${PLANTS[cat.favPlant].name})`);
    }

    renderHud();
    renderCats();
    checkAchievementToast();
    renderDrawerContent();
    saveState();
  }

  function lureCatWithSun(catId) {
    const cat = CATS[catId];
    const cState = state.cats[catId];
    const now = Date.now();

    if (state.sunlight < cat.lureSunCost) {
      showToast(`Нужно ${cat.lureSunCost} ☀️ — сдай задачу, чтобы получить свет.`);
      return;
    }
    state.sunlight -= cat.lureSunCost;
    const lureStats = ensureStateStats();
    lureStats.catCareActions = (lureStats.catCareActions || 0) + 1;
    const wasPermanentLure = Boolean(cState.permanent);
    if (cState.trust < CAT_MAX_TRUST) {
      cState.trust = Math.min(CAT_MAX_TRUST, cState.trust + 3);
      if (cState.trust >= CAT_MAX_TRUST) cState.permanent = true;
    }
    if (cState.permanent && !wasPermanentLure) {
      enqueueCatTamedCelebration(cat.id);
    }

    const stayMinutes = 35 + state.upgrades.cozyCushions * 10;
    cState.presentUntil = Math.max(now, cState.presentUntil || 0) + stayMinutes * 60 * 1000;
    summonCatToRoom(catId, state.currentZone, { silent: true });
    const landedZone = getCatRoom(catId, now);
    SFX.pet();
    if (window.ConservatoryMusic && state.musicOn) {
      if (typeof window.ConservatoryMusic.playCatArrival === 'function') {
        window.ConservatoryMusic.playCatArrival();
      } else {
        window.ConservatoryMusic.playCozyPurr(true);
      }
    }
    showToast(`🐱 ${cat.name} приш${cat.female ? 'ла' : 'ёл'} в «${ZONES[landedZone]?.name || 'Оранжерею'}» на ${stayMinutes} мин!`);
    renderHud();
    renderCats();
    renderZoneTabs();
    checkAchievementToast();
    renderDrawerContent();
    saveState();
  }

  // ===== Quick Pot Popover (Greenhouse) & Garden Bed Popover (Ogorod) =====
  function formatGrowHoursOrMins(growSec) {
    const mins = Math.round(growSec / 60);
    if (mins < 60) return `${mins} мин`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}ч ${m}м` : `${h} ч`;
  }

  function plantInGardenBed(bedIdx, plantId) {
    const plant = PLANTS[plantId];
    if (!plant || !plant.gardenOnly || !isPlantUnlocked(plantId)) return;
    if (!Array.isArray(state.gardenBeds) || !state.gardenBeds[bedIdx] || state.gardenBeds[bedIdx].plantId) return;
    if (!requireActiveSession('посадить овощ на грядке')) return;
    if (state.sunlight < plant.seedCost) {
      showToast(`Нужно ${plant.seedCost} ☀️ — сдай задачу, чтобы получить солнечный свет.`);
      return;
    }
    state.sunlight -= plant.seedCost;
    state.gardenBeds[bedIdx] = { plantId, progress: 0.02, readyAt: 0, wilted: false };
    closePotPopover();
    SFX.plant();
    advanceDailyTask('plant');
    showToast(`🥕 Посажено в грядку: «${plant.name}» (${formatGrowHoursOrMins(plant.growSec)})!`);
    renderHud();
    if (state.currentZone === 'ogorod') renderRoomScene('ogorod');
    if (activeDrawer) renderDrawerContent();
    saveState();
    checkAutoSleepSession();
  }

  function inspectGrowingGardenBed(bedIdx, slotEl) {
    if (isShopPreviewActive()) return;
    const bed = state.gardenBeds?.[bedIdx];
    if (!bed || !bed.plantId || bed.progress >= 1) return;
    const plant = PLANTS[bed.plantId];
    if (!plant) return;

    slotEl.classList.remove('watered');
    void slotEl.offsetWidth;
    slotEl.classList.add('watered');

    if ((state.breakWatersLeft || 0) > 0) {
      if (!requireActiveSession('полить грядку')) return;
      state.breakWatersLeft -= 1;
      const waterStats = ensureStateStats();
      waterStats.totalWaters = (waterStats.totalWaters || 0) + 1;
      advanceDailyTask('water');
      const waterPct = 8 + getWateringCanBonus();
      bed.progress = Math.min(1, bed.progress + waterPct / 100);
      addXp(3);
      SFX.water();
      spawnFx(parseFloat(slotEl.style.left) || 60, 100 - (parseFloat(slotEl.style.bottom) || 30) - 10, `💧 Полив +${waterPct}% (в лейке: ${state.breakWatersLeft})`);
      if (bed.progress >= 1 || state.breakWatersLeft === 0 || bed.progress >= 0.55) {
        renderRoomScene('ogorod');
      } else {
        updateRoomTimersOnly('ogorod');
      }
      renderHud();
      checkAchievementToast();
      saveState();
      checkAutoSleepSession();
      return;
    }

    const remainingSec = Math.ceil(((1 - bed.progress) * plant.growSec) / getGrowthSpeedMultiplier());
    spawnFx(
      parseFloat(slotEl.style.left) || 60,
      100 - (parseFloat(slotEl.style.bottom) || 30) - 10,
      isSunboostActive()
        ? `☀️ Грядка ×2 · ещё ${formatGrowTime(remainingSec)}`
        : `🌱 Зреет в земле · ещё ${formatGrowTime(remainingSec)}`
    );
  }

  function harvestGardenBed(bedIdx) {
    const bed = state.gardenBeds?.[bedIdx];
    if (!bed || !bed.plantId || bed.progress < 1) return;
    const plant = PLANTS[bed.plantId];
    if (!plant) return;
    if (bed.wilted) {
      state.gardenBeds[bedIdx] = { plantId: null, progress: 0, readyAt: 0, wilted: false };
      SFX.plant();
      showToast(`🥀 Завядший овощ «${plant.name}» убран — грядка снова свободна!`);
      renderHud();
      renderRoomScene('ogorod');
      if (activeDrawer) renderDrawerContent();
      saveState();
      return;
    }
    if (!requireActiveSession('собрать урожай с грядки')) return;
    const doubleChance = (state.upgrades.richSoil || 0) * 0.08;
    const isDouble = Math.random() < doubleChance;
    const yieldCount = plant.harvestYield * (isDouble ? 2 : 1);
    const shinyChance = 0.03;
    const isShiny = Math.random() < shinyChance;
    const coinGain = Math.round(plant.harvestCoins * getQuizCoinMultiplier() * getOgorodHarvestCoinMult() * (isShiny ? 2 : 1));

    state.basket[plant.id] = (state.basket[plant.id] || 0) + yieldCount;
    state.totalHarvests = (state.totalHarvests || 0) + 1;
    const gStats = ensureStateStats();
    gStats.gardenHarvests = (gStats.gardenHarvests || 0) + 1;
    if (isShiny) gStats.shinyHarvests = (gStats.shinyHarvests || 0) + 1;
    advanceWeeklyGoal('wk_harvest', 1);
    advanceDailyTask('beds');
    state.coins += coinGain;
    addEarnedCoinsStat(coinGain);
    state.gardenBeds[bedIdx] = { plantId: null, progress: 0, readyAt: 0, wilted: false };
    addXp(plant.xp);
    if (isShiny) SFX.sunburst(); else SFX.harvest();

    const bedEl = roomLayerEl?.querySelector(`.garden-bed-slot[data-bed-idx="${bedIdx}"]`);
    spawnFx(
      parseFloat(bedEl?.style.left) || 62,
      100 - (parseFloat(bedEl?.style.bottom) || 30) - 10,
      `${isShiny ? '🌟 Сияющий ★! ' : ''}${isDouble ? '✨ ×2! ' : ''}+${yieldCount} ${plant.name} · +${coinGain} 🪙`
    );
    showToast(isShiny
      ? `🌟 Сияющий урожай ★ с грядки: +${yieldCount} «${plant.name}» и ×2 монет (+${coinGain} 🪙, +${plant.xp} XP)!`
      : `🥕 Собрано с грядки: +${yieldCount} «${plant.name}», +${coinGain} 🪙 и +${plant.xp} XP!`);

    syncRoomVisitors();
    renderHud();
    renderRoomScene('ogorod');
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();
  }

  function openGardenBedPopover(bedIdx, slotEl) {
    activePotIndex = bedIdx;
    popoverListEl.innerHTML = '';

    Object.values(PLANTS).filter((p) => isPlantUnlocked(p.id) && p.gardenOnly).forEach((plant) => {
      const stockQty = state.basket?.[plant.id] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'popover-seed-btn';
      btn.disabled = state.sunlight < plant.seedCost;
      btn.innerHTML = `
        <img src="${plant.img}" alt="${escapeHtml(plant.name)}" />
        <strong>${escapeHtml(plant.name)}</strong>
        <span>${plant.seedCost} ☀️ · ${formatGrowHoursOrMins(plant.growSec)} · +${plant.harvestCoins} 🪙</span>
        <span class="seed-stock-badge${stockQty === 0 ? ' is-empty' : ''}">🧺 В запасе: ${stockQty}</span>
      `;
      btn.addEventListener('click', () => plantInGardenBed(bedIdx, plant.id));
      popoverListEl.appendChild(btn);
    });

    potPopoverEl.hidden = false;
    if (deviceMode === 'phone') {
      const popW = Math.min(potPopoverEl.offsetWidth || 340, window.innerWidth - 20);
      const popH = Math.min(potPopoverEl.offsetHeight || 420, Math.round(window.innerHeight * 0.68));
      potPopoverEl.style.left = `${Math.max(10, Math.round((window.innerWidth - popW) / 2))}px`;
      potPopoverEl.style.top = `${Math.max(92, Math.round((window.innerHeight - popH) / 2))}px`;
    } else {
      const rect = slotEl.getBoundingClientRect();
      const popW = potPopoverEl.offsetWidth || 348;
      const popH = Math.min(potPopoverEl.offsetHeight || 420, Math.round(window.innerHeight * 0.72));
      const left = Math.max(16, Math.min(window.innerWidth - popW - 16, rect.left + rect.width / 2 - popW / 2));
      let top = rect.top - popH - 12;
      if (top < 108) top = Math.min(window.innerHeight - popH - 18, Math.max(108, rect.bottom + 10));
      potPopoverEl.style.left = `${Math.round(left)}px`;
      potPopoverEl.style.top = `${Math.round(top)}px`;
    }
  }

  function openPotPopover(potIdx, slotEl) {
    activePotIndex = potIdx;
    popoverListEl.innerHTML = '';

    Object.values(PLANTS).filter((p) => isPlantUnlocked(p.id) && !p.gardenOnly).forEach((plant) => {
      const stockQty = state.basket?.[plant.id] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'popover-seed-btn';
      btn.disabled = state.sunlight < plant.seedCost;
      btn.innerHTML = `
        <img src="${plant.img}" alt="${plant.name}" />
        <strong>${plant.name}</strong>
        <span>${plant.seedCost} ☀️ · ${Math.round(plant.growSec / 60)} мин</span>
        <span class="seed-stock-badge${stockQty === 0 ? ' is-empty' : ''}">🧺 В запасе: ${stockQty}</span>
      `;
      btn.addEventListener('click', () => plantInPot(potIdx, plant.id));
      popoverListEl.appendChild(btn);
    });

    potPopoverEl.hidden = false;
    if (deviceMode === 'phone') {
      const popW = Math.min(potPopoverEl.offsetWidth || 340, window.innerWidth - 20);
      const popH = Math.min(potPopoverEl.offsetHeight || 420, Math.round(window.innerHeight * 0.68));
      potPopoverEl.style.left = `${Math.max(10, Math.round((window.innerWidth - popW) / 2))}px`;
      potPopoverEl.style.top = `${Math.max(92, Math.round((window.innerHeight - popH) / 2))}px`;
    } else {
      const rect = slotEl.getBoundingClientRect();
      const popW = potPopoverEl.offsetWidth || 348;
      const popH = Math.min(potPopoverEl.offsetHeight || 420, Math.round(window.innerHeight * 0.72));
      const left = Math.max(16, Math.min(window.innerWidth - popW - 16, rect.left + rect.width / 2 - popW / 2));
      let top = rect.top - popH - 12;
      if (top < 108) top = Math.min(window.innerHeight - popH - 18, Math.max(108, rect.bottom + 10));
      potPopoverEl.style.left = `${Math.round(left)}px`;
      potPopoverEl.style.top = `${Math.round(top)}px`;
    }
  }

  function closePotPopover() {
    potPopoverEl.hidden = true;
    activePotIndex = null;
  }

  // ===== Side Drawer =====
  function openDrawer(type, shopRoom = null) {
    if (isShopPreviewActive() && type !== 'shop') return;
    const wasFurniture = activeDrawer === 'layout';
    const wasUpgrades = activeDrawer === 'shop' && activeShopRoom === 'upgrades';
    // v150: Seamless routing of legacy drawer keys into unified Album & Shop!
    if (type === 'cats') {
      activeAlbumTab = 'cats';
      type = 'album';
    } else if (type === 'cafe') {
      activeAlbumTab = 'guests';
      type = 'album';
    } else if (type === 'upgrades') {
      activeShopRoom = 'upgrades';
      type = 'shop';
    } else if (type === 'shop') {
      activeShopRoom = shopRoom || state.currentZone || 'greenhouse';
    }
    const isUpgrades = type === 'shop' && activeShopRoom === 'upgrades';
    if (activeDrawer === type && wasUpgrades === isUpgrades && !shopRoom) {
      closeDrawer();
      return;
    }
    activeDrawer = type;
    closePotPopover();
    selectLayoutItem(null, null);
    syncSidePanel();
    sideDrawerEl.classList.add('open');
    sideDrawerEl.setAttribute('aria-hidden', 'false');
    const toolKey = type === 'shop' && !isArranging() ? 'album' : type;
    document.querySelectorAll('.tool-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.drawer === toolKey);
    });
    syncJournalRibbonTabs();
    renderDrawerContent();
    if (activeDrawer === 'layout' || wasFurniture) renderCats();
  }

  // Everything that can be tried on lives in the side panel next to the room: furniture, bought things and the shop.
  // Upgrades, backgrounds and music stay in the journal.
  function isArranging() {
    return activeDrawer === 'layout' || (activeDrawer === 'shop' && activeShopRoom !== 'upgrades');
  }

  let sidePanelOn = false;
  function syncSidePanel() {
    const on = isArranging();
    sceneStageEl?.classList.toggle('layout-edit-mode', on);
    appEl?.classList.toggle('layout-editing', on);
    if (on) initLayoutCanvasDrag();
    if (on !== sidePanelOn) {
      sidePanelOn = on;
      if (!on) selectLayoutItem(null, null);
      renderCats();
    }
    syncStageRect();
  }

  // A room without this view (the garden has no plain sky) gets its default one
  function getRoomViewFor(zoneId, bgId) {
    return ROOM_BACKGROUNDS[zoneId].some((b) => b.id === bgId) ? bgId : 'default';
  }

  function applyViewToAllRooms(bgId) {
    ZONE_IDS.forEach((zid) => {
      const next = getRoomViewFor(zid, bgId);
      if ((state.roomBackgrounds[zid] || 'default') === next) return;
      state.roomBackgrounds[zid] = next;
      resetRoomLampSwitches(zid);
    });
    SFX.plant();
    showToast('🪟 Теперь за окнами во всех комнатах одна погода!');
    renderDecor(getPreviewRoom());
    renderHud();
    renderDrawerContent();
    saveState();
  }

  function renderRoomBackgroundSection(targetRoom) {
    const bgList = ROOM_BACKGROUNDS[targetRoom];
    if (!Array.isArray(bgList) || bgList.length <= 1) return;
    const hBg = document.createElement('div');
    hBg.className = 'shop-section-title';
    hBg.textContent = `🪟 Вид за окнами и сезон`;
    drawerBodyEl.appendChild(hBg);

    if (!state.roomBackgrounds || typeof state.roomBackgrounds !== 'object') {
      state.roomBackgrounds = { greenhouse: 'default', ogorod: 'default', kitchen: 'default', cafe: 'default', study: 'default' };
    }
    if (!Array.isArray(state.ownedRoomBackgrounds)) state.ownedRoomBackgrounds = [];
    const curBgId = state.roomBackgrounds[targetRoom] || 'default';

    const sameEverywhere = ZONE_IDS.every((zid) => (state.roomBackgrounds[zid] || 'default') === getRoomViewFor(zid, curBgId));
    const allRow = document.createElement('div');
    allRow.className = 'view-all-rooms';
    if (sameEverywhere) {
      allRow.innerHTML = '<span class="item-desc">✨ Во всех комнатах одна погода</span>';
    } else {
      const curView = bgList.find((b) => b.id === curBgId) || bgList[0];
      allRow.innerHTML = `<button type="button" class="btn-primary small" data-view-all>${curView.icon} Такая погода во всех комнатах</button>`;
      allRow.querySelector('button').addEventListener('click', () => applyViewToAllRooms(curBgId));
    }
    drawerBodyEl.appendChild(allRow);

    bgList.forEach((bgItem) => {
      const bgKey = `${targetRoom}:${bgItem.id}`;
      const isOwned = bgItem.price === 0 || state.ownedRoomBackgrounds.includes(bgKey);
      const isEquipped = curBgId === bgItem.id;
      const price = getDecorPrice(bgItem.price);
      const canBuy = !isOwned && state.coins >= price;

      const card = document.createElement('div');
      card.className = `item-card${isEquipped ? ' equipped-card' : ''}`;
      card.innerHTML = `
        <div class="item-thumb bg-preview-thumb"><img src="${bgItem.img}" alt="${bgItem.name}" /></div>
        <div class="item-meta">
          <div class="item-title">${bgItem.icon} ${bgItem.name} ${isEquipped ? '<span class="tag-chip veg">Установлен</span>' : ''}</div>
          <div class="item-desc">${bgItem.desc}</div>
          <div class="item-actions">
            ${isEquipped
              ? '<span class="item-desc">✨ Текущий фон комнаты</span>'
              : `
                ${isOwned
                  ? '<button type="button" class="btn-soft small" data-act="buy">Поставить фон</button>'
                  : `<button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>`}
              `}
          </div>
        </div>
      `;
      const bBtn = card.querySelector('[data-act="buy"]');
      if (bBtn) {
        bBtn.addEventListener('click', () => {
          if (!isOwned) {
            const curPrice = getDecorPrice(bgItem.price);
            if (state.coins < curPrice) return;
            state.coins -= curPrice;
            if (!state.ownedRoomBackgrounds.includes(bgKey)) state.ownedRoomBackgrounds.push(bgKey);
            addXp(25);
            SFX.sunburst();
            showToast(`🪟 Куплен новый фон «${bgItem.name}»! (+25 XP)`);
          } else {
            SFX.plant();
            showToast(`🪟 Фон комнаты: ${bgItem.name}`);
          }
          state.roomBackgrounds[targetRoom] = bgItem.id;
          resetRoomLampSwitches(targetRoom);
          renderDecor(targetRoom);
          renderHud();
          renderDrawerContent();
          saveState();
        });
      }
      drawerBodyEl.appendChild(card);
    });
  }

  // Journal page: seasons outside the windows for every room and special lights for the whole house
  function renderBackgroundsPage() {
    const zone = state.currentZone || 'greenhouse';
    const roomBar = document.createElement('div');
    roomBar.className = 'shop-room-bar';
    ZONE_IDS.forEach((zid) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `shop-room-pill${zone === zid ? ' active' : ''}`;
      b.textContent = `${ZONES[zid].icon} ${ZONES[zid].name}`;
      b.addEventListener('click', () => { if (zone !== zid) switchZone(zid); });
      roomBar.appendChild(b);
    });
    drawerBodyEl.appendChild(roomBar);
    renderRoomBackgroundSection(zone);

    const lights = SHOP_CATALOG.walls.filter((w) => w.price > 0 && !(state.decor.owned || []).includes(`wall:${w.id}`));
    if (lights.length === 0) return;
    const h = document.createElement('div');
    h.className = 'shop-section-title';
    h.textContent = '☀️ Особый свет для всех комнат (после покупки он в меню света сверху)';
    drawerBodyEl.appendChild(h);
    lights.forEach((item) => {
      const price = getDecorPrice(item.price);
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        ${item.img ? `<div class="item-thumb"><img src="${item.img}" alt="${item.name}" /></div>` : `<div class="swatch-thumb" style="background:${item.swatch}">${item.icon}</div>`}
        <div class="item-meta">
          <div class="item-title">${item.name}</div>
          <div class="item-desc">${item.desc}</div>
          <div class="item-actions"><button type="button" class="btn-soft small" ${state.coins >= price ? '' : 'disabled'}>Купить · ${price} 🪙</button></div>
        </div>
      `;
      card.querySelector('button').addEventListener('click', () => {
        const curPrice = getDecorPrice(item.price);
        const key = `wall:${item.id}`;
        if (state.coins < curPrice || state.decor.owned.includes(key)) return;
        state.coins -= curPrice;
        state.decor.owned.push(key);
        state.decor.wallTheme = item.id;
        selectGlobalLight(key, true);
        syncRoomVisitors();
        addXp(12);
        SFX.sunburst();
        showToast(`🛍 Куплено: ${item.name}! Перенесено в меню света сверху ☀️ (+12 XP)`);
        renderHud();
        renderDrawerContent();
        saveState();
      });
      drawerBodyEl.appendChild(card);
    });
  }

  function syncGreenhouseTableclothSandbox(tableId) {
    const clothIds = { gingham: 'gh_cloth_gingham', mint_lace: 'gh_cloth_mint', xmas_tartan: 'gh_cloth_xmas' };
    const box = ensureRoomSandbox('greenhouse');
    ['gh_cloth_gingham', 'gh_cloth_mint', 'gh_cloth_xmas'].forEach((cid) => {
      const ci = box.indexOf(cid);
      if (ci >= 0) box.splice(ci, 1);
    });
    if (clothIds[tableId] && !box.includes(clothIds[tableId])) box.push(clothIds[tableId]);
  }

  function appendShopAllOwnedNote() {
    const box = document.createElement('div');
    box.className = 'drawer-intro';
    box.style.cssText = 'display:flex;flex-direction:column;gap:8px;align-items:flex-start;';
    const msg = document.createElement('div');
    msg.textContent = '✨ Всё из этого раздела уже куплено и лежит во вкладке «🪑 Мебель»!';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-soft small';
    btn.textContent = '🪑 Открыть «Мебель»';
    btn.addEventListener('click', () => {
      if (isShopPreviewActive()) clearShopPreview(true);
      clearCatwearPreview();
      layoutDrawerTab = 'furniture';
      openDrawer('layout');
    });
    box.appendChild(msg);
    box.appendChild(btn);
    drawerBodyEl.appendChild(box);
  }

  function renderSidePanelTabs(activeId) {
    const bar = document.createElement('div');
    bar.className = 'layout-subtabs';
    [
      { id: 'furniture', label: '🪑 Мебель' },
      { id: 'shop', label: '🛍 Магазин' }
    ].forEach((tab) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `layout-subtab-btn${activeId === tab.id ? ' active' : ''}`;
      b.textContent = tab.label;
      b.addEventListener('click', () => {
        if (activeId === tab.id) return;
        if (tab.id === 'shop') {
          openDrawer('shop');
          return;
        }
        layoutDrawerTab = 'furniture';
        if (activeDrawer === 'layout') {
          renderDrawerContent();
          return;
        }
        if (isShopPreviewActive()) clearShopPreview(true);
        clearCatwearPreview();
        openDrawer('layout');
      });
      bar.appendChild(b);
    });
    drawerBodyEl.appendChild(bar);
  }

  let lastDrawerRenderKey = '';

  function clearCatwearPreview() {
    if (!catwearPreview) return;
    catwearPreview = null;
    if (appEl) appEl.classList.toggle('preview-mode-active', isShopPreviewActive());
    syncStageRect();
    renderCats();
  }

  function closeDrawer() {
    if (isShopPreviewActive()) {
      clearShopPreview(true);
    }
    clearCatwearPreview();
    activeDrawer = null;
    lastDrawerRenderKey = '';
    openTreatCatId = null;
    syncSidePanel();
    sideDrawerEl.classList.remove('open');
    sideDrawerEl.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('.tool-btn').forEach((b) => b.classList.remove('active'));
    syncJournalRibbonTabs();
  }

  function renderDrawerContent() {
    if (!activeDrawer) return;
    if (isArranging() !== sidePanelOn) syncSidePanel();
    const subKey = activeDrawer === 'shop'
      ? `${activeShopRoom}:${activeShopTab}:${activeWardrobeTab}:${activeCatwearTab}:${activeUpgradesTab}:${activeRoomSubTab[activeShopRoom] || ''}`
      : (activeDrawer === 'album' ? activeAlbumTab : '');
    const renderKey = `${activeDrawer}:${subKey}`;
    const preserveScroll = renderKey === lastDrawerRenderKey;
    const prevScrollTop = preserveScroll ? drawerBodyEl.scrollTop : 0;
    // On wide screens each book page scrolls on its own
    const prevPageScroll = preserveScroll
      ? Array.from(drawerBodyEl.querySelectorAll(':scope > .journal-spread-col')).map((c) => c.scrollTop)
      : [];
    lastDrawerRenderKey = renderKey;
    try {
      renderDrawerContentInner();
      distributeJournalSpread();
    } finally {
      drawerBodyEl.scrollTop = preserveScroll ? prevScrollTop : 0;
      drawerBodyEl.querySelectorAll(':scope > .journal-spread-col').forEach((c, i) => {
        if (prevPageScroll[i]) c.scrollTop = prevPageScroll[i];
      });
    }
  }

  // Distribute drawer children cleanly across Left & Right book pages (preserving all DOM listeners!)
  function distributeJournalSpread() {
    if (!drawerBodyEl || isArranging() || isShopPreviewActive() || Boolean(catwearPreview)) return;
    const rawNodes = Array.from(drawerBodyEl.childNodes).filter((n) => {
      if (n.nodeType === 3) return n.textContent.trim().length > 0;
      return n.nodeType === 1;
    });
    if (rawNodes.length <= 1) {
      // Single wrapper container: check if it has multiple cards inside we can balance
      const single = rawNodes[0];
      if (single && single.nodeType === 1 && single.children && single.children.length >= 4 && !single.classList.contains('puzzle-board-wrap')) {
        const leftCol = document.createElement('div');
        leftCol.className = 'journal-spread-col journal-spread-left';
        const rightCol = document.createElement('div');
        rightCol.className = 'journal-spread-col journal-spread-right';
        const kids = Array.from(single.children);
        const splitAt = Math.ceil(kids.length / 2);
        const leftClone = single.cloneNode(false);
        const rightClone = single.cloneNode(false);
        kids.forEach((k, idx) => (idx < splitAt ? leftClone : rightClone).appendChild(k));
        leftCol.appendChild(leftClone);
        rightCol.appendChild(rightClone);
        drawerBodyEl.innerHTML = '';
        drawerBodyEl.appendChild(leftCol);
        drawerBodyEl.appendChild(rightCol);
        return;
      }
      return;
    }

    const leftCol = document.createElement('div');
    leftCol.className = 'journal-spread-col journal-spread-left';
    const rightCol = document.createElement('div');
    rightCol.className = 'journal-spread-col journal-spread-right';

    // Pin top nav/tabs/intro to the left page, then balance remaining cards cleanly across both pages
    const headerSelectors = '.drawer-intro, .shop-tabs, .album-subtabs, .chest-subtabs, .shop-cat-tabs, .squad-banner, .album-summary-bar, .weekly-bonus-card, .basket-summary, .cat-squad-bar';
    const pinnedLeft = [];
    const flowNodes = [];
    rawNodes.forEach((node) => {
      if (node.nodeType === 1 && flowNodes.length === 0 && node.matches(headerSelectors)) {
        pinnedLeft.push(node);
      } else {
        flowNodes.push(node);
      }
    });

    pinnedLeft.forEach((n) => leftCol.appendChild(n));

    // Lay everything out once to get real heights, then split where the two pages come out most even.
    drawerBodyEl.innerHTML = '';
    drawerBodyEl.appendChild(leftCol);
    drawerBodyEl.appendChild(rightCol);
    flowNodes.forEach((n) => rightCol.appendChild(n));

    // Plain list wrappers may continue on the next page, so each of their cards is a separate unit
    const units = [];
    flowNodes.forEach((node) => {
      const kids = node.nodeType === 1 ? Array.from(node.children) : [];
      const isList = kids.length >= 2
        && !node.matches(headerSelectors)
        && !node.classList.contains('puzzle-board-wrap')
        && parseFloat(getComputedStyle(node).borderTopWidth) === 0
        && kids.every((k) => k.offsetHeight >= 60 && k.offsetWidth > node.clientWidth * 0.8);
      if (isList) kids.forEach((k) => units.push({ el: k, wrap: node, h: k.offsetHeight + 8 }));
      else units.push({ el: node, wrap: null, h: (node.offsetHeight || 0) + 8 });
    });

    const pinnedH = leftCol.offsetHeight ? pinnedLeft.reduce((sum, n) => sum + (n.offsetHeight || 0) + 8, 0) : 0;
    const totalH = units.reduce((sum, u) => sum + u.h, 0);
    // Tabs that belong to the page header stay on the left page
    let minSplit = pinnedLeft.length ? 0 : 1;
    const isTabs = (u) => u.el.nodeType === 1 && (u.el.matches(headerSelectors) || /tabs/.test(u.el.className));
    units.slice(0, 3).forEach((u, i) => {
      if (isTabs(u)) minSplit = i + 1;
    });
    let splitIdx = minSplit;
    let bestDiff = Infinity;
    let leftH = pinnedH;
    for (let i = 0; i <= units.length; i++) {
      const endsWithHeading = i > 0 && units[i - 1].h < 48 && !isTabs(units[i - 1]);
      // Tabs further down belong to the card right above them
      const cutsTabs = i > 3 && i < units.length && isTabs(units[i]);
      if (i >= minSplit && !(endsWithHeading && i < units.length) && !cutsTabs) {
        const diff = Math.abs(leftH - (totalH - (leftH - pinnedH)));
        if (diff < bestDiff) {
          bestDiff = diff;
          splitIdx = i;
        }
      }
      if (i < units.length) leftH += units[i].h;
    }

    // Move units to the left page; a list that crosses the fold gets a second wrapper there
    const leftWraps = new Map();
    units.slice(0, splitIdx).forEach((u) => {
      if (!u.wrap) {
        leftCol.appendChild(u.el);
        return;
      }
      if (!leftWraps.has(u.wrap)) {
        const clone = u.wrap.cloneNode(false);
        leftWraps.set(u.wrap, clone);
        leftCol.appendChild(clone);
      }
      leftWraps.get(u.wrap).appendChild(u.el);
    });
    leftWraps.forEach((clone, wrap) => {
      if (wrap.children.length === 0) wrap.remove();
    });
  }

  function renderDrawerContentInner() {
    const now = Date.now();
    drawerBodyEl.innerHTML = '';

    if (activeDrawer === 'seeds') {
      drawerTitleEl.textContent = '🌱 Семена и рассада';
      const freePotIdx = state.pots.findIndex((p) => !p.plantId);
      const freeBedIdx = (state.gardenBeds || []).findIndex((b) => !b.plantId);
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = 'Цветы и ягоды растут в горшках «🌿 Оранжереи», а сытные дорогие овощи — в земле на грядках «🥕 Огорода» (2–6 часов, зато много монет и опыта!).';
      drawerBodyEl.appendChild(intro);

      const hOgorodSeeds = document.createElement('div');
      hOgorodSeeds.className = 'shop-section-title';
      hOgorodSeeds.textContent = `🥕 Овощи для грядок Огорода (свободно лунок: ${(state.gardenBeds || []).filter((b) => !b.plantId).length}/${(state.gardenBeds || []).length})`;
      drawerBodyEl.appendChild(hOgorodSeeds);

      Object.values(PLANTS).filter((p) => isPlantUnlocked(p.id) && p.gardenOnly).forEach((plant) => {
        const stockQty = state.basket?.[plant.id] || 0;
        const card = document.createElement('div');
        card.className = 'item-card';
        const canAfford = state.sunlight >= plant.seedCost && freeBedIdx >= 0;
        card.innerHTML = `
          <div class="item-thumb"><img src="${plant.img}" alt="${escapeHtml(plant.name)}" /></div>
          <div class="item-meta">
            <div class="item-title">
              ${escapeHtml(plant.name)}
              <span class="tag-chip veg">🥕 ${formatGrowHoursOrMins(plant.growSec)}</span>
              <span class="tag-chip seed-stock-chip${stockQty === 0 ? ' is-empty' : ''}">🧺 В запасе: ${stockQty}</span>
            </div>
            <div class="item-desc">${escapeHtml(plant.desc)}</div>
            <div class="item-actions">
              <button type="button" class="btn-soft small" ${canAfford ? '' : 'disabled'}>
                В грядку · ${plant.seedCost} ☀️
              </button>
              <span class="item-desc">×${plant.harvestYield}, +${plant.harvestCoins} 🪙</span>
            </div>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          const idx = (state.gardenBeds || []).findIndex((b) => !b.plantId);
          if (idx >= 0) {
            if (state.currentZone !== 'ogorod') switchZone('ogorod');
            plantInGardenBed(idx, plant.id);
          }
        });
        drawerBodyEl.appendChild(card);
      });

      drawerBodyEl.appendChild(createSlotUpgradeCard('gardenBeds'));

      const hGhSeeds = document.createElement('div');
      hGhSeeds.className = 'shop-section-title';
      hGhSeeds.textContent = `🌿 Семена для горшков Оранжереи (свободно: ${state.pots.filter((p) => !p.plantId).length}/${state.pots.length})`;
      drawerBodyEl.appendChild(hGhSeeds);

      Object.values(PLANTS).filter((p) => isPlantUnlocked(p.id) && !p.gardenOnly).forEach((plant) => {
        const stockQty = state.basket?.[plant.id] || 0;
        const card = document.createElement('div');
        card.className = `item-card${plant.unlockType === 'rare' ? ' rare-card' : ''}`;
        const canAfford = state.sunlight >= plant.seedCost && freePotIdx >= 0;
        card.innerHTML = `
          <div class="item-thumb"><img src="${plant.img}" alt="${plant.name}" /></div>
          <div class="item-meta">
            <div class="item-title">
              ${plant.name}
              <span class="tag-chip ${plant.isVeg ? 'veg' : ''}">${plant.category}</span>
              <span class="tag-chip seed-stock-chip${stockQty === 0 ? ' is-empty' : ''}">🧺 В запасе: ${stockQty}</span>
            </div>
            <div class="item-desc">${plant.desc}</div>
            <div class="item-actions">
              <button type="button" class="btn-soft small" ${canAfford ? '' : 'disabled'}>
                В горшок · ${plant.seedCost} ☀️
              </button>
              <span class="item-desc">${Math.round(plant.growSec / 60)} мин · ×${plant.harvestYield}, +${plant.harvestCoins} 🪙</span>
            </div>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          const idx = state.pots.findIndex((p) => !p.plantId);
          if (idx >= 0) {
            if (state.currentZone !== 'greenhouse') switchZone('greenhouse');
            plantInPot(idx, plant.id);
          }
        });
        drawerBodyEl.appendChild(card);
      });

      const extraPotTitle = document.createElement('div');
      extraPotTitle.className = 'shop-section-title';
      extraPotTitle.textContent = '🔓 Больше горшков на столе';
      drawerBodyEl.appendChild(extraPotTitle);
      drawerBodyEl.appendChild(createSlotUpgradeCard('pots'));

      const mysterySeedNote = document.createElement('div');
      mysterySeedNote.className = 'mystery-note-card';
      mysterySeedNote.innerHTML = '<strong>🎁 Новые семена и редкие овощи</strong><br/>Попадаются в Ботаническом сундуке за учёбу, уровни и достижения — какие именно, всегда сюрприз!';
      drawerBodyEl.appendChild(mysterySeedNote);
      return;
    }

    if (activeDrawer === 'basket') {
      drawerTitleEl.textContent = '🎒 Инвентарь';
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = 'Всё, что у тебя сейчас в наличии: готовые блюда и вкусняшки с кухни, собранный урожай (цветы, ягоды и овощи с грядок) и запасы.';
      drawerBodyEl.appendChild(intro);

      let totalAny = 0;

      // 1. Cooked Dishes & Treats ready to serve
      const readyDishes = Object.values(KITCHEN_RECIPES).filter((r) => (state.dishes?.[r.id] || 0) > 0);
      if (readyDishes.length > 0) {
        const hD = document.createElement('div');
        hD.className = 'shop-section-title';
        hD.textContent = '🍲 Готовые блюда и вкусняшки';
        drawerBodyEl.appendChild(hD);
        readyDishes.forEach((dish) => {
          const count = state.dishes[dish.id] || 0;
          const mpCount = getMasterpieceCount(dish.id);
          const mast = getRecipeMastery(dish.id);
          totalAny += count;
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-thumb"><img src="${dish.img}" alt="${escapeHtml(dish.name)}" /></div>
            <div class="item-meta">
              <div class="item-title">
                ${escapeHtml(dish.name)}
                <span class="mini-badge">×${count}</span>
                ${mast.stars > 0 ? `<span class="mastery-chip">${mast.starsText}</span>` : ''}
                ${mpCount > 0 ? `<span class="masterpiece-chip">🌟 шедевров: ${mpCount}</span>` : ''}
              </div>
              <div class="item-desc">${dish.forCats ? '🐱 Угощение для котиков (+18 ♥)' : `☕ Готово для гостей в Кафешке (~${Math.round(dish.sellCoins * mast.coinMult)} 🪙${mpCount > 0 ? ' · шедевр ×1.5!' : ''})`}</div>
            </div>
          `;
          drawerBodyEl.appendChild(card);
        });
      }

      // 2. Harvested Crops, Flowers & Garden Vegetables
      const harvested = Object.values(PLANTS).filter((p) => (state.basket?.[p.id] || 0) > 0);
      if (harvested.length > 0) {
        const hC = document.createElement('div');
        hC.className = 'shop-section-title';
        hC.textContent = '🌿 Выращенный урожай и овощи';
        drawerBodyEl.appendChild(hC);
        harvested.forEach((plant) => {
          const count = state.basket[plant.id] || 0;
          totalAny += count;
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-thumb"><img src="${plant.img}" alt="${escapeHtml(plant.name)}" /></div>
            <div class="item-meta">
              <div class="item-title">${escapeHtml(plant.name)} <span class="mini-badge">×${count}</span> <span class="tag-chip ${plant.isVeg ? 'veg' : ''}">${plant.category}</span></div>
              <div class="item-desc">Ингредиент для 🍲 Кухни и угощений 🐱 котам</div>
            </div>
          `;
          drawerBodyEl.appendChild(card);
        });
      }

      // 3. Any ready bouquets or leftover treats in stock
      const stockTreats = NEW_YEAR_CAT_TREATS.filter((t) => (state.holidayTreats?.[t.id] || 0) > 0);
      const stockBouquets = Object.values(BOUQUET_RECIPES).filter((b) => (state.bouquets?.[b.id] || 0) > 0);
      if (stockTreats.length > 0 || stockBouquets.length > 0) {
        const hO = document.createElement('div');
        hO.className = 'shop-section-title';
        hO.textContent = '🎁 Прочие запасы';
        drawerBodyEl.appendChild(hO);
        stockTreats.forEach((tr) => {
          const cnt = state.holidayTreats[tr.id] || 0;
          totalAny += cnt;
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-thumb"><img src="${tr.img}" alt="${escapeHtml(tr.name)}" /></div>
            <div class="item-meta">
              <div class="item-title">${tr.icon} ${escapeHtml(tr.name)} <span class="mini-badge">×${cnt}</span></div>
              <div class="item-desc">Угощение для котиков (+20 ♥ доверия)</div>
            </div>
          `;
          drawerBodyEl.appendChild(card);
        });
        stockBouquets.forEach((bq) => {
          const cnt = state.bouquets[bq.id] || 0;
          totalAny += cnt;
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-thumb"><img src="${bq.img}" alt="${escapeHtml(bq.name)}" /></div>
            <div class="item-meta">
              <div class="item-title">💐 ${escapeHtml(bq.name)} <span class="mini-badge">×${cnt}</span></div>
              <div class="item-desc">Собранный букет</div>
            </div>
          `;
          drawerBodyEl.appendChild(card);
        });
      }

      if (totalAny === 0) {
        const empty = document.createElement('p');
        empty.className = 'drawer-intro';
        empty.textContent = 'Пока пусто — собери урожай в Оранжерее/Огороде или приготовь блюдо на Кухне!';
        drawerBodyEl.appendChild(empty);
      }
      return;
    }

    if (activeDrawer === 'album') {
      drawerTitleEl.textContent = activeAlbumTab === 'cats'
        ? 'Котики и друзья'
        : (activeAlbumTab === 'guests' ? 'Гости кафешки' : 'Пазлы-диорамы');
      if (!['cats', 'guests', 'puzzles'].includes(activeAlbumTab)) activeAlbumTab = 'cats';
      const albumBar = document.createElement('div');
      albumBar.className = 'shop-tabs';
      const pendingGift = state.catGifts?.pending || null;
      const totalPuzzlePieces = Object.keys(CAT_PUZZLES).reduce((s, pid) => s + ((state.puzzles?.ownedPieces?.[pid] || []).length), 0);
      [
        { id: 'cats', label: `🐱 Коты${pendingGift ? ' 🎁' : ''}` },
        { id: 'guests', label: '☕ Гости' },
        { id: 'puzzles', label: `🧩 Пазлы (${totalPuzzlePieces}/${Object.keys(CAT_PUZZLES).length * PUZZLE_PIECES})` }
      ].forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `shop-tab-btn ${activeAlbumTab === t.id ? 'active' : ''}`;
        b.textContent = t.label;
        b.addEventListener('click', () => {
          activeAlbumTab = t.id;
          renderDrawerContent();
        });
        albumBar.appendChild(b);
      });
      drawerBodyEl.appendChild(albumBar);

      if (activeAlbumTab === 'puzzles') {
        ensureCatGiftsState();
        const todayKey = getLocalDayKey(now);
        const gotToday = state.catGifts?.puzzleDayKey === todayKey;
        const pIntro = document.createElement('p');
        pIntro.className = 'drawer-intro';
        pIntro.textContent = gotToday
          ? '✅ Сегодняшняя деталь пазла уже получена! Завтра котики принесут следующую. Собранный пазл (20/20) можно повесить в рамочку в Оранжерее!'
          : '🧩 Раз в день кто-то из котиков приносит тебе 1 деталь пазла. Собери все 20 деталей — и повесь готовую картину в рамочку прямо в Оранжерее!';
        drawerBodyEl.appendChild(pIntro);

        if (pendingGift && pendingGift.kind === 'puzzle') {
          const gCat = CATS[pendingGift.catId];
          const alertEl = document.createElement('div');
          alertEl.className = 'cat-gift-alert-card is-puzzle';
          alertEl.innerHTML = `
            <div style="font-size:26px">🧩</div>
            <div style="flex:1">
              <div style="font-weight:800;font-size:13px;color:#5b2e6e">${escapeHtml(gCat?.name || 'Котик')} ${catBrought(gCat?.name)} тебе деталь пазла!</div>
              <div style="font-size:11.5px;color:#7a5288">Нажми, чтобы вклеить её в коллекцию.</div>
            </div>
            <button type="button" class="btn-soft small chest-open-btn" id="collectPuzzleGiftBtn">Забрать</button>
          `;
          alertEl.querySelector('#collectPuzzleGiftBtn').addEventListener('click', collectCatGift);
          drawerBodyEl.appendChild(alertEl);
        }

        Object.values(CAT_PUZZLES).forEach((pz) => {
          const owned = state.puzzles?.ownedPieces?.[pz.id] || [];
          const complete = owned.length >= PUZZLE_PIECES;
          const isFramed = state.puzzles?.framedId === pz.id;
          const card = document.createElement('div');
          card.className = 'puzzle-card';
          card.innerHTML = `
            <div class="puzzle-card-head">
              <div class="puzzle-card-title">${pz.name}</div>
              <span class="mini-badge">${owned.length}/${PUZZLE_PIECES}</span>
            </div>
            ${renderPuzzleScene(pz, owned)}
            <div class="puzzle-card-actions">
              <span class="item-desc">${complete ? '✨ Пазл полностью собран!' : pz.desc}</span>
              ${complete ? `
                <button type="button" class="btn-soft small ${isFramed ? 'active' : ''}" data-frame-pz="${pz.id}">
                  ${isFramed ? '✓ Висит в рамочке (снять)' : '🖼 Повесить в рамочку'}
                </button>
              ` : ''}
            </div>
          `;
          const fBtn = card.querySelector('[data-frame-pz]');
          if (fBtn) {
            fBtn.addEventListener('click', () => {
              state.puzzles.framedId = isFramed ? null : pz.id;
              SFX.plant();
              showToast(isFramed ? '🖼 Картина снята со стены' : `🖼 Картина «${pz.name}» повешена в рамочку в Оранжерее!`);
              renderDecor();
              renderDrawerContent();
              saveState();
            });
          }
          drawerBodyEl.appendChild(card);
        });
        return;
      }

      if (activeAlbumTab === 'cats' && pendingGift) {
        const gCat = CATS[pendingGift.catId];
        const isPz = pendingGift.kind === 'puzzle';
        const gCard = document.createElement('div');
        gCard.className = `cat-gift-alert-card${isPz ? ' is-puzzle' : ''}`;
        gCard.innerHTML = `
          <div style="font-size:26px">${isPz ? '🧩' : '🎁'}</div>
          <div style="flex:1">
            <div style="font-weight:800;font-size:13px;color:#5a341b">${escapeHtml(gCat?.name || 'Котик')} ${catBrought(gCat?.name)} тебе ${isPz ? 'деталь пазла!' : 'подарок!'}</div>
            <div style="font-size:11.5px;color:#7a563c">Забери, чтобы котики смогли принести следующий чуть позже.</div>
          </div>
          <button type="button" class="btn-soft small chest-open-btn" id="collectCatGiftBannerBtn">Забрать</button>
        `;
        gCard.querySelector('#collectCatGiftBannerBtn').addEventListener('click', collectCatGift);
        drawerBodyEl.appendChild(gCard);
      }
    }

    if (activeDrawer === 'cats' || (activeDrawer === 'album' && activeAlbumTab === 'cats')) {
      if (activeDrawer === 'cats') drawerTitleEl.textContent = '🐱 Коты-гости';
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = 'Угощай котиков урожаем, чтобы поднимать доверие до 100 ♥. Постоянные коты (100 ♥) дают ☀️ солнышко за поглаживание, гуляют по всем 4 комнатам (включая Огород!) и 1–3 раза в день приносят подарки и кусочки пазла!';
      drawerBodyEl.appendChild(intro);

      // Unified Cat Attention Timer Card inside Cat Catalog!
      const sinceCareMs = Math.max(0, now - (state.lastCatCareAt || now));
      const rem24Ms = Math.max(0, CAT_DECAY_24H_MS - sinceCareMs);
      const rem48Ms = Math.max(0, CAT_SULK_48H_MS - sinceCareMs);
      const pct24 = Math.max(0, Math.min(100, Math.round((rem24Ms / CAT_DECAY_24H_MS) * 100)));
      const pct48 = Math.max(0, Math.min(100, Math.round((rem48Ms / CAT_SULK_48H_MS) * 100)));
      const protCats = isTimeProtected(now);
      const sulkingCount = Object.values(CATS).filter((c) => state.cats[c.id]?.permanent && state.cats[c.id]?.sulking).length;

      const catTimerCard = document.createElement('div');
      catTimerCard.className = `cats-timer-banner${sulkingCount > 0 ? ' has-sulking' : ''}`;
      catTimerCard.innerHTML = `
        <div class="cats-timer-head">
          <span>⏳ Единый таймер внимания котиков</span>
          <span class="cats-timer-pill">${protCats ? '🧊 На паузе' : (sulkingCount > 0 ? `😿 Обиделись: ${sulkingCount}` : '🐾 Всё хорошо')}</span>
        </div>
        <div class="cats-timer-row">
          <div class="cats-timer-labels">
            <span>🐾 Неприрученные (−1 ♥ через 24ч)</span>
            <strong>${protCats ? '🧊 пауза' : formatCountdownShort(rem24Ms)}</strong>
          </div>
          <div class="cats-timer-bar"><div class="cats-timer-fill" style="width:${pct24}%"></div></div>
        </div>
        <div class="cats-timer-row">
          <div class="cats-timer-labels">
            <span>🏡 Постоянные (обида через 48ч)</span>
            <strong>${protCats ? '🧊 пауза' : formatCountdownShort(rem48Ms)}</strong>
          </div>
          <div class="cats-timer-bar"><div class="cats-timer-fill perm-fill" style="width:${pct48}%"></div></div>
        </div>
        <div class="cats-timer-hint">Таймер обновляется, когда гладишь, угощаешь любого котика или сдаёшь учёбу.</div>
      `;
      drawerBodyEl.appendChild(catTimerCard);

      // Cat Room Display Mode Switcher (Living Rotation + Favorites vs Custom Squad, cap 4/room)
      reconcileCatRooms(now);
      const catMode = state.catDisplayMode === 'custom' ? 'custom' : 'rotate';
      const unlockedCatsList = Object.values(CATS).filter((cat) => isCatUnlocked(cat.id));
      const inRoomsCount = unlockedCatsList.filter((c) => isCatPresent(c.id, now) && CAT_ZONE_IDS.includes(getCatRoom(c.id, now))).length;
      const inGardenCount = unlockedCatsList.filter((c) => state.cats[c.id]?.permanent && getCatRoom(c.id, now) === CAT_GARDEN_ROOM).length;
      const favCount = (state.favoriteCats || []).filter((id) => isCatUnlocked(id)).length;

      const modeCard = document.createElement('div');
      modeCard.className = 'cats-mode-bar';
      modeCard.innerHTML = `
        <div class="cats-mode-pills">
          <button type="button" class="cats-mode-pill ${catMode === 'rotate' ? 'active' : ''}" data-cat-mode="rotate">
            🔄 Живая ротация
          </button>
          <button type="button" class="cats-mode-pill ${catMode === 'custom' ? 'active' : ''}" data-cat-mode="custom">
            ☑️ Свой состав
          </button>
        </div>
        <div class="cats-mode-meta">
          <span>🐾 В комнатах: <strong>${inRoomsCount}</strong> (до ${MAX_CATS_PER_ROOM}/комнату)</span>
          <span>🌿 В саду: <strong>${inGardenCount}</strong></span>
          ${catMode === 'rotate' ? `<span>⭐ Любимчики: <strong>${favCount}/${MAX_FAV_CATS}</strong></span>` : ''}
        </div>
        <div class="cats-mode-hint">
          ${catMode === 'rotate'
            ? 'Котики сами гуляют по комнатам и отдыхают в саду, не толпясь. Нажми ☆, чтобы любимчик всегда оставался на виду!'
            : 'Отмечай галочкой, кто гуляет в комнатах, а кто отдыхает в саду. Бонусы и монетки идут от всех постоянных котов!'}
        </div>
      `;
      modeCard.querySelectorAll('[data-cat-mode]').forEach((btn) => {
        btn.addEventListener('click', () => setCatDisplayMode(btn.dataset.catMode));
      });
      drawerBodyEl.appendChild(modeCard);

      const sortedCats = [...unlockedCatsList].sort((a, b) => {
        const pa = state.cats[a.id]?.permanent ? 1 : 0;
        const pb = state.cats[b.id]?.permanent ? 1 : 0;
        if (pa !== pb) return pa - pb;
        const sa = state.cats[a.id]?.permanent && state.cats[a.id]?.sulking ? 1 : 0;
        const sb = state.cats[b.id]?.permanent && state.cats[b.id]?.sulking ? 1 : 0;
        if (sa !== sb) return sb - sa;
        const fa = isCatFavorite(a.id) ? 1 : 0;
        const fb = isCatFavorite(b.id) ? 1 : 0;
        return fb - fa;
      });
      const hasUntamedCats = sortedCats.some((c) => !state.cats[c.id]?.permanent);
      const tamedCatsCount = sortedCats.filter((c) => state.cats[c.id]?.permanent).length;
      let renderedTamedDivider = false;

      sortedCats.forEach((cat) => {
        const cState = state.cats[cat.id];
        if (cState.permanent && hasUntamedCats && !renderedTamedDivider) {
          renderedTamedDivider = true;
          const divHdr = document.createElement('div');
          divHdr.className = 'shop-section-title';
          divHdr.textContent = `🏡 Приручены навсегда (${tamedCatsCount})`;
          drawerBodyEl.appendChild(divHdr);
        }
        const present = isCatPresent(cat.id, now);
        const catRoom = getCatRoom(cat.id, now);
        const isInGarden = cState.permanent && catRoom === CAT_GARDEN_ROOM;
        const zoneObj = ZONE_IDS.includes(catRoom) ? ZONES[catRoom] : null;
        const isFav = isCatFavorite(cat.id);
        const inSquad = isCatInSquad(cat.id);
        const curZoneObj = ZONES[state.currentZone] || ZONES.greenhouse;
        const fav = PLANTS[cat.favPlant];
        const favLabel = fav && isPlantUnlocked(fav.id) ? fav.name : 'редкое лакомство (сюрприз)';
        const treatReady = now - (cState.lastTreatAt || 0) >= CAT_TREAT_COOLDOWN_MS;
        const treatWaitMin = treatReady ? 0 : Math.ceil((CAT_TREAT_COOLDOWN_MS - (now - (cState.lastTreatAt || 0))) / 60000);
        const filledHearts = Math.floor((cState.trust || 0) / 10);
        const hearts = `${'♥'.repeat(filledHearts)}<span class="hearts-empty">${'♥'.repeat(10 - filledHearts)}</span>`;
        const isSulking = Boolean(cState.permanent && cState.sulking);
        const isPickerOpen = openTreatCatId === cat.id && (isSulking || (treatReady && !cState.permanent));

        const curAccId = state.catAccessories?.[cat.id] || null;
        const ownedIdsForCat = getCatOwnedAccessories(cat.id);
        const ownedAccList = CAT_ACCESSORIES.filter((a) => a.catId === cat.id && ownedIdsForCat.includes(a.id));
        const catAccBarHtml = ownedAccList.length > 0
          ? `
            <div class="cat-acc-bar">
              <span class="cat-acc-label">🎀</span>
              <button type="button" class="cat-acc-chip${!curAccId ? ' active' : ''}" data-cat-acc="" title="Без украшения">Нет</button>
              ${ownedAccList.map((a) => `
                <button type="button" class="cat-acc-chip${curAccId === a.id ? ' active' : ''}" data-cat-acc="${a.id}" title="${escapeHtml(a.name)}">
                  <img class="cat-acc-chip-img" src="${a.img}" alt="${escapeHtml(a.name)}" />
                </button>
              `).join('')}
              <button type="button" class="cat-acc-shop-link" data-action="open-cat-acc-shop">＋ Ещё</button>
            </div>
          `
          : `
            <div class="cat-acc-bar">
              <button type="button" class="cat-acc-shop-link" data-action="open-cat-acc-shop">🎀 Примерить и купить образы для ${escapeHtml(cat.name)} →</button>
            </div>
          `;

        const card = document.createElement('div');
        card.className = `item-card cat-card${isSulking ? ' cat-card-sulking' : ''}${isInGarden ? ' cat-card-garden' : ''}`;
        card.innerHTML = `
          <div class="cat-card-top">
            <div class="item-thumb cat-thumb-wrap">
              <img src="${getCatDisplayImg(cat, curAccId, { sulking: isSulking })}" alt="${cat.name}" />
            </div>
            <div class="item-meta">
              <div class="item-title">
                <span>${cat.name}</span>
                <span class="mini-badge">${isSulking ? '😿 Обижен' : `${cState.trust || 0}/${CAT_MAX_TRUST}`}</span>
                ${catMode === 'rotate' && (cState.permanent || present) ? `
                  <button type="button" class="cat-fav-btn ${isFav ? 'is-fav' : ''}" data-action="toggle-fav" title="${isFav ? 'Убрать из любимчиков' : 'Закрепить в любимчиках (всегда на виду)'}">
                    ${isFav ? '⭐' : '☆'}
                  </button>
                ` : ''}
                ${catMode === 'custom' && cState.permanent ? `
                  <button type="button" class="cat-squad-btn ${inSquad ? 'is-in' : ''}" data-action="toggle-squad" title="${inSquad ? 'Отправить отдыхать в сад' : 'Вернуть в комнаты'}">
                    ${inSquad ? '☑️ В доме' : '🌿 В саду'}
                  </button>
                ` : ''}
              </div>
              <div class="hearts-row" title="Доверие (${cState.trust || 0}/100)">${hearts}</div>
              <div class="item-desc">
                ${isSulking ? '😿 Не видел тебя 48ч и обиделся (грустит — дай любую вкусняшку!)' : `${cat.title} · 🐾 привлекает гостей в кафешку`}
              </div>
              <div class="item-desc">
                ${cState.permanent
                  ? (isInGarden
                      ? `<span class="cat-room-chip garden-chip">🌿 Отдыхает в саду</span> · бонусы идут!`
                      : `<span class="cat-room-chip">📍 Сейчас в: ${zoneObj.icon} ${zoneObj.name}</span> · ${isSulking ? 'ждёт вкусняшку' : '🏡 живёт навсегда'}`)
                  : present
                    ? `<span class="cat-room-chip">📍 В: ${zoneObj ? `${zoneObj.icon} ${zoneObj.name}` : '🌿 Оранжерея'}</span> · ещё ${formatDuration(cState.presentUntil - now)} · ❤️ ${favLabel}`
                    : `❤️ Любимое: ${favLabel}`}
              </div>
              ${catAccBarHtml}
              ${cState.permanent ? `
                <div class="item-actions">
                  ${isSulking ? `
                    <button type="button" class="btn-soft small chest-open-btn" data-action="toggle-treat">
                      ${isPickerOpen ? '✕ Закрыть выбор' : '🍪 Помириться вкусняшкой'}
                    </button>
                  ` : ''}
                  ${catRoom !== state.currentZone ? `
                    <button type="button" class="btn-soft small" data-action="summon-here">
                      🐾 Позвать в ${curZoneObj.icon} ${curZoneObj.name}
                    </button>
                  ` : ''}
                  ${zoneObj && catRoom !== state.currentZone ? `
                    <button type="button" class="btn-soft small" data-action="visit-cat-room">
                      К коту (${zoneObj.icon}) →
                    </button>
                  ` : ''}
                </div>
              ` : `
                <div class="item-actions">
                  <button type="button" class="btn-soft small" data-action="toggle-treat" ${treatReady ? '' : 'disabled'}>
                    ${treatReady ? (isPickerOpen ? '✕ Закрыть выбор' : '🍽 Угостить') : `Сыт${cat.female ? 'а' : ''} · ${treatWaitMin}м`}
                  </button>
                  <button type="button" class="btn-soft small" data-action="lure-sun" ${state.sunlight >= cat.lureSunCost ? '' : 'disabled'}>
                    Позвать · ${cat.lureSunCost} ☀️
                  </button>
                  ${present && catRoom !== state.currentZone ? `
                    <button type="button" class="btn-soft small" data-action="summon-here">
                      🐾 Сюда (${curZoneObj.icon})
                    </button>
                  ` : ''}
                </div>
              `}
            </div>
          </div>
          ${isPickerOpen ? '<div class="treat-picker" data-treat-picker></div>' : ''}
        `;

        card.querySelectorAll('[data-cat-acc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!state.catAccessories || typeof state.catAccessories !== 'object') state.catAccessories = {};
            const accVal = btn.dataset.catAcc || '';
            if (!accVal) {
              delete state.catAccessories[cat.id];
              SFX.plant();
              showToast(`🐾 Украшение снято с ${cat.name}`);
            } else {
              state.catAccessories[cat.id] = accVal;
              const aObj = CAT_ACCESSORIES.find((x) => x.id === accVal);
              SFX.pet();
              showToast(`${aObj?.icon || '🎀'} ${cat.name} теперь носит «${aObj?.name || 'украшение'}»!`);
            }
            renderCats();
            renderDrawerContent();
            saveState();
          });
        });
        const openAccShopBtn = card.querySelector('[data-action="open-cat-acc-shop"]');
        if (openAccShopBtn) {
          openAccShopBtn.addEventListener('click', () => {
            activeCatShopId = cat.id;
            catwearPreview = null;
            openDrawer('shop', 'catwear');
          });
        }

        const toggleBtn = card.querySelector('[data-action="toggle-treat"]');
        const sunBtn = card.querySelector('[data-action="lure-sun"]');
        const visitRoomBtn = card.querySelector('[data-action="visit-cat-room"]');
        const summonBtn = card.querySelector('[data-action="summon-here"]');
        const favBtn = card.querySelector('[data-action="toggle-fav"]');
        const squadBtn = card.querySelector('[data-action="toggle-squad"]');
        if (visitRoomBtn && zoneObj) {
          visitRoomBtn.addEventListener('click', () => {
            switchZone(catRoom);
            closeDrawer();
          });
        }
        if (summonBtn) {
          summonBtn.addEventListener('click', () => {
            summonCatToRoom(cat.id, state.currentZone);
          });
        }
        if (favBtn) {
          favBtn.addEventListener('click', () => toggleFavoriteCat(cat.id));
        }
        if (squadBtn) {
          squadBtn.addEventListener('click', () => toggleSquadCat(cat.id));
        }
        if (toggleBtn) {
          toggleBtn.addEventListener('click', () => {
            openTreatCatId = openTreatCatId === cat.id ? null : cat.id;
            renderDrawerContent();
          });
        }
        if (sunBtn) {
          sunBtn.addEventListener('click', () => lureCatWithSun(cat.id));
        }

        const pickerEl = card.querySelector('[data-treat-picker]');
        if (pickerEl) {
          const head = document.createElement('div');
          head.className = 'treat-picker-head';
          head.textContent = `Выбери угощение (печенье с кухни или ${CAT_TREAT_COST_QTY} шт. из корзинки):`;
          pickerEl.appendChild(head);

          // 0. Show leftover holiday treat ONLY if player already owns it in inventory (no buying!)
          const favNyTreat = getFavoriteHolidayTreatForCat(cat.id);
          let shownAny = false;
          const nyOwnedQty = favNyTreat ? Math.max(0, Math.floor(Number(state.holidayTreats?.[favNyTreat.id]) || 0)) : 0;
          if (favNyTreat && nyOwnedQty > 0) {
            shownAny = true;
            const nyBtn = document.createElement('button');
            nyBtn.type = 'button';
            nyBtn.className = 'treat-option is-fav';
            nyBtn.innerHTML = `
              <img src="${favNyTreat.img}" alt="${escapeHtml(favNyTreat.name)}" />
              <div class="treat-option-info">
                <strong>${escapeHtml(favNyTreat.name)} <span class="treat-fav-badge">🎁 В запасе</span></strong>
                <span>В инвентаре: ${nyOwnedQty} шт. · гостит 75м</span>
              </div>
              <span class="treat-trust-pill">+20 ♥</span>
            `;
            nyBtn.addEventListener('click', () => feedCatWithHolidayTreat(cat.id, favNyTreat.id, false));
            pickerEl.appendChild(nyBtn);
          }

          // Special Gourmet Cat Treat from Kitchen (only if owned!)
          const catTreatCount = state.dishes?.catTreat || 0;
          if (catTreatCount > 0) {
            shownAny = true;
            const treatOpt = document.createElement('button');
            treatOpt.type = 'button';
            treatOpt.className = 'treat-option is-fav';
            treatOpt.innerHTML = `
              <img src="./assets/dish-cattreat.png?v=162" alt="Печенье для котов" />
              <div class="treat-option-info">
                <strong>Печенье с кухни <span class="treat-fav-badge">🍲 Супер-лакомство</span></strong>
                <span>На кухне: ${catTreatCount} шт. · гостит 60м</span>
              </div>
              <span class="treat-trust-pill">+18 ♥</span>
            `;
            treatOpt.addEventListener('click', () => feedCatWithGourmetTreat(cat.id));
            pickerEl.appendChild(treatOpt);
          }

          // Only plants currently in basket (> 0): favorite first, then enough-to-feed (>= 3) first, then grow time
          const ownedPlants = Object.values(PLANTS)
            .filter((p) => (state.basket[p.id] || 0) > 0)
            .sort((a, b) => {
              const aReady = (state.basket[a.id] || 0) >= CAT_TREAT_COST_QTY ? 1 : 0;
              const bReady = (state.basket[b.id] || 0) >= CAT_TREAT_COST_QTY ? 1 : 0;
              if (a.id === cat.favPlant && aReady) return -1;
              if (b.id === cat.favPlant && bReady) return 1;
              if (aReady !== bReady) return bReady - aReady;
              if (a.id === cat.favPlant) return -1;
              if (b.id === cat.favPlant) return 1;
              return a.growSec - b.growSec;
            });

          ownedPlants.forEach((plant) => {
            shownAny = true;
            const count = state.basket[plant.id] || 0;
            const eff = getTreatEffect(cat.id, plant.id);
            const canGive = count >= CAT_TREAT_COST_QTY;
            const opt = document.createElement('button');
            opt.type = 'button';
            opt.className = `treat-option ${eff.isFav ? 'is-fav' : ''}`;
            opt.disabled = !canGive;
            opt.innerHTML = `
              <img src="${plant.img}" alt="${plant.name}" />
              <div class="treat-option-info">
                <strong>${plant.name}${eff.isFav ? ' <span class="treat-fav-badge">❤️ Любимое</span>' : ''}</strong>
                <span>В корзинке: ${count}/${CAT_TREAT_COST_QTY} · рост ${Math.round(plant.growSec / 60)}м</span>
              </div>
              <span class="treat-trust-pill">+${eff.trust} ♥</span>
            `;
            opt.addEventListener('click', () => feedCat(cat.id, plant.id));
            pickerEl.appendChild(opt);
          });

          if (!shownAny) {
            const emptyHint = document.createElement('div');
            emptyHint.className = 'treat-picker-head';
            emptyHint.textContent = `В корзинке пока пусто — вырасти урожай в оранжерее (нужно ${CAT_TREAT_COST_QTY} шт.) или испеки печенье на кухне.`;
            pickerEl.appendChild(emptyHint);
          }
        }

        drawerBodyEl.appendChild(card);
      });

      const mysteryCatNote = document.createElement('div');
      mysteryCatNote.className = 'mystery-note-card';
      mysteryCatNote.innerHTML = '<strong>🐾 Тайные пушистые гости</strong><br/>Вокруг оранжереи гуляют и другие незнакомые коты — кто и когда заглянет к тебе в следующий раз, всегда сюрприз за учёбу и сундуки!';
      drawerBodyEl.appendChild(mysteryCatNote);
      return;
    }

    if (activeDrawer === 'chests') {
      drawerTitleEl.textContent = '🎁 Сундуки и цели';
      if (!['chests', 'achievements', 'weekly'].includes(activeChestsTab)) activeChestsTab = 'chests';

      const unopenedChestsCount = CHEST_ROTATION.reduce((sum, t) => sum + (state.chests?.[t] || 0), 0);
      const readyAchCount = getReadyAchievementRewardCount();
      const readyWeeklyCount = getReadyWeeklyGoalCount();

      const cBar = document.createElement('div');
      cBar.className = 'shop-tabs';
      [
        { id: 'chests',       label: `🎁 Сундуки${unopenedChestsCount > 0 ? ` (${unopenedChestsCount})` : ''}` },
        { id: 'achievements', label: `🏆 Достижения${readyAchCount > 0 ? ` (${readyAchCount})` : ''}` },
        { id: 'weekly',       label: `📅 Цели недели${readyWeeklyCount > 0 ? ` (${readyWeeklyCount})` : ''}` }
      ].forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `shop-tab-btn${activeChestsTab === t.id ? ' active' : ''}`;
        b.textContent = t.label;
        b.addEventListener('click', () => {
          activeChestsTab = t.id;
          renderDrawerContent();
        });
        cBar.appendChild(b);
      });
      drawerBodyEl.appendChild(cBar);

      if (activeChestsTab === 'weekly') {
        const wg = ensureWeeklyGoals();
        const msLeft = getMsUntilNextWeek();
        const daysLeft = Math.floor(msLeft / (24 * 60 * 60 * 1000));
        const hrsLeft = Math.floor((msLeft % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        const doneCount = wg.goals.filter((g) => g.claimed).length;

        const wHead = document.createElement('div');
        wHead.className = 'weekly-header-bar';
        wHead.innerHTML = `
          <div class="weekly-header-top">
            <span>📅 Мини-цели этой недели (${doneCount}/4)</span>
            <span class="weekly-timer-pill">⏳ ${daysLeft}д ${hrsLeft}ч</span>
          </div>
          <div class="ach-summary-sub">Выполняй уютные цели за неделю — за каждую награда, а за все 4 сразу получишь бонусный сундук!</div>
        `;
        drawerBodyEl.appendChild(wHead);

        wg.goals.forEach((g) => {
          const prog = Math.min(g.target, g.progress || 0);
          const pct = Math.min(100, Math.round((prog / Math.max(1, g.target)) * 100));
          const isReady = !g.claimed && prog >= g.target;
          const row = document.createElement('div');
          row.className = `ach-card${isReady ? ' ready' : ''}`;
          row.innerHTML = `
            <div class="ach-chest-icon" style="display:flex;align-items:center;justify-content:center;font-size:26px">${g.icon}</div>
            <div class="ach-meta">
              <div class="ach-title-row">
                <span class="ach-title-main">${escapeHtml(g.title)}</span>
                <span class="tag-chip ${g.claimed ? 'veg' : ''}">${g.claimed ? '✓ Забрано' : `+${g.rewardCoins} 🪙 · +${g.rewardSun} ☀️`}</span>
              </div>
              <div class="ach-progress-track"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
              <div class="ach-footer">
                <span class="ach-progress-text">${prog} / ${g.target}</span>
                ${isReady
                  ? `<button type="button" class="btn-soft small chest-open-btn" data-claim-wg="${g.id}">🎁 Забрать награду</button>`
                  : `<span class="ach-progress-text">${g.claimed ? 'Отличная работа!' : 'В процессе…'}</span>`
                }
              </div>
            </div>
          `;
          const btn = row.querySelector('[data-claim-wg]');
          if (btn) btn.addEventListener('click', () => claimWeeklyGoal(g.id));
          drawerBodyEl.appendChild(row);
        });

        const allClaimed = wg.goals.every((g) => g.claimed);
        const bonusCard = document.createElement('div');
        bonusCard.className = 'weekly-bonus-card';
        bonusCard.innerHTML = `
          <div>
            <strong>🎁 Бонус за все 4 цели недели</strong>
            <span>${wg.bonusClaimed ? 'Бонусный сундук этой недели уже получен ✨' : (allClaimed ? 'Все цели закрыты — забирай сундук!' : `Закрой ещё ${4 - doneCount} из 4 целей, чтобы открыть бонус`)}</span>
          </div>
          ${(!wg.bonusClaimed && allClaimed)
            ? '<button type="button" class="btn-soft small chest-open-btn" id="claimWeeklyBonusBtn">🎁 Забрать сундук</button>'
            : `<span class="tag-chip ${wg.bonusClaimed ? 'veg' : ''}">${wg.bonusClaimed ? '✓ Готово' : `${doneCount}/4`}</span>`
          }
        `;
        const bBtn = bonusCard.querySelector('#claimWeeklyBonusBtn');
        if (bBtn) bBtn.addEventListener('click', () => claimWeeklyBonusChest());
        drawerBodyEl.appendChild(bonusCard);
        return;
      }

      if (activeChestsTab === 'chests') {
        const nextRotType = peekNextRotatingChest(0);
        const forcedDishLeft = Math.max(0, Math.floor(Number(state.forcedDishChestsLeft) || 0));
        const rotStripHtml = CHEST_ROTATION.map((t) => {
          const c = CHESTS[t];
          const isNext = t === nextRotType;
          return `<span class="rot-pill rarity-${t}${isNext ? ' is-next' : ''}">${c.shortLabel}${isNext ? ' ★' : ''}</span>`;
        }).join('<span class="rot-arrow">→</span>');

        const intro = document.createElement('div');
        intro.className = 'chest-next-hint';
        const forcedNoteHtml = forcedDishLeft > 0
          ? `<div class="chest-rot-sub">🍰 <strong>Приоритет рецептов:</strong> ${forcedDishLeft === 1 ? 'следующий 1 сундук будет Кулинарным' : `следующие ${forcedDishLeft} сундука будут Кулинарными`}, чтобы твои семена не лежали без дела — потом снова обычная очередь!</div>`
          : `<div class="chest-rot-sub">Следующий за уровень, серию, заказ дня или учёбу: <strong>${CHESTS[nextRotType].name}</strong></div>`;
        intro.innerHTML = `
          <div>В каждом сундуке: <strong>25%</strong> шанс главного приза (нового кота / рецепта / семени / декора) и <strong>75%</strong> — монеты, солнышки, поливы, баффы ×2 на 30 мин, заморозка или джекпот!</div>
          <div class="chest-rot-strip">${rotStripHtml}</div>
          ${forcedNoteHtml}
          <details class="chest-odds-details">
            <summary>🎲 Посмотреть все шансы выпадения (100%)</summary>
            <div class="chest-odds-grid">
              <span>🎁 Главный приз сундука</span><strong>25%</strong>
              <span>🎵 Новая мелодия (когда все открыты: 💧 +5 поливов)</span><strong>11%</strong>
              <span>🪙 50 монет / ☀️ 15 солнц</span><strong>по 10%</strong>
              <span>🪙 150 монет / ☀️ 30 солнц</span><strong>по 5.5%</strong>
              <span>🌱 Рост ×2 / 🪙 Монеты ×2 (30м)</span><strong>по 5%</strong>
              <span>💧 +10 поливов</span><strong>5%</strong>
              <span>🎁 Комбо (100🪙 + 25☀️ + 10💧)</span><strong>3%</strong>
              <span>💧 +17 поливов</span><strong>2.8%</strong>
              <span>🪙 300 монет / ☀️ 60 солнц</span><strong>по 2.5%</strong>
              <span>🪙 500 монет / ☀️ 120 солнц</span><strong>по 1.5%</strong>
              <span>💧 +25 поливов</span><strong>1.2%</strong>
              <span>✨ Комбо (200🪙 + 60☀️ + 13💧)</span><strong>0.8%</strong>
              <span>🌟 Комбо (300🪙 + 100☀️ + 20💧)</span><strong>0.5%</strong>
              <span>🧊 Халявная заморозка (1 день)</span><strong>0.499%</strong>
              <span>👑 1 000 монет / 300 солнц</span><strong>по 0.45%</strong>
              <span>🌊 +50 поливов</span><strong>0.2%</strong>
              <span>🏆 Джекпот 5 000🪙 / 550☀️</span><strong>по 0.05%</strong>
              <span>👑 МЕГА-ДЖЕКПОТ (5к🪙+1к☀️+100💧)</span><strong>0.001%</strong>
            </div>
          </details>
        `;
        drawerBodyEl.appendChild(intro);

        const hChests = document.createElement('div');
        hChests.className = 'shop-section-title';
        hChests.textContent = 'Твои 4 сундука';
        drawerBodyEl.appendChild(hChests);

        CHEST_ROTATION.forEach((tier) => {
          const chest = CHESTS[tier];
          const qty = state.chests[tier] || 0;
          const card = document.createElement('div');
          card.className = `item-card chest-box-card rarity-${tier}`;
          card.innerHTML = `
            <div class="item-thumb"><img src="${chest.img}" alt="${chest.name}" /></div>
            <div class="item-meta">
              <div class="item-title">
                ${chest.name}
                <span class="chest-rarity-tag rarity-${tier}">${chest.rarityLabel}</span>
                ${qty > 0 ? `<span class="mini-badge">×${qty}</span>` : ''}
              </div>
              <div class="item-desc">${chest.desc}</div>
              <div class="item-actions">
                <button type="button" class="btn-soft small ${qty > 0 ? 'chest-open-btn' : ''}" ${qty > 0 ? '' : 'disabled'}>
                  ${qty > 0 ? `✨ Открыть сундук (${qty})` : 'Выпадает по очереди за учёбу и уровни'}
                </button>
              </div>
            </div>
          `;
          const openBtn = card.querySelector('button');
          if (openBtn && qty > 0) {
            openBtn.addEventListener('click', () => openChest(tier));
          }
          drawerBodyEl.appendChild(card);
        });
        return;
      }

      const hAch = document.createElement('div');
      hAch.className = 'shop-section-title';
      hAch.textContent = '🏆 Бесконечные достижения · ∞';
      drawerBodyEl.appendChild(hAch);

      const totalClaimedAll = getTotalClaimedAchievementsCount();
      const totalReadyAll = getReadyAchievementRewardCount();
      const achSummary = document.createElement('div');
      achSummary.className = 'ach-summary-bar';
      achSummary.innerHTML = `
        <div class="ach-summary-pills">
          <span class="ach-sum-pill">🏅 Выполнено этапов: <strong>${totalClaimedAll}</strong></span>
          ${totalReadyAll > 0 ? `<span class="ach-sum-pill is-ready">🎁 Готово наград: <strong>${totalReadyAll}</strong></span>` : ''}
        </div>
        <div class="ach-summary-sub">Каждое достижение бесконечно: забирай сундук и сразу открывай следующий этап!</div>
      `;
      drawerBodyEl.appendChild(achSummary);

      const trackRows = ACHIEVEMENTS.map((ach) => {
        const tier = getAchievementClaimedTier(ach.id);
        const target = getAchievementTarget(ach, tier);
        const rawVal = ach.getVal(state);
        const readyCount = countReadyTiersForTrack(ach);
        const isReady = readyCount > 0;
        const pct = Math.min(100, Math.round((Math.min(rawVal, target) / Math.max(1, target)) * 100));
        return { ach, tier, target, rawVal, readyCount, isReady, pct };
      });

      trackRows.sort((a, b) => {
        if (a.isReady !== b.isReady) return a.isReady ? -1 : 1;
        if (a.isReady && b.isReady && a.readyCount !== b.readyCount) return b.readyCount - a.readyCount;
        if (a.pct !== b.pct) return b.pct - a.pct;
        return 0;
      });

      trackRows.forEach(({ ach, tier, target, rawVal, readyCount, isReady, pct }) => {
        const baseChestTier = getAchievementChest(ach, tier);
        const effectiveChestTier = ((state.forcedDishChestsLeft || 0) > 0) ? 'dish' : baseChestTier;
        const chest = CHESTS[effectiveChestTier];
        const stageNum = tier + 1;
        const titleText = getAchievementTitle(ach, tier);
        const descText = ach.desc(target);
        const extraReadyBadge = readyCount > 1 ? ` (+${readyCount - 1})` : '';

        const row = document.createElement('div');
        row.className = `ach-card${isReady ? ' ready' : ''}`;
        row.innerHTML = `
          <div class="ach-chest-icon"><img src="${chest.img}" alt="${chest.name}" /></div>
          <div class="ach-meta">
            <div class="ach-title-row">
              <span class="ach-title-main">${ach.icon} ${escapeHtml(titleText)}</span>
              <span class="ach-badges-wrap">
                <span class="ach-stage-pill" title="Бесконечная ветка · этап ${stageNum}">Этап ${stageNum} · ∞</span>
                <span class="chest-rarity-tag rarity-${effectiveChestTier}">${chest.rarityLabel}</span>
              </span>
            </div>
            <div class="ach-desc">${escapeHtml(descText)}</div>
            <div class="ach-progress-track"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
            <div class="ach-footer">
              <span class="ach-progress-text">${rawVal.toLocaleString('ru-RU')} / ${target.toLocaleString('ru-RU')}${tier > 0 ? ` · ✓${tier}` : ''}</span>
              ${isReady
                ? `<button type="button" class="btn-soft small chest-open-btn">🎁 Забрать сундук${extraReadyBadge}</button>`
                : `<span class="ach-progress-text">Награда: ${chest.name}</span>`
              }
            </div>
          </div>
        `;
        const claimBtn = row.querySelector('button');
        if (claimBtn && isReady) {
          claimBtn.addEventListener('click', () => claimAchievement(ach.id));
        }
        drawerBodyEl.appendChild(row);
      });
      return;
    }

    if (activeDrawer === 'shop') {
      const validShopTabs = [...ZONE_IDS, 'catwear', 'wardrobe', 'upgrades'];
      const room = validShopTabs.includes(activeShopRoom) ? activeShopRoom : 'greenhouse';
      if (room !== 'upgrades') renderSidePanelTabs('shop');
      drawerTitleEl.textContent = room === 'greenhouse'
        ? '🛍 Магазин оранжереи'
        : room === 'catwear'
          ? '🎀 Образы котиков'
          : room === 'wardrobe'
            ? '👗 Гардероб хозяйки'
            : room === 'upgrades'
              ? '✨ Улучшения'
              : (ROOM_SHOP_CATALOG[room]?.title || '🛍 Магазин');

      // Shelves of the side shop: 4 rooms, cats, wardrobe and the merchant
      const roomBar = document.createElement('div');
      roomBar.className = 'shop-room-bar';
      [
        ...ZONE_IDS.map((zid) => ({ id: zid, label: `${ZONES[zid].icon} ${ZONES[zid].name}` })),
        { id: 'catwear', label: '🎀 Котикам' },
        { id: 'wardrobe', label: '👗 Гардероб' },
        { id: 'merchant', label: '🧳 Торговец' }
      ].forEach(({ id: zid, label }) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `shop-room-pill ${room === zid ? 'active' : ''}`;
        b.textContent = label;
        b.addEventListener('click', () => {
          if (zid === 'merchant') {
            openCafeBoardModal('merchant');
            return;
          }
          if (zid === 'wardrobe' || zid === 'catwear') {
            if (zid !== 'catwear') clearCatwearPreview();
            activeShopRoom = zid;
            renderDrawerContent();
            return;
          }
          clearCatwearPreview();
          if (isShopPreviewActive() && shopPreview.room !== zid) {
            clearShopPreview(true);
          }
          activeShopRoom = zid;
          if (!isShopPreviewActive() && state.currentZone !== zid) {
            switchZone(zid);
          }
          renderDrawerContent();
        });
        roomBar.appendChild(b);
      });
      if (room !== 'upgrades') drawerBodyEl.appendChild(roomBar);

      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = isShopPreviewActive()
        ? '👁 Примеренную вещь можно двигать, поворачивать и менять её размер прямо в комнате. Если купишь, она останется там, куда ты её поставила.'
        : (room === 'greenhouse'
            ? 'Здесь только то, чего ещё нет: после покупки вещь сама переносится во вкладку «Мебель»!'
            : room === 'catwear'
              ? 'Выбери котика и нажми «👀 Примерить» — он сразу появится прямо перед глазами в комнате, а после закрытия вернётся на своё место!'
              : room === 'wardrobe'
                ? 'Выбирай наряды и укладки для хозяйки — примерка сразу видна на тебе в текущей комнате!'
                : room === 'upgrades'
                  ? 'Новые горшки, грядки, столики и плита, инструменты, вид за окнами и музыка.'
                  : `${ROOM_SHOP_CATALOG[room]?.intro || 'Украшай эту комнату за монетки 🪙!'} После покупки всё само переносится в «Мебель».`);
      drawerBodyEl.appendChild(intro);

      if ((state.level || 1) > 1 && room !== 'upgrades') {
        const scaleNote = document.createElement('div');
        scaleNote.className = 'shop-level-price-note';
        scaleNote.style.cssText = 'font-size:12px;color:#7a5a44;background:rgba(255,244,226,0.85);border:1px solid rgba(226,184,132,0.45);border-radius:12px;padding:6px 10px;margin:0 0 10px;';
        scaleNote.textContent = `📈 Ур. ${state.level}: цены декора ×${getDecorPriceMultiplier().toFixed(2).replace(/\.00$/, '')} (растут вместе с уровнем и доходом)`;
        drawerBodyEl.appendChild(scaleNote);
      }

      if (isShopPreviewActive()) {
        const exitInlineBtn = document.createElement('button');
        exitInlineBtn.type = 'button';
        exitInlineBtn.className = 'btn-soft small preview-exit-btn';
        exitInlineBtn.style.marginBottom = '8px';
        exitInlineBtn.textContent = '✕ Снять примерку и вернуть мой декор';
        exitInlineBtn.addEventListener('click', () => clearShopPreview());
        drawerBodyEl.appendChild(exitInlineBtn);
      }

      // v150: Upgrades tab inside Shop (with clean Slots / Tools sub-tabs!)
      if (room === 'upgrades') {
        if (!['slots', 'tools', 'bg', 'music'].includes(activeUpgradesTab)) activeUpgradesTab = 'slots';
        const uBar = document.createElement('div');
        uBar.className = 'shop-tabs';
        [
          { id: 'slots', label: '🔓 Слоты и места' },
          { id: 'tools', label: '🛠 Инструменты и уют' },
          { id: 'bg', label: '🪟 Фоны и свет' },
          { id: 'music', label: '🎵 Музыка' }
        ].forEach((t) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `shop-tab-btn ${activeUpgradesTab === t.id ? 'active' : ''}`;
          b.textContent = t.label;
          b.addEventListener('click', () => { activeUpgradesTab = t.id; renderDrawerContent(); });
          uBar.appendChild(b);
        });
        drawerBodyEl.appendChild(uBar);

        if (activeUpgradesTab === 'slots') {
          const hSlots = document.createElement('div');
          hSlots.className = 'shop-section-title';
          hSlots.textContent = '🔓 Расширение слотов (за монеты)';
          drawerBodyEl.appendChild(hSlots);
          SLOT_UPGRADE_ORDER.forEach((slotKey) => {
            drawerBodyEl.appendChild(createSlotUpgradeCard(slotKey));
          });
        } else if (activeUpgradesTab === 'bg') {
          renderBackgroundsPage();
        } else if (activeUpgradesTab === 'music') {
          const now = document.createElement('p');
          now.className = 'drawer-intro';
          now.textContent = 'Все открытые мелодии. Новые выпадают из сундуков и приходят за уровни.';
          drawerBodyEl.appendChild(now);
          const list = document.createElement('div');
          list.className = 'journal-track-list';
          drawerBodyEl.appendChild(list);
          renderTrackButtons(list, getUnlockedTracks());
        } else {
          const hTools = document.createElement('div');
          hTools.className = 'shop-section-title';
          hTools.textContent = '🛠 Инструменты и уют';
          drawerBodyEl.appendChild(hTools);
          UPGRADES.forEach((u) => {
            const lvl = state.upgrades[u.id] || 0;
            const maxed = lvl >= u.maxLevel;
            const cost = upgradeCost(u);
            const canBuy = !maxed && state.sunlight >= cost.sun && state.coins >= cost.coins;
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
              <div class="item-thumb" style="font-size:28px">${u.icon}</div>
              <div class="item-meta">
                <div class="item-title">${u.name} <span class="mini-badge">Ур. ${lvl}/${u.maxLevel}</span></div>
                <div class="item-desc">${u.desc}</div>
                <div class="item-actions">
                  ${maxed
                    ? '<span class="tag-chip veg">Максимум</span>'
                    : `<button type="button" class="btn-soft small" ${canBuy ? '' : 'disabled'}>Улучшить · ${cost.sun} ☀️ + ${cost.coins} 🪙</button>`
                  }
                </div>
              </div>
            `;
            const btn = card.querySelector('button');
            if (btn) {
              btn.addEventListener('click', () => {
                state.sunlight -= cost.sun;
                state.coins -= cost.coins;
                state.upgrades[u.id] = lvl + 1;
                addXp(20);
                SFX.sunburst();
                showToast(`✨ ${u.name} улучшено до Ур. ${lvl + 1}!`);
                renderHud();
                renderDrawerContent();
                saveState();
              });
            }
            drawerBodyEl.appendChild(card);
          });
        }
        return;
      }

      if (room === 'catwear') {
        if (!state.ownedCatAccessoriesByCat || typeof state.ownedCatAccessoriesByCat !== 'object') {
          state.ownedCatAccessoriesByCat = {};
        }
        if (!state.catAccessories || typeof state.catAccessories !== 'object') state.catAccessories = {};

        const unlockedCatsList = Object.values(CATS).filter((c) => isCatUnlocked(c.id));
        if (unlockedCatsList.length === 0) return;

        if (!activeCatShopId || !unlockedCatsList.some((c) => c.id === activeCatShopId)) {
          activeCatShopId = unlockedCatsList[0].id;
        }
        if (catwearPreview && catwearPreview.catId !== activeCatShopId) {
          catwearPreview = null;
          renderCats();
        }

        const selCat = CATS[activeCatShopId] || unlockedCatsList[0];
        const selOwnedList = getCatOwnedAccessories(selCat.id);
        const equippedAccId = state.catAccessories[selCat.id] || null;
        const previewAccId = (catwearPreview && catwearPreview.catId === selCat.id) ? catwearPreview.accId : null;
        const shownAccId = previewAccId || equippedAccId;
        const shownAccObj = getCatAccessoryById(shownAccId);
        const mirrorCatImg = getCatDisplayImg(selCat, shownAccId);

        // 1. Unlocked cat selector pills (strictly unlocked cats — zero spoilers!)
        const pickerHead = document.createElement('div');
        pickerHead.className = 'shop-section-title';
        pickerHead.textContent = '🐾 Выбери котика для примерки и покупок';
        drawerBodyEl.appendChild(pickerHead);

        const pickerBar = document.createElement('div');
        pickerBar.className = 'cat-shop-picker';
        unlockedCatsList.forEach((c) => {
          const ownCnt = getCatOwnedAccessories(c.id).length;
          const isSel = c.id === selCat.id;
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = `cat-shop-pill${isSel ? ' active' : ''}`;
          pill.dataset.selectCat = c.id;
          pill.innerHTML = `
            <img src="${getCatDisplayImg(c, state.catAccessories?.[c.id])}" alt="${escapeHtml(c.name)}" draggable="false" />
            <span>${escapeHtml(c.name)}</span>
            ${ownCnt > 0 ? `<span class="cat-shop-own-count">${ownCnt}</span>` : ''}
          `;
          pill.addEventListener('click', () => {
            if (activeCatShopId === c.id) return;
            activeCatShopId = c.id;
            clearCatwearPreview();
            SFX.plant();
            renderDrawerContent();
          });
          pickerBar.appendChild(pill);
        });
        drawerBodyEl.appendChild(pickerBar);

        // 2. Live Cat Fitting Mirror (shows exact visual fit on the selected cat!)
        const mirrorCard = document.createElement('div');
        mirrorCard.className = `cat-fitting-mirror${previewAccId ? ' is-previewing' : ''}`;
        const previewPrice = previewAccId && shownAccObj ? getDecorPrice(shownAccObj.price) : 0;
        const previewAlreadyOwned = previewAccId ? selOwnedList.includes(previewAccId) : false;
        const mirrorStatusHtml = previewAccId && shownAccObj
          ? `<span class="cat-mirror-status previewing">👀 Примерка: ${shownAccObj.icon} ${escapeHtml(shownAccObj.name)}</span>`
          : (equippedAccId && shownAccObj
              ? `<span class="cat-mirror-status wearing">✨ Надето: ${shownAccObj.icon} ${escapeHtml(shownAccObj.name)}</span>`
              : `<span class="cat-mirror-status">Без украшения — выбери ниже и нажми «Примерить»</span>`);

        mirrorCard.innerHTML = `
          <div class="cat-mirror-stage">
            <div class="cat-mirror-portrait">
              <img class="cat-mirror-cat-img" src="${mirrorCatImg}" alt="${escapeHtml(selCat.name)}" draggable="false" />
            </div>
          </div>
          <div class="cat-mirror-info">
            <div class="cat-mirror-name">${escapeHtml(selCat.name)} <span class="mini-badge">🎀 ${selOwnedList.length}</span></div>
            <div class="cat-mirror-sub">${escapeHtml(selCat.title || '')}</div>
            ${mirrorStatusHtml}
            <div class="cat-mirror-actions">
              ${previewAccId ? `
                <button type="button" class="btn-soft small" data-mirror-act="clear-preview">✕ Снять примерку</button>
                ${!previewAlreadyOwned && shownAccObj ? `
                  <button type="button" class="btn-soft small chest-open-btn" data-mirror-act="buy-preview" ${state.coins >= previewPrice ? '' : 'disabled'}>
                    Купить для ${escapeHtml(selCat.name)} · ${previewPrice} 🪙
                  </button>
                ` : ''}
              ` : (equippedAccId ? `
                <button type="button" class="btn-soft small" data-mirror-act="unequip">Снять украшение</button>
              ` : '')}
            </div>
          </div>
        `;

        const buyAccForSelectedCat = (accObj) => {
          const curPrice = getDecorPrice(accObj.price);
          if (state.coins < curPrice) return;
          const prevScroll = drawerBodyEl ? drawerBodyEl.scrollTop : 0;
          state.coins -= curPrice;
          if (!Array.isArray(state.ownedCatAccessoriesByCat[selCat.id])) {
            state.ownedCatAccessoriesByCat[selCat.id] = [];
          }
          if (!state.ownedCatAccessoriesByCat[selCat.id].includes(accObj.id)) {
            state.ownedCatAccessoriesByCat[selCat.id].push(accObj.id);
          }
          state.catAccessories[selCat.id] = accObj.id;
          catwearPreview = null;
          addXp(16);
          SFX.sunburst();
          showToast(`${accObj.icon} Куплено для ${selCat.name} и сразу надето: «${accObj.name}» (+16 XP)`);
          renderHud();
          renderCats();
          renderDrawerContent();
          if (drawerBodyEl) drawerBodyEl.scrollTop = prevScroll;
          saveState();
        };

        const clearPrevBtn = mirrorCard.querySelector('[data-mirror-act="clear-preview"]');
        if (clearPrevBtn) {
          clearPrevBtn.addEventListener('click', () => {
            const prevScroll = drawerBodyEl ? drawerBodyEl.scrollTop : 0;
            clearCatwearPreview();
            SFX.plant();
            renderDrawerContent();
            if (drawerBodyEl) drawerBodyEl.scrollTop = prevScroll;
          });
        }
        const buyPrevBtn = mirrorCard.querySelector('[data-mirror-act="buy-preview"]');
        if (buyPrevBtn && shownAccObj) {
          buyPrevBtn.addEventListener('click', () => buyAccForSelectedCat(shownAccObj));
        }
        const unequipMirrorBtn = mirrorCard.querySelector('[data-mirror-act="unequip"]');
        if (unequipMirrorBtn) {
          unequipMirrorBtn.addEventListener('click', () => {
            const prevScroll = drawerBodyEl ? drawerBodyEl.scrollTop : 0;
            delete state.catAccessories[selCat.id];
            SFX.plant();
            showToast(`🐾 Украшение снято с ${selCat.name}`);
            renderCats();
            renderDrawerContent();
            if (drawerBodyEl) drawerBodyEl.scrollTop = prevScroll;
            saveState();
          });
        }
        drawerBodyEl.appendChild(mirrorCard);

        const renderCatAccSection = (sectionTitle, list, isExclusiveSection) => {
          const hSec = document.createElement('div');
          hSec.className = 'shop-section-title';
          hSec.textContent = sectionTitle;
          drawerBodyEl.appendChild(hSec);

          list.forEach((acc) => {
            const isOwned = selOwnedList.includes(acc.id);
            const isEquipped = equippedAccId === acc.id;
            const isPreviewing = previewAccId === acc.id;
            const price = getDecorPrice(acc.price);
            const canBuy = !isOwned && state.coins >= price;

            const card = document.createElement('div');
            card.className = `item-card${isEquipped ? ' equipped-card' : ''}${isPreviewing ? ' previewing-card' : ''}`;
            card.innerHTML = `
              <div class="item-thumb"><img src="${acc.img}" alt="${escapeHtml(acc.name)}" /></div>
              <div class="item-meta">
                <div class="item-title">
                  <span>${acc.icon} ${escapeHtml(acc.name)}</span>
                  ${acc.group === 'holiday' ? '<span class="tag-chip holiday-chip">🎄 Новый год</span>' : (isExclusiveSection ? '<span class="tag-chip exclusive-chip">✨ Именное</span>' : '')}
                  ${isOwned ? `<span class="tag-chip veg">${isEquipped ? 'Надето ✓' : 'В гардеробе'}</span>` : ''}
                  ${isPreviewing ? '<span class="tag-chip preview-chip">👀 Примерка</span>' : ''}
                </div>
                <div class="item-desc">${escapeHtml(acc.desc)}</div>
                <div class="item-actions">
                  ${isOwned ? `
                    <button type="button" class="btn-soft small" data-act="toggle-wear">
                      ${isEquipped ? `✓ Снять с ${escapeHtml(selCat.name)}` : `Надеть на ${escapeHtml(selCat.name)}`}
                    </button>
                  ` : `
                    <button type="button" class="btn-soft small${isPreviewing ? ' active-preview-btn' : ''}" data-act="preview-acc">
                      ${isPreviewing ? '✕ Снять примерку' : '👀 Примерить'}
                    </button>
                    <button type="button" class="btn-soft small" data-act="buy-acc" ${canBuy ? '' : 'disabled'}>
                      Купить · ${price} 🪙
                    </button>
                  `}
                </div>
              </div>
            `;

            const previewBtn = card.querySelector('[data-act="preview-acc"]');
            if (previewBtn) {
              previewBtn.addEventListener('click', () => {
                const prevScroll = drawerBodyEl ? drawerBodyEl.scrollTop : 0;
                if (catwearPreview && catwearPreview.catId === selCat.id && catwearPreview.accId === acc.id) {
                  catwearPreview = null;
                  SFX.plant();
                } else {
                  catwearPreview = { catId: selCat.id, accId: acc.id };
                  SFX.pet();
                }
                if (appEl) appEl.classList.toggle('preview-mode-active', isShopPreviewActive() || Boolean(catwearPreview));
                syncStageRect();
                renderCats();
                renderDrawerContent();
                if (drawerBodyEl) drawerBodyEl.scrollTop = prevScroll;
              });
            }
            const buyBtn = card.querySelector('[data-act="buy-acc"]');
            if (buyBtn) {
              buyBtn.addEventListener('click', () => buyAccForSelectedCat(acc));
            }
            const wearBtn = card.querySelector('[data-act="toggle-wear"]');
            if (wearBtn) {
              wearBtn.addEventListener('click', () => {
                const prevScroll = drawerBodyEl ? drawerBodyEl.scrollTop : 0;
                catwearPreview = null;
                if (appEl) appEl.classList.toggle('preview-mode-active', isShopPreviewActive());
                syncStageRect();
                if (state.catAccessories[selCat.id] === acc.id) {
                  delete state.catAccessories[selCat.id];
                  SFX.plant();
                  showToast(`🐾 Снято с ${selCat.name}`);
                } else {
                  state.catAccessories[selCat.id] = acc.id;
                  SFX.pet();
                  showToast(`${acc.icon} ${selCat.name} теперь носит «${acc.name}»!`);
                }
                renderCats();
                renderDrawerContent();
                if (drawerBodyEl) drawerBodyEl.scrollTop = prevScroll;
                saveState();
              });
            }
            drawerBodyEl.appendChild(card);
          });
        };

        // v150: Category tabs for Catwear (NO buyable holiday cat food!)
        const { exclusive, classic } = getAccessoriesForCat(selCat.id);
        const signatureOnly = exclusive.filter((a) => a.group !== 'holiday');
        const holidayOnly = [...exclusive, ...classic].filter((a) => a.group === 'holiday');
        const classicOnly = classic.filter((a) => a.group !== 'holiday');

        if (!['signature', 'classic', 'holiday'].includes(activeCatwearTab)) activeCatwearTab = 'signature';
        const cwTabs = document.createElement('div');
        cwTabs.className = 'shop-tabs';
        [
          { id: 'signature', label: `✨ Именные (${signatureOnly.length})` },
          { id: 'classic',   label: `🎀 Классика (${classicOnly.length})` },
          { id: 'holiday',   label: `🎄 Новый год (${holidayOnly.length})` }
        ].forEach((t) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `shop-tab-btn ${activeCatwearTab === t.id ? 'active' : ''}`;
          b.textContent = t.label;
          b.addEventListener('click', () => { activeCatwearTab = t.id; renderDrawerContent(); });
          cwTabs.appendChild(b);
        });
        drawerBodyEl.appendChild(cwTabs);

        if (activeCatwearTab === 'signature') {
          renderCatAccSection(`✨ Именные образы — только для ${selCat.name}`, signatureOnly, true);
        } else if (activeCatwearTab === 'holiday') {
          renderCatAccSection(`🎄 Новогодний образ для ${selCat.name}`, holidayOnly, true);
        } else {
          renderCatAccSection(`🎀 Классические украшения для ${selCat.name}`, classicOnly, false);
        }
        return;
      }

      if (room === 'wardrobe') {
        const previewRoom = state.currentZone || 'greenhouse';
        const curHair = (isShopPreviewActive() && shopPreview.homeHairstyle) || state.home.hairstyle || 'waves';
        const curOutfit = (isShopPreviewActive() && shopPreview.homeOutfit) || state.home.outfit || 'cozy';

        if (!['outfits', 'hair', 'profile'].includes(activeWardrobeTab)) activeWardrobeTab = 'outfits';
        const wTabs = document.createElement('div');
        wTabs.className = 'shop-tabs';
        [
          { id: 'outfits', label: '👗 Наряды' },
          { id: 'hair',    label: '💇‍♀️ Причёски и укладки' },
          { id: 'profile', label: '🎀 Имя' }
        ].forEach((t) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `shop-tab-btn ${activeWardrobeTab === t.id ? 'active' : ''}`;
          b.textContent = t.label;
          b.addEventListener('click', () => { activeWardrobeTab = t.id; renderDrawerContent(); });
          wTabs.appendChild(b);
        });
        drawerBodyEl.appendChild(wTabs);

        if (activeWardrobeTab === 'profile') {
          const hName = document.createElement('div');
          hName.className = 'shop-section-title';
          hName.textContent = '🎀 Имя хозяйки';
          drawerBodyEl.appendChild(hName);
          const nameRow = document.createElement('div');
          nameRow.className = 'home-name-row';
          nameRow.innerHTML = `
            <input type="text" id="shopHeroNameInput" maxlength="20" value="${(state.home.avatarName || 'Хозяйка').replace(/"/g, '&quot;')}" placeholder="Твоё имя" />
            <button type="button" class="btn-soft small" id="shopSaveHeroNameBtn">Сохранить</button>
          `;
          drawerBodyEl.appendChild(nameRow);
          nameRow.querySelector('#shopSaveHeroNameBtn').addEventListener('click', () => {
            const val = nameRow.querySelector('#shopHeroNameInput').value.trim() || 'Хозяйка';
            state.home.avatarName = val;
            renderHeroAvatar();
            saveState();
            showToast(`🎀 Приятно познакомиться, ${val}!`);
          });
          return;
        }

        if (activeWardrobeTab === 'outfits') {
          const hOut = document.createElement('div');
          hOut.className = 'shop-section-title';
          hOut.textContent = '👗 Наряды персонажа (примерка прямо здесь!)';
          drawerBodyEl.appendChild(hOut);

          HERO_OUTFITS.forEach((o) => {
            const owned = o.price === 0 || (state.home.ownedOutfits || []).includes(o.id);
            if (o.chestOnly && !owned && !isDecorItemUnlocked(o, `wardrobe:outfit:${o.id}`)) return;
            const equipped = (state.home.outfit || 'cozy') === o.id;
            const isPreviewing = isShopPreviewActive() && shopPreview.homeOutfit === o.id;
            const price = getDecorPrice(o.price);
            const canBuy = !owned && state.coins >= price;
            const card = document.createElement('div');
            card.className = `item-card${isPreviewing ? ' previewing-card' : equipped ? ' equipped-card' : ''}`;
            card.innerHTML = `
              <div class="item-thumb avatar-thumb-box">${renderAvatarCompositeHtml(o.id, curHair, 'thumb-avatar')}</div>
              <div class="item-meta">
                <div class="item-title">${o.name} ${o.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : equipped ? '<span class="tag-chip veg">Надето</span>' : ''}</div>
                <div class="item-desc">${o.desc}</div>
                <div class="item-actions">
                  ${equipped && !isPreviewing
                    ? '<span class="item-desc">✨ Твой текущий наряд</span>'
                    : `
                      <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                      ${owned
                        ? '<button type="button" class="btn-soft small" data-act="buy">Надеть</button>'
                        : `<button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>`}
                    `}
                </div>
              </div>
            `;
            const pBtn = card.querySelector('[data-act="preview"]');
            if (pBtn) pBtn.addEventListener('click', () => toggleShopPreviewSingle('homeOutfit', o.id, previewRoom));
            const bBtn = card.querySelector('[data-act="buy"]');
            if (bBtn) {
              bBtn.addEventListener('click', () => {
                if (!owned) {
                  const curPrice = getDecorPrice(o.price);
                  if (state.coins < curPrice) return;
                  state.coins -= curPrice;
                  state.home.ownedOutfits.push(o.id);
                  addXp(12); SFX.sunburst(); showToast(`👗 Куплен наряд «${o.name}»!`);
                } else { SFX.plant(); showToast(`👗 Надет наряд «${o.name}»`); }
                state.home.outfit = o.id;
                if (shopPreview && shopPreview.homeOutfit !== undefined) {
                  delete shopPreview.homeOutfit;
                  if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
                }
                renderHeroAvatar(); renderHud(); renderDrawerContent(); saveState();
              });
            }
            drawerBodyEl.appendChild(card);
          });
          return;
        }

        const hHair = document.createElement('div');
        hHair.className = 'shop-section-title';
        hHair.textContent = '💇‍♀️ Причёски и головные уборы';
        drawerBodyEl.appendChild(hHair);

        HERO_HAIRSTYLES.forEach((hr) => {
          const owned = hr.price === 0 || (state.home.ownedHairstyles || []).includes(hr.id);
          if (hr.chestOnly && !owned && !isDecorItemUnlocked(hr, `wardrobe:hair:${hr.id}`)) return;
          const equipped = (state.home.hairstyle || 'waves') === hr.id;
          const isPreviewing = isShopPreviewActive() && shopPreview.homeHairstyle === hr.id;
          const price = getDecorPrice(hr.price);
          const canBuy = !owned && state.coins >= price;
          const card = document.createElement('div');
          card.className = `item-card${isPreviewing ? ' previewing-card' : equipped ? ' equipped-card' : ''}`;
          card.innerHTML = `
            <div class="item-thumb avatar-thumb-box avatar-thumb-head">${renderAvatarCompositeHtml(curOutfit, hr.id, 'thumb-avatar')}</div>
            <div class="item-meta">
              <div class="item-title">${hr.name} ${hr.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : equipped ? '<span class="tag-chip veg">Выбрано</span>' : ''}</div>
              <div class="item-desc">${hr.desc}</div>
              <div class="item-actions">
                ${equipped && !isPreviewing
                  ? '<span class="item-desc">✨ Твоя текущая причёска</span>'
                  : `
                    <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                    ${owned
                      ? '<button type="button" class="btn-soft small" data-act="buy">Надеть</button>'
                      : `<button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>`}
                  `}
              </div>
            </div>
          `;
          const pBtn = card.querySelector('[data-act="preview"]');
          if (pBtn) pBtn.addEventListener('click', () => toggleShopPreviewSingle('homeHairstyle', hr.id, previewRoom));
          const bBtn = card.querySelector('[data-act="buy"]');
          if (bBtn) {
            bBtn.addEventListener('click', () => {
              if (!owned) {
                const curPrice = getDecorPrice(hr.price);
                if (state.coins < curPrice) return;
                state.coins -= curPrice;
                if (!Array.isArray(state.home.ownedHairstyles)) state.home.ownedHairstyles = ['waves', 'high_bun', 'buns'];
                state.home.ownedHairstyles.push(hr.id);
                addXp(12); SFX.sunburst(); showToast(`💇‍♀️ Куплена причёска «${hr.name}»!`);
              } else { SFX.plant(); showToast(`💇‍♀️ Выбрана причёска «${hr.name}»`); }
              state.home.hairstyle = hr.id;
              if (shopPreview && shopPreview.homeHairstyle !== undefined) {
                delete shopPreview.homeHairstyle;
                if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
              }
              renderHeroAvatar(); renderHud(); renderDrawerContent(); saveState();
            });
          }
          drawerBodyEl.appendChild(card);
        });
        return;
      }

      if (room === 'greenhouse') {
        if (!['walls', 'table', 'decor', 'xmas'].includes(activeShopTab)) activeShopTab = 'decor';
        const tabs = [
          { id: 'walls', label: '🌿 Под крышу' },
          { id: 'table', label: '🪵 Стол и горшки' },
          { id: 'decor', label: '🪴 Лейка и декор' },
          { id: 'xmas',  label: '🎄 Новый год' }
        ];
        const tabBar = document.createElement('div');
        tabBar.className = 'shop-tabs';
        tabs.forEach((t) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `shop-tab-btn ${activeShopTab === t.id ? 'active' : ''}`;
          b.textContent = t.label;
          b.addEventListener('click', () => { activeShopTab = t.id; renderDrawerContent(); });
          tabBar.appendChild(b);
        });
        drawerBodyEl.appendChild(tabBar);

        const ownedSet = new Set(state.decor.owned || []);
        const isXmasItem = (it) => String(it.id || '').includes('xmas') || String(it.name || '').includes('🎄') || String(it.name || '').includes('⛄') || String(it.name || '').includes('💂');
        const renderSingleSelectSection = (title, items, prefix, decorField, currentId, onEquip) => {
          const visibleItems = (items || []).filter((item) => {
            const key = `${prefix}:${item.id}`;
            const unlockKey = `greenhouse:${prefix}:${item.id}`;
            const isOwned = item.price === 0 || ownedSet.has(key);
            if (isOwned) return false;
            if (item.chestOnly && !isDecorItemUnlocked(item, unlockKey)) return false;
            return true;
          });
          if (visibleItems.length === 0) return 0;
          const h = document.createElement('div');
          h.className = 'shop-section-title';
          h.textContent = title;
          drawerBodyEl.appendChild(h);

          visibleItems.forEach((item) => {
            const key = `${prefix}:${item.id}`;
            const isPreviewing = isShopPreviewActive() && shopPreview.room === 'greenhouse' && shopPreview[decorField] === item.id;
            const price = getDecorPrice(item.price);
            const canBuy = state.coins >= price;

            const card = document.createElement('div');
            card.className = `item-card${isPreviewing ? ' previewing-card' : ''}`;
            const thumbHtml = item.img
              ? `<div class="item-thumb"><img src="${item.img}" alt="${item.name}" /></div>`
              : `<div class="swatch-thumb" style="background:${item.swatch}">${item.icon}</div>`;
            card.innerHTML = `
              ${thumbHtml}
              <div class="item-meta">
                <div class="item-title">
                  ${item.name}
                  ${item.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''}
                  ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : ''}
                </div>
                <div class="item-desc">${item.desc}</div>
                <div class="item-actions">
                  <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">
                    ${isPreviewing ? '✕ Снять' : '👁 Примерить'}
                  </button>
                  <button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>
                </div>
              </div>
            `;
            const prevBtn = card.querySelector('[data-act="preview"]');
            if (prevBtn) prevBtn.addEventListener('click', () => toggleShopPreviewSingle(decorField, item.id, 'greenhouse'));
            const buyBtn = card.querySelector('[data-act="buy"]');
            if (buyBtn) {
              buyBtn.addEventListener('click', () => {
                const curPrice = getDecorPrice(item.price);
                if (state.coins < curPrice) return;
                state.coins -= curPrice;
                if (!state.decor.owned.includes(key)) state.decor.owned.push(key);
                addXp(12);
                SFX.sunburst();
                showToast(decorField === 'wallTheme'
                  ? `🛍 Куплено: ${item.name}! Перенесено в меню света сверху ☀️ (+12 XP)`
                  : `🛍 Куплено и установлено: ${item.name}! Перенесено в «Мебель» (+12 XP)`);
                onEquip(item.id);
                if (decorField === 'tableStyle') syncGreenhouseTableclothSandbox(item.id);
                if (decorField === 'wallTheme') syncRoomVisitors();
                if (shopPreview && shopPreview.room === 'greenhouse' && shopPreview[decorField] !== undefined) {
                  delete shopPreview[decorField];
                  if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true);
                  else syncPreviewModeUI();
                }
                renderDecor('greenhouse');
                renderPlanters();
                renderHud();
                if (lightPopoverEl && !lightPopoverEl.hidden) renderLightPopover();
                renderDrawerContent();
                saveState();
              });
            }
            drawerBodyEl.appendChild(card);
          });
          return visibleItems.length;
        };

        const renderGhPropsList = (title, list) => {
          const visibleItems = (list || []).filter((item) => {
            const key = `prop:${item.id}`;
            const isOwned = ownedSet.has(key);
            if (isOwned) return false;
            if (item.merchantOnly) return false;
            if (item.chestOnly && !isDecorItemUnlocked(item, `greenhouse:prop:${item.id}`)) return false;
            return true;
          });
          if (visibleItems.length === 0) return 0;
          const h = document.createElement('div');
          h.className = 'shop-section-title';
          h.textContent = title;
          drawerBodyEl.appendChild(h);
          visibleItems.forEach((item) => {
            const key = `prop:${item.id}`;
            const isPreviewing = isShopPreviewActive() && shopPreview.room === 'greenhouse' && (
              (shopPreview.propsAdd || []).includes(item.id) || (shopPreview.propsRemove || []).includes(item.id)
            );
            const price = getDecorPrice(item.price);
            const canBuy = state.coins >= price;
            const card = document.createElement('div');
            card.className = `item-card${isPreviewing ? ' previewing-card' : ''}`;
            card.innerHTML = `
              <div class="item-thumb"><img src="${item.img}" alt="${item.name}" /></div>
              <div class="item-meta">
                <div class="item-title">${item.name} ${item.merchantOnly ? '<span class="merchant-exclusive-tag">🧳 Торговец</span>' : ''} ${item.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : ''}</div>
                <div class="item-desc">${item.desc}</div>
                <div class="item-actions">
                  <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                  <button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>
                </div>
              </div>
            `;
            card.querySelector('[data-act="preview"]').addEventListener('click', () => toggleShopPreviewProp(item.id, 'greenhouse'));
            card.querySelector('[data-act="buy"]').addEventListener('click', () => {
              const curPrice = getDecorPrice(item.price);
              if (state.coins < curPrice) return;
              state.coins -= curPrice;
              if (!state.decor.owned.includes(key)) state.decor.owned.push(key);
              if (!state.decor.activeProps.includes(item.id)) state.decor.activeProps.push(item.id);
              addXp(12); SFX.sunburst(); showToast(`🌷 Поставлено: ${item.name}! Перенесено в «Мебель» (+12 XP)`);
              if (shopPreview && shopPreview.room === 'greenhouse') {
                shopPreview.propsAdd = (shopPreview.propsAdd || []).filter((x) => x !== item.id);
                shopPreview.propsRemove = (shopPreview.propsRemove || []).filter((x) => x !== item.id);
                if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
              }
              renderDecor('greenhouse'); renderHud(); renderDrawerContent(); saveState();
            });
            drawerBodyEl.appendChild(card);
          });
          return visibleItems.length;
        };

        let shownCount = 0;
        if (activeShopTab === 'walls') {
          shownCount += renderSingleSelectSection('Декор под крышей и у окон', SHOP_CATALOG.outdoor.filter((it) => !isXmasItem(it)), 'outdoor', 'outdoorDecor', state.decor.outdoorDecor, (id) => { state.decor.outdoorDecor = id; });
        } else if (activeShopTab === 'table') {
          shownCount += renderSingleSelectSection('Скатерть на стол', SHOP_CATALOG.table.filter((it) => !isXmasItem(it)), 'table', 'tableStyle', state.decor.tableStyle, (id) => { state.decor.tableStyle = id; });
          shownCount += renderSingleSelectSection('Стиль горшков и блюдец', SHOP_CATALOG.pots, 'pots', 'potStyle', state.decor.potStyle, (id) => { state.decor.potStyle = id; });
        } else if (activeShopTab === 'decor') {
          shownCount += renderSingleSelectSection('Лейка на тумбе', SHOP_CATALOG.wateringCan, 'can', 'wateringCanSkin', state.decor.wateringCanSkin, (id) => { state.decor.wateringCanSkin = id; });
          shownCount += renderGhPropsList('Уютные вещи и кошачий декор', SHOP_CATALOG.props.filter((it) => !isXmasItem(it)));
        } else if (activeShopTab === 'xmas') {
          shownCount += renderSingleSelectSection('🎄 Новогодняя арка под крышу', SHOP_CATALOG.outdoor.filter((it) => isXmasItem(it) || it.id === 'none'), 'outdoor', 'outdoorDecor', state.decor.outdoorDecor, (id) => { state.decor.outdoorDecor = id; });
          shownCount += renderSingleSelectSection('🎄 Новогодняя скатерть', SHOP_CATALOG.table.filter((it) => isXmasItem(it) || it.id === 'oak'), 'table', 'tableStyle', state.decor.tableStyle, (id) => { state.decor.tableStyle = id; });
          shownCount += renderGhPropsList('🎄 Новогодние украшения оранжереи', SHOP_CATALOG.props.filter((it) => isXmasItem(it)));
          if (shownCount === 0) appendShopAllOwnedNote();
          appendHolidayChestNote('greenhouse');
          return;
        }
        if (shownCount === 0) appendShopAllOwnedNote();
        return;
      }

      // ===== Type-Sorted Boutique for Ogorod / Kitchen / Cafe (with dedicated 🎄 Новый год tab!) =====
      const rCat = ROOM_SHOP_CATALOG[room];
      const rOwned = new Set(state.roomDecor?.owned || []);
      const rState = state.roomDecor?.[room] || { theme: 'default', style: '', activeProps: [] };
      const isRoomXmas = (it) => String(it.id || '').includes('xmas') || String(it.name || '').includes('🎄') || String(it.name || '').includes('⛄') || String(it.name || '').includes('💂') || String(it.name || '').includes('🍪') || String(it.name || '').includes('🧣');
      const allProps = rCat?.props || [];
      const regularProps = allProps.filter((it) => !isRoomXmas(it));
      const xmasProps = allProps.filter((it) => isRoomXmas(it));

      const roomSubTabs = [
        ...(rCat?.styles ? [{ id: 'styles', label: room === 'kitchen' ? '🍽 Посуда' : '🍽 Сервировка' }] : []),
        ...(regularProps.length > 0 ? [{ id: 'decor', label: '🪴 Декор' }] : []),
        ...(xmasProps.length > 0 ? [{ id: 'xmas', label: '🎄 Новый год' }] : [])
      ];
      if (!roomSubTabs.some((t) => t.id === activeRoomSubTab[room])) {
        activeRoomSubTab[room] = roomSubTabs[0].id;
      }
      const curSub = activeRoomSubTab[room];
      const rTabBar = document.createElement('div');
      rTabBar.className = 'shop-tabs';
      roomSubTabs.forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `shop-tab-btn ${curSub === t.id ? 'active' : ''}`;
        b.textContent = t.label;
        b.addEventListener('click', () => { activeRoomSubTab[room] = t.id; renderDrawerContent(); });
        rTabBar.appendChild(b);
      });
      drawerBodyEl.appendChild(rTabBar);

      if (curSub === 'styles' && rCat.styles) {
        const unownedStyles = rCat.styles.filter((item) => {
          const key = `${room}:style:${item.id}`;
          return !(item.price === 0 || rOwned.has(key));
        });
        if (unownedStyles.length === 0) {
          appendShopAllOwnedNote();
          return;
        }
        const hSt = document.createElement('div');
        hSt.className = 'shop-section-title';
        hSt.textContent = `✨ ${rCat.styleLabel} (можно примерять!)`;
        drawerBodyEl.appendChild(hSt);

        unownedStyles.forEach((item) => {
          const key = `${room}:style:${item.id}`;
          const isPreviewing = isShopPreviewActive() && shopPreview.room === room && shopPreview.roomStyle === item.id;
          const price = getDecorPrice(item.price);
          const canBuy = state.coins >= price;
          const card = document.createElement('div');
          card.className = `item-card${isPreviewing ? ' previewing-card' : ''}`;
          const thumbHtml = item.img
            ? `<div class="item-thumb"><img src="${item.img}" alt="${item.name}" /></div>`
            : `<div class="swatch-thumb" style="background:${item.swatch}">${item.icon}</div>`;
          card.innerHTML = `
            ${thumbHtml}
            <div class="item-meta">
              <div class="item-title">${item.name} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : ''}</div>
              <div class="item-desc">${item.desc}</div>
              <div class="item-actions">
                <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                <button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>
              </div>
            </div>
          `;
          const pBtn = card.querySelector('[data-act="preview"]');
          if (pBtn) pBtn.addEventListener('click', () => toggleShopPreviewSingle('roomStyle', item.id, room));
          const bBtn = card.querySelector('[data-act="buy"]');
          if (bBtn) {
            bBtn.addEventListener('click', () => {
              const curPrice = getDecorPrice(item.price);
              if (state.coins < curPrice) return;
              state.coins -= curPrice;
              if (!state.roomDecor.owned.includes(key)) state.roomDecor.owned.push(key);
              addXp(14); SFX.sunburst(); showToast(`🛍 Куплено: ${item.name}! Перенесено в «Мебель» (+14 XP)`);
              state.roomDecor[room].style = item.id;
              if (shopPreview && shopPreview.room === room && shopPreview.roomStyle !== undefined) {
                delete shopPreview.roomStyle;
                if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
              }
              renderDecor(room); renderRoomScene(room); renderHud(); renderDrawerContent(); saveState();
            });
          }
          drawerBodyEl.appendChild(card);
        });
        return;
      }

      // Render only unowned regular Decor props OR New Year Holiday props
      const showProps = (curSub === 'xmas' ? xmasProps : regularProps).filter((item) => {
        const key = `${room}:prop:${item.id}`;
        if (rOwned.has(key)) return false;
        if (item.merchantOnly) return false;
        // The same rail is already free among the kitchen furniture
        if (item.id === 'herb_bundle') return false;
        if (item.chestOnly && !isDecorItemUnlocked(item, key)) return false;
        return true;
      });
      if (showProps.length > 0) {
        const hPr = document.createElement('div');
        hPr.className = 'shop-section-title';
        hPr.textContent = curSub === 'xmas' ? '🎄 Новогодний декор (можно примерять!)' : '🌷 Украшения этой комнаты (можно примерять!)';
        drawerBodyEl.appendChild(hPr);

        showProps.forEach((item) => {
          const key = `${room}:prop:${item.id}`;
          const isPreviewing = isShopPreviewActive() && shopPreview.room === room && (
            (shopPreview.propsAdd || []).includes(item.id) || (shopPreview.propsRemove || []).includes(item.id)
          );
          const price = getDecorPrice(item.price);
          const canBuy = state.coins >= price;
          const thumbHtml = item.img
            ? `<div class="item-thumb"><img src="${item.img}" alt="${item.name}" /></div>`
            : `<div class="swatch-thumb" style="background:${item.swatch}">${item.icon}</div>`;
          const card = document.createElement('div');
          card.className = `item-card${isPreviewing ? ' previewing-card' : ''}`;
          card.innerHTML = `
            ${thumbHtml}
            <div class="item-meta">
              <div class="item-title">${item.name} ${item.merchantOnly ? '<span class="merchant-exclusive-tag">🧳 Торговец</span>' : ''} ${item.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : ''}</div>
              <div class="item-desc">${item.desc}</div>
              <div class="item-actions">
                <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                <button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>
              </div>
            </div>
          `;
          card.querySelector('[data-act="preview"]').addEventListener('click', () => toggleShopPreviewProp(item.id, room));
          card.querySelector('[data-act="buy"]').addEventListener('click', () => {
            const curPrice = getDecorPrice(item.price);
            if (state.coins < curPrice) return;
            state.coins -= curPrice;
            if (!state.roomDecor.owned.includes(key)) state.roomDecor.owned.push(key);
            if (!state.roomDecor[room].activeProps.includes(item.id)) state.roomDecor[room].activeProps.push(item.id);
            addXp(12); SFX.sunburst(); showToast(`🌷 Поставлено: ${item.name}! Перенесено в «Мебель» (+12 XP)`);
            if (shopPreview && shopPreview.room === room) {
              shopPreview.propsAdd = (shopPreview.propsAdd || []).filter((x) => x !== item.id);
              shopPreview.propsRemove = (shopPreview.propsRemove || []).filter((x) => x !== item.id);
              if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
            }
            renderDecor(room); renderRoomScene(room); renderHud(); renderDrawerContent(); saveState();
          });
          drawerBodyEl.appendChild(card);
        });
      } else {
        appendShopAllOwnedNote();
      }
      if (curSub === 'xmas') appendHolidayChestNote(room);
      return;
    }

    if (activeDrawer === 'bouquets') {
      drawerTitleEl.textContent = '💐 Стойка букетов';
      const speed = getGrowthSpeedMultiplier();
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = isNightShiftMode()
        ? '🌙 Сейчас Звёздная ночь — букетная закрыта для покупателей до рассвета, можно спокойно собирать букеты и ставить их в вазы Домика (+10% к чаевым). Вернуть утро можно кнопкой 🌙 сверху.'
        : 'Букеты собираются ~25–40 мин (синхронно с оранжереей!). Покупатели приходят прямо сюда к стойке, а ещё букеты можно ставить в вазы Домика (+10% к чаевым).';
      drawerBodyEl.appendChild(intro);

      // Show active bouquet crafting queue slots
      const activeSlots = (state.bouquetQueue || []).map((s, idx) => ({ ...s, idx })).filter((s) => s.recipeId);
      if (activeSlots.length > 0) {
        const hQ = document.createElement('div');
        hQ.className = 'shop-section-title';
        hQ.textContent = '🎀 Сейчас на стойке';
        drawerBodyEl.appendChild(hQ);
        activeSlots.forEach((s) => {
          const r = BOUQUET_RECIPES[s.recipeId];
          if (!r) return;
          const done = s.progress >= 1;
          const rem = Math.ceil(((1 - s.progress) * (r.craftSec || 1800)) / speed);
          const card = document.createElement('div');
          card.className = `item-card${done ? ' equipped-card' : ''}`;
          card.innerHTML = `
            <div class="item-thumb"><img src="${r.img}" alt="${r.name}" /></div>
            <div class="item-meta">
              <div class="item-title">${r.name} <span class="tag-chip ${done ? 'veg' : ''}">${done ? 'Готов ✨' : formatGrowTime(rem)}</span></div>
              <div class="item-actions">
                ${done ? '<button type="button" class="btn-soft small chest-open-btn">💐 Забрать букет</button>' : '<span class="item-desc">Аккуратно собирается и перевязывается лентой…</span>'}
              </div>
            </div>
          `;
          const btn = card.querySelector('button');
          if (btn) btn.addEventListener('click', () => collectBouquetSlot(s.idx));
          drawerBodyEl.appendChild(card);
        });
      }

      const hRec = document.createElement('div');
      hRec.className = 'shop-section-title';
      hRec.textContent = '📖 Рецепты букетов';
      drawerBodyEl.appendChild(hRec);

      const hasFreeSlot = (state.bouquetQueue || []).some((s) => !s.recipeId);
      const allBouquets = Object.values(BOUQUET_RECIPES);
      const visibleBouquets = allBouquets.filter((r) => isBouquetUnlocked(r.id) || (state.bouquets[r.id] || 0) > 0);
      visibleBouquets.forEach((r) => {
        const have = state.bouquets[r.id] || 0;
        const canCraft = hasFreeSlot && isBouquetUnlocked(r.id) && Boolean(getMatchingIngredients(r));
        const mainUnlocked = Object.keys(r.ingredients || {}).every((pid) => isPlantUnlocked(pid));
        const altUnlocked = r.altIngredients && Object.keys(r.altIngredients).every((pid) => isPlantUnlocked(pid));
        const ingText = mainUnlocked && altUnlocked
          ? `${formatIngredientList(r.ingredients)}  ИЛИ  ${formatIngredientList(r.altIngredients)}`
          : mainUnlocked
            ? formatIngredientList(r.ingredients)
            : formatIngredientList(r.altIngredients || r.ingredients);
        const priceWithWrap = Math.round(r.sellCoins * (1 + getRoomStyleBonus('bouquets')));

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-thumb"><img src="${r.img}" alt="${r.name}" /></div>
          <div class="item-meta">
            <div class="item-title">${r.name} ${have > 0 ? `<span class="mini-badge">×${have}</span>` : ''}</div>
            <div class="item-desc">${r.desc}</div>
            <div class="item-desc"><strong>Нужно:</strong> ${ingText} · ⏱ ${Math.round((r.craftSec || 1800) / 60)} мин</div>
            <div class="item-actions">
              <button type="button" class="btn-soft small ${canCraft ? 'chest-open-btn' : ''}" data-act="craft" ${canCraft ? '' : 'disabled'}>
                ${hasFreeSlot ? `🎀 Поставить собирать (+${r.xp} XP)` : 'Стойка занята (2/2)'}
              </button>
              <span class="item-desc">${have > 0 ? `Готово ×${have} · для гостей у стойки` : `~${priceWithWrap} 🪙 у гостей`}</span>
            </div>
          </div>
        `;
        card.querySelector('[data-act="craft"]').addEventListener('click', () => startCraftingBouquet(r.id));
        drawerBodyEl.appendChild(card);
      });

      if (visibleBouquets.length < allBouquets.length) {
        const note = document.createElement('div');
        note.className = 'mystery-note-card';
        note.innerHTML = '<strong>✨ Новые букеты</strong><br/>Выпадают из сундуков (как только открыты нужные цветы)!';
        drawerBodyEl.appendChild(note);
      }
      return;
    }

    if (activeDrawer === 'kitchen') {
      drawerTitleEl.textContent = '🍲 Уютная кухня';
      const speed = getGrowthSpeedMultiplier();
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = 'Кликай прямо на 🫖 Чайничек, 🍲 Кастрюльку или 🧁 Духовку на плите (или выбирай рецепт ниже) — откроется интерактивное «Поле готовки»! Во время готовки блюдо можно помешать каждые 3 мин (+10%).';
      drawerBodyEl.appendChild(intro);

      // Show active cooking stove stations (all busy slots across all stations!)
      ensureKitchenQueueSynced();
      const activeStove = [];
      STOVE_ORDER.forEach((sid) => {
        const list = getKitchenStationSlots(sid);
        list.forEach(({ slot, queueIdx, slotNum }) => {
          if (slot.recipeId) activeStove.push({ s: slot, queueIdx, slotNum, cap: list.length });
        });
      });
      if (activeStove.length > 0) {
        const hS = document.createElement('div');
        hS.className = 'shop-section-title';
        hS.textContent = '🔥 Сейчас на плите';
        drawerBodyEl.appendChild(hS);
        activeStove.forEach(({ s, queueIdx, slotNum, cap }) => {
          const r = KITCHEN_RECIPES[s.recipeId];
          if (!r) return;
          const st = STOVE_STATIONS[s.station || r.station || 'oven'];
          const done = s.progress >= 1;
          const spoiled = Boolean(done && s.spoiled);
          const stirReady = isSlotStirReady(s);
          const rem = Math.ceil(((1 - s.progress) * getEffectiveCookSec(r)) / speed);
          const slotLabel = cap > 1 ? ` #${slotNum}` : '';
          const card = document.createElement('div');
          card.className = `item-card${done ? ' equipped-card' : ''}`;
          card.innerHTML = `
            <div class="item-thumb"><img src="${r.img}" alt="${r.name}" /></div>
            <div class="item-meta">
              <div class="item-title">${r.name}${slotLabel} <span class="tag-chip ${done ? 'veg' : ''}">${st.emoji} ${spoiled ? '💨 Подгорело' : (done ? 'Готово ✨' : formatGrowTime(rem))}</span></div>
              <div class="item-actions">
                ${done ? `<button type="button" class="btn-soft small chest-open-btn" data-act="collect">${spoiled ? '💨 Убрать' : '🍽 Забрать с плиты'}</button>` : (stirReady ? '<button type="button" class="btn-soft small chest-open-btn" data-act="stir">🥄 Помешать (+10%)</button>' : '<span class="item-desc">Ароматно томится на плите…</span>')}
              </div>
            </div>
          `;
          const colBtn = card.querySelector('[data-act="collect"]');
          if (colBtn) colBtn.addEventListener('click', () => collectKitchenSlot(queueIdx));
          const stirBtn = card.querySelector('[data-act="stir"]');
          if (stirBtn) {
            stirBtn.addEventListener('click', () => {
              if (!requireActiveSession('помешать блюдо')) return;
              closeDrawer();
              openCookingField({ station: s.station, recipeId: r.id, mode: 'stir', slotIdx: queueIdx });
            });
          }
          drawerBodyEl.appendChild(card);
        });
      }

      const hRec = document.createElement('div');
      hRec.className = 'shop-section-title';
      hRec.textContent = '📖 Открытые рецепты';
      drawerBodyEl.appendChild(hRec);

      const allDishes = Object.values(KITCHEN_RECIPES);
      const visibleDishes = allDishes.filter((r) => isDishUnlocked(r.id) || (state.dishes[r.id] || 0) > 0);
      visibleDishes.forEach((r) => {
        const have = state.dishes[r.id] || 0;
        const cookingNow = (state.kitchenQueue || []).filter((s) => s && s.recipeId === r.id).length;
        const stockLabel = cookingNow > 0
          ? `🧺 В корзинке: ${have} шт. (+${cookingNow} на плите)`
          : `🧺 В корзинке: ${have} шт.`;
        const st = STOVE_STATIONS[r.station || 'oven'];
        const stList = getKitchenStationSlots(st.id);
        const cap = stList.length;
        const freeCount = stList.filter((x) => !x.slot.recipeId).length;
        const stationFree = freeCount > 0;
        const canCraft = stationFree && isDishUnlocked(r.id) && Boolean(getMatchingIngredients(r));
        const mainUnlocked = Object.keys(r.ingredients || {}).every((pid) => isPlantUnlocked(pid));
        const altUnlocked = r.altIngredients && Object.keys(r.altIngredients).every((pid) => isPlantUnlocked(pid));
        const ingText = mainUnlocked && altUnlocked
          ? `${formatIngredientList(r.ingredients)}  ИЛИ  ${formatIngredientList(r.altIngredients)}`
          : mainUnlocked
            ? formatIngredientList(r.ingredients)
            : formatIngredientList(r.altIngredients || r.ingredients);
        const priceWithCookware = Math.round(r.sellCoins * (1 + getRoomStyleBonus('kitchen')));

        const card = document.createElement('div');
        card.className = `item-card${r.forCats ? ' rare-card' : ''}`;
        card.innerHTML = `
          <div class="item-thumb"><img src="${r.img}" alt="${r.name}" /></div>
          <div class="item-meta">
            <div class="item-title">
              <span>${r.name}</span>
              <span class="tag-chip ${r.forCats ? '' : 'veg'}">${st.emoji} ${r.forCats ? 'Котам 🐱' : st.name}</span>
              <span class="tag-chip dish-stock-chip${have > 0 ? ' has-stock' : ''}">${stockLabel}</span>
            </div>
            <div class="item-desc">${r.desc}</div>
            <div class="item-desc"><strong>Нужно:</strong> ${ingText} · ⏱ ${Math.round((r.cookSec || 1800) / 60)} мин</div>
            <div class="item-actions">
              <button type="button" class="btn-soft small ${canCraft ? 'chest-open-btn' : ''}" data-act="cook" ${canCraft ? '' : 'disabled'}>
                ${stationFree ? `👩‍🍳 Готовить (${st.name.toLowerCase()}${cap > 1 ? ` · своб. ${freeCount}/${cap}` : ''})` : `${st.name} занята (${cap}/${cap})`}
              </button>
              ${!r.forCats ? `<span class="item-desc">~${priceWithCookware} 🪙 в ☕ Кафе</span>` : ''}
            </div>
          </div>
        `;
        card.querySelector('[data-act="cook"]').addEventListener('click', () => startCookingDish(r.id));
        drawerBodyEl.appendChild(card);
      });

      const hSlots = document.createElement('div');
      hSlots.className = 'shop-section-title';
      hSlots.textContent = '🔓 Дополнительные слоты кухни';
      drawerBodyEl.appendChild(hSlots);
      ['kettle', 'pot', 'oven'].forEach((k) => {
        drawerBodyEl.appendChild(createSlotUpgradeCard(k));
      });

      if (visibleDishes.length < allDishes.length) {
        const note = document.createElement('div');
        note.className = 'mystery-note-card';
        note.innerHTML = '<strong>🎁 Новые рецепты блюд</strong><br/>Выпадают из Кулинарного сундука — и открываются только после того, как ты найдёшь нужные для них растения!';
        drawerBodyEl.appendChild(note);
      }
      return;
    }

    if (activeDrawer === 'cafe' || (activeDrawer === 'album' && activeAlbumTab === 'guests')) {
      if (activeDrawer === 'cafe') drawerTitleEl.textContent = '☕ Кафешка и гости';
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = `В Кафешке гости заказывают блюда и чай с 🍲 Кухни и заходят погладить котиков 🐾 (кафешка открыта и днём, и в Звёздную ночь!). Обслужено гостей: ${state.cafe.totalServed || 0}.`;
      drawerBodyEl.appendChild(intro);

      // Clean home for «Вестник оранжереи» (Dish of the Day, Theme & Weekend Merchant — no ugly floating wall pill!)
      const gazetteNow = Date.now();
      const gazetteTheme = getTodayCafeTheme(gazetteNow);
      const gazetteDod = KITCHEN_RECIPES[getTodayDishOfDayId(gazetteNow)];
      const gazetteWknd = isWeekendNow(gazetteNow);
      const gazetteBtn = document.createElement('button');
      gazetteBtn.type = 'button';
      gazetteBtn.className = 'item-card gazette-shortcut-card';
      gazetteBtn.innerHTML = `
        <div class="item-thumb" style="font-size:24px">${gazetteWknd ? '🧳' : '📰'}</div>
        <div class="item-meta" style="text-align:left">
          <div class="item-title">Вестник оранжереи ${gazetteWknd ? '· Торговец здесь!' : ''}</div>
          <div class="item-desc">Блюдо дня: ${escapeHtml(gazetteDod?.name || 'Чай')} · ${escapeHtml(gazetteTheme.name)}</div>
        </div>
      `;
      gazetteBtn.addEventListener('click', () => {
        closeDrawer();
        openCafeBoardModal(gazetteWknd ? 'merchant' : 'today');
      });
      drawerBodyEl.appendChild(gazetteBtn);

      // Show live table status (guest or cooldown pause between visits)
      const cafeTableCount = ensureCafeSeatsSynced();
      const hTables = document.createElement('div');
      hTables.className = 'shop-section-title';
      hTables.textContent = `🪑 Столики сейчас (${cafeTableCount}/${MAX_CAFE_TABLES})`;
      drawerBodyEl.appendChild(hTables);
      for (let si = 0; si < cafeTableCount; si += 1) {
        const s = state.cafe?.seats?.[si];
        const cdUntil = state.cafe?.seatCooldowns?.[si] || 0;
        const row = document.createElement('div');
        row.className = 'item-card';
        if (s && CAFE_GUESTS[s.guestId]) {
          const g = CAFE_GUESTS[s.guestId];
          const phaseTxt = s.phase === 'done'
            ? `Оставил +${s.payout} 🪙 — забери чаевые!`
            : s.phase === 'eating'
              ? `${s.orderKind === 'catVisit' ? `Гладит ${CATS[s.orderId]?.name || 'котика'} 🐾` : 'Кушает'} · осталось ~${formatGrowTime(((1 - (s.progress || 0)) * (s.eatSec || 1500)) / getGrowthSpeedMultiplier())}`
              : (s.orderKind === 'catVisit' ? `Хочет погладить ${CATS[s.orderId]?.name || 'котика'} 🐾` : `Заказал: ${KITCHEN_RECIPES[s.orderId]?.name || 'блюдо'}`);
          row.innerHTML = `
            <div class="item-thumb"><img src="${g.img}" alt="${g.name}" /></div>
            <div class="item-meta">
              <div class="item-title">Столик ${si + 1} · ${g.name}</div>
              <div class="item-desc">${phaseTxt}</div>
            </div>
          `;
        } else if (cdUntil > now) {
          row.innerHTML = `
            <div class="item-thumb" style="font-size:26px">🪑</div>
            <div class="item-meta">
              <div class="item-title">Столик ${si + 1} · Свободен</div>
              <div class="item-desc">Сейчас свободно — новый гость заглянет в любой момент.</div>
            </div>
          `;
        } else {
          row.innerHTML = `
            <div class="item-thumb" style="font-size:26px">🪑</div>
            <div class="item-meta">
              <div class="item-title">Столик ${si + 1} · Свободен</div>
              <div class="item-desc">${isNightShiftMode() ? 'Закрыто до рассвета 🌙' : 'Ждёт новых гостей (придут, когда есть еда или котики).'}</div>
            </div>
          `;
        }
        drawerBodyEl.appendChild(row);
      }

      const hMoreTables = document.createElement('div');
      hMoreTables.className = 'shop-section-title';
      hMoreTables.textContent = '🔓 Новые столики в кафешке';
      drawerBodyEl.appendChild(hMoreTables);
      drawerBodyEl.appendChild(createSlotUpgradeCard('cafeTables'));

      const h1 = document.createElement('div');
      h1.className = 'shop-section-title';
      h1.textContent = '📖 Альбом гостей (новые VIP открываются с уровнями!)';
      drawerBodyEl.appendChild(h1);

      Object.values(CAFE_GUESTS).forEach((g) => {
        const unlocked = (state.level || 1) >= (g.minLevel || 1);
        const fl = state.cafe.friendship[g.id] || 0;
        const hearts = `${'♥'.repeat(fl)}<span class="hearts-empty">${'♥'.repeat(5 - fl)}</span>`;
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-thumb"><img src="${g.img}" alt="${g.name}" style="${unlocked ? '' : 'filter:brightness(0.35) contrast(0.7);opacity:0.65'}" /></div>
          <div class="item-meta">
            <div class="item-title">
              ${unlocked ? g.name : `🔒 VIP-гость (Ур. ${g.minLevel})`}
              ${unlocked ? `<span class="mini-badge">Дружба ${fl}/5</span>` : '<span class="tag-chip">За уровень</span>'}
            </div>
            ${unlocked ? `<div class="hearts-row">${hearts}</div>` : ''}
            <div class="item-desc">${unlocked ? `${g.role} · Чаевые: +${Math.round((fl * 0.12 + (g.tipBonus || 0)) * 100)}%` : `Откроется на Уровне ${g.minLevel} — оставляет огромные чаевые (+${Math.round((g.tipBonus || 0) * 100)}%)!`}</div>
            ${unlocked ? `<div class="item-desc">«${g.quotes[0]}»</div>` : ''}
          </div>
        `;
        drawerBodyEl.appendChild(card);
      });
      return;
    }

    if (activeDrawer === 'wardrobe' || activeDrawer === 'home') {
      const previewRoom = state.currentZone || 'greenhouse';
      drawerTitleEl.textContent = '👗 Гардероб хозяйки';
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = 'Меняй имя, наряд и причёску — твой персонаж всегда путешествует с тобой по Оранжерее, Кухне и Кафешке!';
      drawerBodyEl.appendChild(intro);

      const hName = document.createElement('div');
      hName.className = 'shop-section-title';
      hName.textContent = '🎀 Имя персонажа';
      drawerBodyEl.appendChild(hName);

      const nameRow = document.createElement('div');
      nameRow.className = 'home-name-row';
      nameRow.innerHTML = `
        <input type="text" id="heroNameInput" maxlength="20" value="${(state.home.avatarName || 'Хозяйка').replace(/"/g, '&quot;')}" placeholder="Твоё имя" />
        <button type="button" class="btn-soft small" id="saveHeroNameBtn">Сохранить</button>
      `;
      drawerBodyEl.appendChild(nameRow);
      nameRow.querySelector('#saveHeroNameBtn').addEventListener('click', () => {
        const val = nameRow.querySelector('#heroNameInput').value.trim() || 'Хозяйка';
        state.home.avatarName = val;
        renderHeroAvatar();
        saveState();
        showToast(`🎀 Приятно познакомиться, ${val}!`);
      });

      const curHair = (isShopPreviewActive() && shopPreview.homeHairstyle) || state.home.hairstyle || 'waves';
      const curOutfit = (isShopPreviewActive() && shopPreview.homeOutfit) || state.home.outfit || 'cozy';

      if ((state.level || 1) > 1) {
        const scaleNote = document.createElement('div');
        scaleNote.className = 'shop-level-price-note';
        scaleNote.style.cssText = 'font-size:12px;color:#7a5a44;background:rgba(255,244,226,0.85);border:1px solid rgba(226,184,132,0.45);border-radius:12px;padding:6px 10px;margin:0 0 10px;';
        scaleNote.textContent = `📈 Ур. ${state.level}: цены нарядов ×${getDecorPriceMultiplier().toFixed(2).replace(/\.00$/, '')} (растут вместе с уровнем и доходом)`;
        drawerBodyEl.appendChild(scaleNote);
      }

      const hOutfits = document.createElement('div');
      hOutfits.className = 'shop-section-title';
      hOutfits.textContent = '👗 Гардероб — наряды';
      drawerBodyEl.appendChild(hOutfits);

      HERO_OUTFITS.forEach((o) => {
        const owned = o.price === 0 || (state.home.ownedOutfits || []).includes(o.id);
        if (o.chestOnly && !owned && !isDecorItemUnlocked(o, `wardrobe:outfit:${o.id}`)) return;
        const equipped = (state.home.outfit || 'cozy') === o.id;
        const isPreviewing = isShopPreviewActive() && shopPreview.homeOutfit === o.id;
        const price = getDecorPrice(o.price);
        const canBuy = !owned && state.coins >= price;
        const card = document.createElement('div');
        card.className = `item-card${isPreviewing ? ' previewing-card' : equipped ? ' equipped-card' : ''}`;
        card.innerHTML = `
          <div class="item-thumb avatar-thumb-box">${renderAvatarCompositeHtml(o.id, curHair, 'thumb-avatar')}</div>
          <div class="item-meta">
            <div class="item-title">${o.name} ${o.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : equipped ? '<span class="tag-chip veg">Надето</span>' : ''}</div>
            <div class="item-desc">${o.desc}</div>
            <div class="item-actions">
              ${equipped && !isPreviewing
                ? '<span class="item-desc">✨ Текущий наряд</span>'
                : `
                  <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                  ${owned
                    ? '<button type="button" class="btn-soft small" data-act="buy">Надеть</button>'
                    : `<button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>`}
                `
              }
            </div>
          </div>
        `;
        const pBtn = card.querySelector('[data-act="preview"]');
        if (pBtn) pBtn.addEventListener('click', () => toggleShopPreviewSingle('homeOutfit', o.id, previewRoom));
        const b = card.querySelector('[data-act="buy"]');
        if (b) {
          b.addEventListener('click', () => {
            if (!owned) {
              const curPrice = getDecorPrice(o.price);
              if (state.coins < curPrice) return;
              state.coins -= curPrice;
              state.home.ownedOutfits.push(o.id);
              addXp(12);
              SFX.sunburst();
              showToast(`👗 Куплен наряд «${o.name}»!`);
            } else {
              SFX.plant();
              showToast(`👗 Надет наряд «${o.name}»`);
            }
            state.home.outfit = o.id;
            if (shopPreview && shopPreview.homeOutfit !== undefined) {
              delete shopPreview.homeOutfit;
              if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
            }
            renderHud();
            renderHeroAvatar();
            renderDrawerContent();
            saveState();
          });
        }
        drawerBodyEl.appendChild(card);
      });

      const hHairs = document.createElement('div');
      hHairs.className = 'shop-section-title';
      hHairs.textContent = '💇‍♀️ Причёски и головные уборы';
      drawerBodyEl.appendChild(hHairs);

      HERO_HAIRSTYLES.forEach((hr) => {
        const owned = hr.price === 0 || (state.home.ownedHairstyles || []).includes(hr.id);
        if (hr.chestOnly && !owned && !isDecorItemUnlocked(hr, `wardrobe:hair:${hr.id}`)) return;
        const equipped = (state.home.hairstyle || 'waves') === hr.id;
        const isPreviewing = isShopPreviewActive() && shopPreview.homeHairstyle === hr.id;
        const price = getDecorPrice(hr.price);
        const canBuy = !owned && state.coins >= price;
        const card = document.createElement('div');
        card.className = `item-card${isPreviewing ? ' previewing-card' : equipped ? ' equipped-card' : ''}`;
        card.innerHTML = `
          <div class="item-thumb avatar-thumb-box avatar-thumb-head">${renderAvatarCompositeHtml(curOutfit, hr.id, 'thumb-avatar')}</div>
          <div class="item-meta">
            <div class="item-title">${hr.name} ${hr.chestOnly ? '<span class="tag-chip">Из сундука ✨</span>' : ''} ${isPreviewing ? '<span class="tag-chip">Примерка 👁</span>' : equipped ? '<span class="tag-chip veg">Выбрано</span>' : ''}</div>
            <div class="item-desc">${hr.desc}</div>
            <div class="item-actions">
              ${equipped && !isPreviewing
                ? '<span class="item-desc">✨ Текущая причёска</span>'
                : `
                  <button type="button" class="btn-soft small btn-preview ${isPreviewing ? 'active' : ''}" data-act="preview">${isPreviewing ? '✕ Снять' : '👁 Примерить'}</button>
                  ${owned
                    ? '<button type="button" class="btn-soft small" data-act="buy">Надеть</button>'
                    : `<button type="button" class="btn-soft small" data-act="buy" ${canBuy ? '' : 'disabled'}>Купить · ${price} 🪙</button>`}
                `
              }
            </div>
          </div>
        `;
        const pBtn = card.querySelector('[data-act="preview"]');
        if (pBtn) pBtn.addEventListener('click', () => toggleShopPreviewSingle('homeHairstyle', hr.id, previewRoom));
        const b = card.querySelector('[data-act="buy"]');
        if (b) {
          b.addEventListener('click', () => {
            if (!owned) {
              const curPrice = getDecorPrice(hr.price);
              if (state.coins < curPrice) return;
              state.coins -= curPrice;
              if (!Array.isArray(state.home.ownedHairstyles)) state.home.ownedHairstyles = ['waves', 'high_bun', 'buns'];
              state.home.ownedHairstyles.push(hr.id);
              addXp(12);
              SFX.sunburst();
              showToast(`💇‍♀️ Куплена причёска «${hr.name}»!`);
            } else {
              SFX.plant();
              showToast(`💇‍♀️ Выбрана причёска «${hr.name}»`);
            }
            state.home.hairstyle = hr.id;
            if (shopPreview && shopPreview.homeHairstyle !== undefined) {
              delete shopPreview.homeHairstyle;
              if (!hasAnyPreviewOverrides(shopPreview)) clearShopPreview(true); else syncPreviewModeUI();
            }
            renderHud();
            renderHeroAvatar();
            renderDrawerContent();
            saveState();
          });
        }
        drawerBodyEl.appendChild(card);
      });

      const hMood = document.createElement('div');
      hMood.className = 'shop-section-title';
      hMood.textContent = '☀️ Свет и время суток';
      drawerBodyEl.appendChild(hMood);

      const curZoneForWardrobe = getPreviewRoom();
      const activeEff = resolveGlobalLight(getEffectiveLightKey(curZoneForWardrobe));
      const baseGlForWardrobe = resolveGlobalLight(getGlobalLightKey());
      const lightCard = document.createElement('div');
      lightCard.className = 'item-card';
      lightCard.innerHTML = `
        <div class="swatch-thumb" style="background:${activeEff.swatch}">${activeEff.icon}</div>
        <div class="item-meta">
          <div class="item-title">Сейчас: ${activeEff.name}</div>
          <div class="item-desc">${activeEff.isBase
            ? 'Основное время суток действует сразу во всех комнатах, а купленный свет можно включать в каждой комнате отдельно.'
            : `Особый свет этой комнаты (общее время суток: ${baseGlForWardrobe.name}). Переключить можно в меню «${activeEff.icon}» сверху.`}</div>
          <div class="item-actions">
            <button type="button" class="btn-soft small" id="openTopLightMenuBtn">☀️ Открыть меню света сверху</button>
          </div>
        </div>
      `;
      lightCard.querySelector('#openTopLightMenuBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        closeDrawer();
        if (musicPopoverEl) musicPopoverEl.hidden = true;
        if (levelPopoverEl) levelPopoverEl.hidden = true;
        renderLightPopover();
        if (lightPopoverEl) lightPopoverEl.hidden = false;
      });
      drawerBodyEl.appendChild(lightCard);
      return;
    }

    if (activeDrawer === 'layout') {
      const zone = state.currentZone || 'greenhouse';
      const zoneNames = { greenhouse: 'Оранжерея', ogorod: 'Огород', kitchen: 'Кухня', cafe: 'Кафешка', study: 'Учебная' };
      drawerTitleEl.textContent = `🛋 Расстановка · ${zoneNames[zone] || zone}`;

      renderSidePanelTabs('furniture');
      const placedIds = ensureRoomSandbox(zone);
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = placedIds.length === 0
        ? 'Здесь всё твоё и купленное! Комната сейчас пустая — нажимай на карточки ниже, чтобы ставить вещи и двигать куда угодно!'
        : 'Здесь всё твоё и купленное. Нажимай, чтобы поставить или убрать, а двигать, поворачивать и менять размер можно прямо в комнате!';
      drawerBodyEl.appendChild(intro);

      // Quick actions bar: Empty Bare Room / Starter Preset / Reset Positions
      const presetsRow = document.createElement('div');
      presetsRow.className = 'layout-presets-row';
      [
        { label: '🧹 Пустая комната', apply: () => clearSandboxRoom(zone) },
        { label: '✨ Базовая расстановка', apply: () => applySandboxPreset(zone) },
        {
          label: '🧲 Сбросить сдвиги',
          apply: () => {
            if (state.roomTransforms) state.roomTransforms[zone] = {};
            selectLayoutItem(zone, null);
          }
        }
      ].forEach((pr) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'layout-preset-btn';
        btn.textContent = pr.label;
        btn.addEventListener('click', () => {
          pr.apply();
          SFX.plant();
          renderDecor(zone);
          if (zone === 'greenhouse') renderPlanters();
          else renderRoomScene(zone);
          renderHeroAvatar(zone);
          renderCats(zone);
          renderDrawerContent();
          saveState();
        });
        presetsRow.appendChild(btn);
      });
      drawerBodyEl.appendChild(presetsRow);

      // Gather ALL owned servings/styles, tablecloths/cans/pots, and decorations for the «✨ Примерка» tab!
      const servingCards = [];
      const ownedDecorCards = [];
      if (zone === 'greenhouse') {
        const d = state.decor;
        const ownedList = Array.isArray(d.owned) ? d.owned : [];
        const actProps = Array.isArray(d.activeProps) ? d.activeProps : [];

        (SHOP_CATALOG.table || []).filter((t) => t.price === 0 || ownedList.includes(`table:${t.id}`)).forEach((t) => {
          servingCards.push({
            name: t.name,
            img: t.img,
            icon: t.icon || '🧺',
            isOn: () => (d.tableStyle || 'oak') === t.id,
            onClick: () => {
              d.tableStyle = t.id;
              syncGreenhouseTableclothSandbox(t.id);
              SFX.plant(); renderDecor('greenhouse'); renderPlanters(); renderDrawerContent(); saveState();
            }
          });
        });

        (SHOP_CATALOG.pots || []).filter((p) => p.price === 0 || ownedList.includes(`pots:${p.id}`)).forEach((p) => {
          servingCards.push({
            name: p.name,
            img: p.img,
            icon: p.icon || '🪴',
            isOn: () => (d.potStyle || 'classic') === p.id,
            onClick: () => {
              d.potStyle = p.id;
              SFX.plant(); renderDecor('greenhouse'); renderPlanters(); renderDrawerContent(); saveState();
            }
          });
        });

        (SHOP_CATALOG.wateringCan || []).filter((c) => c.price === 0 || ownedList.includes(`can:${c.id}`)).forEach((c) => {
          servingCards.push({
            name: c.name,
            img: c.img,
            icon: c.icon || '🚿',
            isOn: () => (d.wateringCanSkin || 'default') === c.id,
            onClick: () => {
              d.wateringCanSkin = c.id;
              SFX.plant(); renderDecor('greenhouse'); renderHud(); renderDrawerContent(); saveState();
            }
          });
        });

        (SHOP_CATALOG.outdoor || []).filter((o) => o.id !== 'none' && ownedList.includes(`outdoor:${o.id}`)).forEach((o) => {
          ownedDecorCards.push({
            name: o.name,
            img: o.img,
            icon: o.icon,
            isOn: () => d.outdoorDecor === o.id,
            onClick: () => {
              d.outdoorDecor = d.outdoorDecor === o.id ? 'none' : o.id;
              SFX.plant(); renderDecor('greenhouse'); renderDrawerContent(); saveState();
            }
          });
        });
        (SHOP_CATALOG.props || []).filter((p) => ownedList.includes(`prop:${p.id}`)).forEach((p) => {
          ownedDecorCards.push({
            name: p.name,
            img: p.img,
            icon: p.icon,
            isOn: () => actProps.includes(p.id),
            onClick: () => {
              if (!Array.isArray(d.activeProps)) d.activeProps = [];
              const idx = d.activeProps.indexOf(p.id);
              if (idx >= 0) d.activeProps.splice(idx, 1);
              else d.activeProps.push(p.id);
              SFX.plant(); renderDecor('greenhouse'); renderDrawerContent(); saveState();
            }
          });
        });
      } else {
        if (!state.roomDecor) state.roomDecor = { owned: [], bouquets: { theme: 'default', style: 'craft', activeProps: [] }, ogorod: { theme: 'default', style: 'default', activeProps: [] }, kitchen: { theme: 'default', style: 'ceramic', activeProps: [] }, cafe: { theme: 'default', style: 'bistro', activeProps: [] }, home: { activeProps: [] } };
        if (!state.roomDecor[zone]) state.roomDecor[zone] = { theme: 'default', style: 'default', activeProps: [] };
        const rd = state.roomDecor[zone];
        const ownedKeys = Array.isArray(state.roomDecor.owned) ? state.roomDecor.owned : [];
        const cat = ROOM_SHOP_CATALOG[zone];

        (cat?.styles || []).filter((s) => s.price === 0 || ownedKeys.includes(`${zone}:style:${s.id}`)).forEach((s) => {
          servingCards.push({
            name: s.name,
            img: s.img,
            icon: s.icon || '🍽️',
            isOn: () => (rd.style || (cat.styles[0]?.id)) === s.id,
            onClick: () => {
              rd.style = s.id;
              SFX.plant(); renderDecor(zone); renderRoomScene(zone); renderDrawerContent(); saveState();
            }
          });
        });

        (cat?.props || []).filter((p) => ownedKeys.includes(`${zone}:prop:${p.id}`)).forEach((p) => {
          ownedDecorCards.push({
            name: p.name,
            img: p.img,
            icon: p.icon,
            isOn: () => (rd.activeProps || []).includes(p.id),
            onClick: () => {
              if (!Array.isArray(rd.activeProps)) rd.activeProps = [];
              const idx = rd.activeProps.indexOf(p.id);
              if (idx >= 0) rd.activeProps.splice(idx, 1);
              else rd.activeProps.push(p.id);
              SFX.plant(); renderDecor(zone); renderRoomScene(zone); renderDrawerContent(); saveState();
            }
          });
        });
      }

      // Helper to render visual 3-column PNG card grids
      const renderSandboxGrid = (titleText, items) => {
        if (!items || items.length === 0) return;
        const h = document.createElement('div');
        h.className = 'shop-section-title';
        h.textContent = titleText;
        drawerBodyEl.appendChild(h);
        const grid = document.createElement('div');
        grid.className = 'sandbox-item-grid';
        items.forEach((it) => {
          const on = it.isOn();
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `sandbox-item-card${on ? ' is-placed' : ''}`;
          card.innerHTML = `
            <span class="sandbox-card-badge">${it.count || (on ? 'ОК' : '+')}</span>
            ${it.onMinus ? '<span class="sandbox-card-minus" role="button" title="Убрать одну штуку">−</span>' : ''}
            <div class="sandbox-card-thumb">
              ${it.img ? `<img src="${it.img}" alt="" draggable="false" />` : `<span>${it.icon || '✨'}</span>`}
            </div>
            <div class="sandbox-card-name">${it.name}</div>
          `;
          card.addEventListener('click', (e) => {
            if (it.onMinus && e.target.closest('.sandbox-card-minus')) it.onMinus();
            else it.onClick();
          });
          grid.appendChild(card);
        });
        drawerBodyEl.appendChild(grid);
      };

      // Unified «Мебель» view: ALL free furniture/props + ALL owned servings & shop decor in one place
      const catTitle = document.createElement('div');
      catTitle.className = 'shop-section-title';
      catTitle.textContent = '🐾 Места котиков';
      drawerBodyEl.appendChild(catTitle);
      const catPlaces = document.createElement('div');
      catPlaces.className = 'cat-place-list';
      for (let place = 1; place <= MAX_CATS_PER_ROOM; place += 1) {
        const row = document.createElement('label');
        row.className = 'cat-place-row';
        row.innerHTML = `<span>Место ${place}</span><select>${getCatPlaceOptionsHtml(zone, place)}</select>`;
        const select = row.querySelector('select');
        select.addEventListener('change', () => pinCatToPlace(zone, place, select.value || null));
        catPlaces.appendChild(row);
      }
      drawerBodyEl.appendChild(catPlaces);

      // Copies of the same piece share one card with a counter; tablecloths live with the rest of serving styles
      const sbList = (FLAT_SANDBOX_CATALOG[zone] || []).filter((x) => !x.id.startsWith('gh_cloth_'));
      const toCards = (group) => {
        const byImg = new Map();
        sbList.filter((x) => x.group === group).forEach((x) => byImg.set(x.img, [...(byImg.get(x.img) || []), x]));
        return [...byImg.values()].map((copies) => {
          const placed = copies.filter((x) => isSandboxPlaced(zone, x.id));
          const next = copies.find((x) => !isSandboxPlaced(zone, x.id));
          const single = copies.length === 1;
          return {
            name: single ? copies[0].name : copies[0].name.replace(/\s*\d+$/, ''),
            img: copies[0].img,
            isOn: () => placed.length > 0,
            count: single ? null : `${placed.length}/${getSandboxCopyLimit(copies[0].id, copies.length)}`,
            onClick: () => {
              if (single) toggleSandboxItem(zone, copies[0].id);
              else if (next) toggleSandboxItem(zone, next.id);
            },
            onMinus: !single && placed.length > 0 ? () => toggleSandboxItem(zone, placed[placed.length - 1].id) : null
          };
        });
      };
      renderSandboxGrid('🪑 Мебель комнаты', toCards('furn'));
      renderSandboxGrid('🏺 Посуда, стаканы и мелочи', toCards('prop'));
      if (servingCards.length > 0) {
        const srvTitle = zone === 'greenhouse'
          ? '🪴 Скатерти, горшки и лейки'
          : (zone === 'kitchen' ? '🍳 Сервировка и посуда' : '🎀 Сервировка столиков');
        renderSandboxGrid(srvTitle, servingCards);
      }
      if (ownedDecorCards.length > 0) {
        renderSandboxGrid('✨ Купленные украшения и декор', ownedDecorCards);
      }

      return;
    }

    if (activeDrawer === 'upgrades') {
      drawerTitleEl.textContent = '✨ Улучшения и слоты';
      const intro = document.createElement('p');
      intro.className = 'drawer-intro';
      intro.textContent = 'Покупай дополнительные горшки и кухонные слоты за монеты (каждый следующий дороже!) и прокачивай инструменты оранжереи.';
      drawerBodyEl.appendChild(intro);

      const hSlots = document.createElement('div');
      hSlots.className = 'shop-section-title';
      hSlots.textContent = '🔓 Расширение слотов (за монеты)';
      drawerBodyEl.appendChild(hSlots);
      SLOT_UPGRADE_ORDER.forEach((slotKey) => {
        drawerBodyEl.appendChild(createSlotUpgradeCard(slotKey));
      });

      const hTools = document.createElement('div');
      hTools.className = 'shop-section-title';
      hTools.textContent = '🛠 Инструменты и уют';
      drawerBodyEl.appendChild(hTools);

      UPGRADES.forEach((u) => {
        const lvl = state.upgrades[u.id] || 0;
        const maxed = lvl >= u.maxLevel;
        const cost = upgradeCost(u);
        const canBuy = !maxed && state.sunlight >= cost.sun && state.coins >= cost.coins;

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-thumb" style="font-size:28px">${u.icon}</div>
          <div class="item-meta">
            <div class="item-title">${u.name} <span class="mini-badge">Ур. ${lvl}/${u.maxLevel}</span></div>
            <div class="item-desc">${u.desc}</div>
            <div class="item-actions">
              ${maxed
                ? '<span class="tag-chip veg">Максимум</span>'
                : `<button type="button" class="btn-soft small" ${canBuy ? '' : 'disabled'}>Улучшить · ${cost.sun} ☀️ + ${cost.coins} 🪙</button>`
              }
            </div>
          </div>
        `;
        const btn = card.querySelector('button');
        if (btn) {
          btn.addEventListener('click', () => {
            state.sunlight -= cost.sun;
            state.coins -= cost.coins;
            state.upgrades[u.id] = lvl + 1;
            addXp(20);
            SFX.sunburst();
            showToast(`✨ ${u.name} улучшено до Ур. ${lvl + 1}!`);
            renderHud();
            renderDrawerContent();
            saveState();
          });
        }
        drawerBodyEl.appendChild(card);
      });
    }
  }

  // ===== Study Submission (Photo + Study Chat/Lab + Antigravity Direct Verification) =====
  let activeStudyTab = 'photo';
  let activeChatKind = 'Подготовка к лабе в Gemini';
  let pendingAgentClaimsCount = 0;

  function updateAgentClaimBadges(count) {
    pendingAgentClaimsCount = Math.max(0, Number(count) || 0);
    if (agentClaimBadgeEl) {
      agentClaimBadgeEl.hidden = pendingAgentClaimsCount <= 0;
      agentClaimBadgeEl.textContent = String(pendingAgentClaimsCount);
    }
    if (agentTabBadgeEl) {
      agentTabBadgeEl.hidden = pendingAgentClaimsCount <= 0;
      agentTabBadgeEl.textContent = String(pendingAgentClaimsCount);
    }
  }

  function updateStudySubmitButton() {
    if (activeStudyTab === 'photo') {
      submitStudyBtn.hidden = false;
      submitStudyBtn.textContent = 'Проверить фото и забрать свет';
      submitStudyBtn.disabled = !pendingImageDataUrl;
    } else if (activeStudyTab === 'chat') {
      submitStudyBtn.hidden = false;
      submitStudyBtn.textContent = 'Проверить чат и забрать свет';
      const txt = (studyChatInputEl?.value || '').trim();
      const isShareUrl = /^https?:\/\/(g\.co\/gemini\/share|gemini\.google\.com\/share)\/\S+$/i.test(txt);
      submitStudyBtn.disabled = !(isShareUrl || txt.length >= 60);
    } else {
      submitStudyBtn.hidden = true;
    }
  }

  function setStudyTab(tab) {
    activeStudyTab = tab === 'agent' ? 'agent' : 'photo';
    document.querySelectorAll('.study-tab-btn').forEach((btn) => {
      const isAct = btn.dataset.studyTab === activeStudyTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    if (studyPhotoPanelEl) studyPhotoPanelEl.hidden = activeStudyTab !== 'photo';
    if (studyChatPanelEl) studyChatPanelEl.hidden = activeStudyTab !== 'chat';
    if (studyAgentPanelEl) studyAgentPanelEl.hidden = activeStudyTab !== 'agent';
    if (studyOptionsRowEl) studyOptionsRowEl.hidden = activeStudyTab === 'agent';
    studyStatusEl.hidden = true;
    updateStudySubmitButton();
    if (activeStudyTab === 'agent') {
      refreshAgentClaims();
    }
  }

  function openStudyModal() {
    closePotPopover();
    verifyModeTagEl.textContent = '🤖 ИИ-проверка + 5 вопросов + анти-дубль';
    clearPendingPhoto();
    if (studyChatInputEl) {
      studyChatInputEl.value = '';
      if (studyChatCharCountEl) studyChatCharCountEl.textContent = '0 символов (нужно от 60)';
    }
    studyStatusEl.hidden = true;
    bugHunterCheck.checked = false;
    studyModalEl.hidden = false;
    // If Antigravity already prepared a verified reward, open directly on the Agent tab!
    setStudyTab(pendingAgentClaimsCount > 0 ? 'agent' : 'photo');
    pollPendingAgentClaims();
  }

  function closeStudyModal() {
    studyModalEl.hidden = true;
  }

  function clearPendingPhoto() {
    pendingImageDataUrl = null;
    pendingImageFile = null;
    studyFileInput.value = '';
    dropzoneEmptyEl.hidden = false;
    dropzonePreviewEl.hidden = true;
    updateStudySubmitButton();
  }

  function handleSelectedFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showStudyStatus('warn', 'Нужен файл картинки (JPG, PNG или скриншот).');
      return;
    }
    if (activeStudyTab !== 'photo') setStudyTab('photo');
    pendingImageFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      pendingImageDataUrl = reader.result;
      studyPreviewImg.src = pendingImageDataUrl;
      dropzoneEmptyEl.hidden = true;
      dropzonePreviewEl.hidden = false;
      updateStudySubmitButton();
      studyStatusEl.hidden = true;
    };
    reader.readAsDataURL(file);
  }

  async function pollPendingAgentClaims() {
    try {
      const res = await fetch(VERIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ping' })
      });
      if (!res.ok) return;
      const json = await res.json().catch(() => null);
      if (json && typeof json.pending_agent_claims === 'number') {
        updateAgentClaimBadges(json.pending_agent_claims);
      }
    } catch {
      // Offline — ignore quietly
    }
  }

  async function refreshAgentClaims() {
    if (!agentClaimsListEl) return;
    agentClaimsListEl.innerHTML = '<div class="agent-claims-empty">Проверяю ожидающие награды от Antigravity…</div>';
    try {
      const res = await fetch(VERIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list_agent_claims' })
      });
      if (!res.ok) throw new Error('HTTP error');
      const json = await res.json().catch(() => null);
      const claims = Array.isArray(json?.claims) ? json.claims : [];
      updateAgentClaimBadges(claims.length);

      if (claims.length === 0) {
        agentClaimsListEl.innerHTML = '<div class="agent-claims-empty">Пока нет новых наград от Antigravity. Напиши мне в любой чат: «Проверь мой чат в Gemini / проверь мою учёбу и начисли награду в оранжерею»!</div>';
        return;
      }

      const tierNames = {
        standard: '✨ Хороший старт',
        medium: '☀️ Солидная работа',
        rich: '🌟 Большая работа',
        epic: '🏆 Мега-труд!'
      };
      agentClaimsListEl.innerHTML = '';
      claims.forEach((c) => {
        const card = document.createElement('div');
        card.className = 'agent-claim-card';
        const tLabel = tierNames[c.tier] || '☀️ Учебная работа';
        const qBadge = c.quiz_count >= 3 ? ` · 🧠 ${c.quiz_count} вопр.` : '';
        card.innerHTML = `
          <div class="agent-claim-info">
            <div class="agent-claim-title">🤖 ${escapeQuizHtml(c.topic || 'Проверенная учёба')}</div>
            <div class="agent-claim-meta">${tLabel} (${c.effort_score || 6}/10)${qBadge} · ${escapeQuizHtml(c.note || '')}</div>
          </div>
          <button type="button" class="btn-primary small" data-claim-id="${escapeQuizHtml(c.id)}">🎁 Забрать</button>
        `;
        card.querySelector('button').addEventListener('click', () => claimAgentRewardByTarget({ claimId: c.id }));
        agentClaimsListEl.appendChild(card);
      });
    } catch {
      agentClaimsListEl.innerHTML = '<div class="agent-claims-empty">Не удалось связаться с облаком проверки — попробуй нажать «🔄 Проверить» чуть позже.</div>';
    }
  }

  async function claimAgentRewardByTarget({ claimId = null, claimCode = null } = {}) {
    showStudyStatus('ok', 'Забираю проверенную награду от Antigravity…');
    try {
      const payload = { action: 'claim_agent_reward' };
      if (claimId) payload.claim_id = claimId;
      if (claimCode) payload.claim_code = claimCode.trim().toUpperCase();
      const res = await fetch(VERIFY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => null);
      if (!json || !json.ok) {
        showStudyStatus('warn', json?.reason || 'Награда не найдена или уже активирована.');
        refreshAgentClaims();
        return;
      }

      if (agentCodeInputEl) agentCodeInputEl.value = '';
      updateAgentClaimBadges(Math.max(0, pendingAgentClaimsCount - 1));
      grantStudyReward({
        tier: json.tier || 'medium',
        effortScore: json.effort_score ?? 6,
        note: json.note || 'Antigravity проверил(а) твою учёбу!',
        isBugHunter: false,
        isDemo: false
      });
      closeStudyModal();
      pollPendingAgentClaims();

      const cleanQuiz = sanitizeClientQuiz(json.quiz);
      if (cleanQuiz.length >= 3) {
        openStudyQuizModal({
          topic: json.topic || 'Разбор с Antigravity',
          questions: cleanQuiz,
          isDemo: false
        });
      }
    } catch {
      showStudyStatus('warn', 'Ошибка соединения с облаком — попробуй ещё раз.');
    }
  }

  async function verifyChatViaCloudAI(chatText, sourceHint) {
    const resp = await fetch(VERIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'verify_chat',
        chat_text: chatText,
        source_hint: sourceHint || 'Учебный чат (Gemini)'
      })
    });
    if (!resp.ok) return null;
    const json = await resp.json().catch(() => null);
    if (!json || json.code === 'NO_API_KEY' || json.code === 'AI_ERROR' || json.code === 'SERVER_ERROR') {
      return null;
    }
    return json;
  }

  function showStudyStatus(kind, htmlText) {
    studyStatusEl.className = `study-status ${kind}`;
    studyStatusEl.innerHTML = htmlText;
    studyStatusEl.hidden = false;
  }

  async function hashDataUrl(dataUrl) {
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode(dataUrl);
      const buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Safe fallback for file:// origin where crypto.subtle may be unavailable
    let h = 2166136261;
    for (let i = 0; i < dataUrl.length; i += 7) {
      h ^= dataUrl.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `fallback-${(h >>> 0).toString(16)}-${dataUrl.length}`;
  }

  function compressDataUrl(dataUrl, maxDim = 1280) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function verifyViaCloudAI(dataUrl) {
    const compact = await compressDataUrl(dataUrl, 1280);
    const match = compact.match(/^data:(image\/[^;]+);base64,(.+)$/);
    if (!match) return null;
    const resp = await fetch(VERIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'verify_study',
        mime_type: match[1],
        image_base64: match[2]
      })
    });
    if (!resp.ok) return null;
    const json = await resp.json().catch(() => null);
    if (!json || json.code === 'NO_API_KEY' || json.code === 'AI_ERROR' || json.code === 'SERVER_ERROR') {
      return null;
    }
    return json;
  }

  async function verifyWithGemini(dataUrl, apiKey) {
    const compact = await compressDataUrl(dataUrl, 1280);
    const match = compact.match(/^data:(image\/[^;]+);base64,(.+)$/);
    if (!match) return null;
    const mimeType = match[1];
    const base64 = match[2];
    const prompt = [
      'Ты честный, внимательный и умный проверяющий в уютной учебной игре для студентки электротехники.',
      'Посмотри на фото: это реально выполненная учебная работа (решение задачи, формулы, код, конспект, упражнение, разбор), а не пустой лист/мем/селфи?',
      'НЕ снижай оценку за почерк или мелкие ошибки. Оцени объём честно: standard (1-3), medium (4-6), rich (7-8), epic (9-10 для плотной страницы/нескольких задач).',
      'Если ok: true, составь РОВНО 5 коротких, логичных, разнообразных вопросов НА ИВРИТЕ (q, все options и explain — только на иврите, термины как в израильских курсах; note и topic — на русском) СТРОГО ПО СОДЕРЖАНИЮ ФОТО (метод, условие применимости, смысл величины, «что изменится, если…», проверка/ловушка). Без глупых вопросов про цвет ручки или оформление. У каждого вопроса ровно 4 кратких варианта ответа (options), 1 правильный (correct_index 0..3) и 1 предложение пояснения (explain). Формулы пиши в обычном Unicode без LaTeX-команд.',
      'Ответь строго JSON без markdown:',
      '{"ok": true, "tier": "medium", "effort_score": 6, "note": "короткая фраза до 12 слов", "topic": "тема 2-5 слов", "quiz": [{"q": "...", "options": ["...","...","...","..."], "correct_index": 0, "explain": "..."}]}'
    ].join('\n');

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64 } }
            ]
          }],
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json'
          }
        })
      }
    );
    if (!resp.ok) return null;
    const json = await resp.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    return JSON.parse(jsonMatch[0]);
  }

  // ===== Study room: the hostess studies at her desk while the player studies too =====
  const STUDY_MIN_MINUTES = 10;
  const STUDY_STREAK_MINUTES = 15;
  const STUDY_HIDDEN_GRACE_MS = 10 * 1000;
  const STUDY_PAUSE_LIMIT_MS = 15 * 60 * 1000;
  let studyHiddenAt = 0;
  let studyWakeLock = null;
  let studyLeaveTarget = null;
  let studyPanelKey = '';

  function getStudySession() {
    return state.studyRoom?.session || null;
  }

  function isStudyRunning() {
    return getStudySession()?.phase === 'run';
  }

  // The café stays closed for new guests until the session is finished, including a short pause
  function isCafeOnStudyBreak() {
    return Boolean(getStudySession());
  }

  // Results saved before v216, when the reward still waited for homework
  function getStudyPending() {
    return state.studyRoom?.pending || null;
  }

  // A distraction keeps only the finished 30-minute blocks: 26 min -> 0, 1:44 -> 1:30
  function keepStudyBlocks(ms) {
    return Math.floor((ms || 0) / STUDY_CHEST_MS) * STUDY_CHEST_MS;
  }

  function getStudyRoomBonus({ minutes, chests, bestStretchMin }) {
    const m = Math.max(0, minutes);
    return {
      sun: Math.round(m * 1.2),
      coins: m,
      xp: m,
      // Results saved before v213 have no chest count
      chests: chests ?? Math.floor((bestStretchMin || 0) * 60000 / STUDY_CHEST_MS)
    };
  }

  async function holdStudyScreen() {
    if (!isStudyRunning() || studyWakeLock || document.hidden || !navigator.wakeLock) return;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (!isStudyRunning()) {
        lock.release().catch(() => {});
        return;
      }
      studyWakeLock = lock;
      lock.addEventListener('release', () => { if (studyWakeLock === lock) studyWakeLock = null; });
    } catch {
      // The browser may refuse (low battery); studying works without it
    }
  }

  function releaseStudyScreen() {
    const lock = studyWakeLock;
    studyWakeLock = null;
    if (lock) lock.release().catch(() => {});
  }

  function refreshStudyRoomView() {
    if (getPreviewRoom() === 'study') renderDecor('study');
    renderStudyPanel(true);
  }

  function startStudySession() {
    if (state.currentZone !== 'study' || isShopPreviewActive() || getStudySession()) return;
    if (isArranging()) {
      showToast('Сначала закончи расстановку мебели, потом садимся учиться.');
      return;
    }
    const now = Date.now();
    const items = ensureRoomSandbox('study');
    if (!items.includes('st_desk')) items.push('st_desk');
    state.studyRoom.session = {
      phase: 'run', startedAt: now, lastSeenAt: now, focusMs: 0, pausedAt: 0
    };
    closeDrawer();
    SFX.plant();
    holdStudyScreen();
    refreshStudyRoomView();
    showToast('📖 Хозяйка села за учёбу. Теперь твоя очередь!');
    saveState();
  }

  // Leaving the room, hiding the game or closing it: she stands up and the timer goes back to the last full 30 minutes
  function interruptStudySession(message, now = Date.now()) {
    const s = getStudySession();
    if (!s || s.phase !== 'run') return;
    s.phase = 'pause';
    s.pausedAt = now;
    s.focusMs = keepStudyBlocks(s.focusMs);
    releaseStudyScreen();
    refreshStudyRoomView();
    showToast(`${message} Таймер вернулся на ${formatStudyClock(s.focusMs)}.`);
    saveState();
  }

  function resumeStudySession() {
    const s = getStudySession();
    if (!s || s.phase !== 'pause' || state.currentZone !== 'study') return;
    s.phase = 'run';
    s.pausedAt = 0;
    s.lastSeenAt = Date.now();
    SFX.plant();
    holdStudyScreen();
    refreshStudyRoomView();
    saveState();
  }

  function payStudyReward(result) {
    const bonus = getStudyRoomBonus(result);
    state.sunlight += bonus.sun;
    state.coins += bonus.coins;
    addEarnedCoinsStat(bonus.coins);
    if (bonus.chests) awardNextRotatingChest(bonus.chests);
    let streakNote = '';
    if (result.minutes >= STUDY_STREAK_MINUTES) {
      advanceDailyTask('study');
      const streakRes = recordDailyStudyStreak(Date.now());
      if (streakRes.cleanedWindows) streakNote += ' · ✨ Окна сияют!';
      if (Array.isArray(streakRes.streakChest) && streakRes.streakChest.length > 0) {
        streakNote += ` · 🔥 Серия ${streakRes.streakDays} дн.! Награда: ${formatGrantedChests(streakRes.streakChest)}`;
      } else if (streakRes.streakDays > 0) {
        streakNote += ` · 🔥 Серия: ${streakRes.streakDays} дн.`;
      }
    }
    addXp(bonus.xp);
    SFX.harvest();
    showToast(`📖 Вы отучились ${result.minutes} мин! Награда: ${formatStudyBonus(bonus)}${streakNote}`);
  }

  // The reward is paid at once; homework is rewarded separately and does not touch the timer
  function finishStudySession() {
    const s = getStudySession();
    if (!s) return;
    const minutes = Math.floor(s.focusMs / 60000);
    state.studyRoom.session = null;
    releaseStudyScreen();
    if (minutes >= STUDY_MIN_MINUTES) {
      state.studyRoom.totalMinutes = (state.studyRoom.totalMinutes || 0) + minutes;
      payStudyReward({ minutes, chests: Math.floor(s.focusMs / STUDY_CHEST_MS) });
    } else {
      showToast(`Получилось меньше ${STUDY_MIN_MINUTES} минут, за это награды нет. Попробуйте ещё раз!`);
    }
    syncRoomVisitors();
    refreshStudyRoomView();
    renderHud();
    saveState();
  }

  function claimSavedStudyReward() {
    const pending = getStudyPending();
    if (!pending) return;
    state.studyRoom.pending = null;
    payStudyReward(pending);
    refreshStudyRoomView();
    renderHud();
    saveState();
  }

  function tickStudySession(now = Date.now()) {
    const s = getStudySession();
    if (s?.phase === 'run') {
      const delta = Math.max(0, now - s.lastSeenAt);
      if (document.hidden) {
        // Timers may still run in a hidden tab; the time is judged when she comes back
      } else if (delta > STUDY_HIDDEN_GRACE_MS + 5000) {
        // The computer slept or the page was frozen
        s.lastSeenAt = now;
        interruptStudySession('😴 Игра была закрыта или спала, и хозяйка отвлеклась.', now);
      } else {
        s.lastSeenAt = now;
        const chestsBefore = Math.floor(s.focusMs / STUDY_CHEST_MS);
        s.focusMs += delta;
        const chests = Math.floor(s.focusMs / STUDY_CHEST_MS);
        if (chests > chestsBefore) {
          SFX.sunburst();
          showToast(`🎉 ${chests * 30} минут без отвлечений! Заработано: ${formatStudyChests(chests)}.`);
          saveState();
        }
      }
    } else if (s?.phase === 'pause' && now - s.pausedAt >= STUDY_PAUSE_LIMIT_MS) {
      finishStudySession();
    }
    renderStudyPanel();
  }

  function handleStudyVisibility() {
    if (document.hidden) {
      studyHiddenAt = Date.now();
      return;
    }
    const s = getStudySession();
    if (s?.phase === 'run' && studyHiddenAt) {
      const now = Date.now();
      const away = now - studyHiddenAt;
      s.lastSeenAt = now;
      if (away > STUDY_HIDDEN_GRACE_MS) {
        interruptStudySession('🙈 Ты свернула оранжерею, и хозяйка отвлеклась.', now);
      }
    }
    studyHiddenAt = 0;
    holdStudyScreen();
  }

  function askLeaveStudy(zoneId) {
    studyLeaveTarget = zoneId;
    const note = document.getElementById('studyLeaveNote');
    const ms = getStudySession()?.focusMs || 0;
    if (note) note.textContent = `Хозяйка встанет из-за стола, и таймер вернётся с ${formatStudyClock(ms)} на ${formatStudyClock(keepStudyBlocks(ms))}.`;
    const modal = document.getElementById('studyLeaveModal');
    if (modal) modal.hidden = false;
  }

  function closeStudyLeaveModal(leave) {
    const modal = document.getElementById('studyLeaveModal');
    if (modal) modal.hidden = true;
    const target = studyLeaveTarget;
    studyLeaveTarget = null;
    if (!leave || !target) return;
    interruptStudySession('🚪 Ты вышла из учебной, и хозяйка отвлеклась.');
    switchZone(target);
  }

  function formatStudyClock(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(sec / 3600);
    const mm = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function formatStudyChests(n) {
    const d = n % 10;
    const teen = n % 100 >= 11 && n % 100 <= 14;
    return `${n} ${!teen && d === 1 ? 'сундук' : !teen && d >= 2 && d <= 4 ? 'сундука' : 'сундуков'}`;
  }

  function formatStudyBonus(bonus) {
    return `+${bonus.sun} ☀️ · +${bonus.coins} 🪙 · +${bonus.xp} XP${bonus.chests ? ` · ${formatStudyChests(bonus.chests)}` : ''}`;
  }

  // The panel is rebuilt only when its content changes; every second just updates the clock
  function renderStudyPanel(force = false) {
    const el = document.getElementById('studyRoomPanel');
    if (!el) return;
    const visible = state.currentZone === 'study' && !isShopPreviewActive() && !activeDrawer && !isArranging();
    el.hidden = !visible;
    if (!visible) return;
    const s = getStudySession();
    const pending = s ? null : getStudyPending();
    const minutes = s ? Math.floor(s.focusMs / 60000) : 0;
    const key = JSON.stringify([s?.phase, minutes, pending]);
    if (force || key !== studyPanelKey) {
      studyPanelKey = key;
      if (s) {
        const running = s.phase === 'run';
        const bonus = getStudyRoomBonus({ minutes, chests: Math.floor(s.focusMs / STUDY_CHEST_MS) });
        el.innerHTML = `
          <div class="study-panel-title">${running ? 'Учимся вместе' : 'Хозяйка отвлеклась'}</div>
          <div class="study-panel-clock" data-study-clock></div>
          <div class="study-panel-bar"><span data-study-bar></span></div>
          <div class="study-panel-note">До следующего сундука: ${30 - (minutes % 30)} мин</div>
          <div class="study-panel-note">${minutes >= STUDY_MIN_MINUTES ? formatStudyBonus(bonus) : `Награда считается с ${STUDY_MIN_MINUTES} минут`}${minutes >= STUDY_STREAK_MINUTES ? ' · 🔥 в серию!' : ` · от ${STUDY_STREAK_MINUTES} мин в серию`}</div>
          <div class="study-panel-note">В кафе перерыв, новые гости не приходят.</div>
          <div class="study-panel-actions">
            ${running ? '' : '<button type="button" class="btn-primary small" data-study-act="resume">Продолжить</button>'}
            <button type="button" class="btn-soft small" data-study-act="finish">Закончить</button>
          </div>`;
      } else {
        el.innerHTML = `
          <div class="study-panel-title">Учебная комната</div>
          ${pending ? `
            <div class="study-panel-pending">
              <strong>Вы отучились ${pending.minutes} мин</strong>
              <span>${formatStudyBonus(getStudyRoomBonus(pending))}</span>
              <button type="button" class="btn-primary small" data-study-act="claim">Забрать награду</button>
            </div>` : '<div class="study-panel-note">Посади хозяйку за стол и учись вместе с ней.</div>'}
          <div class="study-panel-note">От ${STUDY_STREAK_MINUTES} минут — засчитывается в серию дней 🔥. Каждые 30 минут без отвлечений дают сундук. Если выйти из комнаты или свернуть игру, таймер вернётся к последним полным 30 минутам.</div>
          <div class="study-panel-actions">
            <button type="button" class="${pending ? 'btn-soft' : 'btn-primary'} small" data-study-act="start">Сесть за стол</button>
          </div>`;
      }
    }
    if (s) {
      const clock = el.querySelector('[data-study-clock]');
      const bar = el.querySelector('[data-study-bar]');
      if (clock) clock.textContent = formatStudyClock(s.focusMs);
      if (bar) bar.style.width = `${Math.min(100, ((s.focusMs % STUDY_CHEST_MS) / STUDY_CHEST_MS) * 100).toFixed(1)}%`;
    }
  }

  function initStudyRoom() {
    document.getElementById('studyRoomPanel')?.addEventListener('click', (e) => {
      const act = e.target.closest('[data-study-act]')?.dataset.studyAct;
      if (act === 'start') startStudySession();
      else if (act === 'resume') resumeStudySession();
      else if (act === 'finish') finishStudySession();
      else if (act === 'claim') claimSavedStudyReward();
    });
    document.getElementById('studyStayBtn')?.addEventListener('click', () => closeStudyLeaveModal(false));
    document.getElementById('studyLeaveBtn')?.addEventListener('click', () => closeStudyLeaveModal(true));
  }

  function grantStudyReward({ tier = 'medium', effortScore = null, note = 'Солнечный поток открыт!', isBugHunter = false, isDemo = false }) {
    const now = Date.now();
    const tierTable = {
      standard: { sun: 55, coins: 20, xp: 30, boost: 15, coinBuffPct: 0.5, coinBuffMin: 15, brk: 5, drops: 10, label: '✨ Хороший старт' },
      medium:   { sun: 95, coins: 35, xp: 50, boost: 25, coinBuffPct: 1.0, coinBuffMin: 20, brk: 6, drops: 12, label: '☀️ Солидная работа' },
      rich:     { sun: 150, coins: 55, xp: 80, boost: 35, coinBuffPct: 1.0, coinBuffMin: 30, brk: 7, drops: 15, label: '🌟 Большая работа' },
      epic:     { sun: 220, coins: 85, xp: 120, boost: 45, coinBuffPct: 1.0, coinBuffMin: 40, brk: 8, drops: 18, label: '🏆 Мега-труд!' }
    };
    const cfg = tierTable[tier] || tierTable.medium;
    const perks = getLevelPerks(state.level);
    const scoreBonus = Number.isFinite(Number(effortScore))
      ? Math.max(0, Math.min(10, Math.round(Number(effortScore))) - 3) * 4
      : 0;
    const glassBonus = 1 + state.upgrades.sunGlass * 0.06 + perks.studySunBonus;
    const crit = !isDemo && Math.random() < (0.2 + perks.critBonus);
    let sunGain = Math.round((cfg.sun + scoreBonus + (isBugHunter ? 20 : 0)) * glassBonus * (crit ? 1.5 : 1));
    let coinGain = Math.round((cfg.coins + Math.round(scoreBonus * 0.5)) * (crit ? 1.35 : 1));
    let xpGain = cfg.xp + (isBugHunter ? 10 : 0);
    let boostMinutes = cfg.boost + state.upgrades.sunGlass * 4;
    let coinBuffPct = cfg.coinBuffPct;
    let coinBuffMin = cfg.coinBuffMin;

    if (isDemo) {
      sunGain = 45;
      coinGain = 10;
      xpGain = 8;
      boostMinutes = 10;
      coinBuffPct = 0.5;
      coinBuffMin = 10;
    } else {
      state.totalSubmissions += 1;
    }

    state.sunlight += sunGain;
    state.coins += coinGain;
    addEarnedCoinsStat(coinGain);
    grantTemporaryGrowthBuff(boostMinutes, now);
    grantTemporaryCoinBuff(coinBuffPct, coinBuffMin, now);

    // Open 1-hour Smart Study Action Window (NO rigid 5-min Pomodoro break!)
    // + persistent watering charges (cap 15) + Chest drop for HUGE epic/rich homework!
    const baseWaters = isDemo ? 3 : (tier === 'epic' ? 6 : tier === 'rich' ? 5 : 4);
    const totalWaters = baseWaters + perks.extraBreakWaters;
    const waterPct = 8 + getWateringCanBonus();
    state.sessionUntil = now + 60 * 60 * 1000;
    state.sessionAutoPaused = false;
    state.breakUntil = 0;
    state.breakDropsLeft = 0;
    state.breakChores = [];
    const prevWatersStudy = state.breakWatersLeft || 0;
    advanceDailyTask('study');
    state.breakWatersLeft = Math.max(prevWatersStudy, Math.min(WATER_MAX_CHARGES, prevWatersStudy + totalWaters));
    state.breakWatersMax = WATER_MAX_CHARGES;

    // Big epic homework rewards rotating chests + Daily Study Streak + Clean Dusty Windows!
    let droppedChests = [];
    let streakRes = { streakDays: state.streak?.days || 0, streakChest: null, cleanedWindows: false };
    if (!isDemo) {
      streakRes = recordDailyStudyStreak(now);
      if (tier === 'epic') {
        const cnt = (Number(effortScore) >= 10 || crit) ? 2 : 1;
        droppedChests = awardNextRotatingChest(cnt);
      } else if (tier === 'rich' && Math.random() < 0.45) {
        droppedChests = awardNextRotatingChest(1);
      }
    } else if (state.windowsDusty) {
      state.windowsDusty = false;
      state.lastCleanedAt = now;
      streakRes.cleanedWindows = true;
    }

    addXp(xpGain);
    SFX.sunburst();

    syncRoomVisitors();
    renderHud();
    renderPlanters();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();

    spawnFx(50, 29, `${crit ? '🌟 КРИТ! ' : `${cfg.label} · `}+${sunGain} ☀️  +${coinGain} 🪙`);
    spawnFx(50, 41, `💧 +${totalWaters} поливов · 🌱 ×2 (${boostMinutes}м) · ${coinBuffPct >= 1 ? '🪙 ×2' : `🪙 +${Math.round(coinBuffPct * 100)}%`} (${coinBuffMin}м)`);
    if (streakRes.cleanedWindows) {
      spawnFx(50, 52, '✨ Окна оранжереи снова сияют!');
    }
    if (Array.isArray(streakRes.streakChest) && streakRes.streakChest.length > 0) {
      const sLabel = formatGrantedChests(streakRes.streakChest);
      const extraEpic = droppedChests.length > 0 ? ` + ${formatGrantedChests(droppedChests)} за мега-труд!` : '';
      showToast(`🔥 Серия ${streakRes.streakDays} дн.! Награда дня: ${sLabel}${extraEpic} (+${sunGain} ☀️, +${coinGain} 🪙)`);
    } else if (droppedChests.length > 0) {
      showToast(`🎁 За большую работу: ${formatGrantedChests(droppedChests)}! Открой «Сундуки» внизу!`);
    } else {
      showToast(`${note} (+${sunGain} ☀️, +${coinGain} 🪙, +${xpGain} XP)`);
    }
  }

  async function handleSubmitStudy() {
    if (activeStudyTab === 'chat') {
      const chatText = (studyChatInputEl?.value || '').trim();
      if (!chatText) return;
      submitStudyBtn.disabled = true;
      showStudyStatus('ok', 'Читаю твой учебный чат, оцениваю объём работы и готовлю 5 вопросов…');

      const normText = chatText.replace(/\s+/g, ' ').trim();
      const chatHash = await hashDataUrl('chat:' + normText);
      if (state.submittedHashes.includes(chatHash)) {
        showStudyStatus('warn', 'Этот фрагмент чата уже сдавался раньше! Добавь продолжение разбора или сдай новую тему.');
        updateStudySubmitButton();
        return;
      }

      let result = null;
      try {
        result = await verifyChatViaCloudAI(chatText, activeChatKind);
      } catch {
        result = null;
      }
      if (!result) {
        showStudyStatus('warn', 'ИИ-проверка временно недоступна (проверь интернет) — либо попроси Antigravity проверить чат во вкладке «🤖 От Antigravity».');
        updateStudySubmitButton();
        return;
      }
      if (!result.ok) {
        showStudyStatus('warn', result.reason || result.note || 'В этом тексте не видно реального учебного разбора — вставь переписку по учёбе или лабе.');
        updateStudySubmitButton();
        return;
      }

      state.submittedHashes.push(chatHash);
      if (state.submittedHashes.length > 250) {
        state.submittedHashes = state.submittedHashes.slice(-250);
      }

      grantStudyReward({
        tier: result.tier || 'medium',
        effortScore: result.effort_score ?? null,
        note: result.note || 'Отличный учебный разбор!',
        isBugHunter: bugHunterCheck.checked,
        isDemo: false
      });
      closeStudyModal();

      const cleanQuiz = sanitizeClientQuiz(result.quiz);
      if (cleanQuiz.length >= 3) {
        openStudyQuizModal({
          topic: result.topic || activeChatKind,
          questions: cleanQuiz,
          isDemo: false
        });
      }
      return;
    }

    if (!pendingImageDataUrl) return;
    submitStudyBtn.disabled = true;
    showStudyStatus('ok', 'Проверяю фото и собираю солнечный свет…');

    const imgHash = await hashDataUrl(pendingImageDataUrl);
    if (state.submittedHashes.includes(imgHash)) {
      showStudyStatus('warn', 'Это фото уже сдавалось раньше! Закинь новое решение — за него сразу насыплю свежий свет.');
      submitStudyBtn.disabled = false;
      return;
    }

    let result = null;
    const apiKey = (localStorage.getItem(API_KEY_STORAGE) || '').trim();
    if (apiKey) {
      try {
        result = await verifyWithGemini(pendingImageDataUrl, apiKey);
      } catch {
        result = null;
      }
    }
    if (!result) {
      try {
        result = await verifyViaCloudAI(pendingImageDataUrl);
      } catch {
        result = null;
      }
    }
    if (!result) {
      showStudyStatus('warn', 'ИИ-проверка сейчас недоступна, поэтому награду пока не начисляю. Фото осталось здесь: нажми ещё раз чуть позже.');
      submitStudyBtn.disabled = false;
      return;
    }

    if (!result.ok) {
      showStudyStatus('warn', result.reason || result.note || 'Похоже, это не учебное решение — попробуй другое фото.');
      submitStudyBtn.disabled = false;
      return;
    }

    state.submittedHashes.push(imgHash);
    if (state.submittedHashes.length > 250) {
      state.submittedHashes = state.submittedHashes.slice(-250);
    }

    grantStudyReward({
      tier: result.tier || 'medium',
      effortScore: result.effort_score ?? null,
      note: result.note || 'Отличная работа!',
      isBugHunter: bugHunterCheck.checked,
      isDemo: false
    });
    closeStudyModal();

    const cleanQuiz = sanitizeClientQuiz(result.quiz);
    if (cleanQuiz.length >= 3) {
      openStudyQuizModal({
        topic: result.topic || 'Твоё решение',
        questions: cleanQuiz,
        isDemo: false
      });
    }
  }

  // ===== Interactive 5-Question Bonus Study Quiz (Real AI Notebook Questions + Extra Buffs!) =====
  let activeQuizSession = null;

  function escapeQuizHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sanitizeClientQuiz(rawQuiz) {
    if (!Array.isArray(rawQuiz)) return [];
    const out = [];
    for (const item of rawQuiz) {
      if (!item || typeof item !== 'object') continue;
      const q = String(item.q || '').trim();
      const opts = Array.isArray(item.options) ? item.options.map((o) => String(o || '').trim()).filter(Boolean) : [];
      const idx = Number(item.correct_index);
      if (!q || opts.length < 4 || !Number.isInteger(idx) || idx < 0 || idx >= 4) continue;
      out.push({
        q,
        options: opts.slice(0, 4),
        correct_index: idx,
        explain: String(item.explain || 'Отличный шаг — именно так работает это правило!').trim()
      });
      if (out.length === 5) break;
    }
    return out;
  }

  function getStudyQuizRewardPlan(score, total, isDemo) {
    if (isDemo) {
      if (score <= 0) {
        return { title: '🌱 Пробный квиз пройден', sun: 0, coins: 0, water: 0, xp: 5, boostMin: 0, coinBuffPct: 0, coinBuffMin: 0, catTrust: 0, chest: null };
      }
      return {
        title: score === total ? '✨ Отлично! (демо-пример)' : '🌿 Неплохая разминка! (демо)',
        sun: score * 3,
        coins: score * 3,
        water: score >= 4 ? 1 : 0,
        xp: score * 3,
        boostMin: 0,
        coinBuffPct: 0,
        coinBuffMin: 0,
        catTrust: 0,
        chest: null
      };
    }
    // The AI may return 3 or 4 questions: rewards are measured on a five-point scale
    const points = total > 0 && score >= total ? 5 : Math.min(4, Math.round((score / Math.max(1, total)) * 5));
    if (points >= 5) {
      return {
        title: `🏆 Идеально! ${score} из ${total} — мозг в огне!`,
        sun: 95,
        coins: 95,
        water: 4,
        xp: 80,
        boostMin: 25,
        coinBuffPct: 1.0,
        coinBuffMin: 30,
        catTrust: 5,
        chest: 'next'
      };
    }
    if (points === 4) {
      return {
        title: `🌟 Сильный результат! ${score} из ${total}`,
        sun: 60,
        coins: 60,
        water: 3,
        xp: 50,
        boostMin: 15,
        coinBuffPct: 0.5,
        coinBuffMin: 20,
        catTrust: 0,
        chest: 'next'
      };
    }
    if (points === 3) {
      return {
        title: `✨ Ясная голова! ${score} из ${total}`,
        sun: 35,
        coins: 35,
        water: 2,
        xp: 30,
        boostMin: 10,
        coinBuffPct: 0,
        coinBuffMin: 0,
        catTrust: 0,
        chest: null
      };
    }
    if (score >= 1) {
      return {
        title: '🌱 Хорошая разминка!',
        sun: 15,
        coins: 15,
        water: 1,
        xp: 15,
        boostMin: 0,
        coinBuffPct: 0,
        coinBuffMin: 0,
        catTrust: 0,
        chest: null
      };
    }
    return {
      title: '💭 Ничего страшного — главное, что разобралась!',
      sun: 5,
      coins: 5,
      water: 0,
      xp: 8,
      boostMin: 0,
      coinBuffPct: 0,
      coinBuffMin: 0,
      catTrust: 0,
      chest: null
    };
  }

  function openStudyQuizModal({ topic, questions, isDemo = false }) {
    if (!quizModalEl || !quizModalInnerEl || !Array.isArray(questions) || questions.length === 0) return;
    activeQuizSession = {
      topic: topic || 'Твоя учебная работа',
      questions,
      index: 0,
      score: 0,
      answeredIdx: null,
      ratings: {},
      finished: false,
      claimed: false,
      isDemo: Boolean(isDemo)
    };
    renderStudyQuizModal();
    quizModalEl.hidden = false;
  }

  function closeStudyQuizModal() {
    if (activeQuizSession && activeQuizSession.finished && !activeQuizSession.claimed) {
      claimStudyQuizReward(true);
    }
    activeQuizSession = null;
    if (quizModalEl) quizModalEl.hidden = true;
  }

  function answerStudyQuiz(optIdx) {
    const s = activeQuizSession;
    if (!s || s.finished || s.answeredIdx !== null) return;
    const item = s.questions[s.index];
    if (!item) return;
    s.answeredIdx = optIdx;
    if (optIdx === item.correct_index) {
      s.score += 1;
      SFX.quizCorrect();
    } else {
      SFX.quizWrong();
    }
    renderStudyQuizModal();
  }

  function nextStudyQuizStep() {
    const s = activeQuizSession;
    if (!s || s.answeredIdx === null || !s.ratings?.[s.index]) return;
    if (s.index + 1 < s.questions.length) {
      s.index += 1;
      s.answeredIdx = null;
      renderStudyQuizModal();
    } else {
      s.finished = true;
      SFX.quizComplete();
      renderStudyQuizModal();
    }
  }

  function claimStudyQuizReward(silentClose = false) {
    const s = activeQuizSession;
    if (!s || s.claimed) return;
    s.claimed = true;
    const plan = getStudyQuizRewardPlan(s.score, s.questions.length, s.isDemo);
    const now = Date.now();

    if (plan.sun > 0) state.sunlight += plan.sun;
    if (plan.coins > 0) {
      state.coins += plan.coins;
      addEarnedCoinsStat(plan.coins);
    }
    if (plan.water > 0) {
      const prevWatersClaim = state.breakWatersLeft || 0;
      state.breakWatersLeft = Math.max(prevWatersClaim, Math.min(WATER_MAX_CHARGES, prevWatersClaim + plan.water));
    }
    if (plan.boostMin > 0) {
      grantTemporaryGrowthBuff(plan.boostMin, now);
    }
    if (plan.coinBuffPct > 0 && plan.coinBuffMin > 0) {
      grantTemporaryCoinBuff(plan.coinBuffPct, plan.coinBuffMin, now);
    }
    if (plan.catTrust > 0) {
      Object.keys(CATS).forEach((id) => {
        if (state.cats[id] && isCatUnlocked(id)) {
          const wasPerm = Boolean(state.cats[id].permanent);
          state.cats[id].trust = Math.min(CAT_MAX_TRUST, (state.cats[id].trust || 0) + plan.catTrust);
          if (state.cats[id].trust >= CAT_MAX_TRUST && !wasPerm) {
            state.cats[id].permanent = true;
            enqueueCatTamedCelebration(id);
          }
        }
      });
    }
    let quizChestGranted = null;
    if (plan.chest) {
      const [g] = awardNextRotatingChest(1);
      quizChestGranted = g;
    }
    if (!s.isDemo) {
      state.totalQuizzesCompleted = (state.totalQuizzesCompleted || 0) + 1;
      if (s.score >= s.questions.length) state.perfectQuizzes = (state.perfectQuizzes || 0) + 1;
    }
    if (plan.xp > 0) addXp(plan.xp);

    SFX.sunburst();
    renderHud();
    renderRoomScene();
    checkAchievementToast();
    if (activeDrawer) renderDrawerContent();
    saveState();

    const buffNotes = [];
    if (plan.sun > 0) buffNotes.push(`+${plan.sun} ☀️`);
    if (plan.coins > 0) buffNotes.push(`+${plan.coins} 🪙`);
    if (plan.water > 0) buffNotes.push(`+${plan.water} 💧`);
    if (plan.boostMin > 0) buffNotes.push(`+${plan.boostMin}м рост ×2`);
    if (plan.coinBuffPct > 0) buffNotes.push(`+${Math.round(plan.coinBuffPct * 100)}% к монетам (${plan.coinBuffMin}м)`);
    if (plan.catTrust > 0) buffNotes.push(`+${plan.catTrust} ♥ котам`);
    if (quizChestGranted) buffNotes.push(`🎁 ${CHESTS[quizChestGranted].name}`);

    spawnFx(50, 32, `🧠 Квиз ${s.score}/${s.questions.length} · ${buffNotes.slice(0, 3).join(' ')}`);
    showToast(`🧠 Бонус-квиз (${s.score}/${s.questions.length}): ${buffNotes.join(' · ')}`);

    if (!silentClose) {
      activeQuizSession = null;
      if (quizModalEl) quizModalEl.hidden = true;
    }
  }

  function renderStudyQuizModal() {
    if (!quizModalInnerEl || !activeQuizSession) return;
    const s = activeQuizSession;
    const total = s.questions.length;

    if (s.finished) {
      const plan = getStudyQuizRewardPlan(s.score, total, s.isDemo);
      const buffs = [];
      if (plan.sun > 0) buffs.push({ icon: '☀️', text: `+${plan.sun} солнечного света` });
      if (plan.coins > 0) buffs.push({ icon: '🪙', text: `+${plan.coins} монет` });
      if (plan.water > 0) buffs.push({ icon: '💧', text: `+${plan.water} полив${plan.water === 1 ? '' : plan.water < 5 ? 'а' : 'ов'} в лейку` });
      if (plan.boostMin > 0) buffs.push({ icon: '🌱', text: `+${plan.boostMin} мин к ускорению роста ×2` });
      if (plan.coinBuffPct > 0) buffs.push({ icon: '✨', text: `Баф +${Math.round(plan.coinBuffPct * 100)}% к монетам и чаевым на ${plan.coinBuffMin} мин` });
      if (plan.catTrust > 0) buffs.push({ icon: '🐱', text: `+${plan.catTrust} ♥ доверия всем твоим котам` });
      if (plan.chest) {
        const previewChest = CHESTS[peekNextRotatingChest(0)] || CHESTS.dish;
        buffs.push({ icon: '🎁', text: `${previewChest.name} (${previewChest.rarityLabel})` });
      }
      if (plan.xp > 0) buffs.push({ icon: '⭐', text: `+${plan.xp} XP` });

      quizModalInnerEl.innerHTML = `
        <div class="quiz-result-wrap">
          <div class="quiz-result-badge">${s.score} / ${total}</div>
          <h2 id="quizModalTitle">${escapeQuizHtml(plan.title)}</h2>
          <p class="quiz-topic-line">📌 ${escapeQuizHtml(s.topic)}</p>
          <p class="quiz-result-sub">
            ${s.isDemo
              ? 'Это был пробный пример. После фото настоящей тетрадки ИИ составит 5 вопросов именно по твоей задаче и даст полные бафы и сундуки!'
              : 'Базовая награда за тетрадку уже у тебя — вот дополнительные бафы за понимание темы:'}
          </p>
          <div class="quiz-buff-grid">
            ${buffs.map((b) => `<div class="quiz-buff-chip"><span>${b.icon}</span><strong>${escapeQuizHtml(b.text)}</strong></div>`).join('')}
          </div>
          <button type="button" class="btn-primary quiz-claim-btn" id="claimQuizRewardBtn">✨ Забрать бафы в оранжерею</button>
        </div>
      `;
      document.getElementById('claimQuizRewardBtn')?.addEventListener('click', () => claimStudyQuizReward(false));
      return;
    }

    const item = s.questions[s.index];
    const letters = ['A', 'B', 'C', 'D'];
    const answered = s.answeredIdx !== null;
    const isRight = answered && s.answeredIdx === item.correct_index;

    const dotsHtml = s.questions.map((_, i) => {
      let cls = 'quiz-dot';
      if (i < s.index) cls += ' done';
      else if (i === s.index) cls += ' active';
      return `<span class="${cls}"></span>`;
    }).join('');

    const currentRating = s.ratings?.[s.index] || null;
    const rateLabel = currentRating === 'like'
      ? '✅ Сохранена на следующие разы'
      : currentRating === 'dislike'
        ? '🗑 Не сохраняем — забудем'
        : 'Сохранить карточку на следующие разы?';

    quizModalInnerEl.innerHTML = `
      <div class="quiz-head">
        <div class="quiz-head-left">
          <span class="quiz-topic-pill">🧠 ${escapeQuizHtml(s.topic)}</span>
          <div class="quiz-progress-row">
            <div class="quiz-dots">${dotsHtml}</div>
            <span class="quiz-step-text">Вопрос ${s.index + 1} из ${total} · верно: ${s.score}</span>
          </div>
        </div>
        <button type="button" class="btn-ghost quiz-skip-btn" id="skipQuizBtn" title="Базовая награда за тетрадку уже начислена">Пропустить ✕</button>
      </div>

      <h3 class="quiz-question-text" id="quizModalTitle" dir="${getCardDir(item)}">${formatCardText(item.q)}</h3>

      <div class="quiz-options">
        ${item.options.map((opt, idx) => {
          let cls = 'quiz-opt-btn';
          if (answered) {
            if (idx === item.correct_index) cls += ' is-correct';
            else if (idx === s.answeredIdx) cls += ' is-wrong';
            else cls += ' is-dim';
          }
          return `
            <button type="button" class="${cls}" dir="${getCardDir(item)}" data-quiz-opt="${idx}" ${answered ? 'disabled' : ''}>
              <span class="quiz-opt-letter">${letters[idx] || idx + 1}</span>
              <span class="quiz-opt-label">${formatCardText(opt)}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${answered ? `
        <div class="quiz-feedback ${isRight ? 'correct' : 'wrong'}">
          <div class="quiz-feedback-title">${isRight ? '✨ Верно! +1 к бафам' : '🌿 Почти! Запоминаем логику:'}</div>
          <p class="quiz-feedback-explain" dir="${getCardDir(item)}">${formatCardText(item.explain)}</p>
        </div>
      ` : `
        <p class="quiz-hint-bar">🎁 3/5 → +10м рост ×2 · 4/5 → +15м рост ×2, 🪙 +50% (20м) и Сундук · 5/5 → +25м рост ×2, 🪙 ×2 (30м), +5 ♥ котам и Сундук</p>
      `}

      <div class="card-rate-bar" role="group" aria-label="Оценка карточки">
        <span class="card-rate-label">${rateLabel}</span>
        <div class="card-rate-actions">
          <button type="button" class="card-rate-btn like ${currentRating === 'like' ? 'is-active' : ''}" data-quiz-rate="like">👍 Лайк</button>
          <button type="button" class="card-rate-btn dislike ${currentRating === 'dislike' ? 'is-active' : ''}" data-quiz-rate="dislike">👎 Дизлайк</button>
        </div>
      </div>

      ${answered ? `
        <div class="quiz-footer">
          ${!currentRating ? '<span class="card-rate-gate-hint">Отметь 👍 или 👎, чтобы идти дальше</span>' : ''}
          <button type="button" class="btn-primary quiz-next-btn" id="nextQuizBtn" ${currentRating ? '' : 'disabled'}>
            ${s.index + 1 < total ? 'Следующий вопрос →' : '🎁 Показать мои бафы!'}
          </button>
        </div>
      ` : ''}
    `;

    document.getElementById('skipQuizBtn')?.addEventListener('click', closeStudyQuizModal);
    quizModalInnerEl.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => answerStudyQuiz(Number(btn.dataset.quizOpt)));
    });
    quizModalInnerEl.querySelectorAll('[data-quiz-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vote = btn.dataset.quizRate;
        if (!s.ratings) s.ratings = {};
        s.ratings[s.index] = vote;
        rateQuizCard(item, vote, s.topic, !s.isDemo);
        SFX.plant();
        renderStudyQuizModal();
      });
    });
    document.getElementById('nextQuizBtn')?.addEventListener('click', nextStudyQuizStep);
  }

  let lastRoomTimerTick = 0;

  function hasActiveRoomTimers(zone) {
    if (zone === 'ogorod') {
      return (state.gardenBeds || []).some((b) => b && b.plantId && b.progress < 1);
    }
    if (zone === 'kitchen') {
      return (state.kitchenQueue || []).some((s) => s && s.recipeId && s.progress < 1);
    }
    if (zone === 'bouquets') {
      return (state.bouquetQueue || []).some((s) => s && s.recipeId && s.progress < 1);
    }
    if (zone === 'cafe') {
      const nowC = Date.now();
      return (state.cafe?.seats || []).some((s) => s && s.phase === 'eating') ||
        (state.cafe?.seatCooldowns || []).some((t) => t > nowC);
    }
    return false;
  }

  // ===== Main Tick Loop (Synchronized Plants + Kitchen + Bouquets + Café Dining + Wandering Cats) =====
  function tickGame() {
    const now = Date.now();
    const prevTickAt = state.lastTickAt || now;
    const dtMs = Math.max(0, now - prevTickAt);
    // Real wall-clock offline progression (up to 7 days): freshness 24h countdown starts at the EXACT moment growth/cooking finished!
    const dtSec = Math.min(604800, dtMs / 1000);
    applyProtectedTime(now);
    state.lastTickAt = now;
    state.lastVisitAt = now;
    let anyRoomProgressFinished = false;
    const protectedNow = isTimeProtected(now);

    if (dtSec > 0) {
      const coinsPerSec = getPassiveCoinsPerMin(now) / 60;
      state.coins += coinsPerSec * Math.min(3600, dtSec);

      // The ×2 boost adds a second of growth for every second it was active since the last tick
      const boostSec = Math.min(dtSec, Math.max(0, (state.boostUntil || 0) - prevTickAt) / 1000);
      const grownSec = dtSec + boostSec;
      const getReadyAt = (needSec) => {
        const realSec = needSec <= boostSec * 2 ? needSec / 2 : needSec - boostSec;
        const finishedAt = Math.min(now, prevTickAt + Math.round(realSec * 1000));
        return finishedAt + getProtectedMs(finishedAt, now);
      };
      // 1. Plants in Conservatory (strict real finish time -> immediate 24h wilt timer!)
      state.pots.forEach((pot) => {
        if (pot.plantId && pot.progress < 1) {
          const plant = PLANTS[pot.plantId];
          const secNeeded = (1 - pot.progress) * plant.growSec;
          pot.progress = Math.min(1, pot.progress + grownSec / plant.growSec);
          if (pot.progress >= 1) {
            pot.readyAt = pot.readyAt || getReadyAt(secNeeded);
            if (!protectedNow && now - pot.readyAt >= EXPIRY_24H_MS) {
              pot.wilted = true;
            }
          }
        } else if (pot.plantId && pot.progress >= 1 && !pot.wilted) {
          if (!pot.readyAt) pot.readyAt = now;
          if (!protectedNow && now - pot.readyAt >= EXPIRY_24H_MS) {
            pot.wilted = true;
          }
        }
      });
      // 1b. Outdoor Garden Raised Soil Beds (strict real finish time -> immediate 24h wilt timer!)
      (state.gardenBeds || []).forEach((bed) => {
        if (bed && bed.plantId && bed.progress < 1) {
          const plant = PLANTS[bed.plantId];
          if (plant) {
            const prevStage = bed.progress < 0.55 ? 0 : 1;
            const secNeeded = (1 - bed.progress) * plant.growSec;
            bed.progress = Math.min(1, bed.progress + grownSec / plant.growSec);
            if (bed.progress >= 1) {
              bed.readyAt = bed.readyAt || getReadyAt(secNeeded);
              if (!protectedNow && now - bed.readyAt >= EXPIRY_24H_MS) {
                bed.wilted = true;
              }
            }
            const nextStage = bed.progress >= 1 ? 2 : (bed.progress < 0.55 ? 0 : 1);
            if (nextStage !== prevStage && state.currentZone === 'ogorod') anyRoomProgressFinished = true;
          }
        } else if (bed && bed.plantId && bed.progress >= 1 && !bed.wilted) {
          if (!bed.readyAt) bed.readyAt = now;
          if (!protectedNow && now - bed.readyAt >= EXPIRY_24H_MS) {
            bed.wilted = true;
            if (state.currentZone === 'ogorod') anyRoomProgressFinished = true;
          }
        }
      });
      // 2. Kitchen Cooking Slots (strict real finish time -> immediate 24h spoil timer!)
      (state.kitchenQueue || []).forEach((slot) => {
        if (slot.recipeId && slot.progress < 1) {
          const r = KITCHEN_RECIPES[slot.recipeId];
          if (r) {
            const cookSec = getEffectiveCookSec(r);
            const secNeeded = (1 - slot.progress) * cookSec;
            slot.progress = Math.min(1, slot.progress + grownSec / cookSec);
            if (slot.progress >= 1) {
              slot.readyAt = slot.readyAt || getReadyAt(secNeeded);
              if (!protectedNow && now - slot.readyAt >= EXPIRY_24H_MS) {
                slot.spoiled = true;
              }
              if (state.currentZone === 'kitchen') anyRoomProgressFinished = true;
            }
          }
        } else if (slot.recipeId && slot.progress >= 1 && !slot.spoiled) {
          if (!slot.readyAt) slot.readyAt = now;
          if (!protectedNow && now - slot.readyAt >= EXPIRY_24H_MS) {
            slot.spoiled = true;
            if (state.currentZone === 'kitchen') anyRoomProgressFinished = true;
          }
        }
      });
      // 3. Bouquet Crafting disabled in v60 (no background bouquet timers)
      // 4. Café Guests Eating + Arrival Cooldowns (synced!)
      (state.cafe?.seats || []).forEach((seat) => {
        if (seat && seat.phase === 'eating') {
          seat.progress = Math.min(1, (seat.progress || 0) + grownSec / (seat.eatSec || 1500));
          if (seat.progress >= 1) {
            seat.phase = 'done';
            if (state.currentZone === 'cafe') anyRoomProgressFinished = true;
          }
        }
      });
      if (Array.isArray(state.cafe?.seatCooldowns)) {
        let seatReadyToSpawn = false;
        const cafeCap = ensureCafeSeatsSynced();
        for (let i = 0; i < cafeCap; i += 1) {
          if (!state.cafe.seats?.[i] && state.cafe.seatCooldowns[i] > 0 && now >= state.cafe.seatCooldowns[i]) {
            state.cafe.seatCooldowns[i] = 0;
            seatReadyToSpawn = true;
          }
        }
        if (seatReadyToSpawn) {
          const spawnedNow = syncRoomVisitors(now, { notifyLive: true });
          if (state.currentZone === 'cafe') {
            anyRoomProgressFinished = true;
          } else if (spawnedNow > 0) {
            saveState();
          }
        }
      }
      // 5. Urgent Order & 48h Window Dust Penalty (-15 coins/h down to 0, -1 guest heart/24h; paused under Freeze/Vacation!)
      if (!protectedNow) {
        if (!state.windowsDusty && now - (state.lastCleanedAt || now) >= DUST_48H_MS) {
          state.windowsDusty = true;
          state.lastDustCoinDrainAt = now;
          state.lastDustFriendDrainAt = now;
        }
        if (state.windowsDusty) {
          const coinAnchor = Number(state.lastDustCoinDrainAt) || now;
          const drainHrs = Math.floor((now - coinAnchor) / (3600 * 1000));
          if (drainHrs > 0) {
            state.coins = Math.max(0, state.coins - drainHrs * DUST_COIN_DRAIN_PER_HOUR);
            state.lastDustCoinDrainAt = coinAnchor + drainHrs * 3600 * 1000;
          }
          const friendAnchor = Number(state.lastDustFriendDrainAt) || now;
          const drainDays = Math.floor((now - friendAnchor) / (24 * 3600 * 1000));
          if (drainDays > 0) {
            Object.keys(state.cafe?.friendship || {}).forEach((gId) => {
              if ((state.cafe.friendship[gId] || 0) > 0) {
                state.cafe.friendship[gId] = Math.max(0, state.cafe.friendship[gId] - drainDays);
              }
            });
            state.lastDustFriendDrainAt = friendAnchor + drainDays * 24 * 3600 * 1000;
          }
        }
        const prevUoExpired = Boolean(state.urgentOrder?.expired);
        ensureUrgentOrder(now);
        if (!prevUoExpired && state.urgentOrder?.expired && (state.currentZone === 'cafe' || state.currentZone === 'bouquets')) {
          anyRoomProgressFinished = true;
        }
      }
    }

    if (document.hidden) return;
    renderHud();
    if (!isShopPreviewActive()) {
      if (state.currentZone === 'greenhouse') {
        updatePlanterTimersOnly();
      } else if (anyRoomProgressFinished) {
        lastRoomTimerTick = now;
        renderRoomScene();
      } else if (hasActiveRoomTimers(state.currentZone) && now - lastRoomTimerTick >= 1000) {
        lastRoomTimerTick = now;
        updateRoomTimersOnly(state.currentZone);
      }
    }
    tickStudySession(now);
    tickCatWandering(now);
    tickCatGifts(now);

    // Refresh cat timers subtly every tick for cats in the current room
    const displayZone = getPreviewRoom();
    let needCatRerender = false;
    Object.keys(CATS).forEach((id) => {
      const el = catsLayerEl.querySelector(`[data-cat-id="${id}"]`);
      const isPreviewedHere = Boolean(catwearPreview && catwearPreview.catId === id);
      const shouldShow = isPreviewedHere || (isCatUnlocked(id) && isCatPresent(id, now) && getCatRoom(id) === displayZone);
      if (shouldShow && !el) {
        needCatRerender = true;
      } else if (!shouldShow && el) {
        needCatRerender = true;
      } else if (shouldShow && el && !isPreviewedHere) {
        const cState = state.cats[id];
        const tag = el.querySelector('.cat-tag');
        if (tag && !cState.permanent) {
          tag.textContent = `${CATS[id].name} · ${formatDuration(cState.presentUntil - now)}`;
        }
      }
    });
    if (needCatRerender) {
      renderCats(displayZone);
      renderZoneTabs();
    }
  }

  // ===== Settings & Save Management =====
  function openSettings() {
    if (isShopPreviewActive()) return;
    geminiKeyInput.value = localStorage.getItem(API_KEY_STORAGE) || '';
    updateCloudStatusUI();
    settingsModalEl.hidden = false;
  }

  function closeSettings() {
    settingsModalEl.hidden = true;
  }

  // ===== Wire Up Events =====
  window.addEventListener('resize', () => {
    if (!deviceModeIsManual) {
      const nextAuto = detectAutoDeviceMode();
      if (nextAuto !== deviceMode) {
        applyDeviceMode('auto', { persist: false, silent: true });
        return;
      }
    }
    syncStageRect();
    closePotPopover();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      if (!deviceModeIsManual) {
        applyDeviceMode('auto', { persist: false, silent: true });
      } else {
        syncStageRect(true);
      }
      closePotPopover();
    }, 180);
  });

  document.addEventListener('click', (e) => {
    if (!potPopoverEl.hidden && !potPopoverEl.contains(e.target)) {
      closePotPopover();
    }
    if (lightPopoverEl && !lightPopoverEl.hidden && !lightPopoverEl.contains(e.target) && !lightPopoverBtn.contains(e.target)) {
      lightPopoverEl.hidden = true;
    }
    if (streakPopoverEl && !streakPopoverEl.hidden && !streakPopoverEl.contains(e.target) && !streakPopoverBtn.contains(e.target)) {
      streakPopoverEl.hidden = true;
    }
    if (!musicPopoverEl.hidden && !musicPopoverEl.contains(e.target) && !musicPopoverBtn.contains(e.target)) {
      musicPopoverEl.hidden = true;
    }
    if (levelPopoverEl && !levelPopoverEl.hidden && !levelPopoverEl.contains(e.target) && !levelPopoverBtn.contains(e.target)) {
      levelPopoverEl.hidden = true;
    }
    if (urgentPopoverEl && !urgentPopoverEl.hidden && !urgentPopoverEl.contains(e.target) && !urgentHudBtn.contains(e.target)) {
      urgentPopoverEl.hidden = true;
    }
    if (deviceModePopoverEl && !deviceModePopoverEl.hidden && !deviceModePopoverEl.contains(e.target) && !(deviceModeBtn && deviceModeBtn.contains(e.target))) {
      deviceModePopoverEl.hidden = true;
      if (deviceModeBtn) deviceModeBtn.setAttribute('aria-expanded', 'false');
    }
  });

  if (deviceModeBtn && deviceModePopoverEl) {
    deviceModeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePotPopover();
      if (lightPopoverEl) lightPopoverEl.hidden = true;
      if (musicPopoverEl) musicPopoverEl.hidden = true;
      if (levelPopoverEl) levelPopoverEl.hidden = true;
      if (urgentPopoverEl) urgentPopoverEl.hidden = true;
      if (streakPopoverEl) streakPopoverEl.hidden = true;
      const willOpen = deviceModePopoverEl.hidden;
      deviceModePopoverEl.hidden = !willOpen;
      deviceModeBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      syncDeviceModeButtons();
    });
  }
  if (closeDeviceModePopoverBtn && deviceModePopoverEl) {
    closeDeviceModePopoverBtn.addEventListener('click', () => {
      deviceModePopoverEl.hidden = true;
      if (deviceModeBtn) deviceModeBtn.setAttribute('aria-expanded', 'false');
    });
  }
  document.querySelectorAll('[data-device-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-device-choice');
      if (!choice) return;
      SFX.click();
      applyDeviceMode(choice, { persist: true, silent: false });
      if (deviceModePopoverEl) {
        deviceModePopoverEl.hidden = true;
        if (deviceModeBtn) deviceModeBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });
  if (deviceAutoResetBtn) {
    deviceAutoResetBtn.addEventListener('click', () => {
      SFX.click();
      applyDeviceMode('auto', { persist: true, silent: false });
      if (deviceModePopoverEl) {
        deviceModePopoverEl.hidden = true;
        if (deviceModeBtn) deviceModeBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (lightPopoverBtn) {
    lightPopoverBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePotPopover();
      musicPopoverEl.hidden = true;
      if (levelPopoverEl) levelPopoverEl.hidden = true;
      if (urgentPopoverEl) urgentPopoverEl.hidden = true;
      if (streakPopoverEl) streakPopoverEl.hidden = true;
      renderLightPopover();
      lightPopoverEl.hidden = !lightPopoverEl.hidden;
    });
  }

  if (streakPopoverBtn) {
    streakPopoverBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePotPopover();
      musicPopoverEl.hidden = true;
      if (lightPopoverEl) lightPopoverEl.hidden = true;
      if (levelPopoverEl) levelPopoverEl.hidden = true;
      if (urgentPopoverEl) urgentPopoverEl.hidden = true;
      renderStreakPopover();
      streakPopoverEl.hidden = !streakPopoverEl.hidden;
    });
  }

  const closeStreakPopoverBtn = document.getElementById('closeStreakPopoverBtn');
  if (closeStreakPopoverBtn) {
    closeStreakPopoverBtn.addEventListener('click', () => {
      if (streakPopoverEl) streakPopoverEl.hidden = true;
    });
  }

  const closeLightPopoverBtn = document.getElementById('closeLightPopoverBtn');
  if (closeLightPopoverBtn) {
    closeLightPopoverBtn.addEventListener('click', () => {
      if (lightPopoverEl) lightPopoverEl.hidden = true;
    });
  }

  if (roomWallSwitchEl) {
    roomWallSwitchEl.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleRoomWallSwitch();
    });
  }

  if (levelPopoverBtn) {
    levelPopoverBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePotPopover();
      if (lightPopoverEl) lightPopoverEl.hidden = true;
      if (urgentPopoverEl) urgentPopoverEl.hidden = true;
      if (streakPopoverEl) streakPopoverEl.hidden = true;
      musicPopoverEl.hidden = true;
      renderLevelPopover();
      levelPopoverEl.hidden = !levelPopoverEl.hidden;
    });
  }

  const closeLevelPopoverBtn = document.getElementById('closeLevelPopoverBtn');
  if (closeLevelPopoverBtn) {
    closeLevelPopoverBtn.addEventListener('click', () => {
      levelPopoverEl.hidden = true;
    });
  }

  if (urgentHudBtn) {
    urgentHudBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePotPopover();
      if (lightPopoverEl) lightPopoverEl.hidden = true;
      if (levelPopoverEl) levelPopoverEl.hidden = true;
      if (streakPopoverEl) streakPopoverEl.hidden = true;
      musicPopoverEl.hidden = true;
      renderUrgentPopover();
      urgentPopoverEl.hidden = !urgentPopoverEl.hidden;
    });
  }

  const closeUrgentPopoverBtn = document.getElementById('closeUrgentPopoverBtn');
  if (closeUrgentPopoverBtn) {
    closeUrgentPopoverBtn.addEventListener('click', () => {
      if (urgentPopoverEl) urgentPopoverEl.hidden = true;
    });
  }

  // Gentle auto-start background study soundscape on first user interaction
  let musicUnlocked = false;
  function getRoomAudioMix(zoneId = null) {
    const z = ZONE_IDS.includes(zoneId || state.currentZone) ? (zoneId || state.currentZone) : 'greenhouse';
    if (!state.roomAudioMix || typeof state.roomAudioMix !== 'object') {
      state.roomAudioMix = {};
    }
    if (!state.roomAudioMix[z]) {
      state.roomAudioMix[z] = {
        ambient: Number.isFinite(state.gardenVolume) ? state.gardenVolume : 0.78,
        melody: Number.isFinite(state.pianoVolume) ? state.pianoVolume : 0.36
      };
    }
    return state.roomAudioMix[z];
  }

  function syncAudioEngine() {
    if (!window.ConservatoryMusic) return;
    const z = state.currentZone || 'greenhouse';
    const now = Date.now();
    const unlockedCatIds = Object.keys(CATS).filter((id) => isCatUnlocked(id));
    const activeCats = unlockedCatIds.filter((id) => isCatPresent(id, now)).length;
    const roomCatsCount = unlockedCatIds.filter((id) => isCatPresent(id, now) && getCatRoom(id) === z).length;
    if (typeof window.ConservatoryMusic.setCatsState === 'function') {
      window.ConservatoryMusic.setCatsState(roomCatsCount, activeCats);
    } else {
      window.ConservatoryMusic.setActiveCatsCount(activeCats);
    }
    if (typeof window.ConservatoryMusic.setUnlockedTracks === 'function') {
      window.ConservatoryMusic.setUnlockedTracks(state.unlockedTracks || []);
    }
    if (typeof window.ConservatoryMusic.setPlaylistMode === 'function') {
      window.ConservatoryMusic.setPlaylistMode(state.musicPlaylistMode || 'all');
    }
    if (typeof window.ConservatoryMusic.setAutoRotate === 'function') {
      window.ConservatoryMusic.setAutoRotate(state.musicAutoRotate !== false);
    }
    if (typeof window.ConservatoryMusic.setTrack === 'function' && state.activeTrackId) {
      window.ConservatoryMusic.setTrack(state.activeTrackId);
    }
    window.ConservatoryMusic.onTrackChange = (tr) => {
      if (tr && tr.id) {
        state.activeTrackId = tr.id;
        if (musicPopoverEl && !musicPopoverEl.hidden) renderMusicPopover();
      }
    };
    const ambVol = Number.isFinite(state.gardenVolume) ? state.gardenVolume : 0.42;
    const melVol = Number.isFinite(state.pianoVolume) ? state.pianoVolume : 0.56;
    window.ConservatoryMusic.setGardenVolume(ambVol);
    window.ConservatoryMusic.setPianoVolume(melVol);
    window.ConservatoryMusic.setRoom(z);
    window.ConservatoryMusic.setEnabled(Boolean(state.musicOn));
    renderMusicPopover();
  }

  function unlockMusicOnce() {
    if (musicUnlocked) return;
    musicUnlocked = true;
    if (state.musicOn) syncAudioEngine();
  }
  window.addEventListener('pointerdown', unlockMusicOnce, { once: true });
  window.addEventListener('keydown', unlockMusicOnce, { once: true });

  function getUnlockedTracks() {
    const all = window.ConservatoryMusic?.getTracks?.() || [];
    return all.filter((t) => t.starter || (state.unlockedTracks || []).includes(t.id));
  }

  function renderTrackButtons(listEl, tracks) {
    const cm = window.ConservatoryMusic;
    const activeId = cm?.getActiveTrack?.().id || state.activeTrackId;
    tracks.forEach((tr) => {
      const isPlaying = tr.id === activeId;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `music-track-item${isPlaying ? ' active' : ''}`;
      b.dataset.trackId = tr.id;
      b.innerHTML = `
        <span>${isPlaying ? '▶ ' : ''}${tr.icon} ${escapeHtml(tr.name)}</span>
        <span class="music-track-sub">${escapeHtml(tr.styleLabel)}</span>
      `;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        musicUnlocked = true;
        state.activeTrackId = tr.id;
        if (!state.musicOn) state.musicOn = true;
        if (cm && typeof cm.setTrack === 'function') cm.setTrack(tr.id);
        syncAudioEngine();
        renderMusicPopover();
        if (activeDrawer === 'shop' && activeUpgradesTab === 'music') renderDrawerContent();
        renderHud();
        saveState();
      });
      listEl.appendChild(b);
    });
  }

  function renderMusicPopover() {
    const pVol = Math.round((Number.isFinite(state.pianoVolume) ? state.pianoVolume : 0.56) * 100);
    if (toggleMusicBtn) toggleMusicBtn.textContent = state.musicOn ? 'Включён' : 'Выключен';
    if (toggleSfxBtn) toggleSfxBtn.textContent = state.soundOn ? 'Вкл' : 'Выкл';
    if (pianoVolSlider) pianoVolSlider.value = String(pVol);
    if (pianoVolPctEl) pianoVolPctEl.textContent = `${pVol}%`;

    const cm = window.ConservatoryMusic;
    const allTracks = (cm && typeof cm.getTracks === 'function') ? cm.getTracks() : [];
    const unlockedSet = new Set(state.unlockedTracks || []);
    const unlockedList = allTracks.filter((t) => t.starter || unlockedSet.has(t.id));
    const curMode = state.musicPlaylistMode || 'all';
    const visibleTracks = unlockedList.filter((t) => curMode === 'all' || t.category === curMode);
    const activeId = (cm && typeof cm.getActiveTrack === 'function') ? cm.getActiveTrack().id : (state.activeTrackId || 'ny_deck_halls');

    const meta = (cm && typeof cm.getRoomMeta === 'function')
      ? cm.getRoomMeta()
      : {
          popoverTitle: '🎵 Музыка для учёбы и уюта',
          masterLabel: 'Музыка',
          melodyLabel: '🔊 Громкость музыки',
          label: '🎄 Новогоднее пианино',
          desc: 'Живые записи джаза, пианино, новогодней музыки, камина и дождя!'
        };
    if (musicPopoverTitleEl) musicPopoverTitleEl.textContent = meta.popoverTitle;
    if (musicMasterLabelEl) musicMasterLabelEl.textContent = meta.masterLabel;
    if (melodyVolLabelEl) melodyVolLabelEl.textContent = meta.melodyLabel;
    const trackEl = document.getElementById('musicTrackLabel');
    if (trackEl) {
      trackEl.textContent = `🎵 Сейчас играет: ${meta.label}`;
    }
    if (musicRoomDescEl) {
      musicRoomDescEl.textContent = `${unlockedList.length < allTracks.length ? `🎵 Открыто мелодий: ${unlockedList.length} из ${allTracks.length}. Новые выпадают из сундуков и приходят за уровни.` : '🎵 Все мелодии открыты.'} (Kevin MacLeod CC BY 4.0 · BigSoundBank CC0)`;
    }

    document.querySelectorAll('[data-music-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.musicFilter === curMode);
    });
    const autoBtn = document.getElementById('musicAutoRotateBtn');
    if (autoBtn) {
      autoBtn.classList.toggle('active', state.musicAutoRotate !== false);
    }

    const listEl = document.getElementById('musicTrackList');
    if (listEl) {
      listEl.innerHTML = '';
      renderTrackButtons(listEl, visibleTracks);
    }
  }

  document.querySelectorAll('[data-music-filter]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.musicPlaylistMode = btn.dataset.musicFilter || 'all';
      if (window.ConservatoryMusic && typeof window.ConservatoryMusic.setPlaylistMode === 'function') {
        window.ConservatoryMusic.setPlaylistMode(state.musicPlaylistMode);
        state.activeTrackId = window.ConservatoryMusic.getActiveTrack().id;
      }
      renderMusicPopover();
      saveState();
    });
  });

  document.getElementById('musicAutoRotateBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    state.musicAutoRotate = state.musicAutoRotate === false;
    if (window.ConservatoryMusic && typeof window.ConservatoryMusic.setAutoRotate === 'function') {
      window.ConservatoryMusic.setAutoRotate(state.musicAutoRotate);
    }
    renderMusicPopover();
    saveState();
  });

  document.getElementById('nextTrackBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    musicUnlocked = true;
    if (!state.musicOn) state.musicOn = true;
    if (window.ConservatoryMusic && typeof window.ConservatoryMusic.nextTrack === 'function') {
      window.ConservatoryMusic.nextTrack();
      state.activeTrackId = window.ConservatoryMusic.getActiveTrack().id;
    }
    syncAudioEngine();
    renderMusicPopover();
    renderHud();
    saveState();
  });

  // Top notices are stacked by their real size, so they never cover the HUD or each other
  function layoutTopNotices() {
    const GAP = 6;
    const placed = [...document.querySelectorAll('.top-hud .hud-group > *')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    [previewBannerEl, dustStatusPillEl, cafeVisitorBannerEl, toastStackEl].forEach((el) => {
      if (!el || el.hidden) return;
      const { left, right, height } = el.getBoundingClientRect();
      if (!height) return;
      const top = placed
        .filter((r) => r.left < right && r.right > left)
        .reduce((max, r) => Math.max(max, r.bottom + GAP), GAP);
      el.style.setProperty('top', `${Math.round(top)}px`, 'important');
      placed.push({ left, right, bottom: top + height });
    });
  }
  if (typeof ResizeObserver === 'function') {
    const noticeObserver = new ResizeObserver(() => layoutTopNotices());
    [previewBannerEl, dustStatusPillEl, cafeVisitorBannerEl, toastStackEl, document.querySelector('.top-hud')]
      .forEach((el) => el && noticeObserver.observe(el));
  }
  window.addEventListener('resize', layoutTopNotices);

  if (cafeVisitorBannerEl) {
    cafeVisitorBannerEl.addEventListener('click', () => {
      switchZone('cafe');
    });
  }

  musicPopoverBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    unlockMusicOnce();
    closePotPopover();
    if (lightPopoverEl) lightPopoverEl.hidden = true;
    if (levelPopoverEl) levelPopoverEl.hidden = true;
    if (urgentPopoverEl) urgentPopoverEl.hidden = true;
    if (streakPopoverEl) streakPopoverEl.hidden = true;
    renderMusicPopover();
    musicPopoverEl.hidden = !musicPopoverEl.hidden;
  });

  document.getElementById('closeMusicPopoverBtn').addEventListener('click', () => {
    musicPopoverEl.hidden = true;
  });

  toggleMusicBtn.addEventListener('click', () => {
    musicUnlocked = true;
    state.musicOn = !state.musicOn;
    syncAudioEngine();
    renderMusicPopover();
    renderHud();
    saveState();
  });

  toggleSfxBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    if (state.soundOn) SFX.water();
    renderMusicPopover();
    renderHud();
    saveState();
  });

  if (gardenVolSlider) {
    gardenVolSlider.addEventListener('input', (e) => {
      musicUnlocked = true;
      const v = Number(e.target.value) / 100;
      state.gardenVolume = v;
      if (gardenVolPctEl) gardenVolPctEl.textContent = `${Math.round(v * 100)}%`;
      syncAudioEngine();
      saveState();
    });
  }

  if (pianoVolSlider) {
    pianoVolSlider.addEventListener('input', (e) => {
      musicUnlocked = true;
      const v = Number(e.target.value) / 100;
      const mix = getRoomAudioMix();
      mix.melody = v;
      state.pianoVolume = v;
      if (pianoVolPctEl) pianoVolPctEl.textContent = `${Math.round(v * 100)}%`;
      if (!state.musicOn && v > 0) state.musicOn = true;
      syncAudioEngine();
      renderMusicPopover();
      renderHud();
      saveState();
    });
  }

  document.getElementById('closePopoverBtn').addEventListener('click', closePotPopover);
  document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
  if (exitPreviewBtn) {
    exitPreviewBtn.addEventListener('click', () => clearShopPreview());
  }

  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.drawer));
  });

  document.querySelectorAll('.zone-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const z = tab.dataset.zone;
      if (z && ZONES[z]) {
        SFX.plant();
        switchZone(z);
      }
    });
  });

  soundToggleBtn.addEventListener('click', () => {
    musicUnlocked = true;
    const turnOn = !(state.musicOn || state.soundOn);
    state.musicOn = turnOn;
    state.soundOn = turnOn;
    syncAudioEngine();
    renderMusicPopover();
    renderHud();
    saveState();
    if (turnOn) SFX.water();
  });

  // Study Modal Events
  document.getElementById('openStudyBtn').addEventListener('click', () => {
    if (isShopPreviewActive()) return;
    openStudyModal();
  });
  document.getElementById('closeStudyModalBtn').addEventListener('click', closeStudyModal);
  studyModalEl.addEventListener('click', (e) => {
    if (e.target === studyModalEl) closeStudyModal();
  });

  studyDropzoneEl.addEventListener('click', (e) => {
    if (e.target.id === 'clearPreviewBtn') return;
    studyFileInput.click();
  });

  studyFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleSelectedFile(e.target.files[0]);
    }
  });

  document.getElementById('clearPreviewBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    clearPendingPhoto();
  });

  studyDropzoneEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    studyDropzoneEl.classList.add('dragover');
  });
  studyDropzoneEl.addEventListener('dragleave', () => studyDropzoneEl.classList.remove('dragover'));
  studyDropzoneEl.addEventListener('drop', (e) => {
    e.preventDefault();
    studyDropzoneEl.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleSelectedFile(file);
  });

  // Paste screenshot with Ctrl+V when Study modal is open!
  window.addEventListener('paste', (e) => {
    if (studyModalEl.hidden) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) handleSelectedFile(file);
        break;
      }
    }
  });

  // Study Modal Tabs, Chat Input & Antigravity Claim Events
  document.querySelectorAll('.study-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => setStudyTab(btn.dataset.studyTab));
  });
  document.querySelectorAll('.chat-kind-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeChatKind = btn.dataset.chatKind || 'Учебный чат в Gemini';
      document.querySelectorAll('.chat-kind-pill').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
  if (studyChatInputEl) {
    studyChatInputEl.addEventListener('input', () => {
      const len = studyChatInputEl.value.trim().length;
      if (studyChatCharCountEl) {
        studyChatCharCountEl.textContent = len >= 60 ? `${len} символов · готово к проверке ✨` : `${len} символов (нужно от 60)`;
      }
      updateStudySubmitButton();
    });
  }
  if (clearChatInputBtn) {
    clearChatInputBtn.addEventListener('click', () => {
      if (studyChatInputEl) studyChatInputEl.value = '';
      if (studyChatCharCountEl) studyChatCharCountEl.textContent = '0 символов (нужно от 60)';
      studyStatusEl.hidden = true;
      updateStudySubmitButton();
    });
  }
  if (refreshAgentClaimsBtn) {
    refreshAgentClaimsBtn.addEventListener('click', refreshAgentClaims);
  }
  if (claimAgentCodeBtn) {
    claimAgentCodeBtn.addEventListener('click', () => {
      const code = (agentCodeInputEl?.value || '').trim();
      if (!code) {
        showStudyStatus('warn', 'Введи код от Antigravity (например, SUN-4829) или нажми «🔄 Проверить».');
        return;
      }
      claimAgentRewardByTarget({ claimCode: code });
    });
  }

  // Initial & periodic check for waiting Antigravity verified rewards
  pollPendingAgentClaims();
  setInterval(pollPendingAgentClaims, 90000);

  submitStudyBtn.addEventListener('click', handleSubmitStudy);

  // Settings Modal Events
  document.getElementById('openSettingsBtn').addEventListener('click', openSettings);
  document.getElementById('closeSettingsBtn').addEventListener('click', closeSettings);
  settingsModalEl.addEventListener('click', (e) => {
    if (e.target === settingsModalEl) closeSettings();
  });

  document.getElementById('saveKeyBtn').addEventListener('click', () => {
    const val = geminiKeyInput.value.trim();
    if (val) {
      localStorage.setItem(API_KEY_STORAGE, val);
      showToast('🔑 Ключ Gemini Vision сохранён локально.');
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
      showToast('Ключ убран: фото проверяет встроенная ИИ-проверка.');
    }
  });

  document.getElementById('exportSaveBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sun-greenhouse-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  const importSaveInput = document.getElementById('importSaveInput');
  document.getElementById('importSaveBtn').addEventListener('click', () => importSaveInput.click());
  importSaveInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(r.result);
        localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
        state = loadState();
        switchZone(state.currentZone || 'greenhouse');
        renderHud();
        if (activeDrawer) renderDrawerContent();
        pushCloudSave({ forceReset: true });
        showToast('Сохранение загружено и отправлено в облако!');
        closeSettings();
      } catch {
        showToast('Не удалось прочитать файл сохранения.');
      }
    };
    r.readAsText(file);
  });

  const syncCloudNowBtn = document.getElementById('syncCloudNowBtn');
  if (syncCloudNowBtn) {
    syncCloudNowBtn.addEventListener('click', () => {
      cloudInitialSynced = true;
      pushCloudSave({ showFeedback: true });
    });
  }

  document.getElementById('resetSaveBtn').addEventListener('click', () => {
    if (!confirm('Точно сбросить оранжерею и начать сначала?')) return;
    state = createInitialState();
    saveState();
    pushCloudSave({ forceReset: true });
    switchZone('greenhouse');
    renderHud();
    if (activeDrawer) renderDrawerContent();
    closeSettings();
    showToast('Оранжерея обновлена — начинаем с чистого утра!');
  });

  if (chestModalEl) {
    chestModalEl.addEventListener('click', (e) => {
      if (e.target === chestModalEl) dismissChestReveal();
    });
  }

  if (closeCookingModalBtn) {
    closeCookingModalBtn.addEventListener('click', closeCookingField);
  }
  if (cookingModalEl) {
    cookingModalEl.addEventListener('click', (e) => {
      if (e.target === cookingModalEl) closeCookingField();
    });
  }

  // Keyboard Escape, Spacebar tap for chest, & 1-4/Enter for Study Bonus Quiz
  window.addEventListener('keydown', (e) => {
    if (quizModalEl && !quizModalEl.hidden && activeQuizSession) {
      if (e.key === 'Escape') {
        closeStudyQuizModal();
        return;
      }
      if (!activeQuizSession.finished && activeQuizSession.answeredIdx === null && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        answerStudyQuiz(Number(e.key) - 1);
        return;
      }
      if (e.key === 'Enter' || e.code === 'Space') {
        if (activeQuizSession.finished) {
          e.preventDefault();
          claimStudyQuizReward(false);
          return;
        }
        if (activeQuizSession.answeredIdx !== null) {
          e.preventDefault();
          nextStudyQuizStep();
          return;
        }
      }
    }
    if ((e.code === 'Space' || e.code === 'Enter') && chestModalEl && !chestModalEl.hidden && activeChestSession?.phase === 'quiz' && activeChestSession.wrongAnswered) {
      e.preventDefault();
      dealAnotherChestQuestion();
      return;
    }
    if (e.key === 'Escape') {
      closeCafeBoardModal();
      closeCatTamedModal();
      closeLevelUpModal();
      closeStudyModal();
      closeStudyQuizModal();
      closeSettings();
      closeChestModal();
      closeCookingField();
      closePotPopover();
      if (lightPopoverEl) lightPopoverEl.hidden = true;
      if (streakPopoverEl) streakPopoverEl.hidden = true;
      musicPopoverEl.hidden = true;
      if (levelPopoverEl) levelPopoverEl.hidden = true;
      closeDrawer();
    }
  });

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installPwaBtn.hidden = false;
  });

  installPwaBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installPwaBtn.hidden = true;
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // ===== Style Bible v12 UI Engine: Zero-Emoji Sanitizer, Field Journal Ribbon Tabs,
  // Left-Edge Wooden Task Board, Diegetic Decor, Season Corners & Cozy Yes/No Dialog =====
  const EMOJI_TO_UI_ICON = [
    [/🪙|💰|💸/gu, 'coin'],
    [/💧|💦|🌊|🚿/gu, 'water'],
    [/☀️|☀|🌞|🌤|🌅/gu, 'sun'],
    [/🌙|🕯/gu, 'light'],
    [/🔥/gu, 'streak'],
    [/🐾|🐱|😿|😾/gu, 'paw'],
    [/♥|❤️|❤|💖|💛|💔|♡/gu, 'heart'],
    [/✨|⭐|🌟|💫|🎉|🏅|🏆/gu, 'sparkle'],
    [/🎁|🗝|🔑/gu, 'chest'],
    [/📖|📚|📋|📌|📅|📈/gu, 'journal'],
    [/🎒|🧺|🧳/gu, 'backpack'],
    [/🛍/gu, 'shop'],
    [/🛋|🪑|🏡|🪟|🪵|🖼|🛠/gu, 'layout'],
    [/🌿|🌱|🪴|🌸|🌷|🪷|💐|🌼|🌻|🥀|🎄/gu, 'leaf'],
    [/🥕/gu, 'room-ogorod'],
    [/🍲|🥣|🍽|🍳|🥄/gu, 'room-kitchen'],
    [/☕|🍵|🫖|🍰|🧁|🥧|🍪|🥐|🍮|🍓|🍑|🍋|🍊|🫐|🍡|🐟|🍖/gu, 'room-cafe'],
    [/🧩|💠|📐|🎲|🌀/gu, 'puzzle'],
    [/❄️|❄|🧊|⛄|🏖/gu, 'snowflake'],
    [/🎵|🎷|🎹|🎐/gu, 'music'],
    [/🔊|🔔/gu, 'sound-on'],
    [/🔇/gu, 'sound-off'],
    [/⚙️|⚙/gu, 'settings'],
    [/📸|👀|👁|🔍/gu, 'camera'],
    [/☁️|☁|🌧|💨/gu, 'cloud'],
    [/👗|👒|🎀|🧣|👑|🎩|🎓|💇|🧵|💂/gu, 'dress'],
    [/⏳|⏱|🕰/gu, 'clock'],
    [/⚡|🤖|💬|💭|⚠️|⚠|📡|🧠|⚛|🔬|💻|🕵|👨|👩|🐦|🐝|🕸|🔮/gu, 'mail'],
    [/🔄|🔁|🔀|⏭|▶|👍|👎|✅|✓|☑|🗑|🔓|🔒|📍|💤|★|☆|🤍|♀/gu, 'sparkle']
  ];
  const ANY_EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u2600-\u27BF\u2B00-\u2BFF\u23E9-\u23FA\u2764♥])[\uFE0E\uFE0F\u200D]*/gu;

  function mapEmojiToIconKey(ch) {
    for (let i = 0; i < EMOJI_TO_UI_ICON.length; i += 1) {
      EMOJI_TO_UI_ICON[i][0].lastIndex = 0;
      if (EMOJI_TO_UI_ICON[i][0].test(ch)) return EMOJI_TO_UI_ICON[i][1];
    }
    return null;
  }

  let emojiSanitizing = false;
  function sanitizeTextNodeEmojis(textNode) {
    const val = textNode.nodeValue;
    if (!val) return;
    ANY_EMOJI_RE.lastIndex = 0;
    if (!ANY_EMOJI_RE.test(val)) return;
    const parent = textNode.parentNode;
    if (!parent) return;
    const tag = parent.nodeName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'TITLE') return;

    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    ANY_EMOJI_RE.lastIndex = 0;
    let m;
    while ((m = ANY_EMOJI_RE.exec(val)) !== null) {
      if (m.index > lastIdx) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
      }
      const token = m[0];
      if (token.startsWith('✕') || token.startsWith('×')) {
        frag.appendChild(document.createTextNode('×'));
      } else {
        const key = mapEmojiToIconKey(token);
        if (key) {
          const img = document.createElement('img');
          img.className = key === 'heart' ? 'ui-ico ui-ico-heart' : 'ui-ico ui-ico-inline';
          img.src = `./assets/ui/ico-${key}.png?v=162`;
          img.alt = '';
          img.draggable = false;
          frag.appendChild(img);
        }
      }
      lastIdx = m.index + token.length;
    }
    if (lastIdx < val.length) {
      frag.appendChild(document.createTextNode(val.slice(lastIdx)));
    }
    parent.replaceChild(frag, textNode);
  }

  function sanitizeEmojisInTree(root) {
    if (!root || emojiSanitizing) return;
    emojiSanitizing = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue && ANY_EMOJI_RE.test(n.nodeValue)) {
          nodes.push(n);
        }
        ANY_EMOJI_RE.lastIndex = 0;
      }
      nodes.forEach(sanitizeTextNodeEmojis);
    } finally {
      emojiSanitizing = false;
    }
  }

  function initZeroEmojiEngine() {
    if (!appEl) return;
    sanitizeEmojisInTree(appEl);
    const mo = new MutationObserver((mutations) => {
      if (emojiSanitizing) return;
      for (let i = 0; i < mutations.length; i += 1) {
        const mut = mutations[i];
        if (mut.type === 'characterData' && mut.target.nodeType === 3) {
          emojiSanitizing = true;
          try { sanitizeTextNodeEmojis(mut.target); } finally { emojiSanitizing = false; }
        } else if (mut.type === 'childList') {
          mut.addedNodes.forEach((node) => {
            if (node.nodeType === 3) {
              emojiSanitizing = true;
              try { sanitizeTextNodeEmojis(node); } finally { emojiSanitizing = false; }
            } else if (node.nodeType === 1) {
              sanitizeEmojisInTree(node);
            }
          });
        }
      }
    });
    mo.observe(appEl, { childList: true, subtree: true, characterData: true });
  }

  function syncHudSeasonBadge(zone, effLight) {
    const seasonPill = document.getElementById('hudSeasonPill');
    const bgId = getEffectiveRoomBgId(zone || 'greenhouse');
    let seasonKey = 'summer';
    let seasonName = 'Лето';
    if (bgId === 'winter' || effLight?.key?.includes('winter')) {
      seasonKey = 'winter';
      seasonName = 'Зима';
    } else if (bgId === 'sakura') {
      seasonKey = 'spring';
      seasonName = 'Весна';
    } else if (bgId === 'rain' || effLight?.key?.includes('storm')) {
      seasonKey = 'autumn';
      seasonName = 'Дождь';
    }
    if (appEl) appEl.dataset.season = seasonKey;
    const moodShort = effLight?.key?.includes('starry') || effLight?.key?.includes('midnight')
      ? 'Ночь'
      : (effLight?.key?.includes('sunset') ? 'Закат' : (effLight?.key?.includes('storm') ? 'Гроза' : 'Утро'));
    if (seasonPill) seasonPill.textContent = `${seasonName} · ${moodShort}`;
  }

  function syncJournalRibbonTabs() {
    const tabs = document.querySelectorAll('#journalRibbonTabs .journal-ribbon-tab');
    if (!tabs.length) return;
    let activeKey = activeDrawer;
    if (activeDrawer === 'album') {
      activeKey = activeAlbumTab || 'cats';
    } else if (activeDrawer === 'shop') {
      activeKey = activeShopRoom === 'upgrades' ? 'upgrades' : null;
    }
    tabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.journalTab === activeKey);
    });
  }

  function initJournalRibbonTabs() {
    const backpackBtn = document.getElementById('backpackHeroBtn');
    if (backpackBtn) {
      backpackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDrawer('album');
      });
    }
    if (sideDrawerEl) {
      sideDrawerEl.addEventListener('click', (e) => {
        if (e.target === sideDrawerEl && activeDrawer && !isArranging()) {
          closeDrawer();
        }
      });
    }
    document.querySelectorAll('#journalRibbonTabs .journal-ribbon-tab').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.dataset.journalTab;
        if (!key) return;
        if (key === 'cats' || key === 'guests' || key === 'puzzles') {
          activeAlbumTab = key;
          if (activeDrawer === 'album') {
            lastDrawerRenderKey = '';
            renderDrawerContent();
            syncJournalRibbonTabs();
          } else {
            openDrawer('album');
          }
          return;
        }
        if (activeDrawer === key || (key === 'upgrades' && activeDrawer === 'shop' && !isArranging())) return;
        activeDrawer = null;
        openDrawer(key);
      });
    });
  }

  // The wheel works anywhere over the open book, not only over the lists themselves
  document.querySelector('.field-journal-drawer')?.addEventListener('wheel', (e) => {
    if (e.ctrlKey || !drawerBodyEl || e.target.closest('.journal-spread-col')) return;
    const cols = [...drawerBodyEl.querySelectorAll('.journal-spread-col')].filter((c) => c.scrollHeight - c.clientHeight > 4);
    if (cols.length === 0) return;
    e.preventDefault();
    const step = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    cols.forEach((c) => { c.scrollTop += step; });
  }, { passive: false });

  let lastHudTaskSignature = '';
  function refreshHudTaskBoard(now = Date.now()) {
    const listEl = document.getElementById('hudTaskList');
    const badgeEl = document.getElementById('hudTaskCountBadge');
    if (!listEl) return;

    const day = ensureDailyTasks(now);
    const tasks = day.list.map((t) => {
      const def = DAILY_TASKS[t.id];
      return {
        id: t.id,
        done: t.progress >= def.target,
        ico: def.ico,
        label: def.target > 1 ? `${def.label} ${t.progress}/${def.target}` : def.label,
        hint: def.hint,
        act: def.act
      };
    });

    const gazetteImg = document.getElementById('hudGazetteDish');
    const gazetteDish = KITCHEN_RECIPES[getTodayDishOfDayId(now)];
    if (gazetteImg && gazetteDish && gazetteImg.dataset.dish !== gazetteDish.id) {
      gazetteImg.dataset.dish = gazetteDish.id;
      gazetteImg.src = gazetteDish.img;
      gazetteImg.closest('button').title = `Вестник оранжереи. Блюдо дня: ${gazetteDish.name}, +20% к цене`;
    }

    const pendingCount = tasks.filter((t) => !t.done).length;
    if (badgeEl) badgeEl.textContent = pendingCount > 0 ? String(pendingCount) : '✓';
    const sig = tasks.map((t) => `${t.id}:${t.done ? 1 : 0}:${t.label}`).join('|');
    if (sig === lastHudTaskSignature) return;
    lastHudTaskSignature = sig;

    listEl.innerHTML = '';
    tasks.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hud-task-row${t.done ? ' done' : ''}`;
      if (t.hint) btn.title = t.hint;
      btn.innerHTML = `
        <span class="hud-task-check">${t.done ? 'v' : ''}</span>
        <img class="ui-ico ui-ico-xs" src="./assets/ui/ico-${t.ico}.png?v=162" alt="" draggable="false" />
        <span>${escapeHtml(t.label)}</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        t.act();
      });
      listEl.appendChild(btn);
    });
    const prize = document.createElement('div');
    prize.className = `hud-task-prize${day.chest ? ' got' : ''}`;
    prize.innerHTML = `<img class="ui-ico ui-ico-xs" src="./assets/ui/ico-chest.png?v=162" alt="" draggable="false" /><span>${day.chest ? 'Сундук уже у тебя!' : 'За все три: сундук'}</span>`;
    listEl.appendChild(prize);
  }

  function initHudTaskBoard() {
    const board = document.getElementById('hudTaskBoard');
    const toggle = document.getElementById('hudTaskToggleBtn');
    if (!board || !toggle) return;
    document.getElementById('hudGazetteBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openCafeBoardModal(isWeekendNow() ? 'merchant' : 'today');
    });
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      board.classList.toggle('collapsed');
    });
  }

  function renderDiegeticHotspots(zone) {
    if (!decorLayerEl) return;
    const spots = [];
    if (zone === 'ogorod') {
      spots.push({
        left: '26.5%', bottom: '40.0%', width: '10%', height: '19%',
        ico: 'room-greenhouse', label: 'Войти в Оранжерею',
        act: () => switchZone('greenhouse')
      });
    }
    spots.forEach((sp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'diegetic-hotspot';
      btn.style.left = sp.left;
      btn.style.bottom = sp.bottom;
      btn.style.width = sp.width;
      btn.style.height = sp.height;
      btn.title = sp.label;
      btn.setAttribute('aria-label', sp.label);
      btn.innerHTML = `<span class="diegetic-hotspot-pill"><img class="ui-ico ui-ico-xs" src="./assets/ui/ico-${sp.ico}.png?v=162" alt="" draggable="false" />${escapeHtml(sp.label)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isShopPreviewActive()) return;
        sp.act();
      });
      decorLayerEl.appendChild(btn);
    });
  }

  function openCozyConfirm(title, bodyText, onConfirm) {
    const modal = document.getElementById('cozyConfirmModal');
    const titleEl = document.getElementById('cozyConfirmTitle');
    const bodyEl = document.getElementById('cozyConfirmBody');
    const yesBtn = document.getElementById('cozyConfirmYesBtn');
    const noBtn = document.getElementById('cozyConfirmNoBtn');
    const closeBtn = document.getElementById('cozyConfirmCloseBtn');
    if (!modal || !yesBtn || !noBtn) {
      if (window.confirm(bodyText)) onConfirm?.();
      return;
    }
    if (titleEl) titleEl.textContent = title || 'Подтверждение';
    if (bodyEl) bodyEl.textContent = bodyText || '';
    const close = () => { modal.hidden = true; };
    yesBtn.onclick = () => { close(); onConfirm?.(); };
    noBtn.onclick = close;
    if (closeBtn) closeBtn.onclick = close;
    modal.hidden = false;
  }

  // Warm up the big paper backgrounds, so windows never open transparent
  setTimeout(() => {
    ['newspaper-gazette.png?v=163', 'field-journal-open.png?v=163', 'paper-popup-floral.png?v=163'].forEach((f) => {
      new Image().src = `./assets/ui/${f}`;
    });
  }, 2500);

  // ===== Boot =====
  initJournalRibbonTabs();
  initHudTaskBoard();
  initZeroEmojiEngine();
  initDeviceMode();
  applyAwayConsequences();
  lastNotifiedReadyAch = getReadyAchievementRewardCount();
  syncStageRect(true);
  initStudyRoom();
  initMotes();
  tickCatWandering();
  setInterval(tickCatPoses, 6000);
  setInterval(revealOwedCats, 2500);
  setTimeout(announceNewGuests, 12000);
  switchZone(state.currentZone || 'greenhouse');
  tickGame();
  saveState();
  pullCloudSyncOnBoot();

  if (notifyV18HashReset) {
    showToast('☀️ Прошлое фото разблокировано! Закинь его ещё раз — ИИ честно пересчитает награду, а прогресс сохраняется.');
  }

  window.addEventListener('beforeunload', () => {
    saveState();
    pushCloudSave({ keepalive: true });
  });
  // A tab left open for days must not play and save with an old version of the game
  const GAME_VERSION = Number(new URL(document.querySelector('script[src*="app.js"]')?.src || location.href).searchParams.get('v')) || 0;
  async function reloadIfOutdated() {
    if (!GAME_VERSION || !navigator.onLine) return false;
    try {
      const html = await (await fetch('./index.html', { cache: 'no-store', signal: AbortSignal.timeout(5000) })).text();
      const latest = Number(html.match(/app\.js\?v=(\d+)/)?.[1]) || 0;
      const isBusy = [...document.querySelectorAll('.modal-backdrop')].some((el) => el.getClientRects().length > 0)
        || Boolean(studyChatInputEl?.value.trim());
      if (latest <= GAME_VERSION || isBusy) return false;
      location.reload();
      return true;
    } catch {
      return false;
    }
  }

  window.addEventListener('pagehide', () => {
    saveState();
    pushCloudSave({ keepalive: true });
  });
  document.addEventListener('visibilitychange', () => {
    handleStudyVisibility();
    if (document.hidden) {
      saveState();
      pushCloudSave({ keepalive: true });
      cloudHiddenAt = Date.now();
      if (!cloudTabStale) localPlayedAt = cloudHiddenAt;
      cloudTabStale = true;
    } else {
      tickGame();
      if (cloudInitialSynced && Date.now() - cloudHiddenAt < 60000) cloudTabStale = false;
      else reloadIfOutdated().then((reloading) => { if (!reloading) pullCloudSyncOnBoot(); });
    }
  });
  window.addEventListener('online', () => {
    if (cloudInitialSynced && !cloudTabStale) pushCloudSave();
    else if (!document.hidden) pullCloudSyncOnBoot();
  });

  setInterval(tickGame, 1000);
  setInterval(autoSaveState, 8000);
  // Lively drop spawner ONLY during earned Pomodoro break (every ~4.5s)
  setInterval(() => {
    if (document.hidden || !isBreakActive()) return;
    if ((state.breakDropsLeft || 0) <= 0) return;
    if (Math.random() < 0.88) spawnBreakDrop();
  }, 4500);
})();
