// Account rows serialize writers even though balances are derived from entries.
async function transfer(pool, from, to, cents, id) {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const balances = {};
    for (const account of [from,to].sort()) {
      const [rows] = await db.execute('SELECT id_conta FROM Contas WHERE id_conta=? FOR UPDATE',[account]);
      if (!rows.length) throw new RangeError('Conta inexistente');
    }
    for (const account of [from,to]) {
      const [[row]] = await db.execute(
        "SELECT COALESCE(SUM(IF(tipo='CREDITO',valor,-valor)),0)*100 AS cents FROM Transacoes WHERE id_conta=?", [account]);
      balances[account] = Number(row.cents);
      if (!Number.isSafeInteger(balances[account])) throw new RangeError('Saldo inválido');
    }
    if (balances[from] < cents) throw new RangeError('Saldo insuficiente');
    if (!Number.isSafeInteger(balances[to]+cents)) throw new RangeError('Saldo destino inválido');
    const amount = (cents/100).toFixed(2);
    await db.execute(
      "INSERT INTO Transacoes(id_conta, tipo, valor, transferencia) VALUES (?, 'DEBITO', ?, ?), (?, 'CREDITO', ?, ?)",
      [from,amount,id,to,amount,id]);
    await db.commit();
    return { novoSaldoOrigem:(balances[from]-cents)/100, novoSaldoDestino:(balances[to]+cents)/100 };
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    db.release();
  }
}

async function statement(pool, account, date) {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const [rows] = await db.execute('SELECT id_conta FROM Contas WHERE id_conta=? FOR SHARE',[account]);
    if (!rows.length) throw new RangeError('Conta inexistente');
    const [sets] = await db.query('CALL EP_ExtratoConta(?,?)',[account,date]);
    await db.commit();
    return {saldo:sets[0][0].Saldo_Atual, transacoes:sets[1]};
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    db.release();
  }
}
module.exports = {transfer,statement};
