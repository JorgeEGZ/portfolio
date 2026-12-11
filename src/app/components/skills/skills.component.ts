import { SkillGroup } from '../../models/portfolio.models';
import { Component } from '@angular/core';
import { PortfolioService } from '../../services/portfolio.service';
@Component({ selector: 'app-skills', templateUrl: './skills.component.html', styleUrls: ['./skills.component.scss'] })
export class SkillsComponent {
    constructor(private portfolio: PortfolioService) { }
    readonly groups = this.portfolio.getSkills();
    previewTechnologies(group: SkillGroup): string[] {
        return group.technologies.slice(0, 3).map(technology =>
            group.title === 'DevOps e infraestructura' && technology === 'Docker Compose'
                ? 'Proxmox PVE' : technology);
    }
}
