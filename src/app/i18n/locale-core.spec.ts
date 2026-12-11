import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageSwitcherComponent } from './language-switcher.component';
import { LocaleService } from './locale.service';
import { TranslatePipe } from './translate.pipe';

@Component({
  standalone: true,
  imports: [LanguageSwitcherComponent, TranslatePipe],
  template: `<app-language-switcher />
    <p id="translated">{{ 'Construyendo soluciones con tecnología.' | translate }}</p>
    <p id="toggle">{{ 'Ver más' | translate }}</p>
    <p id="name">{{ 'SENA' | translate }}</p>
    <p id="unknown">{{ 'Proxmox PVE' | translate }}</p>
    <p id="parameter">{{ 'Hola {name}: {count} {missing}' | translate:params }}</p>`
})
class LocaleHostComponent {
  params = { name: '<img src=x onerror=alert(1)>', count: 0 };
}

describe('local presentation locale primitives', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LocaleHostComponent] }).compileComponents();
  });

  it('renders English by default and switches native EN → ES → EN without remounting', () => {
    const fixture = TestBed.createComponent(LocaleHostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const select = host.querySelector('select') as HTMLSelectElement;
    const label = host.querySelector('label')!;
    const sentence = host.querySelector('#translated')!;
    expect(select.id).toBe('portfolio-language');
    expect(label.htmlFor).toBe(select.id);
    expect(Array.from(select.options).map(option => [option.value, option.textContent])).toEqual([
      ['en', 'English'], ['es', 'Español']
    ]);
    expect(select.value).toBe('en');
    expect(label.textContent).toBe('Language');
    expect(sentence.textContent).toBe('Building solutions with technology.');
    expect(host.querySelector('#toggle')!.textContent).toBe('Show more');
    for (const [locale, caption, copy] of [
      ['es', 'Idioma', 'Construyendo soluciones con tecnología.'],
      ['en', 'Language', 'Building solutions with technology.']
    ]) {
      select.value = locale;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      fixture.detectChanges();
      expect(host.querySelector('select')).toBe(select);
      expect(select.value).toBe(locale);
      expect(label.textContent).toBe(caption);
      expect(sentence.textContent).toBe(copy);
      expect(host.querySelector('#toggle')!.textContent).toBe(locale === 'en' ? 'Show more' : 'Ver más');
    }
  });

  it('preserves canonical unknown/proper names and inserts parameters only as text', () => {
    const fixture = TestBed.createComponent(LocaleHostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('#name')!.textContent).toBe('SENA');
    expect(host.querySelector('#unknown')!.textContent).toBe('Proxmox PVE');
    const parameter = host.querySelector('#parameter')!;
    expect(parameter.textContent).toBe('Hola <img src=x onerror=alert(1)>: 0 {missing}');
    expect(parameter.querySelector('img')).toBeNull();
    const locales = TestBed.inject(LocaleService);
    expect(locales.translate(null)).toBe('');
    expect(locales.translate(undefined)).toBe('');
    expect(locales.translate('{constructor} {name}', { name: '$&{constructor}' })).toBe('{constructor} $&{constructor}');
    locales.setLocale('es');
    fixture.detectChanges();
    expect(parameter.textContent).toBe('Hola <img src=x onerror=alert(1)>: 0 {missing}');
    expect(host.querySelector('#name')!.textContent).toBe('SENA');
  });

  it('ignores invalid locale strings without changing rendered output or state', () => {
    const fixture = TestBed.createComponent(LocaleHostComponent);
    fixture.detectChanges();
    const locales = TestBed.inject(LocaleService);
    locales.setLocale('fr');
    fixture.detectChanges();
    expect(locales.locale()).toBe('en');
    expect((fixture.nativeElement as HTMLElement).querySelector('#translated')!.textContent).toBe('Building solutions with technology.');
    locales.setLocale('es');
    locales.setLocale('EN');
    fixture.detectChanges();
    expect(locales.locale()).toBe('es');
    expect((fixture.nativeElement as HTMLElement).querySelector('#translated')!.textContent).toBe('Construyendo soluciones con tecnología.');
  });
});
