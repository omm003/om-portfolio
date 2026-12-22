import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Navbar } from '../layout/navbar';
import { PROFILE, PROJECTS } from '../data/profile.data';
import { Experience as ExperienceModel } from '../data/profile.models';
import { ExperienceSection } from './experience';
import { Hero } from './hero';
import { Projects } from './projects';

const providers = [provideHttpClient(), provideHttpClientTesting()];

async function render<T>(component: Type<T>) {
  await TestBed.configureTestingModule({ imports: [component], providers }).compileComponents();
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('Hero', () => {
  it('downloads the original CV under the required file name', async () => {
    const { el } = await render(Hero);
    const link = el.querySelector<HTMLAnchorElement>('[data-testid="download-cv"]')!;
    expect(link.getAttribute('href')).toBe('/cv/OM_Prakash_Pradhan_CV.pdf');
    expect(link.getAttribute('download')).toBe('OM_Prakash_Pradhan_CV.pdf');
    expect(link.textContent).toContain('Download My CV');
  });

  it('links to the verified GitHub and LinkedIn profiles in a new tab', async () => {
    const { el } = await render(Hero);
    const gh = el.querySelector<HTMLAnchorElement>('[data-testid="github-link"]')!;
    const li = el.querySelector<HTMLAnchorElement>('[data-testid="linkedin-link"]')!;
    expect(gh.href).toBe('https://github.com/omm003');
    expect(li.href).toBe('https://linkedin.com/in/om-prakash-pradhan-a525a832b');
    for (const a of [gh, li]) {
      expect(a.target).toBe('_blank');
      expect(a.rel).toContain('noopener');
    }
  });

  it('shows the portrait, name and Explore Projects button', async () => {
    const { el } = await render(Hero);
    expect(el.querySelector('img')!.getAttribute('src')).toBe(PROFILE.portrait);
    expect(el.querySelector('h1')!.textContent).toContain('Om Prakash Pradhan');
    expect(el.querySelector('a[href="#projects"]')!.textContent).toContain('Explore Projects');
  });
});

describe('Projects', () => {
  it('renders all featured projects and filters by category', async () => {
    const { fixture, el } = await render(Projects);
    const cards = () => el.querySelectorAll('[data-testid="project-card"]');
    expect(cards().length).toBe(PROJECTS.length);

    el.querySelector<HTMLButtonElement>('[data-testid="filter-Computer Vision"]')!.click();
    await fixture.whenStable();
    const titles = Array.from(cards()).map((c) => c.querySelector('h3')!.textContent!.trim());
    expect(titles).toContain('Face Recognition System');
    expect(titles).not.toContain('KIIT-GPT');
  });

  it('opens the detail popup and closes it with the close button and Escape', async () => {
    const { fixture, el } = await render(Projects);
    el.querySelector<HTMLButtonElement>('button[aria-label="View details for AI Analytics Dashboard"]')!.click();
    await fixture.whenStable();
    const modal = el.querySelector('[data-testid="project-modal"]')!;
    expect(modal.textContent).toContain('Architecture');
    expect(modal.querySelector('a[href="https://github.com/omm003/ai_dashboard"]')).toBeTruthy();

    el.querySelector<HTMLButtonElement>('[data-testid="modal-close"]')!.click();
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="project-modal"]')).toBeNull();

    el.querySelector<HTMLButtonElement>('button[aria-label="View details for KIIT-GPT"]')!.click();
    await fixture.whenStable();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="project-modal"]')).toBeNull();
  });

  it('never shows a repository link for projects without a verified URL', async () => {
    const { el } = await render(Projects);
    const sail = Array.from(el.querySelectorAll('[data-testid="project-card"]')).find((c) => c.textContent!.includes('SAIL Tender AI RAG'))!;
    expect(sail.querySelector('a')).toBeNull();
    expect(sail.textContent).toContain('Details coming soon');
  });

  it('only uses github.com/omm003 repository URLs', () => {
    for (const p of PROJECTS) for (const l of p.links) expect(l.url).toMatch(/^https:\/\/github\.com\/omm003\//);
  });
});

describe('Experience', () => {
  it('labels CTTC as industrial training, not employment', async () => {
    const { el } = await render(ExperienceSection);
    expect(el.textContent).toContain('CTTC');
    expect(el.querySelector('[data-testid="experience-type"]')!.textContent!.trim()).toBe<ExperienceModel['type']>('Industrial Training');
    expect(el.textContent).toContain('Jun 2024 – Aug 2024');
  });
});

describe('Navbar', () => {
  it('toggles the mobile menu', async () => {
    const { fixture, el } = await render(Navbar);
    const toggle = el.querySelector<HTMLButtonElement>('[data-testid="nav-toggle"]')!;
    expect(el.querySelector('[data-testid="mobile-menu"]')).toBeNull();
    toggle.click();
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="mobile-menu"]')).toBeTruthy();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    el.querySelector<HTMLAnchorElement>('[data-testid="mobile-menu"] a')!.click();
    await fixture.whenStable();
    expect(el.querySelector('[data-testid="mobile-menu"]')).toBeNull();
  });
});
