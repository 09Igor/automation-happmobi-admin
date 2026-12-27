const ROTA = '/app/admin/usuarios/listagem'

class UsuariosListaPage {
  visitar() {
    cy.intercept('GET', '/api/users?*').as('listaInicial')
    cy.visit(ROTA)
    cy.wait('@listaInicial')
    // A tela redesenha o campo de busca ao receber a lista: só segue com ela pronta
    cy.get('tbody tr', { timeout: 60000 }).should('be.visible')
  }

  adicionarUsuario() {
    cy.get('button[aria-label="Adicionar usuário"]').click()
  }

  // A busca só é enviada com Enter
  buscar(termo) {
    cy.intercept({ method: 'GET', pathname: '/api/users', query: { searchBy: termo } }).as('busca')
    cy.get('input[placeholder="Busque por nome, email ou login"]').type(`${termo}{enter}`, { delay: 0 })
    return cy.wait('@busca').then(({ response }) => {
      expect(response.statusCode).to.eq(200)
      return response.body
    })
  }

  // Os data-testid da linha são numerados (button-2,
  // button-3...), por isso a linha é localizada pelo e-mail, que é único
  linha(email) {
    return cy.contains('tbody tr', email)
  }

  abrirAcao(email, acao) {
    this.linha(email).find('button').last().click()
    cy.contains('[role="menuitem"]', acao).click()
  }
}

module.exports = new UsuariosListaPage()
