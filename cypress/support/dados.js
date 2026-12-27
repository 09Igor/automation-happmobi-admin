const fixos = require('../fixtures/usuario.json')

// CPF fictício com dígitos verificadores válidos
function cpfValido() {
  const digitos = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10))
  const verificador = (base) => {
    const soma = base.reduce((total, digito, i) => total + digito * (base.length + 1 - i), 0)
    const resto = (soma * 10) % 11
    return resto === 10 ? 0 : resto
  }
  digitos.push(verificador(digitos))
  digitos.push(verificador(digitos))
  // Sequências como 111.111.111-11 passam na conta, mas são inválidas
  if (new Set(digitos).size === 1) return cpfValido()
  return digitos.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

// Dados fixos da fixture + dados únicos. O login não é digitado: a plataforma
// usa o próprio e-mail como login.
function novoUsuario(alteracoes = {}) {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`
  return {
    ...fixos,
    nome: `QA Automacao ${id}`,
    email: `qa.auto.${id}@example.com`,
    cpf: cpfValido(),
    matricula: id.slice(-10),
    senha: `Qa!${id}`,
    ...alteracoes,
  }
}

module.exports = { novoUsuario, cpfValido }
