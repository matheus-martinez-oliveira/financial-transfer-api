# Financial Transfer REST API

[![CI](https://github.com/matheus-martinez-oliveira/financial-transfer-api/actions/workflows/ci.yml/badge.svg)](https://github.com/matheus-martinez-oliveira/financial-transfer-api/actions/workflows/ci.yml)

**Academic project date:** November 2025

Educational Node.js and Express project adapted with AI assistance from sections 2.2 and 2.5 of the 2025 Interdisciplinary Integrated Project at Anhanguera University.

## Features

- POST /api/transferencia: account and amount validation, balance verification, UUID and balance updates.
- In-memory transaction history.
- Local account-opening form with CPF length, birth date, minimum age and phone format validation.

## Getting started

Requires Node.js 22 or newer.

```sh
npm install
npm start
```

Open http://localhost:3000 for the form. Example API request:

```sh
curl -X POST http://localhost:3000/api/transferencia -H 'Content-Type: application/json' -d '{"contaOrigem":"12345","contaDestino":"76498","valor":100}'
```

Expected balances after the first successful request: 9900 and 600. Each transfer receives a UUID.

Run tests with `npm test`. Test cases are provided but have not yet been executed in the publication environment.

## Adaptation and limitations

The original endpoint, Portuguese request fields and demonstration balances are retained. Improvements include integer-cent arithmetic, strict numeric validation, rejection of same-account transfers, native UUID generation and the minimum-age check specified in the report. The original code used in-memory objects rather than a real database; this adaptation also uses in-memory storage. The form only validates locally and does not create an account or transmit personal information. CPF validation checks format and length, not official checksum or identity. No authentication, durable ledger or production banking security is implemented. Use fictional data only.

## Continuous integration

GitHub Actions runs the project checks on pushes and pull requests. See the linked workflow for actual results. A configured workflow does not imply passing tests.
