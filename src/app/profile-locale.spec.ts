import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { LocaleService } from './i18n/locale.service';
import { HeroComponent } from './components/hero/hero.component';
import { AboutComponent } from './components/about/about.component';
import { ExperienceComponent } from './components/experience/experience.component';
import { EducationComponent } from './components/education/education.component';

// Mount through public Angular templates, preserving native disclosures and link semantics.
describe('Profile locale and supplied CV', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('en');
  });

  it('renders English by default and switches the same Hero CV anchor EN → ES → EN', () => {
    const locale = TestBed.inject(LocaleService);
    expect(locale.locale()).toBe('en');
    const fixture = TestBed.createComponent(HeroComponent);
    const check = (language: 'en' | 'es', filename: string, label: string, fact: string) => {
      locale.setLocale(language);
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      const anchor = root.querySelector<HTMLAnchorElement>('.secondary-action a')!;
      expect(anchor.getAttribute('href')).toBe(`assets/cv/${filename}`);
      expect(anchor.getAttribute('download')).toBe(filename);
      expect(anchor.getAttribute('aria-label')).toContain(label);
      expect(anchor.textContent).toContain(label === 'English' ? 'Download CV' : 'Descargar CV');
      expect(root.querySelector('.console')!.textContent).toContain(fact);
      expect(root.querySelector('.secondary-action button, #cv-note')).toBeNull();
      expect(root.querySelector('.hero-actions a[href="#projects"]')).not.toBeNull();
      expect(root.querySelector('.hero-actions a[href="#contact"]')).not.toBeNull();
    };
    check('en', 'CV_EN.pdf', 'English', 'Systems Engineering student');
    check('es', 'CV_ES.pdf', 'español', 'Estudiante de Ingeniería de Sistemas');
    check('en', 'CV_EN.pdf', 'English', 'Available for professional opportunities');
  });

  it('renders complete English About, Experience and Education and restores canonical Spanish', () => {
    const locale = TestBed.inject(LocaleService);
    const about = TestBed.createComponent(AboutComponent);
    const experience = TestBed.createComponent(ExperienceComponent);
    const education = TestBed.createComponent(EducationComponent);
    const fixtures = [about, experience, education];
    fixtures.forEach(f => f.detectChanges());
    const a = about.nativeElement as HTMLElement;
    const x = experience.nativeElement as HTMLElement;
    const e = education.nativeElement as HTMLElement;
    expect(a.querySelector('h2')!.textContent).toBe('About me');
    expect(a.textContent).toContain('Interests do not imply professional experience');
    expect(x.querySelector('h2')!.textContent).toBe('Professional experience');
    expect(x.textContent).toContain('April 2026 – Present');
    expect(x.textContent).toContain('September 2025 – March 2026');
    expect(x.textContent).toContain('February 2025 – August 2025');
    expect(x.querySelectorAll('.log-entry').length).toBe(3);
    expect(x.textContent).toContain('AWS: basic knowledge');
    expect(x.textContent).toContain('Proxmox VE');
    expect(x.textContent).toContain('Prepared software requirements specifications (SRS)');
    expect(x.querySelector('summary')!.getAttribute('aria-label')).toContain('Junior Full Stack Developer');
    expect(e.querySelector('h2')!.textContent).toBe('Education');
    expect(e.textContent).toContain('Systems Engineering');
    expect(e.textContent).toContain('about to begin the tenth semester');
    expect(e.textContent).toContain('Technologist in Software Analysis and Development');
    expect(e.textContent).toContain('Completed in 2025');
    expect(e.textContent).toContain('SENA');
    expect(e.textContent).toContain('CUN');
    locale.setLocale('es'); fixtures.forEach(f => f.detectChanges());
    expect(a.querySelector('h2')!.textContent).toBe('Sobre mí');
    expect(x.textContent).toContain('Abril de 2026 – Actualidad');
    expect(x.textContent).toContain('AWS: conocimientos básicos');
    expect(e.textContent).toContain('próximo a cursar décimo semestre');
    expect(e.textContent).toContain('Finalizado en 2025');
    locale.setLocale('en'); fixtures.forEach(f => f.detectChanges());
    expect(x.textContent).toContain('April 2026 – Present');
    expect(e.textContent).toContain('Completed in 2025');
  });
});
