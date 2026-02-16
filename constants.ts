

export interface CategoryNode {
  name: string;
  subcategories?: CategoryNode[];
}

export const KAZAKHSTAN_CITIES = [
  "Алматы",
  "Астана",
  "Шымкент",
  "Актау",
  "Актобе",
  "Атырау",
  "Жезказган",
  "Караганда",
  "Кокшетау",
  "Конаев",
  "Костанай",
  "Кызылорда",
  "Павлодар",
  "Петропавловск",
  "Семей",
  "Талдыкорган",
  "Тараз",
  "Туркестан",
  "Уральск",
  "Усть-Каменогорск"
];

export const CATEGORY_TREE: CategoryNode[] = [
  {
    name: 'Сыпучие материалы',
    subcategories: [
      {
        name: 'Песок',
        subcategories: [
          { name: 'Строительный' },
          { name: 'Намывной' },
          { name: 'Сеяный' },
          { name: 'Карьерный' }
        ]
      },
      {
        name: 'Щебень',
        subcategories: [
          { name: 'Гранитный' },
          { name: 'Гравийный' },
          { name: 'Известняковый' },
          { name: 'Вторичный' }
        ]
      },
      { name: 'Гравий' },
      { name: 'ПГС и ЩПС' },
      { name: 'Керамзит' },
      { name: 'Асфальтовая крошка и отсевы' },
      { name: 'Грунт и чернозём' },
      { name: 'Соль техническая' },
      { name: 'Цемент и сухие смеси' },
      { name: 'Удобрения и мелиоранты' }
    ]
  },
  {
    name: 'Блоки/Плиты',
    subcategories: [
      {
        name: 'Газобетонные блоки',
        subcategories: [
          { name: 'Стеновые блоки' },
          { name: 'Перегородочные блоки' },
          { name: 'U-блоки' },
          { name: 'Клей для газобетона' }
        ]
      },
      {
        name: 'Пеноблоки',
        subcategories: [
          { name: 'Стеновые' },
          { name: 'Перегородочные' }
        ]
      },
      {
        name: 'Керамзитобетонные блоки',
        subcategories: [
          { name: 'Полнотелые' },
          { name: 'Пустотелые' },
          { name: 'Перегородочные' },
          { name: 'Теплоизоляционные' }
        ]
      },
      {
        name: 'Блоки ФБС',
        subcategories: [
          { name: 'ФБС стандартные' },
          { name: 'ФБС узкие' },
          { name: 'Блоки-подушки ФЛ' }
        ]
      },
      {
        name: 'Шлакоблоки',
        subcategories: [
          { name: 'Полнотелые' },
          { name: 'Пустотелые' }
        ]
      },
      {
        name: 'Керамические блоки',
        subcategories: [
          { name: 'Крупноформатные (Porotherm и др.)' },
          { name: 'Стандартные (2.1 NF - 14.3 NF)' },
          { name: 'Доборные элементы' }
        ]
      },
      {
        name: 'Перекрытия и плиты',
        subcategories: [
          { name: 'Плиты перекрытия ПК и ПБ' },
          { name: 'Плиты ПНО' },
          { name: 'Дорожные плиты' },
          { name: 'Аэродромные плиты' },
          { name: 'Плиты для каналов' }
        ]
      },
      {
        name: 'Силикатные блоки и кирпич',
        subcategories: [
          { name: 'Силикатный кирпич' },
          { name: 'Силикатные блоки' }
        ]
      },
      { name: 'Арболитовые блоки' },
      {
        name: 'Пазогребневые плиты (ПГП)',
        subcategories: [
          { name: 'Влагостойкие' },
          { name: 'Обычные' }
        ]
      }
    ]
  },
  {
    name: 'Металл',
    subcategories: [
      {
        name: 'Арматура',
        subcategories: [
          { name: 'Арматура рифлёная А500С/А3' },
          { name: 'Арматура гладкая А1/А240' },
          { name: 'Арматура композитная' },
          { name: 'Катанка' }
        ]
      },
      {
        name: 'Балка (двутавр)',
        subcategories: [
          { name: 'Балка горячекатаная' },
          { name: 'Балка сварная' },
          { name: 'Балка Б/У' }
        ]
      },
      {
        name: 'Швеллер',
        subcategories: [
          { name: 'Швеллер гнутый' },
          { name: 'Швеллер горячекатаный' }
        ]
      },
      {
        name: 'Уголок стальной',
        subcategories: [
          { name: 'Уголок равнополочный' },
          { name: 'Уголок неравнополочный' }
        ]
      },
      {
        name: 'Листовой прокат',
        subcategories: [
          { name: 'Лист горячекатаный' },
          { name: 'Лист холоднокатаный' },
          { name: 'Оцинкованный лист' },
          { name: 'Просечно-вытяжной лист (ПВЛ)' },
          { name: 'Рифлёный лист' },
          { name: 'Профнастил' }
        ]
      },
      {
        name: 'Трубы стальные',
        subcategories: [
          { name: 'Труба электросварная' },
          { name: 'Труба профильная' },
          { name: 'Труба водогазопроводная' },
          { name: 'Труба бесшовная' },
          { name: 'Труба оцинкованная' }
        ]
      },
      {
        name: 'Круг и квадрат',
        subcategories: [
          { name: 'Круг стальной' },
          { name: 'Квадрат стальной' }
        ]
      },
      { name: 'Полоса и лента' },
      {
        name: 'Сетка',
        subcategories: [
          { name: 'Сетка кладочная' },
          { name: 'Сетка рабица' },
          { name: 'Сетка сварная дорожная' },
          { name: 'Арматурные каркасы' }
        ]
      },
      {
        name: 'Проволока',
        subcategories: [
          { name: 'Проволока вязальная' },
          { name: 'Проволока ВР-1' },
          { name: 'Проволока колючая' }
        ]
      },
      {
        name: 'Нержавеющий прокат',
        subcategories: [
          { name: 'Лист нержавеющий' },
          { name: 'Труба нержавеющая' },
          { name: 'Сортовой прокат нерж.' }
        ]
      },
      { name: 'Металлопрокат Б/У' }
    ]
  },
  { name: 'Пиломатериал' },
  { name: 'Кабеля' },
  { name: 'Отделочные материалы' },
  { name: 'Электрооборудование' },
  { name: 'Сантехника' }
];

// Helper to flatten tree for select inputs
export const getFlatCategoryList = () => {
  const list: string[] = [];
  
  const traverse = (nodes: CategoryNode[], prefix = '') => {
    nodes.forEach(node => {
      const currentName = prefix ? `${prefix} > ${node.name}` : node.name;
      // If it's a leaf node (no subcategories) or we want to allow selecting parents
      list.push(currentName);
      
      if (node.subcategories) {
        traverse(node.subcategories, currentName);
      }
    });
  };
  
  traverse(CATEGORY_TREE);
  return list;
};

// Helper to check if a product category belongs to a selected category (handling hierarchy)
export const isCategoryMatch = (productCategory: string, selectedCategory: string) => {
  if (selectedCategory === 'Все категории') return true;
  if (productCategory === selectedCategory) return true;
  return productCategory.startsWith(selectedCategory + ' > ');
};