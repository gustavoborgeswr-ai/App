// Passo pós-build da versão web: adiciona as metas de PWA (manifest, cor do tema, ícone de tela inicial)
// ao HTML já exportado pelo Expo. Feito fora do +html de propósito: a casca customizada
// impede o Expo de injetar os scripts dos bundles.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist', import.meta.url).pathname;
const METAS = `
<link rel="manifest" href="/manifest.json"/>
<meta name="theme-color" content="#000000"/>
<meta name="apple-mobile-web-app-capable" content="yes"/>
<meta name="apple-mobile-web-app-title" content="Borges"/>
<link rel="apple-touch-icon" href="/icon-192.png"/>`;

function htmlsEm(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return htmlsEm(caminho);
    return nome.endsWith('.html') ? [caminho] : [];
  });
}

let alterados = 0;
for (const arquivo of htmlsEm(DIST)) {
  let html = readFileSync(arquivo, 'utf8');
  if (html.includes('rel="manifest"')) continue;
  html = html.replace(/<html lang="[^"]*"/, '<html lang="pt-BR"');
  html = html.replace('</head>', `${METAS}</head>`);
  writeFileSync(arquivo, html);
  alterados++;
}
console.log(`PWA: metas adicionadas em ${alterados} página(s).`);
