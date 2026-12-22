const test = require('node:test');
const assert = require('node:assert/strict');
const mysql = require('mysql2/promise');
const {createApp} = require('./index');

test('persistent statement, paired entries and concurrent overdraft protection',
  {skip: !process.env.TEST_DATABASE_URL}, async t => {
    assert.equal(new URL(process.env.TEST_DATABASE_URL).pathname, '/financial_statement_demo');
    const pool = mysql.createPool(process.env.TEST_DATABASE_URL);
    const server = createApp(pool).listen(0,'127.0.0.1');
    t.after(async () => { server.close(); await pool.end(); });
    await require('node:events').once(server,'listening');
    const base = 'http://127.0.0.1:'+server.address().port+'/api/';
    const send = valor => fetch(base+'transferencia',{method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({contaOrigem:'12345',contaDestino:'76498',valor})});
    const get = async id => (await fetch(base+'extrato/'+id+'?inicio=2020-01-01')).json();
    assert.equal((await fetch(base+'extrato/12345?inicio=2025-02-30')).status,400);
    assert.equal((await send(0.001)).status,400);
    const results = await Promise.all([send(6000.01),send(6000.01)]);
    assert.deepEqual(results.map(r=>r.status).sort(),[200,400]);
    const {idTransacao} = await results.find(r=>r.ok).json();
    const a = await get('12345'), b = await get('76498');
    assert.equal(a.saldo,'3999.99');
    assert.equal(b.saldo,'6500.01');
    for (const row of [a,b]) {
      assert.equal(row.transacoes.length,2);
      assert.equal(row.transacoes[0].transferencia,idTransacao);
    }
    const other = mysql.createConnection(process.env.TEST_DATABASE_URL);
    const db = await other;
    try {
      const [[{total}]] = await db.query("SELECT SUM(IF(tipo='CREDITO',valor,-valor)) AS total FROM Transacoes");
      assert.equal(total,'10500.00');
    } finally { await db.end(); }
    for(let i=0;i<10;i++) assert.equal((await send(0.01)).status,200);
    assert.equal((await get('12345')).transacoes.length,10);
  });
