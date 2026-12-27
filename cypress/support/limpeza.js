// E-mails dos usuários que o teste criou. A limpeza só mexe neles.
// A lista fica no Cypress.env porque os testes e os comandos são empacotados
// separadamente: uma variável comum teria uma cópia em cada lado.
const CHAVE = 'usuariosCriados'

const registrados = () => Cypress.env(CHAVE) || []
const esquecer = (email) => Cypress.env(CHAVE, registrados().filter((item) => item !== email))
const registrar = (email) => {
  esquecer(email)
  Cypress.env(CHAVE, [...registrados(), email])
}

module.exports = { registrar, esquecer, registrados }
