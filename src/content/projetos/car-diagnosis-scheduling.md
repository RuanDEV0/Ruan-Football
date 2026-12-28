---
title: Car Diagnosis Scheduling System
summary: API de agendamento de serviços automotivos, com usuários, veículos, serviços e acompanhamento do status.
order: 5
featured: false
status: development
role: Desenvolvimento da API
period:
  start: 2024-09
  end: 2026-11
periodBasis: repository
stack:
  - Java
  - Spring Boot
  - Spring Security
  - JPA
  - PostgreSQL
  - JWT
  - Docker
links:
  repository: https://github.com/RuanDEV0/car-diagnosis-scheduling-system
diagram:
  caption: O agendamento passa pela validação da data antes de chegar ao banco.
  nodes:
    - { id: controller, label: Controller, detail: recebe e responde DTOs, col: 1, row: 1 }
    - { id: service, label: Service, detail: transação e regras, col: 2, row: 1 }
    - { id: validator, label: Validador, detail: limite por data, col: 2, row: 2 }
    - { id: banco, label: PostgreSQL, detail: acesso com JPA, col: 3, row: 1 }
  edges:
    - { from: controller, to: service }
    - { from: service, to: validator, label: confere }
    - { from: service, to: banco, label: grava }
publishable: true
---

## Problema

Uma oficina precisa controlar quais veículos serão atendidos, em que dia e em que situação está cada pedido, sem aceitar mais agendamentos do que consegue atender.

## Minha participação

Desenvolvi a API: cadastro de usuários, veículos, serviços e agendamentos, com autenticação por JWT.

## Solução

1. O cliente autenticado envia a data, o horário e o veículo.
2. O serviço confere quantos agendamentos já existem naquela data.
3. Se houver vaga, o agendamento é gravado como pendente, qualquer que seja o status enviado.
4. Um administrador atualiza a situação do pedido.

## Decisões técnicas

### O status inicial é responsabilidade da API

O cliente não escolhe a situação de um agendamento novo. O serviço sempre grava “pendente”, e a mudança passa por uma rota própria.

### Entrada e saída com DTOs

As rotas não expõem as entidades do banco. Cada operação tem seu formato, e o MapStruct converte os objetos. Isso permite mudar a tabela sem mudar a resposta.

## Evidências

### Atualizar a situação

```http
POST /schedulings/update-status HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "idScheduling": 42,
  "status": "ACEITO"
}
```

```http
HTTP/1.1 202 Accepted
```

O repositório tem testes das rotas de agendamento, da persistência, do token e da serialização das respostas. Um deles confere que um pedido sem status recebe 400 e não chega ao serviço.

As permissões ainda estão em revisão, então o projeto não está pronto para produção.

## Aprendizados

- **O servidor decide o que o cliente não deve decidir.** Um campo aceito sem conferência vira regra de negócio por acidente.
- **Regra de capacidade merece um lugar só.** Com a validação separada, o limite muda sem tocar no controller.
- **DTO é contrato.** Ele define o que entra e o que sai, independentemente da tabela.

## Links

O código está em repositório público.
