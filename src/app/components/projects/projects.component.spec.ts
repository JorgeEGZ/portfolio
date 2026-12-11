import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent technical files', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TranslatePipe], declarations: [ProjectsComponent] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('renders both service-backed files with visible uncertainty and conceptual captions, not repository links', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const files = host.querySelectorAll('article.technical-file');
    expect(files.length).toBe(2);
    expect(host.querySelector('#project-database-title')?.textContent).toContain('Proyectos personales');
    expect(host.querySelector('.module-label')?.textContent).toContain('04 / PROJECT WORKSPACE');
    expect(files[0].textContent).toContain('PRJ_001');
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
      expect(file.querySelector('.file-body .file-visual')).toBeTruthy();
      expect(file.querySelector('.habit-illustration, .shell-illustration')?.getAttribute('aria-hidden')).toBe('true');
      expect(file.querySelectorAll('a[href]').length).toBe(0);
    }
  });

  it('gates conceptual HabitFlow and Shell motion to in-view desktop with reduced-motion fallback', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const files = (fixture.nativeElement as HTMLElement).querySelectorAll('article.technical-file');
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
    const files = (fixture.nativeElement as HTMLElement).querySelectorAll('article.technical-file');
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
    const projects = fixture.componentInstance.projects;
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
