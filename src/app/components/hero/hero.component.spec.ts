import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { TestBed } from '@angular/core/testing';
import { HeroComponent } from './hero.component';
import { TypewriterDirective } from '../../directives/typewriter.directive';

describe('HeroComponent professional profile', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [HeroComponent, TypewriterDirective], imports: [TranslatePipe] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('keeps full name, accessible static role, typewriter roles and truthful unavailable CV', () => {
    const fixture = TestBed.createComponent(HeroComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.getAttribute('aria-label')).toBe('Jorge Eduardo Gallo Zuluaga');
    expect(root.querySelector('.role .sr-only')?.textContent).toBe('Full Stack Developer');
    expect(root.querySelector('[appTypewriter]')?.getAttribute('aria-hidden')).toBe('true');
    expect(fixture.componentInstance.roles).toEqual([
      'Full Stack Developer.', 'Software Developer.', 'Infrastructure & Automation.', 'Systems Engineering Student.'
    ]);
    expect(root.querySelector<HTMLAnchorElement>('.secondary-action a')?.getAttribute('href')).toBe('assets/cv/CV_ES.pdf');
    expect(root.querySelector<HTMLAnchorElement>('.secondary-action a')?.getAttribute('download')).toBe('CV_ES.pdf');
    fixture.destroy();
  });

  it('renders five confirmed PROFILE.JSON fields without a photograph or telemetry', () => {
    const fixture = TestBed.createComponent(HeroComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const panel = root.querySelector('.console') as HTMLElement;
    expect(panel.getAttribute('aria-label')).toContain('PROFILE.JSON');
    expect(Array.from(panel.querySelectorAll('.key')).map(key => key.textContent)).toEqual(['"role"','"location"','"education"','"focus"','"status"']);
    expect(panel.textContent).toContain('Cali, Colombia');
    expect(panel.textContent).toContain('Ingeniería de Sistemas');
    expect(panel.textContent).toContain('Estudiante de Ingeniería de Sistemas · Tecnologo en Analisis y Desarrollo de Software (2025)');
    expect(panel.textContent).toContain('Infraestructura');
    expect(panel.textContent).toContain('Disponible para oportunidades profesionales');
    expect(root.querySelector('img, picture, .topology')).toBeNull();
    expect(panel.textContent).not.toContain('SYSTEM ONLINE');
    const actions = Array.from(root.querySelectorAll<HTMLAnchorElement>('.hero-actions a[href]'));
    expect(actions.map(action => action.getAttribute('href'))).toEqual([
      '#projects', '#contact', 'assets/cv/CV_ES.pdf', fixture.componentInstance.contact.socialLinks.github,
      fixture.componentInstance.contact.socialLinks.linkedin
    ]);
    expect(actions.length).toBe(5);
    fixture.destroy();
  });

  it('renders the full education in Spanish and English without ADSO', () => {
    const fixture = TestBed.createComponent(HeroComponent);
    fixture.detectChanges();
    const education = () => (fixture.nativeElement as HTMLElement).querySelector('.code-line:nth-child(5) .value')?.textContent;
    expect(education()).toBe('"Estudiante de Ingeniería de Sistemas · Tecnologo en Analisis y Desarrollo de Software (2025)"');
    TestBed.inject(LocaleService).setLocale('en');
    fixture.detectChanges();
    expect(education()).toBe('"Systems Engineering student · Technologist in Software Analysis and Development (2025)"');
    expect((fixture.nativeElement as HTMLElement).querySelector('.console')?.textContent).not.toContain('ADSO');
    fixture.destroy();
  });
});
