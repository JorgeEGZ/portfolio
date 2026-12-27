import { Component, Input } from '@angular/core';
import { InfrastructureDetails } from '../../models/portfolio.models';

@Component({selector: 'app-homelab-illustration', templateUrl: './homelab-illustration.component.html', styleUrls: ['./homelab-illustration.component.scss']})
export class HomelabIllustrationComponent {
  @Input() layers: InfrastructureDetails['layers'] = [];
}
