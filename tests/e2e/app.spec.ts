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
  test('first visit onboarding, multilingual alias search (eu/gl/ca), and GoatCounter metadata', async ({
    page,
  }) => {
    await page.goto('./');

    await expect(
      page.locator('script[data-goatcounter="https://brand-daroff.goatcounter.com/count"]'),
    ).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://brandtdaroff.app/',
    );

    const langTrigger = page.getByRole('button', {
      name: /choose your language|tria el teu idioma|elige tu idioma/i,
    });
    await expect(langTrigger).toBeVisible({ timeout: 5000 });
    await langTrigger.click();

    const langDialog = page.getByRole('dialog');
    await expect(langDialog).toBeVisible();

    const searchInput = langDialog.getByRole('searchbox');
    await searchInput.fill('basque');
    await langDialog.getByRole('button', { name: /Euskara/i }).click();
    await expect(langDialog).toBeHidden();
    await expect(page.getByText('Ez da medikuntza-aplikazioa')).toBeVisible();

    await page.getByRole('button', { name: /Aukeratu hizkuntza/i }).click();
    await page.getByRole('dialog').getByRole('searchbox').fill('gallego');
    await page.getByRole('dialog').getByRole('button', { name: /Galego/i }).click();
    await expect(page.getByText('Non é unha app médica')).toBeVisible();

    await page.getByRole('button', { name: /Escolle o teu idioma/i }).click();
    await page.getByRole('dialog').getByRole('searchbox').fill('zzzzzz');
    await expect(page.getByText('Non se atoparon idiomas')).toBeVisible();
    await page.getByRole('dialog').getByRole('searchbox').fill('catala');
    await page.getByRole('dialog').getByRole('button', { name: /Català/i }).click();

    await expect(page.getByText('No és una app mèdica')).toBeVisible();
    await page.getByRole('button', { name: /Entesos, comencem/i }).click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
  });

  test('edits all 3 phases via presets/steppers, restores defaults, and persists across reload', async ({
    page,
  }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Editar temps' }).click({ timeout: 5000 });
    const sheet = page.getByRole('dialog', { name: 'Editar temps' });
    await expect(sheet).toBeVisible();

    const restoreBtn = sheet.getByRole('button', { name: 'Restaurar temps per defecte' });
    await expect(restoreBtn).toBeDisabled();

    await sheet.getByRole('button', { name: '45s', exact: true }).click();
    await expect(restoreBtn).toBeEnabled();

    await sheet.getByRole('button', { name: /Pausa/i }).click();
    await sheet.getByRole('button', { name: '15s', exact: true }).click();

    await sheet.getByRole('button', { name: /Descans/i }).click();
    await sheet.getByRole('button', { name: '3m', exact: true }).click();

    await sheet.getByRole('button', { name: 'increase cycles' }).click();
    await sheet.getByRole('button', { name: 'Desar temps' }).click();
    await expect(sheet).toBeHidden();

    await expect(page.getByText(/6 cicles/)).toBeVisible();

    await page.reload();
    await expect(page.getByText(/6 cicles/)).toBeVisible({ timeout: 5000 });

    await page.getByRole('button', { name: 'Editar temps' }).click();
    const reopened = page.getByRole('dialog', { name: 'Editar temps' });
    await reopened.getByRole('button', { name: 'Restaurar temps per defecte' }).click();
    await reopened.getByRole('button', { name: 'Desar temps' }).click();
    await expect(page.getByText(/5 cicles/)).toBeVisible();
  });

  test('handles sitting back without pause, timer controls/menu, paused recovery, and restart confirmation drawer', async ({
    page,
  }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Iniciar temporitzador' }).click({ timeout: 5000 });
    await page.getByRole('button', { name: 'Enrere' }).click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reiniciar' })).toBeHidden();

    await page.getByRole('button', { name: 'Iniciar temporitzador' }).click();
    await page.getByRole('button', { name: /^Iniciar$/i }).click();
    await expect(page.getByText(/Estirat sobre el costat dret/)).toBeVisible();

    await page.getByRole('button', { name: 'Pausar' }).click();
    await expect(page.getByRole('button', { name: 'Reprendre' })).toBeVisible();
    await page.getByRole('button', { name: 'Reprendre' }).click();
    await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();

    await page.getByRole('button', { name: 'Silenciar so' }).click();
    await expect(page.getByRole('button', { name: 'Activar so' })).toBeVisible();
    await page.getByRole('button', { name: 'Reiniciar' }).click();
    const timerResetDrawer = page.getByRole('dialog', { name: 'Reiniciar' });
    await expect(timerResetDrawer).toBeVisible();
    await timerResetDrawer.getByText('Cancel·lar').click();
    await expect(timerResetDrawer).toBeHidden();

    await page.waitForTimeout(1100);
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

  test('editing timings clears an active paused session', async ({ page }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Iniciar temporitzador' }).click({ timeout: 5000 });
    await page.getByRole('button', { name: /^Iniciar$/i }).click();
    await page.getByRole('button', { name: 'Enrere' }).click();
    await expect(page.getByRole('button', { name: 'Continuar temporitzador' })).toBeVisible();

    await page.getByRole('button', { name: 'Editar temps' }).click();
    const sheet = page.getByRole('dialog', { name: 'Editar temps' });
    await sheet.getByRole('button', { name: '45s', exact: true }).click();
    await sheet.getByRole('button', { name: 'Desar temps' }).click();

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
  });

  test('runs multi-cycle session with zero short rest bypass, long rest between cycles, and clean completion', async ({
    page,
  }) => {
    await seedOnboardedState(page, {
      config: {
        positionDuration: 30,
        restBetweenPositions: 0,
        restBetweenCycles: 60,
        cyclesPerSession: 2,
      },
    });
    await page.goto('./');

    await page.getByRole('button', { name: 'Iniciar temporitzador' }).click({ timeout: 5000 });
    await page.getByRole('button', { name: /^Iniciar$/i }).click();
    await expect(page.getByText(/Estirat sobre el costat dret/)).toBeVisible();

    await page.getByRole('button', { name: 'Següent' }).click();
    await expect(page.getByText(/Estirat sobre el costat esquerre/)).toBeVisible();

    await page.getByRole('button', { name: 'Següent' }).click();
    await expect(page.getByText('Descans llarg')).toBeVisible();

    await page.getByRole('button', { name: 'Següent' }).click();
    await expect(page.getByText(/Estirat sobre el costat dret/)).toBeVisible();
    await expect(page.getByText('Cicle 2 de 2')).toBeVisible();

    await page.getByRole('button', { name: 'Següent' }).click();
    await expect(page.getByText(/Estirat sobre el costat esquerre/)).toBeVisible();

    await page.getByRole('button', { name: 'Següent' }).click();
    await expect(page.getByText('Temporitzador completat')).toBeVisible();
    await page.getByRole('button', { name: /Tornar a l'inici/i }).click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();
  });

  test('navigates to dedicated Privacy page via footer, browser back, settings, and direct #privacy / #legal hash', async ({
    page,
  }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible({
      timeout: 5000,
    });
    await page.getByRole('button', { name: 'Privacitat' }).click();

    await expect(page).toHaveURL(/#privacy$/);
    await expect(page.getByRole('heading', { name: 'Privacitat i avís legal' })).toBeVisible();
    await expect(page.getByText(/GoatCounter/)).toBeVisible();
    await expect(page.getByText(/Valoració anònima opcional/)).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();

    await page.getByRole('button', { name: 'Configuració' }).click();
    await page
      .getByRole('dialog', { name: 'Configuració' })
      .getByRole('button', { name: /Avís legal i privacitat/i })
      .click();
    await expect(page.getByRole('heading', { name: 'Privacitat i avís legal' })).toBeVisible();
    await page.getByRole('button', { name: 'Enrere' }).click();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible();

    await page.goto('./#legal');
    await expect(page.getByRole('heading', { name: 'Privacitat i avís legal' })).toBeVisible();
  });

  test('submits anonymous feedback with minimal payload and persists thank-you state', async ({
    page,
  }) => {
    let capturedBody: Record<string, unknown> | null = null;
    await page.route('**/vote', async (route) => {
      capturedBody = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });

    await seedOnboardedState(page);
    await page.goto('./');

    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible({
      timeout: 5000,
    });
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

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    await page.getByRole('button', { name: 'Feedback' }).click();
    await expect(page.getByText('Gràcies pel teu feedback!')).toBeVisible();
  });

  test('auto-opens feedback sheet on 3rd Home visit and never nags again once dismissed', async ({
    page,
  }) => {
    await seedOnboardedState(page, {
      feedback: { openCount: 2, submitted: false, dismissed: false, rating: null },
    });
    await page.goto('./');

    const feedbackDialog = page.getByRole('dialog', { name: /T'agrada Brandt-Daroff/i });
    await expect(feedbackDialog).toBeVisible({ timeout: 5000 });
    await page.keyboard.press('Escape');
    await expect(feedbackDialog).toBeHidden();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Iniciar temporitzador' })).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('settings sheet handles sound, in-place Install App (native prompt + tabs), and in-place reset confirmation', async ({
    page,
  }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Configuració' }).click({ timeout: 5000 });
    const settingsDialog = page.getByRole('dialog', { name: 'Configuració' });
    await expect(settingsDialog).toBeVisible();

    await settingsDialog.getByRole('switch', { name: /^So\b/i }).click();
    await expect(settingsDialog.getByRole('button', { name: /Provar so/i })).toBeDisabled();

    await page.evaluate(() => {
      const ev = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
      };
      ev.prompt = () => Promise.resolve();
      ev.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(ev);
    });

    await settingsDialog.getByRole('button', { name: /Afegir a la pantalla d'inici/i }).click();
    const installDialog = page.getByRole('dialog', { name: "Afegir a la pantalla d'inici" });
    await expect(installDialog).toBeVisible();
    await expect(installDialog.getByText(/tres punts/i)).toBeVisible();
    await installDialog.getByRole('tab', { name: /iOS/i }).click();
    await expect(installDialog.getByText(/Comparteix/i)).toBeVisible();

    await installDialog.getByRole('button', { name: "Afegeix a la pantalla d'inici" }).click();
    await expect(installDialog.getByText('Ja la tens instal·lada')).toBeVisible();
    await installDialog.getByRole('button', { name: 'Cancel·lar' }).click();
    await expect(installDialog).toBeHidden();

    await settingsDialog.getByRole('button', { name: /Restablir ajustos/i }).click();
    const confirmDrawer = page.getByRole('dialog', { name: 'Restablir ajustos' });
    await expect(confirmDrawer).toBeVisible();
    await confirmDrawer.getByText('Cancel·lar').click();
    await expect(confirmDrawer).toBeHidden();
    await expect(settingsDialog).toBeVisible();

    await settingsDialog.getByRole('button', { name: /Restablir ajustos/i }).click();
    await page
      .getByRole('dialog', { name: 'Restablir ajustos' })
      .getByRole('button', { name: 'Restablir ajustos' })
      .click();

    await expect(page.getByText(/Not a medical app|No és una app mèdica/i)).toBeVisible();
  });

  test('fits entire Edit timings sheet including Save button on compact iPhone SE viewport (375x667)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await seedOnboardedState(page);
    await page.goto('./');

    await page.getByRole('button', { name: 'Configuració' }).click({ timeout: 5000 });
    await page
      .getByRole('dialog', { name: 'Configuració' })
      .getByRole('button', { name: /Editar temps/i })
      .click();

    const saveBtn = page
      .getByRole('dialog', { name: 'Editar temps' })
      .getByRole('button', { name: 'Desar temps' });
    await expect(saveBtn).toBeVisible();
    await expect
      .poll(async () => {
        const box = await saveBtn.boundingBox();
        return box ? box.y + box.height : Number.POSITIVE_INFINITY;
      })
      .toBeLessThanOrEqual(667);
  });

  test('selects a theme from settings, applies it live, and persists across reload', async ({
    page,
  }) => {
    await seedOnboardedState(page);
    await page.goto('./');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand', { timeout: 5000 });

    await page.getByRole('button', { name: 'Configuració' }).click();
    const settingsDialog = page.getByRole('dialog', { name: 'Configuració' });
    await settingsDialog.getByRole('button', { name: /Tema/i }).click();

    const themeDialog = page.getByRole('dialog', { name: 'Tria el tema' });
    await expect(themeDialog).toBeVisible();
    await themeDialog.getByRole('button', { name: 'Maragda' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'emerald');
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'dark');

    await themeDialog.getByRole('button', { name: 'Clar' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
    await expect(themeDialog.getByRole('button', { name: 'Clar' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await themeDialog.getByRole('button', { name: 'Cancel·lar' }).click();
    await expect(themeDialog).toBeHidden();
    await expect(settingsDialog.getByText('Clar')).toBeVisible();

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light', { timeout: 5000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
  });
});
