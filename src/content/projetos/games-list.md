---
title: Management Games System
summary: API de estudo com Spring Boot para organizar jogos em listas e mudar a ordem deles.
order: 6
featured: false
role: Desenvolvimento da API
period:
  start: 2024-11
  end: 2025-02
periodBasis: repository
stack:
  - Java
  - Spring Boot
  - JPA
  - PostgreSQL
links:
  repository: https://github.com/RuanDEV0/games-list
diagram:
  caption: Mover um jogo atualiza apenas as posições do trecho afetado, em uma transação.
  nodes:
    - { id: controller, label: Controller, detail: recebe origem e destino, col: 1, row: 1 }
    - { id: service, label: Service, detail: recalcula o trecho, col: 2, row: 1 }
    - { id: banco, label: PostgreSQL, detail: posição por lista, col: 3, row: 1 }
  edges:
    - { from: controller, to: service }
    - { from: service, to: banco, label: atualiza }
publishable: true
---

## Problema

Guardar jogos em listas é simples. Manter a ordem escolhida pela pessoa exige que cada mudança de posição atualize também os jogos ao redor.

## Minha participação

Desenvolvi a API para praticar Spring Boot: cadastro de jogos e listas, consulta e reordenação.

## Solução

1. O cliente informa a posição atual e a nova posição do jogo.
2. O serviço busca a lista ordenada e move o item em memória.
3. Apenas as posições entre a origem e o destino são gravadas.

## Decisões técnicas

### Atualizar só o intervalo afetado

Ao mover um jogo da posição 1 para a 3, os itens fora desse trecho não mudam. O serviço calcula o menor e o maior índice e grava somente esse intervalo, dentro de uma transação.

## Evidências

### Mover um jogo na lista

```http
POST /lists/1/replacement HTTP/1.1
Content-Type: application/json

{
  "sourceIndex": 3,
  "destinationIndex": 1
}
```

```http
HTTP/1.1 200 OK
```

## Aprendizados

- **A ordem também é um dado.** Ela precisa de coluna, de regra e de transação.
- **Uma ação pode ter rota própria.** Reordenar não é editar um jogo, e a rota deixa isso explícito.

## Links

O código está em repositório público.
