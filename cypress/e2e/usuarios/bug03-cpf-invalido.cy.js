// BUG-03: o sistema aceita CPF inválido. Estes testes descrevem o comportamento
// CORRETO, por isso falham até o bug ser corrigido. Não ajustar para passar.
const cpfs = require('../../fixtures/cpfs-invalidos.json')
const { novoUsuario } = require('../../support/dados')
const lista = require('../../pages/UsuariosListaPage')
const form = require('../../pages/UsuarioFormPage')
const { registrar } = require('../../support/limpeza')

// Espera a tela responder, com erro ou com sucesso, e exige que seja o erro.
// Assim a falha mostra o que o sistema respondeu, e não só "não encontrado".
function deveRecusarCpf() {
  cy.contains(/CPF inválido|com sucesso/i)
    .should('be.visible')
    .then(($aviso) => expect($aviso.text(), 'resposta do sistema').to.match(/CPF inválido/i))
}

describe('BUG-03: CPF inválido na criação', () => {
  beforeEach(() => cy.login())

  ;[
    ['CT-12', 'com dígito verificador inválido', cpfs.digitoVerificadorInvalido],
    ['CT-13', 'com todos os dígitos zero', cpfs.todosZeros],
    ['CT-13', 'com todos os dígitos um', cpfs.todosUns],
  ].forEach(([caso, descricao, cpf]) => {
    it(`[BUG-03][${caso}] deve recusar CPF ${descricao} (${cpf})`, () => {
      const usuario = novoUsuario({ cpf })

      cy.enviarNovoUsuario(usuario)

      deveRecusarCpf()
      cy.buscarUsuario(usuario.email).should('eq', false)
    })
  })
})

describe('BUG-03: CPF inválido na edição', () => {
  const usuario = novoUsuario()

  // Um usuário só para os dois testes, para deixar menos resíduo no ambiente
  before(() => {
    cy.login()
    cy.criarUsuario(usuario)
  })

  beforeEach(() => {
    // Os dois testes usam o mesmo usuário: volta para a limpeza a cada um
    registrar(usuario.email)
    cy.login()
  })

  function abrir(acao) {
    cy.buscarUsuario(usuario.email).should('eq', true)
    cy.intercept('GET', '/api/users/users/*').as('detalhe')
    lista.abrirAcao(usuario.email, acao)
    cy.wait('@detalhe')
    form.campo('email').should('have.value', usuario.email)
  }

  ;[cpfs.digitoVerificadorInvalido, cpfs.todosZeros].forEach((cpf) => {
    it(`[BUG-03][CT-28] deve recusar a troca para o CPF ${cpf}`, () => {
      abrir('Editar')
      form.trocarCpf(cpf)
      form.salvar()

      deveRecusarCpf()
      abrir('Visualizar')
      form.campo('cpf').should('have.value', usuario.cpf)
    })
  })
})
