'use strict';
const fs = require('node:fs');
const path = require('node:path');

function criarRegisto(ficheiro) {
  fs.mkdirSync(path.dirname(ficheiro), { recursive: true });
  return (mensagem) => {
    const linha = `${new Date().toISOString()} ${mensagem}`;
    console.log(linha);
    fs.appendFile(ficheiro, `${linha}\n`, (erro) => { if (erro) console.error(erro.message); });
  };
}

module.exports = { criarRegisto };
