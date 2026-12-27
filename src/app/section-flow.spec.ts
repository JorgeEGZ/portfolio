import { LocaleService } from './i18n/locale.service';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { ProjectsComponent } from './components/projects/projects.component';
import { SkillsComponent } from './components/skills/skills.component';
import { EducationComponent } from './components/education/education.component';

describe('Requested section flow and personal project details', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });
  function mount<T>(component: Type<T>) {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    return fixture;
  }

  it('places education, skills, capabilities and contact in consecutive full rows', () => {
    const fixture = mount(AppComponent);
    const sections = Array.from(fixture.nativeElement.querySelectorAll('main > section')) as HTMLElement[];
    expect(sections.map(section => section.id)).toEqual(['hero', 'about', 'experience', 'projects', 'education', 'skills', 'capabilities', 'contact']);
    for (const id of ['education', 'skills', 'capabilities', 'contact']) {
      const style = getComputedStyle(sections.find(section => section.id === id)!);
      expect(style.gridColumnStart).toBe('1');
      expect(style.gridColumnEnd).toBe('-1');
      expect(style.alignSelf).toBe('start');
    }
    fixture.destroy();
  });

  it('retains two equal root tracks without stretching the separate sections', () => {
    const fixture = mount(AppComponent);
    const main = fixture.nativeElement.querySelector('main') as HTMLElement;
    const columns = getComputedStyle(main).gridTemplateColumns;
    const repeated = /^repeat\((\d+),\s*minmax\([^,]+,\s*([\d.]+)fr\)\)$/.exec(columns);
    const sizes = repeated ? Array.from({ length: Number(repeated[1]) }, () => Number(repeated[2]))
      : (columns.match(/[\d.]+(?:px|fr)/g) ?? []).map(Number.parseFloat).filter(value => value > 0);
    expect(sizes.length).toBe(2);
    expect(Math.abs(sizes[0] - sizes[1])).toBeLessThan(.1);
    for (const id of ['education', 'skills', 'capabilities', 'contact']) {
      expect(getComputedStyle(fixture.nativeElement.querySelector(`#${id}`)).alignSelf).toBe('start');
    }
    fixture.destroy();
  });

  it('names the projects section Proyectos personales', () => {
    const fixture = mount(ProjectsComponent);
    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('Proyectos personales');
  });

  it('keeps project cards intrinsically aligned and the untouched disclosure closed', () => {
    const fixture = mount(ProjectsComponent);
    const host = fixture.nativeElement as HTMLElement;
    const cards = Array.from(host.querySelectorAll('.technical-file')) as HTMLElement[];
    const details = Array.from(host.querySelectorAll('details')) as HTMLDetailsElement[];
    expect(getComputedStyle(host.querySelector('.technical-files')!).alignItems).toBe('stretch');
    expect(cards[1].getBoundingClientRect().height).toBeCloseTo(cards[2].getBoundingClientRect().height, 1);
    const otherHeight = cards[1].getBoundingClientRect().height;
    details[0].querySelector('summary')!.click();
    fixture.detectChanges();
    expect(details[0].open).toBeTrue();
    expect(details[1].open).toBeFalse();
    expect(getComputedStyle(host.querySelector('.technical-files')!).alignItems).toBe('start');
    expect(cards[1].getBoundingClientRect().height).toBeCloseTo(otherHeight, 1);
  });

  it('presents complete project detail groups in a readable single-column flow', () => {
    const fixture = mount(ProjectsComponent);
    const details = fixture.nativeElement.querySelector('[data-project-id="shell"] details') as HTMLDetailsElement;
    details.querySelector('summary')!.click();
    fixture.detectChanges();
    const grid = details.querySelector('.detail-grid') as HTMLElement;
    expect(grid.children.length).toBe(3);
    expect(getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length).toBe(1);
    expect(Number.parseFloat(getComputedStyle(grid.querySelector('p')!).fontSize)).toBeGreaterThanOrEqual(14);
    expect(details.textContent).not.toContain('Repositorio pendiente de verificación');
  });

  it('keeps the skills heading static and puts a named Ver más control after the preview', () => {
    const fixture = mount(SkillsComponent);
    const host = fixture.nativeElement as HTMLElement;
    const details = host.querySelector('details')!;
    const heading = host.querySelector('h2')!;
    const preview = host.querySelector('.skills-grid')!;
    const summary = details.querySelector('summary')!;
    expect(heading.closest('details')).toBeNull();
    expect(summary.innerText).toContain('Ver más');
    expect(preview.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    summary.click();
    fixture.detectChanges();
    expect(details.open).toBeTrue();
    expect(summary.innerText).toContain('Ver menos');
  });

  it('replaces Docker Compose only in the DevOps preview and retains the complete detail list', () => {
    const fixture = mount(SkillsComponent);
    const host = fixture.nativeElement as HTMLElement;
    const preview = Array.from(host.querySelectorAll('.skill-row')).find(row => row.querySelector('h3')?.textContent?.trim() === 'DevOps')!;
    expect(Array.from(preview.querySelectorAll('li')).map(item => item.textContent?.trim())).toEqual(['Docker', 'Proxmox PVE', 'Linux']);
    const details = host.querySelector('details')!;
    details.querySelector('summary')!.click();
    fixture.detectChanges();
    const group = Array.from(details.querySelectorAll('.additional-groups section')).find(section => section.querySelector('h3')?.textContent === 'DevOps e infraestructura')!;
    expect(group.textContent).toContain('Docker Compose');
    expect(group.textContent).toContain('Proxmox VE');
  });

  it('identifies SENA on the technologist entry while preserving CUN and completion information', () => {
    const fixture = mount(EducationComponent);
    const cards = fixture.nativeElement.querySelectorAll('article') as NodeListOf<HTMLElement>;
    expect(cards[1].textContent).toContain('SENA');
    expect(cards[1].textContent).toContain('Finalizado en 2025');
    expect(cards[0].textContent).toContain('CUN');
    expect(cards[0].textContent).toContain('próximo a cursar décimo semestre');
  });
});
