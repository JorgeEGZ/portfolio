import { Component } from '@angular/core';
import { PortfolioService } from '../../services/portfolio.service';
@Component({ selector: 'app-projects', templateUrl: './projects.component.html', styleUrls: ['./projects.component.scss'] })
export class ProjectsComponent {
    constructor(private portfolio: PortfolioService) { }
    readonly projects = this.portfolio.getProjects();
    projectOpen: Record<string, boolean> = {};
}
