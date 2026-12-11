import { Component } from '@angular/core';
import { PortfolioService } from '../../services/portfolio.service';
@Component({ selector: 'app-footer', templateUrl: './footer.component.html', styleUrls: ['./footer.component.scss'] })
export class FooterComponent {
    constructor(private portfolio: PortfolioService) { }
    readonly year = new Date().getFullYear();
    readonly contact = this.portfolio.getContactInfo();
}
