import { Component, OnDestroy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { PortfolioService } from '../../services/portfolio.service';
import { LocaleService } from '../../i18n/locale.service';
@Component({ selector: 'app-contact', templateUrl: './contact.component.html', styleUrls: ['./contact.component.scss'] })
export class ContactComponent implements OnDestroy {
    readonly contactInfo = this.portfolio.getContactInfo();
    formData = { name: '', email: '', subject: '', message: '' };
    contactOpen = false;
    opening = false;
    feedback = '';
    private timer?: ReturnType<typeof setTimeout>;
    constructor(private portfolio: PortfolioService, private readonly locales: LocaleService) { }
    sendMessage(form: NgForm): void {
        if (this.opening)
            return;
        if (form.invalid || Object.values(this.formData).some(value => !value.trim())) {
            form.control.markAllAsTouched();
            this.feedback = 'Revisá los campos: todos son obligatorios y deben contener texto válido.';
            return;
        }
        this.opening = true;
        this.feedback = 'Abriendo tu cliente de correo. El mensaje no se ha enviado desde este sitio: revisalo y envialo allí. Si no se abre, usá el enlace de correo.';
        const body = `${this.locales.translate('Nombre')}: ${this.formData.name.trim()}\n${this.locales.translate('Email')}: ${this.formData.email.trim()}\n\n${this.formData.message.trim()}`;
        window.location.href = `mailto:${this.contactInfo.email}?subject=${encodeURIComponent(this.formData.subject.trim())}&body=${encodeURIComponent(body)}`;
        this.timer = setTimeout(() => { this.opening = false; }, 2000);
    }
    ngOnDestroy(): void { if (this.timer)
        clearTimeout(this.timer); }
}
