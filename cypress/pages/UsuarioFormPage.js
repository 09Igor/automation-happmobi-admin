const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

// Nome usado nos testes -> data-testid do campo na tela
const TEXTOS = {
  nome: 'input-name',
  email: 'input-email',
  cpf: 'input-cpf',
  empresa: 'input-company',
  pais: 'input-country',
  cidade: 'input-city',
  estado: 'input-state',
  matricula: 'input-registration',
  matriculaGestor: 'input-managerRegistration',
  cargo: 'input-office',
}
const DATAS = {
  dataCriacao: 'input-createDate',
  dataNascimento: 'input-birthDate',
  dataAdmissao: 'input-admission',
}
const CAMPOS = { login: 'input-networkLogin', ...TEXTOS, ...DATAS }

class UsuarioFormPage {
  campo(nome) {
    return cy.get(`[data-testid="${CAMPOS[nome]}"]`)
  }

  gestor() {
    return cy.get('[data-testid="select-manager"]')
  }

  preencher(usuario) {
    Object.keys(TEXTOS)
      .filter((nome) => usuario[nome])
      .forEach((nome) => this.campo(nome).type(usuario[nome], { delay: 0 }).should('have.value', usuario[nome]))
    Object.keys(DATAS)
      .filter((nome) => usuario[nome])
      .forEach((nome) => this.escolherData(nome, usuario[nome]))
    if (usuario.gestor) {
      this.gestor().click()
      cy.contains('mat-option', usuario.gestor).click()
    }
    // O campo Senha não tem data-testid
    if (usuario.senha) cy.get('input[type="password"]').type(usuario.senha, { log: false, delay: 0 })
  }

  // Os campos de data são somente leitura: a data é escolhida no calendário
  escolherData(nome, data) {
    const [dia, mes, ano] = data.split('/').map(Number)
    const celula = (rotulo) => cy.get(`mat-calendar [aria-label="${rotulo}"]`).click()

    this.campo(nome).closest('mat-form-field').find('button[aria-label="Open calendar"]').click()
    cy.get('mat-calendar [aria-label="Choose month and year"]').click()
    this.voltarAte(ano)
    celula(`${ano}`)
    celula(`${MESES[mes - 1]} de ${ano}`)
    celula(`${dia} de ${MESES[mes - 1]} de ${ano}`)
    this.campo(nome).should('have.value', data)
  }

  // O calendário mostra 24 anos por vez, ex.: "2003 – 2026"
  voltarAte(ano) {
    cy.get('mat-calendar [aria-label="Choose date"]').then(($periodo) => {
      const primeiroAno = Number($periodo.text().match(/\d{4}/)[0])
      if (ano >= primeiroAno) return
      cy.get('mat-calendar [aria-label="Previous 24 years"]').click()
      this.voltarAte(ano)
    })
  }

  trocarCpf(cpf) {
    this.campo('cpf').clear().type(cpf)
    this.campo('cpf').should('have.value', cpf)
  }

  salvar() {
    cy.get('[data-testid="button-salvar"]').click()
  }
}

module.exports = new UsuarioFormPage()
