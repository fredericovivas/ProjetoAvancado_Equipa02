'use strict';
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const { lerConfig } = require('./src/config');
const { abrirBaseDados } = require('./src/db');
const { criarRegisto } = require('./src/registos');
const { criarApp } = require('./src/app');

const config = lerConfig();
const temTls = Boolean(config.tlsCert && config.tlsKey);
if (!temTls && !config.permitirHttp) {
  console.error('Defina TLS_CERT e TLS_KEY (ou ALLOW_HTTP=true, apenas em desenvolvimento).');
  process.exit(1);
}

const db = abrirBaseDados(config.dbPath);
const registar = criarRegisto(config.logFile);
const app = criarApp({ db, config, registar });
const servidor = temTls
  ? https.createServer({ cert: fs.readFileSync(config.tlsCert), key: fs.readFileSync(config.tlsKey) }, app)
  : http.createServer(app);

servidor.listen(config.porta, config.host, () => {
  registar(`API disponível em ${temTls ? 'https' : 'http'}://${config.host}:${servidor.address().port}`);
});

for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.on(sinal, () => servidor.close(() => { db.close(); process.exit(0); }));
}
