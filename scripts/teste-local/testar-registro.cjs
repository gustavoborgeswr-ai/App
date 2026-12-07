// Testa o registro de séries no navegador (celular, 390 px): anotar, ficar sem conexão, recarregar sem perder,
// servidor fora do ar com reenvio manual, validação e conclusão. Conferir o que chegou ao servidor de teste.
// Pré-requisitos: mock na porta 54321 com a fixture; build web com EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321; servido na 8767.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:8767';
const MOCK = 'http://localhost:54321';
const SAIDA = process.env.SAIDA || '.';
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixture-planos.json'), 'utf8'));
const sessaoSA = fixture[0].conteudo.semanas[0].sessoes.find((s) => s.id === 'SA');
const ex1 = sessaoSA.principal[0];

const estadoServidor = async () => (await fetch(`${MOCK}/__estado`)).json();
const controle = (sim) => fetch(`${MOCK}/__controle?falhar=${sim ? 'sim' : 'nao'}`);
const rotulo = (campo, serie, ex = ex1) => `${ex.nome}, série ${serie}, ${campo}`;

const falhas = [];
const afirmar = (cond, msg) => {
  if (!cond) falhas.push(msg);
  console.log(`${cond ? 'ok  ' : 'FALHA'} ${msg}`);
};
// Só texto visível: a aba Início fica montada atrás da sessão e tem os mesmos avisos.
const esperarTexto = (page, texto, ms = 8000) =>
  page.getByText(texto).locator('visible=true').first().waitFor({ timeout: ms }).then(() => true, () => false);

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const erros = [];
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  page.on('pageerror', (e) => erros.push('pageerror: ' + e.message));

  const campo = (c, serie, ex = ex1) => page.getByLabel(rotulo(c, serie, ex), { exact: true });
  const digitar = async (locator, texto) => {
    await locator.click();
    await locator.fill(texto);
  };
  const botaoReenviar = page.getByRole('button', { name: 'Tentar enviar de novo', exact: true });

  // Entrar e abrir a sessão A da semana 1
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('E-mail').fill('aluno@teste.local');
  await page.getByLabel('Senha').fill('senha-certa');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByText('Próximo treino').waitFor({ timeout: 10000 });
  await page.getByText('Treinos', { exact: true }).last().click();
  await page.getByRole('button', { name: 'Abrir Superior A, semana 1', exact: true }).click();
  await page.getByText('Terminou o treino?').waitFor({ timeout: 8000 });
  afirmar(await page.getByText('Anote cada série logo depois de fazê-la').count() > 0, 'sessão nova mostra a orientação de registro');

  // 1) Com conexão: anotar a série 1 do primeiro exercício principal
  await digitar(campo('Carga (kg)', 1), '40');
  await digitar(campo('Reps', 1), '10');
  await digitar(campo('RIR', 1), '2');
  await digitar(campo('Dor 0–10', 1), '1');
  afirmar(await esperarTexto(page, 'Tudo enviado'), 'com conexão, o registro é enviado e mostra "Tudo enviado"');
  let s = await estadoServidor();
  const serie1 = s.series_registradas.find((r) => r.exercicio_id === ex1.id && r.ordem === 1 && r.serie === 1);
  afirmar(s.sessoes_realizadas.length === 1, 'uma sessão realizada chegou ao servidor');
  afirmar(serie1 && serie1.carga_kg === 40 && serie1.reps === 10 && serie1.rir === 2 && serie1.dor_eva === 1,
    'a série 1 chegou com carga 40, 10 reps, RIR 2 e dor 1');

  // 2) Sem conexão: o próximo registro fica no aparelho e aparece como pendente
  await ctx.setOffline(true);
  await digitar(campo('Reps', 2), '8');
  afirmar(await esperarTexto(page, 'Aguardando envio'), 'sem conexão, aparece "Aguardando envio"');
  afirmar(await esperarTexto(page, 'Os dados continuam salvos neste aparelho'), 'a falha de envio explica que os dados ficaram no aparelho');
  afirmar(await botaoReenviar.isVisible(), 'o botão "Tentar enviar de novo" aparece enquanto há pendência');
  s = await estadoServidor();
  afirmar(s.series_registradas.length === 1, 'sem conexão, a série 2 ainda não chegou ao servidor');

  // 3) Conexão volta: o envio acontece sozinho (ou pelo botão, se o navegador não avisar)
  await ctx.setOffline(false);
  const automatico = await esperarTexto(page, 'Tudo enviado', 4000);
  if (!automatico) {
    await botaoReenviar.click();
    await esperarTexto(page, 'Tudo enviado');
  }
  s = await estadoServidor();
  afirmar(s.series_registradas.length === 2, `ao voltar a conexão, a série 2 é enviada (${automatico ? 'automático' : 'pelo botão'})`);

  // 4) Servidor fora do ar: registra, recarrega a página e não perde o que foi digitado
  await controle(true);
  await digitar(campo('Reps', 3), '12');
  afirmar(await esperarTexto(page, 'Aguardando envio'), 'com o servidor fora, a série 3 fica pendente');
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText('Terminou o treino?').waitFor({ timeout: 10000 });
  const reps3 = await campo('Reps', 3).inputValue();
  afirmar(reps3 === '12', `após recarregar, o valor digitado continua no campo (lido: "${reps3}")`);
  afirmar(await esperarTexto(page, 'Aguardando envio', 4000), 'após recarregar, a pendência continua registrada');
  await controle(false);
  await botaoReenviar.click();
  afirmar(await esperarTexto(page, 'Tudo enviado'), 'o botão envia a pendência quando o servidor volta');
  s = await estadoServidor();
  afirmar(s.series_registradas.length === 3, 'a série 3 chegou ao servidor depois do reenvio');

  // 5) Validação: valor fora da faixa não é gravado
  await digitar(campo('RIR', 1), '11');
  afirmar(await esperarTexto(page, 'Use um número de 0 a 10.', 4000), 'RIR 11 mostra a mensagem de faixa');
  await page.waitForTimeout(2500);
  s = await estadoServidor();
  const rirAntes = s.series_registradas.find((r) => r.exercicio_id === ex1.id && r.ordem === 1 && r.serie === 1)?.rir;
  afirmar(rirAntes === 2, `RIR inválido não chega ao servidor (servidor continua com ${rirAntes})`);
  await digitar(campo('RIR', 1), '3');
  afirmar(await esperarTexto(page, 'Tudo enviado'), 'corrigido para 3, o valor é enviado');
  s = await estadoServidor();
  const rirDepois = s.series_registradas.find((r) => r.exercicio_id === ex1.id && r.ordem === 1 && r.serie === 1)?.rir;
  afirmar(rirDepois === 3, `o servidor passa a ter RIR 3 (${rirDepois})`);

  // 6) Conclusão
  await page.getByRole('button', { name: 'Concluir treino', exact: true }).click();
  afirmar(await esperarTexto(page, 'Treino concluído em'), 'o botão "Concluir treino" marca a sessão como concluída');
  await page.waitForTimeout(2000);
  s = await estadoServidor();
  afirmar(Boolean(s.sessoes_realizadas[0]?.concluida_em), 'a conclusão chegou ao servidor (concluida_em preenchido)');

  // 7) Layout e tela
  const medidas = await page.evaluate(() => ({
    rolagemHorizontal: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  }));
  afirmar(!medidas.rolagemHorizontal, 'sem rolagem horizontal em 390 px');
  await page.screenshot({ path: `${SAIDA}/registro-390-sessao.png`, fullPage: true });

  // 8) Início sem pendências
  await page.goBack();
  await page.getByText('Início', { exact: true }).last().click();
  await page.getByText('Próximo treino').waitFor({ timeout: 6000 });
  afirmar(await page.getByText('Aguardando envio').count() === 0, 'o início não mostra pendência depois do envio');

  // Erros do console: só os esperados (503 de teste e a rede desligada)
  // Conhecido e pendente (ver docs/AUDITORIA-UX.md): erro de hidratação #418 só no carregamento direto de URL de sessão,
  // inclusive sem login, quando a tela da sessão nem é renderizada. Não é do registro.
  const conhecidos = [/status of 503|ERR_INTERNET_DISCONNECTED|Failed to load resource/, /Minified React error #418/];
  const inesperados = erros.filter((e) => !conhecidos.some((r) => r.test(e)));
  afirmar(inesperados.length === 0, `sem erros inesperados no console (${inesperados.length})`);
  if (inesperados.length) console.log(inesperados.join('\n'));

  await browser.close();
  console.log(JSON.stringify({ servidor: { sessoes: s.sessoes_realizadas.length, series: s.series_registradas.length }, falhas }, null, 1));
  if (falhas.length) process.exit(1);
})().catch((e) => {
  console.error('FALHA:', e.message);
  process.exit(1);
});
