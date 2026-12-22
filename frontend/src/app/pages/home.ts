import { ChangeDetectionStrategy, Component } from '@angular/core';
import { About } from '../sections/about';
import { Achievements } from '../sections/achievements';
import { Contact } from '../sections/contact';
import { EducationSection } from '../sections/education';
import { ExperienceSection } from '../sections/experience';
import { Hero } from '../sections/hero';
import { Interests } from '../sections/interests';
import { Projects } from '../sections/projects';
import { Skills } from '../sections/skills';
import { TechMarquee } from '../sections/tech-marquee';

@Component({
  selector: 'app-home',
  imports: [Hero, TechMarquee, About, ExperienceSection, Skills, Projects, EducationSection, Achievements, Interests, Contact],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero />
    <app-tech-marquee />
    <app-about />
    <app-experience />
    <app-skills />
    <app-projects />
    <app-education />
    <app-achievements />
    <app-interests />
    <app-contact />
  `,
})
export class Home {}
