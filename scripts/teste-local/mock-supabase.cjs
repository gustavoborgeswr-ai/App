// Servidor de teste que imita as rotas do Supabase usadas pelo app (auth, planos e registro). Só para checar a interface.
const http = require('http');
const fs = require('fs');
const planos = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const porta = Number(process.argv[3] || 54321);
const usuario = { id: 'u-aluno-1', aud: 'authenticated', role: 'authenticated', email: 'aluno@teste.local', app_metadata: {}, user_metadata: {}, created_at: '2026-11-01T00:00:00Z' };
const token = () => ['eyJhbGciOiJIUzI1NiJ9', Buffer.from(JSON.stringify({ sub: usuario.id, exp: 9999999999 })).toString('base64url'), 'sinal'].join('.');
const sessao = () => ({ access_token: token(), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'refresco-teste', user: usuario });

// Registro gravado pelo app, por tabela. Chave: id da linha (como o Supabase faz no upsert).
const tabelas = { sessoes_realizadas: new Map(), series_registradas: new Map() };
// Quando true, as gravações recebem 503: simula servidor fora do ar (o app deve guardar e tentar de novo).
let falhar = false;

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  let corpo = '';
  req.on('data', (d) => (corpo += d));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    const json = (status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
    if (url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
      const dados = JSON.parse(corpo || '{}');
      if (dados.password === 'senha-certa') return json(200, sessao());
      return json(400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
    }
    if (url.pathname === '/auth/v1/logout') return res.writeHead(204).end();
    if (url.pathname === '/auth/v1/user') return json(200, usuario);

    // Controles de teste (não existem no Supabase real).
    if (url.pathname === '/__controle') {
      falhar = url.searchParams.get('falhar') === 'sim';
      return json(200, { falhar });
    }
    if (url.pathname === '/__estado') {
      return json(200, {
        sessoes_realizadas: [...tabelas.sessoes_realizadas.values()],
        series_registradas: [...tabelas.series_registradas.values()],
      });
    }

    const tabela = url.pathname.replace('/rest/v1/', '');
    if (req.method === 'POST' && tabelas[tabela]) {
      if (falhar) return json(503, { message: 'servidor indisponível (teste)' });
      const recebido = JSON.parse(corpo || '[]');
      for (const linha of Array.isArray(recebido) ? recebido : [recebido]) {
        tabelas[tabela].set(linha.id, { ...tabelas[tabela].get(linha.id), ...linha });
      }
      return res.writeHead(201).end();
    }

    if (url.pathname === '/rest/v1/planos') {
      const id = url.searchParams.get('id');
      let lista = planos;
      if (id) lista = planos.filter((p) => `eq.${p.id}` === id);
      if ((req.headers.accept || '').includes('vnd.pgrst.object')) return lista[0] ? json(200, lista[0]) : json(406, { code: 'PGRST116' });
      return json(200, lista);
    }
    json(404, { message: 'rota de teste não prevista: ' + url.pathname });
  });
}).listen(porta, () => console.log('mock supabase na porta ' + porta));
