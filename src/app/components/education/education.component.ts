import { Component } from '@angular/core';
@Component({ selector: 'app-education', templateUrl: './education.component.html', styleUrls: ['./education.component.scss'] })
export class EducationComponent {
  readonly programs = [
    {
      status: 'EN CURSO', title: 'Ingeniería de Sistemas',
      institution: 'Corporación Unificada Nacional de Educación Superior (CUN).',
      shortInstitution: 'CUN', progress: 'En curso, próximo a cursar décimo semestre.',
      overview: 'Próximo a cursar décimo semestre'
    },
    {
      status: 'FINALIZADA EN 2025', title: 'Tecnólogo en Análisis y Desarrollo de Software',
      institution: 'SENA.', shortInstitution: 'SENA',
      progress: 'Finalizado en 2025.', overview: 'Finalizado en 2025'
    }
  ] as const;
}
