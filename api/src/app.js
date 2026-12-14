'use strict';
const { hashToken } = require('./seguranca');
const { ErroApi, pedidoInvalido, naoAutenticado, semPermissao, naoEncontrado } = require('./erros');
const rotasAuth = require('./routes/auth');
const { rotasCursos } = require('./routes/cursos');
const { rotasInscricoes } = require('./routes/inscricoes');
const rotasParticipantes = require('./routes/participantes');

const LIMITE_CORPO = 16 * 1024;

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    const partes = [];
    let tamanho = 0;
    req.on('data', (parte) => {
      tamanho += parte.length;
      // Acima do limite deixa de guardar, mas lê até ao fim para conseguir responder
      if (tamanho <= LIMITE_CORPO) partes.push(parte);
    });
    req.on('error', reject);
    req.on('end', () => {
      if (tamanho > LIMITE_CORPO) return reject(pedidoInvalido('Pedido demasiado grande.'));
      try {
        const corpo = JSON.parse(Buffer.concat(partes).toString('utf8'));
        if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) throw new Error();
        resolve(corpo);
      } catch {
        reject(pedidoInvalido('O corpo tem de ser um objeto JSON válido.'));
      }
    });
  });
}

function criarApp({ db, config, registar = () => {} }) {
  const rotas = [];
  const rota = (metodo, caminho, perfil, tratar) => {
    const padrao = new RegExp(`^${caminho.replace(':id', '([1-9]\\d{0,14})')}$`);
    rotas.push({ metodo, padrao, perfil, tratar });
  };
  const contexto = { db, config };
  for (const modulo of [rotasAuth, rotasCursos, rotasInscricoes, rotasParticipantes]) modulo(rota, contexto);

  function autenticar(req) {
    const m = /^Bearer ([A-Za-z0-9_-]+)$/i.exec(req.headers.authorization || '');
    if (!m) throw naoAutenticado();
    const tokenHash = hashToken(m[1]);
    const u = db.prepare(`SELECT u.id_utilizador AS id, u.perfil FROM sessao s
      JOIN utilizador u ON u.id_utilizador = s.id_utilizador
      WHERE s.token_hash = ? AND s.expira_em > ?`).get(tokenHash, Date.now());
    if (!u) throw naoAutenticado();
    return { ...u, tokenHash };
  }

  async function processar(req) {
    const caminho = req.url.split('?')[0];
    for (const r of rotas) {
      const m = r.metodo === req.method && r.padrao.exec(caminho);
      if (!m) continue;
      let utilizador = null;
      if (r.perfil !== 'publico') {
        utilizador = autenticar(req);
        if (r.perfil !== 'autenticado' && r.perfil !== utilizador.perfil) throw semPermissao();
      }
      const precisaCorpo = (req.method === 'POST' || req.method === 'PUT')
        && !/\/(logout|cancelar)$/.test(caminho);
      const corpo = precisaCorpo ? await lerCorpo(req) : {};
      return r.tratar({ corpo, utilizador, params: { id: Number(m[1]) } });
    }
    throw naoEncontrado();
  }

  return async function tratarPedido(req, res) {
    const inicio = Date.now();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (config.corsOrigin && req.headers.origin === config.corsOrigin) {
      res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT');
      res.setHeader('Vary', 'Origin');
    }

    let status;
    let corpo;
    try {
      [status, corpo] = req.method === 'OPTIONS' ? [204] : await processar(req);
    } catch (erro) {
      if (erro instanceof ErroApi) {
        status = erro.status;
        corpo = { mensagem: erro.message, codigo: erro.codigo };
      } else {
        status = 500;
        corpo = { mensagem: 'Erro interno do servidor.' };
        registar(`ERRO ${erro.stack || erro}`);
      }
    }
    req.resume();
    if (corpo === undefined) {
      res.writeHead(status).end();
    } else {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo));
    }
    // Nunca registar cabeçalhos nem corpos: contêm tokens e palavras-passe
    registar(`${req.method} ${req.url.split('?')[0]} ${status} ${Date.now() - inicio}ms`);
  };
}

module.exports = { criarApp };
