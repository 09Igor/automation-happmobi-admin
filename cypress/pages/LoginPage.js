class LoginPage {
  entrar(usuario, senha) {
    // log: false evita que a senha apareça no Cypress e nos prints
    const opcoes = { log: false, parseSpecialCharSequences: false }
    // A tela redesenha os campos enquanto carrega: esta é a última chamada dela
    cy.intercept('GET', '/api/i18n/list/active/**').as('telaPronta')
    cy.visit('/')
    cy.wait('@telaPronta')
    cy.get('[data-testid="loginInput"]').type(usuario, opcoes)
    cy.get('[data-testid="passwordInput"]').type(senha, opcoes)
    cy.get('[data-testid="loginButton"]').click()
  }
}

module.exports = new LoginPage()
