import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ContactComponent } from './components/contact/contact.component';
import { FooterComponent } from './components/footer/footer.component';
import { PortfolioService } from './services/portfolio.service';
import { LocaleService } from './i18n/locale.service';
import { TranslatePipe } from './i18n/translate.pipe';

describe('Contact and footer public locale behavior', () => {
  const contact = { email: 'example@example.org', phone: '+57 300 123 4567', location: 'Cali, Colombia',
    socialLinks: { github: 'https://example.org/github', linkedin: 'https://example.org/linkedin', whatsapp: 'https://example.org/whatsapp' } };
  let locales: LocaleService;
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [ContactComponent, FooterComponent], imports: [FormsModule, TranslatePipe],
      providers: [{ provide: PortfolioService, useValue: { getContactInfo: () => contact } }] }).compileComponents();
    locales = TestBed.inject(LocaleService);
    locales.setLocale('en');
  });

  it('renders English by default including all required labels, help, action and errors, then Spanish', async () => {
    const f = TestBed.createComponent(ContactComponent);
    f.detectChanges(); await f.whenStable(); f.detectChanges();
    const host = f.nativeElement as HTMLElement;
    expect(host.querySelector('h2')?.textContent?.trim()).toBe("Let's build something together");
    for (const value of ['Name (required)', 'Email address (required)', 'Subject (required)', 'Message (required)'])
      expect(host.textContent).toContain(value);
    expect(host.querySelector('#form-help')?.textContent).toContain('does not send messages or store your data');
    expect(host.querySelector('button[type=submit]')?.textContent).toContain('Open email client');
    (host.querySelector('button[type=submit]') as HTMLButtonElement).click(); f.detectChanges();
    expect(host.querySelectorAll('.field .error').length).toBe(4);
    expect(host.textContent).toContain('Enter a valid email address.');
    expect(host.querySelector('[role=status]')?.textContent).toContain('all are required');
    locales.setLocale('es'); f.detectChanges();
    expect(host.querySelector('h2')?.textContent).toContain('Construyamos algo juntos');
    expect(host.querySelector('[role=status]')?.textContent).toContain('todos son obligatorios');
    expect(host.querySelectorAll('.field .error').length).toBe(4);
    f.destroy();
  });

  it('preserves input, touched validity, generated feedback and native disclosure across locale changes', async () => {
    const f = TestBed.createComponent(ContactComponent);
    f.detectChanges(); await f.whenStable(); f.detectChanges();
    const host = f.nativeElement as HTMLElement;
    const details = host.querySelector('details') as HTMLDetailsElement;
    const input = host.querySelector('#name') as HTMLInputElement;
    input.value = ' Zoë +? '; input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('blur')); f.detectChanges();
    (host.querySelector('button[type=submit]') as HTMLButtonElement).click(); f.detectChanges();
    expect(details.open).toBeTrue();
    details.querySelector('summary')!.click(); f.detectChanges();
    expect(details.open).toBeFalse();
    locales.setLocale('es'); f.detectChanges();
    expect(details.open).toBeFalse();
    expect(input.value).toBe(' Zoë +? ');
    expect(input.classList.contains('ng-touched')).toBeTrue();
    expect(host.querySelector('[role=status]')?.textContent).toContain('Revisá los campos');
    locales.setLocale('en'); f.detectChanges();
    expect(host.querySelector('[role=status]')?.textContent).toContain('Check the fields');
    expect(input.value).toBe(' Zoë +? ');
    details.querySelector('summary')!.click(); f.detectChanges();
    expect(details.open).toBeTrue();
    f.destroy();
  });

  it('translates footer navigation labels without changing targets or year', () => {
    const f = TestBed.createComponent(FooterComponent); f.detectChanges();
    const host = f.nativeElement as HTMLElement;
    const targets = Array.from(host.querySelectorAll('a')).map(a => a.getAttribute('href'));
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Quick navigation');
    expect(host.textContent).toContain('Home');
    locales.setLocale('es'); f.detectChanges();
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Navegación rápida');
    expect(host.textContent).toContain('Inicio');
    expect(Array.from(host.querySelectorAll('a')).map(a => a.getAttribute('href'))).toEqual(targets);
    f.destroy();
  });
});
