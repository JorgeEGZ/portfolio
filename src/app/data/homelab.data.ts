import { Project, SkillGroup } from '../models/portfolio.models';

// Public, conceptual project data only: no live topology or private service endpoints.
export const HOMELAB_PROJECT: Project = {
  id: 'homelab',
  title: 'Homelab Infrastructure',
  subtitle: 'Self-Hosted Infrastructure & DevOps Lab',
  category: 'Infraestructura, DevOps y administración de sistemas',
  status: 'Operativo, en evolución continua',
  description: 'Infraestructura personal Linux operativa en un Dell OptiPlex 3050, con servicios contenerizados, acceso privado, observabilidad de hardware y energía, seguridad y backups cifrados.',
  scope: ['Infraestructura Linux autogestionada','Administración de sistemas Linux','Gestión de servicios contenerizados','Conectividad privada y acceso remoto','Proxy inverso','Monitorización y observabilidad','Monitorización de salud del hardware','Monitorización del consumo energético','Verificación de integridad del sistema','Auditoría y endurecimiento de seguridad','Backups cifrados automatizados','Pruebas parciales de restauración','Reutilización de hardware'],
  technologies: ['Oracle Linux','Docker','Nginx','Prometheus','Grafana','Tailscale','Restic'],
  highlights: 'Hardware y energía monitorizados · Backups automatizados · Pruebas parciales de recuperación',
  infrastructure: {
    code: 'PRJ_001',
    startedAt: 'Diciembre de 2026',
    overview: [
      'Infraestructura personal operativa sobre Oracle Linux 9.9 en un Dell OptiPlex 3050 reutilizado, administrada con Systemd, Bash y Cockpit y en evolución continua.',
      'Integra servicios contenerizados con Docker Compose y Portainer, PostgreSQL y Redis, proxy inverso Nginx y acceso privado mediante Tailscale y SSH.',
      'Prometheus, Grafana, Node Exporter y Uptime Kuma permiten observar recursos y disponibilidad; SMART e Intel RAPL aportan salud de discos y consumo energético. SELinux, Firewalld, Auditd, AIDE y Trivy apoyan la seguridad; Restic y Rclone respaldan datos cifrados localmente y en Google Drive, con pruebas aisladas de restauración parcial.'
    ],
    hardware: [
      {label:'Equipo',value:'Dell OptiPlex 3050'}, {label:'Procesador',value:'Intel Core i5-7500T'},
      {label:'CPU',value:'4 núcleos / 4 hilos'}, {label:'Memoria RAM',value:'16 GB'},
      {label:'Almacenamiento principal',value:'SSD NVMe de 256 GB'}, {label:'Almacenamiento secundario',value:'HDD HGST de 1 TB'},
      {label:'Sistema operativo',value:'Oracle Linux 9.9'}, {label:'Sistema de archivos',value:'XFS'}
    ],
    components: [
      {title:'Administración de sistemas',technologies:['Oracle Linux 9.9','Systemd','Bash','Cockpit','XFS'],notes:[]},
      {title:'Contenedores',technologies:['Docker Engine','Docker Compose','Portainer'],notes:['Administración de servicios contenerizados.']},
      {title:'Redes y acceso remoto',technologies:['Nginx','Tailscale','SSH'],notes:['Conectividad mediante red privada.','Proxy inverso.','Administración remota segura.']},
      {title:'Bases de datos',technologies:['PostgreSQL','Redis'],notes:[]},
      {title:'Monitorización y observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma'],notes:['Monitorización de recursos del servidor.','Monitorización de disponibilidad de servicios.','Notificaciones mediante Telegram.']},
      {title:'Seguridad y auditoría',technologies:['SELinux','Firewalld','SSH hardening','Auditd','AIDE','Trivy'],notes:['Verificación de integridad del sistema.','Auditoría de seguridad y análisis de vulnerabilidades.']},
      {title:'Backups y recuperación',technologies:['Restic','Rclone','Google Drive'],notes:['Copias de seguridad locales, remotas y cifradas.','Copias de bases de datos y configuraciones.','Backups automatizados mediante timers de systemd.','Políticas de retención de backups.','Pruebas aisladas de restauración parcial.']},
      {title:'Monitorización de hardware y energía',technologies:['SMART','Intel RAPL','Grafana'],notes:['Monitorización de la salud de discos.','Monitorización del consumo energético.','Métricas de potencia del paquete CPU y DRAM.','Panel de monitorización energética en Grafana.']}
    ],
    features: ['Infraestructura Linux autogestionada','Administración de sistemas Linux','Gestión de servicios contenerizados','Conectividad privada y acceso remoto','Proxy inverso','Monitorización y observabilidad','Monitorización de salud del hardware','Monitorización del consumo energético','Verificación de integridad del sistema','Auditoría y endurecimiento de seguridad','Backups cifrados automatizados','Pruebas parciales de restauración','Reutilización de hardware'],
    planned: ['Automatización de infraestructura con Ansible','Integración de pipelines CI/CD','Validación integral de recuperación ante desastres','Remediación de vulnerabilidades y mejoras de seguridad','Validación de la ejecución programada de backups','Optimización continua de la infraestructura'],
    layers: [
      {title:'Acceso privado',technologies:['Tailscale','SSH']},
      {title:'Sistema anfitrión',technologies:['Oracle Linux']},
      {title:'Proxy inverso',technologies:['Nginx']},
      {title:'Contenedores',technologies:['Docker','Docker Compose']},
      {title:'Datos',technologies:['PostgreSQL','Redis']},
      {title:'Observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma','SMART','Intel RAPL','energía CPU y DRAM']},
      {title:'Administración',technologies:['Portainer','Cockpit']},
      {title:'Seguridad',technologies:['SELinux','Firewalld','herramientas de auditoría']},
      {title:'Copias de seguridad',technologies:['Restic','rclone','almacenamiento remoto']}
    ]
  }
};

