import { Component } from '@angular/core';
import { HOMELAB_CAPABILITIES } from '../../data/homelab.data';
@Component({selector:'app-capabilities',templateUrl:'./capabilities.component.html',styleUrls:['./capabilities.component.scss']})
export class CapabilitiesComponent {
  readonly areas=[
    {name:'Full Stack Development',kind:'Práctica profesional',detail:'Desarrollo de aplicaciones web integrando interfaces, lógica de negocio y persistencia.'},
    {name:'REST API Development',kind:'Práctica profesional',detail:'Diseño e integración de servicios para conectar aplicaciones y procesos.'},
    {name:'Infrastructure & DevOps',kind:'Práctica profesional',detail:'Administración de infraestructura y automatización de flujos de desarrollo.'},
    {name:'Software Automation',kind:'Práctica profesional',detail:'Automatización de procesos para reducir tareas manuales repetitivas.'},
    {name:'Software Engineering',kind:'Práctica profesional',detail:'Diseño de soluciones mantenibles con atención a la arquitectura y calidad del código.'},
    {name:'Concurrent Systems Exploration',kind:'Exploración',detail:'Interés y aprendizaje en coordinación de procesos y sistemas concurrentes.'},
    ...HOMELAB_CAPABILITIES
  ] as const;
}