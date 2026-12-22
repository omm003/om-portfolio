export interface Link {
  label: string;
  url: string;
}

export interface Experience {
  role: string;
  organisation: string;
  location: string;
  start: string;
  end: string;
  /** Kind of engagement, shown as a badge so training is never confused with employment. */
  type: 'Industrial Training' | 'Internship' | 'Employment';
  description: string;
  highlights: string[];
  skills: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: string;
  description: string;
  skills: string[];
}

export type ProjectCategory = 'GenAI & RAG' | 'NLP' | 'Computer Vision' | 'Full-Stack & Analytics';

export interface Project {
  id: string;
  title: string;
  categories: ProjectCategory[];
  summary: string;
  tags: string[];
  architecture: string[];
  contributions: string[];
  highlights: string[];
  links: Link[];
  /** When true, the write-up is not yet approved; the UI shows a "coming soon" note. */
  pending?: boolean;
  context?: string;
}

export interface Education {
  institution: string;
  qualification: string;
  location: string;
  period: string;
  score: string;
  scoreLabel: string;
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
}

export interface Achievement {
  title: string;
  detail: string;
  icon: string;
  tier: 'highlight' | 'gold' | 'participation';
}

export interface LeadershipRole {
  title: string;
  period: string;
  detail: string;
}

export interface InterestCard {
  title: string;
  icon: string;
  items: string[];
}
