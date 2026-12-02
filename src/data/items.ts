export type WasteCategory =
  | 'plastic'
  | 'paper'
  | 'glass'
  | 'metal'
  | 'organic'
  | 'hazardous';

export interface WasteBinMeta {
  id: WasteCategory;
  keyNumber: number;
  label: string;
  shortLabel: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  fillColor: string;
}

export interface WasteItem {
  id: string;
  name: string;
  category: WasteCategory;
  hint: string;
}

export const WASTE_BINS: WasteBinMeta[] = [
  {
    id: 'plastic',
    keyNumber: 1,
    label: 'Пластик',
    shortLabel: 'Пластик',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-900',
    fillColor: '#0284c7',
  },
  {
    id: 'paper',
    keyNumber: 2,
    label: 'Бумага',
    shortLabel: 'Бумага',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-900',
    fillColor: '#d97706',
  },
  {
    id: 'glass',
    keyNumber: 3,
    label: 'Стекло',
    shortLabel: 'Стекло',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-900',
    fillColor: '#059669',
  },
  {
    id: 'metal',
    keyNumber: 4,
    label: 'Металл',
    shortLabel: 'Металл',
    accentBg: 'bg-slate-100',
    accentBorder: 'border-slate-300',
    accentText: 'text-slate-900',
    fillColor: '#475569',
  },
  {
    id: 'organic',
    keyNumber: 5,
    label: 'Органика',
    shortLabel: 'Органика',
    accentBg: 'bg-lime-50',
    accentBorder: 'border-lime-300',
    accentText: 'text-lime-900',
    fillColor: '#65a30d',
  },
  {
    id: 'hazardous',
    keyNumber: 6,
    label: 'Опасные отходы',
    shortLabel: 'Опасные',
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-900',
    fillColor: '#e11d48',
  },
];

export const WASTE_BIN_MAP: Record<WasteCategory, WasteBinMeta> = WASTE_BINS.reduce(
  (acc, bin) => {
    acc[bin.id] = bin;
    return acc;
  },
  {} as Record<WasteCategory, WasteBinMeta>,
);

/**
 * 36 однозначных предметов для сортировки (минимум 5 на каждый бак).
 * Спорные объекты (жирная пицца-коробка, пакеты, чеки, лампы накаливания и т.п.) исключены.
 */
