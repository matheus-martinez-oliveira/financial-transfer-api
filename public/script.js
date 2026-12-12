'use strict';
function validate(cpf, birth, phone, today = new Date()) {
  const errors = {};
  if (!/^\d{11}$/.test(cpf.replace(/[.\-]/g, ''))) errors.cpf = 'Informe 11 dígitos.';
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth);
  let valid = false;
  if (parts) {
    const [, y, m, d] = parts.map(Number);
    const date = new Date(y, m - 1, d);
    let age = today.getFullYear() - y;
    if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
    valid = date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d && age >= 18;
  }
  if (!valid) errors.data = 'Informe uma data válida e idade mínima de 18 anos.';
  if (!/^[1-9]\d{9,10}$/.test(phone.replace(/[()\s-]/g, ''))) errors.telefone = 'Informe 10 ou 11 dígitos com DDD.';
  return errors;
}
if (typeof module !== 'undefined') module.exports = { validate };
if (typeof document !== 'undefined') {
  document.getElementById('cadastro-form').addEventListener('submit', event => {
    event.preventDefault();
    const get = id => document.getElementById(id);
    const errors = validate(get('cpf').value, get('data-nascimento').value, get('telefone').value);
    for (const key of ['cpf', 'data', 'telefone']) get(key + '-error').textContent = errors[key] || '';
    get('status').textContent = Object.keys(errors).length ? 'Revise os campos.' : 'Validação concluída. Nenhum dado enviado.';
  });
}
