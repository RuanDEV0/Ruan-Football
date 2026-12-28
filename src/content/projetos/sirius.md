---
title: Sírius
summary: Módulo que verifica automaticamente os 75 critérios de transparência pública avaliados no site e no portal da Defensoria Pública de Roraima e guarda a evidência de cada resultado.
order: 1
featured: true
status: staging
role: Desenvolvimento do motor de avaliação, da API e das telas de avaliação
period:
  start: 2026-08
stack:
  - Python
  - FastAPI
  - PostgreSQL
  - Playwright
  - Next.js
  - TypeScript
  - Docker
  - API da OpenAI
links: {}
diagram:
  caption: A API só registra o pedido. O worker avalia, guarda a evidência e devolve o resultado para uma pessoa validar.
  nodes:
    - { id: tela, label: Telas do Sírius, detail: Next.js; inicia e valida, col: 1, row: 1 }
    - { id: api, label: API do ATLAS, detail: FastAPI; responde 202, col: 2, row: 1 }
    - { id: banco, label: PostgreSQL, detail: 'fila, resultados e evidências', col: 3, row: 1 }
    - { id: worker, label: Worker, detail: contêiner próprio com Playwright, col: 3, row: 2 }
    - { id: sites, label: Sites avaliados, detail: site e portal públicos, col: 2, row: 2 }
    - { id: ia, label: Revisão por IA, detail: opcional; só pode rebaixar, col: 4, row: 2 }
  edges:
    - { from: tela, to: api, label: pede }
    - { from: api, to: banco, label: enfileira }
    - { from: worker, to: banco, label: retira e grava }
    - { from: worker, to: sites, label: verifica }
    - { from: worker, to: ia, label: consulta }
publishable: true
---

## Problema

O Programa Nacional de Transparência Pública (PNTP) define os critérios que os Tribunais de Contas usam para avaliar a transparência dos órgãos públicos. Na Defensoria Pública do Estado de Roraima, conferir o site e o Portal da Transparência era um trabalho manual, critério a critério: a informação existe, está atualizada, tem série histórica, permite filtrar e exportar?

Comecei o estágio fazendo essa conferência à mão e escrevendo relatórios de inconsistências. O Sírius automatiza essa auditoria.

## Minha participação

O Sírius é um módulo do ATLAS, o sistema de gestão administrativa da Defensoria, desenvolvido em equipe. A primeira versão do painel de conformidade foi feita por um colega. A partir dela, iniciei um módulo separado para a avaliação e desenvolvi:

- o motor que executa os critérios e calcula o índice;
- os verificadores de disponibilidade, atualidade, filtros, exportação e série histórica;
- a captura de evidências e o relatório em PDF;
- a revisão dos resultados por inteligência artificial;
- a fila e o processo separado que executam as avaliações;
- as telas de acompanhamento e validação.

## Solução

1. Um gestor inicia a avaliação. A API grava o pedido no PostgreSQL e responde sem esperar o resultado.
2. Um worker, em outro contêiner, retira o pedido da fila e abre as páginas públicas com o Playwright.
3. Cada critério passa pelo verificador adequado à forma como a informação foi publicada. O resultado é gravado com a captura de tela e o texto encontrado.
4. Quando a revisão por IA está ativada, modelos de linguagem comparam a evidência com os requisitos da cartilha do PNTP.
5. Uma pessoa confere e valida a avaliação. Só então o resultado aparece no painel.

## Decisões técnicas

### Tirar o motor de dentro da API

Na primeira versão, a avaliação rodava no mesmo processo que atendia todo o ATLAS. O navegador automatizado disputava memória com a API, e a leitura de arquivos grandes atrasava as respostas dos outros módulos.

A avaliação passou para um worker próprio, com uma fila no PostgreSQL. Redis e RabbitMQ foram considerados, mas seriam mais um serviço para operar em uma fila que tem no máximo uma avaliação por vez. Um serviço em outro repositório duplicaria modelos e migrações. Em troca, há um contêiner a mais e um laço de espera mantido no próprio código.

### A IA pode reprovar, mas nunca aprovar

O erro mais perigoso é dizer que um critério foi atendido quando não foi. Por isso a IA só revisa os critérios que o robô considerou atendidos e só pode rebaixá-los, citando um trecho que o código localiza na evidência. Deixar a IA decidir sozinha foi descartado, porque a prova deixaria de ser reproduzível.

Os CPFs são mascarados antes do envio, e um modo sombra permite medir a opinião da IA sem alterar o resultado.

## Evidências

### Telas

![Painel do Sírius com o índice ponderado de 83,46%, nível Elevado, e a contagem de 38 itens não conformes em 20 critérios](../../assets/projetos/sirius/painel.jpg)

_Painel com uma avaliação já validada. O nível explica o índice e aponta o que precisa de correção._

![Tela da avaliação 26, com 70 de 75 critérios atendidos, filtros de conferência e a captura da página avaliada no critério 1.1](../../assets/projetos/sirius/avaliacao.jpg)

_Outra avaliação, aguardando validação. Cada critério mostra a evidência que o robô capturou._

### Iniciar uma avaliação

O exemplo usa valores fictícios e mostra parte dos campos da resposta.

```http
POST /pntp/execucoes HTTP/1.1
Authorization: Bearer <token>
```

```http
HTTP/1.1 202 Accepted
Content-Type: application/json

{
  "id": 42,
  "status": "pendente",
  "solicitada_em": "2026-01-15T12:00:00Z",
  "iniciada_em": null,
  "resultados": []
}
```

Se já houver uma avaliação na fila ou em andamento, um índice único no banco impede a segunda:

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "detail": "Já existe uma avaliação na fila ou em andamento (#42). Aguarde ela terminar ou pare-a antes de iniciar outra."
}
```

### Antes e depois de separar o motor

Medições em ambiente local de desenvolvimento, em 29/10 e 02/11/2026, com uma avaliação completa dos 75 critérios em cada data e a IA desligada. Entre as duas também entraram outras otimizações.

| Medida durante a avaliação                | Antes     | Depois   |
| ----------------------------------------- | --------- | -------- |
| Pico de memória da API                    | 2.305 MiB | 285 MiB  |
| Maior tempo de resposta de uma rota vazia | 6.066 ms  | 1.477 ms |
| 99% das respostas dessa rota em até       | 82 ms     | 9,8 ms   |

O consumo não desapareceu: passou para o worker, que chegou a 2.234 MiB dentro de um limite próprio. O pico de 1.477 ms ocorreu uma única vez em 3.506 amostras, e a causa não foi identificada.

Depois, o motor passou a reaproveitar páginas já abertas na mesma avaliação. No cenário medido, isso economizou cerca de 7 minutos, perto de 10% do tempo, com os mesmos resultados.

## Aprendizados

- **Trabalho demorado não cabe em uma requisição.** Responder 202 com um identificador e deixar um worker executar manteve a API disponível durante a avaliação.
- **O contrato da API também trata a concorrência.** O 409 diz o que está acontecendo e o que fazer, e o índice único no banco garante a regra mesmo com dois pedidos simultâneos.
- **Requisito legal vira requisito de sistema.** Fazer a verificação manual antes de programar mostrou o que cada critério realmente exige.
- **Site público varia muito.** Essa foi a maior dificuldade e exigiu verificadores mais robustos.
- **IA pede limite e privacidade.** Mesmo com dados públicos, foi preciso decidir o que ela pode alterar e o que pode receber.

## Links

O código pertence à instituição e não está em repositório público. O Sírius está em homologação.
