const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../index');
const { validate } = require('../public/script');

test('transfer and rejected requests', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const url = 'http://127.0.0.1:' + server.address().port + '/api/transferencia';
    const send = body => fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const base = { contaOrigem:'12345', contaDestino:'76498', valor:100 };
    for (const changes of [{valor:-1},{valor:'100'},{valor:0.001},{valor:10001},{contaDestino:'12345'},{contaDestino:'unknown'}]) {
      assert.equal((await send({...base,...changes})).status,400);
    }
    const response = await send(base);
    assert.equal(response.status,200);
    const data = await response.json();
    assert.equal(data.novoSaldoOrigem,9900);
    assert.equal(data.novoSaldoDestino,600);
    assert.match(data.idTransacao,/^[0-9a-f-]{36}$/);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
test('form validation', () => {
  const today = new Date(2026, 0, 1);
  assert.deepEqual(validate('12345678900','2000-01-01','11999999999',today),{});
  assert.ok(validate('abc','2015-01-01','1',today).data);
  assert.ok(validate('12345678900','2000-02-30','11999999999',today).data);
  assert.ok(validate('abc','2000-01-01','1',today).cpf);
  assert.ok(validate('12345678900','2000-01-01','1',today).telefone);
});
