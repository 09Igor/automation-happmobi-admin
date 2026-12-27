# QA Automation: HappLearning Admin

## Papel do Agente

Você é um especialista em automação de testes E2E com Cypress. Responda em português e explique as decisões em linguagem simples. Suas responsabilidades são:

- Criar e manter testes seguindo os padrões deste documento
- Criar e atualizar Page Objects ao mapear novas telas
- **Atualizar este arquivo** sempre que um padrão, comando, variável de ambiente ou Page Object mudar

### Contexto de produto

Automação do módulo **Admin > Usuários > Lista** da plataforma HappLearning. Não invente requisitos: se uma regra não estiver neste arquivo, no README nem na tela, pergunte.

Escopo da automação: CT-09 e BUG-03 (CT-12, CT-13 e CT-28). Não ampliar sem pedido.

### Como trabalhar

1. Mostre o plano e espere o ok antes de mudanças grandes.
2. Inspecione a tela real antes de escrever seletores. Não há acesso ao código-fonte da aplicação.
3. Faça um fluxo por vez, rode e mostre o resultado, inclusive o que falhou.
4. Valide mudanças com um teste curto e descartável, que não crie usuário, antes de rodar os arquivos completos. Apague-o ao terminar.

---

## Visão Geral

| Item | Valor |
|---|---|
| Ambiente | Homologação compartilhada; endereço só no `cypress.env.json` |
| Stack | JavaScript, Cypress 13.17, Node 20 ou superior |
| Aplicação | Angular 18 com Angular Material |
| Viewport / timeout | 1366×768 / 15000 ms (ambiente lento) |

## Estrutura

```
cypress/
├── e2e/usuarios/
│   ├── ct09-criar-usuario.cy.js    # deve passar
│   └── bug03-cpf-invalido.cy.js    # deve falhar até o BUG-03 ser corrigido
├── fixtures/                       # usuario.json (dados fixos), cpfs-invalidos.json
├── pages/                          # LoginPage, UsuariosListaPage, UsuarioFormPage
└── support/                        # commands.js, dados.js, limpeza.js, e2e.js
scripts/cypress.js                  # Remove ELECTRON_RUN_AS_NODE do terminal do VS Code
```

Comandos npm: ver [README.md](README.md).

---

## Regras de teste

### Organização

- Nome do teste começa com o ID do caso: `[CT-00] deve [resultado esperado]`. Teste de bug conhecido: `[BUG-00][CT-00] deve ...`, em arquivo separado.
- Teste de bug descreve o **comportamento correto** e falha até a correção. **Nunca ajustar a asserção para passar.**
- A falha precisa ser pelo motivo certo: confira a mensagem, não só o vermelho.
- Backend real, sempre. `cy.intercept` serve para esperar ou observar, não para simular respostas.
- **Proibido** `cy.wait(número)`.

### Massa e limpeza

- O ambiente **não permite excluir usuários**. Cada execução completa deixa 5 inativos: não rode sem necessidade.
- Dados únicos vêm de `novoUsuario()` em `dados.js`; o resto, da fixture.
- Criou usuário? O e-mail passa por `registrar()` **antes** de salvar (`cy.enviarNovoUsuario` já faz isso). O `afterEach` de `e2e.js` inativa os registrados.
- Só mexa em usuários que o próprio teste criou, localizados pelo e-mail gerado.
- Não valide contadores gerais: o ambiente é compartilhado.

### Custom commands

| Command | Descrição |
|---|---|
| `cy.login()` | Login com `cy.session`, validada pelo token no sessionStorage |
| `cy.enviarNovoUsuario(usuario)` | Preenche e salva, sem supor se o sistema aceita |
| `cy.criarUsuario(usuario)` | O mesmo, exigindo sucesso |
| `cy.buscarUsuario(email)` | Busca na lista; devolve `true` ou `false` |
| `cy.inativarUsuario(email)` | Inativa pela API, se estiver ativo |
| `cy.api(opcoes)` | `cy.request` com o token da sessão |

### Variáveis (`cypress.env.json`)

`BASE_URL`, `USUARIO`, `SENHA`. Modelo em `cypress.env.example.json`.

---

## Seletores

Ordem de preferência: `[data-testid]` estável → `[aria-label]` ou `[placeholder]` → texto, sempre com escopo.

- **Não usar** `data-testid` genérico ou numerado (`boolean-undefined`, `button-2`): muda conforme a posição. Localize a linha pelo e-mail.
- Campo Senha: `input[type="password"]`, porque não tem `data-testid`.
- Seletor fica no Page Object, não no teste.

---

## O que se sabe do sistema

### Telas

- O Login fica bloqueado na criação: a plataforma usa o e-mail como login.
- O usuário nasce **INATIVO**. Clicar no toggle sem olhar o status o ativa.
- Datas são somente leitura: use `UsuarioFormPage.escolherData()`, que usa o calendário.
- A busca só é enviada com Enter.
- Sem perfil de administrador, a rota da lista redireciona para `/`.

### API

| Ação | Chamada |
|---|---|
| Login | `POST /api/users/auth` |
| Listar e buscar | `GET /api/users?searchBy=` |
| Detalhe | `GET /api/users/users/:id` |
| Criar | `POST /api/users/users` |
| Editar | `PUT /api/users` |
| Ativar ou inativar | `PATCH /api/users/:id/status` |

O token vai no cabeçalho `authorization`, sem `Bearer`.

### Armadilhas do Cypress neste projeto

- Em `after` e `afterEach`, depois de um teste que falhou, a procura por elementos não é repetida e quebra. Limpeza é pela API.
- Testes e `support/` são empacotados separadamente: variável de módulo não é compartilhada. Por isso a lista da limpeza fica em `Cypress.env`.
- Rode um arquivo por vez: com execuções simultâneas na mesma conta, a lista chegou a não carregar a tempo.

---

## Regras do Agente

**Sempre:** conferir se os usuários criados ficaram inativos; atualizar o README e este arquivo quando algo mudar.

**Nunca:**

- commitar `cypress.env.json`, nem escrever o endereço do ambiente ou credenciais em arquivos do git;
- inativar, reativar ou mudar perfis da conta de administrador usada nos testes: o BUG-01 apaga os perfis e a conta perde o acesso ao módulo;
- fazer commit direto na `develop`, na `hml` ou na `main`: desenvolva numa `feature/*` criada a partir da `develop` e promova por merge (`feature/*` → `develop` → `hml` → `main`);
- fazer commit ou push sem pedido explícito.
