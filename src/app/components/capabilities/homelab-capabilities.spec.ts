import { CommonModule } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { LocaleService } from '../../i18n/locale.service';
import { CapabilitiesComponent } from './capabilities.component';

describe('Homelab capabilities public disclosure', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CommonModule, TranslatePipe], declarations: [CapabilitiesComponent] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('preserves the six prior areas and appends six personal areas with a live count', () => {
    const fixture = TestBed.createComponent(CapabilitiesComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const details = host.querySelector('details.supplemental') as HTMLDetailsElement;
    expect(details.open).toBeTrue();
    expect(host.querySelector('.summary-hint')?.textContent).toContain('Explorar 12 áreas');
    const cards = Array.from(host.querySelectorAll('.capability-grid article'));
    expect(cards.length).toBe(12);
    const original = [
      ['Full Stack Development', 'Práctica profesional', 'Desarrollo de aplicaciones web integrando interfaces, lógica de negocio y persistencia.'],
      ['REST API Development', 'Práctica profesional', 'Diseño e integración de servicios para conectar aplicaciones y procesos.'],
      ['Infrastructure & DevOps', 'Práctica profesional', 'Administración de infraestructura y automatización de flujos de desarrollo.'],
      ['Software Automation', 'Práctica profesional', 'Automatización de procesos para reducir tareas manuales repetitivas.'],
      ['Software Engineering', 'Práctica profesional', 'Diseño de soluciones mantenibles con atención a la arquitectura y calidad del código.'],
      ['Concurrent Systems Exploration', 'Exploración', 'Interés y aprendizaje en coordinación de procesos y sistemas concurrentes.']
    ];
    original.forEach(([name, kind, detail], index) => {
      expect(cards[index].querySelector('h3')?.textContent?.trim()).toBe(name);
      expect(cards[index].querySelector('.category')?.textContent?.trim()).toBe(kind);
      expect(cards[index].querySelector('p')?.textContent?.trim()).toBe(detail);
    });
    cards.slice(6).forEach((card, index) => {
      expect(card.querySelector('.category')?.textContent).toContain('Práctica personal — Homelab');
      expect(card.querySelector('.kicker')?.textContent).toContain(`CAP_0${index + 7}`);
      expect(card.textContent).not.toContain('Práctica profesional');
    });
    expect(cards[11].textContent).toContain('pruebas parciales de restauración; sin validación integral');
    details.querySelector('summary')!.click(); fixture.detectChanges();
    expect(details.open).toBeFalse();
    details.querySelector('summary')!.click(); fixture.detectChanges();
    expect(details.open).toBeTrue();
  });

  it('translates six personal details and count across locales without resetting collapsed state', () => {
    const fixture = TestBed.createComponent(CapabilitiesComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const details = host.querySelector('details') as HTMLDetailsElement;
    details.querySelector('summary')!.click(); fixture.detectChanges();
    const locale = TestBed.inject(LocaleService);
    locale.setLocale('en'); fixture.detectChanges();
    expect(details.open).toBeFalse();
    expect(host.querySelector('.summary-hint')?.textContent).toContain('Explore 12 areas');
    const cards = Array.from(host.querySelectorAll('.capability-grid article'));
    expect(cards.length).toBe(12);
    expect(cards[0].querySelector('.category')?.textContent).toContain('Professional practice');
    expect(cards[6].querySelector('h3')?.textContent).toContain('Systems Administration');
    cards.slice(6).forEach(card => expect(card.querySelector('.category')?.textContent).toContain('Personal practice — Homelab'));
    expect(cards[11].querySelector('p')?.textContent).toContain('partial restoration tests; no full recovery validation');
    locale.setLocale('es'); fixture.detectChanges();
    expect(details.open).toBeFalse();
    expect(host.querySelector('.summary-hint')?.textContent).toContain('Explorar 12 áreas');
    locale.setLocale('en'); fixture.detectChanges();
    expect(details.open).toBeFalse();
    expect(host.querySelector('.summary-hint')?.textContent).toContain('Explore 12 areas');
  });
});
