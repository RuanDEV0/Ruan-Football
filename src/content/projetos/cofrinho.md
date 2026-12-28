---
title: Cofrinho
summary: API para dividir despesas entre grupos, com contas, notificações e integração a instituições por Open Finance.
order: 4
featured: false
role: Desenvolvimento backend em equipe, com foco em despesas e Open Finance
period:
  start: 2025-05
  end: 2025-06
periodBasis: repository
stack:
  - Node.js
  - Express
  - Sequelize
  - PostgreSQL
  - JWT
  - Zod
  - Swagger/OpenAPI
links:
  repository: https://github.com/Cofrinho/backend
diagram:
  caption: Cada camada tem uma responsabilidade. As instituições externas ficam isoladas da regra de negócio.
  nodes:
    - { id: rotas, label: Rotas, detail: Express; validação com Zod, col: 1, row: 1 }
    - { id: servicos, label: Serviços, detail: regras de despesas e contas, col: 2, row: 1 }
    - { id: repos, label: Repositórios, detail: Sequelize, col: 3, row: 1 }
    - { id: inst, label: Instituições, detail: Open Finance por HTTP, col: 2, row: 2 }
    - { id: banco, label: PostgreSQL, detail: 'grupos, despesas e saldos', col: 3, row: 2 }
  edges:
    - { from: rotas, to: servicos }
    - { from: servicos, to: repos }
    - { from: repos, to: banco }
    - { from: servicos, to: inst, label: saldo e recarga }
publishable: true
---

## Problema

Dividir uma conta entre várias pessoas exige saber quem participa, quanto cada um deve e se o valor já foi reunido. O Cofrinho organiza essas despesas em grupos e consulta saldos em instituições conectadas por Open Finance.

## Minha participação

Foi o projeto final do meu estágio na Compass UOL, feito em equipe. No histórico do repositório, meu trabalho se concentra em:

- consulta e validação das despesas de um grupo e de seus participantes;
- saldo somado das instituições conectadas;
- últimas transações, saldo e contagem de notificações da conta;
- dados de exemplo e documentação Swagger de contas e participantes.

Os demais módulos, como autenticação e grupos, foram desenvolvidos com os outros integrantes.

## Solução

1. Uma pessoa cria a despesa e informa os participantes e a parte de cada um.
2. A API valida os dados e grava a despesa com seus membros.
3. Para mostrar o saldo total, ela consulta ao mesmo tempo todas as instituições conectadas.
4. O pagamento só é aceito quando o valor reunido cobre a despesa.

## Decisões técnicas

### Consultar as instituições em paralelo

O saldo total depende de várias APIs externas. As consultas partem juntas, com `Promise.all`, em vez de uma após a outra. A contrapartida é que a falha de uma instituição interrompe a soma inteira.

### Traduzir as falhas externas

Se a instituição responde com erro, a API repassa o status. Se ela não responde, a API devolve 502. Quem usa a aplicação consegue separar um pedido inválido de um serviço indisponível.

## Evidências

### Saldo das instituições conectadas

Exemplo com dados fictícios.

```http
GET /open-finance/users/balance HTTP/1.1
Authorization: Bearer <token>
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "balance": 350.75,
  "logos": ["https://example.com/banco-a.png", "https://example.com/banco-b.png"]
}
```

Quando uma instituição não responde:

```http
HTTP/1.1 502 Bad Gateway
Content-Type: application/json

{
  "error": "No response from institution."
}
```

## Aprendizados

- **Integração externa precisa de erro próprio.** O 502 mostra que o problema está na outra ponta.
- **Paralelismo muda o tempo e a falha.** Somar várias fontes é mais rápido em conjunto, mas exige decidir o que fazer quando só uma falha.
- **Validar na entrada simplifica o serviço.** Com o Zod na borda, a regra de negócio recebe dados no formato esperado.

## Links

O código do backend está em repositório público.
