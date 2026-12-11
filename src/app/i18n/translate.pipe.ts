import { Pipe, PipeTransform } from '@angular/core';
import { LocaleService } from './locale.service';

@Pipe({ name: 'translate', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  constructor(private readonly locales: LocaleService) {}

  transform(source: string | null | undefined, params?: Readonly<Record<string, string | number>>): string {
    return this.locales.translate(source, params);
  }
}
