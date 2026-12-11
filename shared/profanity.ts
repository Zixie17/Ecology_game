import { UI_LIMITS } from './constants.js';
import { normalizeGroup } from './group.js';

/**
 * Список корней/шаблонов нецензурной лексики и грубых оскорблений (RU + EN).
 * Проверяется по нормализованному представлению с защитой от подмен и разделителей.
 */
const RU_BAD_ROOTS = [
  'хуй',
  'хуе',
  'хуя',
  'хуи',
  'пизд',
  'пизда',
  'ебат',
  'ебан',
  'ебл',
  'ебу',
  'ебн',
  'ебт',
  'ёб',
  'бляд',
  'блят',
  'бля',
  'сук',
  'сучк',
  'мудак',
  'мудил',
  'мудо',
  'гандон',
  'гондон',
  'пидор',
  'пидар',
  'педик',
  'хер',
  'залуп',
  'дроч',
  'шлюх',
  'мраз',
  'уеб',
  'уёб',
  'долбоеб',
  'долбоёб',
  'тварь',
  'сволоч',
  'чмо',
  'жоп',
  'сран',
  'срат',
  'говн',
  'дерьм',
];

const EN_BAD_WORDS = [
  'fuck',
  'fuk',
  'fck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'cock',
  'pussy',
  'cunt',
  'whore',
  'slut',
  'nigger',
  'nigga',
  'faggot',
  'retard',
  'motherfucker',
  'bullshit',
  'wanker',
];

const CHAR_TO_CYRILLIC: Record<string, string> = {
  a: 'а',
  '@': 'а',
  '4': 'ч',
  b: 'б',
  '6': 'б',
  v: 'в',
  g: 'г',
  d: 'д',
  e: 'е',
  '3': 'з',
  z: 'з',
  i: 'и',
  '1': 'и',
  '!': 'и',
  j: 'й',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  h: 'н',
  o: 'о',
  '0': 'о',
  p: 'р',
  r: 'р',
  c: 'с',
  s: 'с',
  $: 'с',
  t: 'т',
  y: 'у',
  u: 'у',
  f: 'ф',
  x: 'х',
  w: 'ш',
  q: 'к',
};

const CHAR_TO_LATIN: Record<string, string> = {
  а: 'a',
  '@': 'a',
  '4': 'a',
  в: 'b',
  '8': 'b',
  с: 'c',
  д: 'd',
  е: 'e',
  ё: 'e',
  '3': 'e',
  ф: 'f',
  г: 'g',
  н: 'h',
  и: 'i',
  й: 'i',
  '1': 'i',
  '!': 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  о: 'o',
  '0': 'o',
  п: 'p',
  р: 'p',
  т: 't',
  у: 'y',
  х: 'x',
  з: 'z',
  $: 's',
  '5': 's',
};

function collapseRepeats(text: string): string {
  return text.replace(/(.)\1+/g, '$1');
}

function normalizeForCheck(input: string, map: Record<string, string>): string {
  const lower = input.toLowerCase().replace(/ё/g, 'е');
  let mapped = '';
  for (const ch of lower) {
    if (/[\p{L}\p{N}@$!]/u.test(ch)) {
      mapped += map[ch] ?? ch;
    }
  }
  return collapseRepeats(mapped);
}

/**
 * Транслитерированная проверка для смешанных обходов вида "xuy", "hui", "pizda", "blya", "ebat".
 */
