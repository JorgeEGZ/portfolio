import { LocaleService } from './i18n/locale.service';
import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { SkillsComponent } from './components/skills/skills.component';
import { ExperienceComponent } from './components/experience/experience.component';
import { ContactComponent } from './components/contact/contact.component';
import { CapabilitiesComponent } from './components/capabilities/capabilities.component';
import { EducationComponent } from './components/education/education.component';

describe('Reference icon and disclosure polish', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('renders local technology logos in both skill states and key technologies without replacing labels', () => {
    const skills = TestBed.createComponent(SkillsComponent);
    skills.detectChanges();
    const host = skills.nativeElement as HTMLElement;
    const preview = host.querySelectorAll('.skills-grid img[data-technology]');
    expect(preview.length).toBe(12);
    preview.forEach(img => {
      expect(img.getAttribute('src')).toMatch(/^assets\/icons\/technology\/.+\.svg$/);
      expect(img.getAttribute('alt')).toBe('');
      expect(img.parentElement?.getAttribute('aria-hidden')).toBe('true');
    });
    (host.querySelector('details summary') as HTMLElement).click();
    skills.detectChanges();
    expect(host.querySelectorAll('.additional-groups img[data-technology]').length).toBeGreaterThan(12);
    expect(host.querySelector('.additional-groups')?.textContent).toContain('AWS (conocimientos básicos)');
    expect(host.querySelector('.additional-groups')?.textContent).toContain('Rust (proyectos personales)');
    const experience = TestBed.createComponent(ExperienceComponent);
    experience.detectChanges();
    expect(experience.nativeElement.querySelectorAll('.key-tech img[data-technology]').length).toBe(9);
    expect(experience.nativeElement.querySelector('.key-tech').textContent).toContain('AWS: conocimientos básicos');
  });

  it('uses recognizable local social artwork while retaining the accessible channel links', () => {
    const contact = TestBed.createComponent(ContactComponent);
    contact.detectChanges();
    const links = contact.nativeElement.querySelectorAll('.contact-links a') as NodeListOf<HTMLAnchorElement>;
    expect(links.length).toBe(4);
    ['github', 'linkedin', 'whatsapp', 'telephone'].forEach((icon, index) => {
      expect(links[index].getAttribute('aria-label')).toBeTruthy();
      const image = links[index].querySelector('img');
      expect(image?.getAttribute('src')).toBe(`assets/icons/social/${icon}.svg`);
      expect(image?.getAttribute('alt')).toBe('');
      expect(links[index].getAttribute('href')).toBeTruthy();
    });
  });

  it('keeps skills and contact panels at their own content height when a neighbor expands', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    for (const id of ['skills', 'contact']) {
      const panel = fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;
      expect(getComputedStyle(panel).alignSelf).toBe('start');
    }
    fixture.destroy();
  });

  for (const [name, component, count] of [
    ['capabilities', CapabilitiesComponent, 12]
  ] as const) {
    it(`${name} retains complete cards and its current native disclosure default`, () => {
      const fixture = TestBed.createComponent(component as typeof CapabilitiesComponent);
      fixture.detectChanges();
      const details = fixture.nativeElement.querySelector('details') as HTMLDetailsElement;
      const initiallyOpen = name === 'capabilities';
      expect(details.open).toBe(initiallyOpen);
      expect(details.querySelectorAll('article').length).toBe(count);
      const symbol = details.querySelector('.disclosure-symbol') as HTMLElement;
      expect(getComputedStyle(symbol).transform).toBe('none');
      const summary = details.querySelector('summary')!;
      summary.click();
      expect(details.open).toBe(!initiallyOpen);
      summary.click();
      expect(details.open).toBe(initiallyOpen);
    });
  }

  it('keeps both complete Education cards visible without a toggle', () => {
    const fixture = TestBed.createComponent(EducationComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('article').length).toBe(2);
    expect(host.querySelector('details, summary')).toBeNull();
    expect(host.textContent).toContain('Corporación Unificada Nacional de Educación Superior (CUN).');
    expect(host.textContent).toContain('Finalizado en 2025.');
  });
});