const fs = require('fs');
const path = require('path');

module.exports = (req, res) => {
  const { username = '', password = '' } = req.query || {};
  let clientes = [];
  try {
    let raw = (process.env.CLIENTES || '[]').trim().replace(/^`+|`+$/g, '');
    if (!raw.startsWith('[')) raw = '[{' + raw + '}]';
    clientes = JSON.parse(raw);
  } catch (e) {}
  const c = clientes.find(x => x.usuario === username && x.senha === password);
  const hoje = new Date().toISOString().slice(0, 10);
  if (!c || c.bloqueado || (c.vencimento && c.vencimento < hoje)) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('Acesso bloqueado ou vencido. Fale com o suporte.');
  }
  const lista = fs.readFileSync(path.join(process.cwd(), 'public', 'lista.m3u'));
  res.setHeader('Content-Type', 'audio/x-mpegurl; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(lista);
};
