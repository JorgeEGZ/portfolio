import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { ProjectsComponent } from './projects.component';
import { HomelabIllustrationComponent } from './homelab-illustration.component';

describe('ProjectsComponent technical files', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TranslatePipe], declarations: [ProjectsComponent, HomelabIllustrationComponent] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('renders both service-backed files with visible uncertainty and conceptual captions, not repository links', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const files = [host.querySelector('article[data-project-id="habitflow"]')!, host.querySelector('article[data-project-id="shell"]')!];
    expect(files.length).toBe(2);
    expect(host.querySelector('#project-database-title')?.textContent).toContain('Proyectos personales');
    expect(host.querySelector('.module-label')?.textContent).toContain('04 / PROJECT WORKSPACE');
    expect(files[0].textContent).toContain('PRJ_003');
    expect(files[0].textContent).toContain('HabitFlow');
    expect(files[0].textContent).toContain('En desarrollo');
    expect(files[0].textContent).toContain('FastAPI');
    expect(files[0].querySelector('.habit-calendar .checked')).toBeTruthy();
    expect(files[0].querySelector('.file-visual')).toBeTruthy();
    expect(files[0].textContent).not.toContain('Implementación pendiente de verificación');
    expect(files[1].textContent).toContain('PRJ_002');
    expect(files[1].textContent).toContain('Prototipo experimental');
    expect(files[1].textContent).toContain('Rust');
    expect(files[1].textContent).toContain('Tokio');
    expect(files[1].textContent).toContain('SQLite');
    expect(files[1].textContent).toContain('PROVEEDORES SIMULADOS');
    expect(files[1].querySelector('.shell-illustration svg .signal')).toBeTruthy();
    expect(files[1].querySelectorAll('.shell-illustration .shell-flow rect').length).toBe(4);
    expect(files[1].querySelector('.shell-illustration .terminal-frame rect')).toBeTruthy();
    expect(files[1].querySelector('.file-visual')).toBeTruthy();
    for (const file of Array.from(files)) {
      expect(file.querySelector('details > summary')?.textContent).toContain('Ver detalles');
      expect(file.querySelector('.file-warning')).toBeNull();
      expect(file.textContent).not.toContain('Repositorio pendiente de verificación');
      expect(file.querySelector('.visual-caption')?.textContent).toContain('No es telemetría ni demostración de un producto terminado');
      expect(file.querySelector('.file-visual .visual-caption')).toBeNull();
      expect(file.querySelector('.file-body .file-visual')).toBeNull();
      expect(file.querySelector('details .file-visual')).toBeTruthy();
      expect((file.querySelector('details') as HTMLDetailsElement).open).toBeFalse();
      expect(file.querySelector('.habit-illustration, .shell-illustration')?.getAttribute('aria-hidden')).toBe('true');
      expect(file.querySelectorAll('a[href]').length).toBe(0);
    }
  });

  it('names each native project action uniquely and keeps the other two collapsed', async () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const details = Array.from(fixture.nativeElement.querySelectorAll('.file-details')) as HTMLDetailsElement[];
    expect(details.length).toBe(3);
    for (const [index, item] of details.entries()) {
      const summary = item.querySelector('summary')!;
      expect(item.open).toBeFalse();
      expect(summary.getAttribute('aria-expanded')).toBe('false');
      expect(summary.textContent).toContain('Ver detalles del proyecto');
      expect(summary.getAttribute('aria-label')).toContain(fixture.componentInstance.projects[index].title);
      expect(summary.querySelector('.disclosure-chevron')).toBeTruthy();
      summary.click(); await new Promise(resolve => setTimeout(resolve, 30)); fixture.detectChanges();
      expect(item.open).toBeTrue();
      expect(summary.getAttribute('aria-expanded')).toBe('true');
      expect(summary.getAttribute('aria-label')).toContain('Ocultar detalles del proyecto');
      details.forEach((sibling, siblingIndex) => { if (siblingIndex !== index) expect(sibling.open).toBeFalse(); });
      summary.click(); await new Promise(resolve => setTimeout(resolve, 30)); fixture.detectChanges();
      expect(item.open).toBeFalse();
    }
    TestBed.inject(LocaleService).setLocale('en'); fixture.detectChanges();
    expect(details[0].querySelector('summary')?.textContent).toContain('View project details');
  });

  it('gates conceptual HabitFlow and Shell motion to in-view desktop with reduced-motion fallback', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const files = [host.querySelector('article[data-project-id="habitflow"]')!, host.querySelector('article[data-project-id="shell"]')!];
    const cell = files[0].querySelector('.habit-calendar .checked') as HTMLElement;
    const progress = files[0].querySelector('.habit-progress i') as HTMLElement;
    const signal = files[1].querySelector('.signal') as SVGPathElement;
    for (const element of [cell, progress, signal]) {
      expect(getComputedStyle(element).animationName).toBe('none');
    }
    files.forEach(file => file.classList.add('is-in-view'));
    const motionAllowed = !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(min-width: 601px)').matches;
    for (const element of [cell, progress, signal]) {
      expect(getComputedStyle(element).animationName === 'none').toBe(!motionAllowed);
    }
    fixture.destroy();
  });

  it('keeps the service-provided architecture and technical scope available in native details', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const files = [host.querySelector('article[data-project-id="habitflow"]')!, host.querySelector('article[data-project-id="shell"]')!];
    for (const file of Array.from(files)) {
      const details = file.querySelector('details') as HTMLDetailsElement;
      details.open = true;
      fixture.detectChanges();
      expect(details.textContent).toContain('Descripción completa');
      expect(details.textContent).toContain('Problema y objetivo');
      expect(details.textContent).toContain('Arquitectura prevista');
      expect(details.textContent).toContain('Alcance técnico previsto');
      expect(details.textContent).toContain('Stack y estado');
      expect(details.textContent).not.toContain('Repositorio pendiente de verificación');
    }
    const projects = [fixture.componentInstance.projects[2], fixture.componentInstance.projects[1]];
    Array.from(files).forEach((file, index) => {
      const details = file.querySelector('details') as HTMLDetailsElement;
      expect(details.textContent).toContain(projects[index].description);
      expect(details.textContent).toContain(projects[index].highlights);
      projects[index].scope.forEach(item => expect(details.textContent).toContain(item));
      projects[index].technologies.forEach(tech => expect(details.textContent).toContain(tech));
    });
    expect(files[0].textContent).toContain('Autenticación y gestión de sesiones: alcance futuro, pendiente de validar.');
    expect(files[1].textContent).toContain('sin integraciones reales confirmadas');
  });
});
