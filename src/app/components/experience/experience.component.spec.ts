import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { TechnologyIconComponent } from '../technology-icon/technology-icon.component';
import { TestBed } from '@angular/core/testing';
import { ExperienceComponent } from './experience.component';
import { PortfolioService } from '../../services/portfolio.service';

describe('ExperienceComponent compact log', () => {
  const service = new PortfolioService();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TechnologyIconComponent, TranslatePipe], declarations: [ExperienceComponent],
      providers: [{ provide: PortfolioService, useValue: service }]
    }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('shows all three employers, positions and exact periods in chronological order', () => {
    const fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    const entries = Array.from(fixture.nativeElement.querySelectorAll('.log-entry')) as HTMLElement[];
    const jobs = service.getExperience();
    expect(entries.length).toBe(3);
    jobs.forEach((job, index) => {
      const overview = entries[index].querySelector('.entry-overview')!.textContent!;
      expect(overview).toContain(job.company);
      expect(overview).toContain(job.period);
      expect(entries[index].querySelector('details > summary > h3 .position')?.textContent).toBe(job.position);
    });
    expect(entries[0].querySelector('.period')!.textContent).toContain('Abril de 2026 – Actualidad');
    expect(entries[0].querySelector('.period')!.textContent).not.toContain('fecha de finalización pendiente de confirmar');
  });

  it('shows GitLab and Proxmox VE after the seven key technologies with decorative icons', () => {
    const fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    const aside = fixture.nativeElement.querySelector('aside.key-tech') as HTMLElement;
    const tags = Array.from(aside.querySelectorAll('.tags > span')) as HTMLElement[];
    expect(tags.map(tag => tag.textContent?.trim())).toEqual([
      'Angular', 'TypeScript', 'Python', 'Django', 'Docker', 'Linux',
      'PostgreSQL', 'GitLab', 'Proxmox VE'
    ]);
    [
      ['assets/icons/technology/gitlab.svg', 'GitLab'],
      ['assets/icons/technology/proxmox.svg', 'Proxmox VE']
    ].forEach(([source, technology], index) => {
      const icon = tags[index + 7]?.querySelector('app-technology-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      const image = icon?.querySelector('img');
      expect(image?.getAttribute('src')).toBe(source);
      expect(image?.getAttribute('data-technology')).toBe(technology);
      expect(image?.getAttribute('alt')).toBe('');
    });
  });

  it('shows GitLab after the full-stack Proforest role with its decorative icon', () => {
    const fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    const entries = Array.from(fixture.nativeElement.querySelectorAll('.log-entry')) as HTMLElement[];
    const details = entries.find(entry => entry.querySelector('.position')?.textContent === 'Desarrollador Full Stack Junior')?.querySelector('details');
    expect(details).toBeTruthy();
    details!.setAttribute('open', '');
    const tags = Array.from(details!.querySelectorAll('.tags > span')) as HTMLElement[];
    expect(tags.map(tag => tag.textContent?.trim())).toEqual([
      'Angular', 'TypeScript', 'Python', 'Django', 'PostgreSQL', 'Docker',
      'Linux', 'Git', 'Proxmox VE', 'AWS básico', 'GitLab'
    ]);
    const icon = tags[10]?.querySelector('app-technology-icon');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(icon?.querySelector('img')?.getAttribute('src')).toBe('assets/icons/technology/gitlab.svg');
  });

  it('shows the service-role Proforest stack followed by GitLab with decorative icons', () => {
    const fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    const entries = Array.from(fixture.nativeElement.querySelectorAll('.log-entry')) as HTMLElement[];
    const details = entries.find(entry => entry.querySelector('.position')?.textContent === 'Desarrollador Junior – Prestación de servicios')?.querySelector('details');
    expect(details).toBeTruthy();
    details!.setAttribute('open', '');
    const tags = Array.from(details!.querySelectorAll('.tags > span')) as HTMLElement[];
    expect(tags.map(tag => tag.textContent?.trim())).toEqual([
      'Angular', 'TypeScript', 'Python', 'Django', 'PostgreSQL', 'Docker',
      'Linux', 'Git', 'Proxmox VE', 'AWS básico', 'GitLab'
    ]);
    tags.forEach(tag => {
      const icon = tag.querySelector('app-technology-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.querySelector('img, svg')).toBeTruthy();
      expect(icon?.querySelector('img')?.getAttribute('alt') ?? '').toBe('');
    });
    expect(tags[10].querySelector('img')?.getAttribute('src')).toBe('assets/icons/technology/gitlab.svg');
  });

  it('keeps every summary, responsibility and stack in accessible native disclosures', () => {
    const fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    const entries = Array.from(fixture.nativeElement.querySelectorAll('.log-entry')) as HTMLElement[];
    service.getExperience().forEach((job, index) => {
      const details = entries[index].querySelector('details')!;
      const summary = details.querySelector('summary')!;
      expect(details.hasAttribute('open')).toBeFalse();
      expect(summary.textContent).toContain(job.company);
      expect(summary.textContent).toContain(job.position);
      expect(summary.textContent).toContain(job.period);
      expect(summary.querySelectorAll('h3').length).toBe(1);
      expect(summary.querySelector('h3 .company')?.textContent).toBe(job.company);
      expect(summary.querySelector('h3 .position')?.textContent).toBe(job.position);
      expect(summary.querySelector('h3 .period')?.textContent).toBe(job.period);
      expect(summary.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      const accessibleName = summary.getAttribute('aria-label');
      expect(accessibleName).toBe(`Ver funciones y tecnologías de ${job.position} en ${job.company}`);
      expect(accessibleName).toContain(job.position);
      expect(accessibleName).toContain(job.company);
      details.setAttribute('open', '');
      expect(details.textContent).toContain(job.description);
      const responsibilities = Array.from(details.querySelectorAll('li')).map(node => node.textContent?.trim());
      expect(responsibilities).toEqual(job.responsibilities);
      const technologies = Array.from(details.querySelectorAll('.tags span')).map(node => node.textContent?.trim());
      expect(technologies).toEqual(job.technologies);
    });
  });
});
