import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { PortfolioService } from '../../services/portfolio.service';
import { TechnologyIconComponent } from '../technology-icon/technology-icon.component';
import { SkillsComponent } from './skills.component';

describe('Homelab skills public disclosure', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TranslatePipe, TechnologyIconComponent], declarations: [SkillsComponent] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('keeps four original preview cards and exposes twelve full groups, including six explicitly personal groups', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const groups = TestBed.inject(PortfolioService).getSkills();
    const details = host.querySelector('details.more-skills') as HTMLDetailsElement;
    expect(details.open).toBeFalse();
    expect(host.querySelectorAll('.skills-grid .skill-row').length).toBe(4);
    expect(host.querySelector('.skills-grid')?.closest('details')).toBeNull();
    expect(groups.length).toBe(12);
    details.querySelector('summary')!.click();
    fixture.detectChanges();
    expect(details.open).toBeTrue();
    const sections = Array.from(details.querySelectorAll('.additional-groups section'));
    expect(sections.length).toBe(12);
    groups.forEach((group, index) => {
      expect(sections[index].querySelector('h3')?.textContent?.trim()).toBe(group.title);
      expect(Array.from(sections[index].querySelectorAll('li')).map(li => li.textContent?.trim())).toEqual(group.technologies);
      expect(sections[index].querySelector('p')?.textContent?.trim()).toBe(group.note ?? undefined);
    });
    sections.slice(6).forEach(section => {
      expect(section.textContent).toContain('Práctica personal — Homelab');
      expect(section.textContent).not.toContain('Ansible');
      expect(section.textContent).not.toContain('CI/CD');
    });
    expect(sections[7].textContent).toContain('PostgreSQL');
    expect(sections[7].textContent).toContain('Redis');
    expect(sections[9].textContent).toContain('Telegram');
    expect(sections[11].textContent).toContain('pruebas parciales de restauración, no recuperación integral');
    expect(sections[3].textContent).toContain('Docker Compose');
    expect(host.querySelectorAll('.skills-grid .skill-row').length).toBe(4);
    details.querySelector('summary')!.click();
    fixture.detectChanges();
    expect(details.open).toBeFalse();
  });

  it('translates personal notes and headings without changing disclosure state or canonical icon identities', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const details = host.querySelector('details') as HTMLDetailsElement;
    details.querySelector('summary')!.click();
    fixture.detectChanges();
    const locale = TestBed.inject(LocaleService);
    const group = () => host.querySelectorAll('.additional-groups section')[6] as HTMLElement;
    expect(group().querySelector('h3')?.textContent).toContain('Administración de sistemas');
    expect(group().textContent).toContain('Práctica personal — Homelab');
    locale.setLocale('en'); fixture.detectChanges();
    expect(details.open).toBeTrue();
    expect(group().querySelector('h3')?.textContent).toContain('Systems Administration');
    expect(group().textContent).toContain('Personal practice — Homelab');
    expect(host.querySelectorAll('.additional-groups section')[11].textContent).toContain('partial restoration tests, not full recovery');
    expect(group().querySelector('li')?.textContent).toContain('Oracle Linux');
    expect(group().querySelector('li img')).toBeNull();
    expect(group().querySelector('li svg')).toBeTruthy();
    const docker = Array.from(host.querySelectorAll('.additional-groups section')[7].querySelectorAll('li')).find(li => li.textContent?.includes('Docker'))!;
    expect(docker.querySelector('img')?.getAttribute('data-technology')).toBe('Docker');
    locale.setLocale('es'); fixture.detectChanges();
    expect(details.open).toBeTrue();
    expect(group().querySelector('h3')?.textContent).toContain('Administración de sistemas');
    locale.setLocale('en'); fixture.detectChanges();
    expect(details.open).toBeTrue();
    expect(group().querySelector('h3')?.textContent).toContain('Systems Administration');
  });
});
