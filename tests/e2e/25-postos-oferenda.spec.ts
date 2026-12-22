import {
  cutTreeRows,
  expect,
  fief,
  lowContrast,
  MINUTE,
  overflow,
  palette,
  playNow,
  serverView,
  test,
  THEMES,
  toasts,
  tree,
} from './helpers';

test.describe('25 · Postos com nome e Oferenda no Santuário (V6A-T4 e V6A-T5)', () => {
  test('batiza posto em obra por sugestão e texto livre, recusa Markdown, aparece em risco/dano/reparo/Crônica e volta ao terreno (V6A-T4)', async ({
    context,
    request,
    world,
  }) => {
    world.seed('postos-nome-v6a-t4');
    const page = await world.open(context);
    await playNow(page);

    await world.raise('townHall', 5);
    await world.raise('warehouse', 1);
    await world.raise('watchtower', 2);
    await world.raise('barracks', 1);
    await world.stock('wood', 700);
    await world.stock('stone', 500);
    await world.stock('gold', 400);
    await world.mapFog({ '-3,0': 'explored' });
    await world.passTime(MINUTE, page);

    await tree(page).locator('[data-node="map"]').click();
    const mapSvg = page.locator('svg.hex-map-svg');
    const sheet = page.getByTestId('hex-sheet');
    const mineHex = mapSvg.locator('g[data-hex="-3,0"]');

    // 1. Reivindica o posto e batiza ainda em obra usando uma das três sugestões determinísticas.
    await mineHex.click();
    await sheet.locator('[data-map-action="claimOutpost"]').click();
    await expect(mineHex).toHaveAttribute('data-outpost', 'building');

    const nameForm = sheet.getByTestId('outpost-name-form');
    await expect(nameForm).toBeVisible();
    const suggestions = nameForm
      .getByRole('group', { name: 'Sugestões de nome' })
      .getByRole('button');
    await expect(suggestions).toHaveCount(3);
    const firstSuggestion = (await suggestions.first().textContent())?.trim() ?? '';
    expect(firstSuggestion).not.toBe('');

    await suggestions.first().click();
    await nameForm.getByRole('button', { name: 'Salvar nome' }).click();

    await expect(sheet.locator('#hex-sheet-title')).toHaveText(firstSuggestion);
    await expect(tree(page).locator('[data-node="outpost:outpost-1"]')).toContainText(
      `${firstSuggestion} (-3, 0)`,
    );

    // 2. Tentativa de injeção de Markdown recebe recusa legível sem alterar o nome.
    const input = nameForm.getByLabel('Nome do posto');
    await input.fill('**[evil](https://x)**');
    await nameForm.getByRole('button', { name: 'Salvar nome' }).click();
    await expect(toasts(page)).toContainText(/letras|caracteres|inválid/i);
    await expect(sheet.locator('#hex-sheet-title')).toHaveText(firstSuggestion);

    // 3. Batiza com acento, apóstrofo e hífen; conclui a obra e atravessa risco, dano e reparo.
    await input.fill("São D'Oeste-2");
    await nameForm.getByRole('button', { name: 'Salvar nome' }).click();
    await expect(sheet.locator('#hex-sheet-title')).toHaveText("São D'Oeste-2");

    await world.passTime(45 * MINUTE, page);
    await expect(mineHex).toHaveAttribute('data-outpost', 'active');

    await world.control('raid-in', { inSeconds: 300 });
    await world.passTime(MINUTE, page);

    await page.getByRole('tab', { name: 'Feudo' }).click();
    await expect(fief(page).getByTestId('raid-outpost-risk')).toContainText("São D'Oeste-2");

    await world.passTime(5 * MINUTE, page);
    await page.getByRole('tab', { name: 'Exército' }).click();
    await expect(page.getByTestId('battle-damaged-outpost').first()).toContainText("São D'Oeste-2");

    // Reparo pela paleta mostra o nome batizado.
    await palette(page, 'Reparar posto');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText("São D'Oeste-2 (-3, 0)");
    await dialog.getByRole('option', { name: /São D'Oeste-2 \(-3, 0\)/ }).click();
    await expect(dialog).toHaveCount(0);

    // Crônica do dono mostra o nome batizado.
    // O app ainda pode estar corrigindo o endereço da ordem anterior: tenta de novo até abrir.
    const chronicle = page.getByRole('tabpanel', { name: 'Crônica' });
    await expect(async () => {
      await page.goto('/#/cronica');
      await expect(chronicle).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });
    await expect(chronicle).toContainText("São D'Oeste-2");

    // 4. Voltar ao nome do terreno, sem os avisos da incursão por cima da ficha.
    await palette(page, 'Silenciar notificações');
    await page.getByRole('tab', { name: 'Mapa' }).click();
    await mineHex.click();
    await sheet.getByRole('button', { name: 'Usar nome do terreno' }).click();
    await expect(sheet.locator('#hex-sheet-title')).toHaveText('Veio de Ferro');
    const finalView = await serverView(page, request);
    const hex = finalView.map.hexes.find((entry) => entry.q === -3 && entry.r === 0);
    expect(hex && 'outpost' in hex ? hex.outpost?.name : undefined).toBeNull();
    expect(world.problems).toEqual([]);
  });

  test('Santuário exibe as três bênçãos, confirma em duas etapas na ficha e na paleta, mostra lembrete único em Hoje e passa 390 px, temas e modo discreto (V6A-T5)', async ({
    context,
    request,
    world,
  }) => {
    world.seed('oferenda-v6a-t5');
    const page = await world.open(context);
    await playNow(page);

    // Avista o Santuário (0,4) e garante estoque suficiente para a oferenda do Salão Nv1.
    await world.stock('food', 200);
    await world.stock('gold', 150);
    await world.mapFog({ '0,4': 'sighted' });
    await world.passTime(MINUTE, page);

    // Com a janela de Votos aberta, o lembrete espera a vez dele.
    await tree(page).locator('[data-node="today"]').click();
    await expect(page.getByTestId('offering-reminder')).toHaveCount(0);
    await page.getByRole('tab', { name: 'Exército' }).click();
    const vowsPanel = page.getByTestId('vows-panel');
    await vowsPanel.getByTestId('vows-review-open').click();
    await vowsPanel.getByTestId('vows-confirm-button').click();
    await expect(vowsPanel.getByTestId('vows-review-open')).toHaveCount(0);

    // 1. Em Hoje, "Antes de partir" mostra o lembrete calmo (sem badge nem alarme), no máximo uma vez no ano.
    await tree(page).locator('[data-node="today"]').click();
    const reminder = page.getByTestId('offering-reminder');
    await expect(reminder).toBeVisible();
    await expect(page.locator('.activity-badge')).toHaveCount(0);
    await expect(page.locator('.status-warning')).toHaveCount(0);

    // Sai e volta para Hoje: não repete o lembrete no mesmo ano.
    await tree(page).locator('[data-node="fief"]').click();
    await tree(page).locator('[data-node="today"]').click();
    await expect(page.getByTestId('offering-reminder')).toHaveCount(0);

    // 2. Modo discreto mantém a bancada limpa sem alarmes.
    await palette(page, 'Preferências');
    const discreet = page.getByRole('group', { name: 'Modo discreto' }).getByRole('checkbox');
    await discreet.check();
    await expect(page.locator('.activity-badge')).toHaveCount(0);
    await expect(page.locator('.status-warning')).toHaveCount(0);
    await discreet.uncheck();

    // 3. No Mapa, seleciona o Santuário (0,4): ficha mostra custo, três bênçãos e efeitos.
    await tree(page).locator('[data-node="map"]').click();
    const mapSvg = page.locator('svg.hex-map-svg');
    const sheet = page.getByTestId('hex-sheet');
    await mapSvg.locator('g[data-hex="0,4"]').click();

    const offering = sheet.getByTestId('sanctuary-offering');
    await expect(offering).toBeVisible();
    await expect(offering.getByTestId('offering-cost')).toBeVisible();
    await expect(offering.locator('[data-blessing-id]')).toHaveCount(3);
    await expect(mapSvg.locator('[style]')).toHaveCount(0);

    // Contraste e ausência de rolagem horizontal nos três temas.
    for (const theme of THEMES) {
      await page.evaluate((chosen) => {
        document.documentElement.setAttribute('data-theme', chosen);
      }, theme);
      expect(await lowContrast(page), `contraste Oferenda (${theme})`).toEqual([]);
      expect(await overflow(page), `transbordo Oferenda (${theme})`).toEqual({
        page: 0,
        content: 0,
      });
    }
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });

    // 4. Celular (390×844): ficha do Santuário abaixo do mapa sem rolagem horizontal nem baixo contraste.
    await page.setViewportSize({ width: 390, height: 844 });
    await mapSvg.locator('g[data-hex="0,4"]').click();
    await expect(sheet.getByTestId('sanctuary-offering')).toBeVisible();
    await expect(async () => {
      expect(await overflow(page)).toEqual({ page: 0, content: 0 });
    }).toPass({ timeout: 3_000 });
    expect(await lowContrast(page), 'contraste Oferenda (390 px)').toEqual([]);

    // 5. Volta para 1280×720 e testa confirmação em duas etapas: cancelar não gasta; confirmar registra a oferenda.
    await page.setViewportSize({ width: 1280, height: 720 });
    await mapSvg.locator('g[data-hex="0,4"]').click();
    const seedButton = sheet.locator('[data-blessing-id="seed"] button');
    await seedButton.focus();
    await page.keyboard.press('Enter');

    const cancelDialog = page.getByRole('dialog');
    await expect(cancelDialog).toBeVisible();
    await cancelDialog.getByRole('button', { name: 'Agora não' }).click();
    await expect(cancelDialog).toHaveCount(0);
    expect((await serverView(page, request)).offering?.options.length).toBe(3);

    // Confirma pela Paleta de Comandos em duas etapas (escolher bênção → confirmar).
    await palette(page, 'Fazer oferenda');
    const pickDialog = page.getByRole('dialog');
    await expect(pickDialog).toBeVisible();
    await pickDialog.getByRole('option', { name: /Bênção da Semente/ }).click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toContainText('Bênção da Semente');
    await confirmDialog.getByRole('button', { name: /Fazer oferenda/i }).click();
    await expect(confirmDialog).toHaveCount(0);

    // Após a compra, a ficha mostra a bênção pendente até o próximo amanhecer e não lista mais opções.
    await expect(sheet.getByTestId('sanctuary-offering')).toContainText('Bênção da Semente');
    await expect(sheet.locator('[data-blessing-id]')).toHaveCount(0);
    expect((await serverView(page, request)).offering?.options).toEqual([]);
    expect(await cutTreeRows(page)).toEqual([]);
    expect(world.problems).toEqual([]);
  });
});
