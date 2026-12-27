const { novoUsuario } = require('../../support/dados')
const lista = require('../../pages/UsuariosListaPage')
const form = require('../../pages/UsuarioFormPage')

describe('Admin > Usuários: criação', () => {
  beforeEach(() => cy.login())

  it('[CT-09] deve criar um usuário válido e mostrar os mesmos dados em Visualizar', () => {
    const usuario = novoUsuario()

    cy.criarUsuario(usuario)

    cy.buscarUsuario(usuario.email).should('eq', true)
    lista.linha(usuario.email).should('contain.text', usuario.nome)

    cy.intercept('GET', '/api/users/users/*').as('detalhe')
    lista.abrirAcao(usuario.email, 'Visualizar')
    cy.wait('@detalhe')

    // A plataforma usa o e-mail como login
    form.campo('login').should('have.value', usuario.email)
    ;[
      'nome', 'email', 'cpf', 'empresa', 'pais', 'cidade', 'estado', 'matricula',
      'cargo', 'dataCriacao', 'dataNascimento', 'dataAdmissao',
    ].forEach((campo) => form.campo(campo).should('have.value', usuario[campo]))
    form.gestor().should('contain.text', usuario.gestor)
  })
})
