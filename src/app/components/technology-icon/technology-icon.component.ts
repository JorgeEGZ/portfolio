import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

const LOGOS: ReadonlyMap<string, string> = new Map([
  ['Angular', 'angular'], ['TypeScript', 'typescript'], ['JavaScript', 'javascript'],
  ['HTML5', 'html5'], ['CSS3', 'css3'], ['Tailwind CSS', 'tailwindcss'],
  ['Angular Material', 'angularmaterial'], ['Bootstrap', 'bootstrap'], ['Vue.js', 'vuejs'],
  ['Python', 'python'], ['Django', 'django'], ['FastAPI', 'fastapi'], ['PHP', 'php'],
  ['Rust', 'rust'], ['Rust (proyectos personales)', 'rust'],
  ['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['SQLite', 'sqlite'],
  ['Docker', 'docker'], ['Docker Compose', 'docker'], ['Linux', 'linux'],
  ['Proxmox VE', 'proxmox'], ['Proxmox PVE', 'proxmox'],
  ['Git', 'git'], ['GitHub', 'github'], ['GitLab', 'gitlab'],
  ['Visual Studio Code', 'vscode'], ['Postman', 'postman'],
  ['Swagger / OpenAPI', 'swagger'], ['Jira', 'jira']
]);

@Component({
  selector: 'app-technology-icon',
  standalone: true,
  imports: [CommonModule],
  host: { 'aria-hidden': 'true' },
  template: `<img *ngIf="source; else generic" [src]="source" [attr.data-technology]="technology"
    [class.monochrome]="monochrome" width="18" height="18" alt="">
    <ng-template #generic><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12h8M8 15h4"/></svg></ng-template>`,
  styles: [`:host { display: inline-flex; flex: 0 0 18px; width: 18px; height: 18px; align-items: center; justify-content: center; vertical-align: middle; }
    img, svg { display: block; width: 100%; height: 100%; object-fit: contain; }
    .monochrome { filter: brightness(0) invert(1); }
    svg { fill: none; stroke: var(--accent); stroke-width: 1.5; }`]
})
export class TechnologyIconComponent {
  @Input() technology = '';
  get source(): string | null {
    const slug = LOGOS.get(this.technology);
    return slug ? `assets/icons/technology/${slug}.svg` : null;
  }
  get monochrome(): boolean {
    return ['django', 'rust', 'github'].includes(LOGOS.get(this.technology) ?? '');
  }
}
