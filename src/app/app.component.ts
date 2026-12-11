import { Component, effect } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { LocaleService } from './i18n/locale.service';

const DESCRIPTION = 'Portafolio profesional de Jorge Gallo, desarrollador Full Stack con experiencia en Angular, Python, APIs REST, Docker e infraestructura, interesado en arquitectura de software y automatización.';
const TITLE = 'Jorge Gallo | Full Stack Developer';

@Component({ selector: 'app-root', templateUrl: './app.component.html', styleUrls: ['./app.component.scss'] })
export class AppComponent {
    constructor(readonly locale: LocaleService, private readonly meta: Meta) {
        effect(() => {
            const language = this.locale.locale();
            document.documentElement.lang = language;
            document.title = this.locale.translate(TITLE);
            const description = this.locale.translate(DESCRIPTION);
            this.meta.updateTag({ name: 'description', content: description });
            this.meta.updateTag({ property: 'og:description', content: description });
            this.meta.updateTag({ name: 'twitter:description', content: description });
            this.meta.updateTag({ property: 'og:title', content: this.locale.translate(TITLE) });
            this.meta.updateTag({ name: 'twitter:title', content: this.locale.translate(TITLE) });
            this.meta.updateTag({ property: 'og:locale', content: language === 'en' ? 'en_US' : 'es_CO' });
        });
    }
    navigateToSection(section: string): void { document.getElementById(section)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
}
