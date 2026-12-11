import { Component } from '@angular/core';
import { PortfolioService } from '../../services/portfolio.service';
@Component({ selector: 'app-experience', templateUrl: './experience.component.html', styleUrls: ['./experience.component.scss'] })
export class ExperienceComponent {
    constructor(private portfolio: PortfolioService) { }
    readonly experiences = this.portfolio.getExperience();
}
