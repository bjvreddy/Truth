import { LocalizedString } from './types';

export type Language = 'en' | 'te' | 'hi';

export function getLocalizedValue(
  obj: LocalizedString | string | undefined,
  lang: Language = 'en'
): string {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;

  return obj[lang] || obj.en || Object.values(obj)[0] || '';
}

export function formatDate(dateString: string, lang: Language = 'en'): string {
  const date = new Date(dateString);
  const locale = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-US';

  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatPrice(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
