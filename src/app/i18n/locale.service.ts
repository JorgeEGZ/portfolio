import { Injectable, signal } from '@angular/core';
import { ENGLISH_TRANSLATIONS } from './english';

export type Locale = 'en' | 'es';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly currentLocale = signal<Locale>('en');
  readonly locale = this.currentLocale.asReadonly();

  setLocale(value: string): void {
    if (value === 'en' || value === 'es') this.currentLocale.set(value);
  }

  translate(source: string | null | undefined, params?: Readonly<Record<string, string | number>>): string {
    if (source == null) return '';
    const text = this.locale() === 'en' && Object.prototype.hasOwnProperty.call(ENGLISH_TRANSLATIONS, source)
      ? ENGLISH_TRANSLATIONS[source] : source;
    if (!params) return text;
    return text.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (token, name: string) =>
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : token);
  }
}
