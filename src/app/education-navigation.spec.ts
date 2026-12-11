import { LocaleService } from './i18n/locale.service';
import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { EducationComponent } from './components/education/education.component';

const readingOrder = ['hero', 'about', 'experience', 'projects', 'education', 'skills', 'capabilities', 'contact'];

describe('Always-visible education and synchronized navigation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  it('shows both complete academic records without a more/less disclosure', () => {
    const fixture = TestBed.createComponent(EducationComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('details')).toBeNull();
    expect(host.querySelector('summary')).toBeNull();
    expect(host.querySelectorAll('article').length).toBe(2);
    expect(host.innerText).toContain('Ingeniería de Sistemas');
    expect(host.innerText).toContain('Corporación Unificada Nacional de Educación Superior (CUN).');
    expect(host.innerText).toContain('próximo a cursar décimo semestre');
    expect(host.innerText).toContain('Tecnólogo en Análisis y Desarrollo de Software');
    expect(host.innerText).toContain('SENA.');
    expect(host.innerText).toContain('Finalizado en 2025.');
    expect(host.textContent).not.toContain('Ver más');
    expect(host.textContent).not.toContain('Ver menos');
  });

  it('gives Education and Skills separate full-width rows in the existing reading order', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const education = host.querySelector('#education')!;
    const skills = host.querySelector('#skills')!;
    for (const section of [education, skills]) {
      expect(getComputedStyle(section).gridColumnStart).toBe('1');
      expect(getComputedStyle(section).gridColumnEnd).toBe('-1');
      expect(getComputedStyle(section).alignSelf).toBe('start');
    }
    expect(education.compareDocumentPosition(skills) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('numbers Education, Skills and Capabilities according to their actual reading order', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('#education .module-label')!.textContent!.trim()).toMatch(/^05 \/ EDUCATION/);
    expect(host.querySelector('#skills .module-label')!.textContent!.trim()).toMatch(/^06 \/ TECH STACK/);
    expect(host.querySelector('#capabilities .module-label')!.textContent!.trim()).toMatch(/^07 \/ SYSTEM CAPABILITIES/);
    expect(host.querySelector('#contact .module-label')!.textContent!.trim()).toMatch(/^08 \/ CONTACT/);
  });

  it('orders all eight sidebar destinations exactly like the main sections', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(Array.from(host.querySelectorAll('main > section')).map(section => section.id)).toEqual(readingOrder);
    const rail = Array.from(host.querySelectorAll('.rail-nav a')) as HTMLAnchorElement[];
    expect(rail.map(link => link.getAttribute('href'))).toEqual(readingOrder.map(id => '#' + id));
    (host.querySelector('#menu-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();
    const links = Array.from(host.querySelectorAll('#main-navigation a')) as HTMLAnchorElement[];
    expect(links.map(link => link.getAttribute('href'))).toEqual(readingOrder.map(id => '#' + id));
    expect(links.map(link => link.textContent!.trim()).filter(Boolean).length).toBe(8);
  });
});
