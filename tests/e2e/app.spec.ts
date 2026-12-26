import { test, expect } from '@playwright/test';

const STORE_KEY = 'brandt-daroff-lite-store';

async function seedOnboardedState(
  page: import('@playwright/test').Page,
  overrides: Record<string, unknown> = {},
) {
  await page.addInitScript(
    ({ key, state }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state, version: 1 }));
      }
    },
    {
      key: STORE_KEY,
      state: {
        language: 'ca',
        onboardingComplete: true,
        config: {
          positionDuration: 30,
          restBetweenPositions: 30,
          restBetweenCycles: 120,
          cyclesPerSession: 5,
        },
        settings: { sound: true, vibration: true },
        feedback: { openCount: 0, submitted: false, dismissed: false, rating: null },
        ...overrides,
      },
    },
  );
}

test.describe('Brandt-Daroff Timer E2E', () => {
  test('first visit onboarding, language selection, and GoatCounter script', async ({ page }) => {
    await page.goto('./');

    const gcScript = page.locator('script[data-goatcounter="https://brand-daroff.goatcounter.com/count"]');
    await expect(gcScript).toHaveCount(1);

    await expect(page.getByRole('button', { name: /choose your language|tria el teu idioma|elige tu idioma/i })).toBeVisible({
      timeout: 5000,
    });

    await page.getByRole('button', { name: /choose your language|tria el teu idioma|elige tu idioma/i }).click();
    const langDialog = page.getByRole('dialog');
    await expect(langDialog).toBeVisible();
    await langDialog.getByRole('button', { name: /Català/i }).click();
    await expect(langDialog).toBeHidden();

    await expect(page.getByText('No és una app mèdica')).toBeVisible();
    await page.getByRole('button', { name: /Entesos, comencem/i }).click();

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
  });

  test('edits timings in ReconfigureSheet and persists across reload', async ({ page }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'Editar temps' }).click();

    const sheet = page.getByRole('dialog', { name: 'Editar temps' });
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: '45s', exact: true }).click();
    await sheet.getByRole('button', { name: 'increase cycles' }).click();
    await sheet.getByRole('button', { name: /Desar temps/i }).click();
    await expect(sheet).toBeHidden();

    await expect(page.getByText(/6 cicles/)).toBeVisible();

    await page.reload();
    await expect(page.getByText(/6 cicles/)).toBeVisible({ timeout: 5000 });
  });

  test('recovers paused timer with single Reprendre button and confirms restart via drawer', async ({ page }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Iniciar temporitzador' }).click({ timeout: 5000 });
    await page.getByRole('button', { name: /^Iniciar$/i }).click();
    await expect(page.getByText(/Estirat sobre el costat dret/)).toBeVisible();

    await page.waitForTimeout(1200);
    await page.getByRole('button', { name: 'Enrere' }).click();

    await expect(page.getByRole('button', { name: 'Continuar temporitzador' })).toBeVisible();
    await expect(page.getByText(/En pausa · Dreta/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reiniciar' })).toBeVisible();

    await page.getByRole('button', { name: 'Continuar temporitzador' }).click();
    await expect(page.getByRole('button', { name: /Reprendre/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Següent' })).toBeHidden();

    await page.getByRole('button', { name: /Reprendre/i }).click();
    await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Següent' })).toBeVisible();

    await page.getByRole('button', { name: 'Enrere' }).click();
    await page.getByRole('button', { name: 'Reiniciar' }).click();

    const confirmDrawer = page.getByRole('dialog', { name: 'Reiniciar temporitzador?' });
    await expect(confirmDrawer).toBeVisible();
    await confirmDrawer.getByText('Cancel·lar').click();
    await expect(confirmDrawer).toBeHidden();
    await expect(page.getByRole('button', { name: 'Continuar temporitzador' })).toBeVisible();

    await page.getByRole('button', { name: 'Reiniciar' }).click();
    await page
      .getByRole('dialog', { name: 'Reiniciar temporitzador?' })
      .getByRole('button', { name: 'Reiniciar' })
      .click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
  });

  test('completes a full 1-cycle timer run and returns to Home', async ({ page }) => {
    await seedOnboardedState(page, {
      config: {
        positionDuration: 30,
        restBetweenPositions: 30,
        restBetweenCycles: 120,
        cyclesPerSession: 1,
      },
    });
    await page.goto('./');

    await page.getByRole('button', { name: 'Iniciar temporitzador' }).click({ timeout: 5000 });
    await page.getByRole('button', { name: /^Iniciar$/i }).click();
    await page.getByRole('button', { name: 'Següent' }).click();
    await page.getByRole('button', { name: 'Següent' }).click();
    await page.getByRole('button', { name: 'Següent' }).click();

    await expect(page.getByText('Temporitzador completat')).toBeVisible();
    await page.getByRole('button', { name: /Tornar a l'inici/i }).click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
  });

  test('navigates to dedicated Privacy page via footer, settings, and direct #privacy hash', async ({
    page,
  }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'Privacitat' }).click();

    await expect(page).toHaveURL(/#privacy$/);
    await expect(page.getByRole('heading', { name: 'Privacitat i avís legal' })).toBeVisible();
    await expect(page.getByText(/GoatCounter/)).toBeVisible();
    await expect(page.getByText(/Valoració anònima opcional/)).toBeVisible();

    await page.getByRole('button', { name: 'Enrere' }).click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();

    await page.goto('./#privacy');
    await expect(page.getByRole('heading', { name: 'Privacitat i avís legal' })).toBeVisible();
  });

  test('submits anonymous feedback with minimal payload and shows thank-you state', async ({
    page,
  }) => {
    let capturedBody: Record<string, unknown> | null = null;
    await page.route('**/vote', async (route) => {
      capturedBody = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });

    await seedOnboardedState(page);
    await page.goto('./');

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: 'Feedback' }).click();

    const feedbackDialog = page.getByRole('dialog', { name: /T'agrada Brandt-Daroff/i });
    await expect(feedbackDialog).toBeVisible();
    await feedbackDialog.getByRole('button', { name: /Genial/i }).click();

    await expect(page.getByText('Gràcies pel teu feedback!')).toBeVisible();
    await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(0);
    expect(capturedBody).toEqual({
      rating: 'great',
      version: '0.1.0',
      browser: 'chrome-web',
    });
  });

  test('settings sheet toggles sound and full reset returns to intro', async ({ page }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Configuració' }).click({ timeout: 5000 });
    const settingsDialog = page.getByRole('dialog', { name: 'Configuració' });
    await expect(settingsDialog).toBeVisible();

    await settingsDialog.getByRole('button', { name: /^So\b/i }).click();
    await expect(settingsDialog.getByRole('button', { name: /Provar so/i })).toBeDisabled();

    await settingsDialog.getByRole('button', { name: /Afegir a la pantalla d'inici/i }).click();
    const installDialog = page.getByRole('dialog', { name: 'Tingues-la sempre a mà' });
    await expect(installDialog).toBeVisible();
    await expect(installDialog.getByText(/tres punts/i)).toBeVisible();
    await installDialog.getByRole('tab', { name: /iOS/i }).click();
    await expect(installDialog.getByText(/Comparteix/i)).toBeVisible();
    await installDialog.getByRole('button', { name: 'Cancel·lar' }).click();
    await expect(installDialog).toBeHidden();

    await settingsDialog.getByRole('button', { name: /Restablir ajustos/i }).click();
    const confirmDialog = page.getByRole('dialog', { name: 'Restablir ajustos' });
    await confirmDialog.getByRole('button', { name: 'Restablir ajustos' }).click();

    await expect(page.getByText(/Not a medical app|No és una app mèdica/i)).toBeVisible();
  });
});
