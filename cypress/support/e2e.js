require('./commands')
const { registrados, esquecer } = require('./limpeza')

// Roda após cada teste, mesmo quando ele falha. O ambiente não permite excluir
// usuários, então eles ficam inativos.
afterEach(() => {
  registrados().forEach((email) => {
    cy.inativarUsuario(email)
    cy.then(() => esquecer(email))
  })
})
