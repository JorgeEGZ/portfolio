import { TestBed } from '@angular/core/testing';
import { LocaleService } from './i18n/locale.service';
import { AppModule } from './app.module';
import { SkillsComponent } from './components/skills/skills.component';

describe('Clearly separated skill categories', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  function expectCategoryCards(cards: HTMLElement[], count: number) {
    expect(cards.length).toBe(count);
    for (const card of cards) {
      const style = getComputedStyle(card);
      for (const edge of ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth'] as const) {
        expect(style[edge]).withContext(card.querySelector('h3')?.textContent ?? edge).toBe('1px');
      }
      expect(Number.parseFloat(style.paddingTop)).toBeGreaterThanOrEqual(10);
      expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      const heading = card.querySelector('h3') as HTMLElement;
      expect(heading.textContent?.trim()).toBeTruthy();
      expect(getComputedStyle(heading).borderBottomWidth).toBe('1px');
    }
  }

  it('gives all four overview groups consistent bounded cards instead of isolated divider lines', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    expectCategoryCards(Array.from(fixture.nativeElement.querySelectorAll('.skill-row')), 4);
    expect(fixture.nativeElement.querySelector('details').open).toBeFalse();
  });

  it('reflows the four preview cards from four to two to one columns with available width', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const grid = host.querySelector('.skills-grid') as HTMLElement;
    for (const [width, columns] of [[1100, 4], [700, 2], [420, 1]]) {
      host.style.width = `${width}px`;
      expect(getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length)
        .withContext(`${width}px container`).toBe(columns);
    }
    fixture.destroy();
  });

  it('clearly bounds all twelve detailed categories while preserving qualifications and the native control', () => {
    const fixture = TestBed.createComponent(SkillsComponent);
    fixture.detectChanges();
    const details = fixture.nativeElement.querySelector('details') as HTMLDetailsElement;
    details.querySelector('summary')!.click();
    fixture.detectChanges();
    expect(details.open).toBeTrue();
    expectCategoryCards(Array.from(details.querySelectorAll('.additional-groups > section')), 12);
    expect(details.textContent).toContain('AWS: conocimientos básicos');
    expect(details.textContent).toContain('FastAPI y Rust: proyectos personales');
    expect(details.textContent).toContain('Docker Compose');
    expect(details.querySelector('summary')?.innerText).toContain('Ver menos');
  });
});