function transliterateRuApprox(input: string): string {
  const lower = input.toLowerCase().replace(/[^a-zа-яё0-9@$!]/g, '');
  const replaced = lower
    .replace(/shch|sch/g, 'щ')
    .replace(/sh/g, 'ш')
    .replace(/ch/g, 'ч')
    .replace(/zh/g, 'ж')
    .replace(/ya/g, 'я')
    .replace(/yu/g, 'ю')
    .replace(/yo/g, 'е')
    .replace(/kh/g, 'х')
    .replace(/ts/g, 'ц');

  let out = '';
  for (const ch of replaced) {
    const phonetic: Record<string, string> = {
      a: 'а',
      b: 'б',
      c: 'с',
      d: 'д',
      e: 'е',
      f: 'ф',
      g: 'г',
      h: 'х',
      i: 'и',
      j: 'й',
      k: 'к',
      l: 'л',
      m: 'м',
      n: 'н',
      o: 'о',
      p: 'п',
      q: 'к',
      r: 'р',
      s: 'с',
      t: 'т',
      u: 'у',
      v: 'в',
      w: 'в',
      x: 'х',
      y: 'у',
      z: 'з',
      '0': 'о',
      '3': 'з',
      '1': 'и',
      '6': 'б',
      '@': 'а',
      $: 'с',
    };
    out += phonetic[ch] ?? ch;
  }
  return collapseRepeats(out);
}

export function containsProfanity(raw: string): boolean {
  const normalizedRu = normalizeForCheck(raw, CHAR_TO_CYRILLIC);
  const normalizedRuPhonetic = transliterateRuApprox(raw);
  const normalizedEn = normalizeForCheck(raw, CHAR_TO_LATIN);

  const ruCollapsedRoots = RU_BAD_ROOTS.map((r) => collapseRepeats(r.replace(/ё/g, 'е')));
  for (const root of ruCollapsedRoots) {
    if (normalizedRu.includes(root) || normalizedRuPhonetic.includes(root)) {
      return true;
    }
  }

  const enCollapsed = EN_BAD_WORDS.map(collapseRepeats);
  for (const word of enCollapsed) {
    if (normalizedEn.includes(word)) {
      return true;
    }
  }

  return false;
}

export interface NicknameValidationResult {
  valid: boolean;
  trimmed: string;
  error: string;
}

export function validateNickname(raw: string): NicknameValidationResult {
  const trimmed = raw.trim();

  if (!trimmed) {
    return {
      valid: false,
      trimmed,
      error: 'Введи имя, чтобы мы могли сохранить твой результат.',
    };
  }

  if (trimmed.length < UI_LIMITS.nicknameMinLen) {
    return {
      valid: false,
      trimmed,
      error: `Имя должно быть не короче ${UI_LIMITS.nicknameMinLen} символов.`,
    };
  }

  if (trimmed.length > UI_LIMITS.nicknameMaxLen) {
    return {
      valid: false,
      trimmed,
      error: `Имя не должно превышать ${UI_LIMITS.nicknameMaxLen} символов.`,
    };
  }

  const letters = trimmed.match(/\p{L}/gu) ?? [];
  if (letters.length < 2) {
    return {
      valid: false,
      trimmed,
      error: 'Используй хотя бы две буквы — никнейм только из цифр или символов не подойдёт.',
    };
  }

  if (containsProfanity(trimmed)) {
    return {
      valid: false,
      trimmed,
      error: 'Пожалуйста, выбери более дружелюбное имя для общего рейтинга.',
    };
  }

  return { valid: true, trimmed, error: '' };
}

export interface GroupValidationResult {
  valid: boolean;
  normalized: string;
  error: string;
}

export function validateGroup(raw: string): GroupValidationResult {
  const clean = raw.replace(/[\u0000-\u001f<>]/g, '').trim();
  if (!clean) {
    return {
      valid: false,
      normalized: '',
      error: 'Укажи учебную группу для командного зачёта.',
    };
  }

  const normalized = normalizeGroup(clean);
  if (normalized.length < UI_LIMITS.groupMinLen) {
    return {
      valid: false,
      normalized,
      error: `Название группы должно быть не короче ${UI_LIMITS.groupMinLen} символов.`,
    };
  }

  if (normalized.length > UI_LIMITS.groupMaxLen) {
    return {
      valid: false,
      normalized,
      error: `Название группы не должно превышать ${UI_LIMITS.groupMaxLen} символов.`,
    };
  }

  if (containsProfanity(clean) || containsProfanity(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Пожалуйста, введи корректное название группы.',
    };
  }

  return { valid: true, normalized, error: '' };
}
