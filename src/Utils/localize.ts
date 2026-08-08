export interface ILocalizedName {
  ar_name?: string;
  en_name?: string;
  fr_name?: string;
  de_name?: string;
}

const EN_TO_AR_DIGITS: Record<string, string> = {
  '0': '٠',
  '1': '١',
  '2': '٢',
  '3': '٣',
  '4': '٤',
  '5': '٥',
  '6': '٦',
  '7': '٧',
  '8': '٨',
  '9': '٩',
};

export const getName = (obj?: ILocalizedName | null, lang?: string): string => {
  if (!obj) return '';
  const localized = (obj as Record<string, string | undefined>)[`${lang}_name`];
  return localized || obj.en_name || obj.ar_name || '';
};

export const toArabicNumbers = (input?: string | number | null): string => {
  if (input === undefined || input === null) return '';
  return input.toString().replace(/[0-9]/g, (d) => EN_TO_AR_DIGITS[d]);
};

export const localizeNumbers = (input?: string | number | null, lang?: string): string => {
  if (input === undefined || input === null) return '';
  return lang === 'ar' ? toArabicNumbers(input) : input.toString();
};
