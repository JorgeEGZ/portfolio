import { TestBed } from '@angular/core/testing';
import { PortfolioService } from '../services/portfolio.service';
import { HOMELAB_CAPABILITIES, HOMELAB_PROJECT, HOMELAB_SKILL_GROUPS } from './homelab.data';

describe('Public Homelab portfolio contract', () => {
  let service: PortfolioService;
  beforeEach(() => { TestBed.configureTestingModule({}); service = TestBed.inject(PortfolioService); });

  it('exposes the three personal projects in the specified order and preserves legacy cards', () => {
    const projects = service.getProjects();
    expect(projects.map(({id, title}) => [id, title])).toEqual([
      ['homelab', 'Homelab Infrastructure'], ['shell', 'Project Shell'], ['habitflow', 'HabitFlow']
    ]);
    expect(projects[0]).toBe(HOMELAB_PROJECT);
    expect(projects[1].technologies).toEqual(['Rust', 'Tokio', 'SQLite', 'Rusqlite', 'Git']);
    expect(projects[1].status).toBe('En desarrollo / Prototipo experimental');
    expect(projects[1].scope).toContain('Runtime experimental con proveedores de modelos simulados; sin integraciones reales confirmadas.');
    expect(projects[2].technologies).toEqual(['Python', 'FastAPI', 'Vue.js', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'Docker']);
    expect(projects[2].status).toBe('En desarrollo');
    expect(projects[2].scope).toContain('Autenticación y gestión de sesiones: alcance futuro, pendiente de validar.');
  });

  it('publishes only the seven representative card technologies and exact identity and overview', () => {
    const p = service.getProjects()[0];
    expect([p.subtitle, p.category, p.status, p.description]).toEqual([
      'Self-Hosted Infrastructure & DevOps Lab', 'Infraestructura, DevOps y administración de sistemas',
      'Operativo, en evolución continua',
      'Infraestructura personal Linux operativa en un Dell OptiPlex 3050, con servicios contenerizados, acceso privado, observabilidad de hardware y energía, seguridad y backups cifrados.'
    ]);
    expect(p.technologies).toEqual(['Oracle Linux', 'Docker', 'Nginx', 'Prometheus', 'Grafana', 'Tailscale', 'Restic']);
    expect(p.infrastructure?.code).toBe('PRJ_001');
    expect(p.infrastructure?.startedAt).toBe('Diciembre de 2026');
    expect(p.infrastructure?.overview).toHaveSize(3);
    expect(p.infrastructure?.overview.join(' ')).toContain('Dell OptiPlex 3050');
  });

  it('publishes only confirmed Dell hardware and separates implemented energy monitoring from pending validation', () => {
    const p = service.getProjects()[0];
    const d = p.infrastructure!;
    expect(d.hardware).toEqual([
      {label:'Equipo',value:'Dell OptiPlex 3050'}, {label:'Procesador',value:'Intel Core i5-7500T'},
      {label:'CPU',value:'4 núcleos / 4 hilos'}, {label:'Memoria RAM',value:'16 GB'},
      {label:'Almacenamiento principal',value:'SSD NVMe de 256 GB'},
      {label:'Almacenamiento secundario',value:'HDD HGST de 1 TB'},
      {label:'Sistema operativo',value:'Oracle Linux 9.9'}, {label:'Sistema de archivos',value:'XFS'}
    ]);
    expect(d.components).toHaveSize(8);
    expect(d.components[7].technologies).toEqual(['SMART','Intel RAPL','Grafana']);
    expect(d.features).toHaveSize(13);
    expect(d.planned).toHaveSize(6);
    expect(d.planned).toContain('Validación de la ejecución programada de backups');
    expect(d.layers[5].technologies).toContain('Intel RAPL');
    expect(JSON.stringify(p)).not.toMatch(/Lenovo|AMD A6|SMARTD|Lynis|Migración del almacenamiento|7 copias diarias/);
  });

  it('lists implemented components, planned work and conceptual layers without conflating restoration validation', () => {
    const d = service.getProjects()[0].infrastructure!;
    expect(d.components.map(c => c.title)).toEqual(['Administración de sistemas','Contenedores','Redes y acceso remoto','Bases de datos','Monitorización y observabilidad','Seguridad y auditoría','Backups y recuperación','Monitorización de hardware y energía']);
    expect(d.components[0].technologies).toEqual(['Oracle Linux 9.9','Systemd','Bash','Cockpit','XFS']);
    expect(d.components[6].notes).toContain('Backups automatizados mediante timers de systemd.');
    expect(d.components[6].notes).toContain('Políticas de retención de backups.');
    expect(d.components[6].notes).toContain('Pruebas aisladas de restauración parcial.');
    expect(d.components[7].notes).toEqual(['Monitorización de la salud de discos.','Monitorización del consumo energético.','Métricas de potencia del paquete CPU y DRAM.','Panel de monitorización energética en Grafana.']);
    expect(d.features).toEqual(service.getProjects()[0].scope);
    expect(d.planned).toEqual(['Automatización de infraestructura con Ansible','Integración de pipelines CI/CD','Validación integral de recuperación ante desastres','Remediación de vulnerabilidades y mejoras de seguridad','Validación de la ejecución programada de backups','Optimización continua de la infraestructura']);
    expect(d.layers).toHaveSize(9);
    expect(d.layers[5].technologies).toEqual(['Prometheus','Grafana','Node Exporter','Uptime Kuma','SMART','Intel RAPL','energía CPU y DRAM']);
  });

  it('uses canonical Spanish labels and includes database and notification practice in personal skills', () => {
    const project = service.getProjects()[0];
    expect(project.infrastructure!.components.map(c => c.title)).toEqual([
      'Administración de sistemas','Contenedores','Redes y acceso remoto','Bases de datos',
      'Monitorización y observabilidad','Seguridad y auditoría','Backups y recuperación','Monitorización de hardware y energía'
    ]);
    expect(project.infrastructure!.layers[8].title).toBe('Copias de seguridad');
    expect(HOMELAB_CAPABILITIES.map(c => c.name)).toEqual(HOMELAB_SKILL_GROUPS.map(s => s.title));
    expect(HOMELAB_SKILL_GROUPS[1].technologies).toEqual(['Docker','Docker Compose','Portainer','PostgreSQL','Redis']);
    expect(HOMELAB_SKILL_GROUPS[3].technologies).toEqual(['Prometheus','Grafana','Node Exporter','Uptime Kuma','Telegram','SMART','Intel RAPL']);
    expect(HOMELAB_SKILL_GROUPS[1].note).toContain('Práctica personal — Homelab');
    expect(HOMELAB_SKILL_GROUPS[3].note).toContain('Práctica personal — Homelab');
    expect(project.technologies).toEqual(['Oracle Linux','Docker','Nginx','Prometheus','Grafana','Tailscale','Restic']);
    expect(project.infrastructure!.planned).toContain('Automatización de infraestructura con Ansible');
    expect(HOMELAB_SKILL_GROUPS.flatMap(group => group.technologies)).not.toContain('Ansible');
  });

  it('appends six explicitly personal skill groups and six capabilities without rewriting professional records', () => {
    const skills = service.getSkills();
    expect(skills.length).toBe(12);
    expect(skills.slice(6)).toEqual(HOMELAB_SKILL_GROUPS);
    expect(skills.slice(0,6).map(s => s.title)).toEqual(['Frontend','Backend','Bases de datos','DevOps e infraestructura','Herramientas de desarrollo','Ingeniería de software']);
    expect(skills[1].note).toBe('Python, Django y PHP: experiencia profesional. FastAPI y Rust: proyectos personales.');
    expect(skills[3].technologies).toContain('Proxmox VE');
    expect(skills[3].note).toBe('AWS: conocimientos básicos; sin atribuir experiencia avanzada.');
    expect(HOMELAB_SKILL_GROUPS.map(s => s.title)).toEqual(['Administración de sistemas','Infraestructura y DevOps','Redes','Monitorización y observabilidad','Seguridad','Backups y recuperación']);
    expect(HOMELAB_SKILL_GROUPS.every(s => s.note?.includes('Homelab') && s.note?.includes('personal'))).toBeTrue();
    expect(HOMELAB_CAPABILITIES).toHaveSize(6);
    expect(HOMELAB_CAPABILITIES.every(c => c.kind === 'Práctica personal — Homelab' && !!c.detail)).toBeTrue();
    expect(service.getExperience().map(e => e.technologies)).toEqual([
      ['Angular','TypeScript','Python','Django','PostgreSQL','Docker','Linux','Git','Proxmox VE','AWS básico','GitLab'],
      ['Angular','TypeScript','Python','Django','PostgreSQL','Docker','Linux','Git','Proxmox VE','AWS básico','GitLab'],
      ['Angular','PHP','MySQL','Docker','Git','Scrum','UML']
    ]);
  });
});