export const WASTE_ITEMS: WasteItem[] = [
  // Пластик (7)
  {
    id: 'pet-bottle',
    name: 'ПЭТ-бутылка',
    category: 'plastic',
    hint: 'ПЭТ-бутылка: это Пластик',
  },
  {
    id: 'shampoo-bottle',
    name: 'Флакон от шампуня',
    category: 'plastic',
    hint: 'Флакон от шампуня: это Пластик',
  },
  {
    id: 'food-container',
    name: 'Пищевой контейнер',
    category: 'plastic',
    hint: 'Пищевой контейнер: это Пластик',
  },
  {
    id: 'plastic-cup',
    name: 'Пластиковый стаканчик',
    category: 'plastic',
    hint: 'Пластиковый стаканчик: это Пластик',
  },
  {
    id: 'plastic-canister',
    name: 'Пластиковая канистра',
    category: 'plastic',
    hint: 'Пластиковая канистра: это Пластик',
  },
  {
    id: 'bottle-cap',
    name: 'Крышка от бутылки',
    category: 'plastic',
    hint: 'Крышка от бутылки: это Пластик',
  },
  {
    id: 'plastic-tray',
    name: 'Пластиковый лоток',
    category: 'plastic',
    hint: 'Пластиковый лоток: это Пластик',
  },

  // Бумага (7)
  {
    id: 'newspaper',
    name: 'Газета',
    category: 'paper',
    hint: 'Газета: это Бумага',
  },
  {
    id: 'notebook',
    name: 'Тетрадь',
    category: 'paper',
    hint: 'Тетрадь: это Бумага',
  },
  {
    id: 'magazine',
    name: 'Журнал',
    category: 'paper',
    hint: 'Журнал: это Бумага',
  },
  {
    id: 'clean-cardboard',
    name: 'Чистая картонная коробка',
    category: 'paper',
    hint: 'Чистая картонная коробка: это Бумага',
  },
  {
    id: 'paper-bag',
    name: 'Бумажный пакет',
    category: 'paper',
    hint: 'Бумажный пакет: это Бумага',
  },
  {
    id: 'egg-carton',
    name: 'Картонная упаковка от яиц',
    category: 'paper',
    hint: 'Картонная упаковка от яиц: это Бумага',
  },
  {
    id: 'office-sheet',
    name: 'Офисный лист',
    category: 'paper',
    hint: 'Офисный лист: это Бумага',
  },

  // Стекло (5)
  {
    id: 'glass-jar',
    name: 'Стеклянная банка',
    category: 'glass',
    hint: 'Стеклянная банка: это Стекло',
  },
  {
    id: 'glass-bottle',
    name: 'Стеклянная бутылка',
    category: 'glass',
    hint: 'Стеклянная бутылка: это Стекло',
  },
  {
    id: 'glass-vial',
    name: 'Стеклянный флакон',
    category: 'glass',
    hint: 'Стеклянный флакон: это Стекло',
  },
  {
    id: 'glass-carafe',
    name: 'Стеклянный графин',
    category: 'glass',
    hint: 'Стеклянный графин: это Стекло',
  },
  {
    id: 'glass-juice-bottle',
    name: 'Стеклянная бутылочка',
    category: 'glass',
    hint: 'Стеклянная бутылочка: это Стекло',
  },

  // Металл (5)
  {
    id: 'aluminum-can',
    name: 'Алюминиевая банка',
    category: 'metal',
    hint: 'Алюминиевая банка: это Металл',
  },
  {
    id: 'tin-can',
    name: 'Консервная банка',
    category: 'metal',
    hint: 'Консервная банка: это Металл',
  },
  {
    id: 'metal-lid',
    name: 'Металлическая крышка',
    category: 'metal',
    hint: 'Металлическая крышка: это Металл',
  },
  {
    id: 'clean-foil',
    name: 'Чистая фольга',
    category: 'metal',
    hint: 'Чистая фольга: это Металл',
  },
  {
    id: 'tin-box',
    name: 'Жестяная коробка',
    category: 'metal',
    hint: 'Жестяная коробка: это Металл',
  },

  // Органика (7)
  {
    id: 'banana-peel',
    name: 'Банановая кожура',
    category: 'organic',
    hint: 'Банановая кожура: это Органика',
  },
  {
    id: 'apple-core',
    name: 'Яблочный огрызок',
    category: 'organic',
    hint: 'Яблочный огрызок: это Органика',
  },
  {
    id: 'eggshell',
    name: 'Яичная скорлупа',
    category: 'organic',
    hint: 'Яичная скорлупа: это Органика',
  },
  {
    id: 'veggie-peels',
    name: 'Очистки овощей',
    category: 'organic',
    hint: 'Очистки овощей: это Органика',
  },
  {
    id: 'bread-crust',
    name: 'Корка хлеба',
    category: 'organic',
    hint: 'Корка хлеба: это Органика',
  },
  {
    id: 'leaves',
    name: 'Опавшие листья',
    category: 'organic',
    hint: 'Опавшие листья: это Органика',
  },
  {
    id: 'orange-peel',
    name: 'Кожура апельсина',
    category: 'organic',
    hint: 'Кожура апельсина: это Органика',
  },

  // Опасные отходы (5, доступны с 4-го уровня)
  {
    id: 'battery',
    name: 'Батарейка',
    category: 'hazardous',
    hint: 'Батарейка: это Опасные отходы',
  },
  {
    id: 'cfl-lamp',
    name: 'Энергосберегающая лампа',
    category: 'hazardous',
    hint: 'Энергосберегающая лампа: это Опасные отходы',
  },
  {
    id: 'mercury-thermometer',
    name: 'Ртутный градусник',
    category: 'hazardous',
    hint: 'Ртутный градусник: это Опасные отходы',
  },
  {
    id: 'aerosol-can',
    name: 'Баллончик из-под аэрозоля',
    category: 'hazardous',
    hint: 'Баллончик из-под аэрозоля: это Опасные отходы',
  },
  {
    id: 'li-ion-battery',
    name: 'Аккумулятор от телефона',
    category: 'hazardous',
    hint: 'Аккумулятор от телефона: это Опасные отходы',
  },
];

export function pickRandomWasteItem(
  includeHazardous: boolean,
  lastItemId?: string | null,
): WasteItem {
  const pool = WASTE_ITEMS.filter(
    (item) => (includeHazardous || item.category !== 'hazardous') && item.id !== lastItemId,
  );
  const source = pool.length > 0 ? pool : WASTE_ITEMS;
  return source[Math.floor(Math.random() * source.length)];
}
