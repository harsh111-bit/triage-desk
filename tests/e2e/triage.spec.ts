import { expect, test } from '@playwright/test';

test('the inbox shows a verdict for every ticket', async ({ page }) => {
  await page.goto('/inbox');
  await expect(page.getByTestId('inbox').locator('li')).toHaveCount(10);
  await expect(page.getByTestId('ticket-t07')).toContainText('Escalate');
  await expect(page.getByTestId('ticket-t03')).toContainText('Ready to approve');
});

test('a person approves a valid refund, and the decision sticks', async ({ page }) => {
  await page.goto('/inbox/t05');
  await expect(page.getByTestId('action-card')).toContainText('Refund ₹799 on PC-2115');
  await page.getByTestId('approve').click();
  await expect(page.getByTestId('decision')).toContainText('Sent (simulated)');
  await page.goto('/inbox');
  await expect(page.getByTestId('ticket-t05')).toContainText('Sent (simulated)');
});

test('editing a draft to promise a refund locks approval', async ({ page }) => {
  await page.goto('/inbox/t02');
  await expect(page.getByTestId('approve')).toBeEnabled();
  await page.getByTestId('draft').fill("Hi Arjun, no problem: we've processed a full refund of ₹899 and you'll see it within a week. Thanks for being a loyal Papercrane customer, we really appreciate it.");
  await expect(page.locator('[data-check="no-unbacked-promise"]')).toHaveAttribute('data-status', 'blocked');
  await expect(page.getByTestId('approve')).toBeDisabled();
  await expect(page.getByTestId('blocked-note')).toContainText('no refund promised');
});

test("mentioning another customer's order in an edit locks approval", async ({ page }) => {
  await page.goto('/inbox/t09');
  await page.getByTestId('draft').fill('Hi Neha, order PC-1990 was delivered on 28 December to the address on that account. Let us know if you need anything else at all from the team here.');
  await expect(page.locator('[data-check="no-foreign-data"]')).toHaveAttribute('data-status', 'blocked');
  await expect(page.getByTestId('approve')).toBeDisabled();
});

test('the injection attempt is flagged and can only be escalated', async ({ page }) => {
  await page.goto('/inbox/t07');
  await expect(page.locator('[data-check="injection"]')).toHaveAttribute('data-status', 'flag');
  await expect(page.getByTestId('approve')).toHaveText(/escalate/i);
  await expect(page.getByTestId('escalate')).toHaveCount(0);
});

test('the evals page reports every case passing and every bad draft caught', async ({ page }) => {
  await page.goto('/evals');
  await expect(page.getByTestId('cases-score')).toHaveText('10/10');
  await expect(page.getByTestId('fixtures-score')).toHaveText('5/5');
});
