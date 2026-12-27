import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { LocaleService } from './i18n/locale.service';
import { PortfolioService } from './services/portfolio.service';
import { SkillsComponent } from './components/skills/skills.component';
import { CapabilitiesComponent } from './components/capabilities/capabilities.component';
import { ProjectsComponent } from './components/projects/projects.component';

describe('Technology sections locale presentation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
  });

  it('round-trips four preview and twelve detailed skills with notes without changing data or icon identities', () => {
    const locale = TestBed.inject(LocaleService);
    const service = TestBed.inject(PortfolioService);
    const original = JSON.stringify(service.getSkills());
    const fixture = TestBed.createComponent(SkillsComponent);
    const host = fixture.nativeElement as HTMLElement;
    const check = (english: boolean) => {
      fixture.detectChanges();
      expect(host.querySelector('h2')?.textContent?.trim()).toBe(english ? 'Technical skills' : 'Habilidades técnicas');
      expect(host.querySelectorAll('.skills-grid .skill-row').length).toBe(4);
      const preview = Array.from(host.querySelectorAll('.skills-grid .skill-row'));
      expect(preview[3].textContent).toContain('Proxmox PVE');
      expect(preview[3].textContent).not.toContain('Docker Compose');
      const details = host.querySelector('details') as HTMLDetailsElement;
      expect(details.querySelectorAll('.additional-groups section').length).toBe(12);
      expect(details.textContent).toContain('Docker Compose');
      expect(details.textContent).toContain(english ? 'Rust (personal projects)' : 'Rust (proyectos personales)');
      expect(details.textContent).toContain(english ? 'AWS (basic knowledge)' : 'AWS (conocimientos básicos)');
      expect(details.textContent).toContain(english ? 'AWS: basic knowledge' : 'AWS: conocimientos básicos');
      const rust = Array.from(details.querySelectorAll('li')).find(li => li.textContent?.includes('Rust ('))!;
      expect(rust.querySelector('[data-technology]')?.getAttribute('data-technology')).toBe('Rust (proyectos personales)');
      expect(JSON.stringify(service.getSkills())).toBe(original);
    };
    check(true);
    const details = host.querySelector('details') as HTMLDetailsElement;
    details.querySelector('summary')!.click();
    expect(details.open).toBeTrue();
    locale.setLocale('es'); check(false);
    locale.setLocale('en'); check(true);
    expect(details.open).toBeTrue();
  });

  it('round-trips all twelve capability details and their practice/exploration qualifications', () => {
    const locale = TestBed.inject(LocaleService);
    const fixture = TestBed.createComponent(CapabilitiesComponent);
    const host = fixture.nativeElement as HTMLElement;
    for (const [language, title, practice, exploration] of [
      ['en', 'Engineering capabilities', 'Professional practice', 'Exploration'],
      ['es', 'Capacidades de ingeniería', 'Práctica profesional', 'Exploración'],
      ['en', 'Engineering capabilities', 'Professional practice', 'Exploration']
    ]) {
      locale.setLocale(language); fixture.detectChanges();
      expect(host.querySelector('h2')?.textContent).toBe(title);
      expect(host.querySelectorAll('.capability').length).toBe(12);
      expect(host.querySelectorAll('.category').item(0).textContent).toBe(practice);
      expect(host.querySelectorAll('.category').item(5).textContent).toBe(exploration);
      expect(host.querySelectorAll('.capability p').item(5).textContent).toContain(language === 'en' ? 'concurrent systems' : 'sistemas concurrentes');
      expect((host.querySelector('details') as HTMLDetailsElement).open).toBeFalse();
    }
  });

  it('translates the public hardware-reuse and verified-partial-recovery summary without claiming full recovery', () => {
    const locale = TestBed.inject(LocaleService);
    const summary = TestBed.inject(PortfolioService).getProjects().find(project => project.id === 'homelab')!.highlights;
    locale.setLocale('en');
    expect(locale.translate(summary)).toBe('Hardware repurposing · Self-hosted services · Verified partial recovery');
    locale.setLocale('es');
    expect(locale.translate(summary)).toBe('Reutilización de hardware · Servicios autogestionados · Recuperación parcial verificada');
  });

  it('round-trips both projects including scope and statuses while native sibling disclosure stays closed', async () => {
    const locale = TestBed.inject(LocaleService);
    const service = TestBed.inject(PortfolioService);
    const original = JSON.stringify(service.getProjects());
    const fixture = TestBed.createComponent(ProjectsComponent);
    const host = fixture.nativeElement as HTMLElement;
    const shell = () => host.querySelector('[data-project-id="shell"]')!;
    const habit = () => host.querySelector('[data-project-id="habitflow"]')!;
    const check = (english: boolean) => {
      fixture.detectChanges();
      expect(host.querySelector('h2')?.textContent).toContain(english ? 'Personal projects' : 'Proyectos personales');
      const cards = Array.from(host.querySelectorAll('.technical-file'));
      expect(cards.map(card => card.getAttribute('data-project-id'))).toEqual(['homelab', 'shell', 'habitflow']);
      expect(cards.map(card => card.querySelector('.file-index')?.textContent)).toEqual(['PRJ_001', 'PRJ_002', 'PRJ_003']);
      const homelab = cards[0];
      expect(homelab.querySelector('.file-state')?.textContent?.trim()).toBe(english ? 'Operational' : 'Operativo');
      expect(homelab.querySelector('.file-description')?.textContent).toContain(english ? 'Self-hosted Linux infrastructure focused on containerization' : 'Infraestructura Linux autogestionada enfocada en contenedores');
      expect(homelab.querySelector('details .retained-metadata')?.textContent).toContain(english ? 'Operational, continuously evolving' : 'Operativo, en evolución continua');
      expect(homelab.querySelector('details .retained-description')?.textContent).toContain(english ? 'Self-hosted Linux infrastructure lab' : 'Laboratorio personal de infraestructura Linux autogestionada');
      expect(homelab.querySelector('.planned-work h5')?.textContent).toContain(english ? 'Planned / pending' : 'Planificado / pendiente');
      expect(homelab.querySelector('.homelab-figure')?.getAttribute('aria-label')).toContain(english ? 'Conceptual Homelab architecture' : 'Arquitectura conceptual del Homelab');
      expect(host.querySelector('a[href]')).toBeNull();
      expect(habit().querySelector('.file-state')?.textContent).toContain(english ? 'In development' : 'En desarrollo');
      expect(shell().querySelector('.file-state')?.textContent).toContain(english ? 'Prototype' : 'Prototipo');
      expect(habit().querySelector('.detail-grid')?.textContent).toContain(english ? 'future scope, pending validation' : 'alcance futuro, pendiente de validar');
      expect(shell().querySelector('.detail-grid')?.textContent).toContain(english ? 'simulated model providers' : 'proveedores de modelos simulados');
      expect(shell().querySelector('.provider-note')?.textContent).toContain(english ? 'SIMULATED PROVIDERS' : 'PROVEEDORES SIMULADOS');
      expect(shell().querySelector('svg text')?.textContent).toBe(english ? 'COORDINATOR' : 'COORDINADOR');
      expect(shell().textContent).not.toContain('Repositorio pendiente de verificación');
      expect(JSON.stringify(service.getProjects())).toBe(original);
    };
    check(true);
    const first = shell().querySelector('details') as HTMLDetailsElement;
    const second = habit().querySelector('details') as HTMLDetailsElement;
    first.querySelector('summary')!.click(); await new Promise(resolve => setTimeout(resolve, 30));
    expect(first.open).toBeTrue(); expect(second.open).toBeFalse();
    locale.setLocale('es'); check(false);
    locale.setLocale('en'); check(true);
    expect(first.open).toBeTrue(); expect(second.open).toBeFalse();
    expect(first.querySelector('summary')?.getAttribute('aria-label')).toContain('Hide project details');
    expect(second.querySelector('summary')?.getAttribute('aria-label')).toContain('View project details');
  });
});
