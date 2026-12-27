const loginPage = require('../pages/LoginPage')
const lista = require('../pages/UsuariosListaPage')
const form = require('../pages/UsuarioFormPage')
const { registrar } = require('./limpeza')

// Guarda a sessão para não repetir o login a cada teste
Cypress.Commands.add('login', () => {
  const usuario = Cypress.env('USUARIO')
  cy.session(
    ['admin', usuario],
    () => {
      cy.intercept('POST', '/api/users/auth').as('autenticar')
      loginPage.entrar(usuario, Cypress.env('SENHA'))
      cy.wait('@autenticar').its('response.statusCode').should('eq', 200)
      cy.location('pathname', { timeout: 60000 }).should('match', /^\/app/)
    },
    {
      // A plataforma guarda o token no sessionStorage
      validate() {
        cy.getAllSessionStorage().then((porSite) => {
          const sessao = porSite[new URL(Cypress.config('baseUrl')).origin]
          expect(Boolean(sessao?.token), 'sessão com token').to.eq(true)
        })
      },
    },
  )
})

// Preenche e envia o cadastro, sem supor se o sistema vai aceitar
Cypress.Commands.add('enviarNovoUsuario', (usuario) => {
  lista.visitar()
  lista.adicionarUsuario()
  form.preencher(usuario)
  // Registrado antes de salvar: se o teste falhar depois, a limpeza ainda o encontra
  cy.then(() => registrar(usuario.email))
  form.salvar()
})

// Cadastra um usuário válido e confirma que foi gravado
Cypress.Commands.add('criarUsuario', (usuario) => {
  cy.intercept('POST', '/api/users/users').as('criarUsuario')
  cy.enviarNovoUsuario(usuario)
  cy.wait('@criarUsuario').its('response.statusCode').should('eq', 200)
  cy.contains('Usuário criado com sucesso!').should('be.visible')
})

// Abre a lista e busca pelo e-mail. Devolve true se o usuário existir
Cypress.Commands.add('buscarUsuario', (email) => {
  lista.visitar()
  return lista.buscar(email).then((resposta) => JSON.stringify(resposta).includes(email))
})

// Chamada direta à API com o token da sessão atual
Cypress.Commands.add('api', (opcoes) => {
  cy.getAllSessionStorage({ log: false }).then((porSite) => {
    const { token } = porSite[new URL(Cypress.config('baseUrl')).origin]
    return cy.request({ ...opcoes, headers: { authorization: token }, log: false })
  })
})

// Deixa o usuário inativo, com a mesma chamada que o toggle da lista faz.
// É pela API porque, depois de um teste que falhou, o Cypress não repete a
// procura por elementos na tela, e a limpeza quebrava.
Cypress.Commands.add('inativarUsuario', (email) => {
  const consultar = () =>
    cy
      .api({ url: '/api/users', qs: { searchBy: email, filterBy: 'email' } })
      .then(({ body }) => body.data.find((usuario) => usuario.email === email))

  consultar().then((usuario) => {
    // Não existe (cadastro recusado) ou já está inativo: nada a fazer
    if (usuario?.status !== 'ATIVO') return
    cy.api({ method: 'PATCH', url: `/api/users/${usuario._id}/status`, body: { status: 'INATIVO' } })
    consultar().its('status').should('eq', 'INATIVO')
  })
})
