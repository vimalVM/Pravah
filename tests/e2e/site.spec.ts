import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: '320px', width: 320, height: 640 },
  { name: '375px', width: 375, height: 812 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '1440px', width: 1440, height: 900 },
  { name: '1920px', width: 1920, height: 1080 },
  { name: 'landscape-phone', width: 667, height: 375 },
];

test.describe('Pravah Creative Studio', () => {
  test('navigation links all pages and displays the 4 core services', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' });
    for (const label of ['Home', 'Services', 'Work', 'About', 'Contact']) {
      await expect(primaryNav.getByRole('link', { name: label })).toBeVisible();
    }

    // Core 4 services appear on the landing page
    for (const svc of [
      'Content creation',
      'Social media management',
      'Website development',
      'Workflow automation',
    ]) {
      await expect(page.locator('#services').getByText(svc)).toBeVisible();
    }

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('[lang="hi"]').first()).toBeVisible();

    await primaryNav.getByRole('link', { name: 'Work' }).click();
    await expect(page).toHaveURL(/\/work\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Selected work.' })).toBeVisible();

    await primaryNav.getByRole('link', { name: 'Services' }).click();
    await expect(page).toHaveURL(/\/services\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'What we build.' })).toBeVisible();

    await primaryNav.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Who we are.' })).toBeVisible();

    await primaryNav.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/contact\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Start a project.' })).toBeVisible();
  });

  test('sections remain visible when window resizes down and back up', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    for (const vp of [
      { width: 768, height: 600 },
      { width: 375, height: 700 },
      { width: 320, height: 568 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(220);
      const hiddenCount = await page.evaluate(() => {
        const items = Array.from(document.querySelectorAll('[data-reveal]'));
        return items.filter((el) => Number(getComputedStyle(el).opacity) < 0.2).length;
      });
      expect(hiddenCount, `Hidden elements at ${vp.width}x${vp.height}`).toBe(0);
    }
  });

  test('mobile menu opens, closes with Escape, and navigates on phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const openBtn = page.getByRole('button', { name: 'Open menu' });
    await expect(openBtn).toBeVisible();
    await openBtn.click();

    const dialog = page.getByRole('dialog', { name: 'Site navigation' });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await openBtn.click();
    await dialog.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/contact\/?$/);
  });

  test('contact form validates inline errors on desktop and phone', async ({ page }) => {
    for (const vp of [
      { width: 375, height: 812 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/contact');
      await page.getByRole('button', { name: 'Send enquiry' }).click();

      await expect(page.locator('#error-name')).toContainText('Please enter your name.');
      await expect(page.locator('#error-email')).toContainText('Please enter your email address.');
      await expect(page.locator('#error-service')).toContainText('Please select a service');
      await expect(page.locator('#error-message')).toContainText('at least 10 characters');
      await expect(page.locator('#error-consent')).toContainText('privacy notice');
    }
  });

  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const path of ['/', '/about', '/services', '/work', '/contact', '/privacy']) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `Horizontal overflow on ${path} at ${vp.name}`).toBeLessThanOrEqual(1);
      }
    });
  }
});
