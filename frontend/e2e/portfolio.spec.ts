import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, Page, test } from '@playwright/test';

const ORIGINAL_CV = resolve(__dirname, '../../OM.pdf');
const sha256 = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');

async function mockChat(page: Page, answer = 'Om completed **AI/ML industrial training** at CTTC (Jun–Aug 2024).') {
  const requests: unknown[] = [];
  await page.route('**/api/chat', async (route) => {
    requests.push(route.request().postDataJSON());
    await new Promise((r) => setTimeout(r, 300));
    await route.fulfill({ json: { answer, sources: [{ document: 'OM.pdf', page: 1 }], in_scope: true } });
  });
  return requests;
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('page renders every section without horizontal overflow', async ({ page }) => {
  await page.goto('/');
  for (const id of ['about', 'experience', 'skills', 'projects', 'education', 'achievements', 'interests', 'contact']) {
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Om Prakash Pradhan');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('Download My CV saves the exact original PDF as OM_Prakash_Pradhan_CV.pdf', async ({ page }) => {
  await page.goto('/');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download-cv').click()]);
  expect(download.suggestedFilename()).toBe('OM_Prakash_Pradhan_CV.pdf');
  const path = await download.path();
  expect(sha256(readFileSync(path))).toBe(sha256(readFileSync(ORIGINAL_CV)));
});

test('chat is closed on load and the launcher stays visible in every section', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('chat-panel')).toHaveCount(0);
  const fab = page.getByTestId('chat-fab');
  for (const id of ['about', 'projects', 'achievements', 'contact']) {
    await page.locator(`section#${id}`).scrollIntoViewIfNeeded();
    await expect(fab).toBeInViewport();
  }
});

test('chat panel layout: full screen on mobile, floating card on larger screens', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.getByTestId('chat-fab').click();
  const panel = page.getByTestId('chat-panel');
  await expect(panel).toBeVisible();
  // Wait for the pop-in animation to settle before measuring.
  await expect.poll(async () => Math.round((await panel.boundingBox())!.width), { timeout: 3000 }).toBe(
    testInfo.project.name === 'mobile' ? page.viewportSize()!.width : 400,
  );
  const box = (await panel.boundingBox())!;
  const vp = page.viewportSize()!;
  if (testInfo.project.name === 'mobile') {
    expect(Math.round(box.width)).toBe(vp.width);
    expect(Math.round(box.height)).toBeGreaterThanOrEqual(vp.height - 1);
    expect(box.x).toBe(0);
  } else {
    expect(Math.round(box.width)).toBe(400);
    expect(vp.width - (box.x + box.width)).toBeCloseTo(24, 0);
  }
});

test('chat conversation: Enter sends, Shift+Enter adds a line, answer and sources render', async ({ page }) => {
  const requests = await mockChat(page);
  await page.goto('/');
  await page.getByTestId('chat-fab').click();
  const input = page.getByTestId('chat-input');
  await expect(input).toBeFocused();

  await input.fill('Where did Om');
  await input.press('Shift+Enter');
  await input.pressSequentially('do his training?');
  expect(await input.inputValue()).toBe('Where did Om\ndo his training?');
  expect(requests).toHaveLength(0);

  await input.press('Enter');
  await expect(page.getByTestId('chat-typing')).toBeVisible();
  await expect(page.getByTestId('msg-assistant').last()).toContainText('AI/ML industrial training');
  await expect(page.getByTestId('msg-sources')).toContainText('OM.pdf · p.1');
  expect(requests[0]).toEqual({ message: 'Where did Om\ndo his training?', history: [] });

  await page.getByTestId('chat-close').click();
  await expect(page.getByTestId('chat-panel')).toHaveCount(0);
  await page.getByTestId('chat-fab').click();
  await expect(page.getByTestId('msg-user')).toHaveCount(1); // history kept for the session
});

test('chat shows a friendly error when the backend is unreachable', async ({ page }) => {
  await page.route('**/api/chat', (route) => route.abort('connectionrefused'));
  await page.goto('/');
  await page.getByTestId('chat-fab').click();
  await page.getByTestId('chat-input').fill('What are his skills?');
  await page.getByTestId('chat-input').press('Enter');
  await expect(page.getByTestId('msg-error')).toContainText("can't reach the assistant");
  await expect(page.getByTestId('chat-retry')).toBeVisible();
});

test('animations: typewriter cycles roles, counters reach real values, marquee and canvas render', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const typed = page.getByTestId('typewriter-text');
  await expect(typed).toHaveText('AI/ML Engineer', { timeout: 5000 });
  await expect(typed).not.toHaveText('AI/ML Engineer', { timeout: 6000 }); // moves on to the next role

  await expect(page.locator('app-neural-background canvas')).toBeVisible();
  await expect(page.locator('app-tech-marquee li').first()).toBeVisible();

  await page.locator('#about').scrollIntoViewIfNeeded();
  await expect(page.locator('#about').getByText('>92%')).toBeVisible({ timeout: 4000 });
  await expect(page.locator('#about').getByText('7.68', { exact: true })).toBeVisible({ timeout: 4000 });
});

test('greeting teaser appears without opening the chat', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('chat-teaser')).toBeVisible({ timeout: 8000 });
  await expect(page.getByTestId('chat-panel')).toHaveCount(0);
  await page.getByTestId('chat-teaser-dismiss').click();
  await expect(page.getByTestId('chat-teaser')).toHaveCount(0);
});

test('project details open in a popup and close with Escape', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'View details for AI-Powered Intelligent Document Assistant' }).click();
  const dialog = page.getByRole('dialog', { name: 'AI-Powered Intelligent Document Assistant' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Architecture');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('mobile navigation menu works', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'desktop', 'desktop shows inline links');
  await page.goto('/');
  await page.getByTestId('nav-toggle').click();
  await page.getByTestId('mobile-menu').getByRole('link', { name: 'Projects' }).click();
  await expect(page.getByTestId('mobile-menu')).toHaveCount(0);
  await expect(page.locator('#projects')).toBeInViewport();
});

test('private knowledge files are not part of the website', async ({ request }) => {
  for (const path of ['/OM_PROFILE_NOTES.md', '/knowledge/OM_PROFILE_NOTES.md', '/data/chroma/chroma.sqlite3']) {
    const res = await request.get(path);
    expect(await res.text()).not.toContain('Approved Profile Notes');
  }
});
