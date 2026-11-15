import type { FrameLocator, Page } from '@playwright/test';

/**
 * Character creation's four steps (roadmap stage 39), filled the way the suites always made their
 * cultivator: male, the Azure Wood Scripture, the jian, a name. Starts on the first step with the
 * tour already passed, and ends with Begin cultivating pressed.
 */
export async function fillCreation(at: Page | FrameLocator, name = 'Test Cultivator') {
  const steps = at.getByRole('navigation', { name: 'Steps' });
  await steps.getByRole('button', { name: /Who you are/ }).click();
  await at.getByRole('button', { name: /Male/ }).click();
  await at.getByRole('textbox', { name: 'Your name' }).fill(name);
  await steps.getByRole('button', { name: /Your path/ }).click();
  await at.getByText('Azure Wood Scripture').first().click();
  await at.getByText('Jian Cultivation').first().click();
  await steps.getByRole('button', { name: /A last look/ }).click();
  await at.getByRole('button', { name: 'Begin cultivating' }).click();
}
