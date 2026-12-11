import { FormsModule, NgForm } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContactComponent } from './contact.component';
import { PortfolioService } from '../../services/portfolio.service';
import { LocaleService } from '../../i18n/locale.service';
import { TranslatePipe } from '../../i18n/translate.pipe';

describe('ContactComponent form integration', () => {
  const contactInfo = {
    email: 'test@example.org', phone: '+57 300 123 4567', location: 'Cali, Colombia',
    socialLinks: { linkedin: 'https://example.org/linkedin', github: 'https://example.org/github', whatsapp: 'https://example.org/whatsapp' }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactComponent],
      imports: [FormsModule, TranslatePipe],
      providers: [{ provide: PortfolioService, useValue: { getContactInfo: () => contactInfo } }]
    }).compileComponents();
    TestBed.inject(LocaleService).setLocale('es');
  });

  async function setup() {
    const fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const form = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    function type(id: string, value: string) {
      const input = fixture.nativeElement.querySelector(`#${id}`) as HTMLInputElement | HTMLTextAreaElement;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    }
    return { fixture, form, type };
  }

  it('opens the headline native composer while keeping direct channels available when closed', async () => {
    const { fixture } = await setup();
    const host = fixture.nativeElement as HTMLElement;
    const details = host.querySelector('details.contact-composer') as HTMLDetailsElement;
    expect(host.querySelectorAll('details.contact-composer').length).toBe(1);
    const summary = details.querySelector('summary') as HTMLElement;
    expect(summary.querySelector('h2')?.textContent?.trim()).toBe('Construyamos algo juntos');
    expect(host.querySelectorAll('h2').length).toBe(1);
    expect(details.open).toBeTrue();
    const channel = host.querySelector('.channel') as HTMLElement;
    expect(channel.closest('details')).toBeNull();
    expect(channel.querySelector('.location')?.textContent).toContain('Cali, Colombia');
    expect(channel.querySelector('a[href="mailto:test@example.org"]')).toBeTruthy();
    for (const href of Object.values(contactInfo.socialLinks)) {
      expect(channel.querySelector(`a[href="${href}"]`)).toBeTruthy();
    }
    summary.focus();
    expect(document.activeElement).toBe(summary);
    summary.click();
    fixture.detectChanges();
    expect(details.open).toBeFalse();
    summary.click();
    fixture.detectChanges();
    expect(details.open).toBeTrue();
    const metadata = details.querySelector('.channel-details') as HTMLElement;
    expect(metadata.textContent).toContain('Modalidad remota de interés · Disponibilidad inmediata');
    expect(metadata.textContent).toContain(contactInfo.email);
    expect(metadata.textContent).toContain(contactInfo.phone);
    for (const href of [`mailto:${contactInfo.email}`, `tel:${contactInfo.phone.replaceAll(' ', '')}`, ...Object.values(contactInfo.socialLinks)]) {
      expect(metadata.querySelector(`a[href="${href}"]`)).toBeTruthy();
    }
    for (const id of ['name', 'email', 'subject', 'message']) {
      expect(details.querySelector(`label[for="${id}"]`)?.textContent?.trim()).toBeTruthy();
      expect(details.querySelector(`#${id}`)).toBeTruthy();
    }
    expect(details.querySelector('button[type="submit"]')).toBeTruthy();
    summary.click();
    fixture.detectChanges();
    expect(details.open).toBeFalse();
    expect(channel.querySelector('a[href="mailto:test@example.org"]')).toBeTruthy();
  });

  it('shows required errors after an empty submit without attempting to open email', async () => {
    const { fixture, form } = await setup();
    const component = fixture.componentInstance;
    (fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(form.submitted).toBeTrue();
    expect(form.invalid).toBeTrue();
    expect(fixture.nativeElement.querySelectorAll('.field .error').length).toBe(4);
    expect(fixture.nativeElement.querySelector('#email').getAttribute('aria-invalid')).toBe('true');
    expect(component.feedback).toBe('Revisá los campos: todos son obligatorios y deben contener texto válido.');
    expect(component.opening).toBeFalse();
    expect(component.formData).toEqual({ name: '', email: '', subject: '', message: '' });
  });

  it('rejects a malformed email and whitespace-only fields through actual user input', async () => {
    const { fixture, form, type } = await setup();
    type('name', '   ');
    type('email', 'not-an-email');
    type('subject', '   ');
    type('message', '   ');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(form.invalid).toBeTrue();
    (fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.field .error').length).toBe(4);
    expect(fixture.componentInstance.opening).toBeFalse();
    expect(fixture.componentInstance.formData).toEqual({ name: '   ', email: 'not-an-email', subject: '   ', message: '   ' });
  });

  it('accepts populated fields and keeps the existing direct email and phone links', async () => {
    const { fixture, form, type } = await setup();
    type('name', 'Ada');
    type('email', 'ada@example.org');
    type('subject', 'Proyecto');
    type('message', 'Hablemos');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(form.valid).toBeTrue();
    expect((fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement).disabled).toBeFalse();
    expect(fixture.nativeElement.querySelector('#email').getAttribute('aria-invalid')).toBe('false');
    expect((fixture.nativeElement.querySelector('a[href="mailto:test@example.org"]') as HTMLAnchorElement)).toBeTruthy();
    expect((fixture.nativeElement.querySelector('a[href="tel:+573001234567"]') as HTMLAnchorElement)).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#form-help').textContent).toContain('No envía mensajes');
  });
});
