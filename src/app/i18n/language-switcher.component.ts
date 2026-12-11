import { Component } from '@angular/core';
import { TranslatePipe } from './translate.pipe';
import { LocaleService } from './locale.service';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [TranslatePipe],
  template: `<label for="portfolio-language">{{ 'Idioma' | translate }}</label>
    <select id="portfolio-language" #language [value]="locales.locale()"
      (change)="locales.setLocale(language.value)">
      <option value="en">English</option>
      <option value="es">Español</option>
    </select>`,
  styleUrl: './language-switcher.component.scss'
})
export class LanguageSwitcherComponent {
  constructor(readonly locales: LocaleService) {}
}
