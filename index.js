const express = require('express');
const { randomUUID } = require('node:crypto');
const path = require('node:path');

const ledger = require("./ledger");
function createApp(pool) {
  const app = express();
  // Balances are integer cents to avoid floating-point accumulation.
  const contas = new Map([['12345', 1000000], ['76498', 50000]]);
  const transacoes = [];
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));
  app.post('/api/transferencia', async (req, res, next) => {
    const { contaOrigem, contaDestino, valor } = req.body || {};
    const fail = mensagem => res.status(400).json({ mensagem });
    if (typeof contaOrigem !== 'string' || typeof contaDestino !== 'string' ||
        !contas.has(contaOrigem) || !contas.has(contaDestino)) {
      return fail('Conta origem ou destino inválida');
    }
    if (contaOrigem === contaDestino) return fail('Contas devem ser diferentes');
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) {
      return fail('Valor inválido');
    }
    const cents = Math.round(valor * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0 || cents / 100 !== valor) {
      return fail('Valor deve ter até duas casas decimais');
    }
    if (pool) {
      const idTransacao = randomUUID();
      try {
        const balances = await ledger.transfer(pool, contaOrigem, contaDestino, cents, idTransacao);
        return res.json({mensagem:'Transferência realizada com sucesso', idTransacao, ...balances});
      } catch (err) {
        if (err instanceof RangeError) return fail(err.message);
        return next(err);
      }
    }
    if (contas.get(contaOrigem) < cents) return fail('Saldo insuficiente');
    if (!Number.isSafeInteger(contas.get(contaDestino) + cents)) return fail('Saldo destino inválido');
    const idTransacao = randomUUID();
    transacoes.push({ id: idTransacao, contaOrigem, contaDestino, valor,
      data: new Date().toISOString(), status: 'Concluída' });
    contas.set(contaOrigem, contas.get(contaOrigem) - cents);
    contas.set(contaDestino, contas.get(contaDestino) + cents);
    return res.status(200).json({
      mensagem: 'Transferência realizada com sucesso', idTransacao,
      novoSaldoOrigem: contas.get(contaOrigem) / 100,
      novoSaldoDestino: contas.get(contaDestino) / 100
    });
  });
  if (pool) app.get('/api/extrato/:conta', async (req,res,next) => {
    const {inicio} = req.query;
    if (!contas.has(req.params.conta) || typeof inicio !== 'string' ||
        !/^[1-9]\d{3}-\d\d-\d\d$/.test(inicio) || !Number.isFinite(Date.parse(inicio)) ||
        new Date(inicio).toISOString().slice(0,10) !== inicio) {
      return res.status(400).json({mensagem:'Conta ou data inválida'});
    }
    try {
      res.json(await ledger.statement(pool, req.params.conta, inicio));
    } catch (err) {
      if (err instanceof RangeError) return res.status(404).json({mensagem:err.message});
      next(err);
    }
  });
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ mensagem: 'JSON inválido' });
    if (err.type === 'entity.too.large') return res.status(413).json({ mensagem: 'Requisição muito grande' });
    res.status(500).json({ mensagem: 'Erro interno' });
  });
  return app;
}
if (require.main === module) {
  if (!process.env.DATABASE_URL) throw Error('Set DATABASE_URL to the MySQL demo database');
  createApp(require('mysql2/promise').createPool(process.env.DATABASE_URL)).listen(3000, '127.0.0.1', () => console.log('http://localhost:3000'));
}
module.exports = { createApp };
