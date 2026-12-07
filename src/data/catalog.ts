import type {
  AccessoryItem,
  FoodItem,
  FurnitureItem,
  PetMeta,
  PetSpecies,
  RoomId,
  RoomMeta,
  SurfaceItem,
  ToyItem,
} from '../types/game';

export const PETS_CATALOG: Record<PetSpecies, PetMeta> = {
  cat: {
    species: 'cat',
    label: 'Кошка',
    emoji: '🐱',
    description: 'Ласковая мурлыка, обожает рыбку и клубки',
    favoriteFoodId: 'fish',
    colors: [
      { id: 'peach', label: 'Персиковая', primary: '#ffb36b', secondary: '#fff2e2', accent: '#ff7b89' },
      { id: 'silver', label: 'Дымчатая', primary: '#b5bec9', secondary: '#f4f7fa', accent: '#ff9ebb' },
      { id: 'calico', label: 'Кремовая', primary: '#ffe3b3', secondary: '#ffffff', accent: '#f78ca2' },
    ],
    defaultNames: ['Мурка', 'Барсик', 'Снежок', 'Персик', 'Луна'],
  },
  dog: {
    species: 'dog',
    label: 'Собака',
    emoji: '🐶',
    description: 'Весёлый щенок, любит косточки и мячики',
    favoriteFoodId: 'bone',
    colors: [
      { id: 'caramel', label: 'Карамельный', primary: '#e39d5c', secondary: '#fff1dc', accent: '#4c3224' },
      { id: 'chocolate', label: 'Шоколадный', primary: '#9c6644', secondary: '#ede0d4', accent: '#3d2516' },
      { id: 'cream', label: 'Пломбир', primary: '#f6e7cb', secondary: '#ffffff', accent: '#d48c70' },
    ],
    defaultNames: ['Дружок', 'Рекс', 'Бобик', 'Чарли', 'Зефир'],
  },
  parrot: {
    species: 'parrot',
    label: 'Попугай',
    emoji: '🦜',
    description: 'Яркий говорун, любит зёрнышки и яблочки',
    favoriteFoodId: 'seeds',
    colors: [
      { id: 'tropical', label: 'Тропический', primary: '#2ec4b6', secondary: '#ffbe0b', accent: '#ff595e' },
      { id: 'sky', label: 'Небесный', primary: '#56cfe1', secondary: '#ffffff', accent: '#4361ee' },
      { id: 'sun', label: 'Солнечный', primary: '#ffd166', secondary: '#8ac926', accent: '#ff7b54' },
    ],
    defaultNames: ['Кеша', 'Рио', 'Чижик', 'Киви', 'Ара'],
  },
  rabbit: {
    species: 'rabbit',
    label: 'Кролик',
    emoji: '🐰',
    description: 'Длинноухий прыгун, обожает хрустящую морковку',
    favoriteFoodId: 'carrot',
    colors: [
      { id: 'snow', label: 'Белоснежный', primary: '#f8f9fa', secondary: '#ffd6e0', accent: '#ff8fab' },
      { id: 'latte', label: 'Капучино', primary: '#d8b498', secondary: '#fff5eb', accent: '#f4a29e' },
      { id: 'lavender', label: 'Сиреневый', primary: '#cdb4db', secondary: '#fff0f6', accent: '#ff85a1' },
    ],
    defaultNames: ['Ушастик', 'Крош', 'Бусинка', 'Плюшка', 'Марта'],
  },
  hamster: {
    species: 'hamster',
    label: 'Хомяк',
    emoji: '🐹',
    description: 'Пухленький добряк с большими щёчками',
    favoriteFoodId: 'seeds',
    colors: [
      { id: 'honey', label: 'Медовый', primary: '#f4b860', secondary: '#fff8ee', accent: '#ff8fa3' },
      { id: 'hazel', label: 'Ореховый', primary: '#c89f7b', secondary: '#fff4e6', accent: '#f28482' },
      { id: 'pearl', label: 'Жемчужный', primary: '#e9ecef', secondary: '#ffffff', accent: '#ffb3c6' },
    ],
    defaultNames: ['Хома', 'Пончик', 'Семечка', 'Пуфик', 'Кроха'],
  },
};

export const ROOMS_META: Record<RoomId, RoomMeta> = {
  living: { id: 'living', label: 'Гостиная', emoji: '🛋️', accentColor: '#ff9f1c' },
  kitchen: { id: 'kitchen', label: 'Кухня', emoji: '🍽️', accentColor: '#ff6b6b' },
  bedroom: { id: 'bedroom', label: 'Спальня', emoji: '🛏️', accentColor: '#6c63ff' },
  bathroom: { id: 'bathroom', label: 'Ванная', emoji: '🛁', accentColor: '#2ec4b6' },
};

export const ROOM_ORDER: RoomId[] = ['living', 'kitchen', 'bedroom', 'bathroom'];

export const FOOD_CATALOG: FoodItem[] = [
  { id: 'basic_kibble', name: 'Обычный корм', emoji: '🥣', price: 0, hungerRestore: 22, moodBonus: 2, color: '#c68b59' },
  { id: 'apple', name: 'Яблочко', emoji: '🍎', price: 15, hungerRestore: 30, moodBonus: 6, color: '#ff4d6d' },
  { id: 'carrot', name: 'Морковка', emoji: '🥕', price: 15, hungerRestore: 32, moodBonus: 7, color: '#ff7b00' },
  { id: 'fish', name: 'Рыбка', emoji: '🐟', price: 20, hungerRestore: 38, moodBonus: 8, color: '#4ea8de' },
  { id: 'bone', name: 'Косточка', emoji: '🦴', price: 20, hungerRestore: 38, moodBonus: 8, color: '#f8edeb' },
  { id: 'seeds', name: 'Зёрнышки', emoji: '🌻', price: 20, hungerRestore: 36, moodBonus: 8, color: '#ffbe0b' },
  { id: 'cupcake', name: 'Праздничный кекс', emoji: '🧁', price: 35, hungerRestore: 52, moodBonus: 18, color: '#ff85a1' },
];

