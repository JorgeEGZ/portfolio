import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';

describe('English/Spanish portfolio and supplied CV downloads', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
  });
  function mount() {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('starts with the complete public page in English', () => {
    const fixture = mount();
    const host = fixture.nativeElement as HTMLElement;
    expect(document.documentElement.lang).toBe('en');
    for (const [id, heading] of [
      ['about', 'About me'], ['experience', 'Professional experience'],
      ['projects', 'Personal projects'], ['education', 'Education'],
      ['skills', 'Technical skills'], ['capabilities', 'Engineering capabilities'],
      ['contact', "Let's build something together"]
    ]) {
      expect(host.querySelector(`#${id} h2`)!.textContent).toContain(heading);
    }
    expect(host.querySelector('#education')!.textContent).toContain('2025');
    expect(host.querySelector('#education')!.textContent).toContain('SENA');
  });

  it('switches EN to ES and back using one native selector without clearing entered text or disclosures', async () => {
    const fixture = mount();
    // Let NgModel register its initial value before simulating real user input.
    await fixture.whenStable();
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const select = host.querySelector('app-language-switcher select') as HTMLSelectElement | null;
    expect(select).not.toBeNull();
    if (!select) return;
    expect(Array.from(select.options).map(option => option.value)).toEqual(['en', 'es']);
    expect(select.value).toBe('en');
    const name = host.querySelector('#name') as HTMLInputElement;
    name.value = 'Language switch test';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(name.value).toBe('Language switch test');
    const skills = host.querySelector('#skills details') as HTMLDetailsElement;
    skills.querySelector('summary')!.click();
    const contact = host.querySelector('.contact-composer') as HTMLDetailsElement;
    expect(contact.open).toBeFalse();
    contact.querySelector('summary')!.click();
    for (const locale of ['es', 'en']) {
      select.value = locale;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(document.documentElement.lang).toBe(locale);
      expect(host.querySelector('#about h2')!.textContent).toContain(locale === 'es' ? 'Sobre mí' : 'About me');
      expect(host.querySelector('#skills h2')!.textContent).toContain(locale === 'es' ? 'Habilidades técnicas' : 'Technical skills');
      expect((host.querySelector('#name') as HTMLInputElement).value).toBe('Language switch test');
      expect(skills.open).toBeTrue();
      expect(contact.open).toBeTrue();
      expect(host.querySelector('#education details')).toBeNull();
    }
  });

  it('offers the supplied English or Spanish PDF through an enabled native download link', () => {
    const fixture = mount();
    const host = fixture.nativeElement as HTMLElement;
    const cv = () => host.querySelector('#hero a[download]') as HTMLAnchorElement | null;
    expect(cv()).not.toBeNull();
    if (!cv()) return;
    expect(cv()!.getAttribute('href')).toBe('assets/cv/CV_EN.pdf');
    expect(cv()!.download).toBe('CV_EN.pdf');
    expect(cv()!.getAttribute('aria-disabled')).not.toBe('true');
    const select = host.querySelector('app-language-switcher select') as HTMLSelectElement;
    select.value = 'es';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(cv()!.getAttribute('href')).toBe('assets/cv/CV_ES.pdf');
    expect(cv()!.download).toBe('CV_ES.pdf');
  });

  it('renders a reference-style terminal callout with the original Spanish phrase and English equivalent', () => {
    const fixture = mount();
    const host = fixture.nativeElement as HTMLElement;
    const callout = host.querySelector('.rail-end')!;
    expect(callout.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(callout.textContent).toContain('Building solutions with technology.');
    const select = host.querySelector('app-language-switcher select') as HTMLSelectElement | null;
    expect(select).not.toBeNull();
    if (!select) return;
    select.value = 'es';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(callout.textContent).toContain('Construyendo soluciones con tecnología.');
  });
});