export const HOMELAB_SKILL_GROUPS: SkillGroup[] = [
  {title:'Administración de sistemas',technologies:['Oracle Linux 9.9','Systemd','Bash','Cockpit','XFS'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Infraestructura y DevOps',technologies:['Docker','Docker Compose','Portainer','PostgreSQL','Redis'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Redes',technologies:['Nginx','Tailscale','SSH'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Monitorización y observabilidad',technologies:['Prometheus','Grafana','Node Exporter','Uptime Kuma','Telegram','SMART','Intel RAPL'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Seguridad',technologies:['SELinux','Firewalld','SSH hardening','Auditd','AIDE','Trivy'],note:'Práctica personal — Homelab; no representa experiencia profesional.'},
  {title:'Backups y recuperación',technologies:['Restic','Rclone','Google Drive'],note:'Práctica personal — Homelab; pruebas parciales de restauración, no recuperación integral.'}
];

export const HOMELAB_CAPABILITIES: {name: string; kind: string; detail: string}[] = [
  {name:'Administración de sistemas',kind:'Práctica personal — Homelab',detail:'Administración de Oracle Linux, servicios y almacenamiento en hardware reutilizado.'},
  {name:'Infraestructura y DevOps',kind:'Práctica personal — Homelab',detail:'Despliegue y administración de servicios contenerizados con Docker Compose.'},
  {name:'Redes',kind:'Práctica personal — Homelab',detail:'Acceso remoto privado y proxy inverso para servicios internos.'},
  {name:'Monitorización y observabilidad',kind:'Práctica personal — Homelab',detail:'Monitorización de recursos, disponibilidad, salud de discos y energía con Prometheus, Grafana, Uptime Kuma, SMART e Intel RAPL.'},
  {name:'Seguridad',kind:'Práctica personal — Homelab',detail:'Auditoría, análisis de vulnerabilidades y verificación de integridad.'},
  {name:'Backups y recuperación',kind:'Práctica personal — Homelab',detail:'Respaldos cifrados y pruebas parciales de restauración; sin validación integral de recuperación.'}
];
