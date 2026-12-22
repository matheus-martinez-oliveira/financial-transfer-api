# Financial Transfers and Account Statements

[![CI](https://github.com/matheus-martinez-oliveira/financial-transfer-api/actions/workflows/ci.yml/badge.svg)](https://github.com/matheus-martinez-oliveira/financial-transfer-api/actions/workflows/ci.yml)

**Academic project date** — November 2025

This educational adaptation combines the Node.js and Express API, local form and [MySQL statement project](https://github.com/matheus-martinez-oliveira/financial-statement-mysql) from the same interdisciplinary assignment. The database integration was added later with AI assistance.

## Local demo

Use Node.js 22 and a fresh, isolated MySQL 8 instance. The script creates financial_statement_demo and seeds two fictional accounts. Run it only once per fresh instance. Replace the sample credentials with local values.

```sh
mysql -u demo -p < sql/demo.sql
npm install
DATABASE_URL=mysql://demo:password@127.0.0.1:3306/financial_statement_demo npm start
```

Open http://localhost:3000 for the local form. Try the API in another terminal.

```sh
curl -X POST http://localhost:3000/api/transferencia -H 'Content-Type: application/json' -d '{"contaOrigem":"12345","contaDestino":"76498","valor":100}'
curl 'http://localhost:3000/api/extrato/12345?inicio=2020-01-01'
```

The first transfer changes balances from 10000 and 500 to 9900 and 600. The API locks accounts in a consistent order and records paired debit and credit entries under one UUID in a single transaction. EP_ExtratoConta returns the current balance across all entries and up to ten latest entries since the requested date.

## Verification

Run `npm test` for in-memory checks. The integration test requires TEST_DATABASE_URL pointing to a separate, freshly seeded disposable instance. It changes balances. CI supplies this environment and checks concurrent transfers, persistence, dates and statement limits.

## Limitations

Use fictional data only. The local form checks age and input formats without opening accounts or verifying CPF identity. The API has no authentication or request deduplication. It is unsuitable for real financial transactions.
