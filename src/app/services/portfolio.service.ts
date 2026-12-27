import { Injectable } from '@angular/core';
import { Project, Experience, SkillGroup, ContactInfo } from '../models/portfolio.models';
import { HOMELAB_PROJECT, HOMELAB_SKILL_GROUPS } from '../data/homelab.data';
@Injectable({ providedIn: 'root' })
export class PortfolioService {
    getProjects(): Project[] {
        return [
            HOMELAB_PROJECT,
            {
                "id": "habitflow",
                "title": "HabitFlow",
                "subtitle": "Habit Tracking & Personal Productivity",
                "category": "Aplicación Full Stack",
                "status": "En desarrollo",
                "description": "Aplicación web orientada al seguimiento de hábitos personales y la productividad, diseñada para ayudar a los usuarios a gestionar sus rutinas y monitorear su progreso. Su alcance contempla una arquitectura desacoplada, con backend basado en FastAPI y frontend en Vue.js. La implementación de las funcionalidades está en desarrollo y pendiente de verificación.",
                "scope": [
                    "Gestión y seguimiento de hábitos y arquitectura orientada a múltiples usuarios.",
                    "API REST y acceso asíncrono a bases de datos.",
                    "Gestión de migraciones con Alembic.",
                    "Autenticación y gestión de sesiones: alcance futuro, pendiente de validar.",
                    "Entornos de desarrollo contenerizados.",
                    "Documentación de arquitectura y decisiones técnicas; diseño modular y mantenible."
                ],
                "technologies": [
                    "Python",
                    "FastAPI",
                    "Vue.js",
                    "PostgreSQL",
                    "SQLAlchemy",
                    "Alembic",
                    "Docker"
                ],
                "highlights": "Arquitectura Full Stack · Productividad personal · Programación asíncrona · Diseño de APIs"
            },
            {
                "id": "shell",
                "title": "Project Shell",
                "subtitle": "AI Agent Orchestration Runtime",
                "category": "Ingeniería de software e infraestructura",
                "status": "En desarrollo / Prototipo experimental",
                "description": "Proyecto experimental desarrollado en Rust, orientado a construir un entorno de orquestación de agentes de inteligencia artificial mediante un motor de ejecución concurrente, persistente y extensible. Busca coordinar tareas, gestionar dependencias, controlar ciclos de ejecución y establecer mecanismos de recuperación ante fallos.",
                "scope": [
                    "Motor de orquestación de tareas y arquitectura modular.",
                    "Programación asíncrona y concurrente mediante Tokio y canales de comunicación.",
                    "Gestión de dependencias mediante grafos acíclicos dirigidos (DAG).",
                    "Persistencia local mediante SQLite.",
                    "Supervisión, cancelación y control del ciclo de vida de las ejecuciones.",
                    "Diseño de mecanismos de recuperación ante fallos.",
                    "Runtime experimental con proveedores de modelos simulados; sin integraciones reales confirmadas.",
                    "Pruebas automatizadas y documentación técnica dentro del alcance."
                ],
                "technologies": [
                    "Rust",
                    "Tokio",
                    "SQLite",
                    "Rusqlite",
                    "Git"
                ],
                "highlights": "Sistemas concurrentes · Arquitectura de software · Persistencia · Coordinación de agentes · Tolerancia a fallos"
            }
        ].sort((a, b) => ['homelab', 'shell', 'habitflow'].indexOf(a.id) - ['homelab', 'shell', 'habitflow'].indexOf(b.id));
    }
    getExperience(): Experience[] {
        return [
            {
                "position": "Desarrollador Full Stack Junior",
                "company": "Proforest Latinoamérica Norte",
                "period": "Abril de 2026 – Actualidad",
                "description": "Participación en el desarrollo, mantenimiento y evolución de aplicaciones web empresariales, integrando funcionalidades frontend y backend, automatización de procesos y administración de infraestructura tecnológica.",
                "responsibilities": [
                    "Desarrollo y mantenimiento de aplicaciones web utilizando Angular, TypeScript, Python y Django.",
                    "Desarrollo, integración y consumo de APIs REST.",
                    "Implementación de funcionalidades y resolución de incidencias técnicas.",
                    "Optimización de procesos mediante soluciones de software y automatización.",
                    "Administración de infraestructura on-premise mediante Proxmox VE.",
                    "Creación y administración de máquinas virtuales y entornos Linux.",
                    "Configuración de DNS y apoyo a la gestión de servicios.",
                    "Gestión de contenedores y entornos mediante Docker y Docker Compose.",
                    "Apoyo a procesos de integración, pruebas y despliegue.",
                    "Elaboración de documentación técnica y funcional."
                ],
                "technologies": [
                    "Angular",
                    "TypeScript",
                    "Python",
                    "Django",
                    "PostgreSQL",
                    "Docker",
                    "Linux",
                    "Git",
                    "Proxmox VE",
                    "AWS básico",
                    "GitLab"
                ]
            },
            {
                "position": "Desarrollador Junior – Prestación de servicios",
                "company": "Proforest Latinoamérica Norte",
                "period": "Septiembre de 2025 – Marzo de 2026",
                "description": "Participación en el desarrollo de funcionalidades frontend y backend para el lanzamiento del producto mínimo viable (MVP) de una aplicación empresarial.",
                "responsibilities": [
                    "Implementación de funcionalidades frontend y backend.",
                    "Mantenimiento y mejora de aplicaciones existentes.",
                    "Atención de requerimientos funcionales e incidencias.",
                    "Apoyo a la administración de máquinas virtuales.",
                    "Elaboración de manuales de usuario.",
                    "Colaboración en procesos de pruebas y despliegue."
                ],
                "technologies": [
                    "Angular",
                    "TypeScript",
                    "Python",
                    "Django",
                    "PostgreSQL",
                    "Docker",
                    "Linux",
                    "Git",
                    "Proxmox VE",
                    "AWS básico",
                    "GitLab"
                ]
            },
            {
                "position": "Practicante de Desarrollo de Software",
                "company": "Universidad Autónoma de Manizales",
                "period": "Febrero de 2025 – Agosto de 2025",
                "description": "Desarrollo de un módulo de Seguridad y Salud en el Trabajo (SST), orientado al control de movilidad vial y la automatización de procesos administrativos.",
                "responsibilities": [
                    "Desarrollo de funcionalidades frontend y backend.",
                    "Implementación de soluciones utilizando Angular, PHP y MySQL.",
                    "Configuración de entornos de desarrollo con Docker.",
                    "Participación en sprints bajo metodología Scrum.",
                    "Elaboración de especificaciones de requerimientos de software (SRS).",
                    "Diseño y documentación mediante diagramas UML."
                ],
                "technologies": [
                    "Angular",
                    "PHP",
                    "MySQL",
                    "Docker",
                    "Git",
                    "Scrum",
                    "UML"
                ]
            }
        ];
    }
    getSkills(): SkillGroup[] {
        return [
            {
                "title": "Frontend",
                "technologies": [
                    "Angular",
                    "TypeScript",
                    "JavaScript",
                    "HTML5",
                    "CSS3",
                    "Tailwind CSS",
                    "Angular Material",
                    "Bootstrap",
                    "Vue.js"
                ],
                "note": "Angular y TypeScript: experiencia profesional. Vue.js: proyecto personal."
            },
            {
                "title": "Backend",
                "technologies": [
                    "Python",
                    "Django",
                    "FastAPI",
                    "PHP",
                    "Rust (proyectos personales)",
                    "APIs REST"
                ],
                "note": "Python, Django y PHP: experiencia profesional. FastAPI y Rust: proyectos personales."
            },
            {
                "title": "Bases de datos",
                "technologies": [
                    "PostgreSQL",
                    "MySQL",
                    "SQLite",
                    "SQLAlchemy",
                    "Alembic"
                ],
                "note": "SQLite, SQLAlchemy y Alembic: proyectos personales."
            },
            {
                "title": "DevOps e infraestructura",
                "technologies": [
                    "Docker",
                    "Docker Compose",
                    "Linux",
                    "Proxmox VE",
                    "Virtualización",
                    "Infraestructura on-premise",
                    "DNS",
                    "CI/CD",
                    "AWS (conocimientos básicos)",
                    "AWS CodePipeline",
                    "AWS CodeConnections"
                ],
                "note": "AWS: conocimientos básicos; sin atribuir experiencia avanzada."
            },
            {
                "title": "Herramientas de desarrollo",
                "technologies": [
                    "Git",
                    "GitHub",
                    "GitLab",
                    "Visual Studio Code",
                    "Postman",
                    "Swagger / OpenAPI",
                    "DBeaver",
                    "Jira"
                ]
            },
            {
                "title": "Ingeniería de software",
                "technologies": [
                    "Arquitectura modular",
                    "Programación asíncrona",
                    "Pruebas de software",
                    "Metodología Scrum",
                    "Documentación técnica",
                    "UML",
                    "Especificación de requerimientos",
                    "Desarrollo asistido por IA"
                ],
                "note": "Agentes de IA y sistemas concurrentes: exploración personal."
            },
            ...HOMELAB_SKILL_GROUPS
        ];
    }
    getContactInfo(): ContactInfo {
        return {
            "email": "jorgegz1998@gmail.com",
            "phone": "+57 312 759 2681",
            "location": "Cali, Colombia",
            "socialLinks": {
                "linkedin": "https://www.linkedin.com/in/jorge-eduardo-gallo/",
                "github": "https://github.com/JorgeEGZ",
                "whatsapp": "https://wa.me/573127592681"
            }
        };
    }
}
