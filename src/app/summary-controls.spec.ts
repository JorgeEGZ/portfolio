import { LocaleService } from './i18n/locale.service';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { ContactComponent } from './components/contact/contact.component';
import { EducationComponent } from './components/education/education.component';
import { ExperienceComponent } from './components/experience/experience.component';
import { ProjectsComponent } from './components/projects/projects.component';

describe('Requested summary controls and copy', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });
  function mount<T>(component: Type<T>) {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    return fixture;
  }

  it('keeps contact heading visible and form mounted across native open/close', () => {
    const fixture = mount(ContactComponent);
    const details = fixture.nativeElement.querySelector('.contact-composer') as HTMLDetailsElement;
    const summary = details.querySelector('summary')!;
    expect(fixture.nativeElement.querySelector('h2').innerText).toContain('Construyamos algo juntos');
    expect(details.open).toBeFalse();
    expect(details.querySelector('form')).not.toBeNull();
    summary.click();
    expect(details.open).toBeTrue();
    summary.click();
    expect(details.open).toBeFalse();
  });

  it('shows both full academic records without a disclosure', () => {
    const host = mount(EducationComponent).nativeElement as HTMLElement;
    expect(host.querySelector('h2')!.closest('details')).toBeNull();
    expect(host.querySelectorAll('article').length).toBe(2);
    expect(host.querySelector('details, summary, button')).toBeNull();
    expect(host.innerText).toContain('Corporación Unificada Nacional de Educación Superior (CUN).');
    expect(host.innerText).toContain('próximo a cursar décimo semestre');
    expect(host.innerText).toContain('SENA.');
    expect(host.innerText).toContain('Finalizado en 2025.');
    expect(host.innerText).not.toContain('Ver más');
    expect(host.innerText).not.toContain('Ver menos');
  });

  it('changes each project action to Ocultar detalles del proyecto only while expanded', async () => {
    const fixture = mount(ProjectsComponent);
    const details = Array.from(fixture.nativeElement.querySelectorAll('details')) as HTMLDetailsElement[];
    expect(details.length).toBe(3);
    for (const [index, disclosure] of details.entries()) {
      const summary = disclosure.querySelector('summary')!;
      expect(summary.innerText).toContain('Ver detalles del proyecto');
      expect(summary.getAttribute('aria-label')).toContain(fixture.componentInstance.projects[index].title);
      expect(summary.innerText).not.toContain('Ver menos');
      summary.click(); await new Promise(resolve => setTimeout(resolve, 30)); fixture.detectChanges();
      expect(disclosure.open).toBeTrue();
      expect(summary.innerText).toContain('Ocultar detalles del proyecto');
      expect(summary.innerText).not.toContain('Ver detalles del proyecto');
      details.forEach((other, otherIndex) => {
        if (otherIndex !== index) expect(other.open).toBeFalse();
      });
      summary.click(); await new Promise(resolve => setTimeout(resolve, 30)); fixture.detectChanges();
      expect(summary.innerText).toContain('Ver detalles del proyecto');
    }
  });

  it('omits the two additional project-detail paragraphs while preserving the separate status chips', () => {
    const fixture = mount(ProjectsComponent);
    const host = fixture.nativeElement as HTMLElement;
    const cards = Array.from(host.querySelectorAll('.technical-file'));
    expect(cards.length).toBe(3);
    const legacyCards = ['shell', 'habitflow'].map(id => host.querySelector(`[data-project-id="${id}"]`)!);
    legacyCards.forEach(card => {
      const details = card.querySelector('details')!;
      details.querySelector('summary')!.click();
      expect(details.innerText).not.toContain('Implementación pendiente de verificación; los elementos de alcance no representan entregas completadas.');
      expect(details.innerText).not.toContain('Repositorio pendiente de verificación; no se publica un enlace sin confirmar.');
      expect(details.querySelectorAll('.detail-grid li').length).toBeGreaterThan(0);
      expect(card.querySelector('.file-state')!.textContent).toMatch(/En desarrollo|Prototipo/);
    });
  });

  it('shows the user-confirmed current experience period without the pending-end-date text', () => {
    const fixture = mount(ExperienceComponent);
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Abril de 2026 – Actualidad');
    expect(text).not.toContain('fecha de finalización pendiente de confirmar');
  });

  it('removes only the requested project banners while retaining development/prototype states', () => {
    const fixture = mount(ProjectsComponent);
    const host = fixture.nativeElement as HTMLElement;
    host.querySelectorAll('details summary').forEach(summary => (summary as HTMLElement).click());
    expect(host.textContent).not.toContain('Dos líneas de trabajo en evolución · alcance no equivale a entrega.');
    expect(host.textContent).not.toContain('Implementación de funcionalidades pendiente de verificación. No es una entrega terminada.');
    expect(host.innerText).toContain('En desarrollo');
    expect(host.innerText).toContain('Prototipo');
    expect(host.innerText).not.toContain('Repositorio pendiente de verificación');
  });
});
