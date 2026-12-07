// Servidor de teste com URLs limpas: /login -> login.html, como um host estático faria.
const http = require('http'); const fs = require('fs'); const path = require('path');
const RAIZ = process.argv[2]; const PORTA = Number(process.argv[3]);
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.css': 'text/css' };
http.createServer((req, res) => {
  let rota = decodeURIComponent(req.url.split('?')[0]);
  const candidatos = [path.join(RAIZ, rota), path.join(RAIZ, rota + '.html'), path.join(RAIZ, rota, 'index.html')];
  const achado = candidatos.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || path.join(RAIZ, '+not-found.html');
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(achado)] || 'application/octet-stream' });
  fs.createReadStream(achado).pipe(res);
}).listen(PORTA);
