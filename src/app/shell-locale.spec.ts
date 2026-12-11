import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { LocaleService } from './i18n/locale.service';

describe('public shell locale', () => {
  it('starts in English and changes the same page, rail, menu and metadata through its one native selector', () => {
    TestBed.configureTestingModule({ imports: [AppModule] });
    const locale = TestBed.inject(LocaleService);
    expect(locale.locale()).toBe('en');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const select = root.querySelector<HTMLSelectElement>('#portfolio-language')!;
    expect(root.querySelectorAll('app-language-switcher').length).toBe(1);
    expect(select.value).toBe('en');
    expect(root.querySelector('.skip-link')?.textContent).toContain('Skip to content');
    expect(root.querySelector('.rail-end')?.textContent).toContain('Building solutions with technology.');
    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('en_US');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('Professional portfolio');
    const toggle = root.querySelector<HTMLButtonElement>('#menu-toggle')!;
    toggle.click(); fixture.detectChanges();
    // Keep the public Angular navigation event without following Karma's base href.
    fixture.debugElement.query(By.css('.rail-nav a[href="#contact"]')).triggerEventHandler('click', {});
    fixture.detectChanges();
    expect(root.querySelectorAll('main > section').length).toBe(8);
    select.value = 'es'; select.dispatchEvent(new Event('change', { bubbles: true })); fixture.detectChanges();
    expect(root.querySelector('.skip-link')?.textContent).toContain('Saltar al contenido');
    expect(root.querySelector('.rail-end')?.textContent).toContain('Construyendo soluciones con tecnología.');
    expect(root.querySelector('.rail-nav a[href="#hero"]')?.textContent).toContain('Inicio');
    expect(document.documentElement.lang).toBe('es');
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('es_CO');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toContain('Portafolio profesional');
    select.value = 'en'; select.dispatchEvent(new Event('change', { bubbles: true })); fixture.detectChanges();
    expect(root.querySelector('.rail-nav a[href="#hero"]')?.textContent).toContain('Home');
    expect(document.documentElement.lang).toBe('en');
    fixture.destroy();
  });
});
