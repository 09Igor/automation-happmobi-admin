# Automação: Admin > Usuários (HappLearning)

Testes E2E em Cypress para dois fluxos do módulo de Usuários:

| Arquivo | Casos | Resultado esperado hoje |
|---|---|---|
| `ct09-criar-usuario.cy.js` | CT-09: criar, buscar e conferir em Visualizar | Passa |
| `bug03-cpf-invalido.cy.js` | CT-12, CT-13 e CT-28: recusar CPF inválido na criação e na edição | **Falha** (BUG-03) |

Os testes do BUG-03 descrevem o comportamento correto. Eles falham porque o sistema aceita o CPF inválido, e passam a servir de regressão quando o bug for corrigido.

## Instalação

Requer Node.js 20 ou superior.

```bash
npm install
cp cypress.env.example.json cypress.env.json
```

Preencha o `cypress.env.json` com o endereço da homologação e uma conta com o perfil Administrador de Usuários. O arquivo não vai para o git.

## Execução

```bash
npm run test:ct09    # só o fluxo que deve passar
npm run test:bug03   # só as falhas esperadas
npm test             # tudo (termina com erro enquanto o BUG-03 existir)
npm run open         # abre o Cypress com o navegador visível
```

Rode um arquivo por vez: em execuções simultâneas com a mesma conta, a lista chegou a não carregar a tempo. Os prints das falhas ficam em `cypress/screenshots/`.

## Estrutura

```
cypress/
├── e2e/usuarios/     # os testes
├── fixtures/         # dados fixos e CPFs inválidos
├── pages/            # seletores e ações de cada tela
└── support/
    ├── commands.js   # login, enviarNovoUsuario, criarUsuario, buscarUsuario, inativarUsuario, api
    ├── dados.js      # gera nome, e-mail, matrícula, senha e CPF válido
    ├── limpeza.js    # lista dos usuários criados pelo teste
    └── e2e.js        # inativa esses usuários após cada teste
scripts/cypress.js    # inicia o Cypress sem a variável do VS Code que o impede de abrir
```

## Branches

| Branch | Uso |
|---|---|
| `feature/*` | desenvolvimento, criada a partir da `develop` |
| `develop` | integração |
| `hml` | validação |
| `main` | versão estável |

As mudanças começam numa `feature/*` e são promovidas por merge: `feature/*` → `develop` → `hml` → `main`.

## Decisões

- **Sessão:** `cy.login()` usa `cy.session`, então o login acontece uma vez por arquivo.
- **Dados:** o que precisa ser único é gerado a cada execução; o resto vem da fixture.
- **Limpeza:** o e-mail é registrado antes de salvar, e a limpeza roda após cada teste, mesmo se ele falhar. Só são alterados usuários que o próprio teste criou. A inativação usa a API, com a mesma chamada do toggle: depois de um teste que falhou, o Cypress não repete a procura por elementos, e a limpeza pela tela quebrava.
- **Esperas:** as chamadas da API são aguardadas com `cy.intercept`. Não há espera por tempo fixo.
- **Resposta ao CPF inválido:** o teste espera a mensagem da tela, e não uma chamada, porque a correção pode ser feita no navegador e nem chegar à API.
- **CT-28:** os dois CPFs usam o mesmo usuário, para deixar menos resíduo no ambiente.

## Seletores

A ordem usada foi `data-testid`, depois `aria-label` ou `placeholder`, depois texto. Limitações encontradas na tela:

| Elemento | Problema | Solução usada |
|---|---|---|
| Menu de cada linha | `data-testid` numerado (`button-2`), que muda conforme a posição | linha localizada pelo e-mail |
| Itens do menu de ações | sem `data-testid` | texto |
| Campo Senha | sem `data-testid` | `input[type="password"]` |
| Campo de busca | sem `data-testid` | `placeholder` |
| Mensagens de sucesso e erro | sem `data-testid` | texto |

Sugestão ao time: `data-testid` fixo nesses elementos.

## Comportamentos observados

- O login não é digitável na criação: a plataforma usa o e-mail como login.
- O usuário é criado **inativo**. Por isso a limpeza confere o status e só inativa se ele estiver ativo.
- As datas são somente leitura e precisam ser escolhidas no calendário.
- A busca só é enviada com Enter.

## Limitações

- O ambiente não permite excluir usuários. Cada execução completa deixa 5 usuários inativos (`qa.auto.<número>@example.com`) enquanto o BUG-03 existir.
- Os testes do BUG-03 esperam a mensagem "CPF inválido". Se a correção usar outro texto, eles precisam ser atualizados.
- Os contadores de Ativos e Inativos não são validados, porque o ambiente é compartilhado.
