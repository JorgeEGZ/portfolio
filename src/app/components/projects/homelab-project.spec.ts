import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { ProjectsComponent } from './projects.component';
import { HomelabIllustrationComponent } from './homelab-illustration.component';

describe('Personal project public presentation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TranslatePipe], declarations: [ProjectsComponent, HomelabIllustrationComponent] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('shows a featured conceptual Homelab before intact Shell and Habit files', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const files = Array.from(host.querySelectorAll('article.technical-file'));
    expect(files.map(file => file.getAttribute('data-project-id'))).toEqual(['homelab', 'shell', 'habitflow']);
    expect(files.map(file => file.querySelector('.file-index')?.textContent)).toEqual(['PRJ_001', 'PRJ_002', 'PRJ_003']);
    expect(files[0].classList.contains('file-featured')).toBeTrue();
    expect(files[0].querySelector('.homelab-figure')).toBeTruthy();
    expect(files[0].querySelector('.shell-illustration, .habit-illustration')).toBeNull();
    expect(files[0].querySelector('.file-description')?.textContent).toContain('Infraestructura personal Linux en un Dell OptiPlex 3050');
    expect(files[0].querySelector('details .retained-description')?.textContent).toContain(fixture.componentInstance.projects[0].description);
    expect(files[0].querySelectorAll('.tags span').length).toBe(7);
    expect(files[1].querySelector('.shell-flow .signal')).toBeTruthy();
    expect(files[2].querySelector('.habit-calendar .checked')).toBeTruthy();
    expect(files[1].textContent).toContain('Prototipo experimental');
    expect(files[2].textContent).toContain('En desarrollo');
    expect(host.querySelectorAll('a[href]').length).toBe(0);
  });

  it('provides every approved detail in native controls, with plans separately labeled', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const project = fixture.componentInstance.projects[0];
    const details = host.querySelector('article details') as HTMLDetailsElement;
    details.open = true;
    fixture.detectChanges();
    const text = details.textContent || '';
    const infrastructure = project.infrastructure!;
    expect(text).toContain(infrastructure.startedAt);
    infrastructure.overview.forEach(value => expect(text).toContain(value));
    infrastructure.hardware.forEach(item => { expect(text).toContain(item.label); expect(text).toContain(item.value); });
    infrastructure.components.forEach(group => {
      expect(text).toContain(group.title);
      group.technologies.forEach(value => expect(text).toContain(value));
      group.notes.forEach(value => expect(text).toContain(value));
    });
    infrastructure.features.forEach(value => expect(text).toContain(value));
    const planned = details.querySelector('.planned-work') as HTMLElement;
    expect(planned.querySelector('h5')?.textContent).toContain('Planificado');
    infrastructure.planned.forEach(value => expect(planned.textContent).toContain(value));
    expect(text).toContain('Políticas de retención de backups.');
    expect(text).toContain('Pruebas parciales de restauración');
    expect(details.querySelectorAll('.homelab-overview p').length).toBe(3);
    expect(host.querySelectorAll('details').length).toBe(3);
  });

  it('presents translated features and plans as matching responsive component cards', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const locale = TestBed.inject(LocaleService);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const disclosure = host.querySelector('[data-project-id="homelab"] details') as HTMLDetailsElement;
    disclosure.open = true;
    fixture.detectChanges();
    const infrastructure = fixture.componentInstance.projects[0].infrastructure!;
    const implemented = host.querySelector('.homelab-details > .component-list') as HTMLElement;
    const cards = host.querySelector('.homelab-details > .detail-cards.component-list') as HTMLElement;
    const features = cards?.querySelector('section.key-features') as HTMLElement;
    const planned = cards?.querySelector('section.planned-work') as HTMLElement;
    expect(implemented.querySelectorAll(':scope > section').length).toBe(8);
    expect(cards?.querySelectorAll(':scope > section').length).toBe(2);
    expect(features?.querySelector('h5')).toBeTruthy();
    expect(planned?.querySelector('h5')).toBeTruthy();
    for (const language of ['es', 'en'] as const) {
      locale.setLocale(language);
      fixture.detectChanges();
      expect(features.querySelector('h5')?.textContent?.trim()).toBe(locale.translate('Características destacadas'));
      expect(planned.querySelector('h5')?.textContent?.trim()).toBe(locale.translate('Planificado / pendiente'));
      expect(Array.from(features.querySelectorAll('li'), li => li.textContent?.trim())).toEqual(infrastructure.features.map(value => locale.translate(value)));
      expect(Array.from(planned.querySelectorAll('li'), li => li.textContent?.trim())).toEqual(infrastructure.planned.map(value => locale.translate(value)));
      const backup = implemented.querySelector(':scope > section:nth-child(7)')!;
      expect(Array.from(backup.querySelectorAll('li'), li => li.textContent?.trim())).toEqual(infrastructure.components[6].notes.map(value => locale.translate(value)));
    }
    const reference = implemented.querySelector('section') as HTMLElement;
    const style = (element: Element) => getComputedStyle(element);
    for (const card of [features, planned]) {
      for (const property of ['backgroundColor', 'borderTopWidth', 'borderTopStyle', 'borderTopColor', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'color'] as const) {
        expect(style(card)[property]).withContext(property).toBe(style(reference)[property]);
      }
      for (const property of ['color', 'fontSize', 'fontWeight', 'fontFamily'] as const) {
        expect(style(card.querySelector('h5')!)[property]).withContext(property).toBe(style(reference.querySelector('h5')!)[property]);
      }
    }
    expect(style(implemented).gridTemplateColumns.split(' ').length).toBe(2);
    expect(style(cards).marginTop).toBe(style(implemented).rowGap);
    expect(style(cards).gridTemplateColumns.split(' ').length).toBe(1);
    for (const card of [features, planned]) {
      expect(style(card).gridColumnEnd).toBe('auto');
      expect(style(card.querySelector('ul')!).gridTemplateColumns.split(' ').length).toBe(2);
      expect(style(card).minHeight).toBe('auto');
    }
    // Reuse the compiled component stylesheet in an actual narrow iframe viewport.
    const sheet = Array.from(document.styleSheets).find(sheet => {
      try { return Array.from(sheet.cssRules).some(rule => rule.cssText.includes('.component-list')); } catch { return false; }
    });
    expect(sheet).toBeDefined();
    const frame = document.createElement('iframe');
    frame.style.width = '390px';
    frame.style.height = '100px';
    document.body.appendChild(frame);
    try {
      const doc = frame.contentDocument!;
      const css = doc.createElement('style');
      css.textContent = Array.from(sheet!.cssRules, rule => rule.cssText).join('\n');
      doc.head.appendChild(css);
      const copy = implemented.cloneNode(true) as HTMLElement;
      const detailsCopy = cards.cloneNode(true) as HTMLElement;
      doc.body.append(copy, detailsCopy);
      expect(frame.contentWindow!.innerWidth).toBeGreaterThan(0);
      expect(frame.contentWindow!.innerWidth).toBeLessThanOrEqual(390);
      const mobileStyle = (element: Element) => frame.contentWindow!.getComputedStyle(element);
      expect(mobileStyle(copy).gridTemplateColumns.split(' ').length).toBe(1);
      expect(mobileStyle(detailsCopy).gridTemplateColumns.split(' ').length).toBe(1);
      for (const list of Array.from(detailsCopy.querySelectorAll('ul'))) expect(mobileStyle(list).gridTemplateColumns.split(' ').length).toBe(1);
      const last = copy.querySelector(':scope > section:last-child') as HTMLElement;
      expect(mobileStyle(last).display).toBe('block');
      expect(mobileStyle(last.querySelector('ul')!).gridTemplateColumns.split(' ').length).toBe(1);
    } finally {
      frame.remove();
      fixture.destroy();
    }
  });

  it('spans only an odd final implemented card while gridding only its list at wide widths', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const rendered = host.querySelector('.homelab-details > .component-list') as HTMLElement;
    const sheet = Array.from(document.styleSheets).find(sheet => {
      try { return Array.from(sheet.cssRules).some(rule => rule.cssText.includes('.component-list')); } catch { return false; }
    });
    expect(sheet).toBeDefined();
    const frame = document.createElement('iframe');
    frame.style.width = '768px';
    frame.style.height = '100px';
    document.body.appendChild(frame);
    try {
      const doc = frame.contentDocument!;
      const css = doc.createElement('style');
      css.textContent = Array.from(sheet!.cssRules, rule => rule.cssText).join('\n');
      doc.head.appendChild(css);
      const grid = rendered.cloneNode(true) as HTMLElement;
      grid.querySelector(':scope > section:last-child')?.remove(); // Exercise the existing odd-card rule independently of the new even layout.
      doc.body.appendChild(grid);
      const style = (element: Element) => frame.contentWindow!.getComputedStyle(element);
      const cards = Array.from(grid.querySelectorAll(':scope > section')) as HTMLElement[];
      expect(cards.length).toBe(7);
      cards[6].querySelector('h5')!.textContent = 'Arbitrary final component';
      expect(style(grid).gridTemplateColumns.split(' ').length).toBe(2);
      expect(cards.slice(0, 6).every(card => style(card).gridColumnEnd === 'auto')).toBeTrue();
      expect(cards[6].getBoundingClientRect().width).toBeCloseTo(grid.getBoundingClientRect().width, 0);
      const last = cards[6];
      const title = last.querySelector('h5')!;
      const technologies = last.querySelector('p')!;
      const list = last.querySelector('ul')!;
      expect(style(last).display).toBe('block');
      expect(style(title).gridColumnEnd).toBe('auto');
      expect(style(list).gridTemplateColumns.split(' ').length).toBe(2);
      expect(style(list).display).toBe(style((host.querySelector('.detail-cards ul') as HTMLElement)).display);
      expect(style(list).columnGap).toBe(style((host.querySelector('.detail-cards ul') as HTMLElement)).columnGap);
      expect(last.querySelectorAll('li').length).toBe(5);
      const bounds = (element: Element) => element.getBoundingClientRect();
      expect(bounds(title).width).toBeCloseTo(bounds(last).width - parseFloat(style(last).paddingLeft) - parseFloat(style(last).paddingRight), 0);
      expect(bounds(technologies).width).toBeCloseTo(bounds(title).width, 0);
      expect(bounds(title).bottom).toBeLessThanOrEqual(bounds(technologies).top);
      expect(bounds(technologies).bottom).toBeLessThanOrEqual(bounds(list).top);
      expect(cards.slice(0, 6).every(card => style(card).display === 'block')).toBeTrue();
      cards[6].remove();
      expect(cards[5].getBoundingClientRect().width).toBeLessThan(grid.getBoundingClientRect().width * .6);
      expect(style(cards[5]).display).toBe('block');
      expect(style(cards[5]).gridColumnEnd).toBe('auto');
    } finally {
      frame.remove();
      fixture.destroy();
    }
  });

  it('compiles conceptual connector flow while keeping the public reduced-motion rendering static', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    const card = (fixture.nativeElement as HTMLElement).querySelector('[data-project-id="homelab"]') as HTMLElement;
    (card.querySelector('details') as HTMLDetailsElement).open = true;
    fixture.detectChanges();
    const layers = Array.from(card.querySelectorAll<HTMLElement>('.diagram-layer'));
    expect(layers.length).toBe(9);
    expect(matchMedia('(min-width: 601px)').matches).toBeTrue();
    expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBeTrue();
    const flow = () => layers.map(layer => ({
      style: getComputedStyle(layer, '::after'),
      animation: layer.getAnimations({subtree: true}).find(animation =>
        (animation as CSSAnimation).animationName === 'connector-flow' && (animation.effect as KeyframeEffect)?.pseudoElement === '::after')
    }));
    expect(flow().filter(item => item.style.content !== 'none').length).toBe(8);
    expect(flow().every(item => item.style.animationName === 'none' && !item.animation)).toBeTrue();
    const flatten = (rules: CSSRuleList): CSSRule[] => Array.from(rules).flatMap(rule =>
      'cssRules' in rule ? [rule, ...flatten((rule as CSSGroupingRule).cssRules)] : [rule]);
    const rules = Array.from(document.styleSheets).flatMap(sheet => {
      try { return flatten(sheet.cssRules); } catch { return []; }
    });
    const connectorRule = rules.find(rule => rule instanceof CSSStyleRule &&
      rule.selectorText.includes('.diagram-layer') && rule.selectorText.includes('::after') &&
      rule.cssText.includes('connector-flow')) as CSSStyleRule | undefined;
    expect(connectorRule).toBeDefined();
    // The suppression selector must match the animated selector's specificity.
    expect(rules.some(rule => rule instanceof CSSMediaRule &&
      rule.conditionText.includes('prefers-reduced-motion') &&
      flatten(rule.cssRules).some(nested => nested instanceof CSSStyleRule &&
        nested.selectorText === connectorRule?.selectorText && nested.style.animationName === 'none'))).toBeTrue();
    expect(rules.some(rule => rule instanceof CSSKeyframesRule && rule.name.includes('connector-flow'))).toBeTrue();
    card.classList.add('is-in-view');
    expect(flow().every(item => item.style.animationName === 'none' && !item.animation)).toBeTrue();
    card.classList.remove('is-in-view');
    expect(flow().every(item => item.style.animationName === 'none' && !item.animation)).toBeTrue();
    fixture.destroy();
  });

  it('translates CPU and DRAM energy observability in the English diagram without Spanish leakage', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    TestBed.inject(LocaleService).setLocale('en');
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).querySelectorAll('.diagram-layer')[5]?.textContent || '';
    expect(text).toContain('SMART');
    expect(text).toContain('Intel RAPL');
    expect(text).toContain('CPU and DRAM energy');
    expect(text).not.toContain('energía');
    fixture.destroy();
  });

  it('translates EN → ES → EN without losing independent details state', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const locale = TestBed.inject(LocaleService);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const files = host.querySelectorAll('article');
    const details = Array.from(host.querySelectorAll('details')) as HTMLDetailsElement[];
    details[0].open = true;
    details[2].open = true;
    for (const [language, phrase] of [['en', 'Personal Linux infrastructure on a Dell OptiPlex 3050'], ['es', 'Infraestructura personal Linux en un Dell OptiPlex 3050'], ['en', 'Personal Linux infrastructure on a Dell OptiPlex 3050']] as const) {
      locale.setLocale(language);
      fixture.detectChanges();
      expect(files[0].querySelector('.file-description')?.textContent).toContain(phrase);
      expect(details[0].querySelector('.retained-description')?.textContent).toContain(locale.translate(fixture.componentInstance.projects[0].description));
      expect(details.map(detail => detail.open)).toEqual([true, false, true]);
      expect(files[1].querySelector('.shell-flow rect')).toBeTruthy();
      expect(files[2].querySelector('.habit-calendar')).toBeTruthy();
    }
  });
});
