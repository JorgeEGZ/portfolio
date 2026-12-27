export interface InfrastructureDetails {
    code: string;
    startedAt: string;
    overview: string[];
    hardware: { label: string; value: string }[];
    components: { title: string; technologies: string[]; notes: string[] }[];
    features: string[];
    planned: string[];
    layers: { title: string; technologies: string[] }[];
}
export interface Project {
    id: string;
    title: string;
    subtitle: string;
    category: string;
    status: string;
    description: string;
    scope: string[];
    technologies: string[];
    highlights: string;
    infrastructure?: InfrastructureDetails;
}
export interface Experience {
    position: string;
    company: string;
    period: string;
    description: string;
    responsibilities: string[];
    technologies: string[];
}
export interface SkillGroup {
    title: string;
    technologies: string[];
    note?: string;
}
export interface ContactInfo {
    email: string;
    phone: string;
    location: string;
    socialLinks: {
        linkedin: string;
        github: string;
        whatsapp: string;
    };
}