export const TOYS_CATALOG: ToyItem[] = [
  { id: 'ball', name: 'Полосатый мячик', emoji: '⚽', price: 40, moodRestore: 24, energyCost: 6, color: '#ff595e' },
  { id: 'yarn', name: 'Клубок ниток', emoji: '🧶', price: 45, moodRestore: 26, energyCost: 6, color: '#ff85a1' },
  { id: 'duck', name: 'Резиновая уточка', emoji: '🦆', price: 50, moodRestore: 28, energyCost: 5, color: '#ffca3a' },
  { id: 'bell', name: 'Звенящий колокольчик', emoji: '🔔', price: 60, moodRestore: 32, energyCost: 6, color: '#ffd166' },
  { id: 'wand', name: 'Вертушка-дразнилка', emoji: '🪄', price: 75, moodRestore: 38, energyCost: 8, color: '#9b5de5' },
];

export const ACCESSORIES_CATALOG: AccessoryItem[] = [
  { id: 'bow', name: 'Красный бантик', emoji: '🎀', price: 50, slot: 'head', color: '#ff4d6d' },
  { id: 'glasses', name: 'Крутые очки', emoji: '🕶️', price: 70, slot: 'eyes', color: '#2b2d42' },
  { id: 'scarf', name: 'Уютный шарфик', emoji: '🧣', price: 80, slot: 'neck', color: '#ff9f1c' },
  { id: 'cap', name: 'Яркая кепка', emoji: '🧢', price: 90, slot: 'head', color: '#3a86ff' },
  { id: 'crown', name: 'Корона', emoji: '👑', price: 150, slot: 'head', color: '#ffd166' },
];

export const DEFAULT_WALLPAPER: SurfaceItem = {
  id: 'wp_cream',
  name: 'Тёплый крем',
  emoji: '🎨',
  price: 0,
  color: '#fff3e2',
  secondaryColor: '#ffe3bf',
  pattern: 'solid',
};

export const WALLPAPERS_CATALOG: SurfaceItem[] = [
  { id: 'wp_peach', name: 'Солнечный персик', emoji: '🍑', price: 60, color: '#ffd8be', secondaryColor: '#ffeedd', pattern: 'solid' },
  { id: 'wp_mint', name: 'Нежная мята', emoji: '🌿', price: 60, color: '#d8f3dc', secondaryColor: '#b7e4c7', pattern: 'solid' },
  { id: 'wp_stars', name: 'Звёздное небо', emoji: '✨', price: 90, color: '#cde7ff', secondaryColor: '#ffd166', pattern: 'stars' },
  { id: 'wp_clouds', name: 'Облачка', emoji: '☁️', price: 90, color: '#cfe8ff', secondaryColor: '#ffffff', pattern: 'clouds' },
  { id: 'wp_dots', name: 'Весёлый горошек', emoji: '🟣', price: 110, color: '#ffe5ec', secondaryColor: '#ff8fab', pattern: 'dots' },
];

export const ALL_WALLPAPERS: SurfaceItem[] = [DEFAULT_WALLPAPER, ...WALLPAPERS_CATALOG];

export const DEFAULT_FLOOR: SurfaceItem = {
  id: 'fl_wood',
  name: 'Светлое дерево',
  emoji: '🟫',
  price: 0,
  color: '#e6be9a',
  secondaryColor: '#d4a373',
  pattern: 'planks',
};

export const FLOORS_CATALOG: SurfaceItem[] = [
  { id: 'fl_oak', name: 'Светлый паркет', emoji: '🏠', price: 60, color: '#f3d5b5', secondaryColor: '#e7bc91', pattern: 'planks' },
  { id: 'fl_carpet', name: 'Мягкий ковёр', emoji: '🧶', price: 80, color: '#f2c6de', secondaryColor: '#e2a9c8', pattern: 'carpet' },
  { id: 'fl_tiles', name: 'Морская плитка', emoji: '🌊', price: 100, color: '#bee9e8', secondaryColor: '#8ecae6', pattern: 'tiles' },
];

export const ALL_FLOORS: SurfaceItem[] = [DEFAULT_FLOOR, ...FLOORS_CATALOG];

export const FURNITURE_CATALOG: FurnitureItem[] = [
  { id: 'plant_pot', name: 'Цветок в горшке', emoji: '🌷', price: 45, placementType: 'floor', color: '#52b788' },
  { id: 'painting_paws', name: 'Картина с лапками', emoji: '🖼️', price: 55, placementType: 'wall', color: '#ff9f1c' },
  { id: 'plush_bear', name: 'Плюшевый мишка', emoji: '🧸', price: 70, placementType: 'floor', color: '#c68b59' },
  { id: 'pouf', name: 'Мягкий пуфик', emoji: '🪑', price: 80, placementType: 'floor', color: '#ff85a1' },
  { id: 'star_lamp', name: 'Торшер-звезда', emoji: '🌟', price: 90, placementType: 'floor', color: '#ffd166' },
  { id: 'bookshelf', name: 'Книжная полочка', emoji: '📚', price: 110, placementType: 'floor', color: '#8d5b4c' },
  { id: 'aquarium', name: 'Аквариум с рыбкой', emoji: '🐠', price: 140, placementType: 'floor', color: '#4cc9f0' },
  { id: 'playhouse', name: 'Игровой домик', emoji: '🏰', price: 160, placementType: 'floor', color: '#9b5de5' },
];
