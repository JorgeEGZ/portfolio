import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RevealDirective } from './directives/reveal.directive';
import { TranslatePipe } from './i18n/translate.pipe';
import { LocaleService } from './i18n/locale.service';

describe('Engineering workspace module wiring',()=>{
  it('keeps all eight direct main sections in visual reading order with distinct reveal variants',()=>{
    TestBed.configureTestingModule({declarations:[AppComponent,RevealDirective],imports:[TranslatePipe],schemas:[NO_ERRORS_SCHEMA]});
    TestBed.inject(LocaleService).setLocale('es');
    const fixture=TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const sections=Array.from(fixture.nativeElement.querySelectorAll('main > section')) as HTMLElement[];
    expect(sections.map(section=>section.id)).toEqual(['hero', 'about', 'experience', 'projects', 'education', 'skills', 'capabilities', 'contact']);
    expect(new Set(sections.map(section=>section.id)).size).toBe(8);
    expect(sections[0].classList.contains('reveal')).toBeFalse();
    for(const [id,variant] of Object.entries({about:'left',experience:'right',skills:'up',education:'left',contact:'fade'})){
      const section=sections.find(candidate=>candidate.id===id);
      expect(section?.classList.contains('reveal-'+variant)).toBeTrue();
    }
    const context=fixture.nativeElement.querySelector('.context-bar') as HTMLElement;
    expect(context.textContent).toContain('~/portfolio/overview');
    expect(context.textContent).toContain('Disponible para oportunidades profesionales');
    fixture.destroy();
  });
});
