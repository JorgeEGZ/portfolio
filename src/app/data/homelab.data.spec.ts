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
      'Laboratorio personal de infraestructura Linux autogestionada, enfocado en el despliegue de servicios contenerizados, redes privadas, observabilidad, seguridad y recuperación de datos.'
    ]);
    expect(p.technologies).toEqual(['Oracle Linux', 'Docker', 'Nginx', 'Prometheus', 'Grafana', 'Tailscale', 'Restic']);
    expect(p.infrastructure?.code).toBe('PRJ_001');
    expect(p.infrastructure?.startedAt).toBe('Diciembre de 2026');
    expect(p.infrastructure?.overview).toEqual([
      'Diseño, implementación y administración de un laboratorio personal de infraestructura sobre Oracle Linux, reutilizando hardware existente para construir un entorno funcional de servicios autogestionados.',
      'El proyecto integra contenedores Docker, bases de datos, proxy inverso, conectividad privada, monitorización de recursos, auditoría de seguridad y estrategias de respaldo local y remoto.',
      'Su objetivo es fortalecer conocimientos prácticos en administración de sistemas Linux, DevOps, redes, observabilidad, seguridad y continuidad operativa mediante una infraestructura real en constante evolución.'
    ]);
  });

  it('includes all eight hardware facts and implemented component groups with recovery limits', () => {
    const data = service.getProjects()[0].infrastructure!;
    expect(data.hardware).toEqual([
      {label:'Equipo',value:'Lenovo G40-45'}, {label:'Procesador',value:'AMD A6-6310, 4 núcleos y 4 hilos'},
      {label:'Memoria RAM',value:'8 GB'}, {label:'Almacenamiento',value:'HDD SATA de 500 GB'},
      {label:'Sistema operativo',value:'Oracle Linux 9.9'}, {label:'Sistema de archivos',value:'XFS'},
      {label:'Gestión de almacenamiento',value:'LVM'}, {label:'Conectividad',value:'Wi-Fi'}
    ]);
    expect(data.components.map(c => c.title)).toEqual(['Administración de sistemas','Contenedores','Redes y acceso remoto','Bases de datos','Monitorización y observabilidad','Seguridad y auditoría','Backups y recuperación']);
    expect(data.components.map(c => c.technologies)).toEqual([
      ['Oracle Linux','Systemd','Bash','Cockpit','LVM','XFS','SMARTD'],
      ['Docker','Docker Compose','Portainer'], ['Nginx Reverse Proxy','Tailscale','SSH'],
      ['PostgreSQL','Redis'], ['Prometheus','Grafana','Node Exporter','Uptime Kuma'],
      ['SELinux','Firewalld','SSH hardening','Auditd','AIDE','Trivy','Lynis'],
      ['Restic','Rclone','Google Drive']
    ]);
    expect(data.components.map(c => c.notes)).toEqual([
      [], ['Administración de servicios contenerizados.'],
      ['Acceso remoto mediante red privada.','Servicios internos sin exposición pública directa.'], [],
      ['Monitorización de recursos del servidor.','Monitorización de disponibilidad de servicios.','Notificaciones mediante Telegram.'],
      ['Verificación de integridad de archivos.','Auditoría de seguridad y análisis de vulnerabilidades.'],
      ['Copias de seguridad locales.','Copias de bases de datos y configuraciones.','Almacenamiento remoto mediante Google Drive.','Snapshots cifrados.','Políticas de retención: 7 copias diarias, 4 semanales y 3 mensuales.','Pruebas aisladas de restauración de servicios y datos.']
    ]);
    expect(data.components[6].notes).toContain('Políticas de retención: 7 copias diarias, 4 semanales y 3 mensuales.');
    expect(data.components[6].notes).toContain('Pruebas aisladas de restauración de servicios y datos.');
    expect(data.components[2].notes).toContain('Servicios internos sin exposición pública directa.');
  });

  it('separates eleven implemented features from five planned improvements and describes nine conceptual layers', () => {
    const d = service.getProjects()[0].infrastructure!;
    expect(d.features).toEqual(['Infraestructura autogestionada','Administración de sistemas Linux','Orquestación mediante Docker Compose','Conectividad privada y acceso remoto','Proxy inverso','Monitorización y observabilidad','Verificación de integridad del sistema','Auditoría y análisis de seguridad','Copias de seguridad cifradas','Pruebas parciales de restauración','Reutilización de hardware']);
    expect(d.planned).toEqual(['Automatización de infraestructura con Ansible','Integración de pipelines CI/CD','Migración del almacenamiento HDD a SSD','Validación integral de recuperación ante desastres','Mejoras continuas de seguridad y automatización operativa']);
    expect(d.layers).toEqual([
      {title:'Acceso privado',technologies:['Tailscale','SSH']}, {title:'Sistema anfitrión',technologies:['Oracle Linux']},
      {title:'Proxy inverso',technologies:['Nginx']}, {title:'Contenedores',technologies:['Docker','Docker Compose']},
      {title:'Datos',technologies:['PostgreSQL','Redis']}, {title:'Observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma']},
      {title:'Administración',technologies:['Portainer','Cockpit']}, {title:'Seguridad',technologies:['SELinux','Firewalld','herramientas de auditoría']},
      {title:'Copias de seguridad',technologies:['Restic','rclone','almacenamiento remoto']}
    ]);
  });

  it('uses canonical Spanish labels and includes database and notification practice in personal skills', () => {
    const project = service.getProjects()[0];
    expect(project.infrastructure!.components.map(c => c.title)).toEqual([
      'Administración de sistemas','Contenedores','Redes y acceso remoto','Bases de datos',
      'Monitorización y observabilidad','Seguridad y auditoría','Backups y recuperación'
    ]);
    expect(project.infrastructure!.layers[8].title).toBe('Copias de seguridad');
    expect(HOMELAB_CAPABILITIES.map(c => c.name)).toEqual(HOMELAB_SKILL_GROUPS.map(s => s.title));
    expect(HOMELAB_SKILL_GROUPS[1].technologies).toEqual(['Docker','Docker Compose','Portainer','PostgreSQL','Redis']);
    expect(HOMELAB_SKILL_GROUPS[3].technologies).toEqual(['Prometheus','Grafana','Node Exporter','Uptime Kuma','Telegram']);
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
