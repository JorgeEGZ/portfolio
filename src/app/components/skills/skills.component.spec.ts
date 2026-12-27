import { TechnologyIconComponent } from '../technology-icon/technology-icon.component';
import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { PortfolioService } from '../../services/portfolio.service';
import { SkillsComponent } from './skills.component';

describe('SkillsComponent full stack disclosure', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TechnologyIconComponent, TranslatePipe], declarations: [SkillsComponent] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('includes the visible footer label in the native disclosure name', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    const summary = fixture.nativeElement.querySelector('summary') as HTMLElement;
    const visible = summary.querySelector('.show-more')!.textContent!.trim();
    expect(visible).toBe('Ver más');
    expect(summary.getAttribute('aria-label') ?? summary.innerText).toContain(visible);
  });

  it('opens all six service-backed groups and notes from the footer while retaining four closed preview columns', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const groups = TestBed.inject(PortfolioService).getSkills();
    expect(groups.length).toBe(12);
    const details = host.querySelector('details.more-skills') as HTMLDetailsElement;
    expect(host.querySelectorAll('details.more-skills').length).toBe(1);
    const summary = details.querySelector('summary') as HTMLElement;
    expect(host.querySelector('h2')?.textContent?.trim()).toBe('Habilidades técnicas');
    expect(host.querySelector('h2')?.closest('details')).toBeNull();
    expect(summary.innerText).toContain('Ver más');
    expect(host.querySelectorAll('h2').length).toBe(1);
    expect(details.open).toBeFalse();
    const preview = Array.from(host.querySelectorAll('.skills-grid .skill-row'));
    expect(preview.length).toBe(4);
    expect(host.querySelector('.skills-grid')?.closest('details')).toBeNull();
    groups.slice(0, 4).forEach((group, index) => {
      expect(preview[index].querySelector('h3')?.textContent).toContain(group.title === 'DevOps e infraestructura' ? 'DevOps' : group.title);
      (group.title === 'DevOps e infraestructura' ? ['Docker', 'Proxmox PVE', 'Linux'] : group.technologies.slice(0, 3)).forEach(tech => expect(preview[index].querySelector('.skill-list')?.textContent).toContain(tech));
    });
    summary.click();
    fixture.detectChanges();
    expect(details.open).toBeTrue();
    const fullGroups = Array.from(details.querySelectorAll('.additional-groups section'));
    expect(fullGroups.length).toBe(12);
    groups.forEach((group, index) => {
      expect(fullGroups[index].querySelector('h3')?.textContent?.trim()).toBe(group.title);
      const items = Array.from(fullGroups[index].querySelectorAll('li')).map(item => item.textContent?.trim());
      expect(items).toEqual(group.technologies);
      if (group.note) expect(fullGroups[index].querySelector('p')?.textContent?.trim()).toBe(group.note);
    });
    expect(details.textContent).toContain('FastAPI y Rust: proyectos personales');
    expect(details.textContent).toContain('AWS: conocimientos básicos');
    summary.click();
    fixture.detectChanges();
    expect(details.open).toBeFalse();
    expect(host.querySelectorAll('.skills-grid .skill-row').length).toBe(4);
  });
});
