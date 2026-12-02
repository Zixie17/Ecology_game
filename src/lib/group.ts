const LATIN_TO_CYRILLIC: Record<string, string> = {
  A: 'А',
  B: 'В',
  C: 'С',
  E: 'Е',
  H: 'Н',
  I: 'И',
  K: 'К',
  M: 'М',
  O: 'О',
  P: 'П',
  T: 'Т',
  X: 'Х',
  Y: 'У',
};

/**
 * Нормализует название учебной группы для командного зачёта:
 * - обрезает пробелы по краям
 * - переводит в верхний регистр
 * - заменяет пробелы и любые варианты тире/дефисов на единый `-`
 * - заменяет визуально похожие латинские буквы на кириллические
 *
 * Пример: "ис 21", "ИС-21" и "IC–21" -> "ИС-21"
 */
export function normalizeGroup(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const unifiedDashes = trimmed
    .toUpperCase()
    .replace(/[\s\u2010\u2011\u2012\u2013\u2014\u2015\u2212_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  let mapped = '';
  for (const ch of unifiedDashes) {
    mapped += LATIN_TO_CYRILLIC[ch] ?? ch;
  }
  return mapped;
}
