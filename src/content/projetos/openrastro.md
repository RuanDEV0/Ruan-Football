---
title: OpenRastro
summary: Portal que organiza dados do Portal da Transparência de Roraima em páginas com linguagem simples, contexto e links para a fonte oficial.
order: 2
featured: true
status: development
role: Desenvolvimento da aplicação, da coleta de dados à interface
period:
  start: 2025-12
  end: 2026-12
periodBasis: repository
stack:
  - Python
  - Django
  - PostgreSQL
  - httpx
  - Docker
  - GitHub Actions
  - HTML e CSS
links:
  repository: https://github.com/RuanDEV0/InspectGovRR
diagram:
  caption: A coleta roda separada da navegação. Abrir uma página lê o banco e não consulta a fonte oficial.
  nodes:
    - {
        id: fonte,
        label: API Transparência RR,
        detail: fonte oficial dos registros,
        col: 1,
        row: 1,
      }
    - { id: coleta, label: Agendador, detail: coleta e confere cada conjunto, col: 2, row: 1 }
    - { id: banco, label: PostgreSQL, detail: última versão válida, col: 3, row: 1 }
    - { id: site, label: Django, detail: páginas e API de leitura, col: 3, row: 2 }
    - { id: pessoa, label: Visitante, detail: navega sem esperar a fonte, col: 2, row: 2 }
  edges:
    - { from: coleta, to: fonte, label: consulta }
    - { from: coleta, to: banco, label: publica }
    - { from: site, to: banco, label: lê }
    - { from: pessoa, to: site, label: acessa }
publishable: true
---

## Problema

Os dados de receita, pagamentos, diárias e contratos do estado são públicos, mas usam termos técnicos e ficam espalhados em consultas diferentes. Quem não conhece “natureza da despesa” ou “unidade orçamentária” tem dificuldade para saber por onde começar.

O OpenRastro, antes chamado Inspect Gov RR, organiza esses registros em perguntas, como “quanto dinheiro entra?” e “com quem o governo fecha negócio?”. É um projeto independente, sem vínculo com o governo.

## Minha participação

Desenvolvi a aplicação completa: a coleta na API oficial, o armazenamento, as páginas em Django e a API de leitura.

## Solução

1. Um processo separado autentica na API oficial e baixa cada conjunto.
2. Antes de publicar, ele confere os dados. Em pagamentos, compara a quantidade de registros do mês com a contagem da fonte.
3. Se a conferência falhar, o conjunto anterior continua no ar.
4. O Django monta as páginas no servidor a partir do PostgreSQL e informa o período e a data da atualização.
5. Uma API somente de leitura entrega os resumos em JSON para planilhas e automações.

## Decisões técnicas

### Recoletar só o que pode ter mudado

O fluxo anterior baixava o ano inteiro todos os dias, inclusive meses já fechados. Agora cada mês é coletado e substituído separadamente. O mês atual e o anterior são atualizados todo dia; os demais têm a contagem conferida, e um deles é coletado de novo por dia, em rodízio.

Consultar a fonte durante a visita foi avaliado e descartado para a lista de pagamentos: a página de uma única área, a Saúde, reúne cerca de 13,6 mil registros no ano. Guardar as linhas de um ano ocupa cerca de 47 MiB, com índices.

### Valores em texto na API

A API devolve dinheiro como texto decimal, não como número de ponto flutuante, para não perder centavos. Cada resposta também informa a fonte, o período, o horário da coleta e a fórmula usada, porque os totais são calculados pelo portal.

## Evidências

### Consultar o resumo de pagamentos

O exemplo mostra parte dos campos, com valores fictícios.

```http
GET /api/v1/pagamentos/resumo?ano=2026 HTTP/1.1
```

```http
HTTP/1.1 200 OK
Cache-Control: max-age=3600, public
Content-Type: application/json

{
  "origem": { "valor": "calculado_pelo_portal" },
  "periodo": { "ano": 2026, "mes_inicial": 1, "mes_final": 11 },
  "coletado_em": "2026-12-01T09:00:00+00:00",
  "total": "1234567.89",
  "pagamentos_registrados": 1500,
  "folha": { "valor": "617283.95", "de_cada_100": "50.0" }
}
```

Um ano inválido recebe um erro com código fixo e mensagem para pessoas:

```http
HTTP/1.1 400 Bad Request
Cache-Control: no-store
Content-Type: application/json

{
  "erro": "PAGAMENTOS-FILTRO",
  "mensagem": "Escolha um ano, mês, órgão ou tipo de despesa disponível."
}
```

### Tempo de coleta

Segundo o registro do projeto em 16/12/2026, coletar o ano inteiro de pagamentos, com 92.281 registros, levou de 3 a 4 minutos. A rotina diária levou cerca de 30 segundos.

## Aprendizados

- **Quem consome uma API externa responde pelo que publica.** Conferir a contagem antes de trocar os dados evita mostrar um mês incompleto.
- **Falha na fonte não pode virar página vazia.** Manter a última versão válida, com a data visível, é mais útil do que um erro.
- **Uma resposta precisa explicar a si mesma.** Fonte, período e fórmula ajudam quem usa o JSON a não confundir cálculo do portal com dado oficial.
- **Dado público ainda pode ser dado pessoal.** A API entrega somente somas, sem nomes nem CPF.

## Links

O código está em repositório público, que mantém o endereço do nome anterior.
