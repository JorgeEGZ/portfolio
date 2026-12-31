import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { ProjectsComponent } from './projects.component';
import { HomelabIllustrationComponent } from './homelab-illustration.component';

const shortEnglish = 'Personal Linux infrastructure on a Dell OptiPlex 3050, with containers, private access, hardware and energy observability, security, and encrypted backups.';

// Read only rendered disclosure content, excluding decorative/accessibility-only text.
function visibleText(root: Element): string {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const result: string[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement!;
    if (parent.closest('.sr-only, .caption-context, [aria-hidden="true"]')) continue;
    const closed = parent.closest('details:not([open])');
    if (closed && !closed.querySelector('summary')?.contains(parent)) continue;
    if (!parent.getClientRects().length) continue;
    result.push(node.textContent || '');
  }
  return result.join('').replace(/\s+/g, ' ').trim();
}

describe('Reference-composed personal project cards', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslatePipe], declarations: [ProjectsComponent, HomelabIllustrationComponent]
    }).compileComponents();
    TestBed.inject(LocaleService).setLocale('en');
  });

  function render() {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const host = fixture.nativeElement as HTMLElement;
    host.style.width = '614px';
    fixture.detectChanges();
    const cards = Array.from(host.querySelectorAll<HTMLElement>('article.technical-file'));
    return { fixture, host, cards };
  }

  it('places full-span Homelab above equal-height aligned Shell and HabitFlow cards', () => {
    const { cards } = render();
    expect(cards.map(card => card.dataset['projectId'])).toEqual(['homelab', 'shell', 'habitflow']);
    // Exercise actual compiled CSS in a desktop viewport, independent of Karma's host window.
    const frame = document.createElement('iframe');
    frame.style.cssText = 'width:1440px;height:900px;position:fixed;left:-10000px';
    document.body.append(frame);
    try {
      const doc = frame.contentDocument!;
      document.querySelectorAll('style').forEach(style => doc.head.append(style.cloneNode(true)));
      doc.body.append(cards[0].closest('app-projects')?.cloneNode(true) || cards[0].parentElement!.parentElement!.parentElement!.cloneNode(true));
      const [home, shell, habit] = Array.from(doc.querySelectorAll('article.technical-file')).map(card => card.getBoundingClientRect());
      expect(home.width).toBeGreaterThan(shell.width * 1.9);
      expect(shell.top).toBeGreaterThanOrEqual(home.bottom);
      expect(Math.abs(shell.top - habit.top)).toBeLessThanOrEqual(.5);
      expect(habit.left).toBeGreaterThan(shell.left);
      expect(Math.abs(shell.height - habit.height)).toBeLessThanOrEqual(.5);
      expect(Math.abs(shell.width - habit.width)).toBeLessThanOrEqual(.5);
    } finally { frame.remove(); }
  });

  it('shows the exact Homelab header, compact copy, three equal hardware tiles and seven chips', () => {
    const { cards } = render(); const card = cards[0];
    expect(card.firstElementChild?.classList.contains('file-header')).toBeTrue();
    expect(card.querySelector('.file-index')?.textContent?.trim()).toBe('PRJ_001');
    expect(card.querySelector('.file-state')?.textContent?.trim()).toBe('Operational');
    expect(getComputedStyle(card.querySelector('.file-state')!).color).toBe('rgb(50, 219, 160)');
    expect(card.querySelector('.summary-icon svg')).toBeTruthy();
    expect(card.querySelector('.file-copy h3')?.textContent?.trim()).toBe('Homelab Infrastructure');
    expect(card.querySelector('.file-type')?.textContent?.trim()).toBe('Self-Hosted Infrastructure & DevOps Lab');
    expect(card.querySelector('.file-description')?.textContent?.trim()).toBe(shortEnglish);
    const tiles = Array.from(card.querySelectorAll<HTMLElement>('.hardware-strip .hardware-tile'));
    expect(tiles.length).toBe(3);
    expect(tiles.map(tile => tile.querySelector('strong')?.textContent?.trim())).toEqual(['4 cores', '16 GB', '256 GB NVMe + 1 TB HDD']);
    expect(tiles.map(tile => tile.querySelector('.hardware-label')?.textContent?.trim())).toEqual(['Intel Core i5-7500T', 'Memory', 'Storage']);
    expect(tiles.every(tile => !!tile.querySelector('svg'))).toBeTrue();
    if (tiles.length === 3) {
      const boxes = tiles.map(tile => tile.getBoundingClientRect());
      expect(Math.max(...boxes.map(box => box.top)) - Math.min(...boxes.map(box => box.top))).toBeLessThanOrEqual(.5);
      expect(Math.max(...boxes.map(box => box.width)) - Math.min(...boxes.map(box => box.width))).toBeLessThanOrEqual(.5);
      expect(Number(getComputedStyle(tiles[0].querySelector('strong')!).fontWeight)).toBeGreaterThan(Number(getComputedStyle(tiles[0].querySelector('.hardware-label')!).fontWeight));
    }
    expect(Array.from(card.querySelectorAll('.file-meta .tags span')).map(node => node.textContent?.trim())).toEqual(['Oracle Linux', 'Docker', 'Nginx', 'Prometheus', 'Grafana', 'Tailscale', 'Restic']);
    expect(visibleText(card.querySelector('summary')!)).toBe('View project details');
  });

  it('shows only the specified compact Shell content before details are opened', () => {
    const { cards } = render(); const card = cards[1]; const text = visibleText(card);
    expect(card.querySelector('.file-state')?.textContent?.trim()).toBe('Prototype');
    expect(card.querySelector('.summary-icon svg')).toBeTruthy();
    expect(card.querySelector('.file-type')?.textContent?.trim()).toBe('AI Agent Orchestration Runtime');
    expect(Array.from(card.querySelectorAll('.file-meta .tags span')).map(node => node.textContent?.trim())).toEqual(['Rust', 'Tokio', 'SQLite']);
    expect(visibleText(card.querySelector('summary')!)).toBe('View project details');
    expect(text).not.toMatch(/Conceptual|experimental|DAG|providers|confirmed/i);
    expect(card.querySelector('.file-body .file-description')).toBeNull();
  });

  it('shows only the specified compact HabitFlow content before details are opened', () => {
    const { cards } = render(); const card = cards[2];
    expect(card.querySelector('.file-state')?.textContent?.trim()).toBe('In development');
    expect(card.querySelector('.summary-icon svg')).toBeTruthy();
    expect(card.querySelector('.file-type')?.textContent?.trim()).toBe('Habit Tracking & Productivity');
    expect(Array.from(card.querySelectorAll('.file-meta .tags span')).map(node => node.textContent?.trim())).toEqual(['Python', 'FastAPI', 'Vue.js']);
    expect(visibleText(card.querySelector('summary')!)).toBe('View project details');
    expect(visibleText(card)).not.toMatch(/Conceptual|concept in development|personal habits/i);
    expect(card.querySelector('.file-body .file-description')).toBeNull();
  });

  it('keeps all three diagrams and original detailed facts behind initially closed native disclosures', () => {
    const { cards, fixture } = render();
    cards.forEach((card, index) => {
      const details = card.querySelector('details')!;
      const visual = card.querySelector('.visual-group')!;
      expect(details.open).toBeFalse();
      expect(details.contains(visual)).toBeTrue();
      expect(visual.getClientRects().length).toBe(0);
      expect(visibleText(card)).not.toMatch(/Ansible|SMARTD|Alembic|COORDINADOR|WORKER A|7 daily/i);
      details.querySelector('summary')!.click(); fixture.detectChanges();
      expect(details.open).toBeTrue();
      expect(visual.getClientRects().length).toBeGreaterThan(0);
      const original = fixture.componentInstance.projects[index];
      expect(details.textContent).toContain(TestBed.inject(LocaleService).translate(original.description));
      expect(details.textContent).toContain(TestBed.inject(LocaleService).translate(original.status));
      if (original.infrastructure) {
        original.infrastructure.overview.forEach(line => expect(details.textContent).toContain(TestBed.inject(LocaleService).translate(line)));
        original.infrastructure.planned.forEach(line => expect(details.textContent).toContain(TestBed.inject(LocaleService).translate(line)));
      }
      details.querySelector('summary')!.click(); fixture.detectChanges();
      expect(details.open).toBeFalse();
      expect(visual.getClientRects().length).toBe(0);
    });
  });

  it('uses compact sans headings and the existing token/monospace label hierarchy without an extra visible module label', () => {
    const { host, cards } = render();
    expect(getComputedStyle(host.querySelector('h2')!).fontFamily).toContain('Inter');
    expect(visibleText(host.querySelector('.database-heading')!)).toBe('Personal projects.');
    expect(cards[0].getBoundingClientRect().height).toBeLessThan(340);
    expect(cards[1].getBoundingClientRect().height).toBeLessThan(210);
    expect(getComputedStyle(cards[0].querySelector('.file-index')!).fontFamily).toContain('Mono');
  });

  it('translates new card copy and hardware in place while retaining disclosure state', () => {
    const { cards, fixture } = render(); const locale = TestBed.inject(LocaleService);
    const details = cards[0].querySelector('details')!; details.open = true;
    locale.setLocale('es'); fixture.detectChanges();
    expect(cards[0].querySelector('.file-state')?.textContent?.trim()).toBe('Operativo');
    expect(cards[0].querySelector('.file-description')?.textContent).toContain('backups cifrados');
    expect(cards[0].querySelector('.hardware-strip')?.textContent).toContain('4 núcleos');
    expect(cards[0].querySelector('.hardware-strip')?.textContent).toContain('Memoria');
    expect(visibleText(cards[1].querySelector('summary')!)).toBe('Ver detalles del proyecto');
    expect(details.open).toBeTrue();
    locale.setLocale('en'); fixture.detectChanges();
    expect(cards[0].querySelector('.file-description')?.textContent?.trim()).toBe(shortEnglish);
    expect(details.open).toBeTrue();
  });
});
