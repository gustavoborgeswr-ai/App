const { chromium } = require('playwright');
const BASE = 'http://localhost:8767';
const erros = [];
const resultado = {};

async function medir(page) {
  return page.evaluate(() => ({
    rolagemHorizontal: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    largura: document.documentElement.scrollWidth,
    texto: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400),
  }));
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });

  // Celular
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') erros.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => erros.push(`pageerror: ${e.message}`));

  // 1) Senha errada
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByLabel('E-mail').fill('aluno@teste.local');
  await page.getByLabel('Senha').fill('errada');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByText('E-mail ou senha inválidos').waitFor({ timeout: 8000 });
  resultado.login_erro = await medir(page);
  await page.screenshot({ path: `${process.env.SAIDA || '.'}/ux-390-login-erro.png`, fullPage: true });

  // 2) Senha certa
  await page.getByLabel('Senha').fill('senha-certa');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByText('Próximo treino').waitFor({ timeout: 10000 });
  await page.waitForTimeout(400);
  resultado.inicio = await medir(page);
  await page.screenshot({ path: `${process.env.SAIDA || '.'}/ux-390-inicio.png`, fullPage: true });

  // 3) Abas
  await page.getByText('Treinos', { exact: true }).last().click();
  await page.getByText('Todas as semanas liberadas').waitFor({ timeout: 8000 });
  resultado.treinos = await medir(page);
  await page.screenshot({ path: `${process.env.SAIDA || '.'}/ux-390-treinos.png`, fullPage: true });

  // 4) Sessão (primeira da semana 1)
  await page.getByRole('button', { name: 'Abrir Superior A, semana 1', exact: true }).click();
  await page.getByText('BLOCO 01').waitFor({ timeout: 8000 });
  await page.waitForTimeout(300);
  resultado.sessao = await medir(page);
  resultado.sessao.demoAviso = (await page.getByText('Demonstração ainda não disponível').count());
  resultado.sessao.botoesDemo = (await page.getByRole('button', { name: 'Ver demonstração' }).count());
  await page.screenshot({ path: `${process.env.SAIDA || '.'}/ux-390-sessao.png`, fullPage: true });

  // 5) Perfil e saída
  await page.goBack();
  await page.getByText('Próximas sessões').or(page.getByText('Próximo treino')).first().waitFor({ timeout: 8000 });
  await page.getByText('Perfil', { exact: true }).last().click();
  await page.getByText('Sair da conta').waitFor({ timeout: 8000 });
  resultado.perfil = await medir(page);
  await page.screenshot({ path: `${process.env.SAIDA || '.'}/ux-390-perfil.png`, fullPage: true });
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await page.getByLabel('E-mail').waitFor({ timeout: 8000 });
  resultado.depois_sair = { voltouParaLogin: true };

  // Desktop
  const desk = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const p2 = await desk.newPage();
  p2.on('console', (m) => { if (m.type() === 'error') erros.push(`desktop console: ${m.text()}`); });
  p2.on('pageerror', (e) => erros.push(`desktop pageerror: ${e.message}`));
  await p2.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await p2.getByLabel('E-mail').fill('aluno@teste.local');
  await p2.getByLabel('Senha').fill('senha-certa');
  await p2.getByRole('button', { name: 'Entrar' }).click();
  await p2.getByText('Próximo treino').waitFor({ timeout: 10000 });
  await p2.waitForTimeout(300);
  resultado.desktop_inicio = await medir(p2);
  await p2.screenshot({ path: `${process.env.SAIDA || '.'}/ux-1280-inicio.png` });

  await browser.close();
  console.log(JSON.stringify({ resultado, erros }, null, 1));
})().catch((e) => { console.error('FALHA:', e.message); console.log(JSON.stringify({ erros }, null, 1)); process.exit(1); });
