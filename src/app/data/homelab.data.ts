import { Project, SkillGroup } from '../models/portfolio.models';

// Public, conceptual project data only: no live topology or private service endpoints.
export const HOMELAB_PROJECT: Project = {
  id: 'homelab',
  title: 'Homelab Infrastructure',
  subtitle: 'Self-Hosted Infrastructure & DevOps Lab',
  category: 'Infraestructura, DevOps y administración de sistemas',
  status: 'Operativo, en evolución continua',
  description: 'Laboratorio personal de infraestructura Linux autogestionada, enfocado en el despliegue de servicios contenerizados, redes privadas, observabilidad, seguridad y recuperación de datos.',
  scope: ['Infraestructura autogestionada','Administración de sistemas Linux','Orquestación mediante Docker Compose','Conectividad privada y acceso remoto','Proxy inverso','Monitorización y observabilidad','Verificación de integridad del sistema','Auditoría y análisis de seguridad','Copias de seguridad cifradas','Pruebas parciales de restauración','Reutilización de hardware'],
  technologies: ['Oracle Linux','Docker','Nginx','Prometheus','Grafana','Tailscale','Restic'],
  highlights: 'Reutilización de hardware · Servicios autogestionados · Recuperación parcial verificada',
  infrastructure: {
    code: 'PRJ_001',
    startedAt: 'Diciembre de 2026',
    overview: [
      'Diseño, implementación y administración de un laboratorio personal de infraestructura sobre Oracle Linux, reutilizando hardware existente para construir un entorno funcional de servicios autogestionados.',
      'El proyecto integra contenedores Docker, bases de datos, proxy inverso, conectividad privada, monitorización de recursos, auditoría de seguridad y estrategias de respaldo local y remoto.',
      'Su objetivo es fortalecer conocimientos prácticos en administración de sistemas Linux, DevOps, redes, observabilidad, seguridad y continuidad operativa mediante una infraestructura real en constante evolución.'
    ],
    hardware: [
      {label:'Equipo',value:'Lenovo G40-45'}, {label:'Procesador',value:'AMD A6-6310, 4 núcleos y 4 hilos'},
      {label:'Memoria RAM',value:'8 GB'}, {label:'Almacenamiento',value:'HDD SATA de 500 GB'},
      {label:'Sistema operativo',value:'Oracle Linux 9.9'}, {label:'Sistema de archivos',value:'XFS'},
      {label:'Gestión de almacenamiento',value:'LVM'}, {label:'Conectividad',value:'Wi-Fi'}
    ],
    components: [
      {title:'Administración de sistemas',technologies:['Oracle Linux','Systemd','Bash','Cockpit','LVM','XFS','SMARTD'],notes:[]},
      {title:'Contenedores',technologies:['Docker','Docker Compose','Portainer'],notes:['Administración de servicios contenerizados.']},
      {title:'Redes y acceso remoto',technologies:['Nginx Reverse Proxy','Tailscale','SSH'],notes:['Acceso remoto mediante red privada.','Servicios internos sin exposición pública directa.']},
      {title:'Bases de datos',technologies:['PostgreSQL','Redis'],notes:[]},
      {title:'Monitorización y observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma'],notes:['Monitorización de recursos del servidor.','Monitorización de disponibilidad de servicios.','Notificaciones mediante Telegram.']},
      {title:'Seguridad y auditoría',technologies:['SELinux','Firewalld','SSH hardening','Auditd','AIDE','Trivy','Lynis'],notes:['Verificación de integridad de archivos.','Auditoría de seguridad y análisis de vulnerabilidades.']},
      {title:'Backups y recuperación',technologies:['Restic','Rclone','Google Drive'],notes:['Copias de seguridad locales.','Copias de bases de datos y configuraciones.','Almacenamiento remoto mediante Google Drive.','Snapshots cifrados.','Políticas de retención: 7 copias diarias, 4 semanales y 3 mensuales.','Pruebas aisladas de restauración de servicios y datos.']}
    ],
    features: ['Infraestructura autogestionada','Administración de sistemas Linux','Orquestación mediante Docker Compose','Conectividad privada y acceso remoto','Proxy inverso','Monitorización y observabilidad','Verificación de integridad del sistema','Auditoría y análisis de seguridad','Copias de seguridad cifradas','Pruebas parciales de restauración','Reutilización de hardware'],
    planned: ['Automatización de infraestructura con Ansible','Integración de pipelines CI/CD','Migración del almacenamiento HDD a SSD','Validación integral de recuperación ante desastres','Mejoras continuas de seguridad y automatización operativa'],
    layers: [
      {title:'Acceso privado',technologies:['Tailscale','SSH']},
      {title:'Sistema anfitrión',technologies:['Oracle Linux']},
      {title:'Proxy inverso',technologies:['Nginx']},
      {title:'Contenedores',technologies:['Docker','Docker Compose']},
      {title:'Datos',technologies:['PostgreSQL','Redis']},
      {title:'Observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma']},
      {title:'Administración',technologies:['Portainer','Cockpit']},
      {title:'Seguridad',technologies:['SELinux','Firewalld','herramientas de auditoría']},
      {title:'Copias de seguridad',technologies:['Restic','rclone','almacenamiento remoto']}
    ]
  }
};

export const HOMELAB_SKILL_GROUPS: SkillGroup[] = [
  {title:'Administración de sistemas',technologies:['Oracle Linux','Systemd','Bash','Cockpit','LVM','XFS','SMARTD'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Infraestructura y DevOps',technologies:['Docker','Docker Compose','Portainer','PostgreSQL','Redis'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Redes',technologies:['Nginx','Tailscale','SSH'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Monitorización y observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma','Telegram'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Seguridad',technologies:['SELinux','Firewalld','SSH hardening','Auditd','AIDE','Trivy','Lynis'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Backups y recuperación',technologies:['Restic','Rclone','Google Drive'],note:'Práctica personal — Homelab; pruebas parciales de restauración, no recuperación integral.'}
];

export const HOMELAB_CAPABILITIES: {name: string; kind: string; detail: string}[] = [
  {name:'Administración de sistemas',kind:'Práctica personal — Homelab',detail:'Administración de Oracle Linux, servicios y almacenamiento en hardware reutilizado.'},
  {name:'Infraestructura y DevOps',kind:'Práctica personal — Homelab',detail:'Despliegue y administración de servicios contenerizados con Docker Compose.'},
  {name:'Redes',kind:'Práctica personal — Homelab',detail:'Acceso remoto privado y proxy inverso para servicios internos.'},
  {name:'Monitorización y observabilidad',kind:'Práctica personal — Homelab',detail:'Monitorización de recursos y disponibilidad con Prometheus, Grafana y Uptime Kuma.'},
  {name:'Seguridad',kind:'Práctica personal — Homelab',detail:'Auditoría, análisis de vulnerabilidades y verificación de integridad.'},
  {name:'Backups y recuperación',kind:'Práctica personal — Homelab',detail:'Respaldos cifrados y pruebas parciales de restauración; sin validación integral de recuperación.'}
];
