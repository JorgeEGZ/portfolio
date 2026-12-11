import { Component } from '@angular/core';
import { PortfolioService } from '../../services/portfolio.service';
import { LocaleService } from '../../i18n/locale.service';
@Component({ selector: 'app-hero', templateUrl: './hero.component.html', styleUrls: ['./hero.component.scss'] })
export class HeroComponent {
  constructor(private portfolio: PortfolioService, private locales: LocaleService) { }
  get cvFilename(): string { return this.locales.locale() === 'en' ? 'CV_EN.pdf' : 'CV_ES.pdf'; }
  get cvHref(): string { return `assets/cv/${this.cvFilename}`; }
  get cvLanguage(): string { return this.locales.locale() === 'en' ? 'English' : 'español'; }
  readonly contact = this.portfolio.getContactInfo();
  readonly roles = ['Full Stack Developer.', 'Software Developer.', 'Infrastructure & Automation.', 'Systems Engineering Student.'];
  readonly profile = {
    role: 'Full Stack Developer',
    education: 'Estudiante de Ingeniería de Sistemas · Tecnologo en Analisis y Desarrollo de Software (2025)',
    focus: ['Desarrollo de software', 'Infraestructura', 'Automatización'],
    status: 'Disponible para oportunidades profesionales'
  };
}
