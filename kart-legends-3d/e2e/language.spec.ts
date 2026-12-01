import { expect, test } from '@playwright/test';
import { startRace, trackErrors } from './helpers';

/** Save novo (qualidade baixa para o renderizador por software), sem passar da tela inicial. */
async function openStartScreen(page: import('@playwright/test').Page): Promise<void> {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('e2e-cleared')) { localStorage.clear(); sessionStorage.setItem('e2e-cleared', '1'); }
    if (!localStorage.getItem('kl3d.settings.v1')) localStorage.setItem('kl3d.settings.v1', JSON.stringify({ quality: 'low' }));
  });
  await page.goto('/?fast=1&e2e=1');
  await expect(page.getByTestId('screen-loading')).toBeVisible();
}

test('idioma: inglês escolhido na tela inicial vale no menu e na corrida, fica salvo e volta ao português nas Configurações', async ({ page }) => {
  const errors = trackErrors(page);
  await openStartScreen(page);

  // primeira abertura: português por padrão; o idioma do navegador (en-US) só aparece como sugestão
  await expect(page.getByTestId('lang-pt')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('lang-en')).toHaveAttribute('data-suggested', 'true');
  await expect(page.getByTestId('btn-start')).toBeEnabled({ timeout: 180_000 });
  await expect(page.getByTestId('btn-start')).toHaveText('Iniciar');

  // teclado: do Iniciar (foco inicial) a seta para a esquerda chega ao seletor; Enter escolhe
  await expect(page.getByTestId('btn-start')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('lang-en')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('lang-en')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('btn-start')).toHaveText('Start');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.getByTestId('btn-start').click();
  await expect(page.getByTestId('screen-menu')).toBeVisible();
  await expect(page.getByTestId('btn-play')).toHaveText('Play');
  await expect(page.getByTestId('btn-shop')).toHaveText('Shop');
  await expect(page.getByTestId('btn-settings')).toHaveText('Settings');

  // HUD da corrida em inglês
  await startRace(page, { mode: 'timetrial', track: 'canion-solar' });
  await expect(page.getByTestId('hud-lap')).toContainText('Lap');
  await expect(page.getByTestId('hud-time')).toContainText('Time');
  await expect(page.getByTestId('hud-item')).toContainText('No item');

  // recarregar: a escolha ficou salva (sem a sugestão de primeira abertura)
  await page.reload();
  await expect(page.getByTestId('screen-loading')).toBeVisible();
  await expect(page.getByTestId('lang-en')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('lang-picker')).not.toHaveAttribute('data-suggested', /.+/);
  await page.getByTestId('btn-start').click({ timeout: 180_000 });
  await expect(page.getByTestId('btn-play')).toHaveText('Play');

  // de volta ao português pelas Configurações
  await page.getByTestId('btn-settings').click();
  await expect(page.getByTestId('screen-settings')).toContainText('Settings');
  await page.getByTestId('lang-pt').click();
  await expect(page.getByTestId('lang-pt')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('screen-settings').locator('h1')).toHaveText('Configurações');
  await expect(page.getByTestId('btn-back')).toContainText('Voltar');
  await page.getByTestId('btn-back').click();
  await expect(page.getByTestId('btn-play')).toHaveText('Jogar');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kl3d.settings.v1') ?? '{}').language)).toBe('pt');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  expect(errors).toEqual([]);
});
